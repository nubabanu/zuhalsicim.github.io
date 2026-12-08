// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { cancelBeforeSynthesis } from "./projects/cancel-before-synthesis.ts";
import { coolingSurrogate } from "./projects/cooling-surrogate.ts";
import { differentiableOptics } from "./projects/differentiable-optics.ts";
import { gpuFleetScheduling } from "./projects/gpu-fleet-scheduling.ts";
import { howManyQuestions } from "./projects/how-many-questions.ts";
import { int4GemvCuda } from "./projects/int4-gemv-cuda.ts";
import { mixedPrecisionStencils } from "./projects/mixed-precision-stencils.ts";
import { releaseGate } from "./projects/release-gate.ts";
import { specDecodeUnderLoad } from "./projects/spec-decode-under-load.ts";
import { sqlUnderCompression } from "./projects/sql-under-compression.ts";
import { tableAwareChunking } from "./projects/table-aware-chunking.ts";
import { tenantGuard } from "./projects/tenant-guard.ts";
import { tunnelTaught } from "./projects/tunnel-taught.ts";
import { PROJECT_SLUGS, type Project, type ProjectSlug } from "./types.ts";

export const PROJECTS: Readonly<Record<ProjectSlug, Project>> = {
  "tunnel-taught": tunnelTaught,
  "spec-decode-under-load": specDecodeUnderLoad,
  "sql-under-compression": sqlUnderCompression,
  "release-gate": releaseGate,
  "how-many-questions": howManyQuestions,
  "table-aware-chunking": tableAwareChunking,
  "tenant-guard": tenantGuard,
  "int4-gemv-cuda": int4GemvCuda,
  "gpu-fleet-scheduling": gpuFleetScheduling,
  "cooling-surrogate": coolingSurrogate,
  "mixed-precision-stencils": mixedPrecisionStencils,
  "differentiable-optics": differentiableOptics,
  "cancel-before-synthesis": cancelBeforeSynthesis,
};

export const projectList: readonly Project[] = PROJECT_SLUGS.map((slug) => PROJECTS[slug]);

/** The resolver link of an archive DOI. */
export function doiUrl(doi: string): string {
  return `https://doi.org/${doi}`;
}
