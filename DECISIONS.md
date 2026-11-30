# Decisions

One entry per real choice: what I chose, why, and what I rejected. Numbers in the budgets section
are the constants the code and CI use; the file that holds each one is named.

## Stack

### React 19, Vite 8, TypeScript 6 in strict mode

React for components with types and tests, Vite for a fast build with code splitting, TypeScript
with every strict flag (`noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, unused locals and
parameters). TypeScript 6.0 rather than 7: typescript-eslint, which runs the type-aware lint rules,
supports TypeScript below 6.1. Rejected: Next.js and Astro, which bring a server or a framework of
their own for twelve static pages.

### Prerendering with my own 50-line script

`vite build` makes the browser bundle, `vite build --ssr` makes a server bundle, and
`scripts/prerender.ts` calls `renderToString` for every route and writes one HTML file per page.
Crawlers and ATS scanners read the full text without running JavaScript. Rejected: a single-page
app (empty HTML for crawlers) and vite-ssg-style plugins (a dependency for what one loop does).

### Islands instead of hydrating the whole page

The content is static HTML. React hydrates only four parts that change: the theme switch, the
command palette, the hero and the live results check (`src/islands.tsx`). Hydrating everything
would ship every sentence twice, once in the HTML and once in the JavaScript: 95 KB gzipped,
over the budget. With islands the home page loads 72 KB before any interaction, almost all of it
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
states other numbers than the English one. Rejected: Markdown or MDX, where a number could not be
forced to carry its proof.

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

### Only transform and opacity, and nothing moves with reduced motion

The browser animates those two without layout. Every animation and every transform transition
sits in `@media (prefers-reduced-motion: no-preference)` in `src/styles/motion.css`; a Playwright
test fails if any element animates or transitions a transform under reduced motion. It found two:
the card lift on hover and the palette dropping in. Short opacity fades stay (hover labels in the
charts, the "copied" notice), because nothing moves in them.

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

### A live check against the results API

Under the accuracy result, a table prints the correct answers of all four precisions, each a figure
linked to its result file. In the browser, `src/components/LiveResults.tsx` asks
`GET https://zuhalsicim-results-api.hf.space/v1/sql-under-compression/summary` and compares the
answer with the numbers the page prints: the question count, and correct, lost and gained for every
precision (lost and gained are in the chart above the table). If they agree, the status line says
so in one sentence; if not, it names the precisions that differ. The table keeps the proven numbers
either way, because a number on this site must pass the data test first; `claims.test.ts` checks
that the table's numbers are the chart's and the claims'.

The answer is the one input the site reads at run time, so `src/lib/results-api.ts` checks it
strictly: `questions` a positive integer, and every row with `precision`, `correct`,
`accuracy_percent`, `lost`, `gained` and `sign_test_p` (between 0 and 1, or null for the
baseline), each of the right type and in range; the baseline must be one of the rows and no
precision may appear twice. Anything else, an HTTP error, a body that is not JSON or no answer
within 8 s gives the fallback: the page keeps its numbers and says it could not check them. Why 8 s: in a test, 2 of 13 first visits took longer than 3 s to reach the Hugging Face Space, while normal answers take 0.3 to 0.4 s; the table sits below the first screen, so the longer wait is never seen. Fields
the API adds later are ignored. The status line needs JavaScript, so a page without it never claims
a check, and it reserves three lines, so the answer moves nothing. `RESULTS_API.enabled` in
`src/config.ts` turns the table and the CSP permission off together. Rejected: zod, a dependency
for one object; the parser is about 40 lines, with tests for a good answer, each missing field, wrong
types, ranges and the timeout.

### Pending demos and article are not rendered

The Hugging Face Spaces and the article are in `src/data/pending.ts` with `live: false` or `null`.
Nothing is rendered until they exist, so no visitor or crawler meets a dead link. Rejected:
hidden HTML, which crawlers and link checkers still follow.

## Search engines

### One Person record that names every profile

The home page carries one JSON-LD `ProfilePage` (Google's type for a page about one person) whose
main entity is a `Person` with my name, my birth name as `alternateName` (my
usernames still read "sicim") and a `sameAs` list of the profiles that link back here: GitHub,
LinkedIn, Hugging Face, XING, DEV and ORCID. Search engines use those two-way links to treat the profiles as
one person. A profile that does not link back is left out of the list.

### Descriptions under 160 characters

Bing flags longer meta descriptions and Google cuts them near that length. The two home pages have
hand-written ones; a project page's question and first answer sentence are cut after the last whole
word that fits (`src/lib/description.ts`).

### IndexNow for Bing and the others, Search Console for Google

The key file in `public/` lets the site tell Bing, Yandex, Seznam and Naver about changed pages
with one request to `api.indexnow.org` after a deploy; no account is needed. Google does not take
IndexNow, so the site is verified in Google Search Console and the sitemap is submitted there.
Rejected: a third-party SEO plugin, which would add code the CSP and the no-tracking rule forbid.

## Security

### Content-Security-Policy in a meta tag

GitHub Pages cannot send headers, so the policy is the first tag in every page (`src/security.ts`).
`default-src 'none'` blocks every kind of request, and each directive after it allows one kind the
site makes: scripts, styles, images and fonts from this origin, and `connect-src` the results API
alone (the site fetches nothing from itself). `worker-src 'none'` is written out because workers
fall back to `script-src`, not to `default-src`; `object-src 'none'` because scanners look for
it. Forms and base URL changes are off too, since those two do not fall back at all. `require-trusted-types-for 'script'` makes the browser refuse HTML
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
The ESLint 10 and Node 26 update of 30 November used `--before=2026-11-24`, the same seven days.

## Tests and CI

### Vitest and Testing Library for units, Playwright for browsers

Vitest runs in the same Vite pipeline as the build. Playwright drives Chromium, Firefox, WebKit, a
phone (Pixel 7) and Chromium with JavaScript off, and runs axe in light and dark mode. Rejected:
Jest (a second transform setup) and Cypress (no WebKit).

### ESLint 10 with the maintained jsx-a11y fork, Node 26 in every job

eslint-plugin-jsx-a11y has had no release since October 2024 and its peer range stops at ESLint 9,
so `npm ci` refuses ESLint 10 next to it. I replaced it with eslint-plugin-jsx-a11y-x, a fork by
es-tooling that supports ESLint 9 and 10. Its strict set runs on every `.tsx` file; a `div` with a
click handler and an `img` without `alt` still fail the lint with three errors. The fork asks for
minimatch 10, which has a denial-of-service advisory (GHSA-g3hv-75wg-m249) fixed only in 11.0.1, so
`overrides` in `package.json` gives it minimatch 11. The config uses ESLint's own `defineConfig`,
which replaces the deprecated `tseslint.config`. Rejected: staying on ESLint 9 until upstream moves,
and `--legacy-peer-deps`, which would hide every other peer conflict as well.

Every job runs Node 26, the LTS line since October, from one `.node-version` file. The Playwright
image already shipped Node 26, so the browser tests and the build now run on the same major.
`@types/node` follows that major by hand, and Dependabot leaves its major alone. Dependabot also
proposes `eslint` and `@eslint/*` as one group, so the core and its recommended rule set move in one
pull request.

### Browser tests answer the API from a recording

`tests/e2e/api.ts` gives every test page the API answer of 29 November 2026
(`tests/fixtures/results-api-summary.json`, the same file the unit tests read). No browser test
depends on the Hugging Face Space being awake, and the live-check tests route the URL again for an
answer that differs and for no answer at all.

### A local server that behaves like GitHub Pages

`scripts/serve.ts` serves `dist/` with Pages' rules (index files, trailing-slash redirects,
404.html with status 404, gzip), so tests and Lighthouse see what production serves.

### Checks of the built output

`scripts/verify-dist.ts` fails on a missing CSP, referrer policy, title, description or canonical,
on inline styles, on any inline script but the hashed one, on a page missing from the sitemap, on a
`robots.txt` that blocks crawlers or does not name the sitemap, and on text that must never be
published (her current employer's name, em dashes, placeholders) in the HTML, scripts, styles and
text files; the CV PDF is not read. Lighthouse skips its own `robots.txt` audit: it fetches the file
from inside the page, which the CSP rightly refuses, since `connect-src` allows only the results
API. Crawlers fetch the file on their own.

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
a commit SHA and every job starts with no permissions. actionlint finds nothing, and zizmor finds
nothing above its informational level (jobs without a display name). CSS is not validated: the W3C
CSS validator does not know scroll-driven animations or `@starting-style` yet. The Nu Html Checker's Content Security Policy messages are filtered: it checks the meta policy against `file:` URLs, where `'self'` matches nothing and script hashes are not applied, so it flags the site's own files. `tests/e2e/csp.spec.ts` listens for real `securitypolicyviolation` events in each browser on three pages and fails on any. Its note on trailing slashes in void tags is filtered as well: React writes `<meta />`, which HTML allows, and the checker files it as info, not as an error.

### Deploying from GitHub Actions, after one manual step

On a push to `main` that passes every check, `ci.yml` builds `dist/`, uploads it with
`actions/upload-pages-artifact` and publishes it with `actions/deploy-pages`. Only the build job
may write attestations and only the deploy job may write to Pages. One step cannot be done in code:
in the repository's Settings, under Pages, Build and deployment, the Source must be switched from
"Deploy from a branch" to "GitHub Actions", once, before this branch reaches `main`. Otherwise
Pages goes on serving the files of the `main` branch as they are, which after the merge would be the
unbuilt `index.html` template, not the site. Rejected: a `gh-pages` branch, which puts built files
into the history.

## Budgets and constants

| What                                       | Value                     | Where                                           |
| ------------------------------------------ | ------------------------- | ----------------------------------------------- |
| JavaScript before any interaction, gzipped | at most 90 KB (now 72 KB) | `scripts/check-budget.ts`                       |
| Lighthouse, mobile, each category          | at least 95               | `lighthouserc.json`                             |
| Cumulative layout shift                    | below 0.05                | `lighthouserc.json`, `tests/e2e/motion.spec.ts` |
| Largest contentful paint, simulated mobile | at most 2.5 s             | `lighthouserc.json`                             |
| Total blocking time, simulated mobile      | at most 200 ms            | `lighthouserc.json`                             |
| Printed home page                          | one A4 page               | `tests/e2e/motion.spec.ts`                      |
| Count-up duration                          | 900 ms                    | `src/config.ts`                                 |
| Results API timeout                        | 8 s                       | `src/config.ts`                                 |
| Simulation grid, Courant number, damping   | 160 cells, 0.5, 0.006     | `src/sim/settings.ts`                           |
| Contour levels, gain, thresholds           | 5, 4, 0.03 to 0.22        | `src/sim/contour.ts`                            |
