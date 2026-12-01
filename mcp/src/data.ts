import { mkdir, readFile, writeFile, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { Catalog } from "./catalog.js";
import type { CatalogSource, LiveModelsEntry, RawProvider } from "./types.js";

export const DEFAULT_DATA_URL =
  "https://raw.githubusercontent.com/foisalislambd/all-llm-provider-list/main/data";

const FILES = {
  providers: "providers.json",
  static: "static_models.json",
  models: "models.json",
} as const;

export interface RawData {
  providers: RawProvider[];
  staticModels: Record<string, string[]>;
  liveModels: Record<string, LiveModelsEntry>;
  modelsUpdatedAt: string | null;
}

export interface LoaderOptions {
  dataUrl?: string;
  dataDir?: string;
  offline?: boolean;
  ttlSeconds?: number;
  cacheDir?: string | null;
  fetchTimeoutMs?: number;
  snapshotDir?: string;
}

function envNumber(name: string, fallback: number): number {
  const v = process.env[name];
  if (v === undefined || v === "") return fallback;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

function envBool(name: string): boolean {
  const v = (process.env[name] || "").toLowerCase();
  return v === "1" || v === "true" || v === "yes";
}

export function optionsFromEnv(overrides: LoaderOptions = {}): Required<Omit<LoaderOptions, "dataDir" | "cacheDir">> & {
  dataDir?: string;
  cacheDir: string | null;
} {
  const cacheEnv = process.env.LLM_PROVIDERS_CACHE_DIR;
  const disableDisk = cacheEnv === "" || cacheEnv === "0" || cacheEnv === "off";
  const defaultCache = join(
    process.env.XDG_CACHE_HOME || (homedir() ? join(homedir(), ".cache") : tmpdir()),
    "all-llm-provider-list-mcp",
  );
  return {
    dataUrl: overrides.dataUrl ?? process.env.LLM_PROVIDERS_DATA_URL ?? DEFAULT_DATA_URL,
    dataDir: overrides.dataDir ?? (process.env.LLM_PROVIDERS_DATA_DIR || undefined),
    offline: overrides.offline ?? envBool("LLM_PROVIDERS_OFFLINE"),
    ttlSeconds: overrides.ttlSeconds ?? envNumber("LLM_PROVIDERS_CACHE_TTL", 3600),
    cacheDir:
      overrides.cacheDir !== undefined ? overrides.cacheDir : disableDisk ? null : cacheEnv || defaultCache,
    fetchTimeoutMs: overrides.fetchTimeoutMs ?? envNumber("LLM_PROVIDERS_FETCH_TIMEOUT_MS", 10000),
    snapshotDir: overrides.snapshotDir ?? defaultSnapshotDir(),
  };
}

export function defaultSnapshotDir(): string {
  const here = dirname(fileURLToPath(import.meta.url));
  // dist/ or src/ -> package root/snapshot
  const pkgSnapshot = resolve(here, "..", "snapshot");
  if (existsSync(join(pkgSnapshot, FILES.providers))) return pkgSnapshot;
  // Running from the repo without a build: use ../data directly.
  return resolve(here, "..", "..", "data");
}

export function parseRaw(providersJson: unknown, staticJson: unknown, modelsJson: unknown): RawData {
  if (!Array.isArray(providersJson)) throw new Error("providers.json must be a JSON array");
  for (const p of providersJson) {
    if (!p || typeof p !== "object" || typeof (p as RawProvider).slug !== "string" || typeof (p as RawProvider).name !== "string") {
      throw new Error("providers.json has an entry without name/slug");
    }
  }
  let staticModels: Record<string, string[]> = {};
  if (staticJson && typeof staticJson === "object") {
    const s = (staticJson as { providers?: unknown }).providers ?? staticJson;
    if (s && typeof s === "object") staticModels = s as Record<string, string[]>;
  }
  let liveModels: Record<string, LiveModelsEntry> = {};
  let modelsUpdatedAt: string | null = null;
  if (modelsJson && typeof modelsJson === "object") {
    const m = modelsJson as { providers?: unknown; updated_at?: string };
    if (m.providers && typeof m.providers === "object") liveModels = m.providers as Record<string, LiveModelsEntry>;
    if (typeof m.updated_at === "string") modelsUpdatedAt = m.updated_at;
  }
  return { providers: providersJson as RawProvider[], staticModels, liveModels, modelsUpdatedAt };
}

async function readJsonFile(path: string): Promise<unknown | undefined> {
  try {
    return JSON.parse(await readFile(path, "utf8"));
  } catch {
    return undefined;
  }
}

async function readDir(dir: string): Promise<RawData> {
  const providers = await readJsonFile(join(dir, FILES.providers));
  if (providers === undefined) throw new Error(`cannot read ${join(dir, FILES.providers)}`);
  const staticJson = await readJsonFile(join(dir, FILES.static));
  const modelsJson = await readJsonFile(join(dir, FILES.models));
  return parseRaw(providers, staticJson, modelsJson);
}

async function fetchJson(url: string, timeoutMs: number, required: boolean): Promise<unknown | undefined> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: { "user-agent": "all-llm-provider-list-mcp", accept: "application/json" },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
    return await res.json();
  } catch (err) {
    if (required) throw err instanceof Error ? err : new Error(String(err));
    return undefined;
  } finally {
    clearTimeout(timer);
  }
}

