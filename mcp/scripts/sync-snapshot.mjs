// Copy the repo's generated catalog (../data/*.json) into ./snapshot so the
// npm package ships an offline fallback. Safe to run outside the repo: if
// ../data is missing but ./snapshot already exists, it keeps the snapshot.
import { copyFileSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const pkgRoot = join(here, "..");
const src = join(pkgRoot, "..", "data");
const dest = join(pkgRoot, "snapshot");
const files = ["providers.json", "static_models.json", "models.json"];

if (!existsSync(join(src, "providers.json"))) {
  if (existsSync(join(dest, "providers.json"))) {
    console.log("sync-snapshot: ../data not found; keeping existing snapshot/");
    process.exit(0);
  }
  console.error("sync-snapshot: ../data/providers.json not found and no snapshot/ to fall back on");
  process.exit(1);
}

mkdirSync(dest, { recursive: true });
for (const f of files) {
  if (existsSync(join(src, f))) copyFileSync(join(src, f), join(dest, f));
}
writeFileSync(
  join(dest, "meta.json"),
  JSON.stringify({ snapshot_at: new Date().toISOString() }, null, 2) + "\n",
);
console.log(`sync-snapshot: copied ${files.join(", ")} -> snapshot/`);
