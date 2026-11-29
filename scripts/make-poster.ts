// Renders the hero's still image with the same solver and shading as the live simulation, so
// visitors without JavaScript or with reduced motion see a real frame, not an illustration.
// The PNG holds only opacity; CSS uses it as a mask over the theme's accent colour.
import { writeFile } from "node:fs/promises";
import { crc32, deflateSync } from "node:zlib";
import { GAIN, contourAlpha, contourPosition } from "../src/sim/contour.ts";
import { DROP, GRID_WIDTH, HERO_WAVE } from "../src/sim/settings.ts";
import { WaveField } from "../src/sim/wave.ts";

const OUTPUT = "public/hero-poster.png";
/** The hero's shape on large screens (CSS aspect-ratio 5 / 2); smaller screens crop the sides. */
const GRID = { width: GRID_WIDTH, height: (GRID_WIDTH * 2) / 5 };
/** The poster is drawn at this many pixels per grid cell, so its lines stay sharp when scaled. */
const SCALE = 8;
const STEPS = 120;
/** Drop positions as fractions of the grid, chosen once by eye; fixed so every build is identical. */
const DROPS = [
  [0.24, 0.45, 20],
  [0.62, 0.6, 55],
  [0.86, 0.32, 90],
] as const;

const wave = new WaveField(GRID.width, GRID.height, HERO_WAVE);
for (let step = 0; step < STEPS; step++) {
  for (const [x, y, at] of DROPS) {
    if (at === step) wave.disturb(x * GRID.width, y * GRID.height, DROP.amplitude, DROP.radius);
  }
  wave.step();
}

/** Bilinear sample of the field between grid points. */
function sample(x: number, y: number): number {
  const i = Math.min(Math.floor(x), GRID.width - 2);
  const j = Math.min(Math.floor(y), GRID.height - 2);
  const fx = x - i;
  const fy = y - j;
  const at = (a: number, b: number) => wave.values[b * GRID.width + a] ?? 0;
  const top = at(i, j) * (1 - fx) + at(i + 1, j) * fx;
  const bottom = at(i, j + 1) * (1 - fx) + at(i + 1, j + 1) * fx;
  return top * (1 - fy) + bottom * fy;
}

const width = GRID.width * SCALE;
const height = GRID.height * SCALE;
const shaded = (x: number, y: number) =>
  sample((x / width) * (GRID.width - 1), (y / height) * (GRID.height - 1)) * GAIN;
// PNG grey + alpha, 8 bits each; every row starts with filter type 0.
const raw = Buffer.alloc(height * (1 + width * 2));
for (let y = 0; y < height; y++) {
  const row = y * (1 + width * 2);
  for (let x = 0; x < width; x++) {
    const u = shaded(x, y);
    const here = contourPosition(u);
    const change =
      Math.abs(contourPosition(shaded(x + 1, y)) - here) +
      Math.abs(contourPosition(shaded(x, y + 1)) - here);
    raw[row + 1 + x * 2] = 255;
    raw[row + 2 + x * 2] = Math.round(contourAlpha(u, change) * 255);
  }
}

function chunk(type: string, body: Buffer): Buffer {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(body.length);
  const typed = Buffer.concat([Buffer.from(type, "ascii"), body]);
  const checksum = Buffer.alloc(4);
  checksum.writeUInt32BE(crc32(typed));
  return Buffer.concat([length, typed, checksum]);
}

const header = Buffer.alloc(13);
header.writeUInt32BE(width, 0);
header.writeUInt32BE(height, 4);
header.writeUInt8(8, 8);
header.writeUInt8(4, 9);

await writeFile(
  OUTPUT,
  Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]),
);
