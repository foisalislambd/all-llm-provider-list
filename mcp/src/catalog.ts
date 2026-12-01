import type { RawData } from "./data.js";
import type { CatalogMeta, CatalogSource, Provider, RawProvider } from "./types.js";

// ---------- normalisation helpers ----------

export function norm(s: string): string {
  return s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").trim();
}

/** Lowercase, keep only [a-z0-9] — used for separator-insensitive matching. */
export function squash(s: string): string {
  return norm(s).replace(/[^a-z0-9]/g, "");
}

function tokens(s: string): string[] {
  return norm(s).split(/[^a-z0-9.]+/).filter(Boolean);
}

export function levenshtein(a: string, b: string, max = 3): number {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      const v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      cur.push(v);
      if (v < rowMin) rowMin = v;
    }
    if (rowMin > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}

function hostOf(url: string | undefined): string | null {
  if (!url || !/^https?:\/\//i.test(url)) return null;
  try {
    return new URL(url).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return null;
  }
}

// ---------- derived fields ----------

const REGION_RULES: Array<[string, RegExp]> = [
  ["EU", /\b(eu|europe|european|gdpr|france|french|germany|german|netherlands|dutch|sweden|swedish|finland|italy|italian|spain|switzerland|swiss|poland)\b/i],
  ["CN", /\b(china|chinese|mainland|aliyun|alibaba cloud cn|baidu|tencent|bytedance|volcengine|zhipu|iflytek)\b/i],
  ["US", /\b(us-only|united states|usa|us region|us-east|us-west)\b/i],
  ["JP", /\b(japan|japanese)\b/i],
  ["KR", /\b(korea|korean)\b/i],
  ["IN", /\b(india|indian)\b/i],
  ["RU", /\b(russia|russian|yandex|sber)\b/i],
  ["UAE", /\b(uae|abu dhabi|dubai|emirates)\b/i],
  ["SG", /\b(singapore)\b/i],
];
const TLD_REGION: Record<string, string> = {
  cn: "CN", eu: "EU", de: "EU", fr: "EU", nl: "EU", se: "EU", fi: "EU", it: "EU", es: "EU", pl: "EU", ch: "EU",
  jp: "JP", kr: "KR", in: "IN", ru: "RU", ae: "UAE", sg: "SG",
};

export const REGION_ALIASES: Record<string, string> = {
  eu: "EU", europe: "EU", gdpr: "EU", cn: "CN", china: "CN", us: "US", usa: "US", jp: "JP", japan: "JP",
  kr: "KR", korea: "KR", in: "IN", india: "IN", ru: "RU", russia: "RU", uae: "UAE", sg: "SG", singapore: "SG",
  local: "Local", "self-hosted": "Local", offline: "Local",
};

export function normalizeRegion(r: string): string {
  return REGION_ALIASES[norm(r)] ?? r.toUpperCase();
}

function deriveRegions(p: RawProvider, domains: string[], local: boolean): string[] {
  const out = new Set<string>();
  const text = `${p.name} ${p.notes ?? ""} ${p.slug}`;
  for (const [region, re] of REGION_RULES) if (re.test(text)) out.add(region);
  if (/-cn$|-china$/.test(p.slug)) out.add("CN");
  for (const d of domains) {
    if (d.startsWith("localhost") || d.startsWith("127.0.0.1")) continue;
    const tld = d.split(".").pop() || "";
    if (TLD_REGION[tld]) out.add(TLD_REGION[tld]);
    if (/\.eu-|eu-central|europe-|\.eu\./.test(d)) out.add("EU");
  }
  if (local) out.add("Local");
  return [...out];
}

function deriveFree(p: RawProvider): boolean {
  if (p.category === "No-auth" || p.category === "Local") return true;
  const notes = p.notes ?? "";
  return /\bfree\b/i.test(notes) && !/\bnot free\b|\bno free\b/i.test(notes);
}

function uniq(list: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const m of list) {
    if (typeof m !== "string") continue;
    const k = m.trim();
    if (!k || seen.has(k)) continue;
    seen.add(k);
    out.push(k);
  }
  return out;
}

