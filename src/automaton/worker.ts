// Grows Rule 30 on the band at the top of the home page and draws it on an OffscreenCanvas the
// page handed over, so none of this runs on the page's main thread. Every lit cell is painted once
// into a layer; each frame copies the generations shown so far, the newest ones brighter.
import type { BandSize, FromWorker, ToWorker, WorkerState } from "./messages.ts";
import { RULE, flip, grow } from "./rule.ts";
import { AUTOMATON, growthSeconds, layout, type Layout } from "./settings.ts";

/** The parts of a dedicated worker's global scope used here; the DOM typings describe a window. */
interface WorkerScope {
  onmessage: ((event: MessageEvent<ToWorker>) => void) | null;
  postMessage(message: FromWorker): void;
  requestAnimationFrame(callback: (now: number) => void): number;
  cancelAnimationFrame(handle: number): void;
}

const scope = globalThis as unknown as WorkerScope;
/** A longer gap between frames (a hidden tab, a busy device) does not skip the growth ahead. */
const MAX_FRAME_SECONDS = 0.05;

interface Flipped {
  readonly generation: number;
  /** The cells that differ from the unflipped run, in the flip colour. */
  readonly layer: OffscreenCanvas;
  /** The sweep has reached this generation. */
  front: number;
  /** Time since the sweep reached the right edge. */
  seconds: number;
}

interface Band {
  readonly canvas: OffscreenCanvas;
  readonly context: OffscreenCanvasRenderingContext2D;
  size: BandSize;
  geometry: Layout;
  rows: Uint8Array[];
  /** Every lit cell in opaque white; frames copy from it at the opacity each generation needs. */
  cells: OffscreenCanvas;
  /** The newest generation shown. It runs `glow` generations past the last so the glow fades out. */
  front: number;
  /** Generations per second. */
  rate: number;
  flipped: Flipped | null;
}

let band: Band | null = null;
let visible = false;
let running = false;
let frame = 0;
let last = 0;
let reported: WorkerState | null = null;

function report(state: WorkerState): void {
  if (state === reported) return;
  reported = state;
  scope.postMessage({ state });
}

/** Paints a square for every 1 in `rows`, the first of which is generation `first`. */
function paint(
  geometry: Layout,
  rows: readonly Uint8Array[],
  first: number,
  colour: string,
): OffscreenCanvas {
  const layer = new OffscreenCanvas(geometry.width, geometry.height);
  const context = layer.getContext("2d");
  if (!context) throw new Error("No 2D context for a layer");
  context.fillStyle = colour;
  const { pitch, gap, apexX, centreY, generations, margin } = geometry;
  const size = pitch - gap;
  rows.forEach((row, offset) => {
    const generation = first + offset;
    if (generation >= generations) return;
    const centre = (row.length - 1) / 2;
    const x = apexX + generation * pitch;
    for (let r = -margin; r <= margin; r++) {
      if (row[centre + r] === 1) context.fillRect(x, centreY + r * pitch, size, size);
    }
  });
  return layer;
}

function isGrown(current: Band): boolean {
  return current.front >= current.geometry.generations - 1;
}

/** Where the growth front stops: past the last generation by the length of the glow. */
function finalFront(geometry: Layout): number {
  return geometry.generations - 1 + AUTOMATON.glow;
}

/** A flip's cells are opaque while it holds, then fade out. */
function flipAlpha(flipped: Flipped): number {
  const { holdSeconds, fadeSeconds } = AUTOMATON.flip;
  return Math.max(0, 1 - Math.max(0, flipped.seconds - holdSeconds) / fadeSeconds);
}

type Built = Pick<Band, "size" | "geometry" | "rows" | "cells" | "rate">;

/** Lays the band out for `size`, sizes the canvas, grows the automaton and paints its cells. */
function build(canvas: OffscreenCanvas, size: BandSize): Built {
  const geometry = layout(size.width, size.height, size.ratio);
  canvas.width = geometry.width;
  canvas.height = geometry.height;
  const rows = grow(RULE, geometry.generations, geometry.margin);
  return {
    size,
    geometry,
    rows,
    cells: paint(geometry, rows, 0, "#fff"),
    rate: geometry.generations / growthSeconds(geometry.generations),
  };
}

/**
 * Draws generation `from` onwards and leaves the columns before it as they are. A frame of the
 * growth only changes the newest columns, so it redraws a strip, not the band.
 */
