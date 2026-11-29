import { prefersReducedMotion } from "./motion.ts";
import { isInViewport, observeVisibility } from "./visibility.ts";

/** Starts revealing a little before the element is on screen, so the motion ends where it is read. */
const REVEAL_MARGIN = "0px 0px -8% 0px";

/**
 * Fallback for browsers without scroll-driven animations (CSS animation-timeline: view()).
 * Elements below the fold are hidden once, here, and shown when they scroll in. Without
 * JavaScript, or with reduced motion, nothing is ever hidden.
 */
export function enhanceReveals(): void {
  if (CSS.supports("animation-timeline: view()") || prefersReducedMotion()) return;
  for (const element of document.querySelectorAll(".reveal")) {
    if (isInViewport(element)) continue;
    element.classList.add("is-pending");
    const stop = observeVisibility(
      element,
      (visible) => {
        if (!visible) return;
        element.classList.remove("is-pending");
        stop();
      },
      REVEAL_MARGIN,
    );
  }
}
