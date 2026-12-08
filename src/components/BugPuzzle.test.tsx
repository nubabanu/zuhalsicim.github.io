// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { BugPuzzle } from "./BugPuzzle.tsx";

afterEach(cleanup);

describe("BugPuzzle", () => {
  it("gives a hint on a valid line and reveals the failure mode on the buggy line", () => {
    render(<BugPuzzle />);

    fireEvent.click(screen.getByRole("button", { name: /rhs1 = rhs\(v\)/ }));
    expect(screen.getByText(/standard RK4/i)).toBeTruthy();

    fireEvent.click(
      screen.getByRole("button", { name: /v4 = make_incompressible\(v \+ dt \* rhs2\)/ }),
    );
    expect(screen.getByText(/order 3\.05 instead of 4/i)).toBeTruthy();
  });

  it("renders German prompts and feedback when lang is de", () => {
    render(<BugPuzzle lang="de" />);

    fireEvent.click(screen.getByRole("button", { name: /rhs1 = rhs\(v\)/ }));
    expect(screen.getByText(/Zeile 1:/)).toBeTruthy();

    fireEvent.click(
      screen.getByRole("button", { name: /v4 = make_incompressible\(v \+ dt \* rhs2\)/ }),
    );
    expect(screen.getByText(/3,05 statt 4/)).toBeTruthy();
  });

  it("renders Turkish prompts and feedback when lang is tr", () => {
    render(<BugPuzzle lang="tr" />);

    fireEvent.click(screen.getByRole("button", { name: /rhs1 = rhs\(v\)/ }));
    expect(screen.getByText(/Satır 1:/)).toBeTruthy();

    fireEvent.click(
      screen.getByRole("button", { name: /v4 = make_incompressible\(v \+ dt \* rhs2\)/ }),
    );
    expect(screen.getByText(/4 yerine 3,05/)).toBeTruthy();
  });
});
