/* Lo que comparten la página (navegador) y api/sitio.mjs (servidor): la dirección de cada propiedad y en qué operaciones sale.
   Es .mjs para que el servidor lo lea como módulo sin package.json. */
export const slug = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70).replace(/-$/, "");
/** /propiedad/INM-0001/casa-en-capiata. Manda el código: si cambia el título, los enlaces viejos siguen andando. */
export const rutaPropiedad = p => "/propiedad/" + encodeURIComponent(p.id) + (slug(p.titulo) ? "/" + slug(p.titulo) : "");
export const idDeRuta = ruta => { const m = /^\/propiedad\/([^/]+)/.exec(ruta); try { return m ? decodeURIComponent(m[1]) : ""; } catch { return ""; } };
/** Una propiedad en venta y alquiler sale una vez por cada operación, con su propio código. */
export function operaciones(p) {
  const n = x => Number(x) || 0, l = [];
  if (p.modo !== "noche") { if (n(p.precio_venta)) l.push(["venta", n(p.precio_venta), ""]); if (n(p.precio_alquiler)) l.push(["alquiler", n(p.precio_alquiler), "-A"]); }
  if (p.modo !== "gestion" && n(p.precio_noche)) l.push(["temporal", n(p.precio_noche), "-N"]);
  return l.map(([op, precio, fin], i) => ({ op, precio, fin: i ? fin : "" }));
}
