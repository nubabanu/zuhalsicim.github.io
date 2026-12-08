// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { useEffect, useMemo, useRef, useState } from "react";
import { ARTICLES, DEMOS } from "../data/pending.ts";
import { PERSON, cvFor } from "../data/profile.ts";
import type { Lang } from "../data/types.ts";
import { STRINGS } from "../i18n.ts";

interface NavItem {
  readonly id: string;
  readonly label: string;
  readonly href: string;
  readonly sectionId?: string;
}

function itemsFor(lang: Lang): readonly NavItem[] {
  const t = STRINGS[lang];
  const home = lang === "en" ? "/" : `/${lang}/`;
  const hasLiveDemos = DEMOS.some((demo) => demo.live);
  const items: NavItem[] = [
    { id: "home", label: t.home, href: home },
    { id: "summary", label: t.summary, href: `${home}#summary`, sectionId: "summary" },
    { id: "projects", label: t.projects, href: `${home}#projects`, sectionId: "projects" },
  ];
  if (hasLiveDemos) {
    items.push({ id: "demos", label: t.demosNav, href: `${home}#demos`, sectionId: "demos" });
  }
  if (ARTICLES.length > 0) {
    items.push({ id: "article", label: t.article, href: `${home}#article`, sectionId: "article" });
  }
  items.push(
    {
      id: "open-source",
      label: t.openSourceNav,
      href: `${home}#open-source`,
      sectionId: "open-source",
    },
    { id: "work", label: t.work, href: `${home}#work`, sectionId: "work" },
    { id: "more", label: t.moreRepos, href: `${home}#more`, sectionId: "more" },
    { id: "education", label: t.educationNav, href: `${home}#education`, sectionId: "education" },
    { id: "rule-30", label: t.rule30Nav, href: `${home}#rule-30`, sectionId: "rule-30" },
    { id: "cv", label: t.cvPdf, href: cvFor(lang) },
  );
  return items;
}

function detectActiveId(items: readonly NavItem[]): string {
  if (typeof window === "undefined") return "home";
  const path = window.location.pathname;
  if (
    path.startsWith("/projects/") ||
    path.startsWith("/de/projects/") ||
    path.startsWith("/tr/projects/")
  ) {
    return "projects";
  }
  if (
    path.startsWith("/notes/") ||
    path.startsWith("/de/notes/") ||
    path.startsWith("/tr/notes/")
  ) {
    return "article";
  }

  let current = "home";
  for (const item of items) {
    if (!item.sectionId) continue;
    const section = document.getElementById(item.sectionId);
    if (!section) continue;
    if (section.getBoundingClientRect().top <= 140) {
      current = item.id;
    }
  }
  return current;
}

interface Props {
  readonly lang: Lang;
  readonly onClose: () => void;
}

/**
 * Slide-out left navigation drawer built on native <dialog>: the browser traps focus, dims the
 * page behind it, closes on Escape and restores focus to the menu button.
 */
export function SidebarDrawer({ lang, onClose }: Props) {
  const t = STRINGS[lang];
  const home = lang === "en" ? "/" : `/${lang}/`;
  const dialog = useRef<HTMLDialogElement>(null);
  const items = useMemo(() => itemsFor(lang), [lang]);
  const [activeId] = useState(() => detectActiveId(items));

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (!el.open) el.showModal();
    const onBackdropClick = (event: MouseEvent) => {
      if (event.target === el) el.close();
    };
    el.addEventListener("click", onBackdropClick);
    return () => {
      el.removeEventListener("click", onBackdropClick);
    };
  }, []);

  const close = () => {
    dialog.current?.close();
  };

  return (
    <dialog ref={dialog} className="drawer" aria-label={t.menuLabel} onClose={onClose}>
      <div className="drawer-panel">
        <header className="drawer-head">
          <button type="button" className="drawer-close" aria-label={t.menuClose} onClick={close}>
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M15 6l-6 6 6 6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <a className="drawer-brand" href={home} onClick={close}>
            {PERSON.name}
          </a>
        </header>
        <nav className="drawer-nav" aria-label={t.menuNav}>
          <ul className="drawer-list">
            {items.map((item) => (
              <li key={item.id} className="drawer-item">
                <a
                  className={item.id === activeId ? "drawer-link is-active" : "drawer-link"}
                  href={item.href}
                  aria-current={item.id === activeId ? "location" : undefined}
                  onClick={close}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </dialog>
  );
}
