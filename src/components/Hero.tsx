// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { useEffect, useRef, useState } from "react";
import type { Lang } from "../data/types.ts";
import { STRINGS } from "../i18n.ts";
import { useReducedMotion } from "../lib/motion.ts";
import type { SimulationState } from "../sim/hero.ts";

/** Any of these means the visitor is here and using the page. */
const FIRST_INTERACTION = [
  "pointermove",
  "pointerdown",
  "touchstart",
  "keydown",
  "scroll",
] as const;

type HeroState = "poster" | SimulationState;

/**
 * The wave field. The prerendered page shows a poster made by the same solver at build time. The
 * live simulation is a separate chunk that loads on the visitor's first interaction, so loading
 * the page costs nothing for it, and never if the visitor has asked for reduced motion.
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
    const controller = new AbortController();
    const start = () => {
      controller.abort();
      void import("../sim/hero.ts").then(({ startHero }) => {
        if (!cancelled) stop = startHero(element, setState);
      });
    };
    for (const type of FIRST_INTERACTION) {
      window.addEventListener(type, start, {
        once: true,
        passive: true,
        signal: controller.signal,
      });
    }
    return () => {
      cancelled = true;
      controller.abort();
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