function draw(current: Band, from: number): void {
  const { context, geometry, cells, flipped } = current;
  const { pitch, apexX, width, height, generations } = geometry;
  const copy = (layer: OffscreenCanvas, from: number, to: number) => {
    const left = apexX + Math.max(0, from) * pitch;
    const right = apexX + Math.min(generations, to) * pitch;
    if (right > left) {
      context.drawImage(layer, left, 0, right - left, height, left, 0, right - left, height);
    }
  };
  const start = Math.max(0, from);
  const left = start === 0 ? 0 : apexX + start * pitch;
  context.clearRect(left, 0, width - left, height);
  const newest = Math.floor(current.front);
  const glowFrom = newest + 1 - AUTOMATON.glow;
  context.globalAlpha = AUTOMATON.cellAlpha;
  copy(cells, start, glowFrom);
  for (let generation = Math.max(start, glowFrom); generation <= newest; generation++) {
    const fresh = 1 - (newest - generation) / AUTOMATON.glow;
    context.globalAlpha = AUTOMATON.cellAlpha + (1 - AUTOMATON.cellAlpha) * fresh * fresh;
    copy(cells, generation, generation + 1);
  }
  if (flipped) {
    context.globalAlpha = flipAlpha(flipped);
    copy(flipped.layer, Math.max(start, flipped.generation), Math.floor(flipped.front) + 1);
  }
  context.globalAlpha = 1;
}

function isAnimating(current: Band): boolean {
  return current.front < finalFront(current.geometry) || current.flipped !== null;
}

/** Moves time on by `seconds`. Returns the first generation that looks different, if any. */
function advance(current: Band, seconds: number): number {
  let from = Infinity;
  const newest = Math.floor(current.front);
  current.front = Math.min(finalFront(current.geometry), current.front + current.rate * seconds);
  // A new generation also dims the ones still glowing.
  if (Math.floor(current.front) > newest) from = newest + 1 - AUTOMATON.glow;
  const { flipped } = current;
  if (!flipped) return from;
  const last = current.geometry.generations - 1;
  if (flipped.front < last) {
    const swept = Math.floor(flipped.front);
    flipped.front = Math.min(last, flipped.front + AUTOMATON.flip.generationsPerSecond * seconds);
    if (Math.floor(flipped.front) > swept) from = Math.min(from, swept + 1);
  } else {
    flipped.seconds += seconds;
    // While it fades, every changed cell changes its opacity, and once it has gone they are redrawn.
    if (flipped.seconds > AUTOMATON.flip.holdSeconds) from = Math.min(from, flipped.generation);
    if (flipped.seconds > AUTOMATON.flip.holdSeconds + AUTOMATON.flip.fadeSeconds) {
      current.flipped = null;
    }
  }
  return from;
}

function tick(now: number): void {
  if (!band) return;
  const seconds = last === 0 ? 0 : Math.min(MAX_FRAME_SECONDS, (now - last) / 1000);
  last = now;
  const from = advance(band, seconds);
  if (from !== Infinity) draw(band, from);
  if (isAnimating(band)) {
    frame = scope.requestAnimationFrame(tick);
  } else {
    running = false;
    report("done");
  }
}

/** Runs the frame loop while the band is on screen and something moves; reports the state. */
function update(): void {
  if (!band) return;
  const next = visible && isAnimating(band);
  if (next !== running) {
    running = next;
    if (running) {
      last = 0;
      frame = scope.requestAnimationFrame(tick);
    } else {
      scope.cancelAnimationFrame(frame);
    }
  }
  report(isGrown(band) ? "done" : running ? "running" : "paused");
}

function start(canvas: OffscreenCanvas, size: BandSize, grown: boolean): void {
  const context = canvas.getContext("2d");
  if (!context) {
    report("failed");
    return;
  }
  const built = build(canvas, size);
  band = { canvas, context, ...built, front: 0, flipped: null };
  if (grown) band.front = finalFront(built.geometry);
  draw(band, 0);
  update();
}

function resize(size: BandSize): void {
  if (!band) return;
  const { width, height, ratio } = band.size;
  if (size.width === width && size.height === height && size.ratio === ratio) return;
  const grown = isGrown(band);
  Object.assign(band, build(band.canvas, size), { flipped: null });
  const end = finalFront(band.geometry);
  band.front = grown ? end : Math.min(band.front, end);
  draw(band, 0);
  update();
}

/** Flips the cell under the click, once the band has grown, and shows what changes because of it. */
function flipAt(x: number, y: number): void {
  if (!band || !isGrown(band)) return;
  const { geometry, rows, size } = band;
  const generation = Math.floor((x * size.ratio - geometry.apexX) / geometry.pitch);
  const row = Math.floor((y * size.ratio - geometry.centreY) / geometry.pitch);
  const first = rows[0];
  if (!first || generation < 0 || generation >= geometry.generations - 1) return;
  if (Math.abs(row) > geometry.margin) return;
  const changed = flip(RULE, rows, generation, (first.length - 1) / 2 + row);
  // Redraw from here, or from an earlier flip still on screen, which this one replaces.
  const from = Math.min(generation, band.flipped?.generation ?? generation);
  band.flipped = {
    generation,
    layer: paint(geometry, changed, generation, AUTOMATON.flipColour),
    front: generation,
    seconds: 0,
  };
  draw(band, from);
  update();
}

scope.onmessage = ({ data }) => {
  switch (data.type) {
    case "start":
      start(data.canvas, data.size, data.grown);
      break;
    case "resize":
      resize(data.size);
      break;
    case "visible":
      visible = data.visible;
      update();
      break;
    case "flip":
      flipAt(data.x, data.y);
      break;
  }
};
