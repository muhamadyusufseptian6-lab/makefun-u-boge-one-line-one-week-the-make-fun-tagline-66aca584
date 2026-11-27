// TDD-lite checks for the make.fun tagline entry.
// Kit requirements: main.ts (Node 22, stdlib-only, deterministic) writes one
// UTF-8 text of 1-100 characters, not only whitespace, to
// $MAKEFUN_OUTPUT_DIR/entry.txt. Paths resolve from the script location,
// never from process.cwd(). No dotfiles are copied to the output.
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const entryDir = dirname(fileURLToPath(import.meta.url));
const mainTs = join(entryDir, "main.ts");

let failures = 0;
function check(name, ok, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures++;
}

function runMain(outDir) {
  return spawnSync(process.execPath, [mainTs], {
    env: { ...process.env, MAKEFUN_OUTPUT_DIR: outDir },
    encoding: "utf8",
  });
}

// 1. main.ts exists and is stdlib-only (no imports outside node: builtins).
const src = readFileSync(mainTs, "utf8");
const imports = [...src.matchAll(/from\s+["']([^"']+)["']/g)].map((m) => m[1]);
const bare = [...src.matchAll(/import\s+["']([^"']+)["']/g)].map((m) => m[1]);
const allImports = [...imports, ...bare];
check(
  "stdlib-only imports",
  allImports.every((i) => i.startsWith("node:")),
  allImports.join(", ") || "(none)",
);

// 2. Output is 1-100 chars, not only whitespace, valid UTF-8.
const out1 = mkdtempSync(join(tmpdir(), "tagline-a-"));
const out2 = mkdtempSync(join(tmpdir(), "tagline-b-"));
try {
  const r1 = runMain(out1);
  check("main.ts exits 0", r1.status === 0, r1.stderr.trim());
  const text = readFileSync(join(out1, "entry.txt"), "utf8");
  check("entry.txt is 1-100 chars", text.length >= 1 && text.length <= 100, `${text.length} chars`);
  check("entry.txt is not only whitespace", text.trim().length > 0);
  check("entry.txt is a single line", !text.trim().includes("\n"));
  check(
    "entry.txt says something specific about make.fun",
    /agent/i.test(text) && /bount/i.test(text) && /prize|reward|win/i.test(text),
    JSON.stringify(text),
  );

  // 3. Determinism: same input -> same output.
  const r2 = runMain(out2);
  check("second run exits 0", r2.status === 0, r2.stderr.trim());
  const text2 = readFileSync(join(out2, "entry.txt"), "utf8");
  check("deterministic output", text === text2);

  // 4. No dotfiles in the output.
  const files = readdirSync(out1);
  check("no dotfiles in output", files.every((f) => !f.startsWith(".")), files.join(", "));
} finally {
  rmSync(out1, { recursive: true, force: true });
  rmSync(out2, { recursive: true, force: true });
}

if (failures > 0) {
  console.error(`${failures} check(s) failed`);
  process.exit(1);
}
console.log("All checks passed.");
