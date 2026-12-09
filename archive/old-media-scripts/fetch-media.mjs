// Downloads every external photo/video the site uses into public/media/raw and records credits.
// Run: node web/scripts/fetch-media.mjs   (then node web/scripts/optimize-media.mjs)
//
// Sources: Pexels (Pexels License), Wikimedia Commons (CC licences, see credits), Poly Haven (CC0).
// Before launch: replace stock people/product shots with your own photography.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const manifest = JSON.parse(fs.readFileSync(path.join(root, "media-manifest.json"), "utf8"));
const out = path.join(root, "..", "media-raw");
fs.mkdirSync(out, { recursive: true });
const UA = "HoshithaLocalDev/1.0 (local prototype)";

const only = process.argv.slice(2);
let ok = 0;
for (const item of manifest) {
  if (only.length && !only.includes(item.id)) continue;
  const file = path.join(out, item.id + path.extname(new URL(item.url).pathname));
  if (fs.existsSync(file)) {
    ok++;
    continue;
  }
  process.stdout.write(`↓ ${item.id} … `);
  const r = await fetch(item.url, { headers: { "User-Agent": UA } });
  if (!r.ok) {
    console.log("FAILED", r.status);
    continue;
  }
  fs.writeFileSync(file, Buffer.from(await r.arrayBuffer()));
  console.log((fs.statSync(file).size / 1e6).toFixed(1) + " MB");
  ok++;
}
const credits = manifest.map(({ id, source, page, author, license, note }) => ({ id, source, page, author, license, note }));
fs.writeFileSync(path.join(root, "..", "public", "media", "CREDITS.json"), JSON.stringify(credits, null, 2));
console.log(`done: ${ok} files`);
