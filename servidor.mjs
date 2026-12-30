// Servidor sin dependencias. Local: node servidor.mjs [puerto]. En Coolify lo arranca el Dockerfile, con PORT y HOST.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";
import sitio from "./api/sitio.mjs";
const raiz = fileURLToPath(new URL(".", import.meta.url)), puerto = Number(process.argv[2] || process.env.PORT) || 4327, equipo = process.env.HOST || "127.0.0.1";
const tipos = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".avif": "image/avif" };
createServer(async (q, s) => {
  try {
    // Lo mismo que los "rewrites" de vercel.json. Para probar con otro ERP: ERP_URL=http://localhost:3000
    const que = q.url.startsWith("/propiedad/") ? "propiedad" : { "/sitemap.xml": "mapa", "/robots.txt": "robots" }[q.url];
    if (que) return await sitio(Object.assign(q, { query: { que } }), s);
    const ruta = decodeURIComponent(new URL(q.url, "http://x").pathname), f = normalize(join(raiz, ruta === "/" ? "index.html" : ruta));
    if (!f.startsWith(raiz.endsWith(sep) ? raiz : raiz + sep)) throw 0;
    const e = await stat(f), etag = `"${e.size}-${Math.round(e.mtimeMs)}"`;
    // Fotos, fuentes y mapa se guardan un día en el navegador; el código se revalida siempre
    const h = { etag, "cache-control": /[\\/](fotos|fuentes|lib)[\\/]/.test(f.slice(raiz.length - 1)) ? "public, max-age=86400" : "no-cache" };
    if (q.headers["if-none-match"] === etag) return s.writeHead(304, h).end();
    const d = await readFile(f); s.writeHead(200, { ...h, "content-type": tipos[extname(f)] || "application/octet-stream" }).end(d);
  } catch { s.writeHead(404, { "content-type": "text/plain; charset=utf-8" }).end("No encontrado"); }
}).listen(puerto, equipo, () => console.log(`Muller Home en http://localhost:${puerto}`));
