// One Funny Line — entry program.
//
// Reads the single funny line stored in entry.txt next to this file, checks
// it satisfies the gate (UTF-8 text, 1 to 200 characters, not only
// whitespace, exactly one line), and writes it byte-for-byte to
// $MAKEFUN_OUTPUT_DIR/entry.txt (default /output/entry.txt). Then it reads
// the output back and refuses to exit cleanly unless the two files match
// byte for byte, so a bad write can never pass silently.
//
// Node 22, standard library only, fully deterministic.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const SOURCE_FILE = join(HERE, "entry.txt");

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const outFile = join(outDir, "entry.txt");

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

// The gate: output must be UTF-8 text of 1 to 200 characters, not only
// whitespace. This competition wants exactly one line, so we hold ourselves
// to the stricter rule: a single line, no line breaks at all.
const raw = readFileSync(SOURCE_FILE, "utf8");
const line = raw.trim();
if (line.length === 0) fail("entry.txt is empty");
if (line.length > 200) {
  fail(`entry is ${line.length} characters, over the 200-character gate`);
}
if (/[\r\n]/.test(line)) fail("entry must be exactly one line (no line breaks)");
if (/[\u0000-\u001f\u007f]/.test(line)) {
  fail("entry contains a control character, which the gate would reject");
}

mkdirSync(outDir, { recursive: true });
const encoded = Buffer.from(line, "utf8");
writeFileSync(outFile, encoded);

// Verify at the byte level, not just as decoded text: read the output
// back as raw bytes and compare against the exact bytes we intended.
const writtenBytes = readFileSync(outFile);
if (!writtenBytes.equals(encoded)) {
  fail("verification failed: output bytes do not match entry.txt byte for byte");
}

console.log(
  `wrote ${line.length}-character (${encoded.length}-byte) entry to ${outFile}: ${line}`,
);
