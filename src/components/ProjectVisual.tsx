// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import type { ProjectSlug } from "../data/types.ts";

interface Props {
  readonly slug: ProjectSlug;
  readonly badge: string;
  readonly eager?: boolean;
}

/**
 * Editorial illustration thumbnail for a project card or page header, paired with a crisp
 * punchline badge rendered in real typography rather than baked into the image.
 */
export function ProjectVisual({ slug, badge, eager = false }: Props) {
  return (
    <span className="pv-frame">
      <img
        className="pv-img"
        src={`/thumbs/${slug}.webp`}
        alt=""
        width={720}
        height={405}
        loading={eager ? "eager" : "lazy"}
        decoding={eager ? "sync" : "async"}
        fetchPriority={eager ? "high" : undefined}
      />
      <span className="pv-badge">{badge}</span>
    </span>
  );
}
