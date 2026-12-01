#!/usr/bin/env python3
"""Validate per-provider source files and (optionally) PR path rules.

Exit codes:
  0  all checks passed
  1  validation or path-rule failure (messages printed to stderr)
"""

from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PROVIDERS_DIR = ROOT / "data" / "providers"
ID_MAP_FILE = ROOT / "data" / "id_map.json"

SLUG_RE = re.compile(r"^[a-z0-9][a-z0-9._-]*$")
CATEGORIES = {
    "Frontier",
    "IaaS",
    "Sovereign / Cloud",
    "Gateway",
    "Aggregator",
    "OAuth",
    "Web Cookie",
    "No-auth",
    "Search",
    "Audio",
    "Image / Video",
    "Cloud Agent",
    "Embeddings",
    "Specialized",
    "Local",
}
REQUIRED_FIELDS = (
    "name",
    "slug",
    "category",
    "website",
    "api_base_url",
    "openai_compatible",
    "notes",
)
OPTIONAL_FIELDS = {
    "aliases": list,
    "popular_models": list,
    "env_variable": (str, type(None)),
    "models": list,
}
ALLOWED_FIELDS = set(REQUIRED_FIELDS) | set(OPTIONAL_FIELDS)

# Files contributors must not edit. The build on main regenerates them.
GENERATED_FILES = {
    "README.md",
    "data/providers.json",
    "data/static_models.json",
    "data/models.json",
    "data/id_map.json",
}

# Tooling / docs that maintainers may change in the same repo.
ALLOWED_NONE_PROVIDER_PREFIXES = (
    "data/providers/",
    "docs/",
    "scripts/",
    ".github/",
)
ALLOWED_NONE_PROVIDER_FILES = {
    "llm_lookup.py",
    ".gitignore",
    "LICENSE",
    "LICENSE.md",
}


class DuplicateKeyError(ValueError):
    pass


def load_json_no_dup_keys(path: Path):
    def hook(pairs):
        keys = [k for k, _ in pairs]
        dups = [k for k, c in Counter(keys).items() if c > 1]
        if dups:
            raise DuplicateKeyError(f"duplicate keys {dups}")
        return dict(pairs)

    with path.open(encoding="utf-8") as f:
        return json.load(f, object_pairs_hook=hook)


def provider_files() -> list[Path]:
    if not PROVIDERS_DIR.is_dir():
        return []
    return sorted(p for p in PROVIDERS_DIR.glob("*.json") if p.is_file())


def _ok_list_of_strings(value, field: str, slug: str) -> str | None:
    if not isinstance(value, list):
        return f"{slug}: `{field}` must be a list of strings"
    bad = [x for x in value if not isinstance(x, str) or not x.strip()]
    if bad:
        return f"{slug}: `{field}` must contain only non-empty strings"
    return None


def validate_provider(path: Path, data: dict) -> list[str]:
    errors: list[str] = []
    rel = path.relative_to(ROOT).as_posix()
    stem = path.stem

    if not isinstance(data, dict):
        return [f"{rel}: file must contain a JSON object"]

    if "id" in data:
        errors.append(
            f"{rel}: do not include an `id` field. IDs are assigned automatically "
            "when your PR is merged. Remove `id` and keep `slug` as the identifier."
        )

    unknown = set(data) - ALLOWED_FIELDS - {"id"}
    if unknown:
        errors.append(
            f"{rel}: unknown fields {sorted(unknown)}. Allowed fields: "
            + ", ".join(sorted(ALLOWED_FIELDS))
        )

    for field in REQUIRED_FIELDS:
        if field not in data:
            errors.append(f"{rel}: missing required field `{field}`")

    slug = data.get("slug")
    if isinstance(slug, str):
        if not SLUG_RE.match(slug):
            errors.append(
                f"{rel}: slug {slug!r} must be lowercase letters, digits, "
                "dots, underscores, or hyphens, and start with a letter or digit."
            )
        if slug != stem:
            errors.append(
                f"{rel}: filename must be `data/providers/{slug}.json` "
                f"(it is `{path.name}`). Rename the file to match the slug."
            )
    elif "slug" in data:
        errors.append(f"{rel}: `slug` must be a string")

    if "name" in data and not (isinstance(data["name"], str) and data["name"].strip()):
        errors.append(f"{rel}: `name` must be a non-empty string")

    if "category" in data:
        if data["category"] not in CATEGORIES:
            errors.append(
                f"{rel}: category {data['category']!r} is not valid. "
                f"Use one of: {', '.join(sorted(CATEGORIES))}"
            )

    if "website" in data and not isinstance(data["website"], str):
        errors.append(f"{rel}: `website` must be a string")
    if "api_base_url" in data and not isinstance(data["api_base_url"], str):
        errors.append(f"{rel}: `api_base_url` must be a string")
    if "notes" in data and not isinstance(data["notes"], str):
        errors.append(f"{rel}: `notes` must be a string")
    if "openai_compatible" in data and not isinstance(data["openai_compatible"], bool):
        errors.append(f"{rel}: `openai_compatible` must be true or false")

    if "env_variable" in data and not isinstance(data["env_variable"], (str, type(None))):
        errors.append(f"{rel}: `env_variable` must be a string or null")

    for field in ("aliases", "popular_models", "models"):
        if field in data:
            err = _ok_list_of_strings(data[field], field, rel)
            if err:
                errors.append(err)

    return errors


