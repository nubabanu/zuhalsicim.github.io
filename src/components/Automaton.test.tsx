// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { act, render, screen, waitFor } from "@testing-library/react";
import { StrictMode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Automaton } from "./Automaton.tsx";

function prefersReducedMotion(reduce: boolean): void {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: reduce && query === "(prefers-reduced-motion: reduce)",
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }));
}

/** Stands in for a Web Animation: it records its state and finishes when told to. */
class FakeAnimation {
  static made: FakeAnimation[] = [];
  playState: "running" | "paused" | "idle" = "running";
  private resolve: (value: FakeAnimation) => void = () => undefined;
  private reject: (reason: Error) => void = () => undefined;
  readonly finished = new Promise<FakeAnimation>((resolve, reject) => {
    this.resolve = resolve;
    this.reject = reject;
  });

  constructor() {
    FakeAnimation.made.push(this);
    // As in browsers, a cancelled animation's rejected promise counts as handled.
    this.finished.catch(() => undefined);
  }

  play(): void {
    this.playState = "running";
  }

  pause(): void {
    this.playState = "paused";
  }

  cancel(): void {
    this.playState = "idle";
    this.reject(new Error("cancelled"));
  }

  finish(): void {
    this.resolve(this);
  }
}

/** A browser that can animate; jsdom has no Web Animations, canvas or observers, so they are stubbed. */
function canAnimate(): void {
  FakeAnimation.made = [];
  const silent = () => undefined;
  const context = {
    createImageData: (width: number, height: number) => ({
      width,
      height,
      data: new Uint8ClampedArray(width * height * 4),
    }),
    putImageData: silent,
    drawImage: silent,
    clearRect: silent,
  };
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
    context as unknown as CanvasRenderingContext2D,
  );
  Object.defineProperty(Element.prototype, "animate", {
    configurable: true,
    value: () => new FakeAnimation(),
  });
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
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  Reflect.deleteProperty(Element.prototype, "animate");
  sessionStorage.clear();
});

const band = (container: HTMLElement) =>
  container.querySelector(".automaton")?.getAttribute("data-band");

describe("Automaton", () => {
  it("with reduced motion starts nothing and keeps the still", () => {
    prefersReducedMotion(true);
    const { container } = render(<Automaton lang="en" />);
    expect(container.querySelector("canvas")).toBeNull();
    expect(band(container)).toBe("idle");
    expect(screen.getByRole("img").getAttribute("aria-label")).toMatch(/^Rule 30 grown/);
  });

  it("falls back to the still where the browser cannot animate elements", async () => {
    // jsdom has no Element.animate, like a browser without Web Animations.
    prefersReducedMotion(false);
    const { container } = render(<Automaton lang="de" />);
    await waitFor(() => {
      expect(band(container)).toBe("still");
    });
    expect(container.querySelector("canvas")).toBeNull();
  });

  it("waits for an idle moment and survives a remount: one set of layers", async () => {
    prefersReducedMotion(false);
    canAnimate();
    // StrictMode runs the effect, its cleanup and the effect again, as a remount would; the
    // cleanup cancels the first start before it happens.
    const { container } = render(
      <StrictMode>
        <Automaton lang="en" />
      </StrictMode>,
    );
    expect(container.querySelector("canvas")).toBeNull();
    await waitFor(() => {
      expect(container.querySelectorAll(".automaton-layer")).toHaveLength(3);
    });
    // Two layers grow, each a window and its content: four animations, paused until on screen.
    expect(FakeAnimation.made).toHaveLength(4);
    expect(FakeAnimation.made.every((animation) => animation.playState === "paused")).toBe(true);
    expect(band(container)).toBe("paused");
  });

  it("reports done when the growth ends and remembers it for the tab", async () => {
    prefersReducedMotion(false);
    canAnimate();
    const { container } = render(<Automaton lang="en" />);
    await waitFor(() => {
      expect(FakeAnimation.made).toHaveLength(4);
    });
    await act(async () => {
      FakeAnimation.made[0]?.finish();
      await Promise.resolve();
    });
    expect(band(container)).toBe("done");
    expect(sessionStorage.getItem("automaton")).toBe("grown");
  });

  it("shows a band grown earlier in the tab at once, without animating", async () => {
    sessionStorage.setItem("automaton", "grown");
    prefersReducedMotion(false);
    canAnimate();
    const { container } = render(<Automaton lang="en" />);
    await waitFor(() => {
      expect(band(container)).toBe("done");
    });
    expect(FakeAnimation.made).toHaveLength(0);
  });

  it("stops its animations and removes its layers when it unmounts", async () => {
    prefersReducedMotion(false);
    canAnimate();
    const { container, unmount } = render(<Automaton lang="en" />);
    await waitFor(() => {
      expect(FakeAnimation.made).toHaveLength(4);
    });
    unmount();
    expect(FakeAnimation.made.every((animation) => animation.playState === "idle")).toBe(true);
    expect(container.querySelector(".automaton-layer")).toBeNull();
  });

  it("links its label to the section that explains it", () => {
    prefersReducedMotion(true);
    render(<Automaton lang="en" />);
    expect(screen.getByRole("link").getAttribute("href")).toBe("#rule-30");
  });
});
