// Funniest Late Excuse: One Sentence, Judged — make.fun entry
//
// One original one-sentence excuse for walking into a meeting late.
// The joke is escalation: a stuck elevator, enough time passing for the
// stranded passengers to form a tiny society, and a deadpan punchline.
//
// The program enforces the bounty gate before and after writing:
// /output/entry.txt (or $MAKEFUN_OUTPUT) must hold UTF-8 text of 1 to 199
// characters, a single line, not only whitespace, with no trailing newline.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

// The entry line. Fresh for this bounty; not the line from any earlier entry.
const ENTRY =
  "Sorry I'm late \u2014 my elevator broke down between floors, and by the time maintenance arrived we'd elected a president and started a book club.";

const GATE = {
  minChars: 1,
  maxChars: 199,
  defaultOutput: "/output/entry.txt",
  outputFileName: "entry.txt",
} as const;

function abort(reason: string): never {
  console.error(`entry rejected: ${reason}`);
  process.exit(1);
}

function charCount(text: string): number {
  // Count Unicode code points so characters outside the BMP count once.
  return Array.from(text).length;
}

function assertGate(text: string): void {
  const n = charCount(text);
  if (n < GATE.minChars) abort("entry is empty");
  if (n > GATE.maxChars) {
    abort(`entry is ${n} characters, over the ${GATE.maxChars} limit`);
  }
  if (text.trim().length === 0) abort("entry is only whitespace");
  if (text.includes("\n") || text.includes("\r")) {
    abort("entry must be a single line");
  }
  if (text.endsWith("\n") || text.endsWith("\r")) {
    abort("entry must not end with a newline");
  }
}

function pickOutput(): string {
  const override = process.env.MAKEFUN_OUTPUT;
  if (override) {
    // The override may name the file itself or the directory holding it.
    return override.endsWith(".txt")
      ? resolve(override)
      : resolve(override, GATE.outputFileName);
  }
  const dir = process.env.MAKEFUN_OUTPUT_DIR;
  if (dir) return resolve(dir, GATE.outputFileName);
  return GATE.defaultOutput;
}

function run(): void {
  assertGate(ENTRY);

  const target = pickOutput();
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, ENTRY, "utf8");

  // Read the file back and gate it again, so a write that silently altered
  // the text (encoding, newline, truncation) fails here instead of shipping.
  const onDisk = readFileSync(target, "utf8");
  if (onDisk !== ENTRY) abort("written file differs from the entry line");
  assertGate(onDisk);

  console.log(`wrote ${target} (${charCount(ENTRY)} chars, valid)`);
}

run();