export interface LoadResult {
  data: RawData;
  source: CatalogSource;
  origin: string;
  warnings: string[];
}

/**
 * Loads the catalog with layered fallbacks and caching:
 * local dir (if set) → memory (fresh) → disk cache (fresh) → remote → disk cache (stale) → bundled snapshot.
 */
export class CatalogStore {
  readonly opts: ReturnType<typeof optionsFromEnv>;
  private current: Catalog | null = null;
  private loadedAtMs = 0;
  private inflight: Promise<Catalog> | null = null;

  constructor(options: LoaderOptions = {}) {
    this.opts = optionsFromEnv(options);
  }

  /** The currently loaded catalog, if any (no loading). */
  peek(): Catalog | null {
    return this.current;
  }

  private isFresh(): boolean {
    if (!this.current) return false;
    if (this.current.meta.source === "snapshot" && !this.opts.offline) {
      // Snapshot was a fallback; retry remote after a short back-off.
      return Date.now() - this.loadedAtMs < Math.min(this.opts.ttlSeconds, 300) * 1000;
    }
    return Date.now() - this.loadedAtMs < this.opts.ttlSeconds * 1000;
  }

  async get(): Promise<Catalog> {
    if (this.current && this.isFresh()) return this.current;
    return this.refresh(false);
  }

  async refresh(force: boolean): Promise<Catalog> {
    if (this.inflight) return this.inflight;
    this.inflight = (async () => {
      try {
        const res = await this.load(force);
        const cat = new Catalog(res.data, {
          source: res.source,
          origin: res.origin,
          loaded_at: new Date().toISOString(),
          warnings: res.warnings,
        });
        this.current = cat;
        this.loadedAtMs = Date.now();
        return cat;
      } catch (err) {
        if (this.current) {
          this.current.meta.warnings.push(`refresh failed: ${(err as Error).message}`);
          this.loadedAtMs = Date.now();
          return this.current;
        }
        throw err;
      } finally {
        this.inflight = null;
      }
    })();
    return this.inflight;
  }

  private async load(force: boolean): Promise<LoadResult> {
    const warnings: string[] = [];
    const o = this.opts;

    if (o.dataDir) {
      const dir = resolve(o.dataDir);
      return { data: await readDir(dir), source: "local", origin: dir, warnings };
    }

    if (!o.offline) {
      // Fresh disk cache avoids a network round-trip on every process start.
      if (!force && o.cacheDir) {
        const cached = await this.readDiskCache(true);
        if (cached) return { data: cached, source: "disk-cache", origin: o.cacheDir, warnings };
      }
      try {
        const base = o.dataUrl.replace(/\/+$/, "");
        const [p, s, m] = await Promise.all([
          fetchJson(`${base}/${FILES.providers}`, o.fetchTimeoutMs, true),
          fetchJson(`${base}/${FILES.static}`, o.fetchTimeoutMs, false),
          fetchJson(`${base}/${FILES.models}`, o.fetchTimeoutMs, false),
        ]);
        const data = parseRaw(p, s, m);
        if (s === undefined) warnings.push("static_models.json could not be fetched");
        if (m === undefined) warnings.push("models.json could not be fetched");
        await this.writeDiskCache(p, s, m).catch((e) => warnings.push(`disk cache write failed: ${(e as Error).message}`));
        return { data, source: "remote", origin: base, warnings };
      } catch (err) {
        warnings.push(`remote fetch failed: ${(err as Error).message}`);
      }
      if (o.cacheDir) {
        const cached = await this.readDiskCache(false);
        if (cached) return { data: cached, source: "disk-cache", origin: o.cacheDir, warnings };
      }
    }

    const data = await readDir(o.snapshotDir);
    return { data, source: "snapshot", origin: o.snapshotDir, warnings };
  }

  private async readDiskCache(requireFresh: boolean): Promise<RawData | null> {
    const dir = this.opts.cacheDir;
    if (!dir) return null;
    try {
      const st = await stat(join(dir, FILES.providers));
      if (requireFresh && Date.now() - st.mtimeMs > this.opts.ttlSeconds * 1000) return null;
      const meta = (await readJsonFile(join(dir, "meta.json"))) as { data_url?: string } | undefined;
      if (meta?.data_url && meta.data_url !== this.opts.dataUrl) return null;
      return await readDir(dir);
    } catch {
      return null;
    }
  }

  private async writeDiskCache(p: unknown, s: unknown, m: unknown): Promise<void> {
    const dir = this.opts.cacheDir;
    if (!dir) return;
    await mkdir(dir, { recursive: true });
    if (s !== undefined) await writeFile(join(dir, FILES.static), JSON.stringify(s));
    if (m !== undefined) await writeFile(join(dir, FILES.models), JSON.stringify(m));
    await writeFile(join(dir, "meta.json"), JSON.stringify({ data_url: this.opts.dataUrl, fetched_at: new Date().toISOString() }));
    // Write providers last: its mtime marks the cache as fresh.
    await writeFile(join(dir, FILES.providers), JSON.stringify(p));
  }
}
