// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { useSyncExternalStore } from "react";
import { prefersReducedMotion } from "./motion.ts";

export const THEME_CHOICES = ["system", "light", "dark"] as const;

export type ThemeChoice = (typeof THEME_CHOICES)[number];

/** src/theme-boot.js reads the same key before the first paint, so a stored choice never flashes. */
const STORAGE_KEY = "theme";

const listeners = new Set<() => void>();

/** Set by setTheme; until then the choice is whatever src/theme-boot.js applied. */
let chosen: ThemeChoice | undefined;

function current(): ThemeChoice {
  if (chosen) return chosen;
  const applied = document.documentElement.dataset.theme;
  return applied === "light" || applied === "dark" ? applied : "system";
}

function paint(choice: ThemeChoice): void {
  if (choice === "system") delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = choice;
}

function persist(choice: ThemeChoice): void {
  try {
    if (choice === "system") localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, choice);
  } catch {
    // Storage throws in some private windows; the choice then lasts until the tab closes.
  }
}

/**
 * The choice changes at once, so controls show it immediately; only repainting the page runs
 * inside a view transition, which cross-fades the old colours into the new ones.
 */
export function setTheme(choice: ThemeChoice): void {
  chosen = choice;
  persist(choice);
  for (const listener of listeners) listener();
  if ("startViewTransition" in document && !prefersReducedMotion()) {
    document.startViewTransition(() => {
      paint(choice);
    });
  } else {
    paint(choice);
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The prerendered page cannot know a stored choice, so it renders "system" until hydration. */
export function useTheme(): ThemeChoice {
  return useSyncExternalStore(subscribe, current, () => "system");
}
