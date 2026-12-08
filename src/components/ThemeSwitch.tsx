// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import type { Lang } from "../data/types.ts";
import { STRINGS, type Strings } from "../i18n.ts";
import { THEME_CHOICES, setTheme, useTheme, type ThemeChoice } from "../lib/theme.ts";

const LABEL_KEY = {
  system: "themeSystem",
  light: "themeLight",
  dark: "themeDark",
} as const satisfies Record<ThemeChoice, keyof Strings>;

/** Native radio buttons: arrow keys, focus and screen-reader roles come for free. */
export function ThemeSwitch({ lang }: { lang: Lang }) {
  const t = STRINGS[lang];
  const choice = useTheme();
  return (
    <fieldset className="segmented needs-js">
      <legend className="visually-hidden">{t.theme}</legend>
      {THEME_CHOICES.map((option) => (
        <label key={option}>
          <input
            type="radio"
            name="theme"
            value={option}
            checked={choice === option}
            onChange={() => {
              setTheme(option);
            }}
          />
          <span>{t[LABEL_KEY[option]]}</span>
        </label>
      ))}
    </fieldset>
  );
}
