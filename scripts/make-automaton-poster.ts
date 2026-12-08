// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

// Renders the grown band as a still, with the same rule and the same layout as the page, for
// visitors without JavaScript or with reduced motion and for the first paint of a later page view.
// Generation 0 is the image's left edge and the first cell's row its middle, so the stylesheet
// places it at the band's apex. One pixel per CSS pixel; the stylesheet scales it without blurring.
import { writeFile } from "node:fs/promises";
import { RULE, grow } from "../src/automaton/rule.ts";
import { AUTOMATON, layout } from "../src/automaton/settings.ts";
import { greyAlphaPng } from "./png.ts";

const OUTPUT = "public/automaton-poster.png";

const { generations, margin, pitch, gap } = layout(AUTOMATON.posterWidth, AUTOMATON.maxHeight, 1);
const rows = grow(RULE, generations, margin);
const centre = ((rows[0]?.length ?? 1) - 1) / 2;
const alpha = Math.round(AUTOMATON.cellAlpha * 255);

await writeFile(
  OUTPUT,
  greyAlphaPng(generations * pitch, (2 * margin + 1) * pitch, (x, y) => {
    const inCell = x % pitch < pitch - gap && y % pitch < pitch - gap;
    const generation = Math.floor(x / pitch);
    const row = Math.floor(y / pitch) - margin;
    const lit = inCell && rows[generation]?.[centre + row] === 1;
    return [255, lit ? alpha : 0];
  }),
);
