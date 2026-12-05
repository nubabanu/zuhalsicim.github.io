// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Zuhal Karadavut

import { RESULTS_API } from "./config.ts";

/**
 * The page's Content-Security-Policy, delivered in a <meta> tag because GitHub Pages cannot send
 * headers. default-src 'none' blocks every kind of request; each line after it allows one kind the
 * site makes, from its own origin, and connect-src only the results API. worker-src is set on its
 * own because it falls back to script-src, not to default-src; object-src because scanners look for
 * it. The only inline script is src/theme-boot.js, allowed by its hash. A meta policy cannot carry
 * frame-ancestors, report-to or sandbox; see the README.
 */
export function contentSecurityPolicy(inlineScriptHash: string): string {
  return [
    "default-src 'none'",
    `script-src 'self' '${inlineScriptHash}'`,
    "style-src 'self'",
    "img-src 'self'",
    "font-src 'self'",
    `connect-src ${RESULTS_API.enabled ? RESULTS_API.origin : "'none'"}`,
    "object-src 'none'",
    "worker-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
    "require-trusted-types-for 'script'",
    "trusted-types 'none'",
  ].join("; ");
}

/** Outbound links tell the target only that the visitor came from this site, not from which page. */
export const REFERRER_POLICY = "strict-origin-when-cross-origin";
