import { describe, expect, it, beforeAll } from "vitest";
import { readFileSync } from "node:fs";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Catalog } from "../src/catalog.js";
import { CatalogStore, defaultSnapshotDir } from "../src/data.js";
import { clientSnippets, envLines } from "../src/snippets.js";
import { recommend } from "../src/recommend.js";
import { checkEndpoint } from "../src/endpoint.js";
import { clientConfig, CLIENTS } from "../src/clients.js";
import { VERSION } from "../src/version.js";

let catalog: Catalog;

beforeAll(async () => {
  const store = new CatalogStore({ offline: true, cacheDir: null });
  catalog = await store.get();
});

describe("snapshot loading", () => {
  it("loads the bundled snapshot offline", () => {
    expect(catalog.meta.source).toBe("snapshot");
    expect(catalog.providers.length).toBeGreaterThan(700);
    expect(catalog.meta.unique_model_ids).toBeGreaterThan(1000);
  });

  it("keeps catalog id order and unique slugs", () => {
    const ids = catalog.providers.map((p) => p.id);
    expect([...ids].sort((a, b) => a - b)).toEqual(ids);
    expect(new Set(catalog.providers.map((p) => p.slug)).size).toBe(catalog.providers.length);
  });

  it("falls back to the snapshot when the remote URL fails", async () => {
    const store = new CatalogStore({ offline: false, dataUrl: "http://127.0.0.1:9/nope", cacheDir: null, fetchTimeoutMs: 1000 });
    const c = await store.get();
    expect(c.meta.source).toBe("snapshot");
    expect(c.meta.warnings.join(" ")).toMatch(/remote fetch failed/);
  });

  it("reads a local data dir override", async () => {
    const store = new CatalogStore({ dataDir: defaultSnapshotDir() });
    const c = await store.get();
    expect(c.meta.source).toBe("local");
  });

  it("uses the disk cache after a successful load", async () => {
    // Serve the snapshot over a local HTTP server to simulate raw.githubusercontent.com
    const http = await import("node:http");
    const dir = defaultSnapshotDir();
    const srv = http.createServer((req, res) => {
      try {
        res.end(readFileSync(join(dir, (req.url ?? "/").slice(1))));
      } catch {
        res.statusCode = 404;
        res.end();
      }
    });
    await new Promise<void>((r) => srv.listen(0, "127.0.0.1", () => r()));
    const port = (srv.address() as { port: number }).port;
    const cacheDir = mkdtempSync(join(tmpdir(), "llmmcp-"));
    const a = await new CatalogStore({ offline: false, dataUrl: `http://127.0.0.1:${port}`, cacheDir }).get();
    expect(a.meta.source).toBe("remote");
    srv.close();
    const b = await new CatalogStore({ offline: false, dataUrl: `http://127.0.0.1:${port}`, cacheDir }).get();
    expect(b.meta.source).toBe("disk-cache");
    expect(b.providers.length).toBe(a.providers.length);
  });
});

describe("resolve and search", () => {
  it("resolves slug, alias, name, and domain", () => {
    expect(catalog.resolve("groq")?.slug).toBe("groq");
    expect(catalog.resolve("claude")?.slug).toBe("anthropic");
    expect(catalog.resolve("OpenRouter")?.slug).toBe("openrouter");
    expect(catalog.resolve("openrouter.ai")?.slug).toBe("openrouter");
    expect(catalog.resolve("https://api.groq.com/openai/v1")?.slug).toBe("groq");
  });

  it("ranks the exact match first and tolerates typos", () => {
    expect(catalog.search("groq")[0].provider.slug).toBe("groq");
    expect(catalog.search("opnerouter")[0].provider.slug).toBe("openrouter");
    expect(catalog.search("anthropic")[0].provider.slug).toBe("anthropic");
  });

  it("searches descriptions and applies filters", () => {
    const local = catalog.search("", { category: "Local" }, 100);
    expect(local.length).toBeGreaterThan(10);
    expect(local.every((h) => h.provider.category === "Local")).toBe(true);
    const eu = catalog.search("", { region: "eu" }, 100).map((h) => h.provider.slug);
    expect(eu).toContain("mistral");
    const oa = catalog.search("gateway", { openai_compatible: false }, 50);
    expect(oa.every((h) => !h.provider.openai_compatible)).toBe(true);
    expect(catalog.search("", { category: "router" }, 5).every((h) => h.provider.category === "Gateway")).toBe(true);
  });

  it("finds providers serving a model", () => {
    const hits = catalog.searchModels("llama-3.3-70b");
    expect(hits.length).toBeGreaterThan(0);
    expect(hits.flatMap((h) => h.providers.map((p) => p.slug))).toContain("groq");
    expect(catalog.searchModels("kimi").length).toBeGreaterThan(0);
    const exact = catalog.searchModels("llama-3.3-70b-versatile", { exact: true });
    expect(exact.every((h) => h.model.toLowerCase().endsWith("llama-3.3-70b-versatile"))).toBe(true);
  });

  it("categories add up to the total", () => {
    const cats = catalog.categories();
    expect(cats.reduce((n, c) => n + c.count, 0)).toBe(catalog.providers.length);
  });

  it("stats are consistent", () => {
    const s = catalog.stats();
    expect(s.providers).toBe(catalog.providers.length);
    expect(s.openai_compatible).toBeLessThanOrEqual(s.providers);
  });
});

