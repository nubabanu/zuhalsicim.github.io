// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Zuhal Karadavut

import { GOOGLE_SITE_VERIFICATION, SITE_URL } from "./config.ts";
import { ABOUT, ABOUT_DE, ABOUT_TR, ALTERNATE_NAMES, PERSON, PROFILES } from "./data/profile.ts";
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

const OG_LOCALE: Readonly<Record<Lang, string>> = {
  en: "en_GB",
  de: "de_DE",
  tr: "tr_TR",
};

const JOB_TITLE: Readonly<Record<Lang, string>> = {
  en: "Computer Scientist & Software Engineer",
  de: "Informatikerin & Softwareentwicklerin",
  tr: "Bilgisayar Bilimci & Yazılım Mühendisi",
};

const PERSON_ABOUT: Readonly<Record<Lang, string>> = {
  en: ABOUT,
  de: ABOUT_DE,
  tr: ABOUT_TR,
};

function personLd(lang: Lang) {
  return {
    "@type": "Person",
    "@id": PERSON_ID,
    name: PERSON.name,
    givenName: "Zuhal",
    familyName: "Karadavut",
    // Birth name, full combined name and all handles, so any exact-match query finds the same person.
    alternateName: ALTERNATE_NAMES,
    jobTitle: JOB_TITLE[lang],
    // The same facts the page shows above the fold, so search engines and AI crawlers read one story.
    description: PERSON_ABOUT[lang],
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
    url: lang === "en" ? `${SITE_URL}/` : `${SITE_URL}/${lang}/`,
    mainEntity: personLd(lang),
  };
}

