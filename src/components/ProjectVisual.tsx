// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Zuhal Karadavut

import type { ProjectSlug } from "../data/types.ts";

/**
 * Custom editorial diagrams, one per project. Pure static SVG styled with site tokens so every
 * visual adapts to light and dark themes, stays sharp at any DPI, and adds zero client JavaScript.
 */
export function ProjectVisual({ slug }: { slug: ProjectSlug }) {
  return (
    <svg className="pv-svg" viewBox="0 0 360 176" aria-hidden="true">
      {renderVisual(slug)}
    </svg>
  );
}

function renderVisual(slug: ProjectSlug) {
  switch (slug) {
    case "tunnel-taught":
      return (
        <>
          <rect className="pv-bg-dark" width="360" height="176" />
          {/* Subtle tunnel grid */}
          <line className="pv-grid-dark" x1="0" y1="44" x2="360" y2="44" />
          <line className="pv-grid-dark" x1="0" y1="88" x2="360" y2="88" />
          <line className="pv-grid-dark" x1="0" y1="132" x2="360" y2="132" />
          {/* Streamlines parting around fairing and rolling into vortex street */}
          <path
            className="pv-flow-soft"
            d="M 10 34 C 72 34, 96 24, 148 28 C 204 32, 232 46, 268 38 C 304 30, 326 48, 352 40"
          />
          <path
            className="pv-flow"
            d="M 10 58 C 68 58, 92 40, 146 42 C 198 44, 224 64, 258 54 C 292 44, 318 70, 352 56"
          />
          <path
            className="pv-flow"
            d="M 10 118 C 68 118, 92 136, 146 134 C 198 132, 224 112, 258 122 C 292 132, 318 106, 352 120"
          />
          <path
            className="pv-flow-soft"
            d="M 10 142 C 72 142, 96 152, 148 148 C 204 144, 232 130, 268 138 C 304 146, 326 128, 352 136"
          />
          {/* Karman vortices downstream */}
          <circle className="pv-vortex-a" cx="252" cy="70" r="10" />
          <circle className="pv-vortex-b" cx="284" cy="104" r="12" />
          <circle className="pv-vortex-a" cx="318" cy="74" r="11" />
          {/* Sculpted aerodynamic fairing enclosing cargo */}
          <path
            className="pv-fairing"
            d="M 86 88 C 94 58, 134 54, 174 62 C 196 66, 212 76, 222 88 C 212 100, 196 110, 174 114 C 134 122, 94 118, 86 88 Z"
          />
          {/* Fixed cargo box inside fairing */}
          <rect className="pv-cargo" x="122" y="72" width="38" height="32" rx="3" />
          {/* Callout badges */}
          <text className="pv-dark-label" x="16" y="22">
            2D LATTICE BOLTZMANN · WEBGPU
          </text>
          <text className="pv-dark-val" x="344" y="162" textAnchor="end">
            drag 1.519 → 1.104 (-27 %)
          </text>
          <text className="pv-dark-label" x="16" y="162">
            23 AI designers · 66 tries
          </text>
        </>
      );

    case "mixed-precision-stencils":
      return (
        <>
          <rect className="pv-bg" width="360" height="176" />
          <line className="pv-grid" x1="184" y1="22" x2="184" y2="156" />
          {/* Left: float32 on 288 K background erases small updates */}
          <text className="pv-label" x="16" y="24">
            STORE 288 K + ΔT (float32)
          </text>
          <rect className="pv-fill-muted" x="20" y="96" width="144" height="32" rx="4" />
          <text className="pv-micro" x="92" y="116" textAnchor="middle">
            288 K background
          </text>
          {/* Staircase rounding flatline */}
          <path className="pv-stroke-warn" d="M 20 82 L 56 82 L 56 76 L 96 76 L 96 82 L 164 82" />
          <text className="pv-val-warn" x="20" y="54">
            84.5 % updates → 0
          </text>
          <text className="pv-micro" x="20" y="148">
            386 % error after 1,000 steps
          </text>

          {/* Right: store perturbation only */}
          <text className="pv-label" x="200" y="24">
            STORE ΔT ONLY (float32)
          </text>
          <line className="pv-axis" x1="200" y1="96" x2="342" y2="96" />
          <path
            className="pv-stroke-ok"
            d="M 200 96 C 218 54, 244 54, 268 96 C 292 138, 318 138, 342 96"
          />
          <path
            className="pv-stroke-accent-dash"
            d="M 200 96 C 218 54, 244 54, 268 96 C 292 138, 318 138, 342 96"
          />
          <text className="pv-val-ok" x="200" y="54">
            0.325 % of disc. error
          </text>
          <text className="pv-micro" x="200" y="148">
            matches float64 reference
          </text>
        </>
      );

    case "cooling-surrogate":
      return (
        <>
          <rect className="pv-bg" width="360" height="176" />
          <text className="pv-label" x="16" y="24">
            PHYSICS RELEASE GATE · 1,000 CASES
          </text>
          {/* Axes */}
          <line className="pv-axis" x1="24" y1="138" x2="210" y2="138" />
          <line className="pv-axis" x1="24" y1="40" x2="24" y2="138" />
          {/* True smooth monotone cooling curve */}
          <path className="pv-stroke-accent" d="M 28 50 C 76 62, 134 94, 204 128" />
          {/* Violating non-monotone int8 curve */}
          <path
            className="pv-stroke-warn"
            d="M 28 52 L 66 76 L 94 64 L 132 104 L 160 88 L 204 124"
          />
          <circle className="pv-dot-warn" cx="94" cy="64" r="4" />
          <circle className="pv-dot-warn" cx="160" cy="88" r="4" />
          <text className="pv-micro" x="28" y="156">
            accuracy passes · energy &amp; monotonicity fail
          </text>

          {/* Gate divider + decisions */}
          <line className="pv-gate-line" x1="226" y1="36" x2="226" y2="154" />
          <rect className="pv-pill-ok" x="240" y="46" width="104" height="42" rx="6" />
          <text className="pv-val-ok" x="250" y="64">
            fp32 · SHIP
          </text>
          <text className="pv-micro" x="250" y="79">
            1,266× faster
          </text>

          <rect className="pv-pill-warn" x="240" y="100" width="104" height="42" rx="6" />
          <text className="pv-val-warn" x="250" y="118">
            int8 · BLOCK
          </text>
          <text className="pv-micro" x="250" y="133">
            749 / 1,000 fail
          </text>
        </>
      );

    case "differentiable-optics":
      return (
        <>
          <rect className="pv-bg-dark" width="360" height="176" />
          <text className="pv-dark-label" x="16" y="22">
            JAX WAVE PROPAGATION · PHASE MASK
          </text>
          {/* Phase mask grating bars on left */}
          <rect className="pv-optic-mask" x="34" y="42" width="10" height="14" rx="1" />
          <rect className="pv-optic-mask-hi" x="34" y="58" width="14" height="16" rx="1" />
          <rect className="pv-optic-mask" x="34" y="76" width="8" height="18" rx="1" />
          <rect className="pv-optic-mask-hi" x="34" y="96" width="14" height="16" rx="1" />
          <rect className="pv-optic-mask" x="34" y="114" width="10" height="14" rx="1" />
          {/* Curved propagating wavefronts */}
          <path className="pv-wave-arc" d="M 74 44 Q 94 86 74 128" />
          <path className="pv-wave-arc" d="M 108 42 Q 134 86 108 130" />
          <path className="pv-wave-arc-hi" d="M 146 46 Q 170 86 146 126" />
          <path className="pv-wave-arc-hi" d="M 184 52 Q 202 86 184 120" />
          {/* Target top-hat profile on right */}
          <line className="pv-grid-dark" x1="226" y1="128" x2="342" y2="128" />
          {/* Gerchberg-Saxton noisy top */}
          <path
            className="pv-optic-gs"
            d="M 230 128 L 246 128 L 254 68 L 268 82 L 284 58 L 300 78 L 314 62 L 322 128 L 338 128"
          />
          {/* jax.grad crisp flat top-hat */}
          <path
            className="pv-optic-jax"
            d="M 230 128 L 248 128 L 254 66 L 314 66 L 320 128 L 338 128"
          />
          <text className="pv-dark-label" x="16" y="160">
            8.43e-16 Gaussian match
          </text>
          <text className="pv-dark-val" x="344" y="160" textAnchor="end">
            RMS 0.0735 vs 0.196
          </text>
        </>
      );

    case "cancel-before-synthesis":
      return (
        <>
          <rect className="pv-bg" width="360" height="176" />
          <text className="pv-label" x="16" y="24">
            PRE-SYNTHESIS CANCELLATION · QISKIT
          </text>
          {/* 4 qubit wires */}
          <line className="pv-axis" x1="20" y1="54" x2="340" y2="54" />
          <line className="pv-axis" x1="20" y1="76" x2="340" y2="76" />
          <line className="pv-axis" x1="20" y1="98" x2="340" y2="98" />
          <line className="pv-axis" x1="20" y1="120" x2="340" y2="120" />
          {/* Mirrored multi-controlled blocks */}
          <rect className="pv-gate-box" x="60" y="44" width="38" height="86" rx="5" />
          <text className="pv-val-accent" x="79" y="92" textAnchor="middle">
            U
          </text>
          <rect className="pv-gate-box" x="132" y="44" width="38" height="86" rx="5" />
          <text className="pv-val-accent" x="151" y="92" textAnchor="middle">
            U†
          </text>
          {/* Cancellation arc */}
          <path className="pv-stroke-ok" d="M 79 44 C 94 26, 136 26, 151 44" />
          <text className="pv-val-ok" x="115" y="40" textAnchor="middle">
            cancel
          </text>
          {/* Arrow to clean wire */}
          <path className="pv-stroke-accent" d="M 192 87 L 222 87 M 216 81 L 222 87 L 216 93" />
          {/* Clean post-pass region */}
          <rect className="pv-pill-ok" x="236" y="64" width="96" height="46" rx="6" />
          <text className="pv-val-ok" x="284" y="84" textAnchor="middle">
            -62.7 %
          </text>
          <text className="pv-micro" x="284" y="100" textAnchor="middle">
            2-qubit gates
          </text>
          <text className="pv-micro" x="16" y="156">
            lowered conditionals · 0.07 % on standard MQT Bench
          </text>
        </>
      );

    case "gpu-fleet-scheduling":
      return (
        <>
          <rect className="pv-bg" width="360" height="176" />
          <text className="pv-label" x="16" y="24">
            ALIBABA PAI TRACE · 6,742 GPUs
          </text>
          {/* Benchmark assumption bar */}
          <text className="pv-micro" x="20" y="54">
            Assumed benchmark speedups
          </text>
          <rect className="pv-bar-ghost" x="20" y="62" width="236" height="24" rx="4" />
          <text className="pv-val-accent" x="266" y="79">
            53 % faster
          </text>
          {/* Calibrated trace reality bar */}
          <text className="pv-micro" x="20" y="112">
            Calibrated on 9,241 repeated jobs (1.01× real K80/P100)
          </text>
          <rect className="pv-bar-warn" x="20" y="120" width="32" height="24" rx="4" />
          <text className="pv-val-warn" x="62" y="137">
            6.7 % real gain
          </text>
          <text className="pv-micro" x="344" y="162" textAnchor="end">
            queueing verified · M/M/c
          </text>
        </>
      );

    case "int4-gemv-cuda":
      return (
        <>
          <rect className="pv-bg" width="360" height="176" />
          <text className="pv-label" x="16" y="24">
            RTX PRO 6000 BLACKWELL · BATCH 1
          </text>
          {/* Ceiling dashed line */}
          <line className="pv-gate-line" x1="312" y1="38" x2="312" y2="144" />
          <text className="pv-micro" x="306" y="48" textAnchor="end">
            1,530 GB/s read ceiling
          </text>
          {/* Bandwidth bars */}
          <text className="pv-micro" x="16" y="70">
            4-bit fused (this kernel)
          </text>
          <rect className="pv-bar-accent" x="16" y="76" width="246" height="18" rx="4" />
          <text className="pv-val-accent" x="270" y="89">
            1,289
          </text>

          <text className="pv-micro" x="16" y="114">
            naive dequant + cuBLAS
          </text>
          <rect className="pv-bar-warn" x="16" y="120" width="44" height="18" rx="4" />
          <text className="pv-val-warn" x="68" y="133">
            215 GB/s
          </text>

          <text className="pv-val-ok" x="16" y="160">
            3.57× faster than fp16 · 10× lower error than tinygemm
          </text>
        </>
      );

    case "tenant-guard":
      return (
        <>
          <rect className="pv-bg" width="360" height="176" />
          <text className="pv-label" x="16" y="24">
            252 CROSS-TENANT ATTACKS · POSTGRESQL
          </text>
          {/* Attack source box */}
          <rect className="pv-pill-neutral" x="16" y="64" width="84" height="48" rx="6" />
          <text className="pv-val-ink" x="58" y="86" textAnchor="middle">
            252
          </text>
          <text className="pv-micro" x="58" y="101" textAnchor="middle">
            attacks
          </text>
          {/* Top branch: ORM filter only leaks */}
          <path className="pv-stroke-warn" d="M 100 76 C 134 76, 134 58, 174 58 L 222 58" />
          <rect className="pv-pill-warn" x="224" y="40" width="120" height="36" rx="6" />
          <text className="pv-val-warn" x="234" y="56">
            108 leaked
          </text>
          <text className="pv-micro" x="234" y="70">
            ORM filter only
          </text>
          {/* Bottom branch: PostgreSQL RLS blocks all */}
          <path className="pv-stroke-ok" d="M 100 100 C 134 100, 134 118, 174 118 L 210 118" />
          <line className="pv-shield" x1="214" y1="98" x2="214" y2="138" />
          <rect className="pv-pill-ok" x="224" y="100" width="120" height="36" rx="6" />
          <text className="pv-val-ok" x="234" y="116">
            0 leaked
          </text>
          <text className="pv-micro" x="234" y="130">
            PostgreSQL RLS
          </text>
          <text className="pv-micro" x="16" y="160">
            13/13 bad Keycloak tokens rejected · 0.61 ms p50
          </text>
        </>
      );

    case "sql-under-compression":
      return (
        <>
          <rect className="pv-bg" width="360" height="176" />
          <text className="pv-label" x="16" y="24">
            SPIDER SQL (1,034 Q) · 4-BIT SURPRISE
          </text>
          {/* Left: diverging flips */}
          <line className="pv-axis" x1="106" y1="42" x2="106" y2="134" />
          <text className="pv-micro" x="100" y="54" textAnchor="end">
            lost
          </text>
          <text className="pv-micro" x="112" y="54">
            gained
          </text>
          {/* q8_0 */}
          <rect className="pv-bar-muted" x="98" y="64" width="8" height="12" rx="2" />
          <rect className="pv-bar-ok" x="106" y="64" width="7" height="12" rx="2" />
          <text className="pv-micro" x="16" y="74">
            q8_0
          </text>
          {/* q5_k_m */}
          <rect className="pv-bar-muted" x="88" y="88" width="18" height="12" rx="2" />
          <rect className="pv-bar-ok" x="106" y="88" width="26" height="12" rx="2" />
          <text className="pv-micro" x="16" y="98">
            q5_k_m
          </text>
          {/* q4_k_m */}
          <rect className="pv-bar-warn" x="34" y="112" width="72" height="12" rx="2" />
          <rect className="pv-bar-ok" x="106" y="112" width="32" height="12" rx="2" />
          <text className="pv-val-warn" x="16" y="122">
            q4
          </text>

          {/* Divider + RAM surprise */}
          <line className="pv-grid" x1="186" y1="36" x2="186" y2="146" />
          <text className="pv-label" x="200" y="54">
            PEAK RAM (GB)
          </text>
          <rect className="pv-bar-ok" x="200" y="68" width="78" height="18" rx="4" />
          <text className="pv-micro" x="284" y="81">
            q5 1.56
          </text>
          <rect className="pv-bar-warn" x="200" y="98" width="102" height="18" rx="4" />
          <text className="pv-val-warn" x="308" y="111">
            q4 2.03
          </text>
          <text className="pv-micro" x="200" y="136">
            repack adds +597 MiB
          </text>
          <text className="pv-micro" x="16" y="160">
            q4_k_m: -3.2 pts (59 lost, 26 gained, p &lt; 0.001)
          </text>
        </>
      );

    case "release-gate":
      return (
        <>
          <rect className="pv-bg" width="360" height="176" />
          <text className="pv-label" x="16" y="24">
            THREE-WAY STATISTICAL RELEASE GATE
          </text>
          <rect className="pv-pill-ok" x="16" y="44" width="100" height="84" rx="8" />
          <text className="pv-val-ok" x="66" y="72" textAnchor="middle">
            SHIP
          </text>
          <text className="pv-val-ink" x="66" y="94" textAnchor="middle">
            q8_0
          </text>
          <text className="pv-micro" x="66" y="114" textAnchor="middle">
            6 lost · 5 gained
          </text>

          <rect className="pv-pill-amber" x="130" y="44" width="100" height="84" rx="8" />
          <text className="pv-val-amber" x="180" y="72" textAnchor="middle">
            CANNOT TELL
          </text>
          <text className="pv-val-ink" x="180" y="94" textAnchor="middle">
            q5_k_m
          </text>
          <text className="pv-micro" x="180" y="114" textAnchor="middle">
            underpowered
          </text>

          <rect className="pv-pill-warn" x="244" y="44" width="100" height="84" rx="8" />
          <text className="pv-val-warn" x="294" y="72" textAnchor="middle">
            HOLD
          </text>
          <text className="pv-val-ink" x="294" y="94" textAnchor="middle">
            q4_k_m
          </text>
          <text className="pv-micro" x="294" y="114" textAnchor="middle">
            p = 0.00045
          </text>

          <text className="pv-micro" x="16" y="156">
            never treats an inconclusive eval as a green light
          </text>
        </>
      );

    case "how-many-questions":
      return (
        <>
          <rect className="pv-bg" width="360" height="176" />
          <text className="pv-label" x="16" y="24">
            EXACT SIGN-TEST POWER CURVE
          </text>
          {/* Axes */}
          <line className="pv-axis" x1="28" y1="138" x2="338" y2="138" />
          <line className="pv-axis" x1="28" y1="40" x2="28" y2="138" />
          {/* 80 % power threshold */}
          <line className="pv-gate-line" x1="28" y1="60" x2="338" y2="60" />
          <text className="pv-micro" x="336" y="54" textAnchor="end">
            80 % target
          </text>
          {/* Power S-curve */}
          <path
            className="pv-stroke-accent"
            d="M 48 128 C 110 118, 178 74, 232 60 S 298 46, 330 45"
          />
          {/* 200 questions marker */}
          <circle className="pv-dot-warn" cx="84" cy="112" r="4.5" />
          <text className="pv-val-warn" x="92" y="120">
            200 Q → 27 %
          </text>
          {/* 668 questions marker */}
          <circle className="pv-dot-accent" cx="228" cy="60" r="4.5" />
          <text className="pv-val-accent" x="148" y="52">
            668 Q → 80 %
          </text>
          {/* 1,034 marker */}
          <circle className="pv-dot-ok" cx="330" cy="45" r="4.5" />
          <text className="pv-micro" x="28" y="158">
            100
          </text>
          <text className="pv-micro" x="228" y="158" textAnchor="middle">
            668 questions
          </text>
          <text className="pv-micro" x="338" y="158" textAnchor="end">
            1,034 (94 %)
          </text>
        </>
      );

    case "table-aware-chunking":
      return (
        <>
          <rect className="pv-bg" width="360" height="176" />
          <text className="pv-label" x="16" y="24">
            FINQA (1,147 Q · 706 TABLE-ONLY)
          </text>
          {/* Left: sliced table */}
          <text className="pv-val-warn" x="20" y="48">
            Fixed window
          </text>
          <rect className="pv-cell-head-muted" x="20" y="56" width="134" height="16" rx="2" />
          <rect className="pv-cell" x="20" y="74" width="134" height="14" rx="2" />
          <line className="pv-cut-line" x1="14" y1="95" x2="160" y2="95" />
          <rect className="pv-cell-orphan" x="20" y="102" width="134" height="14" rx="2" />
          <rect className="pv-cell-orphan" x="20" y="118" width="134" height="14" rx="2" />
          <text className="pv-micro" x="20" y="152">
            rows lose headers
          </text>

          {/* Right: intact table with repeated headers */}
          <text className="pv-val-ok" x="198" y="48">
            Table-aware (+11.7 pts)
          </text>
          <rect className="pv-cell-head-ok" x="198" y="56" width="142" height="16" rx="2" />
          <rect className="pv-cell" x="198" y="74" width="142" height="14" rx="2" />
          <rect className="pv-cell-head-ok" x="198" y="96" width="142" height="16" rx="2" />
          <rect className="pv-cell" x="198" y="114" width="142" height="14" rx="2" />
          <text className="pv-micro" x="198" y="152">
            headers kept with rows
          </text>
        </>
      );

    case "spec-decode-under-load":
      return (
        <>
          <rect className="pv-bg" width="360" height="176" />
          <text className="pv-label" x="16" y="24">
            CONCURRENCY CROSSOVER · A100 vLLM
          </text>
          {/* Axes */}
          <line className="pv-axis" x1="28" y1="138" x2="338" y2="138" />
          <line className="pv-axis" x1="28" y1="40" x2="28" y2="138" />
          {/* 1.0x break-even line */}
          <line className="pv-gate-line" x1="28" y1="98" x2="338" y2="98" />
          <text className="pv-micro" x="336" y="92" textAnchor="end">
            1.0× baseline
          </text>
          {/* EAGLE-3 curve dropping from 2.03x through 1.0x at ~112 */}
          <path className="pv-stroke-accent" d="M 40 46 L 130 56 L 220 70 L 326 102" />
          <circle className="pv-dot-accent" cx="40" cy="46" r="4" />
          <circle className="pv-dot-ok" cx="298" cy="98" r="4.5" />
          <text className="pv-val-accent" x="48" y="46">
            EAGLE-3 2.03×
          </text>
          <text className="pv-val-ok" x="234" y="88">
            crosses ~112
          </text>
          {/* 0.6B draft always below 1.0x */}
          <path className="pv-stroke-warn" d="M 40 122 L 130 124 L 220 122 L 326 118" />
          <text className="pv-val-warn" x="48" y="133">
            0.6B draft (&lt;1× everywhere)
          </text>
          <text className="pv-micro" x="28" y="158">
            1 req
          </text>
          <text className="pv-micro" x="180" y="158" textAnchor="middle">
            32 in flight
          </text>
          <text className="pv-micro" x="338" y="158" textAnchor="end">
            128 in flight
          </text>
        </>
      );
  }
}
