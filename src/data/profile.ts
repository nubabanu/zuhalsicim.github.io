// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Zuhal Karadavut

import type { Localized } from "./types.ts";

export const PERSON = {
  name: "Zuhal Karadavut",
  birthName: "Sicim",
  email: "sicimzuhal@gmail.com",
  cv: "/Zuhal_Karadavut_CV.pdf",
  cvDe: "/Zuhal_Karadavut_Lebenslauf.pdf",
} as const;

interface Profile {
  /** Also names its logo in src/components/logos.ts. */
  readonly id: string;
  /** The visible text of the link, and so its accessible name. */
  readonly label: string;
  readonly href: string;
  /** My name there, for llms.txt, when it is one of my usernames. */
  readonly handle?: string;
  /** What I published there. The open-source section lists every profile that has one. */
  readonly published?: string;
  /** A page about me, not about one project, so the Person record names it in sameAs. */
  readonly sameAs: boolean;
  /** Printed with its address on the one-page summary, which has room for six. */
  readonly printed: boolean;
}

/**
 * Every profile, in the order the contact list shows them. Adding a profile is one entry here
 * and its logo; the pages, the Person record, llms.txt and the command palette read this list.
 * Bluesky is linked by its DID, which stays the same when the handle changes.
 */
const PROFILE_LIST = [
  {
    id: "github",
    label: "GitHub",
    href: "https://github.com/zuhalsicim",
    handle: "zuhalsicim",
    sameAs: true,
    printed: true,
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/zuhal-sicim-70908b167",
    sameAs: true,
    printed: true,
  },
  {
    id: "huggingface",
    label: "Hugging Face",
    href: "https://huggingface.co/ZuhalSicim",
    handle: "ZuhalSicim",
    sameAs: true,
    printed: true,
  },
  {
    id: "kaggle",
    label: "Kaggle",
    href: "https://www.kaggle.com/zuhalsicim",
    handle: "zuhalsicim",
    sameAs: true,
    printed: false,
  },
  {
    id: "x",
    label: "X",
    href: "https://x.com/zuhalsicim",
    handle: "@zuhalsicim",
    sameAs: true,
    printed: false,
  },
  {
    id: "bluesky",
    label: "Bluesky",
    href: "https://bsky.app/profile/did:plc:coo2sbjk23pqqift2ujo5lqh",
    handle: "@zuhalsicimkaradavut.com",
    sameAs: true,
    printed: false,
  },
  {
    id: "xing",
    label: "XING",
    href: "https://www.xing.com/profile/Zuhal_Karadavut",
    sameAs: true,
    printed: true,
  },
  {
    id: "wellfound",
    label: "Wellfound",
    href: "https://wellfound.com/u/zuhal-karadavut",
    sameAs: true,
    printed: false,
  },
  {
    id: "devto",
    label: "DEV",
    href: "https://dev.to/zuhalsicim",
    handle: "zuhalsicim",
    sameAs: true,
    printed: true,
  },
  {
    id: "medium",
    label: "Medium",
    href: "https://medium.com/@sicimzuhal",
    sameAs: true,
    printed: false,
  },
  {
    id: "orcid",
    label: "ORCID",
    href: "https://orcid.org/0009-0008-0228-3282",
    sameAs: true,
    printed: true,
  },
  {
    id: "pypi",
    label: "PyPI",
    href: "https://pypi.org/user/zuhalsicim/",
    published: "4 packages",
    sameAs: true,
    printed: false,
  },
  {
    id: "marketplace",
    label: "GitHub Marketplace",
    href: "https://github.com/marketplace/actions/release-gate-for-model-evals",
    published: "release-gate@v1",
    sameAs: false,
    printed: false,
  },
  {
    id: "mcpRegistry",
    label: "Official MCP Registry",
    href: "https://registry.modelcontextprotocol.io/v0.1/servers?search=sim-tools-mcp",
    published: "sim-tools-mcp",
    sameAs: false,
    printed: false,
  },
] as const satisfies readonly Profile[];

export type ProfileId = (typeof PROFILE_LIST)[number]["id"];

export const PROFILES: readonly (Profile & { readonly id: ProfileId })[] = PROFILE_LIST;

