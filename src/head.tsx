import { GOOGLE_SITE_VERIFICATION, SITE_URL } from "./config.ts";
import { ABOUT, PERSON, USERNAMES } from "./data/profile.ts";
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
  readonly jsonLd: object;
}

const PERSON_LD = {
  "@type": "Person",
  name: PERSON.name,
  givenName: "Zuhal",
  familyName: "Karadavut",
  // Birth name and usernames, so a search for either finds the same person.
  alternateName: [`Zuhal ${PERSON.birthName}`, ...USERNAMES],
  jobTitle: "ML engineer",
  // The same facts the page shows above the fold, so search engines and AI crawlers read one story.
  description: ABOUT,
  url: `${SITE_URL}/`,
  email: `mailto:${PERSON.email}`,
  address: { "@type": "PostalAddress", addressLocality: "Marburg", addressCountry: "DE" },
  alumniOf: { "@type": "CollegeOrUniversity", name: "Philipps-Universität Marburg" },
  knowsLanguage: ["de", "en", "tr"],
  knowsAbout: [
    "LLM inference",
    "LLM evaluation",
    "Quantization",
    "llama.cpp",
    "vLLM",
    "Retrieval-augmented generation",
    "Scientific computing",
    "Numerical simulation",
    "Statistics for model comparison",
    "Python",
    "TypeScript",
    "React",
    "Kubernetes",
  ],
  sameAs: [
    PERSON.github,
    PERSON.linkedin,
    PERSON.huggingface,
    PERSON.xing,
    PERSON.devto,
    PERSON.orcid,
  ],
};

/** The home page is about one person: Google's profile-page type with that person as its main entity. */
const PROFILE_PAGE_LD = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  mainEntity: PERSON_LD,
};

function metaFor(route: Route): PageMeta {
  switch (route.page) {
    case "home":
      return route.lang === "en"
        ? {
            title:
              "Zuhal Karadavut: ML engineer for LLM inference, evaluation and scientific computing",
            description:
              "ML engineer in Marburg, Germany: fixes merged into llama.cpp and SciPy, 4-bit LLM accuracy measured on 1,034 questions, simulators checked against exact answers.",
            lang: "en",
            index: true,
            jsonLd: PROFILE_PAGE_LD,
          }
        : {
            title:
              "Zuhal Karadavut: ML Engineer für LLM-Inferenz, Evaluation und wissenschaftliches Rechnen",
            description:
              "ML Engineer in Marburg: in llama.cpp und SciPy gemergte Fixes, 4-Bit-Genauigkeit von LLMs auf 1.034 Fragen, Simulatoren gegen exakte Lösungen geprüft.",
            lang: "de",
            index: true,
            jsonLd: PROFILE_PAGE_LD,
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
          author: { "@type": "Person", name: PERSON.name, url: `${SITE_URL}/` },
          ...(project.doi === undefined ? {} : { identifier: doiUrl(project.doi) }),
        },
      };
    }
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
  const isHome = route.page === "home";
  return (
    <>
      <title>{meta.title}</title>
      <meta name="description" content={meta.description} />
      <meta name="author" content={PERSON.name} />
      {!meta.index && <meta name="robots" content="noindex" />}
      {meta.index && <link rel="canonical" href={url} />}
      {isHome && <link rel="alternate" hrefLang="en" href={`${SITE_URL}/`} />}
      {isHome && <link rel="alternate" hrefLang="de" href={`${SITE_URL}/de/`} />}
      {isHome && <link rel="alternate" hrefLang="x-default" href={`${SITE_URL}/`} />}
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
      <meta property="og:type" content={isHome ? "profile" : "website"} />
      <meta property="og:site_name" content={PERSON.name} />
      <meta property="og:title" content={meta.title} />
      <meta property="og:description" content={meta.description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={`${SITE_URL}/og.png`} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta
        property="og:image:alt"
        content={`${PERSON.name}, ML engineer, with checkable results`}
      />
      <meta property="og:locale" content={meta.lang === "de" ? "de_DE" : "en_GB"} />
      {isHome && (
        <meta property="og:locale:alternate" content={meta.lang === "de" ? "en_GB" : "de_DE"} />
      )}
      <meta name="twitter:card" content="summary_large_image" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: scriptSafeJson(meta.jsonLd) }}
      />
    </>
  );
}
