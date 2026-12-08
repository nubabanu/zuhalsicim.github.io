// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import type { Source } from "../data/types.ts";

/** A measured value as a link to its proof. src/lib/count-up.ts animates it in the browser. */
export function Figure({ text, source }: { text: string; source: Source }) {
  return (
    <a className="fig" href={source.url} title={source.label}>
      {text}
    </a>
  );
}
