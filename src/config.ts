export const SITE_URL = "https://zuhalsicim.github.io";

interface ResultsApi {
  readonly origin: string;
  /** Off until the API is deployed; the prerendered numbers are shown either way. */
  readonly enabled: boolean;
  /** After this the check stops waiting and the committed numbers stay. */
  readonly timeoutMs: number;
}

export const RESULTS_API: ResultsApi = {
  origin: "https://zuhalsicim-results-api.hf.space",
  enabled: false,
  timeoutMs: 3000,
};

/** Count-up length for a figure entering the viewport. Long enough to see, short enough not to wait for. */
export const COUNT_UP_MS = 900;
