// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import type { Lang } from "../data/types.ts";

/** English groups thousands with "," and uses "." for decimals; German and Turkish do the opposite. */
const NUMBER: Readonly<Record<Lang, RegExp>> = {
  en: /\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?(?:e-?\d+)?/g,
  de: /\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:,\d+)?(?:e-?\d+)?/g,
  tr: /\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:,\d+)?(?:e-?\d+)?/g,
};

const SEPARATORS: Readonly<Record<Lang, { group: string; decimal: string }>> = {
  en: { group: ",", decimal: "." },
  de: { group: ".", decimal: "," },
  tr: { group: ".", decimal: "," },
};

function toNumber(token: string, lang: Lang): number {
  const { group, decimal } = SEPARATORS[lang];
  return Number(token.replaceAll(group, "").replace(decimal, "."));
}

/** The numbers in a figure, read the way its language writes them. */
export function numbersIn(text: string, lang: Lang): number[] {
  return [...text.matchAll(NUMBER[lang])].map(([token]) => toNumber(token, lang));
}

/**
 * Figures that make no sense counted up: p-values, values in scientific notation and dates.
 * They are shown as they are.
 */
export function isCountable(text: string): boolean {
  return !/^p\s/.test(text) && !/\de-?\d/.test(text) && !/\b(19|20)\d{2}\b/.test(text);
}

/** Rewrites the English-formatted numbers of a chart label the way `lang` writes them. */
export function localizeNumbers(text: string, lang: Lang): string {
  if (lang === "en") return text;
  return text.replace(NUMBER.en, (token) =>
    token.replace(/[.,]/g, (separator) => (separator === "," ? "." : ",")),
  );
}

/** U+2007 is as wide as a digit, so a padded intermediate value takes the width of the final one. */
const FIGURE_SPACE = " ";

function format(value: number, decimals: number, grouped: boolean, lang: Lang): string {
  const { group, decimal } = SEPARATORS[lang];
  const [whole = "0", fraction] = value.toFixed(decimals).split(".");
  const digits = grouped ? whole.replace(/\B(?=(\d{3})+(?!\d))/g, group) : whole;
  return fraction === undefined ? digits : `${digits}${decimal}${fraction}`;
}

/**
 * Returns the text of a figure at a point of its count-up, from 0 (all numbers zero) to 1 (the
 * text exactly as proven). Every intermediate text has as many characters as the final one.
 */
export function countUpFrame(text: string, lang: Lang): (progress: number) => string {
  const { group, decimal } = SEPARATORS[lang];
  return (progress) =>
    progress >= 1
      ? text
      : text.replace(NUMBER[lang], (token) => {
          const decimals = token.split(decimal)[1]?.length ?? 0;
          const shown = format(
            toNumber(token, lang) * progress,
            decimals,
            token.includes(group),
            lang,
          );
          return shown.padStart(token.length, FIGURE_SPACE);
        });
}
