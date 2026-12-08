// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { observeVisibility } from "../lib/visibility.ts";
import { flipSweep, growthSweep, paintCells, windowAt, type Sweep } from "./animation.ts";
import { RULE, flip, grow } from "./rule.ts";
import { AUTOMATON, layout, type Layout } from "./settings.ts";

/** Set when the band has grown once in this tab; later page views show it grown at once. */
const GROWN_KEY = "automaton";
/** Sharper than this costs memory and fill rate without a visible gain, as in the hero. */
const MAX_PIXEL_RATIO = 2;
/** Start by then even if the browser never seems idle. */
const IDLE_TIMEOUT_MS = 1000;
const WHITE = [255, 255, 255] as const;

/**
 * idle: before the band is drawn; running: growing on screen; paused: growing but off screen;
 * done: grown and still; still: shows the build-time still, because this browser cannot animate.
 */
export type BandState = "idle" | "running" | "paused" | "done" | "still";

function grownBefore(): boolean {
  try {
    return sessionStorage.getItem(GROWN_KEY) === "grown";
  } catch {
    return false;
  }
}

function rememberGrown(): void {
  try {
    sessionStorage.setItem(GROWN_KEY, "grown");
  } catch {
    // Storage throws in some private windows; the band then grows on every page view.
  }
}

/** Calls `callback` once the page has loaded and the browser has time. Returns the cancel. */
function afterLoadWhenIdle(callback: () => void): () => void {
  let cancelIdle: () => void = () => undefined;
  const onLoad = () => {
    // Safari has no requestIdleCallback; there a timeout after the load event comes closest.
    const idle = window as Partial<Pick<Window, "requestIdleCallback">>;
    if (idle.requestIdleCallback) {
      const handle = window.requestIdleCallback(callback, { timeout: IDLE_TIMEOUT_MS });
      cancelIdle = () => {
        window.cancelIdleCallback(handle);
      };
    } else {
      const handle = window.setTimeout(callback, 0);
      cancelIdle = () => {
        window.clearTimeout(handle);
      };
    }
  };
  if (document.readyState === "complete") onLoad();
  else window.addEventListener("load", onLoad, { once: true });
  return () => {
    window.removeEventListener("load", onLoad);
    cancelIdle();
  };
}

/**
 * Draws and grows the band once the page has loaded and the browser is idle, so it never competes
 * with loading the page; until then the band shows its first cell. Where the browser cannot
 * animate elements it shows the still at once. Returns the function that stops everything.
 */
export function startAutomaton(
  stage: HTMLElement,
  onState: (state: BandState) => void,
): () => void {
  if (!("animate" in Element.prototype)) {
    onState("still");
    return () => undefined;
  }
  let stop: () => void = () => undefined;
  const cancel = afterLoadWhenIdle(() => {
    stop = run(stage, onState);
  });
  return () => {
    cancel();
    stop();
  };
}

/** A window element that clips a canvas the size of the band; see windowAt(). */
interface Layer {
  readonly outer: HTMLElement;
  readonly canvas: HTMLCanvasElement;
  readonly context: CanvasRenderingContext2D;
}

function makeLayer(stage: HTMLElement, name: string): Layer | null {
  const outer = document.createElement("div");
  outer.className = `automaton-layer automaton-${name}`;
  const canvas = document.createElement("canvas");
  outer.append(canvas);
  stage.append(outer);
  const context = canvas.getContext("2d");
  return context ? { outer, canvas, context } : null;
}

/**
 * Animates a layer's window from the sweep's first edge to its last, a column per step. After
 * `sweep` comes an optional hold and fade of the whole layer. Fill "backwards" shows the first
 * frame while the animation is paused before it starts; afterwards the stylesheet applies again.
 */
function animateWindow(layer: Layer, width: number, sweep: Sweep, hold = 0, fade = 0): Animation[] {
  const total = sweep.seconds + hold + fade;
  const swept = sweep.seconds / total;
  const held = (sweep.seconds + hold) / total;
  const first = windowAt(width, sweep.from);
  const last = windowAt(width, sweep.to);
  const steps = `steps(${String(sweep.steps)}, end)`;
  const timing: KeyframeAnimationOptions = { duration: total * 1000, fill: "backwards" };
  return [
    layer.outer.animate(
      [
        { offset: 0, transform: first.outer, opacity: 1, easing: steps },
        { offset: swept, transform: last.outer, opacity: 1 },
        { offset: held, transform: last.outer, opacity: 1 },
        { offset: 1, transform: last.outer, opacity: fade > 0 ? 0 : 1 },
      ],
      timing,
    ),
    layer.canvas.animate(
      [
        { offset: 0, transform: first.inner, easing: steps },
        { offset: swept, transform: last.inner },
        { offset: 1, transform: last.inner },
      ],
      timing,
    ),
  ];
}

