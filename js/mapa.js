/* Mapa real de OpenStreetMap dibujado con la paleta de Muller Home.
   Datos: OpenStreetMap, servidos por OpenFreeMap (sin clave). Motor: MapLibre, en /lib.
   Si no hay conexión o el equipo no soporta WebGL, queda el mapa esquemático. */
import { esc, precio, corto, $, $$, toast } from "./nucleo.js";
import { PROPIEDADES, UBICACION } from "./datos.js"; import { rutaPropiedad } from "./ruta.mjs";
const V = "#3C3D7B", Y = "#FFCC29", W = "#FEFEFE", G = "#4B4B4D";
const mezcla = (c, p) => "#" + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * p + 254 * (1 - p)).toString(16).padStart(2, "0")).join("");
const FUENTE = "https://tiles.openfreemap.org/planet", LETRAS = "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf";

const ancho = (...p) => ["interpolate", ["exponential", 1.5], ["zoom"], ...p];
const clase = (...c) => ["match", ["get", "class"], c, true, false];
const NOMBRE = ["coalesce", ["get", "name:es"], ["get", "name"]];
const via = (id, c, color, w, extra = {}) => ({ id, type: "line", source: "osm", "source-layer": "transportation", filter: clase(...c), layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": color, "line-width": w }, ...extra });
const lugar = (id, c, size, color, extra = {}) => ({ id, type: "symbol", source: "osm", "source-layer": "place", filter: clase(...c), layout: { "text-field": NOMBRE, "text-font": ["Noto Sans Bold"], "text-size": size, "text-transform": "uppercase", "text-letter-spacing": .04, "text-max-width": 8 }, paint: { "text-color": color, "text-halo-color": W, "text-halo-width": 1.6 }, ...extra });
const ESTILO = {
  version: 8, glyphs: LETRAS, sources: { osm: { type: "vector", url: FUENTE } },
  layers: [
    { id: "fondo", type: "background", paint: { "background-color": mezcla(V, .07) } },
    { id: "verde", type: "fill", source: "osm", "source-layer": "landcover", filter: clase("wood", "grass"), paint: { "fill-color": mezcla(V, .13) } },
    { id: "parque", type: "fill", source: "osm", "source-layer": "park", paint: { "fill-color": mezcla(V, .15) } },
    { id: "agua", type: "fill", source: "osm", "source-layer": "water", paint: { "fill-color": mezcla(V, .34) } },
    { id: "arroyo", type: "line", source: "osm", "source-layer": "waterway", paint: { "line-color": mezcla(V, .34), "line-width": 1.2 } },
    { id: "edificios", type: "fill", source: "osm", "source-layer": "building", minzoom: 14, paint: { "fill-color": mezcla(V, .17) } },
    via("borde-calle", ["minor", "service", "tertiary", "secondary"], mezcla(V, .2), ancho(12, .6, 14, 3.4, 17, 15), { minzoom: 12 }),
    via("borde-ruta", ["primary", "trunk", "motorway"], mezcla(V, .32), ancho(8, 1.8, 12, 4.6, 17, 24)),
    via("calle", ["minor", "service"], W, ancho(12, .4, 14, 2.2, 17, 12.5), { minzoom: 12 }),
    via("avenida", ["tertiary", "secondary"], W, ancho(9, .7, 12, 2.4, 17, 17)),
    via("ruta-2", ["primary"], mezcla(Y, .5), ancho(8, .9, 12, 3, 17, 20)),
    via("ruta-1", ["trunk", "motorway"], Y, ancho(6, .8, 12, 3.4, 17, 22)),
    via("tren", ["rail"], mezcla(V, .4), 1.2, { minzoom: 12 }),
    { id: "limite", type: "line", source: "osm", "source-layer": "boundary", filter: ["<=", ["get", "admin_level"], 4], paint: { "line-color": mezcla(V, .6), "line-width": 1.2, "line-dasharray": [3, 2] } },
    { id: "nombre-calle", type: "symbol", source: "osm", "source-layer": "transportation_name", minzoom: 13, layout: { "symbol-placement": "line", "text-field": NOMBRE, "text-font": ["Noto Sans Regular"], "text-size": 12 }, paint: { "text-color": G, "text-halo-color": W, "text-halo-width": 1.4 } },
    { id: "nombre-agua", type: "symbol", source: "osm", "source-layer": "water_name", layout: { "text-field": NOMBRE, "text-font": ["Noto Sans Italic"], "text-size": 13, "text-max-width": 7 }, paint: { "text-color": V, "text-halo-color": mezcla(V, .34), "text-halo-width": 1 } },
    lugar("barrio", ["suburb", "neighbourhood", "quarter"], 11, mezcla(V, .75), { minzoom: 12.5 }),
    lugar("pueblo", ["village"], 11.5, mezcla(V, .85), { minzoom: 11 }),
    lugar("localidad", ["town"], 12.5, V, { minzoom: 9 }),
    lugar("ciudad", ["city"], 15, V),
  ],
};
const TEXTOS = { "NavigationControl.ZoomIn": "Acercar", "NavigationControl.ZoomOut": "Alejar", "Map.Title": "Mapa", "AttributionControl.ToggleAttribution": "Ver créditos del mapa", "CooperativeGesturesHandler.WindowsHelpText": "Usá Ctrl + rueda para acercar el mapa", "CooperativeGesturesHandler.MacHelpText": "Usá ⌘ + rueda para acercar el mapa", "CooperativeGesturesHandler.MobileHelpText": "Usá dos dedos para mover el mapa" };

const pin = (p, pos = "") => `<a class="pin" href="${rutaPropiedad(p)}" data-pin="${p.id}" ${pos} aria-label="${esc(p.titulo)}, ${precio(p)}"><span>${precio(p)}</span><i><img src="marca/casa.svg" alt=""></i></a>`;
const pastilla = p => `<button type="button" class="pinp" data-pin="${p.id}" aria-label="${esc(p.titulo)}, ${precio(p)}. Ver resumen">${corto(p)}</button>`;
const esquema = ps => `<svg viewBox="0 0 800 800" preserveAspectRatio="none" aria-hidden="true"><rect width="800" height="800" fill="#EFEFF4"/><path d="M0 0H330Q250 160 300 300T180 560T240 800H0Z" fill="#C5C5D7"/><path d="M640 90q90-30 140 40t-10 140-120 0-10-180Z" fill="#C5C5D7"/><g fill="none" stroke="#FEFEFE"><path stroke-width="16" d="M300 330L800 420M420 0Q400 400 560 800M250 620Q500 520 800 600"/><path stroke-width="7" d="M320 120L800 260M340 220L640 800M620 0L700 800M260 720L800 700M520 0L480 800"/></g></svg>${ps.map(p => pin(p, `style="left:${p.x}%;top:${p.y}%;transform:translate(-50%,-100%)"`)).join("")}<small>Mapa esquemático</small>`;
/** Hueco del mapa. El mapa real se monta después con montarMapa(). */
export const mapa = ps => `<div class="mapa" role="region" aria-label="Mapa de ubicaciones" data-ids="${ps.map(p => p.id).join()}"><p class="mapa-c"><img src="marca/ojos.svg" alt="" width="64">Cargando mapa</p></div>`;

// En la vista de mapa el catálogo muestra al costado lo que entra en pantalla y el resumen de lo que se toca
let alMover = () => {}, alElegir = () => {}, amplio = false;
export const conectarZona = (mover, elegir) => { alMover = mover; alElegir = elegir; };
let alTocar = null, gl, m, nodo, marcas = [], actual = [], vigia, fallo = false;
const propiedades = h => h.dataset.ids.split(",").map(i => PROPIEDADES.find(p => p.id === i)).filter(Boolean);
const rendirse = h => { fallo = true; if (h?.isConnected) { const ps = propiedades(h); h.innerHTML = esquema(ps); if (h.closest(".v-mapa")) alMover(ps, 0); } };

function crear(lib) {
  nodo = document.createElement("div"); nodo.className = "mapa-gl";
  return new Promise((ok, no) => {
    const mapaNuevo = new lib.Map({ container: nodo, style: ESTILO, center: [-57.55, -25.3], zoom: 11, minZoom: 6, maxZoom: 18, attributionControl: false, dragRotate: false, pitchWithRotate: false, touchPitch: false, cooperativeGestures: true, locale: TEXTOS });
    mapaNuevo.touchZoomRotate.disableRotation();
    mapaNuevo.addControl(new lib.NavigationControl({ showCompass: false }), "top-right"); mapaNuevo.addControl(new lib.AttributionControl({ compact: false }), "bottom-right");
    const t = setTimeout(() => { mapaNuevo.remove(); no(new Error("sin respuesta")); }, 15000);
    mapaNuevo.once("load", () => { clearTimeout(t); ok(mapaNuevo); });
  });
}
// Junta los puntos que quedarían encimados y muestra cuántas propiedades hay
function marcar() {
  if (alTocar) return;
  marcas.forEach(x => x.remove()); marcas = []; const grupos = [];
  for (const p of actual) { const q = m.project(UBICACION[p.id]), g = grupos.find(g => amplio ? Math.abs(g.q.x - q.x) < 92 && Math.abs(g.q.y - q.y) < 46 : Math.hypot(g.q.x - q.x, g.q.y - q.y) < 52); g ? g.ps.push(p) : grupos.push({ q, ps: [p] }); }
  for (const { ps } of grupos) {
    const c = document.createElement("div"); let el;
    if (ps.length === 1) { c.innerHTML = amplio ? pastilla(ps[0]) : pin(ps[0]); el = c.firstElementChild; if (amplio) el.addEventListener("click", () => alElegir(ps)); }
    else { el = document.createElement("button"); el.type = "button"; el.className = "grupo"; el.dataset.pin = ps.map(p => p.id).join(" "); el.textContent = ps.length; el.setAttribute("aria-label", `${ps.length} propiedades en esta zona. Acercar`); el.addEventListener("click", () => juntas(ps) ? alElegir(ps) : encuadrar(ps, true)); }
    const cx = ps.reduce((a, p) => a + UBICACION[p.id][0], 0) / ps.length, cy = ps.reduce((a, p) => a + UBICACION[p.id][1], 0) / ps.length;
    marcas.push(new gl.Marker({ element: el, anchor: ps.length === 1 ? "bottom" : "center" }).setLngLat([cx, cy]).addTo(m));
  }
  if (amplio) { const v = m.getBounds(); alMover(actual.filter(p => v.contains(UBICACION[p.id])), sinPunto); }
}
let sinPunto = 0;
// En el mismo punto, o ya sin más acercamiento: no se van a separar
const juntas = ps => m.getZoom() >= 17 || ps.every(p => UBICACION[p.id].join() === UBICACION[ps[0].id].join());
/** La posición se usa solo para mover el mapa: no se guarda ni se envía. */
export function cerca(b) {
  if (!m || m.then || !navigator.geolocation) return toast("No pudimos usar tu ubicación"); b.disabled = true;
  navigator.geolocation.getCurrentPosition(p => { b.disabled = false; m.flyTo({ center: [p.coords.longitude, p.coords.latitude], zoom: 13.5, animate: !matchMedia("(prefers-reduced-motion: reduce)").matches }); },
    e => { b.disabled = false; toast(e.code === 1 ? "Permití el acceso a tu ubicación en el navegador" : "No pudimos encontrar tu ubicación"); }, { timeout: 10000, maximumAge: 60000 });
}
function encuadrar(ps, animado) {
  if (!ps.length) return; const b = new gl.LngLatBounds(); ps.forEach(p => b.extend(UBICACION[p.id]));
  const quieto = !animado || matchMedia("(prefers-reduced-motion: reduce)").matches;
  m.fitBounds(b, { padding: { top: 90, bottom: 50, left: 55, right: 55 }, maxZoom: ps.length === 1 ? 14.6 : 15.5, duration: quieto ? 0 : 800 });
}
async function motor() {
    if (!gl) { if (!$("#css-mapa")) { const l = Object.assign(document.createElement("link"), { id: "css-mapa", rel: "stylesheet", href: "lib/maplibre/maplibre-gl.css" }); document.head.prepend(l); } gl = await import("../lib/maplibre/maplibre-gl.mjs"); }
    if (!m) { m = crear(gl); m = await m; m.on("moveend", marcar); m.on("click", e => alTocar?.(e.lngLat)); } else if (m.then) await m;
}
async function montar(h) {
  try { await motor(); } catch (e) { console.warn("Mapa no disponible:", e.message); m = undefined; return rendirse($(".mapa[data-ids]")); }
  if (!h.isConnected) return; alTocar = null;
  const todas = propiedades(h); actual = todas.filter(p => UBICACION[p.id]); sinPunto = todas.length - actual.length; amplio = !!h.closest(".v-mapa"); h.replaceChildren(nodo);
  m.cooperativeGestures[amplio && matchMedia("(pointer: fine)").matches ? "disable" : "enable"]();
  if (actual.length === 1) h.insertAdjacentHTML("beforeend", "<small>Ubicación aproximada</small>");
  m.resize(); encuadrar(actual); marcar();
}
/** Mapa para marcar dónde queda una propiedad. `punto`: [lng, lat] o null. `alMarcar` recibe el punto elegido.
    Devuelve una función para poner o quitar el punto, o null si el equipo no puede mostrar el mapa. */
export async function mapaPunto(h, punto, alMarcar) {
  try { await motor(); } catch (e) { console.warn("Mapa no disponible:", e.message); m = undefined; return null; }
  if (!h.isConnected) return null;
  const poner = (p, mover) => {
    marcas.forEach(x => x.remove()); marcas = []; if (!p) return; const el = document.createElement("div"); el.className = "pin solo"; el.innerHTML = `<i><img src="marca/casa.svg" alt=""></i>`;
    marcas.push(new gl.Marker({ element: el, anchor: "bottom" }).setLngLat(p).addTo(m)); if (mover) m.jumpTo({ center: p, zoom: Math.max(m.getZoom(), 14.5) });
  };
  // Antes de mover el mapa: mientras está puesto, marcar() no borra el punto
  alTocar = q => { const p = [+q.lng.toFixed(6), +q.lat.toFixed(6)]; poner(p); alMarcar(p); };
  actual = []; sinPunto = 0; amplio = false; h.replaceChildren(nodo); m.cooperativeGestures.enable(); m.resize();
  if (punto) poner(punto, true); else { poner(null); m.jumpTo({ center: [-57.55, -25.3], zoom: 10.5 }); }
  return poner;
}
/** Llamar después de dibujar una página: monta el mapa cuando está por verse. */
export function montarMapa() {
  vigia?.disconnect(); const h = $(".mapa[data-ids]"); if (!h) return; if (fallo) return rendirse(h);
  if (nodo?.isConnected === false && m && !m.then) return montar(h);
  vigia = new IntersectionObserver(l => { if (l.some(x => x.isIntersecting)) { vigia.disconnect(); montar(h); } }, { rootMargin: "500px" }); vigia.observe(h);
}
export const resaltar = id => { $$(".pin.on, .pinp.on, .grupo.on").forEach(x => x.classList.remove("on")); if (id) $(`[data-pin~="${id}"]`)?.classList.add("on"); };
