// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { observeVisibility } from "../lib/visibility.ts";
import { CONTOUR, GAIN, contourAlpha, contourPosition } from "./contour.ts";
import { DROP, GRID_WIDTH, HERO_WAVE } from "./settings.ts";
import { WaveField } from "./wave.ts";

const STEPS_PER_FRAME = 2;
/** A drop falls on its own this often, so the field never goes still. */
const DROP_EVERY_MS = 2600;
/** Moving the pointer leaves a light trail of small drops, at most one per interval. */
const TRAIL = { amplitude: 0.16, radius: 1.6, everyMs: 40 };
/** Sharper than this costs fill rate without a visible gain. */
const MAX_PIXEL_RATIO = 2;

type Rgb = readonly [number, number, number];

interface Colours {
  readonly crest: Rgb;
  readonly trough: Rgb;
}

interface Renderer {
  draw(values: Float32Array, colours: Colours): void;
}

export type SimulationState = "running" | "paused";

function hexToRgb(hex: string): Rgb {
  const value = Number.parseInt(hex.trim().replace("#", ""), 16);
  return [((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255];
}

/** The theme's tokens, read again whenever the theme changes. */
function readColours(element: Element): Colours {
  const style = getComputedStyle(element);
  return {
    crest: hexToRgb(style.getPropertyValue("--accent")),
    trough: hexToRgb(style.getPropertyValue("--ink-3")),
  };
}

const VERTEX_SHADER = `#version 300 es
out vec2 uv;
void main() {
  // One triangle that covers the screen, with no vertex buffer.
  vec2 corner = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  uv = corner;
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`;

const FRAGMENT_SHADER = `#version 300 es
precision mediump float;
uniform sampler2D field;
uniform vec3 crest;
uniform vec3 trough;
in vec2 uv;
out vec4 colour;
const float LEVELS = ${CONTOUR.levels.toFixed(1)};
const float WIDTH = ${CONTOUR.width.toFixed(2)};
const float FILL = ${CONTOUR.fill.toFixed(2)};
const float QUIET = ${CONTOUR.quiet.toFixed(2)};
const float LOUD = ${CONTOUR.loud.toFixed(2)};
void main() {
  float u = texture(field, vec2(uv.x, 1.0 - uv.y)).r * 2.0 - 1.0;
  float magnitude = min(1.0, abs(u));
  float band = fract(magnitude * LEVELS);
  float width = max(fwidth(magnitude * LEVELS), 1e-4) * WIDTH;
  float onLine = 1.0 - smoothstep(0.0, width, min(band, 1.0 - band));
  float alpha = min(1.0, onLine * smoothstep(QUIET, LOUD, magnitude) + magnitude * FILL);
  colour = vec4((u >= 0.0 ? crest : trough) * alpha, alpha);
}`;

function compile(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("WebGL could not create a shader");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(shader) ?? "shader did not compile");
  }
  return shader;
}

