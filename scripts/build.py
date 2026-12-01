#!/usr/bin/env python3
"""Assemble the published catalog from one file per provider.

Source of truth: data/providers/<slug>.json
Published artifacts (do not edit by hand):
  data/id_map.json          stable slug → id (new slugs get the next id)
  data/providers.json       array of providers, id first, sorted by id
  data/static_models.json   { "providers": { slug: [model ids] } }

IDs are never read from contributor files. Existing ids in data/id_map.json
stay unchanged. New slugs are assigned max(id)+1 in sorted-slug order.

Usage:
    python scripts/build.py
    python scripts/build.py --check   # exit 1 if artifacts are stale (semantic)
"""

from __future__ import annotations

import argparse
import json
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PROVIDERS_DIR = ROOT / "data" / "providers"
ID_MAP_FILE = ROOT / "data" / "id_map.json"
PROVIDERS_OUT = ROOT / "data" / "providers.json"
STATIC_OUT = ROOT / "data" / "static_models.json"

# Fields written into providers.json, in this order. `models` stays only in
# the source file / static_models.json.
PROVIDER_FIELDS = (
    "id",
    "name",
    "slug",
    "aliases",
    "category",
    "website",
    "api_base_url",
    "popular_models",
    "env_variable",
    "openai_compatible",
    "notes",
)


class DuplicateKeyError(ValueError):
    pass


def load_json_no_dup_keys(path: Path):
    def hook(pairs):
        keys = [k for k, _ in pairs]
        dups = [k for k, c in Counter(keys).items() if c > 1]
        if dups:
            raise DuplicateKeyError(f"{path}: duplicate keys {dups}")
        return dict(pairs)

    with path.open(encoding="utf-8") as f:
        return json.load(f, object_pairs_hook=hook)


def dump_json(path: Path, data) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    text = json.dumps(data, indent=2, ensure_ascii=False) + "\n"
    path.write_text(text, encoding="utf-8")


def load_sources() -> list[dict]:
    files = sorted(p for p in PROVIDERS_DIR.glob("*.json") if p.is_file())
    if not files:
        raise SystemExit("No provider files found under data/providers/*.json")
    sources = []
    for path in files:
        data = load_json_no_dup_keys(path)
        if not isinstance(data, dict):
            raise SystemExit(f"{path} must contain a JSON object")
        sources.append(data)
    return sources


def load_id_map() -> dict[str, int]:
    if not ID_MAP_FILE.exists():
        return {}
    raw = load_json_no_dup_keys(ID_MAP_FILE)
    if not isinstance(raw, dict):
        raise SystemExit("data/id_map.json must be a JSON object of slug → id")
    out: dict[str, int] = {}
    for slug, pid in raw.items():
        if not isinstance(slug, str) or not isinstance(pid, int):
            raise SystemExit(f"data/id_map.json: invalid entry {slug!r}: {pid!r}")
        out[slug] = pid
    return out


def assign_ids(slugs: list[str], id_map: dict[str, int]) -> dict[str, int]:
    """Return an updated map. Existing assignments are never reused or changed."""
    updated = dict(id_map)
    used = set(updated.values())
    next_id = (max(used) + 1) if used else 1
    new_slugs = sorted(s for s in slugs if s not in updated)
    for slug in new_slugs:
        while next_id in used:
            next_id += 1
        updated[slug] = next_id
        used.add(next_id)
        next_id += 1
    return updated


def provider_record(source: dict, pid: int) -> dict:
    record = {"id": pid}
    for key in PROVIDER_FIELDS:
        if key == "id":
            continue
        if key in source:
            record[key] = source[key]
    return record


def static_models_map(sources: list[dict], id_map: dict[str, int], previous: dict[str, list] | None) -> dict[str, list[str]]:
    """Keep previous key order for existing slugs; append new slugs by id."""
    current: dict[str, list[str]] = {}
    for src in sources:
        # Keep the slug even when the list is empty — 12 current catalogs
        # publish an empty array, and omitting the key would not be lossless.
        if "models" in src:
            current[src["slug"]] = list(src["models"])

    if not previous:
        # Stable: id order
        return {
            slug: current[slug]
            for slug in sorted(current, key=lambda s: id_map[s])
        }

    out: dict[str, list[str]] = {}
    for slug in previous:
        if slug in current:
            out[slug] = current[slug]
    for slug in sorted(current, key=lambda s: id_map[s]):
        if slug not in out:
            out[slug] = current[slug]
    return out


def load_previous_static() -> dict[str, list] | None:
    if not STATIC_OUT.exists():
        return None
    try:
        data = load_json_no_dup_keys(STATIC_OUT)
    except (OSError, json.JSONDecodeError, DuplicateKeyError):
        return None
    if isinstance(data, dict):
        providers = data.get("providers", data)
        if isinstance(providers, dict):
            return providers
    return None


