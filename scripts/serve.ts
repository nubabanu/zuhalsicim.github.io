// Serves dist/ the way GitHub Pages does: directory paths get index.html, a path without its
// trailing slash is redirected to it, and anything else answers 404 with 404.html. The e2e tests,
// the link check and Lighthouse all run against this, so they see what production serves.
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";

const ROOT = "dist";
const PORT = Number(process.env.PORT ?? 4173);

const TYPES: Readonly<Record<string, string>> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".pdf": "application/pdf",
  ".xml": "application/xml",
  ".txt": "text/plain; charset=utf-8",
  ".json": "application/json",
};

async function isFile(path: string): Promise<boolean> {
  return stat(path).then(
    (info) => info.isFile(),
    () => false,
  );
}

createServer((request, response) => {
  const url = new URL(request.url ?? "/", "http://localhost");
  const path = normalize(join(ROOT, decodeURIComponent(url.pathname)));
  if (!path.startsWith(normalize(ROOT))) {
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
    response.writeHead(found ? 200 : 404, {
      "content-type": TYPES[extname(served)] ?? "application/octet-stream",
    });
    createReadStream(served).pipe(response);
  })();
}).listen(PORT, () => {
  console.log(`dist/ on http://localhost:${String(PORT)}`);
});
