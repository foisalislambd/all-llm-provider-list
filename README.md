# All AI providers

**721 providers** · 8,759 model IDs · API URLs, env vars, and model names in one place.

Always confirm endpoints against official docs. To add or correct a provider, see [docs/contributing.md](docs/contributing.md). Updated 2026-12-02.

**New:** use this catalog from any AI agent with the [MCP server](#mcp-server): `npx -y all-ai-provider-list-mcp`.

## MCP server

Ask your AI agent about any provider in this catalog. The [MCP server](mcp/) ([`all-ai-provider-list-mcp`](https://www.npmjs.com/package/all-ai-provider-list-mcp)) gives Cursor, Claude, VS Code, Codex, Windsurf, Cline, Gemini CLI, Zed, Continue and any other MCP client 13 tools: fuzzy provider search, which providers serve a model, side-by-side comparisons, recommendations, ready-to-run client code, `.env` lines, and live endpoint checks. It reads the latest `data/*.json` from this repo's `main` branch, so newly merged providers show up on their own. A bundled snapshot keeps it working offline.

The package was formerly `all-llm-provider-list-mcp`. Switch existing configs to `all-ai-provider-list-mcp`.

[![Add to Cursor](https://cursor.com/deeplink/mcp-install-dark.svg)](https://cursor.com/en/install-mcp?name=ai-providers&config=eyJjb21tYW5kIjoibnB4IiwiYXJncyI6WyIteSIsImFsbC1haS1wcm92aWRlci1saXN0LW1jcCJdfQ%3D%3D)

```bash
npx -y all-ai-provider-list-mcp          # stdio server (what MCP clients launch)
npx -y all-ai-provider-list-mcp --help   # options
```

Needs Node.js 18 or newer. No API key is required.

### Give this to your AI agent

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

### Manual install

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

### Tools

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

### Environment variables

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

### Example questions

- "Which providers serve `kimi-k2`, and which of them are OpenAI-compatible?"
- "Give me the base URL and env var for Groq, plus a Python example with `llama-3.3-70b-versatile`."
- "Recommend an OpenAI-compatible gateway with a free tier."
- "Compare Groq, Cerebras and SambaNova for fast Llama inference."
- "List EU-hosted providers."
- "What can I run locally without an API key?"
- "Write the `.env` lines for OpenAI, Anthropic, OpenRouter and Ollama."
- "Set up DeepSeek in my Next.js app with the Vercel AI SDK."
- "Is my `OPENROUTER_API_KEY` working? Check the endpoint."

### MCP releases

Merging a version bump in `mcp/package.json` and `mcp/src/version.ts` to `main` creates the `mcp-vX.Y.Z` tag, a [GitHub Release](https://github.com/foisalislambd/all-ai-provider-list/releases) titled `MCP vX.Y.Z`, and publishes [`all-ai-provider-list-mcp`](https://www.npmjs.com/package/all-ai-provider-list-mcp). You can also push a `mcp-v*` tag by hand. Details: [mcp/README.md](mcp/README.md#releasing).

## Quick start

Most APIs are OpenAI-compatible. You only change `base_url` and `api_key`:

```python
import os
from openai import OpenAI

client = OpenAI(
    base_url="https://api.groq.com/openai/v1",
    api_key=os.environ["GROQ_API_KEY"],
)
print(client.chat.completions.create(
    model="llama-3.3-70b-versatile",
    messages=[{"role": "user", "content": "Hello!"}],
).choices[0].message.content)
```

Look up any provider from this repo (no extra packages):

```bash
python llm_lookup.py groq
python llm_lookup.py groq --models
python llm_lookup.py --category Gateway
python llm_lookup.py --search-model kimi
```

Hosted gateways that bill many models on one key: [OpenRouter](https://openrouter.ai), [Portkey](https://portkey.ai).

## Use these providers with one key

[WowRouter](https://github.com/foisalislambd/wowrouter) ([`wowrouter`](https://www.npmjs.com/package/wowrouter), [`@foisalislambd/wowrouter`](https://github.com/foisalislambd/wowrouter)) runs on your computer. You save each provider's API key in its local panel, turn models on, and create one router key. Cursor, Claude Code, Codex, Continue, Cline, and any other coding agent that accepts a custom OpenAI base URL then talk to that single address. Provider keys stay in WowRouter. The agent only sees the router key.

The router listens on this machine only, at `http://127.0.0.1:8787`. It does not sell model access. A call goes through after you have saved that provider's key and switched the model on. A public model id is `provider/model`, such as `openai/gpt-4o-mini`. WowRouter rewrites that to the id the provider expects.

Node.js 20 or newer:

```bash
npm install -g wowrouter
wowrouter
```

`npm install -g airoute` and the `airoute` command are the same program. The same release is also published as `@foisalislambd/wowrouter` and `@foisalislambd/airoute` on GitHub Packages. Desktop builds are on the [GitHub releases](https://github.com/foisalislambd/wowrouter/releases). Docker uses the same panel and API, still bound to this computer:

```bash
docker run -d --name wowrouter \
  -p 127.0.0.1:8787:8787 \
  -v wowrouter:/data \
  foisalislambd/wowrouter:latest
```

Then:

1. Open the panel at `http://127.0.0.1:8787`.
2. Under **Providers**, paste a provider API key and turn on the models you want.
3. Under **API keys**, create a router key. It is shown once and starts with `sk-airoute-`.
4. In the coding agent, set the OpenAI base URL to `http://127.0.0.1:8787/v1` and the API key to that router key. Include `/v1`. The agent appends `/chat/completions` itself.

```python
import os
from openai import OpenAI

client = OpenAI(
    base_url="http://127.0.0.1:8787/v1",
    api_key=os.environ["WOWROUTER_API_KEY"],
)
print(client.chat.completions.create(
    model="openai/gpt-4o-mini",
    messages=[{"role": "user", "content": "Hello!"}],
).choices[0].message.content)
```

`WOWROUTER_API_KEY` is the router key from the panel, not a provider key. If the first chat model fails, a chain created on the **Fallback** page is called as `fallback/your-name`. Guides for the panel, Cursor, and the API are in the [WowRouter docs](https://github.com/foisalislambd/wowrouter/tree/main/docs).

## Categories

| Category | Count |
|----------|-------|
| [Frontier labs](#frontier-labs) | 82 |
| [Inference platforms](#inference-platforms) | 107 |
| [Cloud and enterprise](#cloud-and-enterprise) | 61 |
| [Gateways and routers](#gateways-and-routers) | 207 |
| [Aggregators](#aggregators) | 28 |
| [OAuth and IDE](#oauth-and-ide) | 22 |
| [Public endpoints](#public-endpoints) | 10 |
| [Search APIs](#search-apis) | 23 |
| [Audio](#audio) | 25 |
| [Image and video](#image-and-video) | 39 |
| [Cloud agents](#cloud-agents) | 3 |
| [Embeddings](#embeddings) | 6 |
| [Specialized](#specialized) | 31 |
| [Local and self-hosted](#local-and-self-hosted) | 43 |
| Web cookie adapters (in data only) | 34 |
| **Total** | **721** |

Unofficial **web-cookie / browser-session** adapters (34) stay in `data/providers.json` so they do not clutter this page. List them with `python llm_lookup.py --category "Web Cookie"`.

## Frontier labs

Companies that train their own foundation models.

| Provider | API Base URL | Models | Env |
|----------|--------------|--------|-----|
| [OpenAI](https://platform.openai.com) | `https://api.openai.com/v1` | GPT-5.5, GPT-5.4, GPT-4.1 | `OPENAI_API_KEY` |
| [Anthropic](https://www.anthropic.com) | `https://api.anthropic.com` | Claude Opus 4.8, Claude Sonnet 4.6, Claude Haiku 4.5 | `ANTHROPIC_API_KEY` |
| [Google AI Studio](https://aistudio.google.com) | `https://generativelanguage.googleapis.com` | Gemini 3.5, Gemini 3.1, Gemini 2.5 | `GEMINI_API_KEY` |
| [DeepSeek](https://platform.deepseek.com) | `https://api.deepseek.com/v1` | DeepSeek-V4-Pro, DeepSeek-V4-Flash, DeepSeek-R1 | `DEEPSEEK_API_KEY` |
| [Mistral AI](https://console.mistral.ai) | `https://api.mistral.ai/v1` | Mistral Medium 3.5, Mistral Small 4, Ministral 3 | `MISTRAL_API_KEY` |
| [xAI](https://x.ai) | `https://api.x.ai/v1` | Grok-3, Grok-2 | `XAI_API_KEY` |
| [Cohere](https://cohere.com) | `https://api.cohere.com/v2` | Command R+, Embed v4, Rerank 3.5 | `COHERE_API_KEY` |
| [AI21 Labs](https://studio.ai21.com) | `https://api.ai21.com/studio/v1` | Jamba 1.5 Large, Jamba 1.5 Mini | `AI21_API_KEY` |
| [Baidu Qianfan](https://cloud.baidu.com/product/wenxinworkshop) | `https://api.baiduqianfan.ai/v1` | ERNIE 4.0 Turbo, ERNIE Speed, ERNIE Lite | `QIANFAN_API_KEY` |
| [StepFun](https://platform.stepfun.com) | `https://api.stepfun.com/v1` | Step 3.5 Flash, Step-series | `STEPFUN_API_KEY` |
| [Z.ai (Zhipu AI)](https://open.bigmodel.cn) | `https://open.bigmodel.cn/api/paas/v4/` | GLM-5, GLM-4.7, GLM-4.7-Flash | `ZHIPU_API_KEY` |
| [Xiaomi](https://xiaomi.com) | `https://api.xiaomimimo.com/v1` | Mimo-v2-pro | `XIAOMI_API_KEY` |
| [Reka AI](https://reka.ai) | `https://api.reka.ai/v1` | Reka Core, Reka Flash | `REKA_API_KEY` |
| [Inflection](https://inflection.ai) | Custom webhooks | Pi-series | — |
| [MiniMax](https://platform.minimax.io) | `https://api.minimax.io/v1` | MiniMax-M3, MiniMax-M2.1, MiniMax-M2 | `MINIMAX_API_KEY` |
| [Alibaba DashScope](https://www.alibabacloud.com) | `https://dashscope-intl.aliyuncs.com/compatible-mode/v1` | qwen3-max, Qwen-Plus, Qwen-Flash | `DASHSCOPE_API_KEY` |
| [Upstage](https://console.upstage.ai) | `https://api.upstage.ai/v1/solar` | Solar Pro 3, Solar Mini | `UPSTAGE_API_KEY` |
| [Perplexity](https://docs.perplexity.ai) | `https://api.perplexity.ai` | Sonar, Sonar Pro, Sonar Reasoning | `PERPLEXITY_API_KEY` |
| [Pioneer AI](https://pioneer.ai) | `https://api.pioneer.ai/v1` | Qwen/Qwen3-32B, Qwen/Qwen3.6-27B, Qwen/Qwen3.5-9B | `PIONEER_API_KEY` |
| [UC Direct (uncensored.com)](https://uncensored.com) | `https://api.uncensored.com/api/v1` | claude-opus-5, claude-opus-5-fast, claude-fable-5 | `UC_DIRECT_API_KEY` |
| [Blackbox AI](https://blackbox.ai) | `https://api.blackbox.ai/v1` | claude-fable-5, claude-opus-4.8, claude-sonnet-5 | `BLACKBOX_API_KEY` |
| [Perplexity Agent](https://www.perplexity.ai) | `https://api.perplexity.ai/v1` | openai/gpt-5.6-sol, perplexity/kimi-k3 | `PERPLEXITY_AGENT_API_KEY` |
| [Meta Llama API](https://llama.developer.meta.com) | `https://api.llama.com/compat/v1` | — | `META_LLAMA_API_KEY` |
| [Galadriel](https://galadriel.com) | `https://api.galadriel.ai/v1` | — | `GALADRIEL_API_KEY` |
| [Codestral](https://mistral.ai) | `https://codestral.mistral.ai/v1` | — | `CODESTRAL_API_KEY` |
| [Maritalk](https://www.maritaca.ai) | `https://chat.maritaca.ai/api` | — | `MARITALK_API_KEY` |
| [Nous Research](https://portal.nousresearch.com/help) | `https://inference-api.nousresearch.com/v1` | Hermes-4-405B, Hermes-4-70B | `NOUS_RESEARCH_API_KEY` |
| [Writer](https://dev.writer.com) | `https://api.writer.com/v1` | palmyra-x5, palmyra-x4 | `WRITER_API_KEY` |
| [GLM Coding](https://z.ai/subscribe) | `https://api.z.ai/api/coding/paas/v4` | glm-5.3-flash, glm-5.3, glm-5.3-high | `GLM_API_KEY` |
| [GLM Coding (China)](https://open.bigmodel.cn) | `https://open.bigmodel.cn/api/coding/paas/v4` | glm-5.3-flash, glm-5.3, glm-5.3-high | `GLM_CN_API_KEY` |
| [Alibaba Token Plan](https://www.alibabacloud.com/help/en/model-studio/token-plan-overview) | `https://token-plan.ap-southeast-1.maas.aliyuncs.com/apps/anthropic/v1` | qwen3.8-max-preview, qwen3.7-max, qwen3.7-plus | `BAILIAN_CODING_PLAN_API_KEY` |
| [Qwen Cloud](https://www.qwencloud.com) | `https://dashscope-intl.aliyuncs.com/compatible-mode/v1` | qwen3.8-max, qwen3.7-max-2026-06-08, qwen3.7-plus | `QWEN_CLOUD_API_KEY` |
| [Qwen Cloud Token Plan](https://www.qwencloud.com/pricing/token-plan) | `https://token-plan.ap-southeast-1.maas.aliyuncs.com/compatible-mode/v1` | qwen3.8-max, qwen3.7-max, qwen3.7-plus | `QWEN_CLOUD_TOKEN_PLAN_API_KEY` |
| [Kimi Code API Key](https://www.kimi.com/code) | `https://api.kimi.com/coding/v1` | — | `KIMI_CODING_API_KEY` |
| [Minimax (China)](https://www.minimaxi.com) | `https://api.minimaxi.com/v1` | MiniMax-M3, MiniMax-M2.7, MiniMax-M2.7-highspeed | `MINIMAX_CN_API_KEY` |
| [Alibaba (China)](https://dashscope.console.aliyun.com) | `https://dashscope.aliyuncs.com/compatible-mode/v1` | — | `ALIBABA_CN_API_KEY` |
| [LongCat AI](https://longcat.chat/platform/docs) | `https://api.longcat.chat/openai/v1` | LongCat-2.0 | `LONGCAT_API_KEY` |
| [Volcengine Ark Agent Plan](https://console.volcengine.com/ark/region:cn-beijing/subscription/agent-plan) | `https://ark.cn-beijing.volces.com/api/plan/v3` | doubao-seed-evolving, doubao-seed-2-1-turbo-260628, doubao-seed-2-0-lite-260215 | `VOLCENGINE_AGENT_PLAN_API_KEY` |
| [Volcengine Ark Coding Plan](https://console.volcengine.com/ark/region:cn-beijing/subscription/coding-plan) | `https://ark.cn-beijing.volces.com/api/coding/v3` | doubao-seed-2-1-turbo, doubao-seed-2.0-lite, deepseek-v4-flash | `VOLCENGINE_CODING_PLAN_API_KEY` |
| [GigaChat (Sber)](https://developers.sber.ru) | `https://gigachat.devices.sberbank.ru/api/v1` | — | `GIGACHAT_API_KEY` |
| [Xiaomi MiMo Token Plan](https://mimo.mi.com) | `https://token-plan-sgp.xiaomimimo.com/v1` | mimo-v2.5-pro, mimo-v2.5 | `XIAOMI_MIMO_TOKEN_PLAN_API_KEY` |
| [Tencent Hunyuan](https://hunyuan.tencent.com) | `https://api.hunyuan.cloud.tencent.com/v1` | hunyuan-turbos-latest, hunyuan-t1-latest, hunyuan-pro | `TENCENT_API_KEY` |
| [iFlytek Spark](https://xinghuo.xfyun.cn) | `https://spark-api-open.xf-yun.com/v1` | 4.0Ultra, generalv3.5, max-32k | `IFLYTEK_API_KEY` |
| [Baichuan](https://www.baichuan-ai.com) | `https://api.baichuan-ai.com/v1` | Baichuan4-Turbo, Baichuan4-Air, Baichuan4 | `BAICHUAN_API_KEY` |
| [Yi (01.AI)](https://01.ai) | `https://api.lingyiwanwu.com/v1` | yi-large | `YI_API_KEY` |
| [360 AI](https://ai.360.cn) | `https://api.360.cn/v1` | — | `AI360_API_KEY` |
| [Doubao](https://doubao.com) | `https://ark.cn-beijing.volces.com/api/v3` | doubao-seed-2-0-pro-260215, doubao-seed-2-0-lite-260215, doubao-seed-2-0-mini-260215 | `DOUBAO_API_KEY` |
| [SenseNova](https://platform.sensenova.cn) | `https://token.sensenova.cn/v1` | sensenova-6.7-flash-lite, deepseek-v4-flash, glm-5.2 | `SENSENOVA_API_KEY` |
| [Huancheng Public API](https://api.hcnsec.cn) | `https://api.hcnsec.cn/v1` | — | `HCNSEC_API_KEY` |
| [SEA-LION](https://sea-lion.ai) | `https://api.sea-lion.ai/v1` | aisingapore/Llama-SEA-LION-v3.5-70B-R, aisingapore/Llama-SEA-LION-v3-70B-IT, aisingapore/Gemma-SEA-LION-v4-27B-IT | `SEALION_API_KEY` |
| [Naver CLOVA Studio](https://api.ncloud-docs.com/docs/en/ai-naver-clovastudio-summary) | `https://clovastudio.stream.ntruss.com/v3/chat-completions` | HCX-007, HCX-005, HCX-DASH-002 | `CLOVA_STUDIO_API_KEY` |
| [InternLM (Intern-S1)](https://internlm.intern-ai.org.cn) | `https://chat.intern-ai.org.cn/api/v1` | intern-s1-pro, intern-s1, intern-s1-mini | `INTERNLM_API_KEY` |
| [Ant Ling / Ring (inclusionAI)](https://developer.ant-ling.com/en/docs) | `https://api.ant-ling.com/v1` | Ling-2.6-1T, Ring-2.6-1T, Ling-2.6-flash | `ANT_LING_API_KEY` |
| [Sarvam AI](https://docs.sarvam.ai) | `https://api.sarvam.ai/v1` | sarvam-105b, sarvam-30b | `SARVAM_API_KEY` |
| [PLaMo](https://plamo.preferredai.jp/api) | `https://api.platform.preferredai.jp/v1` | plamo-3.0-prime | `PLAMO_API_KEY` |
| [Typhoon](https://docs.opentyphoon.ai) | `https://api.opentyphoon.ai/v1` | typhoon-v2.5-30b-a3b-instruct | `TYPHOON_API_KEY` |
| [Amazon Nova](https://nova.amazon.com) | `https://api.nova.amazon.com/v1` | nova-2-pro-v1, nova-2-lite-v1 | `NOVA_API_KEY` |
| [Meta AI](https://dev.meta.ai) | `https://api.meta.ai/v1` | muse-spark-1.3, muse-spark-1.1, muse-spark-1.2 | `META_MODEL_API_KEY` |
| [Moonshot AI (China)](https://platform.moonshot.cn) | `https://api.moonshot.cn/v1` | kimi-k2.7-code, kimi-k2.6, kimi-k2.7-code-highspeed | `MOONSHOT_CN_API_KEY` |
| [Thinking Machines](https://tinker-docs.thinkingmachines.ai/tinker/compatible-apis/anthropic/) | `https://tinker.thinkingmachines.dev/services/tinker-prod/anthropic/api/v1` | thinkingmachines/Inkling:peft:262144, thinkingmachines/Inkling | `TINKER_API_KEY` |
| [Krutrim](https://cloud.olakrutrim.com) | `https://cloud.olakrutrim.com/v1` | krutrim-1, Meta-Llama-3-8B-Instruct | `KRUTRIM_API_KEY` |
| [Kimi For Coding](https://www.kimi.ai/code) | `https://api.kimi.ai/coding/v1` | kimi-for-coding-highspeed, kimi-for-coding, k3-256k | `KIMI_AI_API_KEY` |
| [Alibaba Coding Plan](https://www.alibabacloud.com/help/en/model-studio/coding-plan) | `https://coding-intl.dashscope.aliyuncs.com/v1` | qwen3.7-max, qwen3-coder-next, qwen3.5-plus | `ALIBABA_CODING_PLAN_API_KEY` |
| [Alibaba Coding Plan (China)](https://help.aliyun.com/zh/model-studio/coding-plan) | `https://coding.dashscope.aliyuncs.com/v1` | qwen3.7-max, qwen3-coder-next, qwen3.5-plus | `ALIBABA_CODING_PLAN_CN_API_KEY` |
| [Alibaba Token Plan (China)](https://www.alibabacloud.com/help/zh/model-studio/token-plan-overview) | `https://token-plan.cn-beijing.maas.aliyuncs.com/compatible-mode/v1` | qwen3.8-max, qwen3.7-max, deepseek-v4-flash-0731 | `ALIBABA_TOKEN_PLAN_CN_API_KEY` |
| [StepFun Step Plan (China)](https://platform.stepfun.com/docs/zh/step-plan/integrations/reasoning-api) | `https://api.stepfun.com/step_plan/v1` | step-5-preview, step-router-v1, step-3.5-flash-2603 | `STEPFUN_STEP_PLAN_API_KEY` |
| [StepFun Step Plan (Global)](https://platform.stepfun.ai/docs/en/step-plan/integrations/reasoning-api) | `https://api.stepfun.ai/step_plan/v1` | step-5-preview, step-3.5-flash-2603, step-3.5-flash | `STEPFUN_GLOBAL_STEP_PLAN_API_KEY` |
| [MiniMax Token Plan](https://platform.minimax.io/docs/token-plan/intro) | `https://api.minimax.io/anthropic/v1` | MiniMax-M3, MiniMax-M2.1, MiniMax-M2.5 | `MINIMAX_TOKEN_PLAN_API_KEY` |
| [MiniMax Token Plan (China)](https://platform.minimaxi.com/docs/token-plan/intro) | `https://api.minimax.cn/anthropic/v1` | MiniMax-M3, MiniMax-M2.1, MiniMax-M2.5 | `MINIMAX_CN_TOKEN_PLAN_API_KEY` |
| [Tencent TokenHub](https://cloud.tencent.com/document/product/1823/130050) | `https://tokenhub.tencentmaas.com/v1` | hy3-preview, hy3, hy4-preview | `TENCENT_TOKENHUB_API_KEY` |
| [Tencent Token Plan](https://cloud.tencent.com/document/product/1823/130060) | `https://api.lkeap.cloud.tencent.com/plan/v3` | hy3, hy4-preview | `TENCENT_TOKEN_PLAN_API_KEY` |
| [Aleph Alpha](https://docs.aleph-alpha.com) | Custom Pharia deployment | luminous-supreme-control, luminous-extended-control, Pharia-1-LLM-7B-control-aligned | `ALEPH_ALPHA_API_KEY` |
| [WebWright](https://webwright.ai) | `https://webwright.ai/v1` | Wren R1 | `WEBWRIGHT_API_KEY` |
| [Seb AI](https://sebaioffical.lovable.app) | `https://sebaioffical.lovable.app/api/sebaiapi` | seb-ai-s1, seb-ai-s1-pro, seb-ai-s2 | `SEB_AI_API_KEY` |
| [ASI:One](https://asi1.ai) | `https://api.asi1.ai/v1` | asi1 | `ASI_ONE_API_KEY` |
| [HUMAIN](https://www.humain.com) | `https://api.node.humainaic.com/v1` | humain-m3-preview, humain-m3-research-preview | `HUMAIN_API_KEY` |
| [LucidQuery](https://lucidquery.com) | `https://api.lucidquery.com/v1` | lucidquery-agi-01-swift, lucidquery-agi-01-frontier, lucidnova-rf1-100b | `LUCIDQUERY_API_KEY` |
| [Rayline](https://rayline.ai) | `https://api.rayline.ai/v1` | arc-swift-1.0, arc-sage-1.0 | `RAYLINE_API_KEY` |
| [Reflection](https://reflection.ai) | `https://api.reflection.ai/openai/v1` | Beam-1.0-501B-A23B | `REFLECTION_API_KEY` |
| [StreamLake (Kuaishou Vanchin)](https://www.streamlake.ai) | `https://vanchin.streamlake.ai/api/gateway/v1/endpoints` | kat-coder-pro-v2.5 | `STREAMLAKE_API_KEY` |
| [Tencent Coding Plan (China)](https://cloud.tencent.com) | `https://api.lkeap.cloud.tencent.com/coding/v3` | tc-code-latest | `TENCENT_CODING_PLAN_API_KEY` |
| [Tencent Token Plan (International)](https://intl.cloud.tencent.com) | `https://tokenhub-intl.tencentcloudmaas.com/plan/v3` | hy4-flash, minimax-m3, kimi-k3.1-pro | `TENCENT_TOKEN_PLAN_API_KEY` |

## Inference platforms

Hosted open-weight models — usually cheaper and faster.

| Provider | API Base URL | Models | Env |
|----------|--------------|--------|-----|
| [Groq](https://console.groq.com) | `https://api.groq.com/openai/v1` | llama-3.3-70b-versatile, llama-3.1-8b-instant, Gemma 2 9B | `GROQ_API_KEY` |
| [Cerebras](https://cerebras.ai) | `https://api.cerebras.ai/v1` | Llama 3.3 70B, GPT-OSS 120B, Qwen 3 32B | `CEREBRAS_API_KEY` |
| [SambaNova](https://sambanova.ai) | `https://api.sambanova.ai/v1` | Llama 3.1 405B, Llama 3.3 70B, Qwen | `SAMBANOVA_API_KEY` |
| [Together AI](https://together.ai) | `https://api.together.xyz/v1` | Llama 3.3, DeepSeek-V4, Qwen | `TOGETHER_API_KEY` |
| [Fireworks AI](https://fireworks.ai) | `https://api.fireworks.ai/inference/v1` | Qwen 3.6 Plus, Kimi K2.6, Llama 4 Maverick | `FIREWORKS_API_KEY` |
| [DeepInfra](https://deepinfra.com) | `https://api.deepinfra.com/v1/openai` | Llama 3.3, Qwen 3, DeepSeek-V4 | `DEEPINFRA_API_KEY` |
| [Nebius AI Studio](https://studio.nebius.ai) | `https://api.studio.nebius.ai/v1` | DeepSeek-R1-0528, Llama 3.3 70B | `NEBIUS_API_KEY` |
| [SiliconFlow](https://siliconflow.com) | `https://api.siliconflow.cn/v1` | DeepSeek-R1-0528, MiniMax-M2, Qwen3-VL | `SILICONFLOW_API_KEY` |
| [Inception](https://inceptionlabs.ai) | `https://api.inceptionlabs.ai/v1` | Mercury-2, Mercury-Edit-2 | `INCEPTION_API_KEY` |
| [Liquid AI](https://liquid.ai) | `https://inference.liquid.ai/v1` | LFM2.5 Instruct, LFM2-24B | `LIQUID_API_KEY` |
| [Friendli](https://friendli.ai) | `https://api.friendli.ai/serverless/v1` | Llama 3.1 8B, DeepSeek-R1 | `FRIENDLI_API_KEY` |
| [Inceptron](https://inceptron.io) | Custom endpoint | Open-weight LLMs | — |
| [Infermatic](https://infermatic.ai) | `https://api.totalgpt.ai` | Rocinante, Midnight Miqu, Llama | `INFERMATIC_API_KEY` |
| [Mancer](https://mancer.tech) | `https://mancer.tech/oai/v1` | Goliath 120B, MythoMax, LumiMaid | `MANCER_API_KEY` |
| [Morph](https://morphllm.com) | `https://api.morphllm.com/v1` | morph-qwen35-397b, morph-qwen36-27b | `MORPH_API_KEY` |
| [AionLabs](https://aionlabs.ai) | `https://api.aionlabs.ai/v1` | Aion 2.0, Aion-RP | `AION_API_KEY` |
| [HuggingFace Inference](https://huggingface.co) | `https://router.huggingface.co/v1` | meta-llama/Llama-3.3-70B-Instruct, Qwen/Qwen2.5-72B-Instruct | `HUGGINGFACE_API_KEY` |
| [NVIDIA NIM](https://build.nvidia.com) | `https://integrate.api.nvidia.com/v1` | meta/llama-3.3-70b-instruct, deepseek-ai/deepseek-r1 | `NVIDIA_API_KEY` |
| [Hyperbolic](https://app.hyperbolic.xyz) | `https://api.hyperbolic.xyz/v1` | DeepSeek-V3, Llama 3.3 70B | `HYPERBOLIC_API_KEY` |
| [Lepton AI](https://lepton.ai) | `https://api.lepton.ai/v1` | Llama 3.3 70B | `LEPTON_API_KEY` |
| [Kluster.ai](https://kluster.ai) | `https://api.kluster.ai/v1` | Llama 3.1 405B, Qwen 2.5 72B | `KLUSTER_API_KEY` |
| [Anyscale Endpoints](https://app.endpoints.anyscale.com) | `https://api.endpoints.anyscale.com/v1` | Llama 3.3 70B, Mixtral 8x22B | `ANYSCALE_API_KEY` |
| [Replicate](https://replicate.com) | `https://api.replicate.com/v1` | Open models, FLUX, video models | `REPLICATE_API_TOKEN` |
| [Inference.net](https://inference.net) | `https://api.inference.net/v1` | DeepSeek-R1, Llama 3.1 70B | `INFERENCE_NET_API_KEY` |
| [Arcee AI](https://arcee.ai) | `https://conductor.arcee.ai/v1` | Trinity-Large, Caller-Large | `ARCEE_API_KEY` |
| [Glhf.chat](https://glhf.chat) | `https://glhf.chat/api/openai/v1` | hf:meta-llama/Llama-3.3-70B-Instruct, hf:Qwen/Qwen2.5-72B-Instruct | `GLHF_API_KEY` |
| [Ollama Cloud](https://ollama.com) | `https://ollama.com/api` | gpt-oss:20b-cloud, gpt-oss:120b | `OLLAMA_API_KEY` |
| [OpenVecta](https://openvecta.com) | `https://api.openvecta.com/v1` | glm-4.7-flash, claude-sonnet-4.6, deepseek-v4-flash | `OPENVECTA_API_KEY` |
| [Openference API](https://openference.com) | `https://api.openference.com/v1` | GLM-5.2 | `OPENFERENCE_API_KEY` |
| [Nube.sh](https://nube.sh) | `https://ai.nube.sh/api/v1` | — | `NUBE_API_KEY` |
| [Lambda AI](https://lambda.ai) | `https://api.lambda.ai/v1` | — | `LAMBDA_AI_API_KEY` |
| [nScale](https://nscale.com) | `https://inference.api.nscale.com/v1` | — | `NSCALE_API_KEY` |
| [PublicAI](https://publicai.co) | `https://api.publicai.co/v1` | — | `PUBLICAI_API_KEY` |
| [Featherless AI](https://featherless.ai) | `https://api.featherless.ai/v1` | — | `FEATHERLESS_AI_API_KEY` |
| [Predibase](https://predibase.com) | `https://serving.app.predibase.com/v1` | — | `PREDIBASE_API_KEY` |
| [Bytez](https://bytez.com) | `https://api.bytez.com/models/v2/openai/v1` | — | `BYTEZ_API_KEY` |
| [MonsterAPI](https://monsterapi.ai) | `https://api.monsterapi.ai/v1` | meta-llama/Meta-Llama-3.1-8B-Instruct, meta-llama/Llama-3.3-70B-Instruct | `MONSTERAPI_KEY` |
| [ModelScope](https://modelscope.cn) | `https://api-inference.modelscope.cn/v1` | — | `MODELSCOPE_API_KEY` |
| [BytePlus ModelArk](https://console.byteplus.com/ark) | `https://ark.ap-southeast.bytepluses.com/api/v3` | seed-2.0, kimi-k2-thinking, glm-4.7 | `BYTEPLUS_API_KEY` |
| [Pollinations AI](https://pollinations.ai) | `https://gen.pollinations.ai/v1` | openai, openai-fast, openai-large | `POLLINATIONS_API_KEY` |
| [Crusoe](https://docs.crusoecloud.com/managed-inference/overview) | `https://api.inference.crusoecloud.com/v1` | zai/GLM-5.1, zai/GLM-5.2, meta-llama/Llama-3.3-70B-Instruct | `CRUSOE_API_KEY` |
| [Vultr Inference](https://www.vultr.com) | `https://api.vultrinference.com/v1` | deepseek-v4-flash-0731, deepseek-v4.1-flash, glm-5.2 | `VULTR_API_KEY` |
| [CoralBricks](https://www.coralbricks.ai) | `https://inference.coralbricks.ai/v1` | glm-5.3-fp4, glm-5.3-flash-fp4, gpt-oss-120b | `CORAL_API_KEY` |
| [Jalapeno Cloud](https://www.jalapeno-cloud.ai) | `https://api.jalapeno-cloud.ai/v1` | Qwen3-VL-235B-A22B-Instruct, MiniMax-M3, Qwen3-Next-80B-A3B-Instruct | `JALAPENO_API_KEY` |
| [Berget.AI](https://berget.ai) | `https://api.berget.ai/v1` | Qwen/Qwen3.8-27B-FP8, mistralai/Mistral-Small-3.2-24B-Instruct-2506, zai-org/GLM-5.3-Flash | `BERGET_API_KEY` |
| [AMD Token Factory](https://developer.amd.com.cn/radeon/tokenfactory) | `https://developer.amd.com.cn/radeon/api/v1` | Qwen3.8-27B, DeepSeek-V4.1-Flash, DeepSeek-V4-Flash | `AMD_API_KEY` |
| [EBCloud](https://www.ebcloud.com) | `https://maas-api.ebcloud.com/v1` | Kimi-K2.6, GLM-5.1, DeepSeek-V4-Flash | `EBCLOUD_API_KEY` |
| [D.Run](https://www.d.run) | `https://chat.d.run/v1` | public/deepseek-v3, public/minimax-m25, public/deepseek-r1 | `DRUN_API_KEY` |
| [Lilac](https://docs.getlilac.com/inference/models) | `https://api.getlilac.com/v1` | google/gemma-4-31b-it, minimaxai/minimax-m3, moonshotai/kimi-k2.6 | `LILAC_API_KEY` |
| [RunInfra](https://runinfra.ai) | `https://api.runinfra.ai/v1` | Inferact/Qwen3.8-2.4T-A95B-NVFP4, Qwen/Qwen3.8-27B, deepseek-ai/DeepSeek-V4-Flash-0731 | `RUNINFRA_GATEWAY_KEY` |
| [AKI.IO](https://aki.io) | `https://aki.io/v1` | qwen3.8-27b, deepseek-v4-flash-0731-284b, qwen3.6-35b | `AKI_IO_API_KEY` |
| [DInference](https://dinference.com) | `https://api.dinference.com/v1` | glm-5, minimax-m2.5, glm-4.7 | `DINFERENCE_API_KEY` |
| [Ambient](https://ambient.xyz) | `https://api.ambient.xyz/v1` | z-ai/glm-5.2, qwen/qwen3.6-27b, qwen/qwen3.8-27b | `AMBIENT_API_KEY` |
| [Gcore Everywhere Inference](https://docs.gcore.com/edge-ai/everywhere-inference/ai-models/query-deployed-model) | `https://model-<deployment>-<project>-<account>.ai.gcore.dev/v1` | meta-llama/Llama-3.2-1B-Instruct | `GCORE_API_KEY` |
| [RunPod Serverless](https://docs.runpod.io/serverless/vllm/openai-compatibility) | `https://api.runpod.ai/v2/{endpoint_id}/openai/v1` | — | `RUNPOD_API_KEY` |
| [Tinfoil](https://docs.tinfoil.sh) | `https://inference.tinfoil.sh/v1` | deepseek-v4-1-flash, glm-5-3, glm-5-3-flash | `TINFOIL_API_KEY` |
| [Salad AI Gateway](https://docs.salad.com/ai-gateway/explanation/overview) | `https://ai.salad.cloud/v1` | qwen3.5-35b-a3b, qwen3.5-9b, qwen3.6-27b | `SALAD_API_KEY` |
| [Infercom](https://api.infercom.ai) | `https://api.infercom.ai/v1` | DeepSeek-V3.1, DeepSeek-V3.2, Meta-Llama-3.3-70B-Instruct | `INFERCOM_API_KEY` |
| [WAYSCloud](https://docs.wayscloud.services) | `https://api.wayscloud.services/v1` | — | `WAYSCLOUD_API_KEY` |
| [Lyceum](https://docs.lyceum.technology/docs/inference/serverless) | `https://api.lyceum.technology/openai/v1` | z-ai/glm-5.2 | `LYCEUM_API_KEY` |
| [InferX](https://www.inferx.net) | `https://model.inferx.net/v1` | gemma-4-31B-it-fp8, Qwen3.6-35B-A3B-fp8-no-thinking, Devstral-2-123B-Instruct-2512-int4-AutoRound | `INFERX_API_KEY` |
| [IteraCompute](https://iteracompute.com/docs.html) | `https://api.iteracompute.com/v1` | deepseek/deepseek-v4-pro-0813, minimax/minimax-m3, z-ai/glm-5.3 | `ITERACOMPUTE_API_KEY` |
| [CloudRift](https://www.cloudrift.ai) | `https://inference.cloudrift.ai/v1` | Qwen/Qwen3.8-27B-FP8 | `CLOUDRIFT_API_KEY` |
| [Powerspring](https://powerspring.eu) | `https://api.powerspring.eu/v1` | deepseek-v4.1-flash, glm-5.3-flash, gpt-oss-120b | `POWERSPRING_API_KEY` |
| [Morse](https://trymorse.ai/inference) | `https://inference.trymorse.ai/v1` | deepseek-ai/deepseek-v4.1-flash-1017-abliterated, moonshotai/kimi-k3.1-pro, z-ai/glm-5.3 | `MORSE_API_KEY` |
| [Adaption](https://adaptionlabs.ai) | `https://api.prod.adaptionlabs.ai/api/v1` | gemma-4-31b-it, qwen3.5-397b, qwen3.8-27b | `ADAPTION_API_KEY` |
| [AI Power Grid](https://aipowergrid.io) | `https://api.aipowergrid.io/v1` | qwen38-flash-next-nvfp4, gpt-oss-120b | `AIPG_API_KEY` |
| [ArliAI](https://www.arliai.com) | `https://api.arliai.com/v1` | Qwen3.8-27B-Derestricted | `ARLIAI_API_KEY` |
| [Avian](https://avian.io) | `https://api.avian.io/v1` | deepseek/deepseek-v4.1-flash, deepseek/deepseek-v4-flash, deepseek/deepseek-v4-pro | `AVIAN_API_KEY` |
| [Blue Claw](https://blueclaw.network) | `https://openai.blueclaw.network/v1` | Qwen3.8-27B | `BLUECLAW_API_KEY` |
| [CedarLLM](https://cedarllm.com) | `https://api.cedarllm.com/v1` | qwen3.8-27b | `CEDARLLM_API_KEY` |
| [cheapllm.shop](https://cheapllm.shop) | `https://cheapllm.shop/v1` | deepseek-v4.1-flash-1017 | `CHEAPLLM_API_KEY` |
| [Cirrascale AI Inference Suite](https://www.cirrascale.com) | `https://aisuite.cirrascale.com/apis/v2` | Llama-3.1-8B | `CIRRASCALE_API_KEY` |
| [Confidential AI](https://confidential.ai) | `https://api.confidential.ai/v1` | deepseek-ai/DeepSeek-V4-Flash-0731 | `CONFIDENTIAL_API_KEY` |
| [Doubleword](https://doubleword.ai) | `https://api.doubleword.ai/v1` | nvidia/NVIDIA-Nemotron-3-Ultra-550B-A55B-NVFP4, deepseek-ai/DeepSeek-V4.1-Flash-1017, deepseek-ai/DeepSeek-V4-Flash-0731 | `DOUBLEWORD_API_KEY` |
| [Entrim](https://entrim.ai) | `https://api.entrim.ai/v1` | deepseek-ai/DeepSeek-V4.1-Flash-1017, zai-org/GLM-5.3, zai-org/GLM-5.3-Flash | `ENTRIM_API_KEY` |
| [50X](https://ai.50x.energy) | `https://api.ai.50x.energy/v1` | deepseek-ai/DeepSeek-V4.1-Flash-1017 | `FIFTYX_API_KEY` |
| [Fortytwo](https://fortytwo.network) | `https://api.fortytwo.network/v1` | nvidia/nemotron-3.5-super-vl, qwen/qwen3.8-27b | `FORTYTWO_API_KEY` |
| [GraphN](https://graphn.ai) | `https://model.graphn.ai/v1` | qwen3.8-27b, glm-5.3, qwen3-80b | `GRAPHN_API_KEY` |
| [HPC-AI](https://hpc-ai.com) | `https://api.hpc-ai.com/inference/v1` | openai/gpt-5.5, zai-org/glm-5.2, anthropic/claude-opus-4.7 | `HPC_AI_API_KEY` |
| [InferAll](https://inferall.ai) | `https://api.inferall.ai/v1` | nvidia/nemotron-3-ultra-550b-a55b, nvidia/nemotron-3.5-super-vl-120b-a12b, nvidia/nemotron-3.5-lightning-30b-a3b | `INFERALL_API_KEY` |
| [Inference APIs](https://inferenceapis.com) | `https://api.inferenceapis.com/v1` | meta-llama/Llama-3.3-70B-Instruct-Turbo, openai/gpt-oss-20b, openai/gpt-oss-120b | `INFERENCEAPIS_API_KEY` |
| [Isoquant](https://isoquant.ai) | `https://api.isoquant.ai/v1` | deepseek-v4.1-flash-1017-fast, glm-5.3-flash | `ISOQUANT_API_KEY` |
| [JoinGonka](https://gate.joingonka.ai) | `https://gate.joingonka.ai/v1` | deepseek-ai/DeepSeek-V4-Flash-0731, zai-org/GLM-5.3-Flash, MiniMaxAI/MiniMax-M2.7 | `JOINGONKA_API_KEY` |
| [Keln](https://keln.ai) | `https://api.keln.ai/v1` | openai/gpt-oss-120b, nvidia/nemotron-3-ultra-550b-a55b, deepseek-ai/deepseek-v4-pro-0813 | `KELN_API_KEY` |
| [Kitani](https://kitani.ai) | `https://api.kitani.ai/v1` | meta-llama/llama-3.1-8b-instruct, deepseek/deepseek-v4-pro-0813, deepseek/deepseek-v4.1-flash-1017-thinking | `KITANI_API_KEY` |
| [Kosmik Compute](https://koscompute.com) | `https://api.koscompute.com/v1` | qwen/qwen3.8-27b | `KOSMIK_API_KEY` |
| [LithosAI](https://lithosai.com) | `https://api.lithosai.cloud/v1` | deepseek-ai/DeepSeek-V4.1-Flash-fast, deepseek-ai/DeepSeek-V4.1-Flash, deepseek-ai/DeepSeek-V4.1-Flash-ultra | `LITHOSAI_API_KEY` |
| [Logits](https://logits.com) | `https://api.logits.com/v1` | deepseek/deepseek-v4.1-flash, moonshotai/kimi-k3.1-pro | `LOGITS_API_KEY` |
| [Mallard AI](https://mallardai.co.uk) | `https://api.mallardai.co.uk/v1` | qwen/qwen3.6-35b-a3b | `MALLARD_API_KEY` |
| [Melious](https://melious.ai) | `https://api.melious.ai/v1` | glm-5.3, deepseek-v4.1-flash, deepseek-v4-flash-0731 | `MELIOUS_API_KEY` |
| [Modular](https://modular.com) | `https://api.modular.com/v1` | nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B, zai-org/glm-5.3, meta-models/Muse-Glimmer-30B | `MODULAR_API_KEY` |
| [Morpheus](https://mor.org) | `https://api.mor.org/api/v1` | Abliterated Large Flash, Abliterated Large V2, Aion 3.0 | `MORPHEUS_API_KEY` |
| [Neuralwatt](https://neuralwatt.com) | `https://api.neuralwatt.com/v1` | nw-large, qwen-3.8-27b, kimi-k3.1-pro-flex | `NEURALWATT_API_KEY` |
| [OpenReason](https://openreason.app) | `https://api.openreason.app/v1` | openai/gpt-oss-120b, deepseek-ai/deepseek-v4-flash-0731, moonshotai/kimi-k2.7-code | `OPENREASON_API_KEY` |
| [ParalonCloud](https://paraloncloud.com) | `https://paraloncloud.com/v1` | qwen3.8-27b | `PARALONCLOUD_API_KEY` |
| [Pareto Inference](https://paretoinference.com) | `https://api.paretoinference.com/v1` | deepseek/deepseek-v4.1-flash, z-ai/glm-5.3-flash | `PARETO_API_KEY` |
| [PrimaLabs](https://primalabs.ai) | `https://api.primalabs.ai/v1` | primalabs-ai/DeepSeek-V4.1-Flash-1017, primalabs-ai/Nemotron-3.5-Super-VL-NVFP4, primalabs-ai/Kimi-K3.1-Pro | `PRIMALABS_API_KEY` |
| [Prime Intellect Inference](https://primeintellect.ai) | `https://api.pinference.ai/api/v1` | meta-llama/llama-3.3-70b-instruct, openai/gpt-5.4-mini, openai/gpt-4.1-mini | `PRIME_API_KEY` |
| [Runcrate](https://runcrate.ai) | `https://api.runcrate.ai/v1` | meta-llama/Llama-3.3-70B-Instruct-Turbo, openai/gpt-oss-120b, deepseek-ai/DeepSeek-V4.1-Flash-1017 | `RUNCRATE_API_KEY` |
| [submodel](https://submodel.gitbook.io) | `https://llm.submodel.ai/v1` | openai/gpt-oss-120b, deepseek-ai/DeepSeek-R1-0528, deepseek-ai/DeepSeek-V3-0324 | `SUBMODEL_INSTAGEN_ACCESS_KEY` |
| [Tenstorrent](https://console.tenstorrent.com) | `https://console.tenstorrent.com/v1` | zai-org/GLM-5.3, zai-org/GLM-5.3-Flash, MiniMaxAI/MiniMax-M3.1-Flash | `TENSTORRENT_API_KEY` |
| [TokenWatt](https://tokenwatt.io) | `https://api.tokenwatt.io/v1` | qwen/qwen3.8-27b | `TOKENWATT_API_KEY` |
| [Verda](https://verda.com) | `https://inference.verda.com/v1` | deepseek-4-1-flash-1017, kimi-k3-1-pro | `VERDA_INFERENCE_API_KEY` |
| [Wally](https://runanywhere.ai) | `https://inference.runanywhere.ai/v1` | minimax-m3, glm-5.3-fast, deepseek-v4.1-flash | `WALLY_API_KEY` |
| [Watt Cloud](https://watt-cloud.com) | `https://api.watt-cloud.com/v1` | GLM-5.3, DeepSeek-V4.1-Flash-1017, GLM-5.1 | `WATT_API_KEY` |
| [ZeroGPU](https://zerogpu.ai) | `https://api.zerogpu.ai/v1` | gpt-4.1-mini, qwen3-30b-a3b-fp8, llama-3.1-8b-instruct-fast | `ZEROGPU_API_KEY` |

## Cloud and enterprise

Azure, Bedrock, Vertex, and regional clouds.

| Provider | API Base URL | Models | Env |
|----------|--------------|--------|-----|
| [AkashML](https://akash.network) | `https://api.akashml.com/v1` | Llama 3, Qwen, DeepSeek | `AKASHML_API_KEY` |
| [AtlasCloud](https://atlascloud.ai) | `https://api.atlascloud.ai/v1` | DeepSeek-V3, Seedance 2.0, Kling 3.0 | `ATLASCLOUD_API_KEY` |
| [Chutes](https://chutes.ai) | `https://llm.chutes.ai/v1` | Kimi, GLM, Qwen | `CHUTES_API_KEY` |
| [Cloudflare Workers AI](https://cloudflare.com) | `https://api.cloudflare.com/client/v4/accounts/{id}/ai/v1` | @cf/meta/llama-3.3-70b-instruct-fp8-fast, Gemma 4, Kimi K2.5 | `CLOUDFLARE_API_TOKEN` |
| [DigitalOcean](https://digitalocean.com) | `https://inference.do-ai.run/v1/` | Llama 3 8B Instruct | `DIGITALOCEAN_API_KEY` |
| [GMICloud](https://gmicloud.ai) | `https://api.gmi-serving.com/v1` | GLM-5.1-FP8, DeepSeek-V3.2 | `GMI_API_KEY` |
| [io.net](https://io.net) | `https://api.intelligence.io.solutions/api/v1` | GLM-4.5-Air, GPT-OSS 120B, Llama 3.3 | `IO_NET_API_KEY` |
| [NextBit](https://nextbit256.com) | `https://api.nextbit256.com/v1` | qwen:3.5-35b, qwen3:30b, qwen3:14b | `NEXTBIT_API_KEY` |
| [Novita](https://novita.ai) | `https://api.novita.ai/openai/v1` | Kimi K2.5, Llama, Qwen | `NOVITA_API_KEY` |
| [Parasail](https://parasail.io) | `https://api.saas.parasail.io/v1` | DeepSeek-R1, QwenCoder 32B | `PARASAIL_API_KEY` |
| [Phala](https://phala.network) | POST /v1/chat/completions | unsloth/Qwen2.5-72B-Instruct | `PHALA_API_KEY` |
| [Poolside](https://poolside.ai) | `https://divers.poolsi.de/openai/v1/` | Laguna XS.2, Laguna M.1 | `POOLSIDE_API_KEY` |
| [Venice](https://venice.ai) | `https://api.venice.ai/api/v1` | llama-3.3-70b, fluently-xl | `VENICE_API_KEY` |
| [Wafer](https://wafer.ai) | `https://pass.wafer.ai/v1` | Qwen3.5-397B-A17B, GLM-5.1 | `WAFER_API_KEY` |
| [Azure OpenAI](https://azure.microsoft.com) | `https://<resource>.openai.azure.com/openai/v1` | GPT-5, Claude, Llama | `AZURE_OPENAI_API_KEY` |
| [Google Vertex AI](https://cloud.google.com/vertex-ai) | `https://us-central1-aiplatform.googleapis.com/v1/projects` | Gemini, Claude, partner models | `GOOGLE_APPLICATION_CREDENTIALS` |
| [Amazon Bedrock](https://aws.amazon.com/bedrock) | `https://bedrock-runtime.<region>.amazonaws.com` | Claude, Llama, Titan | `AWS_ACCESS_KEY_ID` |
| [Baseten](https://baseten.co) | `https://model-{id}.api.baseten.co/v1` | Llama 3.3, DeepSeek-R1 | `BASETEN_API_KEY` |
| [Clarifai](https://clarifai.com) | Custom endpoints | Multimodal models | `CLARIFAI_API_KEY` |
| [Scaleway](https://console.scaleway.com) | `https://api.scaleway.ai/v1` | Llama 3.3 70B, DeepSeek-R1 | `SCALEWAY_API_KEY` |
| [OVHcloud AI](https://www.ovhcloud.com/en/public-cloud/ai-endpoints/) | `https://oai.endpoints.kepler.ai.cloud.ovh.net/v1` | Meta-Llama-3_1-70B-Instruct, Qwen2.5-72B-Instruct | `OVH_AI_API_KEY` |
| [GitHub Models](https://github.com/marketplace/models) | `https://models.inference.ai.azure.com` | gpt-4o, Meta-Llama-3.1-70B-Instruct | `GITHUB_TOKEN` |
| [Modal](https://modal.com) | `https://<app>.modal.run/v1` | google/gemini-2.0-flash | `MODAL_TOKEN_ID` |
| [Azure Cognitive Services](https://azure.microsoft.com/products/ai-services) | `https://<resource>.cognitiveservices.azure.com/openai/v1` | gpt-4o, gpt-4.1, o3-mini | `AZURE_COGNITIVE_SERVICES_API_KEY` |
| [GitLab Duo](https://about.gitlab.com/gitlab-duo/) | `https://gitlab.com/api/v4/ai` | duo-chat-haiku-4-5, duo-chat-sonnet-4-5, duo-chat-opus-4-5 | `GITLAB_TOKEN` |
| [GitHub Copilot](https://github.com/features/copilot) | `https://api.githubcopilot.com` | gpt-4o, claude-sonnet-4, o3-mini | `GITHUB_TOKEN` |
| [SAP AI Core](https://www.sap.com/products/artificial-intelligence/ai-core.html) | `https://api.ai.<region>.<landscape>.ml.hana.ondemand.com/v2` | gpt-4o, claude-sonnet-4, gemini-2.5-pro | `AICORE_SERVICE_KEY` |
| [STACKIT AI Model Serving](https://www.stackit.de/en/product/stackit-ai-model-serving) | `https://api.openai-compat.model-serving.eu01.onstackit.cloud/v1` | qwen3-vl-235b, llama-3.3-70b, mistral-nemo-instruct | `STACKIT_API_KEY` |
| [Snowflake Cortex](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-llm-rest-api) | `https://<account>.snowflakecomputing.com/api/v2/cortex/v1` | claude-sonnet-4-6, claude-haiku-4-5, gpt-5 | `SNOWFLAKE_CORTEX_TOKEN` |
| [IBM watsonx.ai Gateway](https://www.ibm.com/products/watsonx-ai) | `https://us-south.ml.cloud.ibm.com/ml/v1` | — | `WATSONX_API_KEY` |
| [OCI Generative AI](https://www.oracle.com/artificial-intelligence/generative-ai) | `https://inference.generativeai.us-chicago-1.oci.oraclecloud.com` | — | `OCI_API_KEY` |
| [Vertex AI Partners](https://cloud.google.com/vertex-ai) | `https://us-central1-aiplatform.googleapis.com/v1/projects` | DeepSeek-V4-Flash, DeepSeek-V4-Pro, Qwen3.6-35B-A3B | `VERTEX_PARTNER_API_KEY` |
| [Heroku AI](https://www.heroku.com) | `https://us.inference.heroku.com/v1` | — | `HEROKU_API_KEY` |
| [Databricks](https://www.databricks.com) | `https://adb-0000000000000000.0.azuredatabricks.net/serving-endpoints` | — | `DATABRICKS_API_KEY` |
| [DataRobot](https://docs.datarobot.com) | `https://app.datarobot.com/api/v2` | — | `DATAROBOT_API_KEY` |
| [Dasha Compute](https://www.getdasha.com/compute) | Open alpha | qwen3-8b, gemma3-12b, gemma3-27b | — |
| [Hetzner](https://docs.hetzner.com/general/company-and-policy/experiments/inference/) | `https://inference.hetzner.com/api/v1` | Qwen3.8-27B, Qwen/Qwen3.6-35B-A3B-FP8 | `HETZNER_API_KEY` |
| [evroc](https://docs.evroc.com/products/think/) | `https://models.think.evroc.com/v1` | google/gemma-4-26B-A4B-it, Qwen/Qwen3.8-27B, Qwen/Qwen3.6-35B-A3B | `EVROC_API_KEY` |
| [CloudFerro Sherlock](https://docs.sherlock.cloudferro.com/) | `https://api-sherlock.cloudferro.com/openai/v1` | meta-llama/Llama-3.3-70B-Instruct, MiniMaxAI/MiniMax-M2.5, openai/gpt-oss-120b | `CLOUDFERRO_SHERLOCK_API_KEY` |
| [SCNet Token Plan](https://www.scnet.cn/ac/openapi/doc/2.0/moduleapi/plans/token-plan.html) | `https://api.scnet.cn/api/llm/v1` | DeepSeek-V4-Flash-0731, Kimi-K2.6, MiniMax-M3 | `SCNET_API_KEY` |
| [IONOS AI Model Hub](https://docs.ionos.com/cloud/ai/ai-model-hub/how-tos/tool-integration) | `https://openai.inference.de-txl.ionos.com/v1` | meta-llama/Meta-Llama-3.1-8B-Instruct, openGPT-X/Teuken-7B-instruct-commercial | `IONOS_API_TOKEN` |
| [Infomaniak AI Services](https://www.infomaniak.com/en/hosting/ai-services/open-source-models) | `https://api.infomaniak.com/2/ai/{product_id}/openai/v1` | mini_lm_l12_v2, bge_multilingual_gemma2, swiss-ai/Apertus-v1.5-70B | `INFOMANIAK_API_KEY` |
| [Yandex Cloud AI Studio](https://yandex.cloud/en/docs/ai-studio/) | `https://ai.api.cloud.yandex.net/v1` | gpt://<folder_ID>/yandexgpt/latest, gpt://<folder_ID>/yandexgpt-lite/latest, gpt://<folder_ID>/qwen3-235b-a22b-fp8/latest | `YANDEX_API_KEY` |
| [Ant Digital MaaS](https://maas.antdigital.com) | `https://maas-api.antdigital.com/v1` | qwen3.6-plus | `ANTDIGITAL_MAAS_API_KEY` |
| [Augure](https://augureai.ca) | `https://api.augureai.ca/v1` | tofino-3, open-qwen-3.8-flash-next, ossington-5 | `AUGURE_API_KEY` |
| [Core42 Compass](https://www.core42.ai/compass) | `https://api.core42.ai/v1` | gpt-5.5, gpt-4.1, gpt-oss-120b-core42 | `CORE42_API_KEY` |
| [Deka LLM (Cloudeka)](https://www.cloudeka.id/products/deka-llm/) | `https://dekallm.cloudeka.ai/v1` | meta/llama-4-maverick-instruct | `DEKA_API_KEY` |
| [FPT AI Marketplace](https://marketplace.fptcloud.com) | `https://mkp-api.fptcloud.com/v1` | DeepSeek-V4-Flash, DeepSeek-V4.1-Flash, Qwen3.6-27B | `FPT_API_KEY` |
| [Huawei Cloud MAAS](https://support.huaweicloud.com) | `https://api.modelarts-maas.com/openai/v1` | openpangu-2.0-flash, glm-5.1, deepseek-v4-flash | `MAAS_API_KEY` |
| [Infini-AI GenStudio](https://cloud.infini-ai.com) | `https://cloud.infini-ai.com/maas/v1` | kimi-k2.6 | `INFINI_API_KEY` |
| [KT Token Factory](https://tokenfactory.kt.com) | `https://api.tokenfactory.kt.com/v1` | kt/midm-k-3.0-pro | `KT_TOKEN_FACTORY_API_KEY` |
| [KUAE Cloud Coding Plan](https://mthreads.com) | `https://coding-plan-endpoint.kuaecloud.net/v1` | GLM-4.7 | `KUAE_API_KEY` |
| [Langdock](https://langdock.com) | `https://api.langdock.com/openai/eu/v1` | gpt-5-mini | `LANGDOCK_API_KEY` |
| [Lanyun MaaS](https://maas.lanyun.net) | `https://maas-api.lanyun.net/v1` | automodel, kimi-k3.1-pro, kimi-k3 | `LANYUN_API_KEY` |
| [Moark](https://moark.com) | `https://moark.com/v1` | GLM-5.3, MiniMax-M2.7, DeepSeek-V4-Flash | `MOARK_API_KEY` |
| [Munito AI](https://munito.ai) | `https://api.munito.ai/inference/v1` | deepseek-ai/deepseek-v4-flash, deepseek-ai/deepseek-v4.1-flash-1017, zai-org/glm-5.3-flash | `MUNITO_API_KEY` |
| [PPIO](https://ppio.com) | `https://api.ppinfra.com/v3/openai` | tencent/hy4-flash, tencent/hy4, moonshotai/kimi-k3.1-pro-highspeed | `PPIO_API_KEY` |
| [SophNet](https://www.sophnet.com) | `https://www.sophnet.com/api/open-apis/v1` | DeepSeek-v3, DeepSeek-R1-0528 | `SOPHNET_API_KEY` |
| [stepping stone AG](https://stepping-stone.ch) | `https://llm.stoney-cloud.com/v1` | openai/gpt-oss-120b, deepseek-ai/DeepSeek-V4-Flash-0731, NVIDIA/NVIDIA-Nemotron-3-Super-120B-A12B | `STONEY_API_KEY` |
| [T-Systems AI Foundation Services](https://docs.llmhub.t-systems.net) | `https://llm-server.llmhub.t-systems.net/v2` | GLM-5.3, DeepSeek-V4.1-Flash, GLM-5.3-Flash | `T_SYSTEMS_LLMHUB_API_KEY` |
| [TrustedTokens](https://trustedtokens.eu) | `https://api.trustedtokens.eu/v1` | openai/gpt-oss-120b, nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B, deepseek-ai/DeepSeek-V4.1-Flash-1017 | `TRUSTEDTOKENS_API_KEY` |

## Gateways and routers

One key, many upstream providers.

| Provider | API Base URL | Models | Env |
|----------|--------------|--------|-----|
| [OpenRouter](https://openrouter.ai) | `https://openrouter.ai/api/v1` | auto | `OPENROUTER_API_KEY` |
| [Opper](https://opper.ai) | `https://api.opper.ai/v3/compat` | — | `OPPER_API_KEY` |
| [Axiom](https://axiomstudio.ai) | `https://cloud.axiomstudio.ai/rest/v1/llm-gateway/v1/` | — | `AXIOM_API_KEY` |
| [Switchpoint](https://switchpoint.ai) | `https://api.ppq.ai` | switchpoint/router | `SWITCHPOINT_API_KEY` |
| [Relace](https://relace.ai) | `https://api.relace.ai/v1` | Relace Apply 3, Relace Search | `RELACE_API_KEY` |
| [Moonshot AI](https://api.moonshot.ai/v1) | `https://api.moonshot.ai/v1` | kimi-k2.7-code, kimi-k2.6 | `MOONSHOT_API_KEY` |
| [OpenInference](https://openinference.ai) | Tracing / observability | LLM telemetry | — |
| [Weights & Biases](https://wandb.ai) | `https://api.inference.wandb.ai/v1` | Model benchmarking | `WANDB_API_KEY` |
| [Perceptron](https://perceptron.ai) | Custom gateway | Enterprise routes | — |
| [Portkey](https://portkey.ai) | `https://api.portkey.ai/v1` | — | `PORTKEY_API_KEY` |
| [LiteLLM](https://github.com/BerriAI/litellm) | `http://localhost:4000/v1` | — | `LITELLM_MASTER_KEY` |
| [Requesty](https://requesty.ai) | `https://router.requesty.ai/v1` | Multi-provider routing | `REQUESTY_API_KEY` |
| [Unify.ai](https://unify.ai) | `https://api.unify.ai/v0` | ML-routed models | `UNIFY_API_KEY` |
| [Helicone](https://helicone.ai) | `https://ai-gateway.helicone.ai/v1` | — | `HELICONE_API_KEY` |
| [Vercel AI Gateway](https://vercel.com/docs/ai-gateway) | `https://ai-gateway.vercel.sh/v1` | — | `VERCEL_AI_GATEWAY_KEY` |
| [Cloudflare AI Gateway](https://developers.cloudflare.com/ai-gateway/) | `https://gateway.ai.cloudflare.com/v1` | — | `CLOUDFLARE_API_TOKEN` |
| [Kong AI Gateway](https://konghq.com/products/kong-ai-gateway) | Self-hosted / enterprise | Enterprise routing | — |
| [Cortecs](https://cortecs.ai) | `https://api.cortecs.ai/v1` | kimi-k2-instruct, gpt-5-mini | `CORTECS_API_KEY` |
| [OpenCode Zen](https://opencode.ai/zen) | `https://opencode.ai/zen/v1` | gpt-5.5, claude-sonnet-4-6, qwen3-coder-480b | `OPENCODE_API_KEY` |
| [OpenCode Go](https://opencode.ai/docs/go/) | `https://opencode.ai/zen/go/v1` | kimi-k2.7, glm-5.1, deepseek-v4-pro | `OPENCODE_API_KEY` |
| [LLM Gateway](https://llmgateway.io) | `https://api.llmgateway.io/v1` | gpt-4o, claude-3-5-sonnet, gemini-2.5-pro | `LLM_GATEWAY_API_KEY` |
| [ZenMux](https://zenmux.ai) | `https://zenmux.ai/api/v1` | openai/gpt-5, anthropic/claude-sonnet-4, google/gemini-2.5-pro | `ZENMUX_API_KEY` |
| [Sakana AI (Fugu)](https://console.sakana.ai) | `https://api.sakana.ai/v1` | fugu, fugu-ultra, fugu-ultra-20260615 | `SAKANA_API_KEY` |
| [Prism API](https://go165.github.io/prism-api-promo/) | `https://sub2api.558686.xyz/v1` | gpt-5.5, gpt-5.4, claude-sonnet-4 | `PRISM_API_KEY` |
| [DiscountedTokens](https://discountedtokens.com) | `https://discountedtokens.com/v1` | GPT-5.5, GPT-5.4, GPT-5.6 | `DISCOUNTEDTOKENS_API_KEY` |
| [XiuRouter](https://router.xiu.ai/) | `https://router-api.xiu.ai/v1` | gpt-5.6-sol, gpt-5.5, claude-opus-5 | `XIUROUTER_API_KEY` |
| [SAGG](https://api.privatedeskai.com) | `https://api.privatedeskai.com/v1` | deepseek-ai/DeepSeek-V4-Flash-0731 | `SAGG_API_KEY` |
| [AIWave](https://aiwave.live/) | `https://aiwave.live/v1` | deepseek-v4-pro, deepseek-v4-flash, deepseek-v3.2 | `AIWAVE_API_KEY` |
| [CLIProxyAPI](https://github.com/router-for-me/CLIProxyAPI) | `http://localhost:8317/v1` | — | `CLIPROXYAPI_KEY` |
| [9router](https://www.npmjs.com/package/9router) | `http://localhost:20130/v1` | — | — |
| [1min.AI](https://1min.ai) | `https://api.1min.ai/api/chat-with-ai` | gpt-4o-mini | `ONEMINAI_API_KEY` |
| [Cheaper Inference](https://cheaperinference.com) | `https://api.cheaperinference.com/v1` | aion-labs.aion-2-0, claude-fable-5, claude-haiku-4.5 | `CHEAPERINFERENCE_API_KEY` |
| [Freebuff](https://freebuff.com) | `https://www.codebuff.com/api/v1` | deepseek/deepseek-v4-flash, deepseek/deepseek-v4-pro, openai/gpt-5.6-luna | `FREEBUFF_API_KEY` |
| [Charm Hyper](https://hyper.charm.land) | `https://hyper.charm.land/v1` | hyper/auto | `CHARM_HYPER_API_KEY` |
| [AgentRouter](https://agentrouter.org) | `https://agentrouter.org/v1` | claude-opus-4-8, claude-opus-5, gpt-5.6-sol | `AGENTROUTER_API_KEY` |
| [UnoRouter](https://unorouter.ai) | `https://api.unorouter.com/v1` | — | `UNOROUTER_API_KEY` |
| [Command Code](https://commandcode.ai) | `https://api.commandcode.ai` | claude-opus-4-7, claude-opus-4-6, claude-sonnet-4-6 | `COMMAND_CODE_API_KEY` |
| [Zylo API](https://zyloai.net) | `https://api.zyloai.net/v1` | — | `ZYLO_API_KEY` |
| [FastRouter](https://fastrouter.ai) | `https://api.fastrouter.ai/api/v1` | — | `FASTROUTER_API_KEY` |
| [LLM.Kiwi](https://llm.kiwi) | `https://api.llm.kiwi/v1` | auto, hrLLM | `LLM_KIWI_API_KEY` |
| [LiteRouter](https://literouter.com) | `https://api.literouter.com/v1` | — | `LITEROUTER_API_KEY` |
| [GreenPT](https://greenpt.com) | `https://api.greenpt.ai/v1` | — | `GREENPT_API_KEY` |
| [EURouter](https://eurouter.ai) | `https://api.eurouter.ai/v1` | — | `EUROUTER_API_KEY` |
| [MNN AI](https://mnnai.ru) | `https://api.mnnai.ru/v1` | — | `MNN_AI_API_KEY` |
| [MegaNova AI](https://meganova.ai) | `https://api.meganova.ai/v1` | — | `MEGANOVA_AI_API_KEY` |
| [Mixlayer](https://www.mixlayer.com) | `https://models.mixlayer.ai/v1` | qwen/qwen3.5-4b-free | `MIXLAYER_API_KEY` |
| [Speka AI](https://speka.me) | `https://speka.me/v1` | — | `SPEKA_API_KEY` |
| [TokenReply](https://www.tokenreply.com) | `https://api.tokenreply.com/v1` | — | `TOKENREPLY_API_KEY` |
| [Yolo-Auto](https://yolo-auto.com) | `https://yolo-auto.com/v1` | qwen3.6-35b-a3b | `YOLO_AUTO_API_KEY` |
| [DXNT / DX Token](https://www.dxnt.com) | `https://www.dxnt.com/v1` | — | `DXNT_API_KEY` |
| [CloudCode.ONE](https://cloudcode.one) | `https://api.cloudcode.one/v1` | glm-4.7-flash, glm-4.6v-flash | `CLOUDCODE_ONE_API_KEY` |
| [OfoxAI](https://ofox.ai) | `https://api.ofox.ai/v1` | — | `OFOXAI_API_KEY` |
| [ZeroLimitAI](https://www.zerolimitai.com) | `https://www.zerolimitai.com/api/v1` | — | `ZEROLIMITAI_API_KEY` |
| [Helyx AI](https://helyxai.space) | `https://helyxai.space/v1` | — | `HELYXAI_API_KEY` |
| [Auriko](https://www.auriko.ai) | `https://api.auriko.ai/v1` | — | `AURIKO_API_KEY` |
| [Poixe AI](https://poixe.com) | `https://api.poixe.com/v1` | — | `POIXE_AI_API_KEY` |
| [Chat Oripe](https://api.oriper.com) | `https://api.oriper.com/v1` | — | `CHAT_ORIPE_API_KEY` |
| [FreeInference](https://freeinference.org) | `https://freeinference.org/v1` | — | `FREEINFERENCE_API_KEY` |
| [Free.ai](https://free.ai) | `https://api.free.ai/v1/chat` | — | `FREE_AI_API_KEY` |
| [DGrid](https://dgrid.ai) | `https://api.dgrid.ai/v1` | dgridai/free | `DGRID_API_KEY` |
| [Qiniu](https://www.qiniu.com) | `https://api.qnaigc.com/v1` | — | `QINIU_API_KEY` |
| [OrcaRouter](https://www.orcarouter.ai) | `https://api.orcarouter.ai/v1` | orcarouter/auto, openai/gpt-5.5, google/gemini-3.6-flash | `ORCAROUTER_API_KEY` |
| [Api.airforce](https://api.airforce) | `https://api.airforce/v1` | x-ai/grok-3, x-ai/grok-2-1212, anthropic/claude-3.7-sonnet | `AIRFORCE_API_KEY` |
| [CrofAI](https://crof.ai) | `https://crof.ai/v1` | deepseek-v4-pro, deepseek-v4-flash, deepseek-v4-flash-0731 | `CROF_API_KEY` |
| [BazaarLink](https://bazaarlink.ai) | `https://bazaarlink.ai/api/v1` | auto:free, claude-opus-4.7, claude-sonnet-4.6 | `BAZAARLINK_API_KEY` |
| [Synthetic](https://synthetic.new) | `https://api.synthetic.new/openai/v1` | hf:openai/gpt-oss-120b, hf:zai-org/GLM-5.2, hf:moonshotai/Kimi-K2.7-Code | `SYNTHETIC_API_KEY` |
| [Kilo Gateway](https://kilo.ai) | `https://api.kilo.ai/api/gateway` | kilo-auto/frontier, kilo-auto/balanced, kilo-auto/free | `KILO_GATEWAY_API_KEY` |
| [Dahl](https://inference.dahl.global) | `https://inference.dahl.global/v1` | MiniMaxAI/MiniMax-M2.7, moonshotai/Kimi-K2.6 | `DAHL_API_KEY` |
| [FreeTheAi](https://freetheai.xyz) | `https://api.freetheai.xyz/v1` | gpt-4o-mini, llama-3.3-70b-instruct, deepseek-chat | `FREETHEAI_API_KEY` |
| [g4f.space — Groq](https://g4f.space) | `https://g4f.space/api/groq/v1` | llama-3.3-70b-versatile, llama-3.1-8b-instant | `G4F_GROQ_API_KEY` |
| [g4f.space — Gemini](https://g4f.space) | `https://g4f.space/api/gemini/v1` | models/gemini-2.5-flash, models/gemini-2.5-pro | `G4F_GEMINI_API_KEY` |
| [g4f.space — Pollinations](https://g4f.space) | `https://g4f.space/api/pollinations/v1` | openai, openai-fast | `G4F_POLLINATIONS_API_KEY` |
| [g4f.space — Ollama](https://g4f.space) | `https://g4f.space/api/ollama/v1` | gemma3:4b | `G4F_OLLAMA_API_KEY` |
| [g4f.space — NVIDIA](https://g4f.space) | `https://g4f.space/api/nvidia/v1` | nvidia/nemotron-3-nano-30b-a3b, z-ai/glm-5.2, minimaxai/minimax-m2.7 | `G4F_NVIDIA_API_KEY` |
| [LLM7.io](https://llm7.io) | `https://api.llm7.io/v1` | gpt-4o-mini-2024-07-18, gpt-4.1-nano-2025-04-14, deepseek-r1-0528 | `LLM7_API_KEY` |
| [LlamaGate](https://llamagate.ai) | `https://llamagate.ai/v1` | — | `LLAMAGATE_API_KEY` |
| [Gitlawb Opengateway (MiMo)](https://opengateway.gitlawb.com) | `https://opengateway.gitlawb.com/v1/xiaomi-mimo` | mimo-v2.5-pro, mimo-v2.5, mimo-v2-pro | `GITLAWB_API_KEY` |
| [Gitlawb Opengateway (GMI Cloud)](https://opengateway.gitlawb.com) | `https://opengateway.gitlawb.com/v1/gmi-cloud` | XiaomiMiMo/MiMo-V2.5-Pro, XiaomiMiMo/MiMo-V2.5, openai/gpt-5.5 | `GITLAWB_GMI_API_KEY` |
| [NanoGPT](https://nano-gpt.com) | `https://nano-gpt.com/api/v1` | — | `NANOGPT_API_KEY` |
| [LaoZhang AI](https://api.laozhang.ai) | `https://api.laozhang.ai/v1` | — | `LAOZHANG_API_KEY` |
| [b.ai](https://b.ai) | `https://api.b.ai/v1` | — | `BAI_API_KEY` |
| [FenayAI](https://fenayai.com) | `https://api.fenayai.com/v1` | — | `FENAYAI_API_KEY` |
| [Empower](https://docs.empower.dev) | `https://api.empower.dev/v1` | — | `EMPOWER_API_KEY` |
| [Factory](https://factory.ai) | `https://api.factory.ai/v1` | auto | `FACTORY_API_KEY` |
| [BluesMinds](https://www.bluesminds.com) | `https://api.bluesminds.com/v1` | gpt-4o, gpt-4o-mini, gpt-4.1 | `BLUESMINDS_API_KEY` |
| [FreeModel.dev](https://freemodel.dev) | `https://api.freemodel.dev/v1` | gpt-5.5, gpt-5.4, gpt-5.4-mini | `FREEMODEL_DEV_API_KEY` |
| [FreeAIAPIKey](https://freeaiapikey.com) | `https://api.freeaiapikey.com/v1` | openai/gpt-4o, openai/gpt-5.4, openai/gpt-5.5 | `FREEAI_API_KEY` |
| [OpenAdapter](https://openadapter.dev) | `https://api.openadapter.in/v1` | glm-4.7 | `OPENADAPTER_API_KEY` |
| [DIT.ai](https://dit.ai) | `https://api.dit.ai/v1` | gpt-5.4, claude-sonnet-4-6 | `DIT_API_KEY` |
| [TokenRouter](https://tokenrouter.com) | `https://api.tokenrouter.com/v1` | minimax-3, deepseek-v4-pro, deepseek-v4-flash | `TOKENROUTER_API_KEY` |
| [Token Kiosk](https://agent-router.gaib.ai) | `https://agent-router.gaib.ai/v1` | claude-3-5-sonnet, deepseek-v3, deepseek-r1 | `TOKEN_KIOSK_API_KEY` |
| [SumoPod](https://ai.sumopod.com) | `https://ai.sumopod.com/v1` | — | `SUMOPOD_API_KEY` |
| [X5Lab](https://x5lab.dev) | `https://api.x5lab.dev/v1` | — | `X5LAB_API_KEY` |
| [Chenzk API](https://chenzk.top) | `https://chenzk.top/v1` | — | `CHENZK_API_KEY` |
| [Kenari](https://kenari.id) | `https://kenari.id/v1` | — | `KENARI_API_KEY` |
| [NavyAI](https://api.navy) | `https://api.navy/v1` | llama-3.3-70b-instruct, gemma-4-31b-it, deepseek-v4-flash | `NAVY_API_KEY` |
| [AINative Studio](https://ainative.studio) | `https://api.ainative.studio/api/v1` | qwen3-235b-cerebras, qwen3-32b, qwen3-14b | `AINATIVE_API_KEY` |
| [Routeway](https://routeway.ai) | `https://api.routeway.ai/v1` | llama-3.3-70b-instruct:free, nemotron-3-nano-30b-a3b:free, nemotron-nano-9b-v2:free | `ROUTEWAY_API_KEY` |
| [NaraRouter](https://bynara.id) | `https://router.bynara.id/v1` | agnes-2.0-flash, agnes-2.5-flash, laguna-s-2.1 | `NARA_API_KEY` |
| [Regolo AI](https://regolo.ai) | `https://api.regolo.ai` | regolo-chat, regolo-fast | `REGOLO_API_KEY` |
| [Void AI](https://voidai.app) | `https://api.voidai.app/v1` | — | `VOID_AI_API_KEY` |
| [HelixMind](https://helixmind.online) | `https://helixmind.online/v1` | — | `HELIXMIND_API_KEY` |
| [Logfare](https://logfare.ai) | `https://logfare.ai/v1` | — | `LOGFARE_API_KEY` |
| [TabiToken](https://tabitoken.com) | `https://tabitoken.com/v1` | claude-opus-5, claude-opus-5-thinking, claude-opus-4-8 | `TABITOKEN_API_KEY` |
| [SeekAi](https://seekai.cc) | `https://seekai.cc/v1` | — | `SEEKAI_API_KEY` |
| [Cursor API](https://cursor.com/dashboard/api) | `https://api.cursor.com/v1` | — | `CURSOR_API_KEY` |
| [OmniRoute](https://github.com/diegosouzapw/OmniRoute) | `http://localhost:3000/v1` | kimi-k2.7-code, claude-sonnet-4, gpt-5.5 | `OMNIROUTE_API_KEY` |
| [Bifrost](https://github.com/maximhq/bifrost) | `http://localhost:8080/v1` | — | — |
| [Abacus](https://abacus.ai) | `https://routellm.abacus.ai/v1` | route-llm-code, route-llm-code-low, route-llm | `ABACUS_API_KEY` |
| [Merge Gateway](https://docs.merge.dev/merge-gateway) | `https://api-gateway.merge.dev/v1` | openai/gpt-5.2, anthropic/claude-sonnet-5, google/gemini-3.6-flash | `MERGE_GATEWAY_API_KEY` |
| [NEAR AI Cloud](https://docs.near.ai/) | `https://cloud-api.near.ai/v1` | anthropic/claude-fable-5, anthropic/claude-fable-5-1, anthropic/claude-haiku-4-5 | `NEARAI_API_KEY` |
| [SCX.ai](https://platform.scx.ai) | `https://api.scx.ai/v1` | GLM-5.2, Qwen3.8-Max, MiniMax-M2.7 | `SCX_API_KEY` |
| [iFlow](https://platform.iflow.cn) | `https://apis.iflow.cn/v1` | qwen3-vl-plus, glm-4.6, qwen3-32b | `IFLOW_API_KEY` |
| [LLMTR](https://llmtr.com) | `https://llmtr.com/v1` | llmtr/gemma-4, llmtr/qwen3-6-35b, llmtr/trendyol-asure-12b | `LLMTR_API_KEY` |
| [ai&](https://docs.aiand.com/) | `https://api.aiand.com/v1` | zai-org/glm-5.3, qwen/qwen3.8-27b, moonshotai/kimi-k3 | `AIAND_API_KEY` |
| [Inco](https://platform.inco.ai) | `https://api.inco.ai/v1` | kimi-k3:fast, glm-5.3:fast, glm-5.3-flash:fast | `INCO_API_KEY` |
| [Pendra](https://pendra.ai) | `https://api.pendra.ai/api/v1` | llama3.3:70b, qwen3-coder:30b, gpt-oss:120b | `PENDRA_API_KEY` |
| [TensorX](https://docs.tensorx.ai/) | `https://api.tensorx.ai/v1` | deepseek/deepseek-v4-flash-0731, deepseek/deepseek-v4.1-flash, deepseek/deepseek-v4-pro-0813 | `TENSORX_API_KEY` |
| [Braintrust AI Gateway](https://www.braintrust.dev/docs/deploy/gateway) | `https://gateway.braintrust.dev/v1` | claude-haiku-4-5, claude-sonnet-4-5 | `BRAINTRUST_API_KEY` |
| [Martian Gateway](https://withmartian.com) | `https://api.withmartian.com/v1` | aion-labs/aion-2.0, aion-labs/aion-3.0, aion-labs/aion-3.0-mini | `MARTIAN_API_KEY` |
| [TrueFoundry AI Gateway](https://www.truefoundry.com/docs/ai-gateway/making-llm-requests-via-gateway) | `https://gateway.truefoundry.ai` | openai-main/gpt-4o-mini, anthropic-main/claude-4-sonnet | `TRUEFOUNDRY_API_KEY` |
| [Orq.ai AI Gateway](https://docs.orq.ai/reference/models/list-router-models) | `https://api.orq.ai/v3/router` | openai/gpt-4o | `ORQ_API_KEY` |
| [Neon AI Gateway](https://neon.com) | ${NEON_AI_GATEWAY_BASE_URL}/v1 | gpt-5-4-mini, claude-haiku-4-5, gpt-5-6-luna | `NEON_AI_GATEWAY_TOKEN` |
| [CrossModel](https://www.crossmodel.ai/docs) | `https://api.crossmodel.ai/v1` | anthropic/claude-haiku-4-5, anthropic/claude-opus-5-5, anthropic/claude-fable-5-1 | `CROSSMODEL_API_KEY` |
| [routing.run](https://docs.routing.run/api-reference/models) | `https://api.routing.run/v1` | gpt-5.6-sol, gpt-5.6-terra, gpt-5.6-luna | `ROUTING_RUN_API_KEY` |
| [Apache APISIX](https://apisix.apache.org) | Self-hosted / enterprise | — | — |
| [Envoy Agent Router](https://theagentrouter.ai) | Self-hosted / enterprise | — | — |
| [XHuoAPI](https://xhuoapi.ai) | `https://api.xhuoapi.ai/v1` | deepseek-v4-pro, qwen3.8-max, glm-5.3 | `XHUOAPI_API_KEY` |
| [LinkAGI](https://api.linktoagi.com) | `https://api.linktoagi.com/v1` | gpt-6.1-sol, claude-sonnet-4-6, gemini-3.1-pro | `LINKAGI_API_KEY` |
| [BetterToken](https://bettertoken.ai) | `https://bettertoken.ai/v1` | claude-sonnet-4, gpt-5, deepseek-chat | `BETTERTOKEN_API_KEY` |
| [CloudGPU](https://cloudgpu.app/api?utm_source=all-llm-provider-list&utm_medium=directory&utm_campaign=202611_api_dir) | `https://cloudgpu.app/v1` | deepseek-v4.1-flash, deepseek-v4-flash, deepseek-v4-pro | `CGW_API_KEY` |
| [AAPI](https://aapi.ai) | `https://aapi.ai/v1` | claude-opus-4-8, claude-haiku-5-5, deepseek-v4-pro | `AAPI_API_KEY` |
| [Twinkle Model](https://big-model.smart-agi.com) | `https://big-model.smart-agi.com/v1` | — | `TWINKLE_MODEL_API_KEY` |
| [SmarToken](https://thesmartoken.com/docs) | `https://thesmartoken.com/v1` | deepseek-v4.1-flash | `SMTOKEN_API_KEY` |
| [AI Code With](https://aicodewith.ai/en) | `https://api.aicodewith.ai/v1` | claude-sonnet-5-5, claude-haiku-5-5, claude-opus-4-8 | `AICODEWITH_API_KEY` |
| [Kantro](https://kantro.dev) | `https://kantro.dev/v1` | claude-opus-5-5, claude-sonnet-5-5, claude-haiku-5-5 | `KANTRO_API_KEY` |
| [Plugsky](https://plugsky.com) | `https://api.plugsky.com/v1` | plugsky-pro, plugsky-max, plugsky-coder | `PLUGSKY_API_KEY` |
| [OpenUncensored](https://openuncensored.com) | `https://api.openuncensored.com/v1` | deepseek-v4.1-flash-1017-uncensored, glm-5.3-flash-uncensored, kimi-k3.1-pro-uncensored | `OPENUNCENSORED_API_KEY` |
| [OpenCheap](https://opencheap.si) | `https://api.opencheap.si/v1` | gpt-5-mini, deepseek-v4.1-flash-1017, claude-haiku-4.5 | `OPENCHEAP_API_KEY` |
| [above.dev](https://above.dev) | `https://api.above.dev/v1` | qwen3.8-max, deepseek-v4-flash, deepseek-v4.1-flash | `ABOVE_API_KEY` |
| [Adzuki AI](https://adzukiai.com) | `https://adzukiai.com/v1` | qwen3.8-max, mimo-v2.5-pro, doubao-seed-2.1-pro | `ADZUKI_API_KEY` |
| [AI-ROUTER](https://ai-router.dev) | `https://api.ai-router.dev/v1` | gpt-5.5, gpt-5.6-sol, gpt-5.6-luna | `AI_ROUTER_API_KEY` |
| [AIGROW](https://aigrow.gg) | `https://aigrow.gg/v1` | claude-sonnet-5.5, claude-opus-5.5, grok-4.7 | `AIGROW_API_KEY` |
| [ainetcafe](https://ainetcafe.com) | `https://microquickjs.com/v1` | Kimi-K3 | `AINETCAFE_API_KEY` |
| [AI Stupid Level](https://aistupidlevel.info) | `https://aistupidlevel.info/v1` | auto-fastest-quality, auto-coding, auto-value-coding | `AISTUPIDLEVEL_API_KEY` |
| [Aixy](https://aixy-gateway.com) | `https://api.aixy-gateway.com/v1` | openai/gpt-6-luna, openai/gpt-6-astra, openai/gpt-6.1-sol | `AIXY_API_KEY` |
| [AnonRouter](https://anonrouter.ai) | `https://api.anonrouter.ai/v1` | deepseek/deepseek-v3, google/gemma-3-27b-it, google/gemma-3-12b-it | `ANONROUTER_API_KEY` |
| [APIKO](https://apiko.app) | `https://api.apiko.app/v1` | claude-opus-5-5, deepseek-v4-pro, claude-sonnet-5-5 | `APIKO_API_KEY` |
| [Bothub](https://bothub.ru) | `https://openai.bothub.ru/v1` | deepseek-v4-pro-0813, glm-5.3, gemma-4-31b-it:free | `BOTHUB_API_KEY` |
| [Boundless](https://inference.boundless.network) | `https://api.inference.boundless.network/v1` | claude-opus-5, gpt-6-luna, deepseek-v4-pro-0813 | `BOUNDLESS_API_KEY` |
| [Bumo Router](https://bumo.ai) | `https://router.bumo.ai/v1` | gpt-6-luna, gpt-5.5, claude-sonnet-4-6 | `BUMO_API_KEY` |
| [cheapaimodel](https://cheapaimodel.ai) | `https://api.cheapaimodel.ai/v1` | glm-5.3, deepseek-v4-1-flash, grok-4.7 | `CHEAPAIMODEL_API_KEY` |
| [CheapestToken](https://cheapest-token.com) | `https://api.cheapest-token.com/v1` | gpt-6-luna, qwen3.8-max, gpt-5.5 | `CHEAPEST_TOKEN_API_KEY` |
| [Concentrate](https://concentrate.ai) | `https://api.concentrate.ai/v1` | gpt-oss-safeguard-20b, grok-4.5, qwen3.7-plus | `CONCENTRATE_API_KEY` |
| [DaoXE](https://daoxe.com) | `https://daoxe.com/v1` | grok-4.5, gpt-5.5, claude-sonnet-4-6 | `DAOXE_API_KEY` |
| [DotHoosh](https://gateway.dothoosh.com) | `https://gateway.dothoosh.com/v1` | gpt-6-luna, gemini-3.5-flash-lite, gemini-3.8-flash | `DOTHOOSH_API_KEY` |
| [engy](https://engy.ai) | `https://api.engy.ai/v1` | qwen3.8-27b, glm-5.3, kimi-k3.1-pro | `ENGY_API_KEY` |
| [Ezkielyna](https://ezkielyna.store) | `https://api.ezkielyna.store/v1` | glm-5.3, deepseek-v4.1-flash, step-5-preview | `EZKIELYNA_API_KEY` |
| [Gisoo](https://gisoo.pro) | `https://gisoo.pro/api/v1` | gemini-3.5-flash-lite, gpt-4.1, gemini-3.8-flash | `GISOO_API_KEY` |
| [Glama Gateway](https://glama.ai) | `https://glama.ai/api/gateway/openai/v1` | stepfun/step-5, inclusionai/lingsante-3.1-air-vl, inclusionai/ling-3.2-air | `GLAMA_API_KEY` |
| [Hostinger Router](https://hostinger.com) | `https://router.hostinger.com/v1` | claude-opus-5, claude-haiku-4.5, deepseek-v4.1-flash | `HOSTINGER_ROUTER_API_KEY` |
| [Hubris](https://hubris.pro) | `https://api.hubris.pw/v1` | anthropic/claude-opus-5, anthropic/claude-sonnet-5.5, anthropic/claude-opus-4.7 | `HUBRIS_API_KEY` |
| [Impossibl](https://impossibl.com) | `https://api.impossibl.com/v1` | openai/gpt-5-codex, openai/gpt-5.4-mini, openai/gpt-4.1-mini | `IMPOSSIBL_API_KEY` |
| [Infer by Flow7](https://infer.flow7.org) | `https://infer.flow7.org/v1` | infer/claude-fable-5-1:low-cost, infer/gpt-6.1-sol:low-cost, infer/gpt-5.6-sol:official | `INFER_API_KEY` |
| [Inference Cooperative](https://inference.coop) | `https://gateway.inference.coop/v1` | tinfoil/glm-5.3, tinfoil/deepseek-v4-1-flash, tinfoil/gpt-oss-120b | `INFERENCE_COOP_API_KEY` |
| [Inferris](https://inferris.ai) | `https://api.inferris.ai/v1` | glm-5.3, kimi-k3.1-pro, kimi-k3 | `INFERRIS_API_KEY` |
| [Infersia](https://infersia.com) | `https://api.infersia.com/v1` | reflection/beam-1.0-501b-a23b, tencent/hy4-preview, deepseek/deepseek-v4.1-flash-1017 | `INFERSIA_API_KEY` |
| [JZSTOKEN](https://jzstoken.com) | `https://jzstoken.com/api/v1` | claude-opus-5, claude-sonnet-5.5, qwen3.8-max | `JZSTOKEN_API_KEY` |
| [Klavo AI](https://ai.klavo.ru) | `https://api.klavo.ru/v1` | openai/gpt-oss-120b, deepseek/deepseek-v4.1-flash, deepseek/deepseek-v4-flash-0731 | `KLAVO_API_KEY` |
| [KoRouter](https://korouter.ai) | `https://korouter.ai/v1` | claude-opus-5, claude-opus-4-6, glm-5.3 | `KOROUTER_API_KEY` |
| [Kunavo](https://kunavo.com) | `https://api.kunavo.com/v1` | claude-opus-5, gpt-5-5, gpt-6-luna | `KUNAVO_API_KEY` |
| [LowRouter](https://lowrouter.ai) | `https://api.lowrouter.ai/v1` | auto/openai/gpt-oss-safeguard-20b, auto/openai/gpt-5.4-mini, auto/openai/gpt-4.1-mini | `LOWROUTER_API_KEY` |
| [Model Oracle AI](https://modeloracle.com) | `https://api.modeloracle.com/api/v1` | gpt-5.4-mini, gpt-4.1-mini, gpt-5.5 | `MODEL_ORACLE_API_KEY` |
| [Modelis](https://modelishub.com) | `https://modelishub.com/v1` | gemini-2.5-pro, claude-sonnet-4-6, deepseek-v4-flash | `MODELIS_API_KEY` |
| [Moneo](https://moneo.one) | `https://api.moneo.one/v1` | z-ai-glm-5-3-flash, qwen3-235b:web, kimi-k2.7-code:web | `MONEO_API_KEY` |
| [NaN](https://nan.builders) | `https://api.nan.builders/v1` | gemma4, qwen3.8-max, deepseek-v4-flash | `NAN_API_KEY` |
| [Not Diamond](https://www.notdiamond.ai) | `https://api.notdiamond.ai` | openai/gpt-5.2, openai/gpt-5.2-2025-12-11, openai/gpt-5.2-pro | `NOTDIAMOND_API_KEY` |
| [Obscurify.ai](https://obscurify.ai) | `https://obscurify.ai/v1` | meta-llama/llama-3.3-70b-instruct, openai/gpt-6-luna, openai/gpt-5.5 | `OBSCURIFY_API_KEY` |
| [Outer Labs](https://outerlabs.ai) | `https://api.outerlabs.ai/v1` | claude-opus-5, gpt-6-luna, claude-sonnet-4-6 | `OUTERLABS_API_KEY` |
| [Phase Router](https://router.phase.xyz) | `https://router.phase.xyz/v1` | qwen3-coder-480b, gpt-oss-120b | `PHASE_API_KEY` |
| [ProxyStacks Relay](https://proxystacks.com) | `https://proxystacks.com/v1` | glm-5.3, kimi-k3.1-pro, deepseek-v4.1-flash | `RELAY_API_KEY` |
| [QiHang](https://www.qhaigc.net) | `https://api.qhaigc.net/v1` | gpt-5-mini, gemini-3-pro-preview, gemini-3-flash-preview | `QIHANG_API_KEY` |
| [Respan (Keywords AI)](https://www.respan.ai) | `https://gateway.respan.ai/v1` | gpt-5.5 | `RESPAN_API_KEY` |
| [RuAPI](https://ruapi.ai) | `https://www.ruapi.ai/v1` | gpt-5.4-mini, gpt-6-luna, gpt-5.5 | `RUAPI_API_KEY` |
| [SandBase](https://sandbase.ai) | `https://api.sandbase.ai/v1` | openai/gpt-5.6-sol, openai/gpt-5.6-luna, openai/gpt-5.6-terra | `SANDBASE_API_KEY` |
| [SOKKAN Router](https://router.sokkan.ch) | `https://router.sokkan.ch/v1` | openai/gpt-oss-120b, qwen/qwen3.8-27b, qwen/qwen3.5-397b-a17b | `SOKKAN_API_KEY` |
| [SparrowCodes](https://sparrowcodes.com) | `https://api.sparrowcodes.com/v1` | sparrow/auto, openai/gpt-6-luna, openai/gpt-6-astra | `SPARROWCODES_API_KEY` |
| [Standard Compute](https://standardcompute.com) | `https://api.stdcmpt.com/v1` | standardcompute, openai/gpt-6-luna, openai/gpt-6-astra | `STANDARDCOMPUTE_API_KEY` |
| [SteadyRouter](https://steadyrouter.com) | `https://api.steadyrouter.com/v1` | gpt-5.4-mini, qwen3.8-max, deepseek-v4-flash | `STEADYROUTER_API_KEY` |
| [Synthorai](https://synthorai.io) | `https://synthorai.io/v1` | claude-opus-5, gpt-6-luna, glm-5.3 | `SYNTHORAI_API_KEY` |
| [TeamoRouter](https://teamorouter.com) | `https://api.teamorouter.com/v1` | qwen3.8-max, deepseek-v4-flash, glm-5.3 | `TEAMOROUTER_API_KEY` |
| [Teapot Router](https://teapotrouter.com) | `https://api.teapotrouter.com/v1` | claude-opus-5, gpt-6-astra, claude-haiku-4-5 | `TEAPOT_ROUTER_API_KEY` |
| [TheRouter](https://therouter.ai) | `https://api.therouter.ai/v1` | openai/gpt-4o-mini | `THEROUTER_API_KEY` |
| [ToAPIs](https://toapis.com) | `https://toapis.com/v1` | gpt-5.6-sol, gpt-5.6-luna, gpt-5.6-terra | `TOAPIS_API_KEY` |
| [TokenGo](https://tokengo.com) | `https://api.tokengo.com/v1` | deepseek/deepseek-v4-flash, deepseek/deepseek-v3.1, deepseek/deepseek-v4-pro | `TOKENGO_API_KEY` |
| [Tokenify](https://tokenify.dev) | `https://api.tokenify.dev/v1` | deepseek/deepseek-v4-flash, deepseek/deepseek-v4.1-flash, deepseek/deepseek-v4-pro | `TOKENIFY_API_KEY` |
| [TokenLab](https://tokenlab.sh) | `https://api.tokenlab.sh/v1` | grok-4.20-non-reasoning | `TOKENLAB_API_KEY` |
| [TrustedRouter](https://trustedrouter.com) | `https://api.trustedrouter.com/v1` | trustedrouter/auto, trustedrouter/synth, trustedrouter/zdr | `TRUSTEDROUTER_API_KEY` |
| [Umans AI](https://umans.ai) | `https://api.code.umans.ai/v1` | umans-coder, umans-kimi-k3, umans-deepseek-v4.1-flash-1017 | `UMANS_AI_API_KEY` |
| [UplinkSwitch](https://uplinkswitch.ai) | `https://api.uplinkswitch.com/v1` | gpt-6-luna, gpt-5.5, gemini-3.5-flash-lite | `UPLINKSWITCH_API_KEY` |
| [Vancine](https://vancine.com) | `https://vancine.com/v1` | qwen3.8-max, glm-5.3, deepseek-v4.1-flash | `VANCINE_API_KEY` |
| [Vivgrid](https://vivgrid.com) | `https://api.vivgrid.com/v1` | hy4-flash, claude-opus-5, gpt-6-luna | `VIVGRID_API_KEY` |
| [Wallaby](https://wallabytoken.com) | `https://api.wallabytoken.com/v1` | moonshotai/kimi-k3.1-pro, moonshotai/kimi-k3.1-pro-highspeed, moonshotai/kimi-k3 | `WALLABY_API_KEY` |
| [xxapi](https://xxapi.ai) | `https://xxapi.ai/v1` | claude-opus-5, gpt-6-astra, claude-haiku-4-5 | `XXAPI_API_KEY` |
| [Zenifra](https://zenifra.com) | `https://ai.zenifra.com/v1` | zenifra/qwen3.7-plus, zenifra/glm-5.1, zenifra/qwen3.8-max | `ZENIFRA_AI_API_KEY` |
| [Zro](https://zro.moonmath.ai) | `https://zro.moonmath.ai/v1` | dolly1-security, glm-5.3, deepseek-v4.1-flash | `ZRO_API_KEY` |
| [Qora API](https://qoraapi.com) | `https://qoraapi.com/v1` | claude-opus-5-5, claude-sonnet-5-5, gpt-6.1-sol | `QORA_API_KEY` |

## Aggregators

Multi-vendor catalogs under one bill.

| Provider | API Base URL | Models | Env |
|----------|--------------|--------|-----|
| [AIMLAPI](https://aimlapi.com) | `https://api.aimlapi.com/v1` | gpt-4o, claude-3-5-sonnet, gemini | `AIMLAPI_KEY` |
| [Eden AI](https://edenai.co) | `https://api.edenai.co/v2` | OpenAI, Google, Anthropic routes | `EDENAI_API_KEY` |
| [LemonData](https://lemondata.ai) | `https://api.lemondata.ai/v1` | gpt-4o, claude-3.5, open models | `LEMONDATA_API_KEY` |
| [Coze (ByteDance)](https://coze.com) | `https://api.coze.com/v1` | Via bots: GPT-4o, Gemini, Claude | `COZE_API_KEY` |
| [302.AI](https://302.ai) | `https://api.302.ai/v1` | glm-5, gpt-4o, claude-sonnet-4 | `AI302_API_KEY` |
| [FrogBot](https://frogbot.ai) | `https://app.frogbot.ai/api` | claude-sonnet-4, gpt-4o, gemini-2.5-pro | `FROGBOT_API_KEY` |
| [AnyAPI AI](https://anyapi.ai) | `https://api.anyapi.ai/v1` | — | `ANYAPI_KEY` |
| [Electron Hub](https://www.electronhub.ai) | `https://api.electronhub.ai/v1` | — | `ELECTRONHUB_API_KEY` |
| [ChatAnywhere](https://chatanywhere.tech) | `https://api.chatanywhere.org/v1` | — | `CHATANYWHERE_API_KEY` |
| [PiAPI](https://piapi.ai) | `https://api.piapi.ai` | — | `PIAPI_KEY` |
| [GoAPI](https://api.getgoapi.com) | `https://api.getgoapi.com/v1` | — | `GETGOAPI_KEY` |
| [TheB.AI](https://theb.ai) | `https://api.theb.ai/v1` | — | `THEBAI_API_KEY` |
| [Poe](https://creator.poe.com/api-reference) | `https://api.poe.com` | gpt-5.2, claude-opus-4.8, gemini-3.0-pro | `POE_API_KEY` |
| [Naga.ac](https://naga.ac) | `https://api.naga.ac/v1` | — | `NAGA_AC_API_KEY` |
| [Jiekou.AI](https://docs.jiekou.ai) | `https://api.jiekou.ai/openai` | grok-4-1-fast-reasoning, grok-4-1-fast-non-reasoning, gpt-5.2-codex | `JIEKOU_API_KEY` |
| [AIHubMix](https://aihubmix.com) | `https://aihubmix.com/v1` | auto, claude-opus-5-5, gpt-6-luna | `AIHUBMIX_API_KEY` |
| [EmpirioLabs AI](https://docs.empiriolabs.ai) | `https://api.empiriolabs.ai/v1` | glm-5-3, kling-3-0-turbo, glm-5-3-flash | `EMPIRIOLABS_API_KEY` |
| [CometAPI](https://apidoc.cometapi.com/guides/change-base-url-to-cometapi) | `https://api.cometapi.com/v1` | auto, mimo-v2.6-pro-ultraspeed, gpt-6-sol | `COMETAPI_KEY` |
| [ModelRush](https://modelrush.ai) | `https://api.modelrush.ai/v1` | modelrush/deepseek-v4.1-flash, modelrush/glm-5.3 | `MODELRUSH_API_KEY` |
| [Computorail](https://computorail.com) | `https://api.computorail.net/v1` | gpt-5.5, claude-sonnet-4-6 | `COMPUTORAIL_API_KEY` |
| [Suanliqiao](https://suanliqiao.cn) | `https://suanliqiao.cn/v1` | kimi-k3, glm-5.3 | `SUANLIQIAO_API_KEY` |
| [QCode.cc](https://qcode.cc) | `https://api.qcode.cc/openai/v1` | gpt-6.2-sol, glm-5.3, kimi-k3 | `QCODE_API_KEY` |
| [API2D](https://api2d.com) | `https://oa.api2d.net/v1` | dall-e-3, whisper-1, gpt-4o | `API2D_API_KEY` |
| [CloseAI](https://www.closeai-asia.com) | `https://api.openai-proxy.org/v1` | gpt-4o | `CLOSEAI_API_KEY` |
| [DMXAPI](https://www.dmxapi.cn) | `https://www.dmxapi.cn/v1` | gpt-5-mini | `DMXAPI_API_KEY` |
| [Mammouth AI](https://mammouth.ai) | `https://api.mammouth.ai/v1` | mammouth-recommended, gpt-6-luna, claude-sonnet-5-5 | `MAMMOUTH_API_KEY` |
| [OhMyGPT](https://www.ohmygpt.com) | `https://api.ohmygpt.com/v1` | anthropic/claude-fable-5, anthropic/claude-fable-5-1, anthropic/claude-fable-5-2 | `OHMYGPT_API_KEY` |
| [11book](https://11book.ai/) | `https://api.11book.ai/v1` | claude-sonnet-5-5 | `BOOK_API_KEY` |

## OAuth and IDE

Claude Code, Codex, Cursor, Copilot, and similar subscriptions.

| Provider | API Base URL | Models | Env |
|----------|--------------|--------|-----|
| [GitHub Enterprise Copilot](https://docs.github.com/en/copilot) | GitHub Enterprise host (device-flow OAuth) | claude-fable-5, claude-opus-5, claude-opus-4.8-fast | — |
| [xAI OAuth (Grok)](https://x.ai) | OAuth (provider-specific) | grok-4.5 | — |
| [Openference](https://openference.com) | `https://api.openference.com/v1` | GLM-5.2 | — |
| [Grok Build](https://x.ai) | `https://cli-chat-proxy.grok.com/v1` | grok-4.6, grok-4.5, grok-composer-2.5-fast | — |
| [Qoder](https://qoder.com) | `https://api.qoder.com/v1` | qwen3.8-max-preview, qwen3.7-max, qwen3.7-plus | — |
| [Antigravity CLI](https://antigravity.google) | OAuth (provider-specific) | — | — |
| [Kiro AI](https://kiro.dev) | `https://codewhisperer.us-east-1.amazonaws.com/generateAssistantResponse` | claude-sonnet-5, claude-sonnet-4.5, claude-haiku-4.5 | — |
| [Amazon Q](https://aws.amazon.com/q/developer) | OAuth (provider-specific) | — | — |
| [Claude Code](https://docs.anthropic.com/en/docs/claude-code) | `https://api.anthropic.com/v1` | claude-fable-5-1, claude-fable-5, claude-opus-5 | — |
| [Antigravity](https://antigravity.google) | OAuth (provider-specific) | — | — |
| [OpenAI Codex](https://developers.openai.com/codex) | `https://chatgpt.com/backend-api/codex` | gpt-6-astra, gpt-6-astra-ultra, gpt-6-astra-max | — |
| [Cursor IDE](https://cursor.com) | `https://api2.cursor.sh` | auto, auto-cost, auto-balance | — |
| [Zed IDE](https://zed.dev) | OAuth (provider-specific) | — | — |
| [Zed Hosted Models](https://zed.dev) | `https://cloud.zed.dev` | — | — |
| [Trae](https://trae.ai) | `https://core-normal.trae.ai/api/remote/v1` | auto, work, gemini-3.1-pro | — |
| [Kimi Code CLI](https://www.kimi.com/code) | OAuth (provider-specific) | — | — |
| [Kilo Code](https://kilocode.ai) | `https://api.kilo.ai/api/openrouter` | openrouter/free, openai/gpt-5.6-sol, openai/gpt-5.6-terra | — |
| [Cline](https://cline.bot) | `https://api.cline.bot/api/v1` | z-ai/glm-5.2, x-ai/grok-4.5, openai/gpt-5.6-sol | — |
| [ClinePass](https://cline.bot/cline-pass) | `https://api.cline.bot/api/v1` | cline-pass/glm-5.2, cline-pass/minimax-m3, cline-pass/deepseek-v4-pro | — |
| [Devin Desktop](https://devin.ai) | `https://server.codeium.com` | — | — |
| [Devin CLI](https://cli.devin.ai) | OAuth (provider-specific) | — | — |
| [CodeBuddy CN](https://copilot.tencent.com) | `https://copilot.tencent.com/v2` | glm-5.2, glm-5.1, glm-5.0 | — |

## Public endpoints

Endpoints that work without an API key (rate limits apply).

| Provider | API Base URL | Models | Env |
|----------|--------------|--------|-----|
| [Devin CLI Agentic Bridge](https://docs.devin.ai/work-with-devin/devin-cli) | No-auth public endpoint | — | — |
| [OpenCode Free](https://opencode.ai) | `https://opencode.ai/zen/v1` | big-pickle, muse-spark-1.2, muse-spark-1.2-contributor-free | — |
| [DuckDuckGo AI Chat](https://duckduckgo.com/duckchat) | `https://duck.ai/duckchat/v1/chat` | gpt-5.4-mini, gpt-5.6-luna, claude-haiku-4-5 | — |
| [Cloudflare AI Playground](https://playground.ai.cloudflare.com) | `https://playground.ai.cloudflare.com` | zai-org/glm-5.2, moonshotai/kimi-k2.7-code, moonshotai/kimi-k2.6 | — |
| [Chipotle Pepper AI (Free)](https://amelia.chipotle.com) | `https://amelia.chipotle.com` | pepper-1 | — |
| [Augment (Auggie CLI)](https://augmentcode.com) | No-auth public endpoint | sonnet4.6, fable-5, haiku4.5 | — |
| [ZCode (GLM Coding Plan)](https://zcode.z.ai) | No-auth public endpoint | — | — |
| [OpenAI Codex (App-Server)](https://developers.openai.com/codex/cli) | No-auth public endpoint | — | — |
| [UncloseAI](https://uncloseai.com) | `https://hermes.ai.unturf.com/v1` | adamo1139/Hermes-3-Llama-3.1-8B-FP8-Dynamic, qwen3.6:27b, gemma4:31b | — |
| [AI Horde](https://aihorde.net) | `https://oai.aihorde.net/v1` | aphrodite/TheDrummer/Cydonia-24B-v4.3, aphrodite/TheDrummer/Skyfall-31B-v4.2, google/gemma-4-31b | — |

## Search APIs

Web search, fetch, and crawl.

| Provider | API Base URL | Models | Env |
|----------|--------------|--------|-----|
| [Perplexity Search](https://docs.perplexity.ai/guides/search-quickstart) | `https://api.perplexity.ai` | — | `PERPLEXITY_SEARCH_API_KEY` |
| [Serper Search](https://serper.dev) | `https://google.serper.dev` | — | `SERPER_SEARCH_API_KEY` |
| [Brave Search](https://brave.com/search/api) | `https://api.search.brave.com/res/v1` | — | `BRAVE_SEARCH_API_KEY` |
| [Exa Search](https://exa.ai) | `https://api.exa.ai` | — | `EXA_SEARCH_API_KEY` |
| [Tavily Search](https://tavily.com) | `https://api.tavily.com` | — | `TAVILY_SEARCH_API_KEY` |
| [AnySearch](https://anysearch.com) | `https://api.anysearch.com` | — | `ANYSEARCH_SEARCH_API_KEY` |
| [Firecrawl](https://firecrawl.dev) | `https://api.firecrawl.dev/v1` | — | `FIRECRAWL_API_KEY` |
| [Google Programmable Search](https://developers.google.com/custom-search/v1/overview) | `https://www.googleapis.com/customsearch/v1` | — | `GOOGLE_PSE_SEARCH_API_KEY` |
| [Nimble Search](https://docs.nimbleway.com/nimble-sdk/web-tools/search) | `https://api.webit.live` | — | `NIMBLE_SEARCH_API_KEY` |
| [Linkup Search](https://docs.linkup.so) | `https://api.linkup.so` | — | `LINKUP_SEARCH_API_KEY` |
| [SearchAPI](https://www.searchapi.io/docs/google) | `https://www.searchapi.io/api/v1/search` | — | `SEARCHAPI_KEY` |
| [You.com Search](https://you.com/business/api) | `https://api.ydc-index.io` | — | `YOUCOM_SEARCH_API_KEY` |
| [SearXNG Search](https://docs.searxng.org) | `http://localhost:8080` | — | `SEARXNG_SEARCH_API_KEY` |
| [X Search (Grok)](https://docs.x.ai/developers/tools/x-search) | `https://api.x.ai/v1` | — | `X_SEARCH_API_KEY` |
| [Xquik X Search](https://docs.xquik.com) | `https://api.xquik.com` | — | `XQUIK_SEARCH_API_KEY` |
| [Ollama Search](https://ollama.com/settings/keys) | `https://ollama.com/api` | — | `OLLAMA_SEARCH_API_KEY` |
| [Context7 (library docs)](https://context7.com) | `https://context7.com` | — | `CONTEXT7_API_KEY` |
| [Jina Reader (r.jina.ai)](https://jina.ai/reader) | `https://r.jina.ai` | — | `JINA_READER_API_KEY` |
| [TinyFish Fetch](https://docs.tinyfish.ai/fetch-api) | `https://api.tinyfish.ai` | — | `TINYFISH_API_KEY` |
| [Kagi API](https://kagi.com) | `https://kagi.com/api/v0` | — | `KAGI_API_KEY` |
| [Parallel](https://parallel.ai) | `https://api.parallel.ai` | speed | `PARALLEL_API_KEY` |
| [SerpApi](https://serpapi.com) | `https://serpapi.com` | — | `SERPAPI_API_KEY` |
| [Valyu](https://www.valyu.ai) | `https://api.valyu.ai/v1` | — | `VALYU_API_KEY` |

## Audio

Speech-to-text and text-to-speech.

| Provider | API Base URL | Models | Env |
|----------|--------------|--------|-----|
| [Deepgram](https://deepgram.com) | `https://api.deepgram.com/v1` | — | `DEEPGRAM_API_KEY` |
| [AssemblyAI](https://assemblyai.com) | `https://api.assemblyai.com/v2` | — | `ASSEMBLYAI_API_KEY` |
| [Soniox](https://soniox.com) | `https://api.soniox.com` | — | `SONIOX_API_KEY` |
| [ElevenLabs](https://elevenlabs.io) | `https://api.elevenlabs.io/v1` | — | `ELEVENLABS_API_KEY` |
| [Cartesia](https://cartesia.ai) | `https://api.cartesia.ai` | — | `CARTESIA_API_KEY` |
| [Fish Audio](https://fish.audio) | `https://api.fish.audio` | — | `FISHAUDIO_API_KEY` |
| [PlayHT](https://play.ht) | `https://api.play.ht/api/v2` | — | `PLAYHT_API_KEY` |
| [Inworld](https://inworld.ai) | `https://api.inworld.ai` | — | `INWORLD_API_KEY` |
| [AWS Polly](https://aws.amazon.com/polly) | `https://polly.us-east-1.amazonaws.com` | — | `AWS_POLLY_API_KEY` |
| [Gladia](https://gladia.io) | `https://api.gladia.io/v2` | — | `GLADIA_API_KEY` |
| [Rev AI](https://www.rev.ai) | `https://api.rev.ai` | — | `REV_AI_API_KEY` |
| [Speechmatics](https://www.speechmatics.com) | `https://asr.api.speechmatics.com/v2` | — | `SPEECHMATICS_API_KEY` |
| [Hume AI](https://dev.hume.ai/docs/text-to-speech-tts/overview) | `https://api.hume.ai` | octave | `HUME_API_KEY` |
| [Rime](https://docs.rime.ai) | `https://users.rime.ai/v1` | arcana, mistv2 | `RIME_API_KEY` |
| [Resemble AI](https://docs.resemble.ai/welcome) | `https://app.resemble.ai/api/v2` | — | `RESEMBLE_API_KEY` |
| [Lemonfox.ai](https://www.lemonfox.ai) | `https://api.lemonfox.ai/v1` | deepseek-v4-flash, mimo-v2.5-pro | `LEMONFOX_API_KEY` |
| [LMNT](https://lmnt.com) | `https://api.lmnt.com/v1` | blizzard | `LMNT_API_KEY` |
| [Murf AI](https://murf.ai) | `https://api.murf.ai/v1` | GEN2, falcon-2.1 | `MURF_API_KEY` |
| [Neuphonic](https://www.neuphonic.com) | `https://api.neuphonic.com` | NeuTTS-Max | `NEUPHONIC_API_KEY` |
| [Smallest.ai Waves](https://smallest.ai) | `https://api.smallest.ai/waves/v1` | lightning_v3.1_pro | `SMALLEST_API_KEY` |
| [Speechify API](https://speechify.ai) | `https://api.speechify.ai/v1` | simba-3.2, simba-3.5 | `SPEECHIFY_API_KEY` |
| [Spitch](https://spitch.app) | `https://api.spitch.app/v1` | — | `SPITCH_API_KEY` |
| [Typecast](https://typecast.ai) | `https://api.typecast.ai/v1` | ssfm-v31, ssfm-v30, ssfm-v21 | `TYPECAST_API_KEY` |
| [Ultravox](https://www.ultravox.ai) | `https://api.ultravox.ai/api` | fixie-ai/ultravox, ultravox-v0.7, ultravox-v0.6 | `ULTRAVOX_API_KEY` |
| [WellSaid Labs](https://wellsaidlabs.com) | `https://api.wellsaidlabs.com/v1` | caruso | `WELLSAID_API_KEY` |

## Image and video

Image and video generation APIs.

| Provider | API Base URL | Models | Env |
|----------|--------------|--------|-----|
| [Veo AI Free](https://veoaifree.com) | `https://veoaifree.com/wp-admin/admin-ajax.php` | veo, seedance | — |
| [Agnes AI](https://agnes-ai.com) | `https://apihub.agnes-ai.com/v1` | agnes-2.0-flash, agnes-2.5-flash, agnes-3.0-flash | `AGNES_API_KEY` |
| [Runway](https://docs.dev.runwayml.com) | `https://api.dev.runwayml.com/v1` | — | `RUNWAYML_API_KEY` |
| [KIE.AI](https://kie.ai) | `https://api.kie.ai/v1` | claude-fable-5, claude-opus-5, claude-sonnet-5 | `KIE_API_KEY` |
| [Haiper](https://haiper.ai) | `https://api.haiper.ai/v1` | gen2, gen2-image | `HAIPER_API_KEY` |
| [Leonardo AI](https://leonardo.ai) | `https://cloud.leonardo.ai/api/rest/v1` | phoenix, sdxl | `LEONARDO_API_KEY` |
| [Ideogram](https://ideogram.ai) | `https://api.ideogram.ai` | V_3, V_2A | `IDEOGRAM_API_KEY` |
| [Magnific](https://www.magnific.com) | `https://api.magnific.com/v1/ai/mystic` | realism, fluid, zen | `MAGNIFIC_API_KEY` |
| [Suno](https://suno.ai) | `https://studio-api.suno.ai/api/generate/v2` | chirp-fenix, chirp-crow, chirp-v4 | `SUNO_API_KEY` |
| [Udio](https://udio.com) | `https://www.udio.com/api/generate-proxy` | udio-default | `UDIO_API_KEY` |
| [Fal.ai](https://fal.ai) | `https://fal.run` | — | `FAL_AI_API_KEY` |
| [Stability AI](https://stability.ai) | `https://api.stability.ai` | — | `STABILITY_AI_API_KEY` |
| [Black Forest Labs](https://blackforestlabs.ai) | `https://api.bfl.ai` | — | `BLACK_FOREST_LABS_API_KEY` |
| [Recraft](https://recraft.ai) | `https://external.api.recraft.ai/v1` | — | `RECRAFT_API_KEY` |
| [Topaz](https://topazlabs.com) | `https://api.topazlabs.com` | — | `TOPAZ_API_KEY` |
| [Segmind](https://segmind.com) | `https://api.segmind.com/v1` | — | `SEGMIND_API_KEY` |
| [DeepAI](https://deepai.org) | `https://api.deepai.org` | text2img | `DEEPAI_API_KEY` |
| [Luma AI](https://docs.lumalabs.ai/docs/api) | `https://api.lumalabs.ai/dream-machine/v1` | ray-2, ray-flash-2 | `LUMA_API_KEY` |
| [Bria AI](https://docs.bria.ai/image-generation) | `https://engine.prod.bria-api.com/v1` | fibo | `BRIA_API_KEY` |
| [Runware](https://docs.runware.ai) | `https://api.runware.ai/v1` | runware:100@1 | `RUNWARE_API_KEY` |
| [D-ID](https://www.d-id.com) | `https://api.d-id.com` | — | `DID_API_KEY` |
| [Decart](https://decart.ai) | `https://api.decart.ai/v1` | lucy-pro-t2v | `DECART_API_KEY` |
| [Hedra](https://www.hedra.com) | `https://api.hedra.com/v3` | hedra-character-3 | `HEDRA_API_KEY` |
| [HeyGen](https://www.heygen.com) | `https://api.heygen.com/v3` | avatar_iv | `HEYGEN_API_KEY` |
| [ImageRouter](https://imagerouter.io) | `https://api.imagerouter.io/v1/openai` | black-forest-labs/FLUX-1.1-pro, black-forest-labs/FLUX-1-schnell, black-forest-labs/FLUX-1-schnell:free | `IMAGEROUTER_API_KEY` |
| [Kling AI](https://klingai.com) | `https://api-singapore.klingai.com/v1` | kling-v3, kling-v2-6, kling-v2-5-turbo | `KLING_ACCESS_KEY` |
| [Krea](https://www.krea.ai) | `https://api.krea.ai` | krea/krea-3 | `KREA_API_KEY` |
| [LTX API](https://ltx.io) | `https://api.ltx.io/v2` | ltx-2-5-pro, ltx-2-5-fast, ltx-2-3-pro | `LTX_API_KEY` |
| [Meshy](https://www.meshy.ai) | `https://api.meshy.ai/openapi/v2` | meshy-6-lite | `MESHY_API_KEY` |
| [ModelsLab](https://modelslab.com) | `https://modelslab.com/api/v6` | — | `MODELSLAB_API_KEY` |
| [PixVerse](https://pixverse.ai) | `https://app-api.pixverse.ai/openapi/v2` | v5 | `PIXVERSE_API_KEY` |
| [Prodia](https://prodia.com) | `https://inference.prodia.com/v2` | inference.flux.dev.txt2img.v2, inference.flux.schnell.txt2img.v2, inference.flux.dev.img2img.v2 | `PRODIA_API_KEY` |
| [sync.](https://sync.so) | `https://api.sync.so/v2` | lipsync-2-pro, lipsync-2 | `SYNC_API_KEY` |
| [Synthesia](https://www.synthesia.io) | `https://api.synthesia.io/v2` | — | `SYNTHESIA_API_KEY` |
| [Tavus](https://www.tavus.io) | `https://tavusapi.com/v2` | — | `TAVUS_API_KEY` |
| [Tripo AI](https://www.tripo3d.ai) | `https://api.tripo3d.ai/v2/openapi` | v3.1-20260211, v3.0-20250812 | `TRIPO_API_KEY` |
| [TwelveLabs](https://www.twelvelabs.io) | `https://api.twelvelabs.io/v1.3` | marengo3.0, pegasus1.6 | `TWELVELABS_API_KEY` |
| [Vidu](https://www.vidu.com) | `https://api.vidu.com/ent/v2` | viduq2, viduq1 | `VIDU_API_KEY` |
| [WaveSpeedAI](https://wavespeed.ai) | `https://api.wavespeed.ai/api/v3` | wavespeed-ai/z-image/turbo, minimax/speech-2.6-hd | `WAVESPEED_API_KEY` |

## Cloud agents

Hosted coding agents (task-based, not a chat API).

| Provider | API Base URL | Models | Env |
|----------|--------------|--------|-----|
| [Google Jules](https://jules.google) | `https://jules.google` | — | `JULES_API_KEY` |
| [Devin](https://devin.ai) | `https://api.devin.ai` | — | `DEVIN_API_KEY` |
| [Codex Cloud](https://openai.com/codex) | `https://chatgpt.com/backend-api/codex` | — | `CODEX_CLOUD_API_KEY` |

## Embeddings

Retrieval embeddings and rerankers.

| Provider | API Base URL | Models | Env |
|----------|--------------|--------|-----|
| [Voyage AI](https://www.voyageai.com) | `https://api.voyageai.com/v1` | voyage-3, voyage-3-lite, rerank-2 | `VOYAGE_API_KEY` |
| [Jina AI (Foundation API)](https://jina.ai) | `https://api.jina.ai/v1` | — | `JINA_AI_API_KEY` |
| [Nomic](https://nomic.ai) | `https://api-atlas.nomic.ai/v1` | — | `NOMIC_API_KEY` |
| [Mixedbread AI](https://www.mixedbread.com) | `https://api.mixedbread.com/v1` | — | `MIXEDBREAD_API_KEY` |
| [Pinecone Inference](https://docs.pinecone.io/guides/index-data/indexing-overview) | `https://api.pinecone.io` | pinecone-sparse-english-v0 | `PINECONE_API_KEY` |
| [ZeroEntropy](https://www.zeroentropy.dev) | `https://api.zeroentropy.dev/v1` | zerank-2 | `ZEROENTROPY_API_KEY` |

## Specialized

Task-specific APIs that do not fit the groups above.

| Provider | API Base URL | Models | Env |
|----------|--------------|--------|-----|
| [NLP Cloud](https://nlpcloud.com) | `https://api.nlpcloud.io/v1` | finetuned-llama-3-70b, chatdolphin | `NLP_CLOUD_API_KEY` |
| [Puter.js](https://puter.com) | `https://api.puter.com/ai/chat` | gpt-4o-mini, claude-3.5-sonnet, gemini | — |
| [v0 (Vercel)](https://v0.dev) | `https://api.v0.dev/v1` | — | `V0_VERCEL_API_KEY` |
| [Dify](https://dify.ai) | `https://api.dify.ai` | auto | `DIFY_API_KEY` |
| [Jev API Pro](https://jevapi.pro) | `https://jevapi.pro/api/v1` | typesafe/jev-1.13 | `JEV_API_PRO_API_KEY` |
| [Jev Agent](https://jev-agent.com/api-access) | `https://jev-agent.com/api/v1` | jev-latest, jev-1.13.0, jev-preview | `JEV_AGENT_KEY` |
| [Unchain](https://unchain-ai.com) | `https://unchain-ai.com/v1` | unchain-ai | `UNCHAIN_AI_API_KEY` |
| [AbliteratedLLM](https://abliteratedllm.dev) | `https://api.abliteratedllm.dev/v1` | qwen3.8-max, ember-1, glm-5.3 | `ABLITERATEDLLM_API_KEY` |
| [abliteration.ai](https://abliteration.ai) | `https://api.abliteration.ai/v1` | abliterated-model, abliterated-model-large-v2, abliterated-model-large-flash | `ABLIT_KEY` |
| [Autarcho](https://autarcho.com) | `https://api.autarcho.com/v1` | llama-32-3b-uncensored | `AUTARCHO_API_KEY` |
| [Bee by HEOSSI](https://bee.heossi.com) | `https://api.bee.heossi.com/bee` | bee-buzz, bee-cell, bee-brood | `BEE_API_KEY` |
| [Contextual AI](https://contextual.ai) | `https://api.contextual.ai/v1` | ctxl-rerank-v1-instruct, v1 | `CONTEXTUAL_API_KEY` |
| [Diffbot LLM](https://www.diffbot.com) | `https://llm.diffbot.com/rag/v1` | gpt-3.5, gpt-4, diffbot-tiny | `DIFFBOT_API_TOKEN` |
| [Echo](https://tracerml.ai) | `https://echo.tracerml.ai/v1` | echo | `ECHO_API_KEY` |
| [Hopper](https://withhopper.com) | `https://api.withhopper.com/v1` | deepseek-v4.1-flash-1017-abliterated, deepseek-v4.1-flash-1017 | `HOPPER_API_KEY` |
| [klokintegration.se](https://klokintegration.se) | `https://api-gw.klok.ipaas.se/proxy/kloker-key/v1` | Kloker-Integration-Developer, Kloker-Integration-Architect, Kloker | `KLOKINTEGRATION_API_KEY` |
| [meraGPT](https://meragpt.com) | `https://meragpt.com/v1` | restyler-1 | `MERAGPT_API_KEY` |
| [Moondream Cloud](https://moondream.ai) | `https://api.moondream.ai/v1` | moondream3.1-9B-A2B | `MOONDREAM_API_KEY` |
| [Nodecode](https://nodecode.ai) | `https://api.nodecode.ai/v1` | nodecode-cyber-v1 | `NODECODE_API_KEY` |
| [nokeep](https://nokeep.ai) | `https://nokeep.ai/v1` | deepseek-v4.1-flash-uncensored, glm-5.3-flash-uncensored, deepseek-v4.1-flash-1017-uncensored | `NOKEEP_API_KEY` |
| [Oathbreaker AI](https://oathbreaker.ai) | `https://oathbreaker.ai/v1` | oathbreaker-deepseek-v4.1-flash-fast, oathbreaker-glm-5.3-flash, oathbreaker-deepseek-v4.1-flash | `OATHBREAKER_API_KEY` |
| [Refuseless](https://refuseless.com) | `https://api.refuseless.com/v1` | minimax-m3.1-flash, deepseek-v4.1-flash-fast, deepseek-v4.1-flash-abliterated | `REFUSELESS_API_KEY` |
| [Subconscious](https://subconscious.dev) | `https://api.subconscious.dev/v1` | subconscious/deepseek-v4.1-flash-marathon, subconscious/glm-5.3-marathon | `SUBCONSCIOUS_API_KEY` |
| [superbot](https://superbot.gg) | `https://api.superbot.gg/v1` | superbot, superbot-fast | `SUPERBOT_API_KEY` |
| [The Grid AI](https://thegrid.ai) | `https://api.thegrid.ai/v1` | agent-prime, agent-max, bytedance-pro-latest | `THEGRID_API_KEY` |
| [Pareto by Unbiased](https://unbiased.ai) | `https://api.unbiased.ai/v1` | pareto | `UNBIASED_API_KEY` |
| [UncensuredAI](https://uncensuredai.com) | `https://uncensuredai.com/v1` | deepseek-v4.1-flash-abliterated, glm-5.3-abliterated, glm-5.3-flash-abliterated | `UNCENSURED_API_KEY` |
| [Unrestricted](https://unrestricted.sh) | `https://api.unrestricted.sh/v1` | qwen3.8-27b-uncensored, deepseek-v4.1-flash-uncensored, glm-5.3-flash-uncensored | `UNRESTRICTED_API_KEY` |
| [Vispark](https://lab.vispark.in) | `https://api.lab.vispark.in/v1` | vispark/vision-large, vispark/vision-medium, vispark/vision-small | `VISPARK_LAB_API_KEY` |
| [Xpersona](https://xpersona.co) | `https://www.xpersona.co/v1` | xpersona-frieren-coder, gpt-5.4-mini, gpt-5.5 | `XPERSONA_API_KEY` |
| [Zeldoc](https://zeldoc.ai) | `https://api.zeldoc.ai/v1` | zdev | `ZELDOC_API_KEY` |

## Local and self-hosted

Run models on your own machine.

| Provider | API Base URL | Models | Env |
|----------|--------------|--------|-----|
| [Ollama](https://ollama.com) | `http://localhost:11434/v1` | llama3.3, qwen2.5, gemma | — |
| [LM Studio](https://lmstudio.ai) | `http://localhost:1234/v1` | — | — |
| [llama.cpp](https://github.com/ggml-org/llama.cpp) | `http://localhost:8080/v1` | — | — |
| [Jan.ai](https://jan.ai) | `http://localhost:1337/v1` | — | — |
| [vLLM](https://github.com/vllm-project/vllm) | `http://localhost:8000/v1` | — | — |
| [LocalAI](https://localai.io) | `http://localhost:8080/v1` | OpenAI-compatible local stack | — |
| [Atomic Chat](https://atomicchat.ai) | `http://127.0.0.1:1337/v1` | qwen-coder, deepseek-coder | — |
| [MLX Gemma 26B](https://github.com/ml-explore/mlx) | `http://localhost:${MLX_GEMMA_PORT}/v1` | mlx-community/gemma-4-26B-A4B-it-qat-q4_0-mlx-aligned | — |
| [MLX Qwen 3.8 27B](https://github.com/ml-explore/mlx) | `http://localhost:${MLX_QWEN_PORT}/v1` | maglun/Qwen3.8-27B-MLX-Mixed-3.80bpw | — |
| [Lemonade Server](https://lemonade-server.ai) | `http://localhost:13305/api/v1` | — | — |
| [Llamafile](https://github.com/Mozilla-Ocho/llamafile) | `http://127.0.0.1:8080/v1` | — | — |
| [NVIDIA Triton](https://developer.nvidia.com/triton-inference-server) | `http://localhost:8000/v1` | — | — |
| [Docker Model Runner](https://docs.docker.com/ai/model-runner) | `http://localhost:12434/v1` | — | — |
| [XInference](https://inference.readthedocs.io) | `http://localhost:9997/v1` | — | — |
| [oobabooga](https://github.com/oobabooga/text-generation-webui) | `http://localhost:5000/v1` | — | — |
| [SD WebUI](https://github.com/AUTOMATIC1111/stable-diffusion-webui) | `http://localhost:7860` | — | — |
| [ComfyUI](https://github.com/comfyanonymous/ComfyUI) | `http://localhost:8188` | — | — |
| [Muse Code (Meta)](https://github.com/meta-llama/llama-stack) | `http://localhost:8321/v1` | llama-4-maverick, llama-4-scout, llama-3.3-70b | — |
| [SGLang](https://docs.sglang.io) | `http://localhost:30000/v1` | meta-llama/Meta-Llama-3-8B-Instruct | — |
| [LMDeploy](https://lmdeploy.readthedocs.io/en/stable/llm/api_server.html) | `http://localhost:23333/v1` | internlm/internlm2_5-7b-chat | — |
| [KoboldCpp](https://github.com/LostRuins/koboldcpp) | `http://localhost:5001/v1` | — | — |
| [TabbyAPI](https://github.com/theroyallab/tabbyAPI) | `http://localhost:5000/v1` | — | — |
| [Sonar Engine](https://sonar.dphn.ai) | `http://127.0.0.1:2242/v1` | — | — |
| [GPT4All](https://github.com/nomic-ai/gpt4all/wiki/Local-API-Server) | `http://localhost:4891/v1` | Phi-3 Mini Instruct | — |
| [OpenVINO Model Server](https://docs.openvino.ai) | `http://localhost:8000/v1` | — | — |
| [MLX-LM](https://github.com/ml-explore/mlx-lm) | `http://localhost:8080/v1` | — | — |
| [Privatemode AI](https://docs.privatemode.ai) | `http://localhost:8080/v1` | glm-flash-latest, glm-5.3-flash, kimi-k2.6 | `PRIVATEMODE_API_KEY` |
| [AnythingLLM](https://anythingllm.com) | `http://localhost:3001/api/v1/openai` | — | — |
| [exo](https://github.com/exo-explore/exo) | `http://localhost:52415/v1` | — | — |
| [FastChat](https://github.com/lm-sys/FastChat) | `http://localhost:8000/v1` | — | — |
| [Foundry Local](https://foundrylocal.ai) | `http://localhost:5273/v1` | — | — |
| [GPUStack](https://gpustack.ai) | `http://localhost/v1` | — | — |
| [Infinity](https://github.com/michaelfeil/infinity) | `http://localhost:7997` | — | — |
| [Llama Stack](https://github.com/llamastack/llama-stack) | `http://localhost:8321/v1` | — | — |
| [LlamaEdge](https://llamaedge.com) | `http://localhost:8080/v1` | — | — |
| [mistral.rs](https://github.com/EricLBuehler/mistral.rs) | `http://localhost:1234/v1` | — | — |
| [MLC LLM](https://llm.mlc.ai) | `http://127.0.0.1:8000/v1` | — | — |
| [Nexa SDK](https://nexa.ai) | `http://127.0.0.1:18181/v1` | — | — |
| [OpenLLM](https://github.com/bentoml/OpenLLM) | `http://localhost:3000/v1` | — | — |
| [RamaLama](https://ramalama.ai) | `http://localhost:8080/v1` | — | — |
| [Text Embeddings Inference (TEI)](https://huggingface.co/docs/text-embeddings-inference) | `http://localhost:8080/v1` | — | — |
| [Text Generation Inference (TGI)](https://huggingface.co/docs/text-generation-inference) | `http://localhost:8080/v1` | — | — |
| [TensorRT-LLM (trtllm-serve)](https://nvidia.github.io/TensorRT-LLM) | `http://localhost:8000/v1` | — | — |

## Pick a provider

| Goal | Start here |
|------|------------|
| Best reasoning | OpenAI, Anthropic, Gemini |
| Low cost / open models | Groq, DeepInfra, Together, SiliconFlow |
| One API, many models | WowRouter (local, your own keys), OpenRouter, Portkey |
| EU / GDPR | Mistral, Nebius, Scaleway, OVHcloud |
| Code agents | Claude Code, Codex, Cursor, Moonshot Kimi |
| Offline | Ollama, LM Studio, vLLM |

Env var names are in the tables above and in `python llm_lookup.py <slug>`.

## Contributing

PRs welcome for new endpoints or corrected model IDs. See [docs/contributing.md](docs/contributing.md).

Add a provider by creating `data/providers/<slug>.json`. Do not edit this README, `data/providers.json`, or `data/static_models.json` — they are generated after merge. Do not include an `id`; slugs are the identifier.

```bash
python llm_lookup.py <slug> --models
```

## License

MIT. Not affiliated with any listed provider.

## Star History

<a href="https://www.star-history.com/#foisalislambd/all-ai-provider-list&Date">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=foisalislambd/all-ai-provider-list&type=Date&theme=dark" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=foisalislambd/all-ai-provider-list&type=Date" />
   <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=foisalislambd/all-ai-provider-list&type=Date" />
 </picture>
</a>
