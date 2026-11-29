import { COUNT_UP_MS } from "../config.ts";
import { prefersReducedMotion } from "./motion.ts";
import { countUpFrame, isCountable } from "./numbers.ts";
import { isInViewport, observeVisibility } from "./visibility.ts";

function easeOutCubic(t: number): number {
  return 1 - (1 - t) ** 3;
}

/**
 * Figures below the fold count up from zero the first time they scroll into view. The HTML holds
 * the exact proven text, the last frame restores it, and with reduced motion nothing changes.
 * Figures already on screen are left alone, so the first view never flickers.
 */
export function enhanceFigures(): void {
  if (prefersReducedMotion()) return;
  const lang = document.documentElement.lang === "de" ? "de" : "en";
  for (const figure of document.querySelectorAll<HTMLElement>(".fig")) {
    const text = figure.textContent;
    if (!isCountable(text) || isInViewport(figure)) continue;
    const frame = countUpFrame(text, lang);
    figure.textContent = frame(0);
    const stop = observeVisibility(figure, (visible) => {
      if (!visible) return;
      stop();
      const start = performance.now();
      const tick = (now: number) => {
        const progress = Math.min(1, (now - start) / COUNT_UP_MS);
        figure.textContent = frame(easeOutCubic(progress));
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }
}
