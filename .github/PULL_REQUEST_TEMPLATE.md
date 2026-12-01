## What does this PR do?

- [ ] Adds a new provider
- [ ] Updates an existing provider or its model list
- [ ] Something else (please describe)

## Provider PRs

Add or edit **only** `data/providers/<slug>.json`. Do not edit `README.md`, `data/providers.json`, `data/static_models.json`, `data/models.json`, or `data/id_map.json` — they are generated after merge. Do not include an `id` field; slugs are the identifier.

See [docs/contributing.md](docs/contributing.md) for the file template and categories.

## Checklist

- [ ] Official website and a verified `api_base_url`
- [ ] At least one real model ID in `popular_models` and/or `models`
- [ ] Correct `category` and `openai_compatible`
- [ ] No API keys or `.env` files
- [ ] Filename is `data/providers/<slug>.json` and matches the `slug` field
