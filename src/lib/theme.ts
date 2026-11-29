import { useSyncExternalStore } from "react";
import { prefersReducedMotion } from "./motion.ts";

export const THEME_CHOICES = ["system", "light", "dark"] as const;

export type ThemeChoice = (typeof THEME_CHOICES)[number];

/** public/theme.js reads the same key before the first paint, so a stored choice never flashes. */
const STORAGE_KEY = "theme";

const listeners = new Set<() => void>();

function current(): ThemeChoice {
  const stored = document.documentElement.dataset.theme;
  return stored === "light" || stored === "dark" ? stored : "system";
}

function apply(choice: ThemeChoice): void {
  if (choice === "system") delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = choice;
  for (const listener of listeners) listener();
}

function persist(choice: ThemeChoice): void {
  try {
    if (choice === "system") localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, choice);
  } catch {
    // Storage throws in some private windows; the choice then lasts until the tab closes.
  }
}

export function setTheme(choice: ThemeChoice): void {
  persist(choice);
  if ("startViewTransition" in document && !prefersReducedMotion()) {
    document.startViewTransition(() => {
      apply(choice);
    });
  } else {
    apply(choice);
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