/** The field goes to the GPU as one byte per cell; the shader draws the contours per pixel. */
function webgl(canvas: HTMLCanvasElement, width: number, height: number): Renderer | null {
  // Software WebGL would draw every pixel on the CPU; then the cheaper Canvas2D path runs instead.
  const gl = canvas.getContext("webgl2", {
    antialias: false,
    premultipliedAlpha: true,
    failIfMajorPerformanceCaveat: true,
  });
  if (!gl) return null;
  const program = gl.createProgram();
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  const crest = gl.getUniformLocation(program, "crest");
  const trough = gl.getUniformLocation(program, "trough");

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, width, height, 0, gl.RED, gl.UNSIGNED_BYTE, null);
  const bytes = new Uint8Array(width * height);

  return {
    draw(values, colours) {
      for (let at = 0; at < bytes.length; at++) {
        bytes[at] = 128 + Math.max(-127, Math.min(127, (values[at] ?? 0) * GAIN * 127));
      }
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, width, height, gl.RED, gl.UNSIGNED_BYTE, bytes);
      gl.uniform3fv(crest, colours.crest);
      gl.uniform3fv(trough, colours.trough);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

/** Without WebGL2: shade the grid on a small canvas and let the browser scale it up smoothly. */
function canvas2d(canvas: HTMLCanvasElement, width: number, height: number): Renderer | null {
  const target = canvas.getContext("2d");
  const grid = document.createElement("canvas");
  grid.width = width;
  grid.height = height;
  const context = grid.getContext("2d");
  if (!target || !context) return null;
  const image = context.createImageData(width, height);
  return {
    draw(values, { crest, trough }) {
      for (let at = 0; at < values.length; at++) {
        const u = (values[at] ?? 0) * GAIN;
        const here = contourPosition(u);
        const change =
          Math.abs(contourPosition((values[at + 1] ?? 0) * GAIN) - here) +
          Math.abs(contourPosition((values[at + width] ?? 0) * GAIN) - here);
        const [r, g, b] = u >= 0 ? crest : trough;
        const pixel = at * 4;
        image.data[pixel] = r * 255;
        image.data[pixel + 1] = g * 255;
        image.data[pixel + 2] = b * 255;
        image.data[pixel + 3] = contourAlpha(u, change) * 255;
      }
      context.putImageData(image, 0, 0);
      target.clearRect(0, 0, canvas.width, canvas.height);
      target.imageSmoothingEnabled = true;
      target.drawImage(grid, 0, 0, canvas.width, canvas.height);
    },
  };
}

/** Starts the wave field on `canvas`. Returns the function that stops it and frees its listeners. */
export function startHero(
  canvas: HTMLCanvasElement,
  onState: (state: SimulationState) => void,
): () => void {
  const height = Math.max(8, Math.round((GRID_WIDTH * canvas.clientHeight) / canvas.clientWidth));
  const wave = new WaveField(GRID_WIDTH, height, HERO_WAVE);
  const fit = () => {
    const ratio = Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO);
    canvas.width = Math.round(canvas.clientWidth * ratio);
    canvas.height = Math.round(canvas.clientHeight * ratio);
  };
  fit();
  const renderer = webgl(canvas, GRID_WIDTH, height) ?? canvas2d(canvas, GRID_WIDTH, height);
  if (!renderer) return () => undefined;
  let colours = readColours(canvas);

  const randomDrop = () => {
    const x = 1 + Math.random() * (GRID_WIDTH - 2);
    const y = 1 + Math.random() * (height - 2);
    wave.disturb(x, y, DROP.amplitude, DROP.radius);
  };
  const toGrid = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    return [
      ((event.clientX - box.left) / box.width) * GRID_WIDTH,
      ((event.clientY - box.top) / box.height) * height,
    ] as const;
  };

  let frame = 0;
  let lastDrop = 0;
  let lastTrail = 0;
  const tick = (now: number) => {
    if (now - lastDrop > DROP_EVERY_MS) {
      randomDrop();
      lastDrop = now;
    }
    for (let n = 0; n < STEPS_PER_FRAME; n++) wave.step();
    renderer.draw(wave.values, colours);
    frame = requestAnimationFrame(tick);
  };

  let onScreen = false;
  let running = false;
  const update = () => {
    const next = onScreen && document.visibilityState === "visible";
    if (next === running) return;
    running = next;
    if (running) frame = requestAnimationFrame(tick);
    else cancelAnimationFrame(frame);
    onState(running ? "running" : "paused");
  };

  const onMove = (event: PointerEvent) => {
    if (event.timeStamp - lastTrail < TRAIL.everyMs) return;
    lastTrail = event.timeStamp;
    const [x, y] = toGrid(event);
    wave.disturb(x, y, TRAIL.amplitude, TRAIL.radius);
  };
  const onDown = (event: PointerEvent) => {
    const [x, y] = toGrid(event);
    wave.disturb(x, y, DROP.amplitude, DROP.radius);
  };
  const recolour = () => {
    colours = readColours(canvas);
  };

  randomDrop();
  const resize = new ResizeObserver(fit);
  resize.observe(canvas);
  const theme = new MutationObserver(recolour);
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  const scheme = window.matchMedia("(prefers-color-scheme: dark)");
  scheme.addEventListener("change", recolour);
  canvas.addEventListener("pointermove", onMove, { passive: true });
  canvas.addEventListener("pointerdown", onDown, { passive: true });
  document.addEventListener("visibilitychange", update);
  const stopObserving = observeVisibility(canvas, (visible) => {
    onScreen = visible;
    update();
  });

  return () => {
    cancelAnimationFrame(frame);
    stopObserving();
    resize.disconnect();
    theme.disconnect();
    scheme.removeEventListener("change", recolour);
    canvas.removeEventListener("pointermove", onMove);
    canvas.removeEventListener("pointerdown", onDown);
    document.removeEventListener("visibilitychange", update);
  };
}
