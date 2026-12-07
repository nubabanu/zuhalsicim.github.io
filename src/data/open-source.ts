// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Zuhal Karadavut

import type { Localized } from "./types.ts";

export interface PullRequest {
  readonly repo: string;
  readonly number: number;
  readonly url: string;
  readonly state: "merged" | "open";
  /** ISO date, set for merged pull requests. */
  readonly merged?: string;
  readonly what: Localized<string>;
}

/** Checked with `gh pr view` on this date; scripts/check-pr-states.ts compares it with GitHub again. */
export const PR_STATES_CHECKED = "2026-12-07";

export const PULL_REQUESTS: readonly PullRequest[] = [
  {
    repo: "scipy",
    number: 26906,
    url: "https://github.com/scipy/scipy/pull/26906",
    state: "merged",
    merged: "2026-11-30",
    what: {
      en: 'Lets integrate.odeint return empty diagnostic arrays when t is empty and full_output=True; it used to stop with "negative dimensions are not allowed".',
      de: 'Lässt integrate.odeint leere Diagnose-Arrays zurückgeben, wenn t leer ist und full_output=True gesetzt ist; vorher brach es mit "negative dimensions are not allowed" ab.',
    },
  },
  {
    repo: "PhiFlow",
    number: 219,
    url: "https://github.com/tum-pbs/PhiFlow/pull/219",
    state: "merged",
    merged: "2026-12-04",
    what: {
      en: "Uses rhs3 instead of rhs2 in stage 4 of fluid.incompressible_rk4; with rhs2 the step was only third-order in time (measured order 3.05, now 4.06), and a new test checks the order.",
      de: "Nutzt in Stufe 4 von fluid.incompressible_rk4 rhs3 statt rhs2; mit rhs2 war der Schritt in der Zeit nur dritter Ordnung (gemessene Ordnung 3,05, jetzt 4,06), ein neuer Test prüft die Ordnung.",
    },
  },
  {
    repo: "solver-benchmark",
    number: 691,
    url: "https://github.com/open-energy-transition/solver-benchmark/pull/691",
    state: "merged",
    merged: "2026-11-30",
    what: {
      en: "Keeps reference-benchmark rows of old-format CSVs out of the results; they broke the runtime variability check.",
      de: "Hält Referenz-Benchmark-Zeilen aus CSVs im alten Format aus den Ergebnissen heraus; sie brachen den Check der Laufzeitschwankung.",
    },
  },
  {
    repo: "mcp-clickhouse",
    number: 275,
    url: "https://github.com/ClickHouse/mcp-clickhouse/pull/275",
    state: "merged",
    merged: "2026-11-30",
    what: {
      en: "Maps the REALM_URL, BASE_URL, REQUIRED_SCOPES and AUDIENCE variables for FastMCP's KeycloakAuthProvider and names a missing one in the error; with Keycloak set in FASTMCP_SERVER_AUTH, the server used to stop at startup.",
      de: "Ordnet dem KeycloakAuthProvider von FastMCP die Variablen REALM_URL, BASE_URL, REQUIRED_SCOPES und AUDIENCE zu und nennt eine fehlende Variable in der Fehlermeldung; mit Keycloak in FASTMCP_SERVER_AUTH brach der Server vorher beim Start ab.",
    },
  },
  {
    repo: "llama.cpp",
    number: 33312,
    url: "https://github.com/ggml-org/llama.cpp/pull/33312",
    state: "merged",
    merged: "2026-11-29",
    what: {
      en: "Warns when the GGUF converter dequantizes per-channel FP8 weights, which it used to do silently.",
      de: "Warnt, wenn der GGUF-Konverter FP8-Gewichte mit Skalierung pro Kanal dequantisiert; vorher geschah das stillschweigend.",
    },
  },
  {
    repo: "NVIDIA/warp",
    number: 2527,
    url: "https://github.com/NVIDIA/warp/pull/2527",
    state: "open",
    what: {
      en: "Records CUDA Mesh.refit(), Mesh.points and Mesh.velocities updates in the active APIC capture stream so wp.capture_save() rejects process-local mesh handles instead of silently dropping them.",
      de: "Zeichnet CUDA-Updates von Mesh.refit(), Mesh.points und Mesh.velocities im aktiven APIC-Capture-Stream auf, sodass wp.capture_save() prozesslokale Mesh-Handles ablehnt statt sie stillschweigend wegzulassen.",
    },
  },
  {
    repo: "diffrax",
    number: 811,
    url: "https://github.com/patrick-kidger/diffrax/pull/811",
    state: "open",
    what: {
      en: "Snaps ClipStepSizeController steps that end within a few ULP of step_ts or prevbefore(jump_ts) onto the target so adaptive solvers avoid sliver steps and step-size collapse.",
      de: "Rastet Schritte von ClipStepSizeController, die wenige ULP vor step_ts oder prevbefore(jump_ts) enden, auf das Ziel ein, damit adaptive Löser keine Kleinstschritte und Schrittweiten-Einbrüche erzeugen.",
    },
  },
  {
    repo: "PhiFlow",
    number: 222,
    url: "https://github.com/tum-pbs/PhiFlow/pull/222",
    state: "open",
    what: {
      en: "Passes field.dx to math.fftfreq in diffuse.fourier so frequency-space diffusion uses physical wavenumbers on uniform and anisotropic grids.",
      de: "Übergibt field.dx in diffuse.fourier an math.fftfreq, sodass die Diffusion im Frequenzraum auf gleichmäßigen und anisotropen Gittern physikalische Wellenzahlen nutzt.",
    },
  },
  {
    repo: "PhiFlow",
    number: 223,
    url: "https://github.com/tum-pbs/PhiFlow/pull/223",
    state: "open",
    what: {
      en: "Replaces the stale type=CenteredGrid keyword argument with at='center' in implicit finite differences so order-6 implicit laplace and spatial_gradient solve cleanly.",
      de: "Ersetzt das veraltete Keyword-Argument type=CenteredGrid in impliziten finiten Differenzen durch at='center', sodass implizite Laplace- und Gradienten-Operatoren sechster Ordnung sauber lösen.",
    },
  },
  {
    repo: "AeroTransformer",
    number: 1,
    url: "https://github.com/tum-pbs/AeroTransformer/pull/1",
    state: "open",
    what: {
      en: "Fixes min_totalRes reading the drag column instead of totalRes in ADflow log parsing, corrects channel-axis slicing in cal_loss, and restores the missing folder prefix when surface_output=False.",
      de: "Behebt, dass min_totalRes beim Parsen von ADflow-Logs die Widerstandsspalte statt totalRes liest, korrigiert das Kanalachsen-Slicing in cal_loss und ergänzt den fehlenden Ordner-Präfix bei surface_output=False.",
    },
  },
  {
    repo: "raytrax",
    number: 110,
    url: "https://github.com/proximafusion/raytrax/pull/110",
    state: "open",
    what: {
      en: "Avoids power-series blowup in jv_jax and jv_series_q at large arguments for plasma ray-tracing Bessel evaluations.",
      de: "Vermeidet das Aufschaukeln der Potenzreihe in jv_jax und jv_series_q bei großen Argumenten für Bessel-Auswertungen im Plasma-Raytracing.",
    },
  },
  {
    repo: "winnow",
    number: 318,
    url: "https://github.com/instadeepai/winnow/pull/318",
    state: "open",
    what: {
      en: "Verifies precursor m/z agreement between mzTab PSMs and spectrum rows after joining so regenerated or reordered MGF files fail at load time instead of silently scoring every row against the wrong spectrum.",
      de: "Prüft nach dem Join die Precursor-m/z-Übereinstimmung zwischen mzTab-PSMs und Spektrenzeilen, sodass neu erzeugte oder umsortierte MGF-Dateien beim Laden fehlschlagen statt stillschweigend falsche Spektren zu bewerten.",
    },
  },
  {
    repo: "mistral-common",
    number: 529,
    url: "https://github.com/mistralai/mistral-common/pull/529",
    state: "open",
    what: {
      en: "Preserves the source soundfile encoding subtype on Audio and forwards it through OpenAI transcription and speech converters so 24-bit PCM WAV files are not silently truncated to 16-bit PCM.",
      de: "Behält den soundfile-Kodierungs-Subtyp in Audio bei und reicht ihn durch die OpenAI-Transkriptions- und Sprach-Konverter durch, damit 24-Bit-PCM-WAV-Dateien nicht stillschweigend auf 16-Bit-PCM gekürzt werden.",
    },
  },
  {
    repo: "oxmsg",
    number: 11,
    url: "https://github.com/tutao/oxmsg/pull/11",
    state: "open",
    what: {
      en: "Adds .createdOn() and .modifiedOn() timestamp setters on Email and omits PR_CLIENT_SUBMIT_TIME on unsent drafts to match MSGFLAG_UNSENT.",
      de: "Ergänzt .createdOn()- und .modifiedOn()-Setter für Zeitstempel auf Email und lässt PR_CLIENT_SUBMIT_TIME bei ungesendeten Entwürfen passend zu MSGFLAG_UNSENT weg.",
    },
  },
  {
    repo: "sonar-scanner-cargo",
    number: 83,
    url: "https://github.com/SonarSource/sonar-scanner-cargo/pull/83",
    state: "open",
    what: {
      en: "Hardens archive extraction against leaf-symlink overwrites and entry-order symlink escape chains (approved).",
      de: "Härtet die Archiv-Entpackung gegen Überschreiben über Blatt-Symlinks und reihenfolgeunabhängige Symlink-Ausbruchsketten (approved).",
    },
  },
  {
    repo: "docc",
    number: 1314,
    url: "https://github.com/daisytuner/docc/pull/1314",
    state: "open",
    what: {
      en: "Passes DOCC compiler plugin options with --pass-plugin-arg on LLVM 24+.",
      de: "Übergibt DOCC-Compiler-Plugin-Optionen ab LLVM 24 mit --pass-plugin-arg.",
    },
  },
  {
    repo: "NVIDIA/warp",
    number: 2485,
    url: "https://github.com/NVIDIA/warp/pull/2485",
    state: "open",
    what: {
      en: "Adds fixed-step iterative refinement to KrylovSolve so float32 inner solves keep float64 accuracy on large background offsets and warm starts while staying CUDA-graph capturable.",
      de: "Ergänzt KrylovSolve um iterative Nachbesserung mit fester Schrittzahl, sodass innere float32-Solves bei großem Hintergrund-Offset und Warmstarts float64-Genauigkeit halten und als CUDA-Graph erfassbar bleiben.",
    },
  },
  {
    repo: "NVIDIA/warp",
    number: 2504,
    url: "https://github.com/NVIDIA/warp/pull/2504",
    state: "open",
    what: {
      en: "Emits u-suffixed wp::uint32 literals directly in C++ codegen for constants in [0, 2**32) instead of narrowing via signed wp::int32, eliminating clang -Wconstant-conversion warnings.",
      de: "Gibt wp::uint32-Literale für Konstanten in [0, 2**32) im C++-Codegen direkt mit u-Suffix aus statt über vorzeichenbehaftetes wp::int32 zu verengen und beseitigt so clang-Warnungen (-Wconstant-conversion).",
    },
  },
  {
    repo: "llama.cpp",
    number: 33624,
    url: "https://github.com/ggml-org/llama.cpp/pull/33624",
    state: "open",
    what: {
      en: "Uses non-negative Euclidean modulo in circular GGML_OP_PAD coordinate wrapping across CUDA, CPU, Vulkan, Metal and WebGPU so padding larger than a tensor dimension wraps into [0, size) instead of reading out of bounds.",
      de: "Nutzt nicht-negatives euklidisches Modulo beim zirkulären GGML_OP_PAD-Wrapping in CUDA, CPU, Vulkan, Metal und WebGPU, sodass Padding größer als die Tensor-Dimension nach [0, size) wrappt statt außerhalb des Speichers zu lesen.",
    },
  },
  {
    repo: "transformers",
    number: 51462,
    url: "https://github.com/huggingface/transformers/pull/51462",
    state: "open",
    what: {
      en: "Reads MXFP4 blocks and dequantizes them bit-for-bit, so MXFP4_MOE GGUF model files load in transformers.",
      de: "Liest MXFP4-Blöcke und dequantisiert sie bitgenau, sodass MXFP4_MOE-GGUF-Modelldateien in transformers laden.",
    },
  },
  {
    repo: "vllm",
    number: 70680,
    url: "https://github.com/vllm-project/vllm/pull/70680",
    state: "open",
    what: {
      en: "Measures fused-collective benchmark speedups against the fastest baseline instead of only the torch.compile baseline.",
      de: "Misst Speedups fusionierter Kollektivoperationen im Benchmark gegen die schnellste Baseline statt nur gegen die torch.compile-Baseline.",
    },
  },
  {
    repo: "verifiers",
    number: 3331,
    url: "https://github.com/PrimeIntellect-ai/verifiers/pull/3331",
    state: "open",
    what: {
      en: "Validates routed_experts shape and router bounds atomically before mutating trace.nodes.",
      de: "Prüft Form und Router-Grenzen von routed_experts atomar vor einer Änderung von trace.nodes.",
    },
  },
  {
    repo: "supabase/mcp",
    number: 676,
    url: "https://github.com/supabase/mcp/pull/676",
    state: "open",
    what: {
      en: "Avoids double JSON-encoding execute_sql results in mcp-server-supabase.",
      de: "Vermeidet doppeltes JSON-Encoding der Ergebnisse von execute_sql in mcp-server-supabase.",
    },
  },
  {
    repo: "pruna",
    number: 805,
    url: "https://github.com/PrunaAI/pruna/pull/805",
    state: "open",
    what: {
      en: "Stops set_to_eval from calling Llama.eval() on llama.cpp models, which made every latency, energy and memory metric run log a warning. I reported the bug in #800.",
      de: "Verhindert, dass set_to_eval bei llama.cpp-Modellen Llama.eval() aufruft; dadurch schrieb jeder Lauf der Latenz-, Energie- und Speichermetriken eine Warnung ins Log. Den Bug habe ich in #800 gemeldet.",
    },
  },
  {
    repo: "pruna",
    number: 807,
    url: "https://github.com/PrunaAI/pruna/pull/807",
    state: "open",
    what: {
      en: "Resets the diffusers generator before each evaluation pass so A/A passes draw from the same seed.",
      de: "Setzt den Diffusers-Generator vor jedem Evaluationsdurchlauf zurück, sodass A/A-Läufe denselben Seed nutzen.",
    },
  },
  {
    repo: "langfuse-python",
    number: 2175,
    url: "https://github.com/langfuse/langfuse-python/pull/2175",
    state: "open",
    what: {
      en: "Stops a child's exception from being recorded on its parent span when the parent catches it.",
      de: "Verhindert, dass die Exception eines Kind-Spans am Eltern-Span landet, wenn der Eltern-Span sie abfängt.",
    },
  },
  {
    repo: "langfuse-python",
    number: 2176,
    url: "https://github.com/langfuse/langfuse-python/pull/2176",
    state: "open",
    what: {
      en: "Keeps metric order deterministic and prints partial-item counts in ExperimentResult.format().",
      de: "Hält die Reihenfolge der Metriken deterministisch und gibt Teilmengen-Anzahlen in ExperimentResult.format() aus.",
    },
  },
  {
    repo: "parselmouth",
    number: 105,
    url: "https://github.com/prefix-dev/parselmouth/pull/105",
    state: "open",
    what: {
      en: "Maps packages built for free-threaded Python and for Python 3.15 on Windows to their PyPI names; they had none.",
      de: "Ordnet Pakete für free-threaded Python und für Python 3.15 unter Windows ihren PyPI-Namen zu; bisher hatten sie keine.",
    },
  },
  {
    repo: "restate sdk-python",
    number: 327,
    url: "https://github.com/restatedev/sdk-python/pull/327",
    state: "open",
    what: {
      en: "Adds a dependency licence check in CI, for Rust and Python.",
      de: "Fügt der CI eine Lizenzprüfung der Abhängigkeiten hinzu, für Rust und Python.",
    },
  },
  {
    repo: "kraftkit",
    number: 2993,
    url: "https://github.com/unikraft/kraftkit/pull/2993",
    state: "open",
    what: {
      en: 'Formats float64 values as plain numbers, so unquoted numbers in a v0.7 Kraftfile reach Kconfig instead of "%!s(float64=128)".',
      de: 'Formatiert float64-Werte als einfache Zahlen, damit Zahlen ohne Anführungszeichen in einem Kraftfile v0.7 als Zahl in Kconfig ankommen statt als "%!s(float64=128)".',
    },
  },
];
