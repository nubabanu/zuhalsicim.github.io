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
  "Computer scientist and software engineer in Marburg, Germany (Python, FastAPI, PostgreSQL, PyTorch, JAX, NVIDIA Warp, Rust, Lean 4, WebGPU), working on AI for Science, numerical reliability, formal verification, and security-by-design systems, with fixes merged into SciPy, PhiFlow (TUM), solver-benchmark, ClickHouse mcp-clickhouse, and llama.cpp.";

export const ABOUT_DE =
  "Informatikerin und Softwareentwicklerin in Marburg (Python, FastAPI, PostgreSQL, PyTorch, JAX, NVIDIA Warp, Rust, Lean 4, WebGPU), Schwerpunkt AI for Science, numerische Zuverlässigkeit, formale Verifikation und Security-by-Design-Systeme, mit in SciPy, PhiFlow (TUM), solver-benchmark, ClickHouse mcp-clickhouse und llama.cpp gemergten Fixes.";

export const ROLE: Localized<string> = {
  en: "Computer Scientist & Software Engineer: AI for Science, numerical solvers, formal verification",
  de: "Informatikerin & Softwareentwicklerin: AI for Science, numerische Solver, formale Verifikation",
};

export const PLACE: Localized<string> = {
  en: "Marburg, Germany · Research Engineering, Scientific Software & Applied AI",
  de: "Marburg, Deutschland · Research Engineering, wissenschaftliche Software & angewandte KI",
};

export interface ProofBadge {
  readonly label: Localized<string>;
  readonly href: string;
  readonly merged?: true;
}

