// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

// Runs before the first paint: marks that JavaScript is on, applies a stored theme choice and notes
// whether the automaton band has already grown in this tab, so neither the controls that need
// JavaScript, a dark theme nor the grown band appear late. The build inlines this file into every
// page and allows it in the Content-Security-Policy by its SHA-256 hash, so it costs no extra
// request and no other inline script can run.
document.documentElement.classList.add("js");
try {
  const theme = localStorage.getItem("theme");
  if (theme === "light" || theme === "dark") document.documentElement.dataset.theme = theme;
  // The same key as src/automaton/client.ts.
  if (sessionStorage.getItem("automaton") === "grown") {
    document.documentElement.dataset.automaton = "grown";
  }
} catch {
  // Storage throws in some private windows; the system theme applies then, and the band grows.
}
