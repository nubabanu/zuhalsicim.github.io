import type { Page } from "@playwright/test";
import { expect, test } from "./api.ts";

/** The band must stop within WCAG's five seconds; this leaves room for loading and hydration. */
const GROWN_WITHIN = 8000;
/** Screenshot pixels this close to the band's edge can show the page behind it. */
const EDGE = 4;

interface Share {
  /** Pixels clearly brighter than the darkest pixel of their column: lit cells. */
  readonly lit: number;
  /** Pixels redder than they are blue: cells a flip changed, drawn in orange. */
  readonly orange: number;
}

/**
 * The band as on screen. A screenshot of the window, cut to the band: WebKit leaves a canvas that a
 * worker draws out of a screenshot of the element alone, though it shows it on screen.
 */
async function shot(page: Page): Promise<Buffer> {
  const clip = await page.locator(".automaton-stage").boundingBox();
  if (!clip) throw new Error("The band has no box");
  return page.screenshot({ clip });
}

/**
 * Screenshots the band and measures the part from `from` to `to` of its width. The PNG is decoded
 * in the page from a Blob, which needs no request, so the page's CSP does not get in the way.
 */
async function measure(page: Page, from: number, to: number): Promise<Share> {
  const png = await shot(page);
  return page.evaluate(
    async ({ base64, from, to, edge }) => {
      const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
      const bitmap = await createImageBitmap(new Blob([bytes], { type: "image/png" }));
      const canvas = document.createElement("canvas");
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("No 2D context");
      context.drawImage(bitmap, 0, 0);
      const { data, width, height } = context.getImageData(0, 0, bitmap.width, bitmap.height);
      const at = (x: number, y: number) => (y * width + x) * 4;
      const luminance = (i: number) =>
        0.2126 * (data[i] ?? 0) + 0.7152 * (data[i + 1] ?? 0) + 0.0722 * (data[i + 2] ?? 0);
      let lit = 0;
      let orange = 0;
      let total = 0;
      const right = Math.min(width - edge, Math.floor(to * width));
      for (let x = Math.max(edge, Math.floor(from * width)); x < right; x++) {
        let darkest = 255;
        for (let y = edge; y < height - edge; y++) {
          darkest = Math.min(darkest, luminance(at(x, y)));
        }
        for (let y = edge; y < height - edge; y++) {
          const i = at(x, y);
          total++;
          if (luminance(i) > darkest + 25) lit++;
          if ((data[i] ?? 0) > (data[i + 2] ?? 0) + 30) orange++;
        }
      }
      return { lit: lit / total, orange: orange / total };
    },
    { base64: png.toString("base64"), from, to, edge: EDGE },
  );
}

/** Whether this browser can hand a canvas to a worker; without it the band shows its still. */
async function canAnimate(page: Page): Promise<boolean> {
  return page.evaluate(() => "transferControlToOffscreen" in HTMLCanvasElement.prototype);
}

test("the band ends grown in every browser, animated or as the still", async ({ page }) => {
  await page.goto("/");
  const band = page.locator(".automaton");
  const end = (await canAnimate(page)) ? "done" : "still";
  await expect(band).toHaveAttribute("data-band", end, { timeout: GROWN_WITHIN });
  const grown = await measure(page, 0.5, 1);
  expect(grown.lit).toBeGreaterThan(0.15);
  expect(grown.orange).toBe(0);
  // Grown means it no longer moves: two screenshots a moment apart are the same.
  const first = await shot(page);
  await page.waitForTimeout(400);
  expect((await shot(page)).equals(first)).toBe(true);
});

test("the band grows from one cell, left to right", async ({ page }) => {
  await page.goto("/");
  test.skip(!(await canAnimate(page)), "this browser cannot hand a canvas to a worker");
  const band = page.locator(".automaton");
  await expect(band).toHaveAttribute("data-band", "running");
  const early = await measure(page, 0.85, 1);
  expect(early.lit).toBeLessThan(0.01);
  await expect(band).toHaveAttribute("data-band", "done", { timeout: GROWN_WITHIN });
  expect((await measure(page, 0.85, 1)).lit).toBeGreaterThan(0.15);
});