describe("snippets and env", () => {
  it("builds runnable OpenAI-compatible snippets", () => {
    const r = clientSnippets(catalog.resolve("groq")!, { model: "llama-3.3-70b-versatile" });
    expect(Object.keys(r.snippets)).toEqual(
      expect.arrayContaining(["python-openai", "node-openai", "curl", "langchain-python", "langchain-js", "vercel-ai-sdk", "litellm"]),
    );
    expect(r.snippets["python-openai"]!.code).toContain('base_url="https://api.groq.com/openai/v1"');
    expect(r.snippets["python-openai"]!.code).toContain('os.environ["GROQ_API_KEY"]');
    expect(r.snippets.litellm!.code).toContain('model="groq/llama-3.3-70b-versatile"');
    expect(r.notes).toEqual([]);
  });

  it("warns for non-OpenAI-compatible and local providers", () => {
    const a = clientSnippets(catalog.resolve("anthropic")!);
    expect(a.notes.join(" ")).toMatch(/NOT OpenAI-compatible/);
    expect(a.snippets["python-anthropic"]).toBeDefined();
    const o = clientSnippets(catalog.resolve("ollama")!);
    expect(o.snippets["python-openai"]!.code).toContain("not-needed");
  });

  it("uses a generic litellm route for unknown providers", () => {
    const r = clientSnippets(catalog.resolve("302-ai")!, { languages: ["litellm"] });
    expect(Object.keys(r.snippets)).toEqual(["litellm"]);
    expect(r.snippets.litellm!.code).toContain('api_base="https://api.302.ai/v1"');
  });

  it("emits env lines", () => {
    const e = envLines([catalog.resolve("groq")!, catalog.resolve("ollama")!], { includeBaseUrl: true });
    expect(e.dotenv).toContain("GROQ_API_KEY=");
    expect(e.dotenv).toContain("GROQ_BASE_URL=https://api.groq.com/openai/v1");
    expect(e.shell).toContain('export GROQ_API_KEY=""');
    expect(e.powershell).toContain('$env:GROQ_API_KEY = ""');
  });
});

describe("recommend", () => {
  it("handles gateway / local / region / model needs", () => {
    const gw = recommend(catalog, { need: "openai-compatible gateway" });
    expect(gw.recommendations.length).toBeGreaterThan(3);
    expect(gw.recommendations.every((r) => ["Gateway", "Aggregator"].includes(r.category) && r.openai_compatible)).toBe(true);
    expect(gw.recommendations.map((r) => r.slug)).toContain("openrouter");

    const local = recommend(catalog, { need: "run models locally offline" });
    expect(local.recommendations[0].category).toBe("Local");

    const eu = recommend(catalog, { need: "chat API in region EU" });
    expect(eu.interpreted_needs.region).toBe("EU");
    expect(eu.recommendations.length).toBeGreaterThan(0);

    const m = recommend(catalog, { need: "cheap fast llama-3.3-70b" });
    expect(m.interpreted_needs.model).toBe("llama-3.3-70b");
    expect(m.recommendations.map((r) => r.slug)).toContain("groq");

    const img = recommend(catalog, { need: "image generation" });
    expect(img.recommendations[0].category).toBe("Image / Video");

    const kimi = recommend(catalog, { need: "where can I use kimi" });
    expect(kimi.interpreted_needs.model).toBe("kimi");
  });
});

describe("check_endpoint", () => {
  it("never leaks the key and sends it as a bearer token", async () => {
    process.env.TEST_FAKE_KEY = "sk-test-SECRET-1234567890";
    let seen: Record<string, string> = {};
    const fakeFetch = (async (_url: string, init: { headers: Record<string, string> }) => {
      seen = init.headers;
      return new Response(JSON.stringify({ error: "bad key sk-test-SECRET-1234567890" }), { status: 500 });
    }) as unknown as typeof fetch;
    const r = await checkEndpoint(catalog.resolve("groq")!, { keyEnv: "TEST_FAKE_KEY", fetchImpl: fakeFetch });
    expect(seen.authorization).toBe("Bearer sk-test-SECRET-1234567890");
    expect(JSON.stringify(r)).not.toContain("SECRET");
    expect(r.key_present).toBe(true);
    delete process.env.TEST_FAKE_KEY;
  });

  it("parses model lists and reports timeouts", async () => {
    const okFetch = (async () => new Response(JSON.stringify({ data: [{ id: "a" }, { id: "b" }] }), { status: 200 })) as unknown as typeof fetch;
    const r = await checkEndpoint(catalog.resolve("groq")!, { useKey: false, fetchImpl: okFetch });
    expect(r.ok).toBe(true);
    expect(r.model_count).toBe(2);
    const slow = ((_u: string, init: { signal: AbortSignal }) =>
      new Promise((_, rej) => init.signal.addEventListener("abort", () => rej(Object.assign(new Error("aborted"), { name: "AbortError" }))))) as unknown as typeof fetch;
    const t = await checkEndpoint(catalog.resolve("groq")!, { useKey: false, timeoutMs: 500, fetchImpl: slow });
    expect(t.error).toMatch(/Timed out/);
  });

  it("refuses placeholder base URLs", async () => {
    const p = catalog.providers.find((x) => x.base_url_has_placeholders || !x.has_base_url)!;
    const r = await checkEndpoint(p, { fetchImpl: (() => { throw new Error("should not fetch"); }) as unknown as typeof fetch });
    expect(r.ok).toBe(false);
    expect(r.error).toMatch(/No callable base URL/);
  });
});

describe("package", () => {
  it("version matches package.json", () => {
    const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
    expect(VERSION).toBe(pkg.version);
  });

  it("prints a config for every client", () => {
    for (const c of CLIENTS) expect(clientConfig(c)).toContain("llm-providers");
    expect(clientConfig("cursor")).toContain('"mcpServers"');
    expect(clientConfig("vscode")).toContain('"servers"');
    expect(clientConfig("codex")).toContain("[mcp_servers.llm-providers]");
    expect(clientConfig("nope")).toBeNull();
  });
});
