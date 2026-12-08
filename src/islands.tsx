// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import type { ComponentType } from "react";
import { Automaton } from "./components/Automaton.tsx";
import { BugPuzzle } from "./components/BugPuzzle.tsx";
import { Hero } from "./components/Hero.tsx";
import { LiveResults } from "./components/LiveResults.tsx";
import { PaletteLauncher } from "./components/PaletteLauncher.tsx";
import { SidebarLauncher } from "./components/SidebarLauncher.tsx";
import { ThemeSwitch } from "./components/ThemeSwitch.tsx";
import type { Lang } from "./data/types.ts";

/**
 * The only parts of the page that React hydrates. Everything else is static HTML: hydrating text
 * that never changes would send every sentence a second time, inside the JavaScript.
 */
export const ISLANDS = {
  automaton: Automaton,
  bugPuzzle: BugPuzzle,
  hero: Hero,
  live: LiveResults,
  palette: PaletteLauncher,
  sidebar: SidebarLauncher,
  theme: ThemeSwitch,
} as const satisfies Record<string, ComponentType<{ lang: Lang }>>;

export type IslandName = keyof typeof ISLANDS;

export function isIslandName(name: string): name is IslandName {
  return name in ISLANDS;
}