export function buildProvider(raw: RawProvider, data: RawData): Provider {
  const website = raw.website ?? "";
  const api = raw.api_base_url ?? "";
  const domains = uniq([hostOf(website), hostOf(api)].filter((x): x is string => !!x));
  const local =
    raw.category === "Local" || /^https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0)/i.test(api);
  const staticList = data.staticModels[raw.slug] ?? [];
  const live = data.liveModels[raw.slug];
  const liveList = live?.models ?? [];
  const popular = raw.popular_models ?? [];
  const sources: string[] = [];
  if (staticList.length) sources.push("static_models.json");
  if (liveList.length) sources.push(`models.json${live?.source ? ` (${live.source})` : ""}`);
  if (popular.length) sources.push("popular_models");
  return {
    ...raw,
    aliases: raw.aliases ?? [],
    popular_models: popular,
    env_variable: raw.env_variable ?? null,
    website,
    api_base_url: api,
    notes: raw.notes ?? "",
    has_base_url: /^https?:\/\//i.test(api) && !api.includes("${"),
    base_url_has_placeholders: /[<{]/.test(api),
    domains,
    regions: deriveRegions(raw, domains, local),
    free_tier: deriveFree(raw),
    local,
    requires_key: !!raw.env_variable,
    models: uniq([...liveList, ...staticList, ...popular]),
    models_source: sources,
    models_updated_at: live?.updated_at ?? null,
  };
}

// ---------- filters ----------

export interface ProviderFilters {
  category?: string | string[];
  openai_compatible?: boolean;
  region?: string;
  free_tier?: boolean;
  local?: boolean;
  requires_key?: boolean;
  has_base_url?: boolean;
  has_models?: boolean;
  serves_model?: string;
}

export function categoryMatches(providerCat: string, wanted: string): boolean {
  const a = squash(providerCat);
  const b = squash(wanted);
  if (!b) return true;
  if (a === b) return true;
  // Friendly synonyms
  const syn: Record<string, string[]> = {
    imagevideo: ["image", "video", "imagevideo"],
    sovereigncloud: ["cloud", "sovereign", "enterprise", "sovereigncloud"],
    gateway: ["gateway", "router", "routers", "gateways"],
    aggregator: ["aggregator", "aggregators"],
    noauth: ["noauth", "nokey", "public"],
    iaas: ["iaas", "inference", "hosting"],
    local: ["local", "selfhosted", "offline"],
    audio: ["audio", "speech", "tts", "stt", "voice"],
    embeddings: ["embeddings", "embedding", "rerank", "reranker"],
    frontier: ["frontier", "lab", "labs"],
    webcookie: ["webcookie", "cookie"],
    cloudagent: ["cloudagent", "agent", "agents"],
  };
  return (syn[a] ?? []).includes(b);
}

// ---------- catalog ----------

export interface ScoredProvider {
  provider: Provider;
  score: number;
  matched: string[];
}

export interface ModelHit {
  model: string;
  providers: Array<{ slug: string; name: string; category: string; openai_compatible: boolean; api_base_url: string; env_variable: string | null }>;
}

export class Catalog {
  readonly providers: Provider[];
  readonly bySlug = new Map<string, Provider>();
  private readonly byAlias = new Map<string, Provider>();
  readonly meta: CatalogMeta;
  /** model id -> provider slugs */
  readonly modelIndex = new Map<string, Set<string>>();

  constructor(data: RawData, meta: { source: CatalogSource; origin: string; loaded_at: string; warnings: string[] }) {
    this.providers = data.providers
      .map((p) => buildProvider(p, data))
      .sort((a, b) => (a.id ?? 0) - (b.id ?? 0));
    for (const p of this.providers) {
      this.bySlug.set(p.slug, p);
      for (const key of [p.slug, p.name, ...p.aliases]) {
        const k = squash(key);
        if (k && !this.byAlias.has(k)) this.byAlias.set(k, p);
      }
      for (const m of p.models) {
        let set = this.modelIndex.get(m);
        if (!set) this.modelIndex.set(m, (set = new Set()));
        set.add(p.slug);
      }
    }
    let total = 0;
    for (const p of this.providers) total += p.models.length;
    this.meta = {
      ...meta,
      models_updated_at: data.modelsUpdatedAt,
      provider_count: this.providers.length,
      model_id_count: total,
      unique_model_ids: this.modelIndex.size,
    };
  }

  /** Resolve by slug, alias, name (case/separator-insensitive), or domain. */
  resolve(query: string): Provider | undefined {
    if (!query) return undefined;
    const q = query.trim();
    const exact = this.bySlug.get(q) ?? this.bySlug.get(q.toLowerCase());
    if (exact) return exact;
    const byAlias = this.byAlias.get(squash(q));
    if (byAlias) return byAlias;
    const host = hostOf(/^https?:/i.test(q) ? q : `https://${q}`);
    if (host && host.includes(".")) {
      const hit = this.providers.find((p) => p.domains.includes(host));
      if (hit) return hit;
    }
    return undefined;
  }

  /** Close slugs for "did you mean" messages. */
  suggest(query: string, limit = 5): string[] {
    return this.search(query, {}, limit * 2)
      .filter((s) => s.score >= 45)
      .slice(0, limit)
      .map((s) => s.provider.slug);
  }

