# zuhalsicim.github.io

[![ci](https://github.com/zuhalsicim/zuhalsicim.github.io/actions/workflows/ci.yml/badge.svg)](https://github.com/zuhalsicim/zuhalsicim.github.io/actions/workflows/ci.yml)

My site, live at [zuhalsicimkaradavut.com](https://zuhalsicimkaradavut.com): results from my projects, each number a link to the file, CI run or pull request it comes
from. English at `/`, German at `/de/`, one page per project under `/projects/<name>/`.

The rule the site is built around is that a number without its proof cannot be published. A test
enforces it.

## How it works

```
src/data/*.ts ─────────► src/pages/*.tsx ──► scripts/prerender.ts ──► dist/**/index.html
 results, projects,       React components     renderToString per      full text, no JS needed
 figures {value|source}   (charts in SVG)      route, CSP, head tags
        │                                                                  │
 claims.test.ts                                     src/entry-client.tsx: hydrates five islands
 every digit proven,                                (theme, palette, band, hero, live check),
 permalinks only                                    counts up figures, reveals sections
```

### Prerendered React, hydrated in islands

Each route is rendered to static HTML at build time, so search engines and
applicant tracking systems read the whole page without JavaScript. In the browser, React hydrates
only the five parts that change ("islands"). The page text is not shipped a second time inside the
JavaScript, which keeps the home page at 74 KB of gzipped JavaScript before any interaction.

### Data with proof

Results and projects are typed modules in `src/data/`. A figure is written
`{3.2 points|accuracyRun}`, the value and the id of the source that proves it. The data test fails
on any number outside a figure, on a link that is not pinned to a commit, run or pull request, and on
German text that states other numbers than the English text.

### The hero

The hero solves the damped 2D wave equation live (`src/sim/`). It draws contour lines with WebGL2,
falls back to Canvas2D without a hardware GPU, and starts on the first interaction. Without JavaScript
or with reduced motion, a poster rendered at build time by the same solver is shown.

### The band at the top

The blue band at the top of the home page is Rule 30, the elementary cellular automaton, grown
from one cell with time running to the right (`src/automaton/`). The browser computes it and paints
it once, and Web Animations that the compositor runs grow it, so nothing is drawn again while it
grows; it grows once in at most 4 s, pauses off screen, and a click flips a cell and shows in
orange what changes because of it. Without JavaScript, with reduced motion, or where the browser
cannot animate elements, a still rendered at build time by the same code is shown. A section at the end of the page explains the rule.

### Live check

Under the accuracy result, `src/components/LiveResults.tsx` asks the results API
(`zuhalsicim-results-api.hf.space`) for the benchmark summary and compares it with the numbers the
page prints: the question count, and correct, lost and gained for each precision. It says so when
they agree and names the precisions that differ when they do not. `src/lib/results-api.ts` refuses
any answer that is not of the documented shape; on that, an error or no answer within 3 s, the page
keeps its numbers and says it could not check them. The table always shows the proven numbers, and
nothing on the page moves when the answer arrives.

### Without JavaScript

Everything works without JavaScript: the text, the links, the charts with their hover labels,
the language switch and the two stills. JavaScript adds the theme switch, the command palette
(Ctrl+K), the count-up, the two simulations and the live check.

### For crawlers and language models

`robots.txt` allows every crawler, the sitemap lists every page, and `/llms.txt` gives the home
page as plain Markdown: every result with its proof links, the projects, demos, pull requests and
profiles. It is built from the same data as the pages (`src/llms.ts`), so the two cannot disagree.

## Security

The Content-Security-Policy sits in a `<meta>` tag, because GitHub Pages cannot set headers.
Everything is blocked by default; scripts, styles, images and fonts may come from this origin only,
the one connection allowed is to the results API, objects, workers and forms are off, and Trusted
Types stop any string from being injected as HTML. The one inline script, which applies a stored theme before the first paint, is allowed by
its SHA-256 hash.

A meta policy cannot carry `frame-ancestors`, `report-to` or `sandbox`, and Pages sends no
`X-Content-Type-Options` or `Permissions-Policy`. The site has no forms, logins or cookies, so
framing it cannot trick a visitor into an action. Pages enforces HTTPS.

There is no third-party code: no analytics, no tracking, no CDN, no external fonts, and so nothing
to consent to.

The lockfile is committed and `npm audit` is clean. Dependencies were installed with a
two-week delay and Dependabot waits seven days before proposing a release. Every GitHub Action is
pinned to a commit SHA, every job starts with no permissions, and each deployed page and the CV carry
a signed build attestation (`gh attestation verify index.html --repo zuhalsicim/zuhalsicim.github.io`).

## Run it

Node 26 (the version in `.node-version`).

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
npm run verify:dist    # CSP, head tags, sitemap, llms.txt and content rules on the built pages
npm run budget         # gzipped JavaScript before interaction, at most 90 KB
npx playwright install chromium firefox webkit
npm run test:e2e       # Chromium, Firefox, WebKit, a phone, no JavaScript; axe in light and dark
npm run lighthouse     # mobile, at least 95 in every category, CLS below 0.05
npm run pr-states      # open-source table against GitHub
```

The browser tests answer the results API with a recorded answer
(`tests/fixtures/results-api-summary.json`), so they pass without network access to it.

CI (`.github/workflows/ci.yml`) runs all of these, the Nu Html Checker and an internal link check on
every push, and deploys `main` to GitHub Pages only when all of them pass. The deploy needs the
repository's Pages source set to "GitHub Actions" (Settings, Pages), once. A weekly run checks every
external link and the pull request states.

The reasons behind each choice are in [DECISIONS.md](DECISIONS.md).

## Licences

Code: Apache-2.0, see [LICENSE](LICENSE). Content and the CV: all rights reserved. Fonts: Source Serif 4 and IBM Plex Mono under the SIL Open Font License, copies in
`src/fonts/`.