def validate_sources() -> list[str]:
    errors: list[str] = []
    files = provider_files()
    if not files:
        return ["No provider files found under data/providers/*.json"]

    slugs: list[str] = []
    alias_owners: dict[str, str] = {}

    for path in files:
        try:
            data = load_json_no_dup_keys(path)
        except DuplicateKeyError as exc:
            errors.append(f"{path.relative_to(ROOT).as_posix()}: {exc}")
            continue
        except json.JSONDecodeError as exc:
            errors.append(
                f"{path.relative_to(ROOT).as_posix()}: invalid JSON ({exc.msg} "
                f"at line {exc.lineno})"
            )
            continue

        errors.extend(validate_provider(path, data))
        slug = data.get("slug") if isinstance(data, dict) else None
        if isinstance(slug, str):
            slugs.append(slug)
            for alias in data.get("aliases") or []:
                if not isinstance(alias, str):
                    continue
                key = alias.strip().lower()
                if not key:
                    continue
                if key in alias_owners and alias_owners[key] != slug:
                    errors.append(
                        f"{path.relative_to(ROOT).as_posix()}: alias {alias!r} "
                        f"is already used by `{alias_owners[key]}`"
                    )
                else:
                    alias_owners[key] = slug

    counts = Counter(slugs)
    for slug, n in sorted(counts.items()):
        if n > 1:
            errors.append(f"slug `{slug}` appears in {n} files; slugs must be unique")

    if ID_MAP_FILE.exists():
        try:
            id_map = load_json_no_dup_keys(ID_MAP_FILE)
        except DuplicateKeyError as exc:
            errors.append(f"data/id_map.json: {exc}")
        except json.JSONDecodeError as exc:
            errors.append(f"data/id_map.json: invalid JSON ({exc})")
        else:
            if not isinstance(id_map, dict):
                errors.append("data/id_map.json: must be a JSON object of slug → id")
            else:
                ids = []
                for slug, pid in id_map.items():
                    if not isinstance(slug, str) or not isinstance(pid, int):
                        errors.append(
                            f"data/id_map.json: entries must be string slugs and integer ids "
                            f"(got {slug!r}: {pid!r})"
                        )
                        continue
                    ids.append(pid)
                id_counts = Counter(ids)
                for pid, n in sorted(id_counts.items()):
                    if n > 1:
                        owners = [s for s, i in id_map.items() if i == pid]
                        errors.append(
                            f"data/id_map.json: id {pid} is assigned to more than one slug: {owners}"
                        )

    return errors


def _changed_files(base: str) -> list[str]:
    subprocess.check_call(
        ["git", "rev-parse", "--verify", base],
        cwd=ROOT,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    raw = subprocess.check_output(
        ["git", "diff", "--name-only", "-z", f"{base}...HEAD"],
        cwd=ROOT,
    )
    return [p for p in raw.decode().split("\0") if p]


def validate_pr_paths(base: str) -> list[str]:
    """Fail if the PR edits generated artifacts. Keep the message actionable."""
    errors: list[str] = []
    try:
        changed = _changed_files(base)
    except subprocess.CalledProcessError:
        return [
            f"Could not diff against {base!r}. In CI, check out the PR with fetch-depth: 0."
        ]

    if not changed:
        return []

    # Only treat id_map as generated once it already exists on the base branch,
    # so the first migration PR can add it.
    generated = set(GENERATED_FILES)
    base_has_id_map = (
        subprocess.call(
            ["git", "cat-file", "-e", f"{base}:data/id_map.json"],
            cwd=ROOT,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        == 0
    )
    if not base_has_id_map:
        generated.discard("data/id_map.json")

    touched_generated = [p for p in changed if p in generated]
    if touched_generated:
        listed = ", ".join(f"`{p}`" for p in touched_generated)
        errors.append(
            "Please don't edit generated files in a pull request: "
            + listed
            + ".\n\n"
            "To add or update a provider, create or edit only "
            "`data/providers/<slug>.json` (include a `models` list for known model IDs). "
            "Do not set an `id`, and do not edit README.md, data/providers.json, "
            "data/static_models.json, or data/models.json.\n\n"
            "After your PR is merged, a GitHub Action assigns a stable id, "
            "rebuilds the combined JSON files, and regenerates the README."
        )

    return errors


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--diff-base",
        help="Git ref to diff against for PR path checks (e.g. the pull request base SHA)",
    )
    args = parser.parse_args()

    errors = validate_sources()
    if args.diff_base:
        errors.extend(validate_pr_paths(args.diff_base))

    if errors:
        print("Provider catalog checks failed:\n", file=sys.stderr)
        for err in errors:
            print(f"  • {err}\n", file=sys.stderr)
        print(
            "See docs/contributing.md for the file format and an example.",
            file=sys.stderr,
        )
        return 1

    n = len(provider_files())
    print(f"OK: {n} provider files passed validation.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