def build() -> dict:
    # Import locally so `python scripts/build.py --check` can still run if
    # validate isn't on the path.
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    from validate import validate_sources

    errors = validate_sources()
    if errors:
        print("Provider catalog checks failed:\n", file=sys.stderr)
        for err in errors:
            print(f"  • {err}\n", file=sys.stderr)
        raise SystemExit(1)

    sources = load_sources()
    slugs = [s["slug"] for s in sources]
    id_map = assign_ids(slugs, load_id_map())

    records = [provider_record(src, id_map[src["slug"]]) for src in sources]
    records.sort(key=lambda p: p["id"])

    previous_static = load_previous_static()
    static = static_models_map(sources, id_map, previous_static)

    # id_map written with slugs in id order for easier reading
    ordered_map = {slug: pid for pid, slug in sorted((i, s) for s, i in id_map.items())}

    dump_json(ID_MAP_FILE, ordered_map)
    dump_json(PROVIDERS_OUT, records)
    dump_json(STATIC_OUT, {"providers": static})

    return {
        "providers": records,
        "static": static,
        "id_map": ordered_map,
    }


def semantic_equal_providers(a: list, b: list) -> list[str]:
    diffs: list[str] = []
    if len(a) != len(b):
        diffs.append(f"provider count {len(a)} != {len(b)}")
    by_a = {p["slug"]: p for p in a}
    by_b = {p["slug"]: p for p in b}
    if set(by_a) != set(by_b):
        only_a = sorted(set(by_a) - set(by_b))
        only_b = sorted(set(by_b) - set(by_a))
        if only_a:
            diffs.append(f"only in first: {only_a[:10]}")
        if only_b:
            diffs.append(f"only in second: {only_b[:10]}")
    common = set(by_a) & set(by_b)
    for slug in sorted(common, key=lambda s: by_a[s].get("id", 0)):
        if by_a[slug] != by_b[slug]:
            # field-level
            ka, kb = by_a[slug], by_b[slug]
            keys = sorted(set(ka) | set(kb))
            changed = [k for k in keys if ka.get(k) != kb.get(k)]
            diffs.append(f"{slug}: fields differ: {changed}")
    return diffs


def semantic_equal_static(a: dict, b: dict) -> list[str]:
    diffs: list[str] = []
    if set(a) != set(b):
        only_a = sorted(set(a) - set(b))
        only_b = sorted(set(b) - set(a))
        if only_a:
            diffs.append(f"static only in first: {only_a[:10]}")
        if only_b:
            diffs.append(f"static only in second: {only_b[:10]}")
    for slug in sorted(set(a) & set(b)):
        if list(a[slug]) != list(b[slug]):
            diffs.append(f"{slug}: model list differs ({len(a[slug])} vs {len(b[slug])})")
    return diffs


def check() -> int:
    """Rebuild in memory (via a temp write is OK if we restore)... 

    We compare the would-be output to the current artifacts without leaving
    a dirty tree: build to a sidecar mental model, don't overwrite if --check.

    Actually the easiest correct approach is: load current artifacts, compute
    the in-memory result, compare, do not write.
    """
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    from validate import validate_sources

    errors = validate_sources()
    if errors:
        print("Provider catalog checks failed:\n", file=sys.stderr)
        for err in errors:
            print(f"  • {err}\n", file=sys.stderr)
        return 1

    sources = load_sources()
    slugs = [s["slug"] for s in sources]
    id_map = assign_ids(slugs, load_id_map())
    records = [provider_record(src, id_map[src["slug"]]) for src in sources]
    records.sort(key=lambda p: p["id"])
    static = static_models_map(sources, id_map, load_previous_static())

    diffs: list[str] = []
    if not PROVIDERS_OUT.exists() or not STATIC_OUT.exists():
        diffs.append("published artifacts are missing; run python scripts/build.py")
    else:
        current_providers = load_json_no_dup_keys(PROVIDERS_OUT)
        current_static = load_json_no_dup_keys(STATIC_OUT)
        current_static = current_static.get("providers", current_static)
        diffs.extend(semantic_equal_providers(current_providers, records))
        diffs.extend(semantic_equal_static(current_static, static))

        # IDs of existing slugs must not have moved
        if ID_MAP_FILE.exists():
            old_map = load_id_map()
            moved = [
                f"{slug}: id {old_map[slug]} → {id_map[slug]}"
                for slug in old_map
                if slug in id_map and old_map[slug] != id_map[slug]
            ]
            if moved:
                diffs.append("id_map changed existing ids: " + "; ".join(moved[:10]))

    if diffs:
        print("Generated catalog is stale or does not match sources:\n", file=sys.stderr)
        for d in diffs:
            print(f"  • {d}", file=sys.stderr)
        print("\nRun: python scripts/build.py && python scripts/generate_readme.py", file=sys.stderr)
        return 1

    print(
        f"OK: {len(records)} providers and {len(static)} static model lists "
        "match the published artifacts."
    )
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--check",
        action="store_true",
        help="verify published JSON matches sources; do not write",
    )
    args = parser.parse_args()
    if args.check:
        return check()

    result = build()
    print(
        f"Wrote {PROVIDERS_OUT.relative_to(ROOT)} "
        f"({len(result['providers'])} providers), "
        f"{STATIC_OUT.relative_to(ROOT)} "
        f"({len(result['static'])} static lists), "
        f"{ID_MAP_FILE.relative_to(ROOT)}."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