test("with reduced motion the band is a still frame, drawn without a worker", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".automaton-poster")).toBeVisible();
  await expect(page.locator(".automaton canvas")).toHaveCount(0);
  expect((await measure(page, 0.5, 1)).lit).toBeGreaterThan(0.15);
  const first = await shot(page);
  await page.waitForTimeout(600);
  expect((await shot(page)).equals(first)).toBe(true);
  await expect(page.locator(".automaton")).toHaveAttribute("data-band", "idle");
});

test("the band pauses off screen and finishes when it is back", async ({ page }) => {
  await page.goto("/");
  test.skip(!(await canAnimate(page)), "this browser cannot hand a canvas to a worker");
  const band = page.locator(".automaton");
  await expect(band).toHaveAttribute("data-band", "running");
  await page.locator("#education").scrollIntoViewIfNeeded();
  await expect(band).toHaveAttribute("data-band", "paused");
  await page.locator("#name").scrollIntoViewIfNeeded();
  await expect(band).toHaveAttribute("data-band", "done", { timeout: GROWN_WITHIN });
});

test("a later page in the same tab shows the grown band at once", async ({ page }) => {
  await page.goto("/");
  test.skip(!(await canAnimate(page)), "this browser cannot hand a canvas to a worker");
  await expect(page.locator(".automaton")).toHaveAttribute("data-band", "done", {
    timeout: GROWN_WITHIN,
  });
  await page.addInitScript(() => {
    const seen: string[] = [];
    Object.assign(window, { bandStates: seen });
    new MutationObserver(() => {
      const state = document.querySelector(".automaton")?.getAttribute("data-band");
      if (state && seen.at(-1) !== state) seen.push(state);
    }).observe(document, { attributes: true, subtree: true, attributeFilter: ["data-band"] });
  });
  await page.goto("/de/");
  await expect(page.locator("html")).toHaveAttribute("data-automaton", "grown");
  await expect(page.locator(".automaton")).toHaveAttribute("data-band", "done");
  const states = await page.evaluate(
    () => (window as unknown as { bandStates: string[] }).bandStates,
  );
  expect(states).not.toContain("running");
});

test("clicking the grown band flips a cell and shows what changes", async ({ page }) => {
  await page.goto("/");
  test.skip(!(await canAnimate(page)), "this browser cannot hand a canvas to a worker");
  const band = page.locator(".automaton");
  await expect(band).toHaveAttribute("data-band", "done", { timeout: GROWN_WITHIN });
  const box = await page.locator(".automaton-stage").boundingBox();
  if (!box) throw new Error("The band has no box");
  // A dispatched click: a real one is also the page's first interaction and starts the wave hero,
  // whose start-up blocks the main thread of CI's software-rendered Firefox and WebKit for
  // seconds, longer than the flip is shown, so no screenshot would come in time.
  await page.locator(".automaton-canvas").dispatchEvent("click", {
    clientX: box.x + box.width * 0.4,
    clientY: box.y + box.height * 0.4,
  });
  await page.waitForTimeout(500);
  expect((await measure(page, 0.4, 1)).orange).toBeGreaterThan(0.05);
  // The change fades out again.
  await expect.poll(async () => (await measure(page, 0.4, 1)).orange, { timeout: 6000 }).toBe(0);
});

test("the explanation states the rule as its table", async ({ page }) => {
  await page.goto("/");
  const table = page.locator(".rule-table");
  await expect(table.locator("tr").first().locator("code")).toHaveText([
    "111",
    "110",
    "101",
    "100",
    "011",
    "010",
    "001",
    "000",
  ]);
  await expect(table.locator("tr").last().locator("code")).toHaveText([
    "0",
    "0",
    "0",
    "1",
    "1",
    "1",
    "1",
    "0",
  ]);
  await page.getByRole("link", { name: /^Rule 30/ }).click();
  await expect(
    page.getByRole("heading", { name: "Rule 30: the band at the top" }),
  ).toBeInViewport();
});
