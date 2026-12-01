import { McpServer, ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import { Catalog, details, summary, type ProviderFilters } from "./catalog.js";
import { CatalogStore, type LoaderOptions } from "./data.js";
import { checkEndpoint } from "./endpoint.js";
import { recommend } from "./recommend.js";
import { SNIPPET_LANGUAGES, clientSnippets, envLines, type SnippetLanguage } from "./snippets.js";
import type { Provider } from "./types.js";
import { VERSION } from "./version.js";

export { Catalog, CatalogStore, VERSION };

// ---------- result helpers ----------

function ok(text: string, data: Record<string, unknown>): CallToolResult {
  return {
    content: [
      { type: "text", text },
      { type: "text", text: JSON.stringify(data, null, 2) },
    ],
    structuredContent: data,
  };
}

function fail(message: string, extra: Record<string, unknown> = {}): CallToolResult {
  return {
    isError: true,
    content: [{ type: "text", text: message }],
    structuredContent: { error: message, ...extra },
  };
}

class UserError extends Error {
  constructor(message: string, readonly extra: Record<string, unknown> = {}) {
    super(message);
  }
}

function wrap<A>(fn: (args: A) => Promise<CallToolResult>) {
  return async (args: A): Promise<CallToolResult> => {
    try {
      return await fn(args);
    } catch (err) {
      if (err instanceof UserError) return fail(err.message, err.extra);
      return fail(`Error: ${(err as Error).message ?? String(err)}`);
    }
  };
}

function need(catalog: Catalog, query: string): Provider {
  const p = catalog.resolve(query);
  if (!p) {
    const suggestions = catalog.suggest(query);
    throw new UserError(
      `Provider "${query}" not found.${suggestions.length ? ` Did you mean: ${suggestions.join(", ")}?` : ""} Use search_providers to find the slug.`,
      { suggestions },
    );
  }
  return p;
}

function line(p: Provider): string {
  const bits = [`${p.name} [${p.slug}]`, p.category];
  if (p.api_base_url) bits.push(p.api_base_url);
  if (p.env_variable) bits.push(p.env_variable);
  bits.push(p.openai_compatible ? "OpenAI-compatible" : "native API");
  if (p.models.length) bits.push(`${p.models.length} models`);
  return `- ${bits.join(" · ")}`;
}

// ---------- shared zod pieces ----------

const filterShape = {
  category: z
    .string()
    .optional()
    .describe('Category filter, e.g. "Gateway", "IaaS", "Frontier", "Local", "Image / Video", "Audio", "Embeddings", "Search", "Sovereign / Cloud", "Aggregator", "OAuth", "No-auth", "Specialized". Friendly synonyms like "router", "image", "speech", "embedding" also work.'),
  openai_compatible: z.boolean().optional().describe("Only providers whose API is (true) or is not (false) OpenAI-compatible."),
  region: z.string().optional().describe('Region inferred from notes/domains: "EU", "CN", "US", "JP", "KR", "IN", "RU", "UAE", "SG", or "Local".'),
  free_tier: z.boolean().optional().describe("Only providers whose notes mention a free tier/free models (plus local and no-auth). Heuristic."),
  local: z.boolean().optional().describe("Only local/self-hosted (true) or only hosted (false) providers."),
  requires_key: z.boolean().optional().describe("Only providers that list an API key env var (true) or do not (false)."),
  has_models: z.boolean().optional().describe("Only providers with a known model list."),
  serves_model: z.string().optional().describe('Only providers serving a model matching this id/substring, e.g. "kimi-k2" or "llama-3.3-70b".'),
};

function pickFilters(a: Partial<Record<keyof typeof filterShape, unknown>>): ProviderFilters {
  return {
    category: a.category as string | undefined,
    openai_compatible: a.openai_compatible as boolean | undefined,
    region: a.region as string | undefined,
    free_tier: a.free_tier as boolean | undefined,
    local: a.local as boolean | undefined,
    requires_key: a.requires_key as boolean | undefined,
    has_models: a.has_models as boolean | undefined,
    serves_model: a.serves_model as string | undefined,
  };
}

const READ_ONLY = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } as const;

export interface CreateServerOptions extends LoaderOptions {
  store?: CatalogStore;
}

