// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { Suspense, lazy, useState } from "react";
import type { Lang } from "../data/types.ts";
import { STRINGS } from "../i18n.ts";

const SidebarDrawer = lazy(async () => {
  const { SidebarDrawer: component } = await import("./SidebarDrawer.tsx");
  return { default: component };
});

/**
 * Topbar button that opens the slide-out navigation sidebar. The drawer itself is a separate
 * chunk, loaded on first click.
 */
export function SidebarLauncher({ lang }: { lang: Lang }) {
  const t = STRINGS[lang];
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className="menu-button needs-js"
        aria-label={t.menuOpen}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          setOpen(true);
        }}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M4 7h16M4 12h16M4 17h16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </button>
      {open && (
        <Suspense fallback={null}>
          <SidebarDrawer
            lang={lang}
            onClose={() => {
              setOpen(false);
            }}
          />
        </Suspense>
      )}
    </>
  );
}
