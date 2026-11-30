import { trustedWorkerUrl } from "../lib/trusted-types.ts";
import { observeVisibility } from "../lib/visibility.ts";
import type { BandSize, FromWorker, ToWorker, WorkerState } from "./messages.ts";
import workerUrl from "./worker?worker&url";

/** Set when the band has grown once in this tab; later page views show the last frame at once. */
const GROWN_KEY = "automaton";
/** Sharper than this costs fill rate without a visible gain, as in the hero. */
const MAX_PIXEL_RATIO = 2;

/** idle: before the worker's first frame; still: shows the build-time still, the worker cannot run. */
export type BandState = "idle" | Exclude<WorkerState, "failed"> | "still";

function sizeOf(element: Element): BandSize {
  const { width, height } = element.getBoundingClientRect();
  return { width, height, ratio: Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO) };
}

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

/**
 * Puts a canvas into `stage`, hands it to the worker that draws Rule 30 and tells the worker when
 * the band is on screen, resized or clicked. The page itself draws nothing. Returns the function
 * that stops the worker and removes the canvas.
 */
export function startAutomaton(
  stage: HTMLElement,
  onState: (state: BandState) => void,
): () => void {
  // A canvas can be handed to a worker once, so each start makes a new one.
  const canvas = document.createElement("canvas");
  canvas.className = "automaton-canvas";
  if (!("transferControlToOffscreen" in canvas)) {
    onState("still");
    return () => undefined;
  }
  stage.append(canvas);
  let worker: Worker;
  try {
    const offscreen = canvas.transferControlToOffscreen();
    worker = new Worker(trustedWorkerUrl(workerUrl), { type: "module", name: "automaton" });
    const start: ToWorker = {
      type: "start",
      canvas: offscreen,
      size: sizeOf(stage),
      grown: grownBefore(),
    };
    worker.postMessage(start, [offscreen]);
  } catch {
    canvas.remove();
    onState("still");
    return () => undefined;
  }
  const send = (message: ToWorker) => {
    worker.postMessage(message);
  };
  worker.addEventListener("message", ({ data }: MessageEvent<FromWorker>) => {
    if (data.state === "done") rememberGrown();
    onState(data.state === "failed" ? "still" : data.state);
  });
  worker.addEventListener("error", () => {
    onState("still");
  });

  const resize = new ResizeObserver(() => {
    send({ type: "resize", size: sizeOf(stage) });
  });
  resize.observe(stage);
  const stopObserving = observeVisibility(stage, (visible) => {
    send({ type: "visible", visible });
  });
  const onClick = (event: MouseEvent) => {
    const box = canvas.getBoundingClientRect();
    send({ type: "flip", x: event.clientX - box.left, y: event.clientY - box.top });
  };
  canvas.addEventListener("click", onClick);

  return () => {
    worker.terminate();
    resize.disconnect();
    stopObserving();
    canvas.removeEventListener("click", onClick);
    canvas.remove();
  };
}
