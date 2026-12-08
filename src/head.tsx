// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Zuhal Karadavut

import { GOOGLE_SITE_VERIFICATION, SITE_URL } from "./config.ts";
import { ABOUT, ABOUT_DE, ALTERNATE_NAMES, PERSON, PROFILES } from "./data/profile.ts";
import { clipDescription } from "./lib/description.ts";
import { PROJECTS, doiUrl } from "./data/projects.ts";
import type { Lang } from "./data/types.ts";
import { plainText } from "./lib/claim.ts";
import { pathOf, type Route } from "./routes.ts";

interface PageMeta {
  readonly title: string;
  readonly description: string;
  readonly lang: Lang;
  readonly index: boolean;
  readonly canonicalUrl?: string;
  readonly jsonLd: object;
}

const PERSON_ID = `${SITE_URL}/#person`;

function personLd(lang: Lang) {
  return {
    "@type": "Person",
    "@id": PERSON_ID,
    name: PERSON.name,
    givenName: "Zuhal",
    familyName: "Karadavut",
    // Birth name, full combined name and all handles, so any exact-match query finds the same person.
    alternateName: ALTERNATE_NAMES,
    jobTitle:
      lang === "de"
        ? "Informatikerin & Softwareentwicklerin"
        : "Computer Scientist & Software Engineer",
    // The same facts the page shows above the fold, so search engines and AI crawlers read one story.
    description: lang === "de" ? ABOUT_DE : ABOUT,
    image: `${SITE_URL}/portrait.jpg`,
    url: `${SITE_URL}/`,
    email: `mailto:${PERSON.email}`,
    address: { "@type": "PostalAddress", addressLocality: "Marburg", addressCountry: "DE" },
    alumniOf: { "@type": "CollegeOrUniversity", name: "Philipps-Universität Marburg" },
    knowsLanguage: ["de", "en", "tr"],
    knowsAbout: [
      "AI for Science",
      "Scientific computing",
      "Numerical simulation",
      "Formal verification",
      "Lean 4",
      "NVIDIA Warp",
      "WebGPU",
      "Rust",
      "Python",
      "PyTorch",
      "JAX",
      "PostgreSQL",
      "FastAPI",
      "Kubernetes",
      "Statistics for model comparison",
      "Model Context Protocol",
      "CUDA",
      "Quantization",
      "Speculative decoding",
      "LLM evaluation",
      "LLM inference",
      "llama.cpp",
      "vLLM",
      "TypeScript",
      "React",
    ],
    sameAs: PROFILES.filter((profile) => profile.sameAs).map((profile) => profile.href),
  };
}

/** The home page is about one person: Google's profile-page type with that person as its main entity. */
function profilePageLd(lang: Lang) {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    inLanguage: lang,
    url: lang === "de" ? `${SITE_URL}/de/` : `${SITE_URL}/`,
    mainEntity: personLd(lang),
  };
}

