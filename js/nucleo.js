import { INICIAL, GB, MB } from "./datos.js";
const CLAVE = "muller-home-demo";
export let S = cargar();
function cargar() { try { const d = JSON.parse(localStorage.getItem(CLAVE)); if (d?.v === INICIAL.v) return d; if (d?.favoritos) return { ...structuredClone(INICIAL), favoritos: d.favoritos }; } catch {} return structuredClone(INICIAL); }
export const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(S)); } catch {} };
export const esc = s => String(s ?? "").replace(/[&<>"']/g, m => "&#" + m.charCodeAt(0) + ";");
export const $ = (q, e = document) => e.querySelector(q);
export const $$ = (q, e = document) => [...e.querySelectorAll(q)];
export const gs = n => "Gs. " + Math.round(n).toLocaleString("es-PY");
export const precio = p => gs(p.precio) + (p.op === "alquiler" ? " / mes" : p.op === "temporal" ? " / noche" : "");
// Cotización cargada en el ERP. Sin ella no se muestran dólares
export const COT = { dolar: 0 };
export const enUsd = p => COT.dolar && p.precio >= COT.dolar ? "USD " + Math.round(p.precio / COT.dolar).toLocaleString("es-PY") : "";
/** Precio para el mapa: Gs. 1.950M */
export const corto = p => p.precio >= 1e6 ? "Gs. " + (p.precio / 1e6).toLocaleString("es-PY", { maximumFractionDigits: p.precio >= 1e8 ? 0 : 1 }) + "M" : gs(p.precio);
export const hace = f => {
  if (!f) return ""; const [a, m, d] = f.split("-"), n = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(a, m - 1, d)) / 864e5), mes = Math.floor(n / 30);
  return n <= 0 ? "Hoy" : n === 1 ? "Ayer" : n < 30 ? `Hace ${n} días` : n < 365 ? `Hace ${mes} ${mes === 1 ? "mes" : "meses"}` : "Hace más de un año";
};
export const fecha = f => { if (!f) return "A definir"; const [a, m, d] = f.split("-"); return `${d}/${m}/${a}`; };
export const peso = b => b >= GB ? (b / GB).toLocaleString("es-PY", { maximumFractionDigits: 1 }) + " GB" : b >= MB ? (b / MB).toLocaleString("es-PY", { maximumFractionDigits: 1 }) + " MB" : Math.max(1, Math.round(b / 1024)) + " KB";
// Marca lo elegido y lo que incluye cada cosa
export const tilde = (cls = "") => `<span class="tilde ${cls}" aria-hidden="true"></span>`;
const I = { tablero: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z", casa: "M4 11l8-7 8 7v9h-5v-6H9v6H4z", agenda: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4", personas: "M9 11a3.5 3.5 0 1 0 0-7a3.5 3.5 0 0 0 0 7M2.5 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 4.500a3.500 3.500 0 0 1 0 6.200M18 14.300c2.200.800 3.500 2.700 3.500 5.700", persona: "M12 11a4 4 0 1 0 0-8a4 4 0 0 0 0 8M4 21c0-4.500 3.500-7 8-7s8 2.500 8 7", libreta: "M6 3h13v18H6zM3 7h4M3 12h4M3 17h4M10 8h5M10 12h5", sobre: "M3 5h18v14H3zM3 6l9 7 9-7", corazon: "M12 20S3.500 15 3.500 9A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8.500 2C20.500 15 12 20 12 20z", etiqueta: "M3 4h8l10 10-7 7L3 11zM7.500 8.500h.010", lupa: "M11 4a7 7 0 1 0 0 14a7 7 0 0 0 0-14M16 16l5 5", salir: "M10 4H4v16h6M14 8l4 4-4 4M8 12h10", ver: "M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6a3 3 0 0 0 0-6", ocultar: "M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6a3 3 0 0 0 0-6M4 3l16 18", flecha: "M4 12h15M13 6l6 6-6 6", atras: "M20 12H5M11 6l-6 6 6 6", bajar: "M12 4v11M7 11l5 5 5-5M5 20h14", x: "M6 6l12 12M18 6L6 18", menu: "M3 7h18M3 12h18M3 17h18", play: "M8 5l11 7-11 7z", pausa: "M8 5v14M16 5v14", filtro: "M4 7h16M7 12h10M10 17h4", mas: "M12 5v14M5 12h14", subir: "M12 20V9M7 13l5-5 5 5M5 4h14", lugar: "M12 3v3M12 18v3M3 12h3M18 12h3M12 7a5 5 0 1 0 0 10a5 5 0 0 0 0-10", mapa: "M9 5L4 7v12l5-2 6 2 5-2V5l-5 2-6-2v12M15 7v12", guardar: "M6 4h12v16l-6-5-6 5z" };
export const ico = (n, t = 20) => `<svg class="ico" width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="${I[n]}"/></svg>`;
/** Reemplaza la dirección sin recargar. Con <base href="/">, location.replace("#/…") perdería lo que sigue al "?" y recargaría. */
export const irA = h => location.replace(location.pathname + location.search + h);
export function toast(m) { const t = $("#toast"); t.innerHTML = `<span>${esc(m)}</span>`; t.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), 3200); }
export function modal(html, cls = "") { const d = $("#modal"); d.className = cls; d.innerHTML = html; if (!d.open) d.showModal(); return d; }
export function bajar(blob, nombre) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nombre; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
// ZIP sin compresión, suficiente para agrupar la entrega
const T = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ n >>> 1 : n >>> 1; return n >>> 0; });
const crc = b => { let c = ~0; for (const x of b) c = T[(c ^ x) & 255] ^ c >>> 8; return ~c >>> 0; };
export async function zip(archivos) {
  const partes = [], central = []; let off = 0; const te = new TextEncoder();
  for (const [n, blob] of archivos) {
    const d = new Uint8Array(await blob.arrayBuffer()), nb = te.encode(n), k = crc(d);
    const cab = (firma, extra) => { const h = new DataView(new ArrayBuffer(firma === 0x04034b50 ? 30 : 46)); let o = 0; const u4 = x => (h.setUint32(o, x, true), o += 4), u2 = x => (h.setUint16(o, x, true), o += 2); u4(firma); if (extra) u2(20); u2(20); u2(0x800); u2(0); u2(0); u2(0x5A21); u4(k); u4(d.length); u4(d.length); u2(nb.length); u2(0); if (extra) { u2(0); u2(0); u2(0); u4(0); u4(off); } return new Uint8Array(h.buffer); };
    central.push(cab(0x02014b50, true), nb); partes.push(cab(0x04034b50, false), nb, d); off += 30 + nb.length + d.length;
  }
  const tam = central.reduce((a, x) => a + x.length, 0), f = new DataView(new ArrayBuffer(22));
  f.setUint32(0, 0x06054b50, true); f.setUint16(8, archivos.length, true); f.setUint16(10, archivos.length, true); f.setUint32(12, tam, true); f.setUint32(16, off, true);
  return new Blob([...partes, ...central, f.buffer], { type: "application/zip" });
}
