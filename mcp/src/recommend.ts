import { Catalog, categoryMatches, normalizeRegion, summary } from "./catalog.js";
import type { Provider } from "./types.js";

export interface RecommendInput {
  need?: string;
  category?: string;
  openai_compatible?: boolean;
  local?: boolean;
  region?: string;
  model?: string;
  free_tier?: boolean;
  no_key?: boolean;
  limit?: number;
}

interface ParsedNeeds {
  categories: string[];
  openai_compatible?: boolean;
  local?: boolean;
  region?: string;
  model?: string;
  free_tier?: boolean;
  no_key?: boolean;
  cheap?: boolean;
  fast?: boolean;
  quality?: boolean;
  keywords: string[];
}

const CATEGORY_KEYWORDS: Array<[RegExp, string[]]> = [
  [/\b(gateway|router|routing|one key|single key|unified|proxy|fallback)\b/i, ["Gateway", "Aggregator"]],
  [/\b(aggregator|marketplace)\b/i, ["Aggregator"]],
  [/\b(local|offline|self[- ]?host(ed)?|on[- ]?prem|my own (machine|gpu|computer)|air[- ]?gapped)\b/i, ["Local"]],
  [/\b(image|images|video|videos|diffusion|text[- ]to[- ](image|video)|img)\b/i, ["Image / Video"]],
  [/\b(audio|speech|tts|stt|voice|transcri\w*|whisper)\b/i, ["Audio"]],
  [/\b(embed\w*|rerank\w*|vector|retrieval|rag)\b/i, ["Embeddings"]],
  [/\b(search|crawl\w*|scrap\w*|web fetch)\b/i, ["Search"]],
  [/\b(enterprise|azure|bedrock|vertex|sovereign|compliance)\b/i, ["Sovereign / Cloud"]],
  [/\b(frontier|foundation|lab)\b/i, ["Frontier"]],
  [/\b(open[- ]?weights?|open[- ]?source models?|inference|serverless|gpu)\b/i, ["IaaS"]],
  [/\b(coding agent|cloud agent|background agent)\b/i, ["Cloud Agent", "OAuth"]],
  [/\b(oauth|subscription|copilot|claude code|codex)\b/i, ["OAuth"]],
  [/\b(no[- ]?auth|no[- ]?key|without (an )?(api )?key|keyless)\b/i, ["No-auth"]],
];

