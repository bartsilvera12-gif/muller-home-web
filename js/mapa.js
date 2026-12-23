/* Mapa real de OpenStreetMap dibujado con la paleta de Muller Home.
   Datos: OpenStreetMap, servidos por OpenFreeMap (sin clave). Motor: MapLibre, en /lib.
   Si no hay conexión o el equipo no soporta WebGL, queda el mapa esquemático. */
import { esc, precio, $, $$ } from "./nucleo.js";
import { PROPIEDADES, UBICACION } from "./datos.js";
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

const pin = (p, pos = "") => `<a class="pin" href="#/propiedad/${p.id}" data-pin="${p.id}" ${pos} aria-label="${esc(p.titulo)}, ${precio(p)}"><span>${precio(p)}</span><i><img src="marca/casa.svg" alt=""></i></a>`;
const esquema = ps => `<svg viewBox="0 0 800 800" preserveAspectRatio="none" aria-hidden="true"><rect width="800" height="800" fill="#EFEFF4"/><path d="M0 0H330Q250 160 300 300T180 560T240 800H0Z" fill="#C5C5D7"/><path d="M640 90q90-30 140 40t-10 140-120 0-10-180Z" fill="#C5C5D7"/><g fill="none" stroke="#FEFEFE"><path stroke-width="16" d="M300 330L800 420M420 0Q400 400 560 800M250 620Q500 520 800 600"/><path stroke-width="7" d="M320 120L800 260M340 220L640 800M620 0L700 800M260 720L800 700M520 0L480 800"/></g></svg>${ps.map(p => pin(p, `style="left:${p.x}%;top:${p.y}%;transform:translate(-50%,-100%)"`)).join("")}<small>Mapa esquemático</small>`;
/** Hueco del mapa. El mapa real se monta después con montarMapa(). */
export const mapa = ps => `<div class="mapa" role="region" aria-label="Mapa de ubicaciones" data-ids="${ps.map(p => p.id).join()}"><p class="mapa-c"><img src="marca/ojos.svg" alt="" width="64">Cargando mapa</p></div>`;

let gl, m, nodo, marcas = [], actual = [], vigia, fallo = false;
const propiedades = h => h.dataset.ids.split(",").map(i => PROPIEDADES.find(p => p.id === i)).filter(Boolean);
const rendirse = h => { fallo = true; if (h?.isConnected) h.innerHTML = esquema(propiedades(h)); };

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
  marcas.forEach(x => x.remove()); marcas = []; const grupos = [];
  for (const p of actual) { const q = m.project(UBICACION[p.id]), g = grupos.find(g => Math.hypot(g.q.x - q.x, g.q.y - q.y) < 52); g ? g.ps.push(p) : grupos.push({ q, ps: [p] }); }
  for (const { ps } of grupos) {
    const c = document.createElement("div"); let el;
    if (ps.length === 1) { c.innerHTML = pin(ps[0]); el = c.firstElementChild; }
    else { el = document.createElement("button"); el.type = "button"; el.className = "grupo"; el.dataset.pin = ps.map(p => p.id).join(" "); el.textContent = ps.length; el.setAttribute("aria-label", `${ps.length} propiedades en esta zona. Acercar`); el.addEventListener("click", () => encuadrar(ps, true)); }
    const cx = ps.reduce((a, p) => a + UBICACION[p.id][0], 0) / ps.length, cy = ps.reduce((a, p) => a + UBICACION[p.id][1], 0) / ps.length;
    marcas.push(new gl.Marker({ element: el, anchor: ps.length === 1 ? "bottom" : "center" }).setLngLat([cx, cy]).addTo(m));
  }
}
function encuadrar(ps, animado) {
  if (!ps.length) return; const b = new gl.LngLatBounds(); ps.forEach(p => b.extend(UBICACION[p.id]));
  const quieto = !animado || matchMedia("(prefers-reduced-motion: reduce)").matches;
  m.fitBounds(b, { padding: { top: 90, bottom: 50, left: 55, right: 55 }, maxZoom: ps.length === 1 ? 14.6 : 15.5, duration: quieto ? 0 : 800 });
}
async function montar(h) {
  try {
    if (!gl) { if (!$("#css-mapa")) { const l = Object.assign(document.createElement("link"), { id: "css-mapa", rel: "stylesheet", href: "lib/maplibre/maplibre-gl.css" }); document.head.prepend(l); } gl = await import("../lib/maplibre/maplibre-gl.mjs"); }
    if (!m) { m = crear(gl); m = await m; m.on("moveend", marcar); } else if (m.then) await m;
  } catch (e) { console.warn("Mapa no disponible:", e.message); m = undefined; return rendirse($(".mapa[data-ids]")); }
  if (!h.isConnected) return;
  actual = propiedades(h).filter(p => UBICACION[p.id]); h.replaceChildren(nodo);
  if (actual.length === 1) h.insertAdjacentHTML("beforeend", "<small>Ubicación aproximada, por barrio</small>");
  m.resize(); encuadrar(actual); marcar();
}
/** Llamar después de dibujar una página: monta el mapa cuando está por verse. */
export function montarMapa() {
  vigia?.disconnect(); const h = $(".mapa[data-ids]"); if (!h) return; if (fallo) return rendirse(h);
  if (nodo?.isConnected === false && m && !m.then) return montar(h);
  vigia = new IntersectionObserver(l => { if (l.some(x => x.isIntersecting)) { vigia.disconnect(); montar(h); } }, { rootMargin: "500px" }); vigia.observe(h);
}
export const resaltar = id => { $$(".pin.on, .grupo.on").forEach(x => x.classList.remove("on")); if (id) $(`[data-pin~="${id}"]`)?.classList.add("on"); };
