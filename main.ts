// Funniest Sign on a Haunted Server Room Door
// One line, 80 code points: a sign a ghost would tape to the server room door.
// The joke is the collision of IT life and the supernatural: the ghost is
// treated like a long-running process with uptime, and rebooting it is the
// one thing you must never do.
//
// The sign is assembled from named parts so the voice stays sign-like:
// a warning in capitals, then the reason, then the ghost's own preference.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const PARTS = {
  // The order on the door, in capitals like every real warning sign.
  warning: "DO NOT REBOOT THE GHOST.",
  // The reason: the ghost is a process with uptime, not a spook in a sheet.
  reason: "It has been uptime since 1987",
  // The punch: the ghost has a preference, and it is staying up.
  punchline: "and it likes it that way.",
} as const;

interface GateReport {
  codePoints: number;
  lines: number;
  sha256: string;
}

function buildEntry(): string {
  return `${PARTS.warning} ${PARTS.reason} ${PARTS.punchline}`;
}

function validateEntry(text: string): GateReport {
  const codePoints = [...text].length;
  const lines = text.trim().split(/\n/).length;
  if (codePoints < 1 || codePoints > 120) {
    throw new Error(`entry must be 1-120 characters, got ${codePoints}`);
  }
  if (text.trim().length === 0) {
    throw new Error("entry must not be only white space");
  }
  if (lines !== 1) {
    throw new Error("entry must be a single line");
  }
  return {
    codePoints,
    lines,
    sha256: createHash("sha256").update(text, "utf8").digest("hex"),
  };
}

function verifyWritten(outPath: string, expected: string): string {
  const written = readFileSync(outPath, "utf8");
  if (written !== expected) {
    throw new Error("written entry does not match");
  }
  return createHash("sha256").update(written, "utf8").digest("hex");
}

function main(): void {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const entry = buildEntry();
  const report = validateEntry(entry);
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, entry, "utf8");
  const sha256 = verifyWritten(outPath, entry);
  if (sha256 !== report.sha256) {
    throw new Error("sha256 mismatch after write");
  }
  console.log(
    `gate passes: ${report.codePoints} characters, ${report.lines} line, sha256 ${sha256}`,
  );
  console.log(`verified: ${JSON.stringify(entry)}`);
}

main();
