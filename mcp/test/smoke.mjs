// End-to-end smoke test over a real MCP client connection.
// Usage:
//   node test/smoke.mjs                      # runs node dist/index.js --offline
//   node test/smoke.mjs npx -y all-llm-provider-list-mcp   # test a published package
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { fileURLToPath } from "node:url";

export const TOOL_CALLS = {
  search_providers: { query: "groq" },
  get_provider: { provider: "openrouter" },
  list_categories: {},
  list_providers: { category: "Local", limit: 5 },
  search_models: { query: "llama-3.3-70b" },
  get_provider_models: { provider: "groq", limit: 5 },
  compare_providers: { providers: ["groq", "cerebras"] },
  get_client_snippet: { provider: "groq" },
  get_env_setup: { providers: ["groq", "openai"] },
  recommend_providers: { need: "openai-compatible gateway" },
  catalog_stats: {},
  refresh_catalog: {},
  check_endpoint: { provider: "ollama", timeout_ms: 1000 },
};

export async function runSmoke(command = process.execPath, args = [fileURLToPath(new URL("../dist/index.js", import.meta.url)), "--offline"], env = {}) {
  const transport = new StdioClientTransport({
    command,
    args,
    env: { ...process.env, LLM_PROVIDERS_CACHE_DIR: "off", ...env },
    stderr: "pipe",
  });
  const client = new Client({ name: "smoke", version: "1.0.0" });
  await client.connect(transport);
  const report = { tools: [], calls: {}, resources: 0, prompts: [] };
  try {
    const { tools } = await client.listTools();
    report.tools = tools.map((t) => t.name);
    for (const [name, args] of Object.entries(TOOL_CALLS)) {
      if (!report.tools.includes(name)) throw new Error(`missing tool ${name}`);
      const r = await client.callTool({ name, arguments: args });
      // check_endpoint against a local server that is not running is expected to report not-ok, not to throw.
      if (r.isError) throw new Error(`${name} returned error: ${r.content?.[0]?.text}`);
      if (!r.structuredContent) throw new Error(`${name} has no structuredContent`);
      report.calls[name] = String(r.content?.[0]?.text ?? "").split("\n")[0].slice(0, 160);
    }
    const res = await client.listResources();
    report.resources = res.resources.length;
    const templates = await client.listResourceTemplates();
    if (!templates.resourceTemplates.some((t) => t.uriTemplate === "provider://{slug}")) throw new Error("missing provider://{slug} template");
    const groq = await client.readResource({ uri: "provider://groq" });
    if (!String(groq.contents[0].text).includes("api.groq.com")) throw new Error("provider://groq content wrong");
    for (const uri of ["catalog://stats", "catalog://categories", "catalog://providers"]) await client.readResource({ uri });
    const { prompts } = await client.listPrompts();
    report.prompts = prompts.map((p) => p.name);
    await client.getPrompt({ name: "pick-provider", arguments: { use_case: "cheap chat" } });
    await client.getPrompt({ name: "setup-provider", arguments: { provider: "groq" } });
  } finally {
    await client.close();
  }
  return report;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const [cmd, ...rest] = process.argv.slice(2);
  runSmoke(cmd || undefined, cmd ? rest : undefined)
    .then((r) => {
      console.log(`tools (${r.tools.length}): ${r.tools.join(", ")}`);
      for (const [k, v] of Object.entries(r.calls)) console.log(`  ✓ ${k}: ${v}`);
      console.log(`resources: ${r.resources}, prompts: ${r.prompts.join(", ")}`);
      console.log("SMOKE OK");
    })
    .catch((e) => {
      console.error("SMOKE FAILED:", e.message);
      process.exit(1);
    });
}
