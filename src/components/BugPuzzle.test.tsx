// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Zuhal Karadavut

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { BugPuzzle } from "./BugPuzzle.tsx";

afterEach(cleanup);

describe("BugPuzzle", () => {
  it("gives a hint on a valid line and reveals the failure mode on the buggy line", () => {
    render(<BugPuzzle lang="en" />);

    fireEvent.click(screen.getByRole("button", { name: /rhs1 = rhs\(v\)/ }));
    expect(screen.getByText(/standard RK4/i)).toBeTruthy();

    fireEvent.click(
      screen.getByRole("button", { name: /v4 = make_incompressible\(v \+ dt \* rhs2\)/ }),
    );
    expect(screen.getByText(/order 3\.05 instead of 4/i)).toBeTruthy();
  });
});
