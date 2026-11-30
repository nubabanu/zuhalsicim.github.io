import { trustedWorkerUrl } from "../lib/trusted-types.ts";
import { observeVisibility } from "../lib/visibility.ts";
import type { BandSize, FromWorker, ToWorker, WorkerState } from "./messages.ts";
import workerUrl from "./worker?worker&url";

/** Set when the band has grown once in this tab; later page views show the last frame at once. */
const GROWN_KEY = "automaton";
/** Sharper than this costs fill rate without a visible gain, as in the hero. */
const MAX_PIXEL_RATIO = 2;
/** Start by then even if the browser never seems idle. */
const IDLE_TIMEOUT_MS = 1000;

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
 * Starts the band once the page has loaded and the browser is idle, so the worker never competes
 * with loading the page. Until then the band shows its first cell; where a canvas cannot go to a
 * worker it shows the still at once. Returns the function that stops everything.
 */
export function startAutomaton(
  stage: HTMLElement,
  onState: (state: BandState) => void,
): () => void {
  if (!("transferControlToOffscreen" in HTMLCanvasElement.prototype)) {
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

/**
 * Puts a canvas into `stage`, hands it to the worker that draws Rule 30 and tells the worker when
 * the band is on screen, resized or clicked. The page itself draws nothing. Returns the function
 * that stops the worker and removes the canvas.
 */
function run(stage: HTMLElement, onState: (state: BandState) => void): () => void {
  // A canvas can be handed to a worker once, so each start makes a new one.
  const canvas = document.createElement("canvas");
  canvas.className = "automaton-canvas";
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
