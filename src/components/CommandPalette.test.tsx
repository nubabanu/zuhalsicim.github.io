// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { CommandPalette } from "./CommandPalette.tsx";

beforeAll(() => {
  // jsdom has <dialog> but does not implement its modal methods.
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.open = false;
    this.dispatchEvent(new Event("close"));
  };
});

afterEach(() => {
  delete document.documentElement.dataset.theme;
});

function open(onStatus = vi.fn<(status: string) => void>(), onClose = vi.fn<() => void>()) {
  render(<CommandPalette lang="en" onClose={onClose} onStatus={onStatus} />);
  return { input: screen.getByRole("combobox"), onStatus, onClose };
}

describe("CommandPalette", () => {
  it("filters by every word typed", async () => {
    const user = userEvent.setup();
    const { input } = open();
    await user.type(input, "cool");
    expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual([
      "Projectscooling-surrogate",
    ]);
  });

  it("moves the selection with the arrow keys and runs it with Enter", async () => {
    const user = userEvent.setup();
    const { input, onClose } = open();
    await user.type(input, "theme");
    expect(input.getAttribute("aria-activedescendant")).toMatch(/theme-system$/);
    await user.keyboard("{ArrowDown}{ArrowDown}");
    expect(input.getAttribute("aria-activedescendant")).toMatch(/theme-dark$/);
    await user.keyboard("{Enter}");
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("copies the e-mail address and says so", async () => {
    const user = userEvent.setup();
    const writeText = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue();
    const { input, onStatus } = open();
    await user.type(input, "copy{Enter}");
    expect(writeText).toHaveBeenCalledWith("sicimzuhal@gmail.com");
    await vi.waitFor(() => {
      expect(onStatus).toHaveBeenCalledWith("E-mail address copied");
    });
  });

  it("says when nothing matches", async () => {
    const user = userEvent.setup();
    const { input } = open();
    await user.type(input, "nonsense words");
    expect(screen.queryAllByRole("option")).toHaveLength(0);
    expect(screen.getByText("Nothing matches.")).toBeTruthy();
  });
});
