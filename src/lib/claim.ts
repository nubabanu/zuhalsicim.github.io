// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import type { Claim, Source, Sources } from "../data/types.ts";

export type Segment =
  | { readonly kind: "text"; readonly text: string }
  | {
      readonly kind: "figure";
      readonly text: string;
      readonly source: string;
      readonly at: number;
    };

const FIGURE = /\{([^{}|]+)\|(\w+)\}/g;

export function parseClaim(claim: Claim): Segment[] {
  const segments: Segment[] = [];
  let last = 0;
  for (const match of claim.matchAll(FIGURE)) {
    // Both groups are mandatory in FIGURE; the defaults only satisfy the index-access check.
    const [whole, text = "", source = ""] = match;
    if (match.index > last) segments.push({ kind: "text", text: claim.slice(last, match.index) });
    segments.push({ kind: "figure", text, source, at: match.index });
    last = match.index + whole.length;
  }
  if (last < claim.length) segments.push({ kind: "text", text: claim.slice(last) });
  return segments;
}

/** The claim without its markers, for places that cannot hold links, such as a meta description. */
export function plainText(claim: Claim): string {
  return claim.replace(FIGURE, "$1");
}

/** Looks up a figure's or a chart point's proof; the data tests guarantee it exists. */
export function sourceOf(sources: Sources, id: string): Source {
  const source = sources[id];
  if (!source) throw new Error(`No source with the id "${id}"`);
  return source;
}
