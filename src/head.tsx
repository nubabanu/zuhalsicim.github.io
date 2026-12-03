import { GOOGLE_SITE_VERIFICATION, SITE_URL } from "./config.ts";
import { ABOUT, ABOUT_DE, ALTERNATE_NAMES, PERSON } from "./data/profile.ts";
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
    jobTitle: lang === "de" ? "AI / ML Engineer" : "AI / ML engineer",
    // The same facts the page shows above the fold, so search engines and AI crawlers read one story.
    description: lang === "de" ? ABOUT_DE : ABOUT,
    image: `${SITE_URL}/portrait.jpg`,
    url: `${SITE_URL}/`,
    email: `mailto:${PERSON.email}`,
    address: { "@type": "PostalAddress", addressLocality: "Marburg", addressCountry: "DE" },
    alumniOf: { "@type": "CollegeOrUniversity", name: "Philipps-Universität Marburg" },
    knowsLanguage: ["de", "en", "tr"],
    knowsAbout: [
      "LLM inference",
      "Speculative decoding",
      "CUDA",
      "LLM evaluation",
      "Quantization",
      "llama.cpp",
      "vLLM",
      "Model Context Protocol",
      "Retrieval-augmented generation",
      "FastAPI",
      "PostgreSQL",
      "PyTorch",
      "JAX",
      "Kubernetes",
      "Scientific computing",
      "Numerical simulation",
      "Statistics for model comparison",
      "Lean 4",
      "Rust",
      "Python",
      "TypeScript",
      "React",
    ],
    sameAs: [
      PERSON.github,
      PERSON.linkedin,
      PERSON.huggingface,
      PERSON.xing,
      PERSON.devto,
      PERSON.medium,
      PERSON.x,
      PERSON.pypi,
      PERSON.orcid,
    ],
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
              "Zuhal Karadavut (Zuhal Sicim): AI / ML engineer for LLM inference, evaluation and scientific computing",
            description:
              "AI/ML engineer in Marburg (Germany or EMEA remote): fixes merged into llama.cpp, SciPy and ClickHouse, 4-bit LLM evals on 1,034 questions and simulators.",
            lang: "en",
            index: true,
            jsonLd: profilePageLd("en"),
          }
        : {
            title:
              "Zuhal Karadavut (Zuhal Sicim): KI- / ML-Engineer für LLM-Inferenz, Evaluation und wissenschaftliches Rechnen",
            description:
              "KI-/ML-Engineer in Marburg (Deutschland/EMEA-Remote): Fixes in llama.cpp, SciPy und ClickHouse gemerged, 4-Bit-LLM-Evaluation auf 1.034 Fragen, Simulatoren.",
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
    case "alias":
      return {
        title: `Zuhal Karadavut (@${route.slug}): AI / ML engineer portfolio and proof`,
        description: clipDescription(
          `Profile of Zuhal Karadavut (née Sicim, @${route.slug}): AI/ML engineer with fixes merged into llama.cpp, SciPy and ClickHouse, open to Germany/EMEA remote.`,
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
        content={`${PERSON.name} (Zuhal Sicim), AI / ML engineer, with checkable results`}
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
