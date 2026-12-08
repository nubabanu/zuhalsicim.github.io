// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

export const SITE_URL = "https://zuhalsicimkaradavut.com";

/** Proves the site to Google Search Console; removing it ends the verification. */
export const GOOGLE_SITE_VERIFICATION = "GSzl7kOXkrBUzqJcpH-JeodJ7YrAIsmxn5AVuvnE_yg";

interface ResultsApi {
  /** The only origin besides the site's own that the page may contact; the CSP allows it alone. */
  readonly origin: string;
  readonly summaryUrl: string;
  /** Off, the live table is not rendered and the CSP allows no connections at all. */
  readonly enabled: boolean;
  /** After this the check stops waiting and the committed numbers stay. */
  readonly timeoutMs: number;
}

const RESULTS_API_ORIGIN = "https://zuhalsicim-results-api.hf.space";

export const RESULTS_API: ResultsApi = {
  origin: RESULTS_API_ORIGIN,
  summaryUrl: `${RESULTS_API_ORIGIN}/v1/sql-under-compression/summary`,
  enabled: true,
  timeoutMs: 8000,
};

/** Count-up length for a figure entering the viewport. Long enough to see, short enough not to wait for. */
export const COUNT_UP_MS = 900;

/** Cookieless Cloudflare Web Analytics beacon (JS snippet only, no DNS proxy). */
export const CLOUDFLARE_WEB_ANALYTICS = {
  scriptOrigin: "https://static.cloudflareinsights.com",
  connectOrigin: "https://cloudflareinsights.com",
} as const;
