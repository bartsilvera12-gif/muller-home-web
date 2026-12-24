import { INICIAL, GB, MB } from "./datos.js";
const CLAVE = "muller-home-demo";
export let S = cargar();
function cargar() { try { const d = JSON.parse(localStorage.getItem(CLAVE)); if (d?.v === INICIAL.v) return d; if (d?.v === 3) return { ...structuredClone(INICIAL), favoritos: d.favoritos, solicitudes: d.solicitudes }; } catch {} return structuredClone(INICIAL); }
export const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(S)); } catch {} };
export const esc = s => String(s ?? "").replace(/[&<>"']/g, m => "&#" + m.charCodeAt(0) + ";");
export const $ = (q, e = document) => e.querySelector(q);
export const $$ = (q, e = document) => [...e.querySelectorAll(q)];
export const gs = n => "Gs. " + Math.round(n).toLocaleString("es-PY");
export const precio = p => gs(p.precio) + (p.op === "alquiler" ? " / mes" : p.op === "temporal" ? " / noche" : "");
export const fecha = f => { if (!f) return "A definir"; const [a, m, d] = f.split("-"); return `${d}/${m}/${a}`; };
export const peso = b => b >= GB ? (b / GB).toLocaleString("es-PY", { maximumFractionDigits: 1 }) + " GB" : b >= MB ? (b / MB).toLocaleString("es-PY", { maximumFractionDigits: 1 }) + " MB" : Math.max(1, Math.round(b / 1024)) + " KB";
export const usado = () => S.trabajos.reduce((a, t) => a + t.bytes, 0);
export const nivel = pct => pct >= 100 ? 100 : pct >= 90 ? 90 : pct >= 80 ? 80 : 0;
export const AVISOS = {
  80: ["Almacenamiento al 80 %", "Conviene revisar qué entregas se pueden archivar."],
  90: ["Almacenamiento al 90 %", "Queda poco espacio. Liberá material antes de la próxima carga."],
  100: ["Almacenamiento completo", "Las cargas nuevas están bloqueadas. No se borró ningún archivo."],
};
export const medidor = (b, total = S.total) => { const pct = b / total * 100; return `<div class="medidor n${nivel(pct)}" role="img" aria-label="${Math.round(pct)} % usado"><i style="width:${Math.min(100, pct)}%"></i><b style="left:80%"></b><b style="left:90%"></b></div>`; };
export const aviso = n => n ? `<div class="aviso n${n}" role="status">${ojo()}<div><strong>${AVISOS[n][0]}</strong><p>${AVISOS[n][1]}</p></div></div>` : "";
// Componentes de marca del manual (pág. 4)
export const ojo = (cls = "") => `<span class="ojo ${cls}" aria-hidden="true"></span>`;
const I = { flecha: "M4 12h15M13 6l6 6-6 6", atras: "M20 12H5M11 6l-6 6 6 6", bajar: "M12 4v11M7 11l5 5 5-5M5 20h14", x: "M6 6l12 12M18 6L6 18", menu: "M3 7h18M3 12h18M3 17h18", play: "M8 5l11 7-11 7z", pausa: "M8 5v14M16 5v14", filtro: "M4 7h16M7 12h10M10 17h4", mas: "M12 5v14M5 12h14", subir: "M12 20V9M7 13l5-5 5 5M5 4h14", guardar: "M6 4h12v16l-6-5-6 5z" };
export const ico = (n, t = 20) => `<svg class="ico" width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="${I[n]}"/></svg>`;
export function toast(m) { const t = $("#toast"); t.innerHTML = ojo() + `<span>${esc(m)}</span>`; t.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), 3200); }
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
