// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

// Serves dist/ the way GitHub Pages does: directory paths get index.html, a path without its
// trailing slash is redirected to it, anything else answers 404 with 404.html, and text is sent
// gzip-compressed. The e2e tests and Lighthouse run against this, so they see what production serves.
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize, sep } from "node:path";
import { createGzip } from "node:zlib";

const ROOT = "dist";
const PORT = Number(process.env.PORT ?? 4173);

const TYPES: Readonly<Record<string, string>> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".xml": "application/xml",
  ".txt": "text/plain; charset=utf-8",
  ".json": "application/json",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".pdf": "application/pdf",
};

/** Formats that are already compressed gain nothing from gzip. */
const COMPRESSED = new Set([".png", ".woff2", ".pdf"]);

async function isFile(path: string): Promise<boolean> {
  return stat(path).then(
    (stats) => stats.isFile(),
    () => false,
  );
}

/** The file a URL path names, or undefined for a malformed path or one that leaves dist/. */
function fileFor(pathname: string): string | undefined {
  let decoded: string;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return undefined;
  }
  const path = normalize(join(ROOT, decoded));
  return path === ROOT || path.startsWith(ROOT + sep) ? path : undefined;
}

createServer((request, response) => {
  const url = new URL(request.url ?? "/", "http://localhost");
  const path = fileFor(url.pathname);
  if (path === undefined) {
    response.writeHead(400).end();
    return;
  }
  void (async () => {
    let file = path;
    if (url.pathname.endsWith("/")) file = join(path, "index.html");
    else if (!(await isFile(path)) && (await isFile(join(path, "index.html")))) {
      response.writeHead(301, { location: `${url.pathname}/` }).end();
      return;
    }
    const found = await isFile(file);
    const served = found ? file : join(ROOT, "404.html");
    const type = extname(served);
    const gzip =
      !COMPRESSED.has(type) && (request.headers["accept-encoding"] ?? "").includes("gzip");
    response.writeHead(found ? 200 : 404, {
      "content-type": TYPES[type] ?? "application/octet-stream",
      ...(gzip ? { "content-encoding": "gzip", vary: "accept-encoding" } : {}),
    });
    const stream = createReadStream(served);
    if (gzip) stream.pipe(createGzip()).pipe(response);
    else stream.pipe(response);
  })();
}).listen(PORT, () => {
  console.log(`dist/ on http://localhost:${String(PORT)}`);
});
