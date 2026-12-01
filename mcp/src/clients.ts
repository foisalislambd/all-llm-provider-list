/** Ready-to-paste MCP client configs, also used by `--print-config <client>`. */
export const PKG = "all-llm-provider-list-mcp";
export const SERVER_NAME = "llm-providers";

const stdioJson = (key: string, extra: Record<string, unknown> = {}) =>
  JSON.stringify({ [key]: { [SERVER_NAME]: { ...extra, command: "npx", args: ["-y", PKG] } } }, null, 2);

export const CONFIGS: Record<string, { file: string; text: string }> = {
  cursor: { file: "~/.cursor/mcp.json (global) or .cursor/mcp.json (project)", text: stdioJson("mcpServers") },
  "claude-desktop": {
    file: "macOS: ~/Library/Application Support/Claude/claude_desktop_config.json · Windows: %APPDATA%\\Claude\\claude_desktop_config.json",
    text: stdioJson("mcpServers"),
  },
  "claude-code": { file: "(CLI)", text: `claude mcp add --scope user ${SERVER_NAME} -- npx -y ${PKG}` },
  vscode: { file: ".vscode/mcp.json (workspace) or `MCP: Open User Configuration`", text: stdioJson("servers", { type: "stdio" }) },
  windsurf: { file: "~/.codeium/windsurf/mcp_config.json", text: stdioJson("mcpServers") },
  cline: { file: "Cline → MCP Servers → Configure → cline_mcp_settings.json", text: stdioJson("mcpServers") },
  codex: { file: "~/.codex/config.toml", text: `[mcp_servers.${SERVER_NAME}]\ncommand = "npx"\nargs = ["-y", "${PKG}"]` },
  gemini: { file: "~/.gemini/settings.json", text: stdioJson("mcpServers") },
  zed: {
    file: "~/.config/zed/settings.json",
    text: JSON.stringify({ context_servers: { [SERVER_NAME]: { source: "custom", command: "npx", args: ["-y", PKG], env: {} } } }, null, 2),
  },
  continue: {
    file: ".continue/mcpServers/llm-providers.yaml",
    text: `name: LLM Providers\nversion: 0.0.1\nschema: v1\nmcpServers:\n  - name: ${SERVER_NAME}\n    command: npx\n    args:\n      - "-y"\n      - "${PKG}"`,
  },
  docker: {
    file: "(any client config; build the image first: docker build -t all-llm-provider-list-mcp -f mcp/Dockerfile .)",
    text: JSON.stringify({ mcpServers: { [SERVER_NAME]: { command: "docker", args: ["run", "-i", "--rm", "all-llm-provider-list-mcp"] } } }, null, 2),
  },
  http: {
    file: "(clients that support Streamable HTTP; start with --http)",
    text: JSON.stringify({ mcpServers: { [SERVER_NAME]: { url: "http://127.0.0.1:3333/mcp" } } }, null, 2),
  },
};

export const CLIENTS = Object.keys(CONFIGS);

export function clientConfig(client: string): string | null {
  const key = client.toLowerCase().replace(/\s+/g, "-").replace(/^claude$/, "claude-desktop").replace(/^code$/, "vscode").replace(/^gemini-cli$/, "gemini").replace(/^codex-cli$/, "codex");
  const c = CONFIGS[key];
  if (!c) return null;
  return `# ${key}: ${c.file}\n${c.text}\n`;
}
