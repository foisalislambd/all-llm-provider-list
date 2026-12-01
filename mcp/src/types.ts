export interface RawProvider {
  id: number;
  name: string;
  slug: string;
  aliases?: string[];
  category: string;
  website?: string;
  api_base_url?: string;
  popular_models?: string[];
  env_variable?: string | null;
  openai_compatible: boolean;
  notes?: string;
}

export interface LiveModelsEntry {
  provider_id?: number;
  provider_name?: string;
  category?: string;
  api_base_url?: string;
  models_endpoint?: string;
  count?: number;
  source?: string;
  updated_at?: string;
  models?: string[];
}

export interface Provider extends RawProvider {
  aliases: string[];
  popular_models: string[];
  env_variable: string | null;
  website: string;
  api_base_url: string;
  notes: string;
  /** Derived: api_base_url is a real http(s) URL you can point a client at. */
  has_base_url: boolean;
  /** Derived: base URL contains a placeholder such as <region>, <resource> or {id} you must fill in. */
  base_url_has_placeholders: boolean;
  /** Derived: hostnames of website and api_base_url. */
  domains: string[];
  /** Derived (heuristic from notes, name, and domain): e.g. "EU", "CN", "US", "JP", "KR", "RU", "Local". */
  regions: string[];
  /** Derived (heuristic): notes mention a free tier / free models, or the provider needs no key. */
  free_tier: boolean;
  /** Derived: runs on your own machine (Local category or localhost base URL). */
  local: boolean;
  /** Derived: an API key env var is listed. */
  requires_key: boolean;
  /** Merged model IDs from static_models.json, models.json (live sync), and popular_models. */
  models: string[];
  /** Where the model list came from. */
  models_source: string[];
  models_updated_at: string | null;
}

export type CatalogSource = "local" | "remote" | "disk-cache" | "snapshot";

export interface CatalogMeta {
  source: CatalogSource;
  origin: string;
  loaded_at: string;
  models_updated_at: string | null;
  provider_count: number;
  model_id_count: number;
  unique_model_ids: number;
  warnings: string[];
}
