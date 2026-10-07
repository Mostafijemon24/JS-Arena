// One-time helper: downloads the Google Fonts woff2 subsets referenced in a
// css2 response and rewrites the CSS to local ./fonts/ paths so the app ships
// its own fonts and works fully offline (no CDN dependency). Run once; the
// results are committed into src/assets/fonts and src/styles/fonts.css.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const fontsDir = join(root, "src", "assets", "fonts");
await mkdir(fontsDir, { recursive: true });

const css = await readFile("/tmp/gfonts.css", "utf8");
const urlRe = /url\((https:\/\/fonts\.gstatic\.com\/[^)]+\.woff2)\)/g;
const map = new Map();
let m;
while ((m = urlRe.exec(css))) {
  const url = m[1];
  if (map.has(url)) continue;
  // Deterministic filename from the family slug + a short hash of the URL.
  const slug = (url.match(/\/s\/([a-z0-9]+)\//i)?.[1] || "font").toLowerCase();
  const hash = createHash("sha1").update(url).digest("hex").slice(0, 8);
  map.set(url, `${slug}-${hash}.woff2`);
}

let downloaded = 0;
for (const [url, name] of map) {
  const res = await fetch(url, {
    headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36" },
  });
  if (!res.ok) throw new Error(`failed ${url}: ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  await writeFile(join(fontsDir, name), buf);
  downloaded++;
}

// Rewrite CSS URLs to local relative paths (fonts.css lives in src/styles,
// fonts in src/assets/fonts).
let localCss = css;
for (const [url, name] of map) {
  localCss = localCss.split(url).join(`../assets/fonts/${name}`);
}
await writeFile(join(root, "src", "styles", "fonts.css"), localCss, "utf8");

console.log(`downloaded ${downloaded} font files; wrote src/styles/fonts.css`);
