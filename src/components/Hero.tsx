import { useEffect, useRef, useState } from "react";
import type { Lang } from "../data/types.ts";
import { STRINGS } from "../i18n.ts";
import { useReducedMotion } from "../lib/motion.ts";
import type { SimulationState } from "../sim/hero.ts";

/** Safari has no requestIdleCallback; there the simulation loads shortly after hydration. */
const IDLE_FALLBACK_MS = 200;

type HeroState = "poster" | SimulationState;

/**
 * The wave field. The prerendered page shows a poster made by the same solver at build time; the
 * live simulation is a separate chunk that loads when the browser is idle, and only if the visitor
 * has not asked for reduced motion.
 */
export function Hero({ lang }: { lang: Lang }) {
  const t = STRINGS[lang];
  const reducedMotion = useReducedMotion();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<HeroState>("poster");

  useEffect(() => {
    const element = canvas.current;
    if (reducedMotion || !element) return;
    let stop: (() => void) | undefined;
    let cancelled = false;
    const load = () => {
      void import("../sim/hero.ts").then(({ startHero }) => {
        if (!cancelled) stop = startHero(element, setState);
      });
    };
    const idle = "requestIdleCallback" in window ? requestIdleCallback(load) : undefined;
    const timer = idle === undefined ? setTimeout(load, IDLE_FALLBACK_MS) : undefined;
    return () => {
      cancelled = true;
      if (idle !== undefined) cancelIdleCallback(idle);
      clearTimeout(timer);
      stop?.();
      setState("poster");
    };
  }, [reducedMotion]);

  return (
    <figure className="hero" data-sim={state}>
      <div className="hero-stage">
        <div className="hero-poster" role="img" aria-label={t.heroAlt} />
        {!reducedMotion && <canvas ref={canvas} className="hero-canvas" aria-hidden="true" />}
      </div>
      <figcaption className="hero-caption">
        <span className="equation">∂²u/∂t² + γ ∂u/∂t = c² ∇²u</span> {t.heroCaption}
      </figcaption>
    </figure>
  );
}
