// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { useEffect, useRef, useState } from "react";
import { startAutomaton, type BandState } from "../automaton/client.ts";
import type { Lang } from "../data/types.ts";
import { STRINGS } from "../i18n.ts";
import { useReducedMotion } from "../lib/motion.ts";

/**
 * The band at the top of the home page: Rule 30 grown from one cell, computed in the browser. The
 * prerendered page shows the first cell only, or, without JavaScript and with reduced motion, a
 * still of the grown band rendered at build time by the same rule.
 */
export function Automaton({ lang }: { lang: Lang }) {
  const t = STRINGS[lang];
  const reducedMotion = useReducedMotion();
  const stage = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<BandState>("idle");

  useEffect(() => {
    const element = stage.current;
    if (reducedMotion || !element) return;
    const stop = startAutomaton(element, setState);
    return () => {
      stop();
      setState("idle");
    };
  }, [reducedMotion]);

  return (
    <figure className="automaton" data-band={state}>
      <div ref={stage} className="automaton-stage" role="img" aria-label={t.automatonAlt}>
        <div className="automaton-poster" />
      </div>
      <figcaption className="automaton-caption">
        <a href="#rule-30">
          {t.automatonCaption}
          <span className="automaton-more">{t.automatonCaptionMore}</span>
        </a>
      </figcaption>
    </figure>
  );
}
