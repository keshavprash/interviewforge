import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const root = path.resolve("src");
const files = [];
const walk = (directory) => {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(fullPath);
    else if (/\.(?:js|mjs)$/.test(entry.name)) files.push(fullPath);
  }
};
walk(root);

for (const file of files) {
  const check = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
  assert.equal(check.status, 0, `${path.relative(root, file)} has invalid syntax:\n${check.stderr}`);
  const source = readFileSync(file, "utf8");
  const imports = source.matchAll(/(?:from\s+|import\s*\()(["'])(\.{1,2}\/[^"']+)\1/g);
  for (const match of imports) {
    const target = path.resolve(path.dirname(file), match[2]);
    assert.ok(existsSync(target), `${path.relative(root, file)} imports missing file ${match[2]}`);
  }
}

console.log(`Static checks passed for ${files.length} server source files.`);
