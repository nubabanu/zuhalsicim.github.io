// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

type Listener = (visible: boolean) => void;

interface Shared {
  readonly observer: IntersectionObserver;
  readonly listeners: Map<Element, Listener>;
}

/** One observer per margin for the whole page instead of one per element. */
const shared = new Map<string, Shared>();

function observerFor(rootMargin: string): Shared {
  const existing = shared.get(rootMargin);
  if (existing) return existing;
  const listeners = new Map<Element, Listener>();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) listeners.get(entry.target)?.(entry.isIntersecting);
    },
    { rootMargin },
  );
  const created = { observer, listeners };
  shared.set(rootMargin, created);
  return created;
}

/** Calls `listener` each time `element` enters or leaves the viewport. Returns the unsubscribe. */
export function observeVisibility(
  element: Element,
  listener: Listener,
  rootMargin = "0px",
): () => void {
  const { observer, listeners } = observerFor(rootMargin);
  listeners.set(element, listener);
  observer.observe(element);
  return () => {
    listeners.delete(element);
    observer.unobserve(element);
  };
}

export function isInViewport(element: Element): boolean {
  const { top, bottom } = element.getBoundingClientRect();
  return bottom > 0 && top < window.innerHeight;
}
