import { defineConfig } from "vitest/config";

export default defineConfig({
  build: {
    target: "es2022",
    manifest: true,
    // Every browser the site supports has native modulepreload; the polyfill would be dead code.
    modulePreload: { polyfill: false },
    // Fonts and images stay files: the CSP allows font-src and img-src 'self' only, not data: URIs.
    assetsInlineLimit: 0,
  },
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.{ts,tsx}"],
    setupFiles: ["src/test-setup.ts"],
    // settings.test.ts reads this stylesheet as text to check it against the band's layout.
    css: { include: [/\/styles\/automaton\.css/] },
  },
});