export function parseNeeds(input: RecommendInput, catalog: Catalog): ParsedNeeds {
  const text = input.need ?? "";
  const parsed: ParsedNeeds = { categories: [], keywords: [] };
  for (const [re, cats] of CATEGORY_KEYWORDS) if (re.test(text)) parsed.categories.push(...cats);
  if (input.category) parsed.categories = [input.category, ...parsed.categories];
  parsed.categories = [...new Set(parsed.categories)];

  if (/openai[- ]?compat\w*|openai[- ]?style|drop[- ]?in/i.test(text)) parsed.openai_compatible = true;
  if (/\b(local|offline|self[- ]?host)/i.test(text)) parsed.local = true;
  if (/\bfree\b/i.test(text)) parsed.free_tier = true;
  if (/\b(no[- ]?key|no[- ]?auth|keyless|without (an )?(api )?key)\b/i.test(text)) parsed.no_key = true;
  if (/\b(cheap|cheapest|low[- ]?cost|budget|affordable|inexpensive)\b/i.test(text)) parsed.cheap = true;
  if (/\b(fast|fastest|low[- ]?latency|speed|quick)\b/i.test(text)) parsed.fast = true;
  if (/\b(best|smartest|reasoning|quality|frontier|sota)\b/i.test(text)) parsed.quality = true;

  const REGION_WORDS: Record<string, string> = {
    eu: "EU", europe: "EU", european: "EU", gdpr: "EU", china: "CN", chinese: "CN", cn: "CN",
    japan: "JP", japanese: "JP", korea: "KR", korean: "KR", india: "IN", indian: "IN",
    russia: "RU", russian: "RU", uae: "UAE", singapore: "SG", usa: "US",
  };
  const explicit = text.match(/\bregion\s*[:=]?\s*([a-z]+)/i);
  if (explicit) parsed.region = REGION_WORDS[explicit[1].toLowerCase()] ?? normalizeRegion(explicit[1]);
  else {
    const m = text.match(new RegExp(`\\b(${Object.keys(REGION_WORDS).join("|")})\\b`, "i"));
    if (m) parsed.region = REGION_WORDS[m[1].toLowerCase()];
  }
  if (input.region) parsed.region = normalizeRegion(input.region);

  const modelMatch = text.match(/\bmodel\s*[:=]?\s*["'`]?([A-Za-z0-9][\w.:/-]{1,80})/i);
  if (input.model) parsed.model = input.model;
  else if (modelMatch && !/^(id|ids|name|names|x)$/i.test(modelMatch[1])) parsed.model = modelMatch[1];
  else {
    // Any token that looks like a known model family (has a digit or a dash and is served somewhere).
    for (const tok of text.split(/[\s,;]+/)) {
      const t = tok.replace(/^[^\w]+|[^\w.]+$/g, "");
      if (t.length >= 3 && /\d/.test(t) && /[a-z]/i.test(t) && catalog.searchModels(t, { limit: 1 }).length) {
        parsed.model = t;
        break;
      }
    }
    if (!parsed.model) {
      for (const fam of ["kimi", "llama", "qwen", "deepseek", "mistral", "mixtral", "gemma", "claude", "gpt", "gemini", "grok", "glm", "minimax", "phi", "flux", "whisper", "sdxl"]) {
        if (new RegExp(`\\b${fam}\\b`, "i").test(text)) { parsed.model = fam; break; }
      }
    }
  }

  if (input.openai_compatible !== undefined) parsed.openai_compatible = input.openai_compatible;
  if (input.local !== undefined) parsed.local = input.local;
  if (input.free_tier !== undefined) parsed.free_tier = input.free_tier;
  if (input.no_key !== undefined) parsed.no_key = input.no_key;
  parsed.keywords = text.toLowerCase().split(/[^a-z0-9.-]+/).filter((w) => w.length > 3);
  return parsed;
}

const WELL_KNOWN = new Set([
  "openai", "anthropic", "google-ai-studio", "groq", "mistral", "deepseek", "together", "fireworks", "openrouter",
  "deepinfra", "cerebras", "xai", "ollama", "lm-studio", "vllm", "nvidia-nim", "huggingface", "perplexity", "cohere",
  "sambanova", "nebius", "scaleway", "ovhcloud", "portkey", "litellm", "azure-openai", "bedrock", "vertex-ai", "moonshot",
  "dashscope", "novita", "hyperbolic", "replicate", "fal", "elevenlabs", "voyage", "jina", "tavily", "exa",
]);
const CHEAP = new Set(["groq", "deepinfra", "together", "siliconflow", "novita", "hyperbolic", "cerebras", "deepseek", "fireworks", "nebius", "openrouter", "chutes"]);
const FAST = new Set(["groq", "cerebras", "sambanova", "fireworks", "together"]);
const QUALITY = new Set(["openai", "anthropic", "google-ai-studio", "xai", "deepseek", "moonshot", "mistral"]);

export function recommend(catalog: Catalog, input: RecommendInput) {
  const needs = parseNeeds(input, catalog);
  const limit = Math.min(Math.max(input.limit ?? 8, 1), 50);
  const modelHits = needs.model ? catalog.searchModels(needs.model, { limit: 40 }) : [];
  const modelServers = new Map<string, string[]>();
  for (const h of modelHits) for (const p of h.providers) {
    const list = modelServers.get(p.slug) ?? [];
    if (list.length < 5) list.push(h.model);
    modelServers.set(p.slug, list);
  }

  const results: Array<{ provider: Provider; score: number; reasons: string[] }> = [];
  for (const p of catalog.providers) {
    if (p.category === "Web Cookie") continue; // unofficial adapters are never recommended
    const reasons: string[] = [];
    let score = 0;
    // Hard filters
    if (needs.openai_compatible === true && !p.openai_compatible) continue;
    if (needs.local === true && !p.local) continue;
    if (needs.local === false && p.local) continue;
    if (needs.region && !p.regions.includes(needs.region)) continue;
    if (needs.no_key && p.requires_key) continue;
    if (needs.model && modelHits.length && !modelServers.has(p.slug)) continue;
    if (input.category && !categoryMatches(p.category, input.category)) continue;

    if (needs.categories.length) {
      const idx = needs.categories.findIndex((c) => categoryMatches(p.category, c));
      if (idx >= 0) { score += 30 - Math.min(idx, 3) * 3; reasons.push(`category ${p.category}`); }
      else if (!needs.model) continue;
    }
    if (needs.model && modelServers.has(p.slug)) {
      score += 35;
      reasons.push(`serves ${modelServers.get(p.slug)!.slice(0, 3).join(", ")}`);
    }
    if (needs.region) reasons.push(`region ${needs.region}`);
    if (needs.openai_compatible) reasons.push("OpenAI-compatible");
    if (needs.free_tier) {
      if (p.free_tier) { score += 12; reasons.push("free tier / free models mentioned"); }
      else score -= 5;
    }
    if (needs.cheap && CHEAP.has(p.slug)) { score += 10; reasons.push("known for low prices"); }
    if (needs.fast && (FAST.has(p.slug) || /fast|latency|speed|lpu|wafer/i.test(p.notes))) { score += 10; reasons.push("known for speed"); }
    if (needs.quality && (QUALITY.has(p.slug) || p.category === "Frontier")) { score += 10; reasons.push("frontier-quality models"); }
    // keyword overlap with notes
    const hay = `${p.name} ${p.notes}`.toLowerCase();
    const kw = needs.keywords.filter((k) => hay.includes(k)).length;
    if (kw) { score += Math.min(10, kw * 3); }
    if (p.has_base_url && !p.base_url_has_placeholders) score += 4;
    if (p.openai_compatible) score += 3;
    if (WELL_KNOWN.has(p.slug)) { score += 8; }
    score += Math.min(6, Math.log2(1 + p.models.length));
    if (!needs.categories.length && !needs.model && !needs.region && !needs.local && !needs.free_tier && !needs.no_key && !needs.openai_compatible && kw === 0) continue;
    results.push({ provider: p, score: Math.round(score * 10) / 10, reasons });
  }
  results.sort((a, b) => b.score - a.score || a.provider.id - b.provider.id);
  return {
    interpreted_needs: {
      categories: needs.categories,
      openai_compatible: needs.openai_compatible ?? null,
      local: needs.local ?? null,
      region: needs.region ?? null,
      model: needs.model ?? null,
      free_tier: needs.free_tier ?? null,
      no_key: needs.no_key ?? null,
      cheap: !!needs.cheap,
      fast: !!needs.fast,
      quality: !!needs.quality,
    },
    total_matches: results.length,
    recommendations: results.slice(0, limit).map((r) => ({ ...summary(r.provider), score: r.score, reasons: r.reasons, regions: r.provider.regions, free_tier: r.provider.free_tier })),
    caveat: "Rule-based ranking from catalog fields and notes; regions and free tiers are inferred heuristically. Confirm pricing and terms on the provider's site.",
  };
}
