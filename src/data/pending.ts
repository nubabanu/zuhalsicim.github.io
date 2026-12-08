// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import type { Localized, ProjectSlug } from "./types.ts";

/**
 * Content that is prepared but not public yet. Nothing here is rendered until `live` is true, so the
 * site never links to a Space or an article that does not exist. Turn an entry on after its upload;
 * the weekly CI run then checks that its link answers.
 */
export interface Demo {
  readonly space: string;
  readonly project: ProjectSlug;
  readonly live: boolean;
  readonly what: Localized<string>;
}

export const DEMOS: readonly Demo[] = [
  {
    space: "ZuhalSicim/scientia-finita",
    project: "mixed-precision-stencils",
    live: true,
    what: {
      en: "Interactive WebGPU labs for finite-state computation (reversible HppGas, shifted float32, rational Buckingham-Pi, coronagraph & power) alongside 55 Lean 4 theorems and technical write-up.",
      de: "Interaktive WebGPU-Experimente zu endlichen Zuständen (reversibles HppGas, verschobenes float32, rationales Buckingham-Pi, Koronograf & Teststärke) samt 55 Lean-4-Sätzen und technischer Ausarbeitung.",
      tr: "Sonlu durumlu hesaplama için etkileşimli WebGPU laboratuvarları (tersinir HppGas, kaydırılmış float32, rasyonel Buckingham-Pi, koronagraf ve istatistiksel güç), 55 Lean 4 teoremi ve teknik yazı.",
    },
  },
  {
    space: "ZuhalSicim/cooling-surrogate",
    project: "cooling-surrogate",
    live: true,
    what: {
      en: "Ask the surrogate and the solver the same question and see where the gate sends it.",
      de: "Surrogat und Solver dieselbe Frage stellen und sehen, wohin das Gate sie schickt.",
      tr: "Surrogate'e ve solvera aynı soruyu sorun ve kapının isteği nereye yönlendirdiğini görün.",
    },
  },
  {
    space: "ZuhalSicim/sql-under-compression-explorer",
    project: "sql-under-compression",
    live: true,
    what: {
      en: "Every answer of the four precisions, question by question, with the paired comparison.",
      de: "Jede Antwort der vier Präzisionen, Frage für Frage, mit dem gepaarten Vergleich.",
      tr: "Dört precision seviyesinin her bir yanıtı, soru soru ve eşleştirilmiş karşılaştırmayla.",
    },
  },
  {
    space: "ZuhalSicim/release-gate",
    project: "release-gate",
    live: true,
    what: {
      en: "The release gate on the real benchmark files: change the policy and watch the decision.",
      de: "Das Release-Gate auf den echten Benchmark-Dateien: die Policy ändern und die Entscheidung beobachten.",
      tr: "Gerçek benchmark dosyaları üzerinde release-gate: politikayı değiştirin ve kararın nasıl değiştiğini izleyin.",
    },
  },
  {
    space: "ZuhalSicim/gpu-fleet-scheduling",
    project: "gpu-fleet-scheduling",
    live: true,
    what: {
      en: "Replay two days of the trace under two schedulers side by side.",
      de: "Zwei Tage des Traces unter zwei Schedulern nebeneinander abspielen.",
      tr: "İki günlük trace kaydını iki farklı scheduler altında yan yana oynatın.",
    },
  },
  {
    space: "ZuhalSicim/gpu-inference-lab",
    project: "spec-decode-under-load",
    live: true,
    what: {
      en: "Interactive GPU Inference Lab: explore all 82 A100 vLLM speculative-decoding runs (crossover load, TPOT, cost) and Blackwell / T4 / RTX 3050 CUDA 4-bit GEMV rooflines.",
      de: "Interaktives GPU Inference Lab: alle 82 A100-vLLM-Läufe zu spekulativem Dekodieren (Umschlags-Last, TPOT, Kosten) sowie Blackwell-/T4-/RTX-3050-CUDA-4-Bit-GEMV-Rooflines.",
      tr: "Etkileşimli GPU Inference Lab: 82 A100 vLLM speculative decoding koşusunu (geçiş yükü, TPOT, maliyet) ve Blackwell / T4 / RTX 3050 CUDA 4-bit GEMV roofline ölçümlerini inceleyin.",
    },
  },
];

export interface Article {
  readonly url: string;
  /** Optional German edition URL for notes translated on this site. */
  readonly urlDe?: string;
  /** Optional Turkish edition URL for notes translated on this site. */
  readonly urlTr?: string;
  readonly title: Localized<string>;
  readonly published: string;
}

