import { RESULTS_API } from "./config.ts";

/**
 * The page's Content-Security-Policy, delivered in a <meta> tag because GitHub Pages cannot send
 * headers. Everything the site loads comes from its own origin; the one exception is the results
 * API. The only inline script is src/theme-boot.js, allowed by its hash. A meta policy cannot carry
 * frame-ancestors, report-to or sandbox; see the README.
 */
export function contentSecurityPolicy(inlineScriptHash: string): string {
  return [
    "default-src 'self'",
    `script-src 'self' '${inlineScriptHash}'`,
    "style-src 'self'",
    "img-src 'self'",
    "font-src 'self'",
    `connect-src 'self' ${RESULTS_API.origin}`,
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
    "frame-src 'none'",
    "worker-src 'none'",
    "manifest-src 'none'",
    "require-trusted-types-for 'script'",
    "trusted-types 'none'",
  ].join("; ");
}

/** Outbound links tell the target only that the visitor came from this site, not from which page. */
export const REFERRER_POLICY = "strict-origin-when-cross-origin";
