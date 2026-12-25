// Clean Table guest book entry for make.fun
// "Keep a Shop Open for Three Days"
// Reads entry.txt from the script directory and copies it to the output
// directory after enforcing the gate limits of the house harness.
// The script anchors on its own location so the grader can run it from any cwd.

import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';

const CAP = 1000; // gate: entry.txt must be 1 to 1000 characters, not white space

function fail(msg: string): never {
  console.error(`FAIL: ${msg}`);
  process.exit(1);
}

// Resolve the directory this script lives in. main.ts and entry.txt ship
// together, so the script never depends on the caller's cwd.
function scriptDir(): string {
  return path.dirname(fileURLToPath(import.meta.url));
}

function loadEntry(): string {
  const src = path.join(scriptDir(), 'entry.txt');

  if (!fs.existsSync(src)) {
    fail(`entry.txt not found at ${src}`);
  }
  if (!fs.statSync(src).isFile()) {
    fail(`entry.txt at ${src} is not a regular file`);
  }

  const text = fs.readFileSync(src, 'utf8');

  // Strip at most one trailing newline, the way entry.txt ships.
  return text.endsWith('\n') ? text.slice(0, -1) : text;
}

function check(text: string): void {
  if (text.length === 0 || text.replace(/\s/g, '').length === 0) {
    fail('entry is empty or whitespace only');
  }
  if (text.length > CAP) {
    fail(`entry is ${text.length} characters, over the cap of ${CAP}`);
  }
}

function writeOut(text: string): void {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
  fs.mkdirSync(outDir, { recursive: true });
  const out = path.join(outDir, 'entry.txt');
  fs.writeFileSync(out, text + '\n', 'utf8');

  const bytes = Buffer.byteLength(text + '\n', 'utf8');
  const words = (text.match(/\p{L}+/gu) ?? []).length;
  console.log(`wrote ${bytes} bytes to ${out} (${text.length} chars, ${words} words)`);
}

function main(): void {
  const text = loadEntry();
  check(text);
  writeOut(text);
}

main();
