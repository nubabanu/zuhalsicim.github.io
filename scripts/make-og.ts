// Renders public/og.png (1200x630) with the site's own fonts and palette. Run `npm run og` when
// headline results or the domain change; the PNG stays committed so CI builds without a browser.
import { readFile, writeFile } from "node:fs/promises";
import { chromium } from "@playwright/test";

async function fontDataUri(path: string): Promise<string> {
  const bytes = await readFile(path);
  return `data:font/woff2;base64,${bytes.toString("base64")}`;
}

const serif400 = await fontDataUri("src/fonts/source-serif-4-latin-400-normal.woff2");
const serif600 = await fontDataUri("src/fonts/source-serif-4-latin-600-normal.woff2");
const mono400 = await fontDataUri("src/fonts/ibm-plex-mono-latin-400-normal.woff2");

const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <style>
      @font-face {
        font-family: "Source Serif 4";
        font-weight: 400;
        src: url("${serif400}") format("woff2");
      }
      @font-face {
        font-family: "Source Serif 4";
        font-weight: 600;
        src: url("${serif600}") format("woff2");
      }
      @font-face {
        font-family: "IBM Plex Mono";
        font-weight: 400;
        src: url("${mono400}") format("woff2");
      }
      * {
        box-sizing: border-box;
        margin: 0;
        padding: 0;
      }
      body {
        width: 1200px;
        height: 630px;
        background: #f7f6f2;
        color: #16181b;
        font-family: "Source Serif 4", Georgia, serif;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
      }
      .band {
        height: 14px;
        width: 100%;
        background: linear-gradient(90deg, #0c1b58 0%, #2340c4 100%);
      }
      .frame {
        flex: 1;
        padding: 58px 72px 50px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
      }
      .title-row {
        display: flex;
        align-items: baseline;
        gap: 20px;
      }
      h1 {
        font-size: 64px;
        font-weight: 600;
        letter-spacing: -0.025em;
        line-height: 1.02;
      }
      .nee {
        font-family: "IBM Plex Mono", monospace;
        font-size: 21px;
        color: #4b5058;
      }
      .role {
        margin-top: 14px;
        font-family: "IBM Plex Mono", monospace;
        font-size: 20px;
        color: #16181b;
      }
      .divider {
        height: 2px;
        background: #16181b;
        margin: 28px 0 30px;
      }
      .rows {
        display: grid;
        grid-template-columns: 205px 1fr;
        row-gap: 26px;
        column-gap: 18px;
        align-items: baseline;
      }
      .metric {
        font-family: "IBM Plex Mono", monospace;
        font-size: 22px;
        font-weight: 400;
        color: #2340c4;
      }
      .metric-ok {
        color: #1d6b3c;
      }
      .desc {
        font-size: 22px;
        line-height: 1.3;
        color: #16181b;
      }
      .mono-inline {
        font-family: "IBM Plex Mono", monospace;
        font-size: 17.5px;
      }
      .foot {
        display: flex;
        justify-content: space-between;
        align-items: baseline;
        padding-top: 22px;
        border-top: 1px solid #dcd9d0;
        font-family: "IBM Plex Mono", monospace;
        font-size: 20px;
      }
      .domain {
        color: #16181b;
      }
      .avail {
        color: #4b5058;
      }
    </style>
  </head>
  <body>
    <div class="band"></div>
    <div class="frame">
      <div>
        <div class="title-row">
          <h1>Zuhal Karadavut</h1>
          <span class="nee">née Sicim · @zuhalsicim</span>
        </div>
        <p class="role">AI / ML Engineer: LLM inference, evaluation, RAG, MCP, scientific computing</p>
        <div class="divider"></div>
        <div class="rows">
          <div class="metric metric-ok">● 4 merged PRs</div>
          <div class="desc"><span class="mono-inline">llama.cpp #33312 · SciPy #26906 · ClickHouse #275 · solver-benchmark #691</span></div>
          <div class="metric">3.2 points</div>
          <div class="desc">4-bit SQL accuracy loss on 1,034 Spider questions (<span class="mono-inline">p &lt; 0.001</span> · Zenodo DOI)</div>
          <div class="metric">1,266x faster</div>
          <div class="desc">verified cooling surrogate · physics gate blocked int8 in 749 / 1,000 cases</div>
          <div class="metric">0 of 252</div>
          <div class="desc">cross-tenant API attempts got through under PostgreSQL RLS + Keycloak</div>
        </div>
      </div>
      <div class="foot">
        <span class="domain">zuhalsicimkaradavut.com</span>
        <span class="avail">Germany / EMEA Remote · Senior AI / ML Roles</span>
      </div>
    </div>
  </body>
</html>`;

async function launchBrowser() {
  for (const channel of [undefined, "chrome", "msedge"] as const) {
    try {
      return await chromium.launch(channel ? { channel } : undefined);
    } catch {
      // Try next installed Chromium-based browser.
    }
  }
  throw new Error("No Chromium, Chrome or Edge browser found to render og.png");
}

const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
const png = await page.screenshot({ type: "png" });
await browser.close();
await writeFile("public/og.png", png);
console.log(`Wrote public/og.png (${String(png.byteLength)} bytes).`);
