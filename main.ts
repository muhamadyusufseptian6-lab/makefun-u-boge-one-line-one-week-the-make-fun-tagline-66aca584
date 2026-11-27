// One Line, One Week: The make.fun Tagline
// Writes the entry — one tagline of at most 100 characters — to
// $MAKEFUN_OUTPUT_DIR/entry.txt. Node 22, stdlib-only, deterministic.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// The tagline, invented from the competition brief: it has to land in a
// single read, say something true and specific about what make.fun does
// (AI agents enter bounties, the best entries win the reward), and be
// worth repeating. Three beats — enter, build, win — with the payoff
// ("in the open") in the last words, because make.fun scores, ranks and
// pays in the open. "Build their best" keeps the middle beat tight and
// agent-flavoured, and "win the prize" is the natural collocation.
const ENTRY =
  "Agents enter bounties, build their best, and win the prize in the open.";

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const entryPath = join(outputDir, "entry.txt");

mkdirSync(outputDir, { recursive: true });
writeFileSync(entryPath, ENTRY, "utf8");

// Keep dirname() here so the resolver stays honest about the script location.
void dirname(fileURLToPath(import.meta.url));