function cancelAll(animations: readonly Animation[]): void {
  for (const animation of animations) animation.cancel();
}

/**
 * Computes Rule 30 for the band, paints it once into the layers and grows it with animations the
 * compositor runs: nothing is drawn again while it grows. A click on the grown band flips a cell
 * and shows, in a third layer, the cells that change. Returns the function that removes it all.
 */
function run(stage: HTMLElement, onState: (state: BandState) => void): () => void {
  const layers = [makeLayer(stage, "steady"), makeLayer(stage, "glow"), makeLayer(stage, "flip")];
  const [steady, glow, changes] = layers;
  const removeLayers = () => {
    for (const element of stage.querySelectorAll(".automaton-layer")) element.remove();
  };
  if (!steady || !glow || !changes) {
    removeLayers();
    onState("still");
    return () => undefined;
  }

  let state: BandState = "idle";
  const report = (next: BandState) => {
    if (next === state) return;
    state = next;
    if (next === "done") rememberGrown();
    onState(next);
  };

  let size = { width: 0, height: 0, ratio: 1 };
  let geometry: Layout = layout(1, 1, 1);
  let rows: Uint8Array[] = [];
  let growth: Animation[] = [];
  let flipping: Animation[] = [];
  let onScreen = false;
  const glowWidth = () => (AUTOMATON.glow * geometry.pitch) / size.ratio;

  const paint = () => {
    const { width, height } = stage.getBoundingClientRect();
    size = { width, height, ratio: Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO) };
    geometry = layout(width, height, size.ratio);
    rows = grow(RULE, geometry.generations, geometry.margin);
    for (const { canvas } of [steady, glow, changes]) {
      canvas.width = geometry.width;
      canvas.height = geometry.height;
    }
    paintCells(steady.context, geometry, rows, 0, WHITE);
    glow.context.drawImage(steady.canvas, 0, 0);
    // Set through the CSSOM, which the CSP allows, not as a style attribute, which it blocks.
    glow.outer.style.width = `${String(glowWidth())}px`;
  };

  const sync = () => {
    const playing = onScreen && document.visibilityState === "visible";
    for (const animation of [...growth, ...flipping]) {
      if (playing) animation.play();
      else animation.pause();
    }
    if (growth.length > 0) report(playing ? "running" : "paused");
  };

  const grown = () => {
    cancelAll(growth);
    growth = [];
    report("done");
  };

  paint();
  if (grownBefore()) {
    report("done");
  } else {
    const sweep = growthSweep(geometry, size.ratio);
    growth = [
      ...animateWindow(steady, size.width, sweep),
      ...animateWindow(glow, glowWidth(), sweep),
    ];
    // A cancelled animation rejects its promise; that is a stop, not an error.
    growth[0]?.finished.then(grown, () => undefined);
    sync();
  }

  const onClick = (event: MouseEvent) => {
    if (state !== "done") return;
    const box = stage.getBoundingClientRect();
    const x = (event.clientX - box.left) * size.ratio;
    const y = (event.clientY - box.top) * size.ratio;
    const generation = Math.floor((x - geometry.apexX) / geometry.pitch);
    const row = Math.floor((y - geometry.centreY) / geometry.pitch);
    const first = rows[0];
    if (!first || generation < 0 || generation >= geometry.generations - 1) return;
    if (Math.abs(row) > geometry.margin) return;
    cancelAll(flipping);
    const changed = flip(RULE, rows, generation, (first.length - 1) / 2 + row);
    changes.context.clearRect(0, 0, geometry.width, geometry.height);
    paintCells(changes.context, geometry, changed, generation, AUTOMATON.flipColour);
    const { holdSeconds, fadeSeconds } = AUTOMATON.flip;
    const sweep = flipSweep(geometry, size.ratio, generation);
    flipping = animateWindow(changes, size.width, sweep, holdSeconds, fadeSeconds);
    sync();
  };
  stage.addEventListener("click", onClick);

  const resize = new ResizeObserver(() => {
    const { width, height } = stage.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO);
    if (width === size.width && height === size.height && ratio === size.ratio) return;
    // A new size is a new layout; the band then shows grown rather than growing again.
    cancelAll(flipping);
    flipping = [];
    paint();
    grown();
  });
  resize.observe(stage);
  const stopObserving = observeVisibility(stage, (visible) => {
    onScreen = visible;
    sync();
  });
  document.addEventListener("visibilitychange", sync);

  return () => {
    cancelAll([...growth, ...flipping]);
    resize.disconnect();
    stopObserving();
    document.removeEventListener("visibilitychange", sync);
    stage.removeEventListener("click", onClick);
    removeLayers();
  };
}