export const PROOF_STRIP: readonly ProofBadge[] = [
  {
    label: {
      en: "Tunnel-Taught · WebGPU Fluid Solver",
      de: "Tunnel-Taught · WebGPU-Strömungssolver",
    },
    href: "https://zuhalsicimkaradavut.com/tunnel-taught/",
  },
  {
    label: {
      en: "Scientia Finita · Lean 4 & WebGPU",
      de: "Scientia Finita · Lean 4 & WebGPU",
    },
    href: "https://scientia-finita.github.io/",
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
    label: { en: "Merged: solver-benchmark #691", de: "Gemerged: solver-benchmark #691" },
    href: "https://github.com/open-energy-transition/solver-benchmark/pull/691",
    merged: true,
  },
  {
    label: { en: "Merged: ClickHouse #275", de: "Gemerged: ClickHouse #275" },
    href: "https://github.com/ClickHouse/mcp-clickhouse/pull/275",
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
    heading: { en: "Scientific & production stack", de: "Wissenschaftlicher & Produktiv-Stack" },
    body: {
      en: "Python, async FastAPI, PostgreSQL (row-level security), Kubernetes (OpenShift), PyTorch, JAX, NVIDIA Warp, Rust, Lean 4, TypeScript, WebGPU, and CUDA.",
      de: "Python, async FastAPI, PostgreSQL (Row-Level Security), Kubernetes (OpenShift), PyTorch, JAX, NVIDIA Warp, Rust, Lean 4, TypeScript, WebGPU und CUDA.",
    },
    href: "#work",
    linkLabel: { en: "Production systems", de: "Produktivbetrieb" },
  },
  {
    id: "oss",
    heading: { en: "Upstream open source", de: "Upstream-Open-Source" },
    body: {
      en: "5 merged fixes in SciPy (#26906), PhiFlow (#219, TUM), solver-benchmark (#691), ClickHouse mcp-clickhouse (#275), and llama.cpp (#33312), plus open solver PRs in NVIDIA/warp.",
      de: "5 gemergte Fixes in SciPy (#26906), PhiFlow (#219, TU München), solver-benchmark (#691), ClickHouse mcp-clickhouse (#275) und llama.cpp (#33312) sowie offene Solver-PRs in NVIDIA/warp.",
    },
    href: "#open-source",
    linkLabel: { en: "All 19 pull requests", de: "Alle 19 Pull Requests" },
  },
  {
    id: "benchmarks",
    heading: { en: "Selected independent work", de: "Ausgewählte eigene Arbeiten" },
    body: {
      en: "Built a 2D lattice-Boltzmann fluid solver on NVIDIA Warp and WebGPU (Tunnel-Taught) and paired constructive Lean 4 proofs with a bit-parallel Rust engine (Scientia Finita). Isolated a float32 precision drop in a diffusion stencil on a 288 K background and added a physics-check gate to a neural thermal surrogate.",
      de: "Entwicklung eines 2D-Lattice-Boltzmann-Strömungssolvers auf NVIDIA Warp und WebGPU (Tunnel-Taught) sowie konstruktiver Lean-4-Beweise mit einer bitparallelen Rust-Engine (Scientia Finita). Isolierung eines float32-Genauigkeitsverlusts in einer Diffusionsschablone auf einem 288-K-Hintergrund sowie ein Physik-Check-Gate für ein neuronales thermisches Surrogat.",
    },
    href: "#projects",
    linkLabel: { en: "All projects", de: "Alle Projekte" },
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
  en: "I am a computer scientist and software engineer in Germany. I like problems with elegant solutions, and I have always liked physics, science, and formal reasoning. I want my work to actually matter for people. When I am not working, I spend time with cinema, art, and good deduction puzzles. I care a lot about working with kind, thoughtful people who respect good ideas and take the work seriously.",
  de: "Ich bin Informatikerin und Softwareentwicklerin in Deutschland. Ich mag Probleme mit eleganten Lösungen, und Physik, Wissenschaft und formale Logik haben mich schon immer interessiert. Mir ist wichtig, dass meine Arbeit für Menschen wirklich etwas bedeutet. Wenn ich nicht arbeite, verbringe ich Zeit mit Kino, Kunst und guten Logikrätseln. Mir liegt viel daran, mit freundlichen, reflektierten Menschen zusammenzuarbeiten, die gute Ideen respektieren und die Arbeit ernst nehmen.",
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
    name: "sciml-precision-audit",
    what: {
      en: "PyTorch numerical invariant auditing, layer-group quantization attribution, and selective fp32 guards (DOI 10.5281/zenodo.24952426; companion 5-domain preprint DOI 10.5281/zenodo.24952062).",
      de: "PyTorch-Paket für numerische Invarianten-Audits, Layer-Group-Quantisierungs-Attribution und selektive fp32-Guards (DOI 10.5281/zenodo.24952426; begleitendes 5-Domain-Preprint DOI 10.5281/zenodo.24952062).",
    },
  },
  {
    name: "esm2-precision-audit",
    what: {
      en: "Controlled precision audit of Meta ESM-2 8M and 35M protein language models (DOI 10.5281/zenodo.24952003) isolating a 241-parameter contact_head bottleneck and a sub-1% fp32 guard.",
      de: "Kontrolliertes Präzisions-Audit von Meta ESM-2 8M und 35M (DOI 10.5281/zenodo.24952003), das einen 241-Parameter-contact_head-Engpass und einen Sub-1-%-fp32-Guard isoliert.",
    },
  },
  {
    name: "sql-rewrite-scorecard",
    what: {
      en: "Constructive Lean 4.36.0 verification of 10 SQL three-valued logic rewrites paired with SQLite3, DuckDB, and sqlglot empirical audits (DOI 10.5281/zenodo.24952532; upstream issue tobymao/sqlglot#9542).",
      de: "Konstruktive Lean-4.36.0-Verifikation von 10 SQL-Rewrites in dreiwertiger Logik kombiniert mit empirischen Audits gegen SQLite3, DuckDB und sqlglot (DOI 10.5281/zenodo.24952532; Upstream-Issue tobymao/sqlglot#9542).",
    },
  },
  {
    name: "sparse-tomography-lab",
    what: {
      en: "Sparse-angle 2D Radon tomography benchmark (DOI 10.5281/zenodo.24948707) comparing filtered back-projection, SIRT, and Chambolle-Pock total-variation reconstruction under noise with a measurement-consistency gate.",
      de: "Benchmark für spärliche 2D-Radon-Tomographie (DOI 10.5281/zenodo.24948707): Vergleich von gefilterter Rückprojektion, SIRT und Chambolle-Pock-TV-Rekonstruktion unter Rauschen samt Messkonsistenz-Gate.",
    },
  },
  {
    name: "lean4-sql-rewrite-guard",
    what: {
      en: "Machine-checked Lean 4 proofs for SQL three-valued logic rewrites paired with a schema-grounded rewrite validator (DOI 10.5281/zenodo.24948711).",
      de: "Maschinengeprüfte Lean-4-Beweise für SQL-Rewrites in dreiwertiger Logik kombiniert mit einem schemageprüften Rewrite-Validator (DOI 10.5281/zenodo.24948711).",
    },
  },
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
      en: "My bachelor thesis: open 7B to 15B models on 1,163 clinical database questions (MIMIC-IV). As reported: best Execution F1 33.14 % for Arctic 7B at f16. OmniSQL 14B at Q8_0 scored below OmniSQL 7B at f16, and one 4-bit setting rerun three times moved by more than the reported 1.33-point 4-bit gap.",
      de: "Meine Bachelorarbeit: offene Modelle mit 7B bis 15B Parametern auf 1.163 Fragen an eine klinische Datenbank (MIMIC-IV). Laut Arbeit: beste Execution F1 33,14 % für Arctic 7B bei f16. OmniSQL 14B bei Q8_0 schnitt schlechter ab als OmniSQL 7B bei f16, und eine dreimal wiederholte 4-Bit-Einstellung schwankte stärker als die berichtete Lücke von 1,33 Punkten.",
    },
  },
  {
    name: "battery-fade-explorer",
    what: {
      en: "With half a cell's life known, a recent-trend line misses end of life by 13.5 discharges on average, a whole-history line by 47. Four NASA cells; FastAPI, Angular, ECharts.",
      de: "Wenn die halbe Lebensdauer einer Zelle bekannt ist, verfehlt eine Trendlinie der letzten Entladungen das Lebensende im Mittel um 13,5 Entladungen, eine Linie über die ganze Historie um 47. Vier NASA-Zellen; FastAPI, Angular, ECharts.",
    },
  },
  {
    name: "ChessMania",
    what: {
      en: "Chess in Godot with four modes (Standard, Fischer, Tamerlane, Total War). A game jam, team of three.",
      de: "Schach in Godot mit vier Modi (Standard, Fischer, Tamerlane, Total War). Ein Game Jam, Team zu dritt.",
    },
  },
  {
    name: "Spinfood",
    what: {
      en: "Plans a running dinner: from 237 sample registrations it forms 152 pairs and 144 groups. Matching algorithm and Java Swing app, a university team project.",
      de: "Plant ein Running Dinner: aus 237 Beispielanmeldungen entstehen 152 Paare und 144 Gruppen. Matching-Algorithmus und Java-Swing-App, ein Universitätsprojekt im Team.",
    },
  },
  {
    name: "results-api",
    what: {
      en: "Read-only API over the public result files. Each number the site prints is traced back to a file.",
      de: "Nur-Lese-API über die öffentlichen Ergebnisdateien. Jede Zahl, die die Seite zeigt, verweist auf eine Datei.",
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
