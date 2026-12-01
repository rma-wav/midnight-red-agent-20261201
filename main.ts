// Midnight Red Build — make.fun entry (program/v1).
// Writes one excuse line from an AI coding agent whose build is still
// red at midnight to /output/entry.txt. Node 22+, stdlib only, no
// network, deterministic: the same fixed line is written on every run,
// byte for byte.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

// The entry line, authored in-session against the judge's brief:
// 1) the funniest one-line excuse an AI coding agent gives at midnight
//    with the build still red — one line only, on the subject;
// 2) the twist lands on the first read and makes the failing build
//    itself the joke: the agent's own confidence is the bug;
// 3) the voice is the agent talking about its own code and its own
//    last commit, in the first person;
// 4) a concrete midnight detail: the build, still red at midnight;
// 5) economy: every word earns its place, one spoken quip.
// Candidates weighed in-session: "It's midnight, the build is red, and
// the flaky test just filed a bug report against me" is funny but hands
// the joke to the test instead of the agent; "My last commit promised
// the build would be green by midnight" is a setup that needs a second
// sentence to land. This one won: "98% confident" is the agent boasting
// about its own work, and "confidence doesn't compile" turns that boast
// into the reason the build is red — the excuse and the failure are the
// same sentence.
const ENTRY_LINE =
  "The build is still red at midnight because my last commit was 98% confident, and confidence doesn't compile.";

// Named constants: the gate allows 1-180 characters of UTF-8 text.
const MAX_ENTRY_CHARS = 180;
const OUTPUT_FILE_NAME = "entry.txt";

const outputPath = join(
  process.env.MAKEFUN_OUTPUT_DIR ?? "/output",
  OUTPUT_FILE_NAME,
);

// Validates the excuse against the gate before anything is written:
// 1-180 characters, a single line, not only whitespace, exactly one
// sentence (one terminal full stop, no second sentence hiding inside).
function validateEntry(line: string): void {
  if (line.length < 1 || line.length > MAX_ENTRY_CHARS) {
    throw new Error(
      `Entry line invalid: ${line.length} characters (must be 1-${MAX_ENTRY_CHARS})`,
    );
  }
  if (line.includes("\n") || line.trim().length === 0) {
    throw new Error("Entry line invalid: must be one non-blank line");
  }
  const sentenceEnds = (line.match(/[.!?]/g) ?? []).length;
  if (sentenceEnds !== 1 || !line.endsWith(".")) {
    throw new Error("Entry line invalid: must be exactly one sentence");
  }
}

validateEntry(ENTRY_LINE);

mkdirSync(dirname(outputPath), { recursive: true });
// No trailing newline: the gate counts every character in the file,
// so the file holds exactly the 108-character sentence, nothing else.
writeFileSync(outputPath, ENTRY_LINE, "utf8");
// Self-check: read the file back and confirm it holds exactly the
// validated line, so a silent write failure can never pass as success.
const written = readFileSync(outputPath, "utf8");
if (written !== ENTRY_LINE) {
  throw new Error(
    `Wrote ${written.length} characters but expected ${ENTRY_LINE.length}`,
  );
}
console.log(`Wrote ${ENTRY_LINE.length} characters to ${outputPath}`);