function metaFor(route: Route): PageMeta {
  switch (route.page) {
    case "home":
      return route.lang === "en"
        ? {
            title:
              "Zuhal Karadavut (Zuhal Sicim): AI for Science, numerical solvers and formal verification",
            description:
              "Computer scientist and software engineer in Germany: AI for Science, numerical solvers, formal verification, and merged fixes in SciPy and PhiFlow.",
            lang: "en",
            index: true,
            jsonLd: profilePageLd("en"),
          }
        : {
            title:
              "Zuhal Karadavut (Zuhal Sicim): AI for Science, numerische Solver und formale Verifikation",
            description:
              "Informatikerin und Softwareentwicklerin in Deutschland: AI for Science, numerische Solver, formale Verifikation und gemergte Fixes in SciPy und PhiFlow.",
            lang: "de",
            index: true,
            jsonLd: profilePageLd("de"),
          };
    case "project": {
      const project = PROJECTS[route.slug];
      return {
        title: `${route.slug}: question, answer and proof | Zuhal Karadavut`,
        description: clipDescription(
          `${project.question} ${plainText(project.answer).split(". ")[0] ?? ""}.`,
        ),
        lang: "en",
        index: true,
        jsonLd: {
          "@context": "https://schema.org",
          "@type": "SoftwareSourceCode",
          name: route.slug,
          description: project.question,
          codeRepository: `https://github.com/zuhalsicim/${route.slug}`,
          url: `${SITE_URL}${pathOf(route)}`,
          author: { "@type": "Person", "@id": PERSON_ID, name: PERSON.name, url: `${SITE_URL}/` },
          ...(project.doi === undefined ? {} : { identifier: doiUrl(project.doi) }),
        },
      };
    }
    case "note": {
      if (route.slug === "ghg-precision-audit") {
        return {
          title:
            "Atmospheric greenhouse gas and pressure precision audit: float32 and int16 drift | Zuhal Karadavut",
          description:
            "One-year hourly accumulation audit of column CO2 (420 ppm), CH4 (1,920 ppb), and surface pressure (101,325 Pa) showing how float32 drops 38 to 54 percent of updates and daily CF int16 packing erases background trends.",
          lang: "en",
          index: true,
          jsonLd: {
            "@context": "https://schema.org",
            "@type": "TechArticle",
            headline:
              "Atmospheric greenhouse gas and pressure precision audit: where float32 and CF int16 packing erase background drift",
            datePublished: "2026-12-07",
            url: `${SITE_URL}${pathOf(route)}`,
            author: {
              "@type": "Person",
              "@id": PERSON_ID,
              name: PERSON.name,
              url: `${SITE_URL}/`,
            },
          },
        };
      }
      return route.slug === "silent-numerical-bugs"
        ? {
            title: "Six bugs where the code returned a plausible number | Zuhal Karadavut",
            description:
              "Six concrete numerical and invariant failures across PhiFlow, Diffrax, winnow, mistral-common, a diffusion stencil, and a thermal surrogate where code exited cleanly with corrupted output.",
            lang: "en",
            index: true,
            jsonLd: {
              "@context": "https://schema.org",
              "@type": "TechArticle",
              headline: "Six bugs where the code returned a plausible number",
              datePublished: "2026-12-07",
              url: `${SITE_URL}${pathOf(route)}`,
              author: {
                "@type": "Person",
                "@id": PERSON_ID,
                name: PERSON.name,
                url: `${SITE_URL}/`,
              },
            },
          }
        : {
            title:
              "Testing for reward hacking on a coarse fluid grid (and finding none) | Zuhal Karadavut",
            description:
              "Pre-registered RL experiment testing whether policy gradient on a 12-cell lattice Boltzmann grid exploits discretization artifacts when rescored on a 48-cell reference grid.",
            lang: "en",
            index: true,
            jsonLd: {
              "@context": "https://schema.org",
              "@type": "TechArticle",
              headline: "Testing for reward hacking on a coarse fluid grid (and finding none)",
              datePublished: "2026-12-07",
              url: `${SITE_URL}${pathOf(route)}`,
              author: {
                "@type": "Person",
                "@id": PERSON_ID,
                name: PERSON.name,
                url: `${SITE_URL}/`,
              },
            },
          };
    }
    case "alias":
      return {
        title: `Zuhal Karadavut (@${route.slug}): AI for Science and scientific software portfolio`,
        description: clipDescription(
          `Profile of Zuhal Karadavut (née Sicim, @${route.slug}): computer scientist and software engineer in Germany with fixes merged into SciPy, PhiFlow, solver-benchmark, ClickHouse, and llama.cpp.`,
        ),
        lang: "en",
        index: true,
        canonicalUrl: `${SITE_URL}/`,
        jsonLd: profilePageLd("en"),
      };
    case "notFound":
      return {
        title: "Page not found | Zuhal Karadavut",
        description:
          "This page does not exist. The home page lists every result with its proof, in English and German.",
        lang: "en",
        index: false,
        jsonLd: { "@context": "https://schema.org", "@type": "WebPage", name: "Page not found" },
      };
  }
}

/** JSON inside <script> must not contain "</script>"; escaping "<" rules that out. */
function scriptSafeJson(value: object): string {
  return JSON.stringify(value).replaceAll("<", "\\u003c");
}

export function Head({ route }: { route: Route }) {
  const meta = metaFor(route);
  const url = `${SITE_URL}${pathOf(route)}`;
  const canonical = meta.canonicalUrl ?? url;
  const isHome = route.page === "home";
  return (
    <>
      <title>{meta.title}</title>
      <meta name="description" content={meta.description} />
      <meta name="author" content={PERSON.name} />
      {!meta.index && <meta name="robots" content="noindex" />}
      {meta.index && <link rel="canonical" href={canonical} />}
      {isHome && <link rel="alternate" hrefLang="en" href={`${SITE_URL}/`} />}
      {isHome && <link rel="alternate" hrefLang="de" href={`${SITE_URL}/de/`} />}
      {isHome && <link rel="alternate" hrefLang="x-default" href={`${SITE_URL}/`} />}
      {isHome && (
        <link
          rel="alternate"
          type="text/plain"
          href={`${SITE_URL}/llms.txt`}
          title="LLM-readable summary"
        />
      )}
      {isHome && <meta name="google-site-verification" content={GOOGLE_SITE_VERIFICATION} />}
      {/* The hero poster is the largest element on the home page; CSS alone would find it late.
          Masks load in CORS mode, so the preload must be CORS too or the file downloads twice. */}
      {isHome && (
        <link
          rel="preload"
          href="/hero-poster.png"
          as="image"
          fetchPriority="high"
          crossOrigin="anonymous"
        />
      )}
      {route.page === "project" && (
        <link rel="preload" href={`/thumbs/${route.slug}.webp`} as="image" fetchPriority="high" />
      )}
      <meta property="og:type" content={isHome || route.page === "alias" ? "profile" : "website"} />
      <meta property="og:site_name" content={PERSON.name} />
      <meta property="og:title" content={meta.title} />
      <meta property="og:description" content={meta.description} />
      <meta property="og:url" content={canonical} />
      <meta property="og:image" content={`${SITE_URL}/og.png`} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta
        property="og:image:alt"
        content={`${PERSON.name} (Zuhal Sicim), computer scientist and software engineer, with checkable results`}
      />
      <meta property="og:locale" content={meta.lang === "de" ? "de_DE" : "en_GB"} />
      {isHome && (
        <meta property="og:locale:alternate" content={meta.lang === "de" ? "en_GB" : "de_DE"} />
      )}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:creator" content="@zuhalsicim" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: scriptSafeJson(meta.jsonLd) }}
      />
    </>
  );
}
