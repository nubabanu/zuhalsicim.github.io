// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import type { Lang } from "../data/types.ts";
import { ISLANDS, type IslandName } from "../islands.tsx";

/**
 * Marks where the browser hydrates a React root. The wrapper has display: contents, so it adds no
 * box and the island lays out as if it were a direct child.
 */
export function Island({ name, lang }: { name: IslandName; lang: Lang }) {
  const Component = ISLANDS[name];
  return (
    <div className="island" data-island={name} data-lang={lang}>
      <Component lang={lang} />
    </div>
  );
}
