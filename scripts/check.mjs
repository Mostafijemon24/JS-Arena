// Runs `node --check` on every .js file under src/ and tests/ as a fast syntax
// gate (mirrors the audit's module-validation step).
import { readdir, stat } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join, extname } from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const run = promisify(execFile);
const root = dirname(dirname(fileURLToPath(import.meta.url)));

async function walk(dir) {
  const out = [];
  for (const name of await readdir(dir)) {
    const full = join(dir, name);
    const info = await stat(full);
    if (info.isDirectory()) out.push(...await walk(full));
    else if (extname(full) === ".js") out.push(full);
  }
  return out;
}

const files = [...await walk(join(root, "src")), ...await walk(join(root, "tests"))];
let failed = 0;
for (const file of files) {
  try {
    await run(process.execPath, ["--check", file]);
  } catch (err) {
    failed++;
    console.error(`SYNTAX FAIL: ${file}\n${err.stderr || err.message}`);
  }
}
console.log(`node --check: ${files.length - failed}/${files.length} files OK`);
process.exit(failed ? 1 : 0);