export function createServer(options: CreateServerOptions = {}): { server: McpServer; store: CatalogStore } {
  const store = options.store ?? new CatalogStore(options);
  const server = new McpServer(
    { name: "all-llm-provider-list", version: VERSION },
    {
      capabilities: { logging: {} },
      instructions:
        "Catalog of 700+ LLM / AI API providers (base URLs, API key env vars, OpenAI compatibility, model IDs) from github.com/foisalislambd/all-llm-provider-list. " +
        "Typical flow: search_providers or recommend_providers → get_provider → get_client_snippet / get_env_setup. " +
        "Use search_models to find which providers serve a model (e.g. 'kimi', 'llama-3.3-70b'). Data refreshes from GitHub main automatically.",
    },
  );

  // ---------------- tools ----------------

  server.registerTool(
    "search_providers",
    {
      title: "Search providers",
      description:
        "Fuzzy-search LLM/AI API providers by name, slug, alias, description (notes), domain, or popular model, with optional filters (category, OpenAI-compatible, region, free tier, local, key required, serves model). Typos are tolerated. Returns ranked matches with base URL, env var, and model count.",
      inputSchema: {
        query: z.string().default("").describe('Free text, e.g. "groq", "openrouter.ai", "fast inference", "kimi", "eu gdpr". Empty = filters only.'),
        ...filterShape,
        limit: z.number().int().min(1).max(100).default(10).describe("Max results (1-100)."),
      },
      annotations: { title: "Search providers", ...READ_ONLY },
    },
    wrap(async (a) => {
      const catalog = await store.get();
      const hits = catalog.search(a.query ?? "", pickFilters(a), a.limit ?? 10);
      const data = {
        query: a.query ?? "",
        count: hits.length,
        results: hits.map((h) => ({ ...summary(h.provider), score: h.score, matched: h.matched })),
      };
      const text = hits.length
        ? `Found ${hits.length} provider(s) for "${a.query ?? ""}":\n${hits.map((h) => line(h.provider)).join("\n")}`
        : `No providers matched "${a.query ?? ""}" with those filters. Try a shorter query, fewer filters, or search_models.`;
      return ok(text, data);
    }),
  );

  server.registerTool(
    "get_provider",
    {
      title: "Get provider details",
      description:
        "Full details for one provider by slug, alias, name, or domain (e.g. 'groq', 'claude', 'openrouter.ai'): base URL, models endpoint, env var, OpenAI compatibility, notes, derived region/free-tier/local flags, and its model list.",
      inputSchema: {
        provider: z.string().min(1).describe("Slug, alias, name, or domain."),
        max_models: z.number().int().min(0).max(5000).default(200).describe("Max model ids to include (0 = none)."),
      },
      annotations: { title: "Get provider details", ...READ_ONLY },
    },
    wrap(async (a) => {
      const catalog = await store.get();
      const p = need(catalog, a.provider);
      const d = details(p, a.max_models ?? 200);
      const text = [
        `${p.name} (${p.slug}) — ${p.category}`,
        `Base URL: ${p.api_base_url || "—"}`,
        `Env var: ${p.env_variable ?? "— (none listed)"}`,
        `OpenAI-compatible: ${p.openai_compatible ? "yes" : "no"}`,
        `Website: ${p.website || "—"}`,
        p.notes ? `Notes: ${p.notes}` : "",
        `Models: ${p.models.length}${p.models.length ? ` (e.g. ${p.models.slice(0, 5).join(", ")})` : ""}`,
      ]
        .filter(Boolean)
        .join("\n");
      return ok(text, d);
    }),
  );

  server.registerTool(
    "list_categories",
    {
      title: "List categories",
      description: "All provider categories with counts, how many are OpenAI-compatible, how many have model lists, and example slugs.",
      inputSchema: {},
      annotations: { title: "List categories", ...READ_ONLY },
    },
    wrap(async () => {
      const catalog = await store.get();
      const cats = catalog.categories();
      return ok(
        `${cats.length} categories, ${catalog.providers.length} providers:\n${cats.map((c) => `- ${c.category}: ${c.count}`).join("\n")}`,
        { total_providers: catalog.providers.length, categories: cats },
      );
    }),
  );

  server.registerTool(
    "list_providers",
    {
      title: "List providers",
      description:
        "Paginated, filterable list of providers. Sort by id (catalog order, newest last), name, or model count. Use offset/limit to page through all 700+ entries.",
      inputSchema: {
        ...filterShape,
        sort: z.enum(["id", "name", "models", "newest"]).default("id").describe("Sort order."),
        offset: z.number().int().min(0).default(0),
        limit: z.number().int().min(1).max(200).default(50),
      },
      annotations: { title: "List providers", ...READ_ONLY },
    },
    wrap(async (a) => {
      const catalog = await store.get();
      let list = catalog.filter(catalog.providers, pickFilters(a));
      const sort = a.sort ?? "id";
      if (sort === "name") list = [...list].sort((x, y) => x.name.localeCompare(y.name));
      else if (sort === "models") list = [...list].sort((x, y) => y.models.length - x.models.length || x.id - y.id);
      else if (sort === "newest") list = [...list].sort((x, y) => y.id - x.id);
      const offset = a.offset ?? 0;
      const limit = a.limit ?? 50;
      const page = list.slice(offset, offset + limit);
      const next = offset + limit < list.length ? offset + limit : null;
      return ok(
        `Showing ${page.length} of ${list.length} provider(s) (offset ${offset})${next !== null ? `; next offset ${next}` : ""}:\n${page.map(line).join("\n")}`,
        { total: list.length, offset, limit, next_offset: next, providers: page.map(summary) },
      );
    }),
  );

  server.registerTool(
    "search_models",
    {
      title: "Search models",
      description:
        "Find which providers serve a model id or substring (separator-insensitive), e.g. 'kimi', 'kimi-k2', 'llama-3.3-70b', 'qwen3', 'gpt-4o', 'deepseek-r1'. Returns matching model ids, each with the providers that list it.",
      inputSchema: {
        query: z.string().min(1).describe("Model id or substring."),
        exact: z.boolean().default(false).describe("Only exact id (or id after the last '/') matches."),
        category: filterShape.category,
        openai_compatible: filterShape.openai_compatible,
        limit: z.number().int().min(1).max(200).default(25).describe("Max distinct model ids."),
      },
      annotations: { title: "Search models", ...READ_ONLY },
    },
    wrap(async (a) => {
      const catalog = await store.get();
      const hits = catalog.searchModels(a.query, {
        limit: a.limit ?? 25,
        exact: a.exact ?? false,
        providerFilters: a.category !== undefined || a.openai_compatible !== undefined ? { category: a.category, openai_compatible: a.openai_compatible } : undefined,
      });
      const providerSet = new Set(hits.flatMap((h) => h.providers.map((p) => p.slug)));
      const text = hits.length
        ? `${hits.length} model id(s) matching "${a.query}" across ${providerSet.size} provider(s):\n${hits
            .slice(0, 20)
            .map((h) => `- ${h.model}: ${h.providers.slice(0, 8).map((p) => p.slug).join(", ")}${h.providers.length > 8 ? ` (+${h.providers.length - 8})` : ""}`)
            .join("\n")}`
        : `No model ids matched "${a.query}". Try a shorter substring (e.g. "kimi" instead of "kimi-k2-instruct-0905").`;
      return ok(text, { query: a.query, model_count: hits.length, provider_count: providerSet.size, results: hits });
    }),
  );

  server.registerTool(
    "get_provider_models",
    {
      title: "Get provider models",
      description: "All known model ids for one provider (merged from the live sync, static lists, and popular models), optionally filtered by substring and paginated.",
      inputSchema: {
        provider: z.string().min(1).describe("Slug, alias, name, or domain."),
        filter: z.string().optional().describe("Substring filter, e.g. 'llama' or '70b'."),
        offset: z.number().int().min(0).default(0),
        limit: z.number().int().min(1).max(5000).default(500),
      },
      annotations: { title: "Get provider models", ...READ_ONLY },
    },
    wrap(async (a) => {
      const catalog = await store.get();
      const p = need(catalog, a.provider);
      const f = (a.filter ?? "").toLowerCase();
      const all = f ? p.models.filter((m) => m.toLowerCase().includes(f)) : p.models;
      const offset = a.offset ?? 0;
      const limit = a.limit ?? 500;
      const page = all.slice(offset, offset + limit);
      return ok(
        all.length
          ? `${p.name}: ${all.length} model(s)${f ? ` matching "${a.filter}"` : ""}. ${page.slice(0, 30).join(", ")}${page.length > 30 ? ", …" : ""}`
          : `${p.name}: no model ids${f ? ` matching "${a.filter}"` : " in the catalog"}. Popular: ${p.popular_models.join(", ") || "—"}.`,
        {
          provider: p.slug,
          total: all.length,
          offset,
          limit,
          next_offset: offset + limit < all.length ? offset + limit : null,
          models: page,
          popular_models: p.popular_models,
          models_source: p.models_source,
          models_updated_at: p.models_updated_at,
          models_endpoint: p.has_base_url ? `${p.api_base_url.replace(/\/+$/, "")}/models` : null,
        },
      );
    }),
  );

  server.registerTool(
    "compare_providers",
    {
      title: "Compare providers",
      description: "Side-by-side comparison of 2-5 providers: category, base URL, env var, OpenAI compatibility, regions, free tier, model counts, shared models, and notes.",
      inputSchema: {
        providers: z.array(z.string().min(1)).min(2).max(5).describe("2-5 slugs, aliases, names, or domains."),
      },
      annotations: { title: "Compare providers", ...READ_ONLY },
    },
    wrap(async (a) => {
      const catalog = await store.get();
      const list = a.providers.map((q) => need(catalog, q));
      const sets = list.map((p) => new Set(p.models));
      const shared = [...sets[0]].filter((m) => sets.every((s) => s.has(m)));
      const rows = list.map((p) => ({
        slug: p.slug,
        name: p.name,
        category: p.category,
        api_base_url: p.api_base_url,
        env_variable: p.env_variable,
        openai_compatible: p.openai_compatible,
        regions: p.regions,
        free_tier: p.free_tier,
        local: p.local,
        model_count: p.models.length,
        popular_models: p.popular_models,
        website: p.website,
        notes: p.notes,
      }));
      const header = `| Field | ${list.map((p) => p.name).join(" | ")} |\n|---|${list.map(() => "---").join("|")}|`;
      const fields: Array<[string, (p: Provider) => string]> = [
        ["Category", (p) => p.category],
        ["Base URL", (p) => p.api_base_url || "—"],
        ["Env var", (p) => p.env_variable ?? "—"],
        ["OpenAI-compatible", (p) => (p.openai_compatible ? "yes" : "no")],
        ["Regions", (p) => p.regions.join(", ") || "—"],
        ["Free tier", (p) => (p.free_tier ? "yes" : "—")],
        ["Models", (p) => String(p.models.length)],
        ["Notes", (p) => p.notes.replace(/\|/g, "/")],
      ];
      const table = [header, ...fields.map(([k, f]) => `| ${k} | ${list.map(f).join(" | ")} |`)].join("\n");
      return ok(`${table}\n\nShared model ids: ${shared.length}${shared.length ? ` (e.g. ${shared.slice(0, 10).join(", ")})` : ""}`, {
        providers: rows,
        shared_models: shared.slice(0, 200),
        shared_model_count: shared.length,
      });
    }),
  );

  server.registerTool(
    "get_client_snippet",
    {
      title: "Get client code snippet",
      description:
        "Ready-to-run code for calling one provider + model: Python openai, Node openai, curl, LangChain (Python & JS), Vercel AI SDK, and LiteLLM (native prefix when supported), plus .env / shell / PowerShell lines. Picks a real model id if none is given.",
      inputSchema: {
        provider: z.string().min(1).describe("Slug, alias, name, or domain."),
        model: z.string().optional().describe("Model id. Defaults to a popular model from the catalog."),
        languages: z.array(z.enum(SNIPPET_LANGUAGES)).optional().describe(`Subset of: ${SNIPPET_LANGUAGES.join(", ")}. Default: all.`),
        prompt: z.string().max(500).optional().describe("Example user prompt to embed."),
      },
      annotations: { title: "Get client code snippet", ...READ_ONLY },
    },
    wrap(async (a) => {
      const catalog = await store.get();
      const p = need(catalog, a.provider);
      const r = clientSnippets(p, { model: a.model, languages: a.languages as SnippetLanguage[] | undefined, prompt: a.prompt });
      const first = Object.entries(r.snippets)[0];
      const text = [
        `${p.name} · model ${r.model} · base ${r.base_url} · key ${r.env_variable}`,
        ...r.notes.map((n) => `Note: ${n}`),
        first ? `\n${first[0]} (${first[1]!.install}):\n${first[1]!.code}` : "",
        `Snippets: ${Object.keys(r.snippets).join(", ")}`,
      ].join("\n");
      return ok(text, r as unknown as Record<string, unknown>);
    }),
  );

  server.registerTool(
    "get_env_setup",
    {
      title: "Get env setup",
      description: "The .env / shell / PowerShell lines (API key env vars and optional base URLs) for one or more providers, with where to get each key.",
      inputSchema: {
        providers: z.array(z.string().min(1)).min(1).max(50).describe("Slugs, aliases, names, or domains."),
        include_base_url: z.boolean().default(false).describe("Also emit <NAME>_BASE_URL lines."),
        format: z.enum(["dotenv", "shell", "powershell", "all"]).default("dotenv"),
      },
      annotations: { title: "Get env setup", ...READ_ONLY },
    },
    wrap(async (a) => {
      const catalog = await store.get();
      const found: Provider[] = [];
      const missing: string[] = [];
      for (const q of a.providers) {
        const p = catalog.resolve(q);
        if (p) found.push(p);
        else missing.push(q);
      }
      if (!found.length) throw new UserError(`None of the providers were found: ${missing.join(", ")}`);
      const env = envLines(found, { includeBaseUrl: a.include_base_url ?? false });
      const fmt = a.format ?? "dotenv";
      const text = fmt === "all" ? `# .env\n${env.dotenv}\n# shell\n${env.shell}\n# PowerShell\n${env.powershell}` : env[fmt];
      return ok(text + (missing.length ? `\n# not found: ${missing.join(", ")}` : ""), {
        providers: found.map((p) => ({ slug: p.slug, env_variable: p.env_variable, website: p.website })),
        missing,
        ...env,
      });
    }),
  );

  server.registerTool(
    "recommend_providers",
    {
      title: "Recommend providers",
      description:
        "Rule-based recommendations from plain-language needs, e.g. 'openai-compatible gateway', 'local offline', 'image generation', 'region EU', 'cheap fast llama-3.3-70b', 'free kimi', 'embeddings'. Explicit fields override what is parsed from `need`. Returns ranked providers with reasons.",
      inputSchema: {
        need: z.string().default("").describe("Plain-language requirement."),
        category: filterShape.category,
        openai_compatible: z.boolean().optional(),
        local: z.boolean().optional(),
        region: filterShape.region,
        model: z.string().optional().describe("Model id or family the provider must serve."),
        free_tier: z.boolean().optional(),
        no_key: z.boolean().optional().describe("Only providers that need no API key."),
        limit: z.number().int().min(1).max(50).default(8),
      },
      annotations: { title: "Recommend providers", ...READ_ONLY },
    },
    wrap(async (a) => {
      const catalog = await store.get();
      const r = recommend(catalog, a);
      const text = r.recommendations.length
        ? `Top ${r.recommendations.length} of ${r.total_matches} for "${a.need ?? ""}":\n${r.recommendations
            .map((x, i) => `${i + 1}. ${x.name} [${x.slug}] — ${x.category}; ${x.reasons.join("; ") || "general match"}`)
            .join("\n")}\n${r.caveat}`
        : `No providers matched those needs (${JSON.stringify(r.interpreted_needs)}). Loosen a constraint (e.g. drop region or model).`;
      return ok(text, r as unknown as Record<string, unknown>);
    }),
  );

  server.registerTool(
    "catalog_stats",
    {
      title: "Catalog stats",
      description: "Catalog totals: providers, categories, OpenAI-compatible count, model ids, regions, top providers by model count, most widely served models, newest providers, and where the data was loaded from.",
      inputSchema: {},
      annotations: { title: "Catalog stats", ...READ_ONLY },
    },
    wrap(async () => {
      const catalog = await store.get();
      const s = catalog.stats();
      return ok(
        `${s.providers} providers in ${s.categories} categories · ${s.openai_compatible} OpenAI-compatible · ${s.unique_model_ids.toLocaleString("en-US")} unique model ids (${s.model_ids_total.toLocaleString("en-US")} provider-model pairs). Data: ${s.source} (${s.origin}), loaded ${s.loaded_at}.`,
        s as unknown as Record<string, unknown>,
      );
    }),
  );

  server.registerTool(
    "refresh_catalog",
    {
      title: "Refresh catalog",
      description: "Force a re-download of the latest catalog from GitHub main (or reload the local data dir), bypassing the cache. Falls back to the cached or bundled copy if offline.",
      inputSchema: {},
      annotations: { title: "Refresh catalog", readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
    },
    wrap(async () => {
      const before = store.peek();
      const beforeCount = before?.providers.length ?? null;
      const catalog = await store.refresh(true);
      const m = catalog.meta;
      return ok(
        `Catalog reloaded from ${m.source} (${m.origin}): ${m.provider_count} providers, ${m.unique_model_ids} unique model ids${beforeCount !== null ? ` (was ${beforeCount} providers)` : ""}.${m.warnings.length ? ` Warnings: ${m.warnings.join("; ")}` : ""}`,
        { ...m, previous_provider_count: beforeCount },
      );
    }),
  );

  server.registerTool(
    "check_endpoint",
    {
      title: "Check endpoint",
      description:
        "Live check: GET {base_url}/models for a provider, with a timeout. If the provider's API key env var (or `key_env`) is set in the MCP server's environment, it is sent as a bearer token. Keys are never accepted as arguments, logged, or returned. Reports status, latency, and model count.",
      inputSchema: {
        provider: z.string().min(1).describe("Slug, alias, name, or domain."),
        key_env: z
          .string()
          .regex(/^[A-Za-z_][A-Za-z0-9_]*$/)
          .optional()
          .describe("Name of the env var holding the key (default: the provider's env_variable)."),
        use_key: z.boolean().default(true).describe("Set false to test unauthenticated."),
        timeout_ms: z.number().int().min(500).max(30000).default(8000),
      },
      annotations: { title: "Check endpoint", readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
    },
    wrap(async (a) => {
      const catalog = await store.get();
      const p = need(catalog, a.provider);
      const r = await checkEndpoint(p, { keyEnv: a.key_env, useKey: a.use_key ?? true, timeoutMs: a.timeout_ms ?? 8000 });
      const text = r.ok
        ? `${p.name}: ${r.url} → HTTP ${r.status} in ${r.latency_ms} ms${r.model_count !== null ? `, ${r.model_count} models` : ""}${r.authenticated ? " (authenticated)" : " (no key sent)"}.`
        : `${p.name}: ${r.url} → ${r.status !== null ? `HTTP ${r.status}` : "no response"}${r.error ? ` — ${r.error}` : ""}${r.hint ? ` — ${r.hint}` : ""}`;
      return ok(text, r as unknown as Record<string, unknown>);
    }),
  );

  // ---------------- resources ----------------

  server.registerResource(
    "provider",
    new ResourceTemplate("provider://{slug}", {
      list: async () => {
        const catalog = await store.get();
        return {
          resources: catalog.providers.map((p) => ({
            uri: `provider://${p.slug}`,
            name: p.slug,
            title: p.name,
            description: `${p.category} · ${p.api_base_url}`,
            mimeType: "application/json",
          })),
        };
      },
      complete: {
        slug: async (value) => {
          const catalog = await store.get();
          const v = value.toLowerCase();
          return catalog.providers.filter((p) => p.slug.startsWith(v)).slice(0, 50).map((p) => p.slug);
        },
      },
    }),
    { title: "Provider details", description: "Full JSON details for one provider (provider://groq).", mimeType: "application/json" },
    async (uri, vars) => {
      const catalog = await store.get();
      const slug = String(Array.isArray(vars.slug) ? vars.slug[0] : vars.slug);
      const p = catalog.resolve(decodeURIComponent(slug));
      if (!p) throw new Error(`Unknown provider: ${slug}`);
      return { contents: [{ uri: uri.href, mimeType: "application/json", text: JSON.stringify(details(p, 5000), null, 2) }] };
    },
  );

  server.registerResource(
    "catalog-stats",
    "catalog://stats",
    { title: "Catalog stats", description: "Totals and data-source info.", mimeType: "application/json" },
    async (uri) => {
      const catalog = await store.get();
      return { contents: [{ uri: uri.href, mimeType: "application/json", text: JSON.stringify(catalog.stats(), null, 2) }] };
    },
  );

  server.registerResource(
    "catalog-categories",
    "catalog://categories",
    { title: "Categories", description: "Categories with counts and examples.", mimeType: "application/json" },
    async (uri) => {
      const catalog = await store.get();
      return { contents: [{ uri: uri.href, mimeType: "application/json", text: JSON.stringify(catalog.categories(), null, 2) }] };
    },
  );

  server.registerResource(
    "catalog-providers",
    "catalog://providers",
    { title: "Provider index", description: "Compact index of every provider (slug, name, category, base URL, env var, OpenAI-compatible).", mimeType: "application/json" },
    async (uri) => {
      const catalog = await store.get();
      const rows = catalog.providers.map((p) => ({
        id: p.id,
        slug: p.slug,
        name: p.name,
        category: p.category,
        api_base_url: p.api_base_url,
        env_variable: p.env_variable,
        openai_compatible: p.openai_compatible,
      }));
      return { contents: [{ uri: uri.href, mimeType: "application/json", text: JSON.stringify(rows) }] };
    },
  );

  // ---------------- prompts ----------------

  server.registerPrompt(
    "pick-provider",
    {
      title: "Pick an LLM provider",
      description: "Help choose the best provider(s) for a use case using the catalog tools.",
      argsSchema: {
        use_case: z.string().describe("What you are building, e.g. 'cheap fast chat with llama-3.3-70b'."),
        constraints: z.string().optional().describe("Region, budget, OpenAI-compatible, local, model, etc."),
      },
    },
    ({ use_case, constraints }) => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text:
              `I need an LLM/AI API provider for: ${use_case}.${constraints ? ` Constraints: ${constraints}.` : ""}\n\n` +
              "Using the all-llm-provider-list MCP tools:\n" +
              "1. Call recommend_providers with my needs (and search_models if I named a model).\n" +
              "2. Shortlist 3 options and call compare_providers on them.\n" +
              "3. Recommend one, explain why in 2-3 sentences, and show get_client_snippet output for it (python-openai and curl) plus the .env line from get_env_setup.\n" +
              "Mention any caveats (not OpenAI-compatible, placeholder base URL, inferred region/free tier).",
          },
        },
      ],
    }),
  );

  server.registerPrompt(
    "setup-provider",
    {
      title: "Set up a provider in my project",
      description: "Step-by-step setup for one provider (env vars, install, code) in a chosen language.",
      argsSchema: {
        provider: z.string().describe("Provider slug or name, e.g. 'groq'."),
        model: z.string().optional().describe("Model id (optional)."),
        language: z.string().optional().describe("python-openai, node-openai, curl, langchain-python, langchain-js, vercel-ai-sdk, or litellm."),
      },
    },
    ({ provider, model, language }) => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text:
              `Set up ${provider}${model ? ` with model ${model}` : ""} in my project${language ? ` using ${language}` : ""}.\n\n` +
              "1. Call get_provider to confirm the base URL, env var, and OpenAI compatibility.\n" +
              "2. If no model was given, pick a current one from get_provider_models.\n" +
              `3. Call get_client_snippet${language ? ` with languages=["${language}"]` : ""} and get_env_setup.\n` +
              "4. Add the env var to .env (never commit real keys), install the dependency, and add the code.\n" +
              "5. Optionally run check_endpoint to verify connectivity.",
          },
        },
      ],
    }),
  );

  server.registerPrompt(
    "compare-providers",
    {
      title: "Compare providers",
      description: "Compare a few providers for a use case.",
      argsSchema: {
        providers: z.string().describe("Comma-separated slugs, e.g. 'groq, cerebras, together'."),
        use_case: z.string().optional(),
      },
    },
    ({ providers, use_case }) => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `Compare these providers${use_case ? ` for ${use_case}` : ""}: ${providers}. Call compare_providers, then summarise trade-offs (compatibility, models, regions, setup) in a short table and give a recommendation.`,
          },
        },
      ],
    }),
  );

  server.registerPrompt(
    "find-model",
    {
      title: "Where can I run a model?",
      description: "Find providers serving a given model and show how to call it.",
      argsSchema: { model: z.string().describe("Model id or family, e.g. 'kimi-k2' or 'llama-3.3-70b'.") },
    },
    ({ model }) => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `Which providers serve ${model}? Call search_models, group results by provider type (frontier, inference platforms, gateways, local), recommend the best 3, and show a get_client_snippet for the top pick.`,
          },
        },
      ],
    }),
  );

  return { server, store };
}