function metaFor(route: Route): PageMeta {
  switch (route.page) {
    case "home":
      if (route.lang === "tr") {
        return {
          title:
            "Zuhal Karadavut (Zuhal Sicim): AI for Science, nümerik solverlar ve formel doğrulama",
          description:
            "Almanya'da yaşayan bilgisayar bilimci ve yazılım mühendisi: AI for Science, nümerik solverlar, formel doğrulama ve SciPy ile PhiFlow'a merge edilen düzeltmeler.",
          lang: "tr",
          index: true,
          jsonLd: profilePageLd("tr"),
        };
      }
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
      const titleSuffix: Readonly<Record<Lang, string>> = {
        en: "question, answer and proof",
        de: "Frage, Antwort und Nachweis",
        tr: "soru, cevap ve kanıt",
      };
      const description =
        route.lang === "en"
          ? `${project.question} ${plainText(project.answer).split(". ")[0] ?? ""}.`
          : `${project.hook[route.lang]} ${plainText(project.summary[route.lang])}`;
      return {
        title: `${route.slug}: ${titleSuffix[route.lang]} | Zuhal Karadavut`,
        description: clipDescription(description),
        lang: route.lang,
        index: true,
        jsonLd: {
          "@context": "https://schema.org",
          "@type": "SoftwareSourceCode",
          inLanguage: route.lang,
          name: route.slug,
          description: route.lang === "en" ? project.question : project.hook[route.lang],
          codeRepository: `https://github.com/zuhalsicim/${route.slug}`,
          url: `${SITE_URL}${pathOf(route)}`,
          author: { "@type": "Person", "@id": PERSON_ID, name: PERSON.name, url: `${SITE_URL}/` },
          ...(project.doi === undefined ? {} : { identifier: doiUrl(project.doi) }),
        },
      };
    }
    case "note": {
      if (route.slug === "ghg-precision-audit") {
        const meta = {
          en: {
            headline:
              "Atmospheric greenhouse gas and pressure precision audit: where float32 and CF int16 packing erase background drift",
            title:
              "Atmospheric greenhouse gas and pressure precision audit: float32 and int16 drift | Zuhal Karadavut",
            description:
              "One-year hourly accumulation audit of column CO2 (420 ppm), CH4 (1,920 ppb), and surface pressure (101,325 Pa) showing how float32 drops 38 to 54 percent of updates and daily CF int16 packing erases background trends.",
          },
          de: {
            headline:
              "Präzisionsprüfung für atmosphärische Treibhausgase und Luftdruck: wo float32 und CF-int16-Packing Hintergrunddrift auslöschen",
            title:
              "Präzisionsprüfung für atmosphärische Treibhausgase und Luftdruck: float32- und int16-Drift | Zuhal Karadavut",
            description:
              "Einjährige stündliche Akkumulationsprüfung für Säulen-CO2 (420 ppm), CH4 (1.920 ppb) und Bodendruck (101.325 Pa): wie float32 38 bis 54 Prozent der Updates verwirft und tägliches CF-int16-Packing Hintergrundtrends löscht.",
          },
          tr: {
            headline:
              "Atmosferik sera gazı ve basınç precision denetimi: float32 ve CF int16 paketlemesinin arka plan kaymasını sildiği yerler",
            title:
              "Atmosferik sera gazı ve basınç precision denetimi: float32 ve int16 kayması | Zuhal Karadavut",
            description:
              "Sütun CO2 (420 ppm), CH4 (1.920 ppb) ve yüzey basıncının (101.325 Pa) bir yıllık saatlik birikim denetimi: float32'nin güncellemelerin yüzde 38 ile 54'ünü nasıl düşürdüğü ve günlük CF int16 paketlemesinin arka plan trendlerini nasıl sildiği.",
          },
        }[route.lang];
        return {
          title: meta.title,
          description: meta.description,
          lang: route.lang,
          index: true,
          jsonLd: {
            "@context": "https://schema.org",
            "@type": "TechArticle",
            inLanguage: route.lang,
            headline: meta.headline,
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
      if (route.slug === "silent-numerical-bugs") {
        const meta = {
          en: {
            headline: "Six bugs where the code returned a plausible number",
            description:
              "Six concrete numerical and invariant failures across PhiFlow, Diffrax, winnow, mistral-common, a diffusion stencil, and a thermal surrogate where code exited cleanly with corrupted output.",
          },
          de: {
            headline: "Sechs Fehler, bei denen der Code eine plausible Zahl zurückgab",
            description:
              "Sechs konkrete numerische Fehler und Invariantenverletzungen in PhiFlow, Diffrax, winnow, mistral-common, einem Diffusions-Stencil und einem thermischen Surrogat, bei denen der Code fehlerfrei mit verfälschter Ausgabe endete.",
          },
          tr: {
            headline: "Kodun makul görünen bir sayı döndürdüğü altı hata",
            description:
              "PhiFlow, Diffrax, winnow, mistral-common, bir difüzyon stencil'i ve bir termal surrogate üzerinde kodun hatasız tamamlanıp bozuk çıktı verdiği altı somut nümerik ve değişmez ihlali.",
          },
        }[route.lang];
        return {
          title: `${meta.headline} | Zuhal Karadavut`,
          description: meta.description,
          lang: route.lang,
          index: true,
          jsonLd: {
            "@context": "https://schema.org",
            "@type": "TechArticle",
            inLanguage: route.lang,
            headline: meta.headline,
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
      const meta = {
        en: {
          headline: "Testing for reward hacking on a coarse fluid grid (and finding none)",
          description:
            "Pre-registered RL experiment testing whether policy gradient on a 12-cell lattice Boltzmann grid exploits discretization artifacts when rescored on a 48-cell reference grid.",
        },
        de: {
          headline: "Test auf Reward Hacking auf einem groben Strömungsgitter (ohne Befund)",
          description:
            "Vorab festgelegtes RL-Experiment zur Frage, ob Policy Gradient auf einem 12-Zellen-Lattice-Boltzmann-Gitter Diskretisierungsartefakte ausnutzt, wenn es auf einem 48-Zellen-Referenzgitter neu bewertet wird.",
        },
        tr: {
          headline: "Kaba bir akışkan ızgarasında reward hacking testi (ve bulunmaması)",
          description:
            "12 hücrelik bir lattice Boltzmann ızgarasında eğitilen policy gradient politikasının, 48 hücrelik referans ızgarasında yeniden puanlandığında ayrıklaştırma kusurlarını sömürüp sömürmediğini ölçen ön-kayıtlı RL deneyi.",
        },
      }[route.lang];
      return {
        title: `${meta.headline} | Zuhal Karadavut`,
        description: meta.description,
        lang: route.lang,
        index: true,
        jsonLd: {
          "@context": "https://schema.org",
          "@type": "TechArticle",
          inLanguage: route.lang,
          headline: meta.headline,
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
          "This page does not exist. The home page lists every result with its proof, in English, German and Turkish.",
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
  const isProject = route.page === "project";
  const isNote = route.page === "note";
  const alternateLocales: readonly string[] =
    isHome || isProject || isNote
      ? (["en", "de", "tr"] as const)
          .filter((code) => code !== meta.lang)
          .map((code) => OG_LOCALE[code])
      : [];
  return (
    <>
      <title>{meta.title}</title>
      <meta name="description" content={meta.description} />
      <meta name="author" content={PERSON.name} />
      {!meta.index && <meta name="robots" content="noindex" />}
      {meta.index && <link rel="canonical" href={canonical} />}
      {isHome && <link rel="alternate" hrefLang="en" href={`${SITE_URL}/`} />}
      {isHome && <link rel="alternate" hrefLang="de" href={`${SITE_URL}/de/`} />}
      {isHome && <link rel="alternate" hrefLang="tr" href={`${SITE_URL}/tr/`} />}
      {isHome && <link rel="alternate" hrefLang="x-default" href={`${SITE_URL}/`} />}
      {isProject && (
        <>
          <link rel="alternate" hrefLang="en" href={`${SITE_URL}/projects/${route.slug}/`} />
          <link rel="alternate" hrefLang="de" href={`${SITE_URL}/de/projects/${route.slug}/`} />
          <link rel="alternate" hrefLang="tr" href={`${SITE_URL}/tr/projects/${route.slug}/`} />
          <link rel="alternate" hrefLang="x-default" href={`${SITE_URL}/projects/${route.slug}/`} />
        </>
      )}
      {isNote && (
        <>
          <link rel="alternate" hrefLang="en" href={`${SITE_URL}/notes/${route.slug}/`} />
          <link rel="alternate" hrefLang="de" href={`${SITE_URL}/de/notes/${route.slug}/`} />
          <link rel="alternate" hrefLang="tr" href={`${SITE_URL}/tr/notes/${route.slug}/`} />
          <link rel="alternate" hrefLang="x-default" href={`${SITE_URL}/notes/${route.slug}/`} />
        </>
      )}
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
      {isProject && (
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
      <meta property="og:locale" content={OG_LOCALE[meta.lang]} />
      {alternateLocales.map((locale) => (
        <meta key={locale} property="og:locale:alternate" content={locale} />
      ))}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:creator" content="@zuhalsicim" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: scriptSafeJson(meta.jsonLd) }}
      />
    </>
  );
}
