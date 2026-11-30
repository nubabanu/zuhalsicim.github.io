/** What the page and the worker that draws the band say to each other. */

/** The band's size in CSS pixels and the device pixel ratio to draw at. */
export interface BandSize {
  readonly width: number;
  readonly height: number;
  readonly ratio: number;
}

export type ToWorker =
  | {
      readonly type: "start";
      readonly canvas: OffscreenCanvas;
      readonly size: BandSize;
      /** Grown earlier in this visit: draw the last frame at once instead of growing again. */
      readonly grown: boolean;
    }
  | { readonly type: "resize"; readonly size: BandSize }
  | { readonly type: "visible"; readonly visible: boolean }
  /** A click at this point of the band, in CSS pixels from its top left corner. */
  | { readonly type: "flip"; readonly x: number; readonly y: number };

/** running: growing on screen; paused: growing but off screen; done: grown and still. */
export type WorkerState = "running" | "paused" | "done" | "failed";

export interface FromWorker {
  readonly state: WorkerState;
}
