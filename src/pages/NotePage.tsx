// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Zuhal Karadavut

import { Layout } from "../components/Layout.tsx";

interface BugCase {
  readonly id: string;
  readonly heading: string;
  readonly where: string;
  readonly href: string;
  readonly status: string;
  readonly mechanism: string;
  readonly lesson: string;
}

const CASES: readonly BugCase[] = [
  {
    id: "phiflow-rk4",
    heading: "1. An RK4 fluid integrator running at third order",
    where: "tum-pbs/PhiFlow #219",
    href: "https://github.com/tum-pbs/PhiFlow/pull/219",
    status: "Merged",
    mechanism:
      "In stage four of fluid.incompressible_rk4, the solver evaluated rhs2 instead of rhs3. Every simulation ran to completion, the velocity field looked smooth, and basic unit tests passed. Measuring temporal error as the timestep halved showed a convergence order of 3.05 instead of 4. Using rhs3 brought the measured order back to 4.06.",
    lesson:
      "A single-timestep snapshot test cannot tell a third-order integrator from a fourth-order one. Only a grid or timestep refinement study exposes the missing order.",
  },
  {
    id: "float32-stencil",
    heading: "2. A climate stencil where float32 dropped most small updates",
    where: "zuhalsicim/mixed-precision-stencils",
    href: "https://github.com/zuhalsicim/mixed-precision-stencils",
    status: "Measured study",
    mechanism:
      "When a small diffusive or radiative tendency is added directly to a large background temperature in IEEE float32, the mantissa has only 24 bits of precision. Small increments fall below half a unit in the last place and round straight back to zero, leaving the state field frozen while residual plots still look calm.",
    lesson:
      "Precision loss rarely announces itself as NaN. Tracking the fraction of updates absorbed by rounding catches stagnation that bulk norms hide.",
  },
  {
    id: "cooling-surrogate",
    heading: "3. A quantized surrogate passing error metrics while breaking heat conservation",
    where: "zuhalsicim/cooling-surrogate",
    href: "https://github.com/zuhalsicim/cooling-surrogate",
    status: "Measured study",
    mechanism:
      "After post-training quantization, a neural thermal surrogate still looked accurate under standard mean absolute error on held-out plates. Checking energy balance across boundary fluxes told a different story: the quantized predictions violated physical conservation laws on geometries where pointwise error stayed low.",
    lesson:
      "Aggregate error metrics reward being close on average. A physics gate that checks conservation laws before accepting a model catches failures that pointwise loss functions miss.",
  },
  {
    id: "diffrax-sliver",
    heading: "4. An ODE step-size controller trapped by floating-point sliver steps",
    where: "patrick-kidger/diffrax #811",
    href: "https://github.com/patrick-kidger/diffrax/pull/811",
    status: "Open PR",
    mechanism:
      "In ClipStepSizeController, repeated floating-point addition can land a step a few ULPs short of a target time in step_ts or prevbefore(jump_ts). The next step is then a microscopic sliver whose size collapses adaptive error control even though the underlying trajectory is smooth.",
    lesson:
      "Time-stepping boundaries live in finite-precision arithmetic, not real numbers. Snapping endpoints within a few ULPs onto the target removes an entire class of brittle solver stalls.",
  },
  {
    id: "winnow-mz",
    heading: "5. A proteomics loader joining peptides to the wrong spectra",
    where: "instadeepai/winnow #318",
    href: "https://github.com/instadeepai/winnow/pull/318",
    status: "Open PR",
    mechanism:
      "When mzTab peptide-spectrum matches are joined to an MGF spectra file solely by scan index, regenerating or reordering the MGF file silently pairs every identification with an unrelated spectrum. Downstream scoring finishes cleanly and produces plausible calibration curves built on mismatched ground truth.",
    lesson:
      "Index joins are fragile across file boundaries. Verifying a physical invariant like precursor mass-to-charge agreement turns silent data corruption into an immediate load-time error.",
  },
  {
    id: "mistral-pcm24",
    heading: "6. An audio converter truncating 24-bit PCM WAVs to 16-bit",
    where: "mistralai/mistral-common #529",
    href: "https://github.com/mistralai/mistral-common/pull/529",
    status: "Open PR",
    mechanism:
      "Re-encoding mono 24-bit PCM WAV payloads through soundfile.write without forwarding the original encoding subtype silently falls back to PCM_16. The output file stays valid and plays normally, yet low-amplitude samples on the order of 2^-20 are zeroed out or quantized to 32 times their true magnitude.",
    lesson:
      "Format compatibility is not numerical fidelity. Preserving the source encoding subtype across serialization boundaries keeps subtle acoustic signals intact.",
  },
];

export function NotePage() {
  return (
    <Layout lang="en" otherLanguage={{ href: "/de/", lang: "de" }}>
      <nav className="crumbs" aria-label="Breadcrumb">
        <a href="/">Home</a> <span aria-hidden="true">/</span>{" "}
        <a href="/#article">Writing</a> <span aria-hidden="true">/</span>{" "}
        <span aria-current="page">silent-numerical-bugs</span>
      </nav>
      <article className="project">
        <header className="project-head">
          <p className="kicker">Engineering note · 7 December 2026</p>
          <h1>Six bugs where the code returned a plausible number</h1>
          <p className="question">
            Crashes are easy to notice. The harder bugs in scientific computing and ML pipelines
            finish with exit code zero, pass basic shape checks, and return numbers that look
            reasonable until you test a physical or numerical invariant.
          </p>
        </header>

        <section aria-labelledby="pattern">
          <h2 id="pattern">The shared failure mode</h2>
          <p>
            Over the past few months I ran into the same pattern across six different codebases: a
            fluid solver, a climate stencil, a thermal surrogate, an ODE step-size controller, a
            mass-spectrometry data loader, and an audio request converter. None of them raised an
            exception on the failing input. Each one quietly degraded an order of accuracy, a
            conservation law, a data join, or bit depth while keeping its output syntactically
            valid.
          </p>
        </section>

        {CASES.map((item) => (
          <section key={item.id} id={item.id} aria-labelledby={`${item.id}-title`}>
            <h2 id={`${item.id}-title`}>{item.heading}</h2>
            <p className="section-lede">
              <a href={item.href}>{item.where}</a> ({item.status})
            </p>
            <p>{item.mechanism}</p>
            <p>{item.lesson}</p>
          </section>
        ))}

        <section aria-labelledby="takeaway">
          <h2 id="takeaway">What I check first now</h2>
          <p>
            Whenever I inspect a numerical solver, data loader, or model pipeline, I look for the
            cheapest check tied directly to the domain: a convergence-order test for an integrator,
            a rounding-absorption counter for a stencil, a conservation balance for a surrogate, a
            physical key check on every join, and a bit-exact round trip across serialization
            boundaries. Most of these checks take twenty lines of code and catch the exact failures
            that standard smoke tests leave behind.
          </p>
        </section>
      </article>
    </Layout>
  );
}
