import type { Localized } from "./types.ts";

export const PERSON = {
  name: "Zuhal Karadavut",
  birthName: "Sicim",
  email: "sicimzuhal@gmail.com",
  github: "https://github.com/zuhalsicim",
  linkedin: "https://www.linkedin.com/in/zuhal-sicim-70908b167",
  huggingface: "https://huggingface.co/ZuhalSicim",
  xing: "https://www.xing.com/profile/Zuhal_Karadavut",
  devto: "https://dev.to/zuhalsicim",
  medium: "https://medium.com/@sicimzuhal",
  pypi: "https://pypi.org/user/zuhalsicim/",
  marketplace: "https://github.com/marketplace/actions/release-gate-for-model-evals",
  mcpRegistry: "https://registry.modelcontextprotocol.io/v0.1/servers?search=sim-tools-mcp",
  orcid: "https://orcid.org/0009-0008-0228-3282",
  cv: "/Zuhal_Karadavut_CV.pdf",
  cvDe: "/Zuhal_Karadavut_Lebenslauf.pdf",
} as const;

export function cvFor(lang: "en" | "de"): string {
  return lang === "de" ? PERSON.cvDe : PERSON.cv;
}

/** My usernames still carry my birth name: the first on GitHub and DEV, the second on Hugging Face. */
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
  "AI and ML engineer in Marburg, Germany (Python, FastAPI, vLLM on Kubernetes, CUDA, PostgreSQL, MCP, RAG), working on LLM inference, evaluation and scientific computing, with fixes merged into llama.cpp, SciPy and ClickHouse mcp-clickhouse.";

export const ABOUT_DE =
  "KI- und ML-Ingenieurin in Marburg (Python, FastAPI, vLLM auf Kubernetes, CUDA, PostgreSQL, MCP, RAG), Schwerpunkt LLM-Inferenz, Evaluation und wissenschaftliches Rechnen, mit in llama.cpp, SciPy und ClickHouse mcp-clickhouse gemergten Fixes.";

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
      en: "Scientia Finita · 55 Lean 4 proofs & WebGPU",
      de: "Scientia Finita · 55 Lean-4-Sätze & WebGPU",
    },
    href: "https://scientia-finita.github.io/",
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
    label: { en: "Merged: ClickHouse #275", de: "Gemerged: ClickHouse #275" },
    href: "https://github.com/ClickHouse/mcp-clickhouse/pull/275",
    merged: true,
  },
  {
    label: { en: "Merged: solver-benchmark #691", de: "Gemerged: solver-benchmark #691" },
    href: "https://github.com/open-energy-transition/solver-benchmark/pull/691",
    merged: true,
  },
  {
    label: {
      en: "GitHub Marketplace · release-gate@v1",
      de: "GitHub Marketplace · release-gate@v1",
    },
    href: "https://github.com/marketplace/actions/release-gate-for-model-evals",
  },
  {
    label: { en: "PyPI · 4 published packages", de: "PyPI · 4 Pakete" },
    href: "https://pypi.org/user/zuhalsicim/",
  },
  {
    label: {
      en: "Official MCP Registry · sim-tools-mcp",
      de: "Official MCP Registry · sim-tools-mcp",
    },
    href: "https://registry.modelcontextprotocol.io/v0.1/servers?search=sim-tools-mcp",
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
      en: "4 merged fixes in llama.cpp (#33312), SciPy (#26906), ClickHouse mcp-clickhouse (#275) and solver-benchmark (#691), plus open PRs in NVIDIA/warp (#2485), PhiFlow (#219), Hugging Face transformers (#51462), vLLM (#70680) and TabPFN (#1477).",
      de: "4 gemergte Fixes in llama.cpp (#33312), SciPy (#26906), ClickHouse mcp-clickhouse (#275) und solver-benchmark (#691), dazu offene PRs in NVIDIA/warp (#2485), PhiFlow (#219), Hugging Face transformers (#51462), vLLM (#70680) und TabPFN (#1477).",
    },
    href: "#open-source",
    linkLabel: { en: "All 16 pull requests", de: "Alle 16 Pull Requests" },
  },
  {
    id: "benchmarks",
    heading: { en: "Measured engineering proof", de: "Gemessene Nachweise" },
    body: {
      en: "1,289 GB/s custom CUDA int4 GEMV on RTX PRO 6000 Blackwell (3.57x over fp16 cuBLAS), 82-run A100 vLLM speculative-decoding study (up to 128 in flight, 1,034/1,034 lossless SQL), Scientia Finita (55 Lean 4 theorems, 182.11 Gcells/s Rust SWAR), and 4-bit SQL loss on 1,034 Spider questions (p < 0.001, Zenodo DOI).",
      de: "1.289 GB/s eigener CUDA-int4-GEMV-Kernel auf RTX PRO 6000 Blackwell (3,57x über fp16-cuBLAS), 82 A100-Läufe zu spekulativem Dekodieren in vLLM (bis Last 128, 1.034/1.034 verlustfreies SQL), Scientia Finita (55 Lean-4-Sätze, 182,11 Gcells/s Rust-SWAR) und 4-Bit-SQL-Verlust auf 1.034 Spider-Fragen (p < 0,001, Zenodo-DOI).",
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
