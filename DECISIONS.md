# Decisions

One entry per real choice: what I chose, why, and what I rejected. Numbers in the budgets section
are the constants the code and CI use; the file that holds each one is named.

## Stack

### React 19, Vite 8, TypeScript 6 in strict mode

React for components with types and tests, Vite for a fast build with code splitting, TypeScript
with every strict flag (`noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, unused locals and
parameters). TypeScript 6.0 rather than 7: typescript-eslint, which runs the type-aware lint rules,
supports TypeScript below 6.1. Rejected: Next.js and Astro, which bring a server or a framework of
their own for thirteen static pages.

### Prerendering with my own 50-line script

`vite build` makes the browser bundle, `vite build --ssr` makes a server bundle, and
`scripts/prerender.ts` calls `renderToString` for every route and writes one HTML file per page.
Crawlers and ATS scanners read the full text without running JavaScript. Rejected: a single-page
app (empty HTML for crawlers) and vite-ssg-style plugins (a dependency for what one loop does).

### Islands instead of hydrating the whole page

The content is static HTML. React hydrates only five parts that change: the theme switch, the
command palette, the automaton band, the hero and the live results check (`src/islands.tsx`).
Hydrating everything would ship every sentence twice, once in the HTML and once in the JavaScript:
95 KB gzipped, over the budget. With islands the home page loads 74 KB before any interaction,
almost all of it React itself. Rejected: full hydration, and Preact (React 19's types, SSR APIs and
Testing Library bindings work directly without a compatibility layer).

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
went in. how-many-questions has no result files, because its figures are what its code computes:
each links to the README example, decision or test that states it at the pinned commit. Every README
example there is a test, the CI run of that commit passed them all, and I recomputed the one figure
no test checks, the normal approximation's 626 questions. Thesis figures are quoted "as reported"
and carry no link, because they were not re-scored.

### Archive DOIs next to the proof

sql-under-compression and how-many-questions are archived on Zenodo; each record lists me as its
creator with my ORCID iD. A project may carry the bare all-versions DOI in an optional `doi` field.
The project page lists it last under Proof as a doi.org link, and the page's `SoftwareSourceCode`
JSON-LD names it as `identifier`. The all-versions DOI resolves to the newest release, not to the
commit the figures come from, so it is not a source and no figure may cite it.
`src/pages/ProjectPage.test.tsx` checks that every DOI is written bare and shows up in both places,
and that a project without one shows none. Rejected: the DOI of a single version, which would have to
change with every release, and doi.org among the permalink patterns, which would let a figure cite a
link whose target moves.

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
and illustrations, which say nothing about the work. The one gradient is the automaton band's,
navy to the accent's cobalt: it is the ground a computation is drawn on, and the page explains it.

### Charts as plain SVG

Each chart (`src/components/Chart.tsx`) is drawn at build time. Every row is a link to the file
that proves it, and hover or focus shows that file's name with CSS only, so it works without
JavaScript. Rejected: chart libraries, which would add tens of kilobytes for one small chart per
project.

### Print as a one-page summary

`src/styles/print.css` turns the home page into a two-column A4 page; a Playwright test counts the
pages of the PDF. Rejected: a separate print page that could drift from the site.

### Profile links with their logos

Every profile is one entry of `PROFILES` in `src/data/profile.ts`. The contact lists, the
open-source section, the alias pages, the Person record, llms.txt and the command palette all read
that list, so a new profile is one entry there and its logo. Each link shows the brand logo before
its name: an inline `<svg>` with one path, one em high on the baseline of the text, filled with
`currentColor`, so it takes the colour of the link in both themes and on hover. The logo has
`aria-hidden` and `focusable="false"`; the visible name stays the name of the link. The paths are
copied from Simple Icons 16.39.0 (CC0) into `src/components/logos.ts`. LinkedIn left Simple Icons
in 14.0.0, so its path comes from 13.21.0, the last release that had it, under the same licence.
Simple Icons has Kaggle only as its wordmark, which cannot be read at text size, so the logo is the
first letter of that wordmark, the k. The paths go into the HTML and never into the islands, so the
JavaScript before any interaction does not grow. Rejected: an icon font (a font file for fourteen
glyphs, read out as stray letters when it fails to load), the simple-icons package or another icon
library (over 3,400 icons installed for fourteen paths), `<img>` files (a request each, and an
image cannot take the colour of the link), and brand colours (several brands are black, which
disappears in dark mode).

Printed, the logos are left out. The contact line prints the six profiles it printed before, each
with its address (`printed` in `PROFILES`), and the open-source section its three package
listings. The other profiles are screen-only, because fourteen addresses do not fit on one page.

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

## The automaton band

### Rule 30, checked against the picture it follows

The band follows a picture I liked: an elementary cellular automaton grown from one cell, time
running to the right, light cells on navy turning to blue. It looked like Rule 30, so I checked
before building. I decoded the picture, fitted its cell grid (3.54 pixels per cell) and read all
99 rows of 302 generations. Rule 30 predicts each generation from the one before with 0.5 % of
cells wrong; the next best of the 256 rules, Rule 26, gets 11.7 % wrong. Grown from the single
cell in the picture's first column, Rule 30 reproduces 29,844 of the 29,898 cells; the 54 others
are single cells where compression blurred the picture. A cell's left neighbour is drawn above
it, which puts Rule 30's regular edge at the top, as in the picture.

### A band at the top, with nothing written over it

The band spans the page under the top bar of the two home pages, 8.5 to 17 rem high. Text over a
moving pattern has no contrast anyone can guarantee, so no text sits on cells: the one label is in
the bottom left corner, which the cells, spreading from the first one at 45 degrees, never reach.
Rejected: a background for the whole site (text on cells everywhere, and on pages meant for
reading), behind the intro (the same contrast problem) and behind the wave hero (two pictures on
top of each other).

### Living with the wave hero

The band is the discrete model, the hero the continuous one. The band grows once after load and
stops; the hero waits for an interaction and runs while it is on screen. They share the
reduced-motion hook and the visibility observer, and the band's growth runs on the compositor, so
the two never compete for the main thread. Rejected: replacing the hero (it shows a different kind
of model) and drawing both on one canvas (two unrelated pictures, one shader).

### Computed and painted once, grown by the compositor

The band is computed and painted once, then grown by animations the browser's compositor runs.
Computing it is cheap: 281 generations of 631 cells for a 1440-pixel band at a pixel ratio of 2,
0.8 ms in plain JavaScript (`grow()` in `src/automaton/rule.ts`). Painting is one small image, a
pixel per cell, scaled up to the cell pitch without smoothing, and a few hundred thin clears for
the gaps, instead of a rectangle per cell (`paintCells()` in `src/automaton/animation.ts`). Three
layers hold the result: the cells at their usual opacity, the same cells bright for the glow at
the growth front, and, after a click, the cells that changed. Each layer is a window, an element
that clips a canvas as wide as the band. Moving the window right by x and the canvas left by x
moves the clip's edge and leaves the cells where they are. Both are transforms, so the Web
Animations API hands them to the compositor, and `steps()` timing moves the edge a whole column,
one generation, at a time.

The first version drew every frame in a worker on an OffscreenCanvas. It ran smoothly on my
machine, but on CI's runners, which have few cores and no GPU, the frames the worker sent to the
page cost the page enough that in two of nine CI runs Lighthouse measured more than the 200 ms
blocking-time budget on the home page (973 and 285 ms), and the second stopped a deploy. Now
nothing is drawn while the band grows, and the worker's CSP exceptions (`worker-src` and a
Trusted Types policy) are gone. Rejected: a WebGPU compute shader (a dispatch for a few hundred
cells costs more than the work, and browsers without WebGPU would need a second path), WebGL2
(squares on a grid need no shader; the hero needs one because it computes contour lines per
pixel), drawing every frame (the CI runs above), and the pre-rendered still as the band (nothing
computed in the browser, and no way to flip a cell). Where the browser has no Web Animations, the
band shows the still.

### Once, in under five seconds, paused off screen

The band starts once the page has loaded and the browser is idle (`requestIdleCallback`, or a
timeout after the load event in Safari, which lacks it), so painting it never competes with
loading the page; until then the band shows its first cell. It grows at 90 generations per second,
in no less than 2 and no more than 4 s whatever the width, and the glow leaves the band a few
generations later. WCAG 2.2.2 asks for a pause control on motion that starts by itself and lasts
longer than five seconds; ending sooner needs none, and `settings.test.ts` checks the limit for
widths up to 7680 pixels. The growth pauses off screen (IntersectionObserver) and in a hidden tab.
Once the band has grown, `sessionStorage` notes it for this tab and later page views show it grown
at once; the theme boot script reads the note, so even the first paint shows the grown band. The
note never leaves the browser.

### Flipping a cell

A click on the grown band flips the cell under it. The page runs the automaton again from there,
paints the cells that come out different in orange into the third layer and sweeps them to the
right edge with the same kind of animation; they stay and fade within 5 s. Rule 30 is left XOR
(centre OR right), so a flipped cell always flips the next value of the cell whose left neighbour
it is, the one below it on the band: the change runs down exactly one row per generation and
spreads upward more slowly. The rows are computed wider than the band by its height plus its
length, so the change is exact inside the band; a test compares it with rows twice as wide, and
another checks the downward speed.

### A still for reduced motion and without JavaScript

`scripts/make-automaton-poster.ts` renders the grown band at build time with the same rule and
layout code: 2000 by 284 pixels, 14 KB, one image pixel per CSS pixel. The stylesheet puts it at
the same apex and scales it with `image-rendering: pixelated`, so at pixel ratios 1 and 2 it
matches the painted band pixel for pixel. It shows without JavaScript, with reduced motion, where
the browser cannot animate the band, and for the first paint of a later page view; otherwise it
has `display: none` and is never downloaded. `settings.test.ts` reads the stylesheet and checks its
apex, cell size, cell opacity and poster size against the layout code.

### The explanation is static text

The section "Rule 30: the band at the top" at the end of the home page shows the rule as Wolfram
draws it, eight patterns and their results, and says in a few sentences what the band is and why
it is there. Its text lives in `src/data/rule-30.ts`, not in `src/i18n.ts`: the islands ship
`i18n.ts` in their JavaScript, and the section would have added 2 KB to it. The statement that
nobody has proved the centre column never repeats links to Wolfram's prize announcement. The unit
tests check the table, the first 100 cells of the centre column against OEIS A051023, the lit
cells of the first 40 generations against OEIS A070952, the light cone, the mirror image (Rule 86)
and the flip. The band and the section are left out of print.

## Functions

### Command palette on a native dialog

Ctrl+K or Cmd+K opens a `<dialog>`: the browser traps focus, closes it on Escape and returns focus.
The input is an ARIA combobox and arrow keys move through the list. The palette is a separate 2 KB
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

### Demos and the article are rendered only once they exist

The Hugging Face Spaces and the article are in `src/data/pending.ts`. A Space is rendered only
while its `live` is true and the article only while it is not `null`, so no visitor or crawler meets
a dead link. The four Spaces and the article went public on 29 November 2026 and are switched on;
the weekly run checks that their links still answer. The article is in English, so the German page
keeps its title and says so. Both sections are links and stay out of the printed summary. Rejected:
hidden HTML, which crawlers and link checkers still follow.

## Search engines

### One Person record that names every profile

The home page carries one JSON-LD `ProfilePage` (Google's type for a page about one person) whose
main entity is a `Person` with my name, my birth name and my usernames as `alternateName` (the
usernames still read "sicim": zuhalsicim on GitHub, Kaggle, X and DEV, ZuhalSicim on Hugging Face)
and a `sameAs` list of my profile pages. Search engines use the links between those pages and this
site to treat them as one person, and the usernames let a search for one of them find the same
record. `sameAs` takes every entry of `PROFILES` marked `sameAs`, the pages about me from GitHub
to PyPI. The GitHub Marketplace listing and the registry search are pages about a project, so they
stay out.

### llms.txt, built from the same data as the pages

`/llms.txt` is the home page as plain Markdown for language models, in the form llmstxt.org
describes: my name, one paragraph that also says whose usernames these are, every result with its
proof links, then headed lists of the projects, demos, pull requests and profiles. `src/llms.ts`
builds it at build time from the data modules the pages use, so it cannot state a number the pages
do not state. `verify-dist` fails when a page of the sitemap is missing from it and reads it for
the text that must never be published. Rejected: a hand-written file in `public/`, which would
drift from the pages, and a second file with the full text of every page, because the pages are
already complete without JavaScript.

### Descriptions under 160 characters

Bing flags longer meta descriptions and Google cuts them near that length. The two home pages have
hand-written ones; a project page's question and first answer sentence are cut after the last whole
word that fits (`src/lib/description.ts`).

### IndexNow for Bing and the others, Search Console for Google

The key file in `public/` lets the site tell Bing, Yandex, Seznam and Naver about changed pages
with one request to `api.indexnow.org` after a deploy; no account is needed. Google does not take
IndexNow, so the site is verified in Google Search Console and the sitemap is submitted there.
Rejected: a third-party SEO plugin, which would add code the CSP and the no-tracking rule forbid.

### A Bluesky handle on my domain

`public/.well-known/atproto-did` holds my Bluesky DID and nothing else, not even a line break: it is
how Bluesky checks over HTTPS that zuhalsicimkaradavut.com may be my handle. The site links the
profile by that DID, which stays the same when the handle changes, and `verify-dist` fails if the
file holds anything but one DID or the home page links another one. Bluesky reads the first line of
the body and ignores the content type, so the type Pages picks for a file without an extension does
not matter. `actions/upload-pages-artifact` leaves out names that start with a dot unless
`include-hidden-files` is set, so `ci.yml` sets it. Vite's `manifest: true` went at the same time:
nothing read the manifest, and its `.vite/` folder would have been published too. Rejected: a DNS
TXT record, which would live outside this repository and its checks.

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

On 6 December Dependabot reported glob (GHSA-c6wh-w8c3-cv3g, fixed only in 14.0.6) and opened no pull
request. The copy it meant was glob 7.2.3, three levels below `@lhci/cli`: its newest release still
asks for chrome-launcher 0.13, which deletes its temporary profile with rimraf 3, and rimraf 3 needs
glob 7, a line the fix was not ported to. `overrides` now gives `@lhci/cli` chrome-launcher 1.2.3, the
version Lighthouse itself had already installed. It deletes the profile with Node's own `fs.rmSync`,
so rimraf, glob 7 and eleven more packages left the lockfile. `@lhci/cli` uses the launcher for one
call, `Launcher.getInstallations()`, which 1.2.3 still has, and the Lighthouse job in CI runs on it.
Rejected: dismissing the alert as unreachable. The advisory is about glob's `ignore` option, which
rimraf 3 does not set by itself, so that may be true today, and nobody would check it again.

## Tests and CI

### Vitest and Testing Library for units, Playwright for browsers

Vitest runs in the same Vite pipeline as the build. Playwright drives Chromium, Firefox, WebKit, a
phone (Pixel 7) and Chromium with JavaScript off, and runs axe in light and dark mode. Rejected:
Jest (a second transform setup) and Cypress (no WebKit). A failed browser test keeps a screenshot
of the page, which CI uploads with the report: CI's Linux WebKit and Firefox render in software and
do not always behave like the browsers on a development machine, so a CI failure has to show what
was on screen.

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
published (private terms matched by SHA-256 digest, em dashes, placeholders) in the HTML, scripts,
styles and text files; the CV PDF is not read. Lighthouse skips its own `robots.txt` audit: it fetches the file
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
| JavaScript before any interaction, gzipped | at most 90 KB (now 74 KB) | `scripts/check-budget.ts`                       |
| Lighthouse, mobile, each category          | at least 95               | `lighthouserc.json`                             |
| Cumulative layout shift                    | below 0.05                | `lighthouserc.json`, `tests/e2e/motion.spec.ts` |
| Largest contentful paint, simulated mobile | at most 2.5 s             | `lighthouserc.json`                             |
| Total blocking time, simulated mobile      | at most 200 ms            | `lighthouserc.json`                             |
| Printed home page                          | one A4 page               | `tests/e2e/motion.spec.ts`                      |
| Count-up duration                          | 900 ms                    | `src/config.ts`                                 |
| Results API timeout                        | 8 s                       | `src/config.ts`                                 |
| Simulation grid, Courant number, damping   | 160 cells, 0.5, 0.006     | `src/sim/settings.ts`                           |
| Contour levels, gain, thresholds           | 5, 4, 0.03 to 0.22        | `src/sim/contour.ts`                            |
| Automaton cell pitch, first cell           | 4 CSS px, 22 % across     | `src/automaton/settings.ts`                     |
| Automaton growth                           | 2 to 4 s, 90 per second   | `src/automaton/settings.ts`                     |
