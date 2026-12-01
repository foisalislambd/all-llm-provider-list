# all-ai-provider-list-mcp

[![npm](https://img.shields.io/npm/v/all-ai-provider-list-mcp)](https://www.npmjs.com/package/all-ai-provider-list-mcp) [![MCP](https://img.shields.io/badge/MCP-stdio%20%7C%20streamable%20http-blue)](https://modelcontextprotocol.io)

MCP server for [All AI providers](https://github.com/foisalislambd/all-ai-provider-list): 700+ AI and LLM API providers with base URLs, API key env vars, OpenAI compatibility and model IDs, available to any AI agent.

> Formerly published as `all-llm-provider-list-mcp`, when the repo was `foisalislambd/all-llm-provider-list`. That package is retired. Install `all-ai-provider-list-mcp` instead. The old `all-llm-provider-list-mcp` command name still works as a second bin.

Ask your AI agent about any provider in this catalog. The MCP server ([`all-ai-provider-list-mcp`](https://www.npmjs.com/package/all-ai-provider-list-mcp)) gives Cursor, Claude, VS Code, Codex, Windsurf, Cline, Gemini CLI, Zed, Continue and any other MCP client 13 tools: fuzzy provider search, which providers serve a model, side-by-side comparisons, recommendations, ready-to-run client code, `.env` lines, and live endpoint checks. It reads the latest `data/*.json` from this repo's `main` branch, so newly merged providers show up on their own. A bundled snapshot keeps it working offline.

[![Add to Cursor](https://cursor.com/deeplink/mcp-install-dark.svg)](https://cursor.com/en/install-mcp?name=ai-providers&config=eyJjb21tYW5kIjoibnB4IiwiYXJncyI6WyIteSIsImFsbC1haS1wcm92aWRlci1saXN0LW1jcCJdfQ%3D%3D)

```bash
npx -y all-ai-provider-list-mcp          # stdio server (what MCP clients launch)
npx -y all-ai-provider-list-mcp --help   # options
```

Needs Node.js 18 or newer. No API key is required.

## Give this to your AI agent

Copy this block into Cursor, Claude Code, Codex, Windsurf, Cline, VS Code Copilot, Gemini CLI or any other coding agent. It installs and checks the server for whichever client the agent runs in.

````text
Install the "ai-providers" MCP server for the MCP client you are running in, then verify it.

Server facts:
- npm package: all-ai-provider-list-mcp (Node.js 18+), stdio transport, no API key needed.
- Launch command: npx -y all-ai-provider-list-mcp
- Server name to use: ai-providers
- Docs: https://github.com/foisalislambd/all-ai-provider-list/tree/main/mcp

Steps:
1. Check `node --version` is 18 or newer. If not, tell me and stop.
2. Run `npx -y all-ai-provider-list-mcp --version` to confirm the package downloads.
3. Work out which client you are (Cursor, Claude Code, Claude Desktop, VS Code / Copilot, Windsurf, Cline, Codex CLI, Gemini CLI, Zed, Continue, or other). `npx -y all-ai-provider-list-mcp --print-config <client>` prints the exact snippet and file path. Clients: cursor, claude-desktop, claude-code, vscode, windsurf, cline, codex, gemini, zed, continue.
4. Add the server to that client's config WITHOUT removing existing servers (merge into the existing JSON/TOML; create the file if missing):
   - Cursor: ~/.cursor/mcp.json → {"mcpServers":{"ai-providers":{"command":"npx","args":["-y","all-ai-provider-list-mcp"]}}}
   - Claude Code: run `claude mcp add --scope user ai-providers -- npx -y all-ai-provider-list-mcp`
   - Claude Desktop: claude_desktop_config.json (macOS ~/Library/Application Support/Claude/, Windows %APPDATA%\Claude\) → same "mcpServers" JSON as Cursor
   - VS Code: run `code --add-mcp '{"name":"ai-providers","command":"npx","args":["-y","all-ai-provider-list-mcp"]}'` or add {"servers":{"ai-providers":{"type":"stdio","command":"npx","args":["-y","all-ai-provider-list-mcp"]}}} to .vscode/mcp.json
   - Windsurf: ~/.codeium/windsurf/mcp_config.json → "mcpServers" JSON
   - Cline: cline_mcp_settings.json (Cline → MCP Servers → Configure) → "mcpServers" JSON
   - Codex CLI: ~/.codex/config.toml → [mcp_servers.ai-providers] command = "npx", args = ["-y", "all-ai-provider-list-mcp"]
   - Gemini CLI: ~/.gemini/settings.json → "mcpServers" JSON
   - Zed: ~/.config/zed/settings.json → {"context_servers":{"ai-providers":{"source":"custom","command":"npx","args":["-y","all-ai-provider-list-mcp"],"env":{}}}}
   - Continue: .continue/mcpServers/ai-providers.yaml (see --print-config continue)
   - Any other client: use command `npx` with args `["-y","all-ai-provider-list-mcp"]`.
   On Windows, if the client cannot spawn `npx`, use command "cmd" with args ["/c","npx","-y","all-ai-provider-list-mcp"].
5. Reload or restart the client's MCP servers if needed (Claude Desktop needs a full restart).
6. Verify: call the `catalog_stats` tool, then `search_models` with query "llama-3.3-70b". If you cannot call tools yet, run `npx -y @modelcontextprotocol/inspector --cli npx -y all-ai-provider-list-mcp --method tools/list` and confirm about 13 tools are listed.
7. Report the config file you changed, and the provider count from catalog_stats.
````

## Manual install

The server name is `ai-providers` everywhere. Any name works.

<details open>
<summary><b>Cursor</b></summary>

Click **Add to Cursor** above (or open `cursor://anysphere.cursor-deeplink/mcp/install?name=ai-providers&config=eyJjb21tYW5kIjoibnB4IiwiYXJncyI6WyIteSIsImFsbC1haS1wcm92aWRlci1saXN0LW1jcCJdfQ%3D%3D`), or add this to `~/.cursor/mcp.json` (all projects) or `.cursor/mcp.json` (one project):

```json
{
  "mcpServers": {
    "ai-providers": {
      "command": "npx",
      "args": ["-y", "all-ai-provider-list-mcp"]
    }
  }
}
```
</details>

<details>
<summary><b>Claude Code</b></summary>

```bash
claude mcp add --scope user ai-providers -- npx -y all-ai-provider-list-mcp
claude mcp list
```
</details>

<details>
<summary><b>Claude Desktop</b></summary>

Edit `claude_desktop_config.json`. On macOS it is in `~/Library/Application Support/Claude/`, on Windows in `%APPDATA%\Claude\`. Or open Settings → Developer → Edit Config. Restart Claude Desktop afterwards.

```json
{
  "mcpServers": {
    "ai-providers": {
      "command": "npx",
      "args": ["-y", "all-ai-provider-list-mcp"]
    }
  }
}
```
</details>

<details>
<summary><b>VS Code (GitHub Copilot)</b></summary>

```bash
code --add-mcp '{"name":"ai-providers","command":"npx","args":["-y","all-ai-provider-list-mcp"]}'
```

Or add it to `.vscode/mcp.json` in a workspace (or run **MCP: Open User Configuration** for all workspaces):

```json
{
  "servers": {
    "ai-providers": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "all-ai-provider-list-mcp"]
    }
  }
}
```
</details>

<details>
<summary><b>Windsurf</b></summary>

Add to `~/.codeium/windsurf/mcp_config.json`:

```json
{
  "mcpServers": {
    "ai-providers": {
      "command": "npx",
      "args": ["-y", "all-ai-provider-list-mcp"]
    }
  }
}
```
</details>

<details>
<summary><b>Cline</b></summary>

Cline → **MCP Servers** → **Configure MCP Servers** opens `cline_mcp_settings.json`:

```json
{
  "mcpServers": {
    "ai-providers": {
      "command": "npx",
      "args": ["-y", "all-ai-provider-list-mcp"],
      "disabled": false
    }
  }
}
```
</details>

<details>
<summary><b>Codex CLI</b></summary>

Add to `~/.codex/config.toml`:

```toml
[mcp_servers.ai-providers]
command = "npx"
args = ["-y", "all-ai-provider-list-mcp"]
```

Or run `codex mcp add ai-providers -- npx -y all-ai-provider-list-mcp`.
</details>

<details>
<summary><b>Gemini CLI</b></summary>

Add to `~/.gemini/settings.json` (or `.gemini/settings.json` in a project):

```json
{
  "mcpServers": {
    "ai-providers": {
      "command": "npx",
      "args": ["-y", "all-ai-provider-list-mcp"]
    }
  }
}
```
</details>

<details>
<summary><b>Zed</b></summary>

Add to `~/.config/zed/settings.json`:

```json
{
  "context_servers": {
    "ai-providers": {
      "source": "custom",
      "command": "npx",
      "args": ["-y", "all-ai-provider-list-mcp"],
      "env": {}
    }
  }
}
```
</details>

<details>
<summary><b>Continue</b></summary>

Create `.continue/mcpServers/ai-providers.yaml` in your workspace:

```yaml
name: AI Providers
version: 0.0.1
schema: v1
mcpServers:
  - name: ai-providers
    command: npx
    args:
      - "-y"
      - "all-ai-provider-list-mcp"
```
</details>

<details>
<summary><b>Docker</b></summary>

```bash
git clone https://github.com/foisalislambd/all-ai-provider-list
cd all-ai-provider-list
docker build -t all-ai-provider-list-mcp -f mcp/Dockerfile .
```

Client config (stdio):

```json
{
  "mcpServers": {
    "ai-providers": {
      "command": "docker",
      "args": ["run", "-i", "--rm", "all-ai-provider-list-mcp"]
    }
  }
}
```

Streamable HTTP instead: `docker run --rm -p 3333:3333 all-ai-provider-list-mcp --http --host 0.0.0.0`, then point the client at `http://127.0.0.1:3333/mcp`.
</details>

<details>
<summary><b>From source</b></summary>

```bash
git clone https://github.com/foisalislambd/all-ai-provider-list
cd all-ai-provider-list/mcp
npm ci && npm run build
node dist/index.js --help
```

Use `"command": "node", "args": ["/absolute/path/to/all-ai-provider-list/mcp/dist/index.js", "--data-dir", "/absolute/path/to/all-ai-provider-list/data"]` in any client config to serve your local checkout.
</details>

<details>
<summary><b>Streamable HTTP</b></summary>

```bash
npx -y all-ai-provider-list-mcp --http --port 3333
# MCP endpoint: http://127.0.0.1:3333/mcp   health: http://127.0.0.1:3333/health
```

For clients that take a URL: `{"mcpServers": {"ai-providers": {"url": "http://127.0.0.1:3333/mcp"}}}`. Set `MCP_HTTP_TOKEN` to require `Authorization: Bearer <token>`.
</details>

## Tools

| Tool | What it does |
|------|--------------|
| `search_providers` | Fuzzy search by name, slug, alias, notes, domain, or model, with typo tolerance. Filters: category, OpenAI-compatible, region, free tier, local, key required, serves model. |
| `get_provider` | Full details for one provider: base URL, `/models` endpoint, env var, compatibility, notes, region and free-tier flags, models. |
| `list_categories` | Every category with counts and examples. |
| `list_providers` | Paginated, filterable list, sorted by id, name, model count, or newest. |
| `search_models` | Which providers serve a model, e.g. `kimi`, `llama-3.3-70b`, `qwen3`. |
| `get_provider_models` | All model ids for one provider, with a substring filter and pages. |
| `compare_providers` | 2 to 5 providers side by side, plus the model ids they share. |
| `get_client_snippet` | Ready-to-run code: Python `openai`, Node `openai`, curl, LangChain (Python and JS), Vercel AI SDK, LiteLLM, plus env lines. |
| `get_env_setup` | `.env`, shell, or PowerShell lines for the chosen providers. |
| `recommend_providers` | Ranked picks from plain-language needs like "openai-compatible gateway", "local", "image", "region EU", "cheap fast llama-3.3-70b". |
| `catalog_stats` | Totals, regions, top providers, most widely served models, newest additions, data source. |
| `refresh_catalog` | Re-download the latest catalog now, skipping the cache. |
| `check_endpoint` | Live `GET {base_url}/models` with a timeout. The key is read from the provider's env var and never logged or returned. |

Resources: `provider://{slug}`, `catalog://stats`, `catalog://categories`, `catalog://providers`. Prompts: `pick-provider`, `setup-provider`, `compare-providers`, `find-model`.

## Environment variables

| Variable | Default | Purpose |
|----------|---------|---------|
| `LLM_PROVIDERS_DATA_URL` | `https://raw.githubusercontent.com/foisalislambd/all-ai-provider-list/main/data` | Where to fetch `providers.json`, `static_models.json`, `models.json` (e.g. a fork). |
| `LLM_PROVIDERS_DATA_DIR` | — | Read the catalog from a local folder instead, e.g. this repo's `data/`. |
| `LLM_PROVIDERS_OFFLINE` | `0` | `1` = only use the bundled snapshot, no network. |
| `LLM_PROVIDERS_CACHE_TTL` | `3600` | Seconds before the in-memory and disk cache is refreshed. |
| `LLM_PROVIDERS_CACHE_DIR` | `~/.cache/all-ai-provider-list-mcp` | Disk cache folder. `off` disables it. |
| `LLM_PROVIDERS_FETCH_TIMEOUT_MS` | `10000` | Timeout for catalog downloads. |
| `MCP_HTTP_TOKEN` | — | With `--http`, require this bearer token. |
| `<PROVIDER>_API_KEY` | — | Optional, only for `check_endpoint`, e.g. `GROQ_API_KEY`. Pass it in the client config's `env` block. |

Load order: `LLM_PROVIDERS_DATA_DIR`, then the fresh cache, then GitHub `main`, then the stale disk cache, then the bundled snapshot.

## Example questions

- "Which providers serve `kimi-k2`, and which of them are OpenAI-compatible?"
- "Give me the base URL and env var for Groq, plus a Python example with `llama-3.3-70b-versatile`."
- "Recommend an OpenAI-compatible gateway with a free tier."
- "Compare Groq, Cerebras and SambaNova for fast Llama inference."
- "List EU-hosted providers."
- "What can I run locally without an API key?"
- "Write the `.env` lines for OpenAI, Anthropic, OpenRouter and Ollama."
- "Set up DeepSeek in my Next.js app with the Vercel AI SDK."
- "Is my `OPENROUTER_API_KEY` working? Check the endpoint."

## How data loading works

1. `LLM_PROVIDERS_DATA_DIR` set: read `providers.json`, `static_models.json` and `models.json` from that folder.
2. Otherwise use the disk cache if it is younger than `LLM_PROVIDERS_CACHE_TTL`.
3. Otherwise download the three files from `LLM_PROVIDERS_DATA_URL` (GitHub `main` by default) and write the disk cache.
4. If the download fails: an older disk cache, then the snapshot bundled in the npm package.

The in-memory copy is reused until the TTL expires. `refresh_catalog` forces step 3. After a snapshot fallback the server retries the network within 5 minutes.

Derived fields such as `regions`, `free_tier` and `local` are inferred from each provider's notes, domain and category. They are hints, not guarantees.

## Development

```bash
cd mcp
npm ci
npm run build        # copies ../data/*.json into snapshot/ and compiles TypeScript to dist/
npm test             # build + vitest (unit tests on the snapshot, stdio and HTTP smoke tests)
npm run smoke        # SDK client: list tools and call each one
npm run inspector    # open the MCP Inspector UI
node dist/index.js --print-config cursor
```

Test a published build: `node test/smoke.mjs npx -y all-ai-provider-list-mcp`.

### Releasing

1. Bump `version` in `package.json` and `src/version.ts` (a test checks that they match) and merge the change to `main`.
2. The **Publish MCP server** workflow (`.github/workflows/mcp-publish.yml`) then creates the `mcp-vX.Y.Z` tag, a [GitHub Release](https://github.com/foisalislambd/all-ai-provider-list/releases) titled `MCP vX.Y.Z` (notes from commits since the previous MCP tag), and publishes to npm with [Trusted Publishing](https://docs.npmjs.com/trusted-publishers) (OIDC) and provenance. It needs no npm token or repository secret. If that version is already tagged or already on npm, the job succeeds and skips the work that is already done.
3. You can still tag by hand if you need to: `git tag mcp-v0.2.0 && git push origin mcp-v0.2.0` (the tag must match `mcp/package.json`). The same workflow creates the GitHub Release if it is missing and publishes.
4. The package's trusted publisher on npmjs.com must be GitHub Actions, repository `foisalislambd/all-ai-provider-list`, workflow `mcp-publish.yml`. Do not rename that workflow file.

## License

MIT. Not affiliated with any listed provider.
