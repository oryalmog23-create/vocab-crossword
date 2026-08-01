// One-off script to generate simple placeholder PNG icons (solid color + a light
// grid motif) for the PWA manifest. No image dependencies — hand-rolls a minimal PNG.
import { deflateSync } from "node:zlib";
import { writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(dirname, "../public/icons");
mkdirSync(outDir, { recursive: true });

const ACCENT = [0x3d, 0x5a, 0x80]; // matches --accent
const LIGHT = [0xf7, 0xf7, 0xfb];

function crc32(buf) {
  let table = crc32.table;
  if (!table) {
    table = crc32.table = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      table[n] = c >>> 0;
    }
  }
  let crc = 0xffffffff;
  for (const byte of buf) crc = table[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const typeBuf = Buffer.from(type, "ascii");
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

/** Draws a simple crossword-like motif: a rounded accent square with a lighter grid of cells. */
function drawIcon(size) {
  const raw = Buffer.alloc((size * 3 + 1) * size);
  const cellCount = 4;
  const margin = Math.round(size * 0.16);
  const cellSize = (size - margin * 2) / cellCount;
  const gap = Math.max(1, Math.round(size * 0.02));

  for (let y = 0; y < size; y++) {
    const rowStart = y * (size * 3 + 1);
    raw[rowStart] = 0; // no filter
    for (let x = 0; x < size; x++) {
      const px = rowStart + 1 + x * 3;
      let color = ACCENT;

      const inGrid = x >= margin && x < size - margin && y >= margin && y < size - margin;
      if (inGrid) {
        const cellX = Math.floor((x - margin) / cellSize);
        const cellY = Math.floor((y - margin) / cellSize);
        const withinCellX = (x - margin) % cellSize;
        const withinCellY = (y - margin) % cellSize;
        const isGapCell = (cellX + cellY) % 3 === 0;
        const nearEdge = withinCellX < gap || withinCellY < gap;
        if (!isGapCell && !nearEdge) color = LIGHT;
      }

      raw[px] = color[0];
      raw[px + 1] = color[1];
      raw[px + 2] = color[2];
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // color type: RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const idat = deflateSync(raw);

  return Buffer.concat([
    signature,
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

for (const size of [192, 512]) {
  writeFileSync(path.join(outDir, `icon-${size}.png`), drawIcon(size));
  console.log(`wrote icon-${size}.png`);
}

writeFileSync(path.join(outDir, "apple-touch-icon.png"), drawIcon(180));
console.log("wrote apple-touch-icon.png");