  filter(list: Provider[], f: ProviderFilters): Provider[] {
    const cats = f.category === undefined ? [] : Array.isArray(f.category) ? f.category : [f.category];
    const region = f.region ? normalizeRegion(f.region) : undefined;
    const servedBy = f.serves_model ? new Set(this.searchModels(f.serves_model, { limit: 50 }).flatMap((h) => h.providers.map((p) => p.slug))) : undefined;
    return list.filter((p) => {
      if (cats.length && !cats.some((c) => categoryMatches(p.category, c))) return false;
      if (f.openai_compatible !== undefined && p.openai_compatible !== f.openai_compatible) return false;
      if (region && !p.regions.includes(region)) return false;
      if (f.free_tier !== undefined && p.free_tier !== f.free_tier) return false;
      if (f.local !== undefined && p.local !== f.local) return false;
      if (f.requires_key !== undefined && p.requires_key !== f.requires_key) return false;
      if (f.has_base_url !== undefined && p.has_base_url !== f.has_base_url) return false;
      if (f.has_models !== undefined && p.models.length > 0 !== f.has_models) return false;
      if (servedBy && !servedBy.has(p.slug)) return false;
      return true;
    });
  }

  /** Fuzzy search over name, slug, aliases, notes, domains, category, and popular models. */
  search(query: string, filters: ProviderFilters = {}, limit = 10): ScoredProvider[] {
    const pool = this.filter(this.providers, filters);
    const q = norm(query || "");
    if (!q) return pool.slice(0, limit).map((p) => ({ provider: p, score: 0, matched: [] }));
    const qs = squash(q);
    const qTokens = tokens(q);
    const out: ScoredProvider[] = [];
    for (const p of pool) {
      let score = 0;
      const matched = new Set<string>();
      const ids = [p.slug, p.name, ...p.aliases];
      for (const id of ids) {
        const s = squash(id);
        if (!s) continue;
        if (s === qs) { score = Math.max(score, 100); matched.add("exact"); }
        else if (s.startsWith(qs) && qs.length >= 2) { score = Math.max(score, 70 + Math.min(10, qs.length)); matched.add("prefix"); }
        else if (qs.length >= 3 && s.includes(qs)) { score = Math.max(score, 55); matched.add("name"); }
        else if (qs.length >= 4 && levenshtein(s, qs, 2) <= (qs.length >= 7 ? 2 : 1)) { score = Math.max(score, 50); matched.add("fuzzy"); }
      }
      for (const d of p.domains) {
        if (d === q || d.startsWith(q) || (q.includes(".") && d.endsWith(q))) { score = Math.max(score, 65); matched.add("domain"); }
        else if (qs.length >= 3 && squash(d).includes(qs)) { score = Math.max(score, 35); matched.add("domain"); }
      }
      // token-level matches in notes / category / name / models
      if (qTokens.length) {
        const hay = norm(`${p.name} ${p.aliases.join(" ")} ${p.notes} ${p.category} ${p.domains.join(" ")}`);
        const modelHay = norm(p.popular_models.join(" "));
        let hits = 0;
        for (const t of qTokens) {
          if (t.length < 2) continue;
          if (hay.includes(t)) hits++;
          else if (modelHay.includes(t)) { hits += 0.5; matched.add("model"); }
        }
        if (hits > 0) {
          const frac = hits / qTokens.length;
          score = Math.max(score, Math.round(15 + 30 * frac));
          if (hay.includes(q)) score = Math.max(score, 40);
          matched.add("description");
        }
      }
      if (score > 0) {
        // Small boost for richer entries so well-known providers rank first on ties.
        score += Math.min(4, Math.log10(1 + p.models.length));
        if (p.has_base_url) score += 0.5;
        out.push({ provider: p, score: Math.round(score * 10) / 10, matched: [...matched] });
      }
    }
    out.sort((a, b) => b.score - a.score || a.provider.id - b.provider.id);
    return out.slice(0, limit);
  }

  /** Which providers serve a model id or substring. Separator-insensitive. */
  searchModels(query: string, opts: { limit?: number; exact?: boolean; providerFilters?: ProviderFilters } = {}): ModelHit[] {
    const limit = opts.limit ?? 25;
    const q = norm(query);
    if (!q) return [];
    const qs = squash(q);
    const allowed = opts.providerFilters ? new Set(this.filter(this.providers, opts.providerFilters).map((p) => p.slug)) : undefined;
    const scored: Array<{ model: string; score: number; slugs: string[] }> = [];
    for (const [model, slugSet] of this.modelIndex) {
      const m = norm(model);
      const base = m.includes("/") ? m.slice(m.lastIndexOf("/") + 1) : m;
      let score = 0;
      if (m === q) score = 100;
      else if (base === q) score = 90;
      else if (opts.exact) score = 0;
      else if (base.startsWith(q) || m.startsWith(q)) score = 70;
      else if (m.includes(q)) score = 55;
      else if (qs.length >= 3 && squash(m).includes(qs)) score = 45;
      if (!score) continue;
      let slugs = [...slugSet];
      if (allowed) slugs = slugs.filter((s) => allowed.has(s));
      if (!slugs.length) continue;
      // shorter ids closer to the query rank higher
      score -= Math.min(10, Math.max(0, m.length - q.length) / 4);
      scored.push({ model, score, slugs });
    }
    scored.sort((a, b) => b.score - a.score || b.slugs.length - a.slugs.length || a.model.localeCompare(b.model));
    return scored.slice(0, limit).map((s) => ({
      model: s.model,
      providers: s.slugs
        .map((slug) => this.bySlug.get(slug)!)
        .sort((a, b) => a.id - b.id)
        .map((p) => ({
          slug: p.slug,
          name: p.name,
          category: p.category,
          openai_compatible: p.openai_compatible,
          api_base_url: p.api_base_url,
          env_variable: p.env_variable,
        })),
    }));
  }

