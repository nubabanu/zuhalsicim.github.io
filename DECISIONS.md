# Decisions

One entry per real choice: what I chose, why, and what I rejected. Numbers in the budgets section
are the constants the code and CI use; the file that holds each one is named.

## Stack

### React 19, Vite 8, TypeScript 6 in strict mode

React for components with types and tests, Vite for a fast build with code splitting, TypeScript
with every strict flag (`noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, unused locals and
parameters). TypeScript 6.0 and ESLint 9 rather than the newest majors: typescript-eslint supports
TypeScript below 6.1, and eslint-plugin-jsx-a11y supports ESLint up to 9. Rejected: Next.js and
Astro, which bring a server or a framework of their own for eleven static pages.

### Prerendering with my own 50-line script

`vite build` makes the browser bundle, `vite build --ssr` makes a server bundle, and
`scripts/prerender.ts` calls `renderToString` for every route and writes one HTML file per page.
Crawlers and ATS scanners read the full text without running JavaScript. Rejected: a single-page
app (empty HTML for crawlers) and vite-ssg-style plugins (a dependency for what one loop does).

### Islands instead of hydrating the whole page

The content is static HTML. React hydrates only four parts that change: the theme switch, the
command palette, the hero and the live results check (`src/islands.tsx`). Hydrating everything
would ship every sentence twice, once in the HTML and once in the JavaScript: 95 KB gzipped,
over the budget. With islands the home page loads 71 KB before any interaction, almost all of it
React itself. Rejected: full hydration, and Preact (the brief said React).

### No client router

Every route is a real HTML file, so links are plain links and the back button needs no code.
Page changes animate with cross-document View Transitions in CSS (`@view-transition`), which
Chromium and Safari support; Firefox navigates without the animation. Rejected: React Router,
which would add code to imitate what the browser already does.

## Data

### Typed data modules with figure markup

Every result and project lives in `src/data/` as typed TypeScript. A figure is written
`{3.2 points|accuracyRun}`: the value and the id of the source that proves it.
`src/data/claims.test.ts` fails if any digit outside a figure is not a known name such as
`q4_k_m`, if a source is missing, if a link is not a permalink (a commit-pinned file, a CI run or a
pull request), if a project file is not pinned to that project's commit, or if the German text
states other numbers than the English one. Rejected: zod, because nothing here is untrusted input
read at run time; types plus a test cover it without a dependency. Rejected: Markdown or MDX,
where a number could not be forced to carry its proof.

### Numbers only from result files and CI runs

Every figure was recounted from the repository's result files or read from its CI log before it
went in. Thesis figures are quoted "as reported" and carry no link, because they were not
re-scored.

## Design

### Hand-written CSS with custom properties

Six files in `src/styles/`: tokens, base, layout, components, motion, print. Colours are custom
properties, redefined for dark mode and for a stored choice. Rejected: Tailwind and UI kits (more
to load and to learn than the page needs), and CSS-in-JS, whose inline styles the CSP blocks.

### Two typefaces: Source Serif 4 and IBM Plex Mono

The serif reads like a paper; the monospace marks data, so every number looks like the measured
value it is. Only the Latin subsets of three cuts (400, 600, mono 400) are shipped, 56 KB in all,
copied into `src/fonts/` with their OFL licences and preloaded. `font-display: swap` shows text at
once, and local fallback fonts carry `size-adjust` and ascent and descent overrides measured with
`measureText`, so the swap moves almost nothing. Rejected: Google Fonts (a third-party request
that leaks visitors' IP addresses and needs a CSP exception) and variable fonts (larger files for
weights the site does not use).

### One accent colour

Cobalt on warm paper in light mode, a lighter cobalt on near-black in dark mode, greys for text.
`--ink-3` is for lines and bars only; an axe run found it too faint for text. Rejected: gradients
and illustrations, which say nothing about the work.

### Charts as plain SVG

Each chart (`src/components/Chart.tsx`) is drawn at build time. Every row is a link to the file
that proves it, and hover or focus shows that file's name with CSS only, so it works without
JavaScript. Rejected: chart libraries, which would add tens of kilobytes for four small charts.

### Print as a one-page summary

`src/styles/print.css` turns the home page into a two-column A4 page; a Playwright test counts the
pages of the PDF. Rejected: a separate print page that could drift from the site.

## Motion

### Only transform and opacity, and never with reduced motion

The browser animates those two without layout. Everything sits in
`@media (prefers-reduced-motion: no-preference)`; with reduced motion nothing moves.

### Scroll-driven reveals with an observer fallback

Sections fade in with CSS `animation-timeline: view()`. Firefox lacks it, so `src/lib/reveal.ts`
hides only elements below the fold and shows them when they scroll in; without JavaScript nothing
is ever hidden. Rejected: GSAP or Framer Motion for effects CSS now does.

### Count-up as an overlay

Figures below the fold count up from zero when they scroll into view (`src/lib/count-up.ts`). The
count is drawn over the figure from a data attribute; the figure's own text never changes, so
printing, copying, search and screen readers always get the proven value. I found this the hard
way: the first version changed the text, and a test print showed half-counted numbers.

### Theme switch with a cross-fade

System, light or dark, stored in localStorage. The choice changes at once; only the repaint runs
inside `document.startViewTransition`, which cross-fades the colours. An inline script sets the
stored theme before the first paint, so dark mode never flashes.

## The hero simulation

### The damped wave equation, solved in the browser

`src/sim/wave.ts` steps u_tt + γu_t = c²∇²u with the leapfrog scheme on a 160-cell-wide grid, with
an absorbing layer at the edges so waves leave instead of reflecting into noise. Tests check that
the discrete energy is conserved without damping, that a centred drop stays mirror-symmetric bit
for bit, that the absorbing layer removes the energy and that waves travel at the set speed, and
that a Courant number above 1/√2 is refused. Rejected: a video or GIF (not real, and heavier) and
three.js (a library for one rectangle).

### WebGL2 for drawing, Canvas2D as fallback, a poster for everyone else

The solver runs on the CPU in a Float32Array (cheap at this size); WebGL2 draws anti-aliased
contour lines in a fragment shader. `failIfMajorPerformanceCaveat` keeps WebGL off when it would
run in software, and then a Canvas2D path shades the small grid and lets the browser scale it.
Without JavaScript or with reduced motion, visitors see `hero-poster.png`, rendered at build time
by `scripts/make-poster.ts` from the same solver and the same contour formula. Rejected: solving
on the GPU, because float render targets are not available on every phone.

### Starts on the first interaction, pauses when not visible

The simulation chunk loads on the first pointer move, touch, scroll or key press, and stops when
it leaves the screen or the tab is hidden. Loading the page costs nothing for it, and a phone does
not spend battery on an animation nobody looks at. Rejected: starting at load, which cost 640 ms
of blocking time in Lighthouse.

## Functions

### Command palette on a native dialog

Ctrl+K or Cmd+K opens a `<dialog>`: the browser traps focus, closes it on Escape and returns focus.
The input is an ARIA combobox and arrow keys move through the list. The palette is a separate 1.5 KB
chunk fetched when it first opens. Rejected: cmdk and similar libraries.

### Live results behind a flag

`src/components/LiveResults.tsx` can ask the results API for the benchmark summary. It is off
(`RESULTS_API.enabled` in `src/config.ts`) until the API exists. When on, it waits at most 3 s,
accepts only an answer of the expected shape, and otherwise keeps the committed numbers; the table
has the same rows before and after, so nothing moves. The expected answer is
`{"precisions": [{"precision": "f16", "correct": 647, "total": 1034}, ...]}`.

### Pending demos and article are not rendered

The Hugging Face Spaces and the article are in `src/data/pending.ts` with `live: false` or `null`.
Nothing is rendered until they exist, so no visitor or crawler meets a dead link. Rejected:
hidden HTML, which crawlers and link checkers still follow.

## Security

### Content-Security-Policy in a meta tag

GitHub Pages cannot send headers, so the policy is the first tag in every page (`src/security.ts`):
everything from this origin only, `connect-src` adds the results API, no objects, frames, forms,
workers or base URL changes. `require-trusted-types-for 'script'` makes the browser refuse HTML
injected as strings. The only inline script, the theme boot, is allowed by its SHA-256 hash, which
the build computes. A meta tag cannot carry `frame-ancestors`, `report-to` or `sandbox`, and Pages
sends no `X-Content-Type-Options`; the site has no forms or logins, so framing cannot trick a visitor
into an action. `upgrade-insecure-requests` is left out: Pages forces HTTPS already and the directive
broke WebKit against the local test server. Rejected: header scanners, which would report what
Pages cannot fix.

### No third-party code, no tracking

No analytics, no tag manager, no CDN, no fonts or scripts from other origins. The referrer policy
is `strict-origin-when-cross-origin`. There is nothing to ask consent for.

### Dependencies installed with a two-week delay

The first install used `npm install --before=2026-11-15`, so no package was younger than two
weeks; Dependabot waits seven days (`cooldown`). A hijacked release is usually found within days.
One exception: `npm audit fix` then moved typescript-eslint to 8.74.0 (six days old) and a few
transitive packages of `@lhci/cli` to patched versions, because fixing known advisories outweighs
the waiting rule. The lockfile is committed and `npm audit` is clean, including development tools.

## Tests and CI

### Vitest and Testing Library for units, Playwright for browsers

Vitest runs in the same Vite pipeline as the build. Playwright drives Chromium, Firefox, WebKit, a
phone (Pixel 7) and Chromium with JavaScript off, and runs axe in light and dark mode. Rejected:
Jest (a second transform setup) and Cypress (no WebKit).

### A local server that behaves like GitHub Pages

`scripts/serve.ts` serves `dist/` with Pages' rules (index files, trailing-slash redirects,
404.html with status 404, gzip), so tests and Lighthouse see what production serves.

### Checks of the built output

`scripts/verify-dist.ts` fails on a missing CSP, referrer policy, title, description or canonical,
on inline styles, on any inline script but the hashed one, on a page missing from the sitemap, and
on text that must never be published (her current employer's name, em dashes, placeholders).

### Adopted GitHub Actions, adapted

From the marketplace review: deploy with `actions/upload-pages-artifact` and `actions/deploy-pages`
(only the deploy job may write to Pages); `actions/attest` signs every page and the CV, so
`gh attestation verify` shows the commit and workflow that built a downloaded file; Playwright runs in
Microsoft's image pinned by digest; Lighthouse runs from the `@lhci/cli` devDependency; lychee checks
internal links on every push and external links weekly (it replaced the link checker I had planned
to write); the Nu Html Checker validates the HTML from its own image pinned by digest; dependency
review, CodeQL and Scorecard (results unpublished until the score is known) run on their own.
Adapted: the checks and the deploy sit in one `ci.yml`, so a deploy needs every check to pass, and
instead of the new `cache-mode` key no job uses the Actions cache at all. Every action is pinned to
a commit SHA and every job starts with no permissions. CSS is not validated: the W3C CSS validator
does not know scroll-driven animations or `@starting-style` yet.

## Budgets and constants

| What                                       | Value                     | Where                                           |
| ------------------------------------------ | ------------------------- | ----------------------------------------------- |
| JavaScript before any interaction, gzipped | at most 90 KB (now 71 KB) | `scripts/check-budget.ts`                       |
| Lighthouse, mobile, each category          | at least 95               | `lighthouserc.json`                             |
| Cumulative layout shift                    | below 0.05                | `lighthouserc.json`, `tests/e2e/motion.spec.ts` |
| Largest contentful paint, simulated mobile | at most 2.5 s             | `lighthouserc.json`                             |
| Total blocking time, simulated mobile      | at most 200 ms            | `lighthouserc.json`                             |
| Printed home page                          | one A4 page               | `tests/e2e/motion.spec.ts`                      |
| Count-up duration                          | 900 ms                    | `src/config.ts`                                 |
| Results API timeout                        | 3 s                       | `src/config.ts`                                 |
| Simulation grid, Courant number, damping   | 160 cells, 0.5, 0.006     | `src/sim/settings.ts`                           |
| Contour levels, gain, thresholds           | 5, 4, 0.03 to 0.22        | `src/sim/contour.ts`                            |
