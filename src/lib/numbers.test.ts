// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { describe, expect, it } from "vitest";
import { countUpFrame, isCountable, localizeNumbers, numbersIn } from "./numbers.ts";

describe("numbersIn", () => {
  it("reads English and German grouping and decimals", () => {
    expect(numbersIn("614 against 1,034, 3.2 points", "en")).toEqual([614, 1034, 3.2]);
    expect(numbersIn("614 gegenüber 1.034, 3,2 Punkte", "de")).toEqual([614, 1034, 3.2]);
    expect(numbersIn("8.43e-16", "en")).toEqual([8.43e-16]);
  });
});

describe("countUpFrame", () => {
  it("ends on exactly the proven text", () => {
    expect(countUpFrame("1,266 times", "en")(1)).toBe("1,266 times");
    expect(countUpFrame("1.266-mal", "de")(1)).toBe("1.266-mal");
  });

  it("keeps every frame as long as the final text, so nothing moves", () => {
    for (const [text, lang] of [
      ["1,034", "en"],
      ["0.055 %", "en"],
      ["59 lost and 26 gained", "en"],
      ["3,2 Punkte", "de"],
    ] as const) {
      const frame = countUpFrame(text, lang);
      for (const progress of [0, 0.1, 0.5, 0.99]) {
        expect(frame(progress)).toHaveLength(text.length);
      }
    }
  });

  it("starts from zero in the same format", () => {
    expect(countUpFrame("3.2 points", "en")(0)).toBe("0.0 points");
    expect(countUpFrame("0,055 %", "de")(0)).toBe("0,000 %");
  });
});

describe("isCountable", () => {
  it("leaves p-values, scientific notation and dates alone", () => {
    expect(isCountable("p < 0.001")).toBe(false);
    expect(isCountable("8.43e-16")).toBe(false);
    expect(isCountable("29 November 2026")).toBe(false);
    expect(isCountable("53 %")).toBe(true);
  });
});

describe("localizeNumbers", () => {
  it("swaps the separators for German", () => {
    expect(localizeNumbers("+9.3", "de")).toBe("+9,3");
    expect(localizeNumbers("6,248", "de")).toBe("6.248");
    expect(localizeNumbers("30.5 %", "en")).toBe("30.5 %");
  });
});