export function cvFor(lang: "en" | "de"): string {
  return lang === "de" ? PERSON.cvDe : PERSON.cv;
}

/** My usernames still carry my birth name: the first on GitHub, Kaggle, X and DEV, the second on Hugging Face. */
export const USERNAMES = ["zuhalsicim", "ZuhalSicim"] as const;

/** Every handle and concatenated name variant recruiters or search engines query. */
export const HANDLES = [
  "zuhalsicim",
  "ZuhalSicim",
  "zuhalkaradavut",
  "zuhalsicimkaradavut",
] as const;

export const ALTERNATE_NAMES = ["Zuhal Sicim", "Zuhal Sicim Karadavut", ...HANDLES] as const;

/** One sentence about me for machines: the Person record and llms.txt both use it. */
export const ABOUT =
  "AI and ML engineer in Marburg, Germany (Python, FastAPI, vLLM on Kubernetes, CUDA, PostgreSQL, MCP, RAG), working on LLM inference, evaluation and scientific computing, with fixes merged into llama.cpp, SciPy, PhiFlow (TUM) and ClickHouse mcp-clickhouse.";

export const ABOUT_DE =
  "KI- und ML-Ingenieurin in Marburg (Python, FastAPI, vLLM auf Kubernetes, CUDA, PostgreSQL, MCP, RAG), Schwerpunkt LLM-Inferenz, Evaluation und wissenschaftliches Rechnen, mit in llama.cpp, SciPy, PhiFlow (TUM) und ClickHouse mcp-clickhouse gemergten Fixes.";

export const ROLE: Localized<string> = {
  en: "AI / ML Engineer: LLM inference, evaluation, CUDA, RAG, MCP, scientific computing",
  de: "KI- / ML-Engineer: LLM-Inferenz, Evaluation, CUDA, RAG, MCP, wissenschaftliches Rechnen",
};

export const PLACE: Localized<string> = {
  en: "Marburg, Germany · Open to Senior AI / ML and AI / ML Engineering roles (Germany or EMEA remote)",
  de: "Marburg, Deutschland · Offen für Rollen als Senior AI / ML und AI / ML Engineer (Deutschland oder EMEA-Remote)",
};

export interface ProofBadge {
  readonly label: Localized<string>;
  readonly href: string;
  readonly merged?: true;
}

export const PROOF_STRIP: readonly ProofBadge[] = [
  {
    label: {
      en: "Inference Lab · A100 vLLM & CUDA",
      de: "Inference Lab · A100-vLLM & CUDA",
    },
    href: "https://huggingface.co/spaces/ZuhalSicim/gpu-inference-lab",
  },
  {
    label: { en: "Merged: llama.cpp #33312", de: "Gemerged: llama.cpp #33312" },
    href: "https://github.com/ggml-org/llama.cpp/pull/33312",
    merged: true,
  },
  {
    label: { en: "Merged: SciPy #26906", de: "Gemerged: SciPy #26906" },
    href: "https://github.com/scipy/scipy/pull/26906",
    merged: true,
  },
  {
    label: { en: "Merged: PhiFlow #219", de: "Gemerged: PhiFlow #219" },
    href: "https://github.com/tum-pbs/PhiFlow/pull/219",
    merged: true,
  },
  {
    label: { en: "Merged: ClickHouse #275", de: "Gemerged: ClickHouse #275" },
    href: "https://github.com/ClickHouse/mcp-clickhouse/pull/275",
    merged: true,
  },
  {
    label: { en: "Merged: solver-benchmark #691", de: "Gemerged: solver-benchmark #691" },
    href: "https://github.com/open-energy-transition/solver-benchmark/pull/691",
    merged: true,
  },
];

export interface BriefCard {
  readonly id: string;
  readonly heading: Localized<string>;
  readonly body: Localized<string>;
  readonly href: string;
  readonly linkLabel: Localized<string>;
}

