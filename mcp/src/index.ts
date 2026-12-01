#!/usr/bin/env node
import { webcrypto } from "node:crypto";
import { createServer as createHttpServer, type IncomingMessage, type ServerResponse } from "node:http";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { CatalogStore, type LoaderOptions } from "./data.js";
import { createServer } from "./server.js";
import { clientConfig, CLIENTS } from "./clients.js";
import { VERSION } from "./version.js";

// Node 18 has no global `crypto`; the SDK's HTTP transport expects Web Crypto.
if (!(globalThis as { crypto?: unknown }).crypto) {
  Object.defineProperty(globalThis, "crypto", { value: webcrypto, configurable: true });
}

const HELP = `all-llm-provider-list-mcp v${VERSION}
MCP server for 700+ LLM / AI API providers (github.com/foisalislambd/all-llm-provider-list)

Usage:
  npx -y all-llm-provider-list-mcp                 # stdio (default; what MCP clients run)
  npx -y all-llm-provider-list-mcp --http          # Streamable HTTP on http://127.0.0.1:3333/mcp
  npx -y all-llm-provider-list-mcp --print-config cursor

Options:
  --http                 Serve Streamable HTTP instead of stdio
  --port <n>             HTTP port (default 3333, or $PORT)
  --host <addr>          HTTP bind address (default 127.0.0.1; use 0.0.0.0 in Docker)
  --offline              Use only the bundled snapshot (no network)
  --data-dir <path>      Read providers.json etc. from a local folder (e.g. ./data)
  --data-url <url>       Base URL that serves providers.json, static_models.json, models.json
  --ttl <seconds>        In-memory/disk cache TTL (default 3600)
  --print-config <client>  Print the MCP config for: ${CLIENTS.join(", ")}
  --version, -v          Print version
  --help, -h             Show this help

Environment:
  LLM_PROVIDERS_DATA_URL, LLM_PROVIDERS_DATA_DIR, LLM_PROVIDERS_OFFLINE=1,
  LLM_PROVIDERS_CACHE_TTL, LLM_PROVIDERS_CACHE_DIR (empty/"off" disables disk cache),
  LLM_PROVIDERS_FETCH_TIMEOUT_MS, MCP_HTTP_TOKEN (require "Authorization: Bearer <token>" in --http mode)
`;

interface Cli {
  http: boolean;
  port: number;
  host: string;
  loader: LoaderOptions;
  printConfig?: string;
}

function parseArgs(argv: string[]): Cli {
  const cli: Cli = { http: false, port: Number(process.env.PORT) || 3333, host: process.env.HOST || "127.0.0.1", loader: {} };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const val = () => {
      const v = argv[++i];
      if (v === undefined) throw new Error(`${a} needs a value`);
      return v;
    };
    switch (a) {
      case "--http": cli.http = true; break;
      case "--port": cli.port = Number(val()); break;
      case "--host": cli.host = val(); break;
      case "--offline": cli.loader.offline = true; break;
      case "--data-dir": cli.loader.dataDir = val(); break;
      case "--data-url": cli.loader.dataUrl = val(); break;
      case "--ttl": cli.loader.ttlSeconds = Number(val()); break;
      case "--print-config": cli.printConfig = val(); break;
      case "--version": case "-v": process.stdout.write(`${VERSION}\n`); process.exit(0);
      case "--help": case "-h": process.stdout.write(HELP); process.exit(0);
      default:
        if (a.startsWith("--")) throw new Error(`Unknown option ${a}. See --help.`);
    }
  }
  return cli;
}

async function readBody(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const c of req) {
    size += (c as Buffer).length;
    if (size > 4 * 1024 * 1024) throw new Error("body too large");
    chunks.push(c as Buffer);
  }
  if (!chunks.length) return undefined;
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

function sendJson(res: ServerResponse, status: number, body: unknown) {
  res.writeHead(status, { "content-type": "application/json" });
  res.end(JSON.stringify(body));
}

async function runHttp(cli: Cli) {
  const store = new CatalogStore(cli.loader);
  const token = process.env.MCP_HTTP_TOKEN;
  const http = createHttpServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? "/", "http://localhost");
      if (url.pathname === "/health" || url.pathname === "/healthz") {
        const c = store.peek();
        return sendJson(res, 200, { ok: true, version: VERSION, providers: c?.providers.length ?? null, source: c?.meta.source ?? null });
      }
      if (url.pathname !== "/mcp") return sendJson(res, 404, { error: "Not found. MCP endpoint is /mcp" });
      if (token && req.headers.authorization !== `Bearer ${token}`) return sendJson(res, 401, { error: "unauthorized" });
      if (req.method !== "POST") {
        // Stateless server: no SSE stream / session to resume.
        res.writeHead(405, { allow: "POST" }).end(JSON.stringify({ jsonrpc: "2.0", error: { code: -32000, message: "Method not allowed." }, id: null }));
        return;
      }
      const body = await readBody(req);
      const { server } = createServer({ store });
      const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
      res.on("close", () => {
        void transport.close();
        void server.close();
      });
      await server.connect(transport);
      await transport.handleRequest(req, res, body);
    } catch (err) {
      if (!res.headersSent) sendJson(res, 400, { jsonrpc: "2.0", error: { code: -32700, message: (err as Error).message }, id: null });
    }
  });
  http.listen(cli.port, cli.host, () => {
    process.stderr.write(`all-llm-provider-list-mcp v${VERSION} listening on http://${cli.host}:${cli.port}/mcp\n`);
  });
  // Warm the cache in the background.
  store.get().catch((e) => process.stderr.write(`catalog load failed: ${(e as Error).message}\n`));
  const stop = () => http.close(() => process.exit(0));
  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);
}

async function runStdio(cli: Cli) {
  const { server, store } = createServer(cli.loader);
  const transport = new StdioServerTransport();
  await server.connect(transport);
  // Warm the cache without blocking the handshake. Errors surface on first tool call.
  store.get().catch(() => {});
  process.stderr.write(`all-llm-provider-list-mcp v${VERSION} running on stdio\n`);
}

async function main() {
  let cli: Cli;
  try {
    cli = parseArgs(process.argv.slice(2));
  } catch (e) {
    process.stderr.write(`${(e as Error).message}\n`);
    process.exit(2);
  }
  if (cli.printConfig) {
    const out = clientConfig(cli.printConfig);
    if (!out) {
      process.stderr.write(`Unknown client "${cli.printConfig}". Choose one of: ${CLIENTS.join(", ")}\n`);
      process.exit(2);
    }
    process.stdout.write(out.endsWith("\n") ? out : `${out}\n`);
    return;
  }
  if (cli.http) await runHttp(cli);
  else await runStdio(cli);
}

main().catch((err) => {
  process.stderr.write(`fatal: ${(err as Error).stack ?? err}\n`);
  process.exit(1);
});
