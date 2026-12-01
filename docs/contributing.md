# Contributing

The source of truth is one file per provider: `data/providers/<slug>.json`.

`README.md`, `data/providers.json`, `data/static_models.json`, and `data/id_map.json` are generated automatically after a PR is merged. **Do not edit them, and do not pick an `id`.** The slug is the identifier; stable numeric ids are assigned by the build.

## Look up a provider

```bash
python llm_lookup.py groq
python llm_lookup.py groq --models
python llm_lookup.py --category Gateway
python llm_lookup.py --search-model kimi
```

Lookup order: exact slug, then exact name, then alias, then partial match.

## Add or update a provider

Create `data/providers/<slug>.json`. The filename must match the `slug`. Leave out `id`.

```json
{
  "name": "New Provider",
  "slug": "new-provider",
  "aliases": ["np"],
  "category": "IaaS",
  "website": "https://example.com",
  "api_base_url": "https://api.example.com/v1",
  "popular_models": ["model-a", "model-b"],
  "env_variable": "NEW_PROVIDER_API_KEY",
  "openai_compatible": true,
  "notes": "Short description",
  "models": ["model-a", "model-b", "model-c"]
}
```

`models` is the full list of known model IDs for that provider (used in `data/static_models.json`). `popular_models` is the short list shown in the README. You can omit `models` if you only know a few IDs; put those in `popular_models`.

Categories: `Frontier`, `IaaS`, `Sovereign / Cloud`, `Gateway`, `Aggregator`, `OAuth`, `Web Cookie`, `No-auth`, `Search`, `Audio`, `Image / Video`, `Cloud Agent`, `Embeddings`, `Specialized`, `Local`.

That single file is the whole change. Do not regenerate the README, do not edit `data/providers.json`, and do not run `scripts/sync_models.py` in a provider PR.

To preview locally after adding a file:

```bash
python scripts/validate.py
python scripts/build.py
python llm_lookup.py new-provider --models
```

You still should not commit the files that `scripts/build.py` or `scripts/generate_readme.py` rewrite (`README.md`, `data/providers.json`, `data/static_models.json`, `data/id_map.json`).

## Auto-merge

PRs that only add new files under `data/providers/*.json`, and that pass the validate check, are squash-merged automatically. Edits to an existing provider file are auto-merged only if you are the GitHub user who originally added that file. Any PR that changes other paths, deletes or renames a provider, or edits someone else's provider stays open for manual review.

New providers receive the next numeric `id` (`max + 1`) and are appended at the end of `data/providers.json`. In the README they appear at the end of their category table, not at the bottom of the page.

## MCP server

The MCP server lives in [`mcp/`](../mcp/). It reads the generated `data/*.json` from `main`, so a merged provider appears in the MCP tools without a new npm release. The MCP section of the README comes from `scripts/templates/mcp_section.md`. Edit that file, not `README.md`. Changes under `mcp/` are checked by the **MCP server CI** workflow and are never auto-merged.

## PR checklist

- Official website and a verified `api_base_url`
- At least one real model ID
- Correct `category` and `openai_compatible`
- No API keys or `.env` files
- Filename is `data/providers/<slug>.json` and matches `slug`
- No `id` field
