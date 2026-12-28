/* Función de Vercel (ver "rewrites" en vercel.json). La página es la misma index.html; acá se le agrega lo que leen WhatsApp, Facebook y Google,
   que no esperan a que cargue el JavaScript.
     ?que=propiedad&id=…  → index.html con título, descripción, foto y precio de esa propiedad
     ?que=mapa            → sitemap.xml     ?que=robots → robots.txt
   Los datos salen del ERP. Con los datos de ejemplo no se publica nada en Google. */
import { readFile } from "node:fs/promises";
import { idDeRuta, operaciones, rutaPropiedad } from "../js/ruta.mjs";
const ERP = process.env.ERP_URL || "https://mullerhome.neura.com.py";
const OP = { venta: "En venta", alquiler: "En alquiler", temporal: "Alquiler por noche" }, POR = { venta: "", alquiler: " / mes", temporal: " / noche" };
const esc = s => String(s ?? "").replace(/[&<>"']/g, m => "&#" + m.charCodeAt(0) + ";");
const gs = n => "Gs. " + Math.round(n).toLocaleString("es-PY");
const cant = (n, uno, varios) => Number(n) ? `${Number(n)} ${Number(n) === 1 ? uno : varios}` : "";

async function propiedades() {
  const r = await fetch(ERP + "/api/publico/web", { signal: AbortSignal.timeout(6000) }), j = await r.json();
  if (!r.ok || !j.ok) throw new Error("ERP " + r.status);
  if (!j.data?.contenido?.conectado) return null; // la página muestra los ejemplos
  return j.data.propiedades.filter(p => p.fotos?.length).flatMap(p => operaciones(p).map(o => ({ ...p, ...o, id: p.codigo + o.fin })));
}
function cabeza(p, sitio) {
  const precio = gs(p.precio) + POR[p.op], url = sitio + rutaPropiedad(p), donde = [p.barrio, p.ciudad, p.departamento].filter(Boolean).join(", ");
  const datos = [cant(p.dormitorios, "dormitorio", "dormitorios"), cant(p.banos, "baño", "baños"), Number(p.m2) ? Math.round(p.m2) + " m²" : ""].filter(Boolean).join(", ");
  const texto = [`${OP[p.op]}: ${precio}`, [p.tipo, donde].filter(Boolean).join(" en "), datos, p.descripcion].filter(Boolean).join(". ").replace(/\s+/g, " "), desc = texto.length > 220 ? texto.slice(0, 217).replace(/\s\S*$/, "") + "…" : texto;
  // El JPG lo arma el ERP: WhatsApp no siempre muestra las fotos WEBP. "v" cambia cuando cambia la portada
  const foto = `${ERP}/api/publico/web/portada?codigo=${encodeURIComponent(p.codigo)}&v=${(/([\w]{8})[\w-]*\.webp$/.exec(p.fotos[0].src) || [])[1] || 1}`;
  const ld = { "@context": "https://schema.org", "@type": "RealEstateListing", name: p.titulo, description: p.descripcion || desc, url, image: p.fotos.map(f => f.src), ...(/^\d{4}-\d\d-\d\d$/.test(p.desde) ? { datePosted: p.desde } : {}),
    offers: { "@type": "Offer", price: Math.round(p.precio), priceCurrency: "PYG", businessFunction: "http://purl.org/goodrelations/v1#" + (p.op === "venta" ? "Sell" : "LeaseOut"), availability: "https://schema.org/" + (p.estado === "reservada" ? "Reserved" : "InStock") },
    contentLocation: { "@type": "Place", address: { "@type": "PostalAddress", addressLocality: p.ciudad || undefined, addressRegion: p.departamento || undefined, addressCountry: "PY" } } };
  const og = { "og:type": "website", "og:site_name": "Muller Home", "og:locale": "es_PY", "og:title": `${p.titulo}. ${precio}`, "og:description": desc, "og:url": url, "og:image": foto, "og:image:type": "image/jpeg", "og:image:width": 1200, "og:image:height": 630, "og:image:alt": p.titulo };
  return { titulo: `${p.titulo} · Muller Home`, html: `<link rel="canonical" href="${esc(url)}">
<meta name="description" content="${esc(desc)}">
${Object.entries(og).map(([k, v]) => `<meta property="${k}" content="${esc(v)}">`).join("\n")}
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>`,
    cuerpo: `<noscript><h1>${esc(p.titulo)}</h1><p>${esc(precio)}</p><p>${esc(texto)}</p><img src="${esc(foto)}" alt="${esc(p.titulo)}"></noscript>` };
}
export default async function sitio(req, res) {
  const u = new URL(req.url, "http://x"), que = u.searchParams.get("que") || req.query?.que, dominio = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const sitio = dominio ? "https://" + dominio : `${req.headers["x-forwarded-proto"] || "http"}://${req.headers.host}`;
  const enviar = (estado, tipo, texto, cache = "public, max-age=0, s-maxage=60, stale-while-revalidate=600") => { res.statusCode = estado; res.setHeader("content-type", tipo + "; charset=utf-8"); res.setHeader("cache-control", cache); res.end(texto); };
  if (que === "robots") return enviar(200, "text/plain", `User-agent: *\nAllow: /\n\nSitemap: ${sitio}/sitemap.xml\n`);
  let lista, fallo = false; try { lista = await propiedades(); } catch (e) { fallo = true; console.error("ERP no disponible:", e.message); }
  if (que === "mapa") {
    if (fallo) return enviar(503, "text/plain", "Probá de nuevo en unos minutos", "no-store");
    return enviar(200, "application/xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n<url><loc>${esc(sitio)}/</loc></url>\n${(lista || []).map(p => `<url><loc>${esc(sitio + rutaPropiedad(p))}</loc></url>`).join("\n")}\n</urlset>\n`);
  }
  const id = u.searchParams.get("id") || req.query?.id || idDeRuta(u.pathname), p = lista?.find(x => x.id === id);
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  // Sin la propiedad se manda la página igual (avisa que ya no está publicada). 404 y 503 hacen que Google la saque o vuelva más tarde
  if (!p) return enviar(fallo ? 503 : lista ? 404 : 200, "text/html", html.replace("</title>", () => `</title>\n<meta name="robots" content="noindex">`), fallo ? "no-store" : undefined);
  const c = cabeza(p, sitio);
  enviar(200, "text/html", html.replace("<title>Muller Home</title>", () => `<title>${esc(c.titulo)}</title>\n${c.html}`).replace('<div id="app"></div>', () => `<div id="app"></div>\n${c.cuerpo}`));
}
