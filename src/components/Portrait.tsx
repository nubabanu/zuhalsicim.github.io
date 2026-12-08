// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import type { Lang } from "../data/types.ts";
import { STRINGS } from "../i18n.ts";

export function Portrait({ lang }: { lang: Lang }) {
  return (
    <picture className="portrait-pic">
      <source srcSet="/portrait.webp" type="image/webp" />
      <img
        className="portrait"
        src="/portrait.jpg"
        alt={STRINGS[lang].portraitAlt}
        width={160}
        height={160}
        decoding="async"
      />
    </picture>
  );
}
