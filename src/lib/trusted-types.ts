/**
 * The Content-Security-Policy enforces Trusted Types, so a worker's script URL must come from a
 * named policy; src/security.ts allows exactly this one. It is created for the first URL asked for
 * and throws on any other. TypeScript's DOM typings do not cover Trusted Types yet, hence the small
 * interface here.
 */
export const POLICY_NAME = "automaton";

interface TrustedTypesFactory {
  createPolicy(
    name: string,
    rules: { createScriptURL(input: string): string },
  ): { createScriptURL(input: string): unknown };
}

let policy: ReturnType<TrustedTypesFactory["createPolicy"]> | undefined;

/** `url` as the Worker constructor accepts it: a TrustedScriptURL where the browser enforces them. */
export function trustedWorkerUrl(url: string): string {
  const factory = (window as { trustedTypes?: TrustedTypesFactory }).trustedTypes;
  // Without Trusted Types the CSP directive does not apply either, and a string is accepted.
  if (!factory) return url;
  policy ??= factory.createPolicy(POLICY_NAME, {
    createScriptURL(input) {
      if (input !== url) throw new TypeError(`Not the automaton worker: ${input}`);
      return input;
    },
  });
  // The constructor takes a TrustedScriptURL, which its typing knows only as a string.
  return policy.createScriptURL(url) as string;
}
