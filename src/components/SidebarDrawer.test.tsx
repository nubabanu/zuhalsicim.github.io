// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { SidebarDrawer } from "./SidebarDrawer.tsx";

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.open = false;
    this.dispatchEvent(new Event("close"));
  };
});

afterEach(() => {
  window.history.replaceState(null, "", "/");
});

describe("SidebarDrawer", () => {
  it("lists all main navigation links in English and marks Home active at the top", () => {
    const onClose = vi.fn<() => void>();
    render(<SidebarDrawer lang="en" onClose={onClose} />);
    const home = screen.getByRole("link", { name: "Home" });
    expect(home.getAttribute("href")).toBe("/");
    expect(home.getAttribute("aria-current")).toBe("location");
    expect(screen.getByRole("link", { name: "Projects" }).getAttribute("href")).toBe("/#projects");
    expect(screen.getByRole("link", { name: "Open source" }).getAttribute("href")).toBe(
      "/#open-source",
    );
    expect(screen.getByRole("link", { name: "CV (PDF)" }).getAttribute("href")).toBe(
      "/Zuhal_Karadavut_CV.pdf",
    );
  });

  it("renders German labels and links to /de/ anchors", () => {
    const onClose = vi.fn<() => void>();
    render(<SidebarDrawer lang="de" onClose={onClose} />);
    expect(screen.getByRole("link", { name: "Startseite" }).getAttribute("href")).toBe("/de/");
    expect(screen.getByRole("link", { name: "Projekte" }).getAttribute("href")).toBe(
      "/de/#projects",
    );
    expect(screen.getByRole("link", { name: "Lebenslauf (PDF)" }).getAttribute("href")).toBe(
      "/Zuhal_Karadavut_Lebenslauf.pdf",
    );
  });

  it("renders Turkish labels and links to /tr/ anchors and English CV PDF", () => {
    const onClose = vi.fn<() => void>();
    render(<SidebarDrawer lang="tr" onClose={onClose} />);
    expect(screen.getByRole("link", { name: "Ana sayfa" }).getAttribute("href")).toBe("/tr/");
    expect(screen.getByRole("link", { name: "Projeler" }).getAttribute("href")).toBe(
      "/tr/#projects",
    );
    expect(screen.getByRole("link", { name: "CV (PDF)" }).getAttribute("href")).toBe(
      "/Zuhal_Karadavut_CV.pdf",
    );
  });

  it("highlights Projects when opened on a project page", () => {
    window.history.replaceState(null, "", "/projects/cooling-surrogate/");
    const onClose = vi.fn<() => void>();
    render(<SidebarDrawer lang="en" onClose={onClose} />);
    expect(screen.getByRole("link", { name: "Projects" }).getAttribute("aria-current")).toBe(
      "location",
    );
    expect(screen.getByRole("link", { name: "Home" }).getAttribute("aria-current")).toBeNull();
  });

  it("highlights Projekte when opened on a German project page", () => {
    window.history.replaceState(null, "", "/de/projects/cooling-surrogate/");
    const onClose = vi.fn<() => void>();
    render(<SidebarDrawer lang="de" onClose={onClose} />);
    expect(screen.getByRole("link", { name: "Projekte" }).getAttribute("aria-current")).toBe(
      "location",
    );
    expect(
      screen.getByRole("link", { name: "Startseite" }).getAttribute("aria-current"),
    ).toBeNull();
  });

  it("closes when the close button is clicked", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn<() => void>();
    render(<SidebarDrawer lang="en" onClose={onClose} />);
    await user.click(screen.getByRole("button", { name: "Close navigation menu" }));
    expect(onClose).toHaveBeenCalledOnce();
  });
});
