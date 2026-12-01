import { describe, expect, it } from "vitest";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
// @ts-expect-error plain JS helper
import { runSmoke, TOOL_CALLS } from "./smoke.mjs";

const BIN = fileURLToPath(new URL("../dist/index.js", import.meta.url));

describe("stdio smoke (SDK client)", () => {
  it("lists every tool and calls each one", async () => {
    const r = await runSmoke();
    expect(r.tools.sort()).toEqual(Object.keys(TOOL_CALLS).sort());
    expect(r.resources).toBeGreaterThan(700);
    expect(r.prompts).toEqual(expect.arrayContaining(["pick-provider", "setup-provider", "compare-providers", "find-model"]));
  });
});

describe("Streamable HTTP mode", () => {
  it("serves /health and MCP over /mcp", async () => {
    const port = 30000 + Math.floor(Math.random() * 20000);
    const child = spawn(process.execPath, [BIN, "--http", "--offline", "--port", String(port)], { stdio: ["ignore", "ignore", "pipe"] });
    try {
      await new Promise<void>((resolve, reject) => {
        const t = setTimeout(() => reject(new Error("server did not start")), 10000);
        child.stderr!.on("data", (d) => {
          if (String(d).includes("listening")) { clearTimeout(t); resolve(); }
        });
      });
      const health = await (await fetch(`http://127.0.0.1:${port}/health`)).json();
      expect(health.ok).toBe(true);
      const { Client } = await import("@modelcontextprotocol/sdk/client/index.js");
      const { StreamableHTTPClientTransport } = await import("@modelcontextprotocol/sdk/client/streamableHttp.js");
      const client = new Client({ name: "http-smoke", version: "1.0.0" });
      await client.connect(new StreamableHTTPClientTransport(new URL(`http://127.0.0.1:${port}/mcp`)));
      const { tools } = await client.listTools();
      expect(tools.length).toBe(13);
      const r = await client.callTool({ name: "get_provider", arguments: { provider: "groq" } });
      expect((r.structuredContent as { slug: string }).slug).toBe("groq");
      await client.close();
    } finally {
      child.kill();
    }
  });
});
