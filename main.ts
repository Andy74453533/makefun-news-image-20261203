// The World Today — news-image-20261203 entry runner.
//
// Copies the entry picture (entry.png, sitting next to this file) into the
// output directory given by $MAKEFUN_OUTPUT_DIR (default /output), creating
// that directory when it does not exist yet.
//
// Before and after the copy the picture is checked against the competition
// gate limits: it must be a PNG or JPEG, no larger than 1 MiB (1,048,576
// bytes), and no bigger than 1024 x 1024 pixels. Every violated limit is
// reported on stderr.
//
// Exit behavior: exit 0 when every limit passes. When any limit is violated
// the program still copies the file first (so an output always exists) and
// then exits non-zero, so a bad entry fails loudly instead of slipping
// through silently.
//
// Node 22, standard library only.

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_BYTES = 1_048_576; // 1 MiB
const MAX_SIDE = 1024; // pixels, either side
const SOURCE_NAME = "entry.png";

const here = dirname(fileURLToPath(import.meta.url));
const sourcePath = join(here, SOURCE_NAME);
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const destPath = join(outDir, SOURCE_NAME);

type PictureKind = "png" | "jpeg" | "other";

function sniffKind(bytes: Buffer): PictureKind {
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e &&
    bytes[3] === 0x47 && bytes[4] === 0x0d && bytes[5] === 0x0a &&
    bytes[6] === 0x1a && bytes[7] === 0x0a
  ) {
    return "png";
  }
  if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xd8) {
    return "jpeg";
  }
  return "other";
}

// PNG stores width/height as big-endian uint32 at offsets 16 and 20
// (8-byte signature, 4-byte chunk length, 4-byte "IHDR" tag).
function pngSize(bytes: Buffer): { width: number; height: number } | null {
  if (bytes.length < 24 || bytes.toString("ascii", 12, 16) !== "IHDR") {
    return null;
  }
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

// JPEG stores dimensions in a Start-Of-Frame segment (SOF0/SOF2 and
// siblings). Walk the marker stream until one is found.
function jpegSize(bytes: Buffer): { width: number; height: number } | null {
  let pos = 2; // skip the SOI marker
  while (pos + 9 < bytes.length) {
    if (bytes[pos] !== 0xff) {
      pos += 1;
      continue;
    }
    const marker = bytes[pos + 1];
    if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      pos += 2;
      continue;
    }
    if (marker === 0xda) {
      return null; // start of scan: no SOF before the image data
    }
    const segmentLen = bytes.readUInt16BE(pos + 2);
    const isSof =
      (marker >= 0xc0 && marker <= 0xcf) &&
      marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
    if (isSof) {
      return {
        height: bytes.readUInt16BE(pos + 5),
        width: bytes.readUInt16BE(pos + 7),
      };
    }
    pos += 2 + segmentLen;
  }
  return null;
}

function measure(bytes: Buffer): { kind: PictureKind; width: number | null; height: number | null } {
  const kind = sniffKind(bytes);
  let dims: { width: number; height: number } | null = null;
  if (kind === "png") dims = pngSize(bytes);
  if (kind === "jpeg") dims = jpegSize(bytes);
  return { kind, width: dims?.width ?? null, height: dims?.height ?? null };
}

// Returns one message per violated limit, or an empty list when the
// picture is within every limit.
function gateViolations(label: string, bytes: Buffer): string[] {
  const problems: string[] = [];
  const { kind, width, height } = measure(bytes);
  if (kind === "other") {
    problems.push(`${label}: not a PNG or JPEG image`);
    return problems; // without a known format there is nothing more to measure
  }
  if (bytes.length > MAX_BYTES) {
    problems.push(`${label}: file is ${bytes.length} bytes, over the ${MAX_BYTES} byte limit`);
  }
  if (width === null || height === null) {
    problems.push(`${label}: could not read ${kind.toUpperCase()} dimensions`);
    return problems;
  }
  if (width > MAX_SIDE || height > MAX_SIDE) {
    problems.push(`${label}: image is ${width}x${height}, over the ${MAX_SIDE}x${MAX_SIDE} limit`);
  }
  return problems;
}

const sourceBytes = readFileSync(sourcePath);

const failures = new Set<string>();
for (const problem of gateViolations("source entry.png", sourceBytes)) {
  failures.add(problem);
}

mkdirSync(outDir, { recursive: true });
copyFileSync(sourcePath, destPath);

// Re-check the file that actually landed in the output directory.
const copiedBytes = readFileSync(destPath);
for (const problem of gateViolations("output entry.png", copiedBytes)) {
  failures.add(problem);
}

if (failures.size > 0) {
  for (const problem of failures) {
    console.error(problem);
  }
  console.error(`entry.png failed ${failures.size} gate limit(s); copied anyway, exiting 1`);
  process.exit(1);
}

console.log(`entry.png copied to ${destPath} (${copiedBytes.length} bytes, within all gate limits)`);
