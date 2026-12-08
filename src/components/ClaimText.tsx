// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import type { Claim, Sources } from "../data/types.ts";
import { parseClaim, sourceOf } from "../lib/claim.ts";
import { Figure } from "./Figure.tsx";

export function ClaimText({ claim, sources }: { claim: Claim; sources: Sources }) {
  return parseClaim(claim).map((segment) => {
    if (segment.kind === "text") return segment.text;
    return (
      <Figure key={segment.at} text={segment.text} source={sourceOf(sources, segment.source)} />
    );
  });
}