export const EXECUTIVE_BRIEF: readonly BriefCard[] = [
  {
    id: "stack",
    heading: { en: "Production LLM stack", de: "Produktiv-Stack für LLMs" },
    body: {
      en: "Python, async FastAPI, Pydantic, PostgreSQL (RLS), PyTorch, JAX, CUDA, vLLM on Kubernetes (OpenShift), llama.cpp, LangChain, LangGraph, MCP, RAG, Temporal and CI LLM evaluation.",
      de: "Python, async FastAPI, Pydantic, PostgreSQL (RLS), PyTorch, JAX, CUDA, vLLM auf Kubernetes (OpenShift), llama.cpp, LangChain, LangGraph, MCP, RAG, Temporal und LLM-Evaluation in der CI.",
    },
    href: "#work",
    linkLabel: { en: "Production systems", de: "Produktivbetrieb" },
  },
  {
    id: "oss",
    heading: { en: "Upstream open source", de: "Upstream-Open-Source" },
    body: {
      en: "5 merged fixes in llama.cpp (#33312), SciPy (#26906), PhiFlow (#219, TUM), ClickHouse mcp-clickhouse (#275) and solver-benchmark (#691); shipped on GitHub Marketplace (release-gate@v1), PyPI (4 packages) and Official MCP Registry (sim-tools-mcp).",
      de: "5 gemergte Fixes in llama.cpp (#33312), SciPy (#26906), PhiFlow (#219, TU München), ClickHouse mcp-clickhouse (#275) und solver-benchmark (#691); veröffentlicht auf GitHub Marketplace (release-gate@v1), PyPI (4 Pakete) und Official MCP Registry (sim-tools-mcp).",
    },
    href: "#open-source",
    linkLabel: { en: "All 19 pull requests", de: "Alle 19 Pull Requests" },
  },
  {
    id: "benchmarks",
    heading: { en: "Measured engineering proof", de: "Gemessene Nachweise" },
    body: {
      en: "1,289 GB/s custom CUDA int4 GEMV on RTX PRO 6000 Blackwell (3.57x over fp16 cuBLAS), 82-run A100 vLLM speculative-decoding study (up to 128 in flight, 1,034/1,034 lossless SQL), 4-bit SQL loss on 1,034 Spider questions (p < 0.001), and finite-state systems experiments (55 Lean 4 theorems, 182.11 Gcells/s Rust SWAR).",
      de: "1.289 GB/s eigener CUDA-int4-GEMV-Kernel auf RTX PRO 6000 Blackwell (3,57x über fp16-cuBLAS), 82 A100-Läufe zu spekulativem Dekodieren in vLLM (bis Last 128, 1.034/1.034 verlustfreies SQL), 4-Bit-SQL-Verlust auf 1.034 Spider-Fragen (p < 0,001) sowie System- und Verifikationsexperimente (55 Lean-4-Sätze, 182,11 Gcells/s Rust-SWAR).",
    },
    href: "#results",
    linkLabel: { en: "Checkable numbers", de: "Zahlen mit Beleg" },
  },
  {
    id: "background",
    heading: { en: "Background & languages", de: "Hintergrund & Sprachen" },
    body: {
      en: "B.Sc. Computer Science at Philipps-Universität Marburg (clinical Text-to-SQL thesis on MIMIC-IV, PhysioNet credentialed), top 0.5 % in YKS. German C2 (DSH-3), English C1, Turkish native.",
      de: "B.Sc. Informatik an der Philipps-Universität Marburg (klinisches Text-to-SQL auf MIMIC-IV, PhysioNet-zugelassen), Top 0,5 % im YKS. Deutsch C2 (DSH-3), Englisch C1, Türkisch Muttersprache.",
    },
    href: "#education",
    linkLabel: { en: "Education & CV", de: "Ausbildung & Lebenslauf" },
  },
];

export const INTRO: Localized<string> = {
  en: "Each project below asks one question, answers it with a number, and links that number to the file, CI run or pull request it comes from.",
  de: "Jedes Projekt hier stellt eine Frage, beantwortet sie mit einer Zahl und verlinkt diese Zahl mit der Datei, dem CI-Lauf oder dem Pull Request, aus dem sie stammt.",
};

export const WORK_INTRO: Localized<string> = {
  en: "Since November 2025 I build LLM systems in production as a software developer in Marburg, in Python: async FastAPI, Pydantic, LangChain, LangGraph, PostgreSQL.",
  de: "Seit November 2025 baue ich als Softwareentwicklerin in Marburg LLM-Systeme für den Produktivbetrieb, in Python: async FastAPI, Pydantic, LangChain, LangGraph, PostgreSQL.",
};

