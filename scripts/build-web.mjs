// Assembles the Capacitor web directory (www/) from the plain web app. The app
// is vanilla HTML/CSS/ES modules, so "building" is just copying the runtime
// assets into a clean folder that Capacitor can sync into the native projects.
// No bundler, no transforms — the exact same files that run in the browser.
import { rm, mkdir, cp, readdir, stat } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const www = join(root, "www");

const ENTRIES = ["index.html", "sandbox.html", "src"];

await rm(www, { recursive: true, force: true });
await mkdir(www, { recursive: true });

for (const entry of ENTRIES) {
  await cp(join(root, entry), join(www, entry), { recursive: true });
}

// Report what was assembled so the build output is honest and inspectable.
async function countFiles(dir) {
  let count = 0;
  for (const name of await readdir(dir)) {
    const full = join(dir, name);
    const info = await stat(full);
    count += info.isDirectory() ? await countFiles(full) : 1;
  }
  return count;
}

console.log(`web build: copied ${ENTRIES.join(", ")} -> www/ (${await countFiles(www)} files)`);
