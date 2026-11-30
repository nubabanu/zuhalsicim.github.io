import { act, render, screen, waitFor } from "@testing-library/react";
import { StrictMode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { FromWorker, ToWorker } from "../automaton/messages.ts";
import { Automaton } from "./Automaton.tsx";

function prefersReducedMotion(reduce: boolean): void {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: reduce && query === "(prefers-reduced-motion: reduce)",
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }));
}

/** Stands in for the drawing worker: records what the page sends and can answer. */
class FakeWorker {
  static made: FakeWorker[] = [];
  readonly sent: ToWorker[] = [];
  terminated = false;
  private listener: ((event: { data: FromWorker }) => void) | undefined;

  constructor() {
    FakeWorker.made.push(this);
  }

  postMessage(message: ToWorker): void {
    this.sent.push(message);
  }

  addEventListener(type: string, listener: (event: { data: FromWorker }) => void): void {
    if (type === "message") this.listener = listener;
  }

  terminate(): void {
    this.terminated = true;
  }

  answer(data: FromWorker): void {
    this.listener?.({ data });
  }
}

/** A browser that can hand a canvas to a worker; jsdom lacks the APIs, so they are stubbed. */
function canHandOffCanvas(): void {
  FakeWorker.made = [];
  vi.stubGlobal("Worker", FakeWorker);
  // Observers that never report: size and visibility do not matter to these tests.
  const silent = () => undefined;
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe = silent;
      disconnect = silent;
    },
  );
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe = silent;
      unobserve = silent;
    },
  );
  Object.defineProperty(HTMLCanvasElement.prototype, "transferControlToOffscreen", {
    configurable: true,
    value: () => ({}),
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
  Reflect.deleteProperty(HTMLCanvasElement.prototype, "transferControlToOffscreen");
  sessionStorage.clear();
});

describe("Automaton", () => {
  it("with reduced motion starts nothing and keeps the still", () => {
    prefersReducedMotion(true);
    const { container } = render(<Automaton lang="en" />);
    expect(container.querySelector("canvas")).toBeNull();
    expect(container.querySelector(".automaton")?.getAttribute("data-band")).toBe("idle");
    expect(screen.getByRole("img").getAttribute("aria-label")).toMatch(/^Rule 30 grown/);
  });

  it("falls back to the still where a canvas cannot be handed to a worker", async () => {
    // jsdom's canvas has no transferControlToOffscreen, like a browser without OffscreenCanvas.
    prefersReducedMotion(false);
    const { container } = render(<Automaton lang="de" />);
    await waitFor(() => {
      expect(container.querySelector(".automaton")?.getAttribute("data-band")).toBe("still");
    });
    expect(container.querySelector("canvas")).toBeNull();
  });

  it("survives a remount: one canvas, one live worker, the first one stopped", () => {
    prefersReducedMotion(false);
    canHandOffCanvas();
    // StrictMode runs the effect, its cleanup and the effect again, as a remount would.
    const { container } = render(
      <StrictMode>
        <Automaton lang="en" />
      </StrictMode>,
    );
    expect(container.querySelectorAll("canvas")).toHaveLength(1);
    expect(FakeWorker.made).toHaveLength(2);
    expect(FakeWorker.made.map((worker) => worker.terminated)).toEqual([true, false]);
    expect(FakeWorker.made[1]?.sent[0]).toMatchObject({ type: "start", grown: false });
  });

  it("shows the worker's state and remembers a grown band for the tab", () => {
    prefersReducedMotion(false);
    canHandOffCanvas();
    const { container } = render(<Automaton lang="en" />);
    const worker = FakeWorker.made[0];
    act(() => {
      worker?.answer({ state: "running" });
    });
    expect(container.querySelector(".automaton")?.getAttribute("data-band")).toBe("running");
    act(() => {
      worker?.answer({ state: "done" });
    });
    expect(container.querySelector(".automaton")?.getAttribute("data-band")).toBe("done");
    expect(sessionStorage.getItem("automaton")).toBe("grown");
  });

  it("links its label to the section that explains it", () => {
    prefersReducedMotion(true);
    render(<Automaton lang="en" />);
    expect(screen.getByRole("link").getAttribute("href")).toBe("#rule-30");
  });
});
