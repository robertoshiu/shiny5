// Serve ./out like GitHub Pages: optional basePath, dir → dir/index.html, dir without trailing slash → 301.
import { createServer, type Server } from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
import { extname, isAbsolute, join, normalize, relative, resolve, sep } from "node:path";

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".txt": "text/plain; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg",
  ".webp": "image/webp", ".ico": "image/x-icon", ".woff2": "font/woff2", ".glb": "model/gltf-binary",
  ".obj": "text/plain", ".mp3": "audio/mpeg", ".mp4": "video/mp4", ".wasm": "application/wasm",
};

export function serveOut(opts: { root?: string; basePath?: string; port?: number } = {}): Promise<Server> {
  const root = resolve(opts.root ?? "out");
  const basePath = opts.basePath ?? "";
  const server = createServer((req, res) => {
    const url = new URL(req.url ?? "/", "http://localhost");
    let path = decodeURIComponent(url.pathname);
    if (basePath) {
      if (path !== basePath && !path.startsWith(`${basePath}/`)) return void res.writeHead(404).end();
      path = path.slice(basePath.length) || "/";
    }
    let file = normalize(join(root, path));
    const rel = relative(root, file);
    if (rel === ".." || rel.startsWith(`..${sep}`) || isAbsolute(rel)) return void res.writeHead(403).end();
    if (existsSync(file) && statSync(file).isDirectory()) {
      if (!url.pathname.endsWith("/")) return void res.writeHead(301, { Location: `${url.pathname}/` }).end();
      file = join(file, "index.html");
    }
    if (!existsSync(file)) return void res.writeHead(404).end();
    res.writeHead(200, { "Content-Type": MIME[extname(file)] ?? "application/octet-stream" });
    createReadStream(file).pipe(res);
  });
  return new Promise((ok) => server.listen(opts.port ?? 4173, () => ok(server)));
}