/** Set once articles are online. Copies on DEV name these URLs as their canonical ones. */
export const ARTICLES: readonly Article[] = [
  {
    url: "https://doi.org/10.5281/zenodo.24952062",
    title: {
      en: "Preprint (DOI 10.5281/zenodo.24952062): When Aggregate Metrics Pass and Physics Breaks: Silent Numerical and Invariant Failures Across Five Scientific ML Domains",
      de: "Preprint (DOI 10.5281/zenodo.24952062): When Aggregate Metrics Pass and Physics Breaks: Silent Numerical and Invariant Failures Across Five Scientific ML Domains (auf Englisch)",
      tr: "Preprint (DOI 10.5281/zenodo.24952062): When Aggregate Metrics Pass and Physics Breaks: Silent Numerical and Invariant Failures Across Five Scientific ML Domains (İngilizce)",
    },
    published: "2026-12-07",
  },
  {
    url: "https://zuhalsicimkaradavut.com/notes/ghg-precision-audit/",
    urlDe: "/de/notes/ghg-precision-audit/",
    urlTr: "/tr/notes/ghg-precision-audit/",
    title: {
      en: "Atmospheric greenhouse gas and pressure precision audit: float32 and CF int16 drift",
      de: "Präzisionsprüfung für atmosphärische Treibhausgase und Luftdruck: float32- und CF-int16-Drift",
      tr: "Atmosferik sera gazı ve basınç precision denetimi: float32 ve CF int16 kayması",
    },
    published: "2026-12-07",
  },
  {
    url: "https://zuhalsicimkaradavut.com/blog/aerotransformer-precision-audit/",
    title: {
      en: "Why 6 Linear Layers Break Quantized Aerodynamic Surrogates",
      de: "Why 6 Linear Layers Break Quantized Aerodynamic Surrogates (auf Englisch)",
      tr: "Why 6 Linear Layers Break Quantized Aerodynamic Surrogates (İngilizce)",
    },
    published: "2026-12-07",
  },
  {
    url: "https://zuhalsicimkaradavut.com/blog/esm2-precision-audit/",
    title: {
      en: "ESM-2 Precision Audit: When 2% Perplexity Drift Hides Contact Collapse",
      de: "ESM-2 Precision Audit: When 2% Perplexity Drift Hides Contact Collapse (auf Englisch)",
      tr: "ESM-2 Precision Audit: When 2% Perplexity Drift Hides Contact Collapse (İngilizce)",
    },
    published: "2026-12-07",
  },
  {
    url: "https://zuhalsicimkaradavut.com/notes/silent-numerical-bugs/",
    urlDe: "/de/notes/silent-numerical-bugs/",
    urlTr: "/tr/notes/silent-numerical-bugs/",
    title: {
      en: "Six bugs where the code returned a plausible number",
      de: "Sechs Fehler, bei denen der Code eine plausible Zahl zurückgab",
      tr: "Kodun makul görünen bir sayı döndürdüğü altı hata",
    },
    published: "2026-12-07",
  },
  {
    url: "https://zuhalsicimkaradavut.com/notes/reward-hacking-negative-result/",
    urlDe: "/de/notes/reward-hacking-negative-result/",
    urlTr: "/tr/notes/reward-hacking-negative-result/",
    title: {
      en: "Testing for reward hacking on a coarse fluid grid (and finding none)",
      de: "Test auf Reward Hacking auf einem groben Strömungsgitter (ohne Befund)",
      tr: "Kaba bir akışkan ızgarasında reward hacking testi (ve bulunmaması)",
    },
    published: "2026-12-07",
  },
  {
    url: "https://huggingface.co/blog/ZuhalSicim/speculative-decoding-under-load-a100",
    title: {
      en: "Highest Acceptance Rate Is Not Fastest Serving: 82 A100 vLLM Runs and a 1,289 GB/s Blackwell INT4 CUDA Kernel",
      de: "Highest Acceptance Rate Is Not Fastest Serving: 82 A100 vLLM Runs and a 1,289 GB/s Blackwell INT4 CUDA Kernel (auf Englisch)",
      tr: "Highest Acceptance Rate Is Not Fastest Serving: 82 A100 vLLM Runs and a 1,289 GB/s Blackwell INT4 CUDA Kernel (İngilizce)",
    },
    published: "2026-12-03",
  },
  {
    url: "https://x.com/zuhalsicim/status/2128487717335871592",
    title: {
      en: "X Article: Highest Acceptance Rate Is Not Fastest Serving (82 A100 vLLM Runs & 1,289 GB/s Blackwell INT4 CUDA)",
      de: "X-Artikel: Highest Acceptance Rate Is Not Fastest Serving (82 A100 vLLM Runs & 1,289 GB/s Blackwell INT4 CUDA, auf Englisch)",
      tr: "X Yazısı: Highest Acceptance Rate Is Not Fastest Serving (82 A100 vLLM Runs & 1,289 GB/s Blackwell INT4 CUDA, İngilizce)",
    },
    published: "2026-12-03",
  },
  {
    url: "https://huggingface.co/blog/ZuhalSicim/4-bit-loss-200-questions-could-not-see",
    // The article is in English, so the German and Turkish pages keep its title and say so.
    title: {
      en: "The 4-bit loss that 200 test questions could not see",
      de: "The 4-bit loss that 200 test questions could not see (auf Englisch)",
      tr: "The 4-bit loss that 200 test questions could not see (İngilizce)",
    },
    published: "2026-11-29",
  },
];
