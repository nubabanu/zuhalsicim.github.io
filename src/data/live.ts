export interface PrecisionSummary {
  readonly precision: string;
  readonly correct: number;
  readonly total: number;
}

/**
 * Correct answers per precision as the committed files of sql-under-compression state them
 * (results-full-dev/*.json). The live check shows these until the API answers, and keeps them if
 * it does not.
 */
export const SQL_SUMMARY: readonly PrecisionSummary[] = [
  { precision: "f16", correct: 647, total: 1034 },
  { precision: "q8_0", correct: 646, total: 1034 },
  { precision: "q5_k_m", correct: 653, total: 1034 },
  { precision: "q4_k_m", correct: 614, total: 1034 },
];
