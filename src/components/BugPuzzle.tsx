// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Zuhal Karadavut

import { useState } from "react";
import type { Lang } from "../data/types.ts";

interface CodeLine {
  readonly text: string;
  readonly bug?: boolean;
  readonly hint: string;
}

interface Puzzle {
  readonly id: string;
  readonly title: string;
  readonly prompt: string;
  readonly lines: readonly CodeLine[];
  readonly explanation: string;
}

const PUZZLES: readonly Puzzle[] = [
  {
    id: "rk4",
    title: "Puzzle 1: fluid.incompressible_rk4 (PhiFlow #219)",
    prompt:
      "All smoke tests pass. Click the line that quietly drops fourth-order accuracy to third order.",
    lines: [
      {
        text: "rhs1 = rhs(v)",
        hint: "Stage 1 evaluates the initial slope at v. That is standard RK4.",
      },
      {
        text: "v2 = make_incompressible(v + 0.5 * dt * rhs1)",
        hint: "Midpoint update using rhs1 is correct.",
      },
      { text: "rhs2 = rhs(v2)", hint: "Stage 2 evaluates the slope at the first midpoint." },
      {
        text: "v3 = make_incompressible(v + 0.5 * dt * rhs2)",
        hint: "Second midpoint update using rhs2 is correct.",
      },
      { text: "rhs3 = rhs(v3)", hint: "Stage 3 evaluates the slope at the second midpoint." },
      {
        text: "v4 = make_incompressible(v + dt * rhs2)",
        bug: true,
        hint: "Found it.",
      },
      {
        text: "rhs4 = rhs(v4)",
        hint: "Stage 4 calls rhs on v4; look one line above at how v4 was built.",
      },
      {
        text: "v_next = v + (dt / 6.0) * (rhs1 + 2 * rhs2 + 2 * rhs3 + rhs4)",
        hint: "The 1-2-2-1 Simpson weights are standard RK4; the error enters earlier.",
      },
    ],
    explanation:
      "Line 6 updates v4 with rhs2 instead of rhs3. Every simulation finishes cleanly, yet halving dt shows temporal convergence order 3.05 instead of 4. Switching to rhs3 restored 4.06 (merged in tum-pbs/PhiFlow#219).",
  },
  {
    id: "pcm24",
    title: "Puzzle 2: OpenAI WAV converter (mistral-common #529)",
    prompt:
      "The exported WAV stays playable and passes format checks. Click the line that zeros out 2^-20 samples.",
    lines: [
      {
        text: "with sf.SoundFile(io.BytesIO(raw_bytes)) as f:",
        hint: "Opening the WAV in memory preserves header metadata.",
      },
      {
        text: "    samples = f.read(dtype='float32')",
        hint: "IEEE float32 has 24 bits of significand precision, so 24-bit PCM fits exactly.",
      },
      {
        text: "    rate, fmt = f.samplerate, f.format",
        hint: "Reading samplerate and format is fine, though notice what metadata was not kept.",
      },
      {
        text: "buffer = io.BytesIO()",
        hint: "Allocating an output buffer does not alter sample values.",
      },
      {
        text: "sf.write(buffer, samples, rate, format=fmt)",
        bug: true,
        hint: "Found it.",
      },
      { text: "buffer.seek(0)", hint: "Rewinding the buffer cursor happens after encoding." },
    ],
    explanation:
      "Line 5 calls sf.write without forwarding subtype=f.subtype, so soundfile defaults WAV output to PCM_16. Samples around 2^-20 round to 0.0 or jump to 32x their true amplitude (fixed in mistralai/mistral-common#529).",
  },
];

export function BugPuzzle({ lang: _lang }: { lang: Lang }) {
  const [selected, setSelected] = useState<Record<string, number>>({});

  return (
    <div className="bug-puzzle" aria-label="Interactive spot the silent bug puzzles">
      {PUZZLES.map((puzzle) => {
        const picked = selected[puzzle.id];
        const chosenLine = picked === undefined ? undefined : puzzle.lines[picked];
        const solved = chosenLine?.bug === true;
        return (
          <div key={puzzle.id} className="bug-puzzle-card">
            <h3 className="bug-puzzle-title">{puzzle.title}</h3>
            <p className="bug-puzzle-prompt">{puzzle.prompt}</p>
            <ol className="bug-puzzle-code">
              {puzzle.lines.map((line, index) => {
                const isPicked = picked === index;
                const stateClass = isPicked ? (line.bug ? " is-correct" : " is-wrong") : "";
                return (
                  <li key={line.text}>
                    <button
                      type="button"
                      className={`bug-puzzle-line${stateClass}`}
                      aria-pressed={isPicked}
                      onClick={() => setSelected((prev) => ({ ...prev, [puzzle.id]: index }))}
                    >
                      <span className="bug-puzzle-num" aria-hidden="true">
                        {index + 1}
                      </span>
                      <code>{line.text}</code>
                    </button>
                  </li>
                );
              })}
            </ol>
            {chosenLine && (
              <p
                className={`bug-puzzle-feedback ${solved ? "is-correct" : "is-wrong"}`}
                role="status"
              >
                {solved
                  ? puzzle.explanation
                  : `Line ${String((picked ?? 0) + 1)}: ${chosenLine.hint}`}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
