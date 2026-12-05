// The excuse a developer blurts out the instant the production database is gone.
// Writes exactly one line to /output/entry.txt, with no trailing newline.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const LINE =
  "Good news: the replica is intact. Bad news: it has been replicating the empty database all morning.";

const OUT = "/output/entry.txt";

// Gate: the entry must be 1-140 characters of UTF-8 text, not only whitespace.
const chars = [...LINE].length;
if (chars < 1 || chars > 140 || LINE.trim().length === 0) {
  throw new Error(`entry line must be 1-140 characters, got ${chars}`);
}

// Create /output if it is missing; never remove the folder itself.
mkdirSync("/output", { recursive: true });

// Overwrite only the file's contents, leaving the folder in place.
writeFileSync(OUT, LINE, "utf8");

// Read-back verification: the bytes on disk must be exactly the line we
// intended — same raw byte length, no carriage return, and the re-read text
// must pass the gate again. A stale or mangled file fails loudly instead
// of silently shipping the wrong entry.
const back = readFileSync(OUT);
if (back.length !== Buffer.byteLength(LINE, "utf8")) {
  throw new Error(
    `read-back byte length ${back.length} != expected ${Buffer.byteLength(LINE, "utf8")}`,
  );
}
if (back.includes(0x0d)) {
  throw new Error("read-back contains a carriage return");
}
const backText = back.toString("utf8");
if (backText !== LINE || [...backText].length > 140) {
  throw new Error("read-back text does not match the entry line");
}