export const WORK: readonly Localized<string>[] = [
  {
    en: "I built the evaluation tool for our LLM agents: fixed tests plus an LLM judge that I checked against human labels, on a golden dataset I built. It runs in CI on every change, has caught regressions before a release, and is how we compare models and prompt versions before choosing one. It replaced checking answers by hand.",
    de: "Ich habe das Evaluationswerkzeug für unsere LLM-Agenten gebaut: feste Tests plus ein LLM als Richter, den ich gegen menschliche Labels geprüft habe, auf einem Golden Dataset, das ich aufgebaut habe. Es läuft bei jeder Änderung in der CI, hat Regressionen vor einem Release gefunden, und mit ihm vergleichen wir Modelle und Prompt-Versionen, bevor wir uns entscheiden. Es hat das Prüfen von Hand ersetzt.",
  },
  {
    en: "I built the search and question tools of an agent, connected over MCP, and co-developed its orchestrator. Staff at customers use it every day: they ask in plain language, and each answer shows the passage it came from.",
    de: "Ich habe die Such- und Frage-Tools eines Agenten gebaut, angebunden über MCP, und seinen Orchestrator mitentwickelt. Mitarbeitende bei Kunden nutzen ihn täglich: Sie fragen in normaler Sprache, und jede Antwort zeigt die Textstelle, aus der sie stammt.",
  },
  {
    en: "I designed a chunking algorithm alone. It cuts documents by structure instead of length, so tables and lists stay whole, and retrieval answers got better. It runs in production.",
    de: "Einen Chunking-Algorithmus habe ich allein entworfen. Er schneidet Dokumente nach ihrer Struktur statt nach Länge, sodass Tabellen und Listen ganz bleiben, und die Antworten im Retrieval wurden besser. Er läuft produktiv.",
  },
  {
    en: "I serve quantized open models with vLLM on GPUs in Kubernetes (OpenShift), chose and set up how they are made smaller, and operate parts of the cluster. Data stays in-house and there is no cost per request. When GPU memory ran out under load, I found the cause in the traces and fixed it.",
    de: "Ich betreibe quantisierte offene Modelle mit vLLM auf GPUs in Kubernetes (OpenShift), habe ausgewählt und eingerichtet, wie sie verkleinert werden, und betreue Teile des Clusters. Die Daten bleiben im Haus, und es gibt keine Kosten pro Anfrage. Als unter Last der GPU-Speicher ausging, habe ich die Ursache in den Traces gefunden und behoben.",
  },
  {
    en: "For a web app that turns scanned tables into data, I chose the architecture and built the AI backend and middleware. It is in use at customers: values are no longer typed off scans, and there are fewer mistakes.",
    de: "Für eine Web-App, die gescannte Tabellen in Daten verwandelt, habe ich die Architektur gewählt und das KI-Backend und die Middleware gebaut. Sie ist bei Kunden im Einsatz: Werte werden nicht mehr von Scans abgetippt, und es gibt weniger Fehler.",
  },
  {
    en: "I built a step that masks personal data in any language before a text reaches a model, so nobody has to black out names by hand.",
    de: "Ich habe einen Schritt gebaut, der personenbezogene Daten in jeder Sprache maskiert, bevor ein Text ein Modell erreicht, sodass niemand mehr Namen von Hand schwärzen muss.",
  },
];

export const WORK_NOTE: Localized<string> = {
  en: "This is customer work, so there are no links here. The projects test the same kind of questions in public.",
  de: "Das ist Kundenarbeit, deshalb gibt es hier keine Links. Die Projekte prüfen dieselbe Art von Fragen öffentlich.",
};

export interface MoreRepo {
  readonly name: string;
  readonly what: Localized<string>;
}