  categories(): Array<{ category: string; count: number; openai_compatible: number; with_models: number; examples: string[] }> {
    const map = new Map<string, Provider[]>();
    for (const p of this.providers) {
      const list = map.get(p.category) ?? [];
      list.push(p);
      map.set(p.category, list);
    }
    return [...map.entries()]
      .map(([category, list]) => ({
        category,
        count: list.length,
        openai_compatible: list.filter((p) => p.openai_compatible).length,
        with_models: list.filter((p) => p.models.length).length,
        examples: [...list].sort((a, b) => b.models.length - a.models.length || a.id - b.id).slice(0, 5).map((p) => p.slug),
      }))
      .sort((a, b) => b.count - a.count);
  }

  stats() {
    const regions: Record<string, number> = {};
    for (const p of this.providers) for (const r of p.regions) regions[r] = (regions[r] ?? 0) + 1;
    const top = [...this.providers].sort((a, b) => b.models.length - a.models.length).slice(0, 10);
    const popularModels = [...this.modelIndex.entries()]
      .sort((a, b) => b[1].size - a[1].size)
      .slice(0, 15)
      .map(([model, s]) => ({ model, providers: s.size }));
    return {
      providers: this.providers.length,
      categories: this.categories().length,
      openai_compatible: this.providers.filter((p) => p.openai_compatible).length,
      with_api_key_env: this.providers.filter((p) => p.requires_key).length,
      with_real_base_url: this.providers.filter((p) => p.has_base_url).length,
      local: this.providers.filter((p) => p.local).length,
      free_tier_mentioned: this.providers.filter((p) => p.free_tier).length,
      with_models: this.providers.filter((p) => p.models.length).length,
      model_ids_total: this.meta.model_id_count,
      unique_model_ids: this.meta.unique_model_ids,
      regions,
      by_category: Object.fromEntries(this.categories().map((c) => [c.category, c.count])),
      top_providers_by_models: top.map((p) => ({ slug: p.slug, models: p.models.length })),
      most_widely_served_models: popularModels,
      newest_providers: [...this.providers].sort((a, b) => b.id - a.id).slice(0, 10).map((p) => ({ id: p.id, slug: p.slug, name: p.name })),
      source: this.meta.source,
      origin: this.meta.origin,
      loaded_at: this.meta.loaded_at,
      models_updated_at: this.meta.models_updated_at,
      warnings: this.meta.warnings,
    };
  }
}

// ---------- views ----------

export function summary(p: Provider) {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    category: p.category,
    api_base_url: p.api_base_url,
    env_variable: p.env_variable,
    openai_compatible: p.openai_compatible,
    website: p.website,
    model_count: p.models.length,
    popular_models: p.popular_models.slice(0, 5),
    notes: p.notes,
  };
}

export function details(p: Provider, maxModels = 200) {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    aliases: p.aliases,
    category: p.category,
    website: p.website,
    api_base_url: p.api_base_url,
    models_endpoint: p.has_base_url ? `${p.api_base_url.replace(/\/+$/, "")}/models` : null,
    env_variable: p.env_variable,
    openai_compatible: p.openai_compatible,
    notes: p.notes,
    popular_models: p.popular_models,
    derived: {
      has_base_url: p.has_base_url,
      base_url_has_placeholders: p.base_url_has_placeholders,
      domains: p.domains,
      regions: p.regions,
      free_tier: p.free_tier,
      local: p.local,
      requires_key: p.requires_key,
    },
    model_count: p.models.length,
    models: p.models.slice(0, maxModels),
    models_truncated: p.models.length > maxModels,
    models_source: p.models_source,
    models_updated_at: p.models_updated_at,
    source_file: `data/providers/${p.slug}.json`,
    source_url: `https://github.com/foisalislambd/all-llm-provider-list/blob/main/data/providers/${p.slug}.json`,
  };
}
