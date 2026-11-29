# zuhalsicim.github.io

[![ci](https://github.com/zuhalsicim/zuhalsicim.github.io/actions/workflows/ci.yml/badge.svg)](https://github.com/zuhalsicim/zuhalsicim.github.io/actions/workflows/ci.yml)

My site: results from my projects, each number a link to the file, CI run or pull request it comes
from. English at `/`, German at `/de/`, one page per project under `/projects/<name>/`.

The rule the site is built around is that a number without its proof cannot be published. A test
enforces it.

## How it works

```
src/data/*.ts ─────────► src/pages/*.tsx ──► scripts/prerender.ts ──► dist/**/index.html
 results, projects,       React components     renderToString per      full text, no JS needed
 figures {value|source}   (charts in SVG)      route, CSP, head tags
        │                                                                  │
 claims.test.ts                                     src/entry-client.tsx: hydrates four islands
 every digit proven,                                (theme, palette, hero, live check), counts up
 permalinks only                                    figures, reveals sections
```

### Prerendered React, hydrated in islands

Each route is rendered to static HTML at build time, so search engines and
applicant tracking systems read the whole page without JavaScript. In the browser, React hydrates
only the four parts that change ("islands"). The page text is not shipped a second time inside the
JavaScript, which keeps the home page at 71 KB of gzipped JavaScript before any interaction.

### Data with proof

Results and projects are typed modules in `src/data/`. A figure is written
`{3.2 points|accuracyRun}`, the value and the id of the source that proves it. The data test fails
on any number outside a figure, on a link that is not pinned to a commit, run or pull request, and on
German text that states other numbers than the English text.

### The hero

The hero solves the damped 2D wave equation live (`src/sim/`). It draws contour lines with WebGL2,
falls back to Canvas2D without a hardware GPU, and starts on the first interaction. Without JavaScript
or with reduced motion, a poster rendered at build time by the same solver is shown.

### Live results

`src/components/LiveResults.tsx` can compare the committed numbers with a results
API. It is off until the API exists; when on, it waits at most 3 s and falls back to the committed
numbers on any error, without moving the layout.

### Without JavaScript

Everything works without JavaScript: the text, the links, the charts with their hover labels,
the language switch and the poster. JavaScript adds the theme switch, the command palette
(Ctrl+K), the count-up, the simulation and the live check.

## Security

The Content-Security-Policy sits in a `<meta>` tag, because GitHub Pages cannot set headers.
Scripts, styles, images and fonts come from this origin only, `connect-src` adds the results API,
objects, frames, forms and workers are off, and Trusted Types stop any string from being injected
as HTML. The one inline script, which applies a stored theme before the first paint, is allowed by
its SHA-256 hash.

A meta policy cannot carry `frame-ancestors`, `report-to` or `sandbox`, and Pages sends no
`X-Content-Type-Options` or `Permissions-Policy`. The site has no forms, logins or cookies, so
framing it cannot trick a visitor into an action. Pages enforces HTTPS.

There is no third-party code: no analytics, no tracking, no CDN, no external fonts, and so nothing
to consent to.

The lockfile is committed and `npm audit --omit=dev` is clean. Dependencies were installed with a
two-week delay and Dependabot waits seven days before proposing a release. Every GitHub Action is
pinned to a commit SHA, every job starts with no permissions, and each deployed page and the CV carry
a signed build attestation (`gh attestation verify index.html --repo zuhalsicim/zuhalsicim.github.io`).

## Run it

Node 24.

```
npm ci
npm run dev        # development server, renders in the browser
npm run build      # poster, client and server bundles, prerendered pages in dist/
npm run serve      # dist/ the way GitHub Pages serves it, on http://localhost:4173
```

## Test it

```
npm run typecheck      # tsc, every strict flag
npm run lint           # ESLint strict-type-checked, react-hooks, jsx-a11y, zero warnings
npm run format:check   # Prettier
npm run knip           # no unused files, exports or dependencies
npm test               # Vitest: data rules, numbers, solver physics, components
npm run build
npm run verify:dist    # CSP, head tags, sitemap and content rules on the built pages
npm run budget         # gzipped JavaScript before interaction, at most 90 KB
npx playwright install chromium firefox webkit
npm run test:e2e       # Chromium, Firefox, WebKit, a phone, no JavaScript; axe in light and dark
npm run lighthouse     # mobile, at least 95 in every category, CLS below 0.05
npm run pr-states      # open-source table against GitHub
```

CI (`.github/workflows/ci.yml`) runs all of these, the Nu Html Checker and an internal link check on
every push, and deploys `main` to GitHub Pages only when all of them pass. A weekly run checks every
external link and the pull request states.

The reasons behind each choice are in [DECISIONS.md](DECISIONS.md).

## Licences

Code: MIT, see [LICENSE](LICENSE). Content and the CV: all rights reserved. Fonts: Source Serif 4 and IBM Plex Mono under the SIL Open Font License, copies in
`src/fonts/`.