export const MORE_REPOS: readonly MoreRepo[] = [
  {
    name: "resumable-eval",
    what: {
      en: "An LLM benchmark as a Temporal workflow with retries, a fallback model and a budget; it survives a killed worker and a killed server.",
      de: "Ein LLM-Benchmark als Temporal-Workflow mit Retries, Fallback-Modell und Budget; er übersteht einen beendeten Worker und einen beendeten Server.",
    },
  },
  {
    name: "masking-roundtrip",
    what: {
      en: "How much personal data gets past rules plus spaCy, and whether the model hands the placeholders back unchanged.",
      de: "Wie viele personenbezogene Daten an Regeln plus spaCy vorbeikommen und ob das Modell die Platzhalter unverändert zurückgibt.",
    },
  },
  {
    name: "retrieval-model-choice",
    what: {
      en: "e5-small against e5-base on German questions: faster encoding, no proven quality gap.",
      de: "e5-small gegen e5-base auf deutschen Fragen: schnellere Kodierung, kein nachgewiesener Qualitätsunterschied.",
    },
  },
  {
    name: "sim-tools-mcp",
    what: {
      en: "MCP tools that let an agent use the cooling solver and its surrogate without ever getting a surrogate number it should not trust.",
      de: "MCP-Tools, mit denen ein Agent den Abkühl-Solver und sein Surrogat nutzt, ohne je eine Surrogat-Zahl zu bekommen, der er nicht trauen sollte.",
    },
  },
  {
    name: "warp-mixed-precision",
    what: {
      en: "On an offset diffusion problem on an RTX 3050 GPU, float32 KrylovSolve in NVIDIA Warp loses small updates on a 288 K background; fixed-step iterative refinement restores float64 accuracy.",
      de: "Bei einem Diffusionsproblem mit Offset auf einer RTX-3050-GPU verliert float32-KrylovSolve in NVIDIA Warp kleine Updates auf einem 288-K-Hintergrund; iterative Nachbesserung mit fester Schrittzahl stellt die float64-Genauigkeit wieder her.",
    },
  },
  {
    name: "mailbox-env",
    what: {
      en: "Synthetic company mailboxes with hidden business processes as graded agent tasks: the reference solver earns 1 and eight reward-hacking shortcuts earn 0 across all 60 audited instances.",
      de: "Synthetische Firmenpostfächer mit verborgenen Geschäftsprozessen als bewertete Agenten-Aufgaben: Der Referenz-Solver erzielt 1 und acht Abkürzungen erzielen 0 auf allen 60 geprüften Instanzen.",
    },
  },
  {
    name: "quantum-vs-classical",
    what: {
      en: "A quantum classifier and a quantum kernel against tuned classical models on four datasets; the quantum models won on none.",
      de: "Ein Quanten-Klassifikator und ein Quanten-Kernel gegen getunte klassische Modelle auf vier Datensätzen; die Quantenmodelle gewannen auf keinem.",
    },
  },
  {
    name: "Text-2-SQL",
    what: {
      en: "My bachelor thesis: open 7B to 15B models on 1,163 clinical database questions (MIMIC-IV). As reported in the thesis: best Execution F1 33.14 %, and the 14B model scored below its 7B version.",
      de: "Meine Bachelorarbeit: offene Modelle mit 7B bis 15B Parametern auf 1.163 Fragen an eine klinische Datenbank (MIMIC-IV). Laut Arbeit: beste Execution F1 33,14 %, und das 14B-Modell schnitt schlechter ab als seine 7B-Version.",
    },
  },
];

export const EDUCATION: readonly Localized<string>[] = [
  {
    en: "B.Sc. Computer Science, Philipps-Universität Marburg, 2022 to 2025. Thesis on text-to-SQL for clinical data.",
    de: "B.Sc. Informatik, Philipps-Universität Marburg, 2022 bis 2025. Abschlussarbeit zu Text-to-SQL für klinische Daten.",
  },
  {
    en: "Top 0.5 % in Turkey's national university entrance exam (YKS 2019).",
    de: "Unter den besten 0,5 % in der türkischen Hochschulaufnahmeprüfung (YKS 2019).",
  },
  {
    en: "PhysioNet credentialed researcher, with access to protected clinical databases such as MIMIC-IV.",
    de: "Bei PhysioNet als Forscherin zugelassen, mit Zugang zu geschützten klinischen Datenbanken wie MIMIC-IV.",
  },
  {
    en: "German C2 (DSH-3; I studied for my degree in German), English C1, Turkish native.",
    de: "Deutsch C2 (DSH-3; mein Studium war auf Deutsch), Englisch C1, Türkisch Muttersprache.",
  },
];
