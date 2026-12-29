import { animar } from "./entrada.js"; import { conectarZona, mapa, montarMapa } from "./mapa.js";
import { S, guardar, esc, $, $$, COT, enUsd, hace, gs, precio, fecha, ojo, ico, toast, modal } from "./nucleo.js";
import { PROPIEDADES, AGENTES, CARACTERISTICAS, OPS, SERVICIOS, PRODUCCIONES, NOTICIAS, UBICACION } from "./datos.js";
import { fotoPortada, foto, NOMBRES } from "./escenas.js";
import { ERP, enviarErp } from "./erp.js"; import { rutaPropiedad } from "./ruta.mjs";

export const publicadas = () => PROPIEDADES.filter(p => S.estadoProp[p.id] !== "oculta");
/* La web pública es un portal inmobiliario. Lo comercial de Muller Home (servicios, planes, precios, trabajos y
   contratación) se dibuja solo dentro del portal, con la sesión iniciada: ver js/portal.js. */
const NAV = [["propiedades?op=venta", "Comprar"], ["propiedades?op=alquiler", "Alquilar"], ["propiedades", "Inmuebles"], ["inmobiliarias", "Inmobiliarias"], ["noticias", "Noticias"]];
export const SESION = "muller-home-portal";
export const conSesion = () => { try { return !!localStorage.getItem(SESION); } catch { return false; } };
const actual = (h, ruta) => { const op = { venta: "?op=venta", alquiler: "?op=alquiler" }[F.op] || ""; return h === (ruta === "propiedades" ? "propiedades" + op : { propiedad: "propiedades", noticia: "noticias", inmobiliaria: "inmobiliarias" }[ruta] ?? ruta); };
const marcarNav = () => $$("#nav a").forEach(a => actual(a.hash.slice(2), "propiedades") ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
// Las del listado, primero las que más publican. No entran los dueños, los agentes de una inmobiliaria ni las que Muller Home no marcó como asociadas
const socios = () => Object.entries(AGENTES).filter(([, a]) => !a.particular && !a.inmo && !a.suelta).sort((x, y) => publicadasDe(y[0]) - publicadasDe(x[0]));
const equipo = k => Object.entries(AGENTES).filter(([, a]) => a.inmo === k);
const esSuya = (p, k) => p.agente === k || !!k && AGENTES[p.agente]?.inmo === k;
// Una propiedad en venta y alquiler sale dos veces en el catálogo, pero es una publicación
const publicadasDe = k => new Set(publicadas().filter(p => esSuya(p, k)).map(p => p.id.replace(/-[AN]$/, ""))).size;
const cuantos = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
const perfilDe = k => AGENTES[k].inmo ? `inmobiliaria/${AGENTES[k].inmo}?agente=${k}` : `inmobiliaria/${k}`;
// Con el ERP conectado, una sección sin contenido no se muestra
const hay = h => !ERP.conectado || !({ producciones: !PRODUCCIONES.length, inmobiliarias: !socios().length, noticias: !NOTICIAS.length }[h]);
export const franja = `<div class="franja" aria-hidden="true"><i></i><i></i><i></i><i></i></div>`;
export const obturador = (id, cls = "", alt = "") => `<div class="obt ${cls}"><div class="obt-foto">${foto(id, alt, "", false)}</div><img class="obt-cola" src="marca/cola.svg" alt=""></div>`;

const PIE = [
  ["Propiedades", [["propiedades?op=venta", "Comprar"], ["propiedades?op=alquiler", "Alquilar"], ["propiedades?op=temporal", "Por noche"], ["propiedades?vista=mapa", "Ver en el mapa"], ["propiedades?favs=1", "Guardadas"]]],
  ["Muller Home", [["", "Inicio"], ["inmobiliarias", "Inmobiliarias"], ["noticias", "Noticias"], ["publicar", "Publicar una propiedad"], ["acceso", "Ingresar"]]],
];
export const marco = (ruta, html) => `
<header class="cab"><a class="placa" href="#/" aria-label="Muller Home, inicio"><img src="marca/imagotipo-horizontal.svg" alt="Muller Home" width="184" height="54"></a>
<nav id="nav" aria-label="Principal">${NAV.filter(x => hay(x[0])).map(([h, t]) => `<a href="#/${h}" ${actual(h, ruta) ? 'aria-current="page"' : ""}>${t}</a>`).join("")}</nav>
<div class="cab-acc">${conSesion() ? `<a class="btn am" href="#/portal">Mi cuenta</a>` : `<a class="btn am" href="#/acceso">Ingresar</a>`}<button class="hamb" data-a="menu" aria-expanded="false" aria-controls="nav" aria-label="Abrir menú">${ico("menu", 26)}</button></div></header>
<main id="contenido" tabindex="-1">${html}</main>
<footer class="pie"><div class="ancho pie-g"><div class="pie-m"><a class="pie-l" href="#/" aria-label="Muller Home, inicio"><img src="marca/imagotipo-vertical.svg" alt="" width="260" height="170"></a><p>Propiedades en venta y alquiler en Paraguay.</p></div>
${PIE.map(([t, l]) => `<nav aria-label="${t}"><h3>${t}</h3>${l.filter(y => hay(y[0])).map(([h, x]) => `<a href="#/${h}">${x}</a>`).join("")}</nav>`).join("")}</div>
<div class="pie-f"><div class="ancho"><span>© 2027 Muller Home</span><a href="https://neura.com.py" target="_blank" rel="noopener">Desarrollado por Neura</a></div></div></footer>`;

const FORM = { h: `<i class="fm h">16:9</i>`, v: `<i class="fm v">9:16</i>`, ia: `<i class="fm ia">AI</i>`, crudo: `<svg viewBox="0 0 40 40" width="38" height="38" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 10h20v26H5zM14 10l3-6 19 9-10 21M10 17h10M10 23h10M10 29h10"/></svg>`, foto: `<svg viewBox="0 0 44 34" width="44" height="34"><path fill="currentColor" d="M4 7h9l4-6h11l4 6h8a3 3 0 0 1 3 3v20a3 3 0 0 1-3 3H4a3 3 0 0 1-3-3V10a3 3 0 0 1 3-3Z"/><circle cx="22" cy="19" r="9.5" fill="none" stroke="var(--blanco)" stroke-width="2.6"/></svg>` };
const NFORM = { h: "video horizontal", v: "video vertical", ia: "animación con AI", crudo: "material en crudo", foto: "fotografía" };
export const formatos = p => `<div class="fms" role="img" aria-label="Incluye ${p.formatos.map(f => NFORM[f]).join(", ")}">${p.formatos.map(f => FORM[f]).join("<b>+</b>")}</div>`;
// Los planes y precios no están en esta página: los trae el ERP recién cuando el agente o la inmobiliaria inició sesión
let PLANES = []; export const ponerPlanes = l => { PLANES = l; };
export const paquetes = () => PLANES.filter(p => !p.adicional && p.clase !== "publicacion"), publicaciones = () => PLANES.filter(p => p.clase === "publicacion"); const extra = () => PLANES.find(p => p.adicional);
const datos = p => [[p.dorm, "dorm."], [p.banos, p.banos > 1 ? "baños" : "baño"], p.m2 ? [p.m2, "m²"] : [p.terreno, "m² de terreno"]].filter(x => x[0]).map(([n, t]) => `<span><b>${n}</b> ${t}</span>`).join("");
const fav = p => `<button class="fav" data-a="fav" data-id="${p.id}" aria-pressed="${S.favoritos.includes(p.id)}" aria-label="Guardar ${esc(p.titulo)}">${ico("guardar")}</button>`;
const lugar = (p, ...mas) => [p.barrio, p.ciudad, ...mas].filter(Boolean).join(", ");
const estado = p => `<span class="estado ${p.estado}">${p.estado === "reservada" ? "Reservada" : "Disponible"}</span>`;
const equivale = p => enUsd(p) ? `<span class="usd">≈ ${enUsd(p)}</span>` : "";
const mini = p => `<a class="mini" href="${rutaPropiedad(p)}">${foto(p.fotos[0], "", "", true, "110px")}<span><strong>${precio(p)}</strong>${equivale(p)}<b>${esc(p.titulo)}</b><small>${[p.tipo, lugar(p)].join(" en ")}${p.estado === "reservada" ? ". Reservada" : ""}</small></span></a>`;
conectarZona((ps, sin) => { const z = $("#zona"); if (z) z.innerHTML = zona(ps, sin); }, ps => { $(".mapa-r")?.remove(); $(".v-mapa .mapa")?.insertAdjacentHTML("beforeend", `<div class="mapa-r" role="group" aria-label="Propiedades en este punto"><button class="fav" data-a="cerrarzona" aria-label="Cerrar">${ico("x")}</button>${ps.map(mini).join("")}</div>`); });
const zona = (ps, sin = 0) => `<p class="zona-n" aria-live="polite"><strong>${ps.length}</strong> ${ps.length === 1 ? "propiedad" : "propiedades"} en esta zona<small>Se actualiza al mover el mapa${sin ? `. ${sin} sin ubicación no ${sin === 1 ? "aparece" : "aparecen"}` : ""}</small></p>${ps.length ? ps.map(mini).join("") : "<p>Alejá o mové el mapa para ver propiedades.</p>"}`;
export const tarjeta = (p, cls = "") => `<article class="prop ${cls}"><a href="${rutaPropiedad(p)}"><div class="prop-img">${foto(p.fotos[0], p.titulo)}${p.video ? `<span class="con-video">${ico("play", 14)} Video</span>` : ""}${estado(p)}</div>
<div class="prop-t"><span class="op">${ojo("ch")}${OPS[p.op]} · ${p.tipo}${p.desde ? `<time datetime="${p.desde}">${hace(p.desde)}</time>` : ""}</span><strong class="precio">${precio(p).replace(/ \/ (\S+)$/, " <small>/ $1</small>")}${equivale(p)}</strong><h3>${esc(p.titulo)}</h3><p>${lugar(p)}</p><p class="dat">${datos(p)}</p></div></a>${fav(p)}</article>`;

const VERBOS = { "": "Todas", venta: "Comprar", alquiler: "Alquilar", temporal: "Por noche" };
const buscador = (f = {}) => `<form class="busca" data-f="buscar" role="search"><fieldset class="ops"><legend class="vh">Operación</legend>${Object.keys(OPS).map(k => `<label><input type="radio" name="op" value="${k}" ${(f.op || "venta") === k ? "checked" : ""}><span>${ojo()}${VERBOS[k]}</span></label>`).join("")}</fieldset>
<div class="busca-c"><label>Tipo<select name="tipo"><option value="">Todos</option>${[...new Set(PROPIEDADES.map(p => p.tipo))].map(t => `<option ${f.tipo === t ? "selected" : ""}>${t}</option>`).join("")}</select></label>
<label>Ciudad<select name="ciudad"><option value="">Todas</option>${[...new Set(PROPIEDADES.map(p => p.ciudad))].filter(Boolean).map(t => `<option ${f.ciudad === t ? "selected" : ""}>${t}</option>`).join("")}</select></label>
<label>Barrio, título o código<input name="q" value="${esc(f.q || "")}" placeholder="Ej.: Villa Morra"></label><button class="btn am">Buscar</button></div></form>`;

export function inicio() {
  const pub = publicadas(), dest = [...S.destacadas.map(i => pub.find(p => p.id === i)).filter(Boolean), ...pub].filter((p, i, a) => a.indexOf(p) === i).slice(0, 4), [a, ...resto] = dest;
  const nuevas = [...pub].sort((x, y) => (y.desde || "").localeCompare(x.desde || "")).filter(p => !dest.includes(p)).slice(0, 3);
  return `<section class="hero"><div class="hero-f">${fotoPortada("casa-patio")}</div><div class="hero-t"><h1><span>${esc(S.titular[0])}</span><span>${esc(S.titular[1])}</span></h1><p>Propiedades en venta y alquiler en Paraguay.</p><div class="fila"><a class="btn vi" href="#/propiedades?op=venta">Comprar</a><a class="btn li" href="#/propiedades?op=alquiler">Alquilar ${ico("flecha")}</a></div></div><div class="hero-sel" role="group" aria-label="Cambiar la escena">${["casa-patio", "casa-noche", "quinta", "terraza-noche"].map((id, i) => `<button data-a="escena" data-id="${id}" aria-pressed="${!i}" aria-label="${NOMBRES[id]}">${ojo()}</button>`).join("")}</div></section>
<div class="banda"><div class="ancho"><h2>¿Buscás una propiedad?</h2>${buscador()}</div></div>
${a ? `<section class="ancho sec"><div class="tit"><h2>Propiedades destacadas</h2><a class="enl" href="#/propiedades">Ver las ${pub.length} ${ico("flecha")}</a></div><div class="dest">${tarjeta(a, "grande")}<div class="dest-l">${resto.map(p => tarjeta(p, "lista")).join("")}</div></div></section>` : ""}
${pub.length ? `<section class="explora"><div class="ancho sec" id="explora">${explorar()}</div></section>` : ""}
${nuevas.length ? `<section class="ancho sec"><div class="tit"><h2>Recién publicadas</h2></div><div class="grilla tres">${nuevas.map(p => tarjeta(p)).join("")}</div></section>` : ""}
${NOTICIAS.length ? `<section class="ancho sec"><div class="tit"><h2>Noticias</h2><a class="enl" href="#/noticias">Ver todas ${ico("flecha")}</a></div><div class="grilla tres">${NOTICIAS.slice(0, 3).map(noticiaT).join("")}</div></section>` : ""}
${socios().length ? `<section class="ancho sec"><div class="tit"><h2>Inmobiliarias asociadas</h2><a class="enl" href="#/inmobiliarias">Ver todas ${ico("flecha")}</a></div><div class="grilla tres">${socios().slice(0, 6).map(([k, a]) => `<a class="inmo" href="#/inmobiliaria/${k}"><small>${a.tipo}</small><strong>${a.nombre}</strong><span>${cartera(k)}</span></a>`).join("")}</div></section>` : ""}`;
}
// Explorar por ciudad y tipo: solo lo que tiene propiedades, con su cantidad
let E = { op: "venta", ciudad: "" };
const cuenta = (l, k) => Object.entries(l.reduce((a, p) => p[k] ? { ...a, [p[k]]: (a[p[k]] || 0) + 1 } : a, {})).sort((a, b) => b[1] - a[1]);
function explorar() {
  const pub = publicadas(), ops = Object.keys(OPS).filter(o => pub.some(p => p.op === o)); if (!ops.includes(E.op)) E.op = ops[0];
  const l = pub.filter(p => p.op === E.op), ciudades = cuenta(l, "ciudad").slice(0, 10); if (!ciudades.some(c => c[0] === E.ciudad)) E.ciudad = ciudades[0]?.[0] || "";
  const en = l.filter(p => !E.ciudad || p.ciudad === E.ciudad), ir = x => "#/propiedades?" + esc(new URLSearchParams({ op: E.op, ...(E.ciudad && { ciudad: E.ciudad }), ...x }));
  return `<div class="tit"><h2>Explorá por ciudad y tipo</h2><div class="seg" role="group" aria-label="Operación">${ops.map(o => `<button data-a="explora" data-k="op" data-id="${o}" aria-pressed="${o === E.op}">${VERBOS[o]}</button>`).join("")}</div></div>
<div class="exp-g"><div class="exp-c" role="group" aria-label="Ciudad">${ciudades.map(([c, n]) => `<button data-a="explora" data-k="ciudad" data-id="${c}" aria-pressed="${c === E.ciudad}">${c}<b>${n}</b></button>`).join("")}</div>
<div class="exp-t">${cuenta(en, "tipo").map(([t, n]) => `<a href="${ir({ tipo: t })}">${t}<b>${n}</b></a>`).join("")}<a class="todo" href="${ir({})}">Ver todo${E.ciudad ? " en " + E.ciudad : ""} ${ico("flecha")}</a></div></div>`;
}
export const explora = (k, v) => { E[k] = v; $("#explora").innerHTML = explorar(); $(`#explora [data-k=${k}][aria-pressed=true]`)?.focus(); };
const cartera = k => [equipo(k).length && cuantos(equipo(k).length, "agente", "agentes"), cuantos(publicadasDe(k), "publicación", "publicaciones")].filter(Boolean).join(" · ");
const noticiaT = n => `<a class="produ" href="#/noticia/${n.id}"><div class="produ-i">${foto(n.fotos[0] || "edificio", "")}</div><h3>${n.titulo}</h3><p>${fecha(n.fecha)}${n.resumen ? ". " + n.resumen : ""}</p></a>`;
const produccionT = p => `<a class="produ" href="#/portal/producciones/${p.id}"><div class="produ-i">${foto(p.fotos[0], p.nombre)}</div><h3>${p.nombre}</h3><p>${[p.servicio, p.lugar].filter(Boolean).join(" · ")}</p></a>`;

/* ---------- Catálogo ---------- */
let F = {}; const vacio = { op: "", tipo: "", ciudad: "", q: "", dep: "", min: "", max: "", dorm: 0, banos: 0, m2min: "", m2max: "", car: [], video: false, orden: "rec", vista: "lista", agente: "", favs: false };
export const filtrar = (f, lista = publicadas()) => {
  const n = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""), sup = p => p.m2 || p.terreno;
  const out = lista.filter(p => (!f.op || p.op === f.op) && (!f.tipo || p.tipo === f.tipo) && (!f.ciudad || p.ciudad === f.ciudad) && (!f.dep || p.dep === f.dep) && (!f.agente || esSuya(p, f.agente)) && (!f.q || n([p.titulo, p.barrio, p.ciudad, p.id].join(" ")).includes(n(f.q.trim()))) && (!f.min || p.precio >= +f.min) && (!f.max || p.precio <= +f.max) && p.dorm >= f.dorm && p.banos >= f.banos && (!f.m2min || sup(p) >= +f.m2min) && (!f.m2max || sup(p) <= +f.m2max) && f.car.every(c => p.car.includes(c)) && (!f.video || p.video) && (!f.favs || S.favoritos.includes(p.id)));
  const o = { menor: (a, b) => a.precio - b.precio, mayor: (a, b) => b.precio - a.precio, sup: (a, b) => sup(b) - sup(a) }[f.orden];
  return o ? out.sort(o) : out;
};
const resultados = () => { const r = filtrar(F); return `<div class="barra"><p aria-live="polite"><strong>${r.length}</strong> ${r.length === 1 ? "propiedad" : "propiedades"}${AGENTES[F.agente] ? ` de ${AGENTES[F.agente].nombre}` : ""}${r.length && puestos() ? ` <button class="enl" data-a="limpiar">Limpiar filtros</button>` : ""}</p><div class="fila"><label class="en-linea">Ordenar <select data-fil="orden">${[["rec", "Más recientes"], ["menor", "Menor precio"], ["mayor", "Mayor precio"], ["sup", "Mayor superficie"]].map(([k, t]) => `<option value="${k}" ${F.orden === k ? "selected" : ""}>${t}</option>`).join("")}</select></label><div class="seg" role="group" aria-label="Vista">${[["lista", "Lista"], ["mapa", "Mapa"]].map(([k, t]) => `<button data-a="vista" data-id="${k}" aria-pressed="${F.vista === k}">${t}</button>`).join("")}</div></div></div>
${r.length ? `<div class="res v-${F.vista}">${F.vista !== "mapa" ? `<div class="grilla">${r.map(p => tarjeta(p)).join("")}</div>` : ""}${F.vista !== "lista" ? `<div class="zona" id="zona">${zona(r)}</div><div class="mapa-m">${mapa(r)}<button class="btn bl cerca" data-a="cerca">${ico("lugar")} Cerca de mí</button></div>` : `<button class="btn am flota" data-a="vista" data-id="mapa" data-subir="1">${ico("mapa")} Ver en mapa</button>`}</div>` : `<div class="nada"><img src="marca/ojos.svg" alt="" width="120">${ERP.fallo ? "<h2>No pudimos cargar las propiedades</h2><p>Recargá la página en unos minutos.</p>" : !PROPIEDADES.length ? "<h2>Todavía no hay propiedades publicadas</h2><p>Volvé pronto o consultanos por una en particular.</p>" : `<h2>No hay propiedades con esos filtros</h2><p>Probá ampliar el precio o quitar alguna característica.</p><button class="btn vi" data-a="limpiar">Limpiar filtros</button>`}</div>`}`; };
export function propiedades(q) {
  F = { ...vacio, ...Object.fromEntries(q), dorm: +q.get("dorm") || 0, banos: +q.get("banos") || 0, min: digitos(q.get("min")), max: digitos(q.get("max")), car: q.getAll("car"), video: q.has("video"), favs: q.has("favs") }; if (F.vista !== "mapa") F.vista = "lista";
  const num = (n, t) => `<fieldset><legend>${t}</legend><div class="chips">${[0, 1, 2, 3, 4].map(i => `<label><input type="radio" name="${n}" value="${i}" ${F[n] == i ? "checked" : ""}><span>${i ? i + "+" : "Todos"}</span></label>`).join("")}</div></fieldset>`;
  const sel = (n, t, vacio, ops) => `<select name="${n}" aria-label="${t}"><option value="">${t}: ${vacio}</option>${ops.map(([k, x]) => `<option value="${k}" ${F[n] === k ? "selected" : ""}>${x}</option>`).join("")}</select>`;
  const unicos = k => [...new Set(PROPIEDADES.map(p => p[k]))].filter(Boolean).map(x => [x, x]);
  return `<div class="cat-t"><div class="cat-f" aria-hidden="true">${foto("terraza-noche", "", "", false, "48vw")}</div><div class="ancho"><h1>${F.favs ? "Tus propiedades <b>guardadas</b>" : "Encontrá tu <b>próxima propiedad</b>"}</h1></div></div>
<div class="fb-w"><form class="ancho fb" data-f="filtros" role="search" aria-label="Filtrar propiedades"><input name="q" value="${esc(F.q)}" placeholder="Barrio, título o código" aria-label="Barrio, título o código">
<button type="button" class="btn vi mas-b" data-a="mas" aria-controls="mas" aria-expanded="false">${ico("filtro")} <span>Filtros</span></button><div class="filtros" id="mas" hidden>
${sel("op", "Operación", "todas", Object.entries(VERBOS).filter(x => x[0]))}${sel("tipo", "Tipo", "todos", unicos("tipo"))}${sel("ciudad", "Ciudad", "todas", unicos("ciudad"))}
<details class="des" name="fb"><summary data-des="precio">Precio</summary><div class="des-p"><fieldset><legend>Precio en guaraníes</legend><div class="dos"><input name="min" data-precio value="${miles(F.min)}" autocomplete="off" inputmode="numeric" placeholder="Mínimo" aria-label="Precio mínimo"><input name="max" data-precio value="${miles(F.max)}" autocomplete="off" inputmode="numeric" placeholder="Máximo" aria-label="Precio máximo"></div></fieldset><button class="btn vi">Listo</button></div></details>
<details class="des" name="fb"><summary data-des="mas">Más filtros</summary><div class="des-p ancha">${num("dorm", "Dormitorios")}${num("banos", "Baños")}
<label>Departamento<select name="dep"><option value="">Todos</option>${[...new Set(PROPIEDADES.map(p => p.dep))].filter(Boolean).map(d => `<option ${F.dep === d ? "selected" : ""}>${d}</option>`).join("")}</select></label>
<fieldset><legend>Superficie en m²</legend><div class="dos"><input name="m2min" value="${esc(F.m2min)}" type="number" min="0" placeholder="Desde" aria-label="Superficie mínima"><input name="m2max" value="${esc(F.m2max)}" type="number" min="0" placeholder="Hasta" aria-label="Superficie máxima"></div></fieldset>
<fieldset class="cars"><legend>Características</legend><div>${CARACTERISTICAS.map(c => `<label class="chk"><input type="checkbox" name="car" value="${c}" ${F.car.includes(c) ? "checked" : ""}><span>${ojo()}</span>${c}</label>`).join("")}<label class="chk"><input type="checkbox" name="video" ${F.video ? "checked" : ""}><span>${ojo()}</span>Con video</label><label class="chk"><input type="checkbox" name="favs" ${F.favs ? "checked" : ""}><span>${ojo()}</span>Solo guardadas</label></div></fieldset><button class="btn vi">Listo</button></div></details>
<button class="btn vi ver-r">Ver resultados</button></div></form></div><div class="ancho cat" id="res">${resultados()}</div>`;
}
// Los filtros viven en la dirección: se conservan al recargar, compartir o volver desde una ficha
const direccion = () => { const q = new URLSearchParams(); for (const [k, v] of Object.entries(F)) { if (Array.isArray(v)) v.forEach(x => q.append(k, x)); else if (v && v !== "0" && v !== vacio[k]) q.set(k, v === true ? 1 : v); } const t = q.toString(); history.replaceState(null, "", "#/propiedades" + (t ? "?" + t : "")); };
const puestos = () => [F.q.trim(), F.op, F.tipo, F.ciudad, F.dep, F.min || F.max, F.m2min || F.m2max, F.dorm, F.banos, F.video, F.favs, F.agente].filter(Boolean).length + F.car.length;
export const contar = () => {
  const b = $(".mas-b span"); if (!b) return; b.textContent = puestos() ? `Filtros (${puestos()})` : "Filtros";
  const pon = (e, t, on) => { e.textContent = t; e.classList.toggle("on", !!on); }, n = [F.dorm, F.banos, F.dep, F.m2min || F.m2max, F.video, F.favs].filter(Boolean).length + F.car.length;
  pon($("[data-des=precio]"), F.min || F.max ? "Precio (1)" : "Precio", F.min || F.max); pon($("[data-des=mas]"), n ? `Más filtros (${n})` : "Más filtros", n);
  $$(".fb .filtros > select").forEach(e => e.classList.toggle("on", !!e.value));
};
export const pintar = () => { const e = $("#res"); if (e) { direccion(); marcarNav(); contar(); e.innerHTML = resultados(); montarMapa(); } };
export const cerrarDes = fuera => $$(".des[open]").forEach(d => { if (!fuera || !d.contains(fuera)) d.open = false; });
export const abrirMas = si => { const m = $("#mas"), b = $(".mas-b"); if (!m) return; m.hidden = !si; b.setAttribute("aria-expanded", si); };
export const digitos = t => String(t || "").replace(/\D/g, "");
export const miles = t => digitos(t).replace(/^0+(?=\d)/, "").replace(/\B(?=(\d{3})+$)/g, ".");
export const escribirPrecio = i => { const n = digitos(i.value.slice(0, i.selectionStart)).length; i.value = miles(i.value); let k = 0, c = 0; while (c < n && k < i.value.length) if (/\d/.test(i.value[k++])) c++; i.setSelectionRange(k, k); };
export function leerFiltros() {
  const d = new FormData($("[data-f=filtros]"));
  Object.assign(F, { op: d.get("op"), tipo: d.get("tipo"), ciudad: d.get("ciudad"), q: d.get("q"), dep: d.get("dep"), min: digitos(d.get("min")), max: digitos(d.get("max")), dorm: +d.get("dorm"), banos: +d.get("banos"), m2min: d.get("m2min"), m2max: d.get("m2max"), car: d.getAll("car"), video: !!d.get("video"), favs: !!d.get("favs") }); pintar();
}
export const ponerFiltro = (k, v) => { F[k] = v; pintar(); };

/* ---------- Ficha ---------- */
export const tituloDe = id => { const p = publicadas().find(x => x.id === id); return p ? `${p.titulo} · Muller Home` : ""; };
export const direccionDe = id => rutaPropiedad(publicadas().find(x => x.id === id) || { id });
export function propiedad(id) {
  const p = publicadas().find(x => x.id === id); if (!p) return noHay("Esta propiedad ya no está publicada", "propiedades", "Ver propiedades");
  const ag = AGENTES[p.agente], f = p.fotos, sim = publicadas().filter(x => x.id !== id && (x.op === p.op || x.tipo === p.tipo)).slice(0, 3);
  const dl = [["Dormitorios", p.dorm], ["Baños", p.banos], ["Construidos", p.m2 && p.m2 + " m²"], ["Terreno", p.terreno && p.terreno + " m²"], ["Cocheras", p.coch], ["Código", p.id]].filter(x => x[1]);
  const wa = `https://wa.me/${ag?.tel || ERP.whatsapp}?text=` + encodeURIComponent(`Hola, me interesa la propiedad ${p.id}: ${p.titulo}. ${location.origin}${rutaPropiedad(p)}`);
  return `<div class="ancho migas"><a href="#/propiedades?op=${p.op}">${ico("atras", 16)} ${OPS[p.op]}</a><span>${[p.ciudad, p.barrio].filter(Boolean).join(", ")}</span></div>
<section class="ancho gal g${Math.min(f.length, 4)}">${f.slice(0, 4).map((x, i) => `<button data-a="visor" data-l="${f.join()}" data-i="${i}" aria-label="Ampliar: ${NOMBRES[x]}">${foto(x, undefined, "", false, i ? "(max-width: 960px) 50vw, 25vw" : "(max-width: 960px) 100vw, 50vw")}</button>`).join("")}<div class="gal-b"><button class="btn bl" data-a="visor" data-l="${f.join()}" data-i="0">Ver ${f.length === 1 ? "la foto" : `las ${f.length} fotos`}</button>${typeof p.video === "string" && p.video ? enlaceVideo(p.video, "Ver video") : p.video ? `<button class="btn am" data-a="video" data-l="${f.join()}" data-t="${esc(p.titulo)}">${ico("play")} Ver video</button>` : ""}</div></section>
<div class="ancho ficha"><div><div class="ficha-e"><span class="op">${ojo("ch")}${OPS[p.op]} · ${p.tipo}</span>${estado(p)}${p.desde ? `<span>Publicada: ${hace(p.desde).toLowerCase()}</span>` : ""}</div><h1>${esc(p.titulo)}</h1><p class="lugar">${lugar(p, p.dep)}</p><dl class="datos">${dl.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl><p class="txt">${p.desc}</p>${p.car.length ? `<h2>Características</h2><ul class="car">${p.car.map(c => `<li>${ojo("ch")}${c}</li>`).join("")}</ul>` : ""}${UBICACION[p.id] ? `<h2>Ubicación</h2>${mapa([p])}` : ""}</div>
<aside><div class="panel-p"><strong class="gran">${precio(p)}${equivale(p)}</strong>${ag?.particular ? `<p class="agente"><small>${ag.tipo}</small>${ag.nombre}</p>` : ag ? `<a class="agente" href="#/${perfilDe(p.agente)}"><small>${ag.inmo ? `Agente de ${AGENTES[ag.inmo].nombre}` : ag.tipo}</small>${ag.nombre}</a>` : ""}<button class="btn am" data-a="visita" data-id="${p.id}">Solicitar visita</button><a class="btn bl" href="${wa}" target="_blank" rel="noopener">Consultar por WhatsApp</a>${ag?.tel ? `<a class="btn tr" href="tel:+${ag.tel}">Llamar al +${ag.tel}</a>` : ""}<div class="fila par"><button class="btn tr" data-a="compartir">Compartir</button><button class="btn tr" data-a="fav" data-id="${p.id}" aria-pressed="${S.favoritos.includes(p.id)}">${S.favoritos.includes(p.id) ? "Guardada" : "Guardar"}</button></div></div>${p.op === "venta" ? calculadora(p) : ""}</aside></div>
${sim.length ? `<section class="ancho sec"><div class="tit"><h2>Propiedades similares</h2></div><div class="grilla tres">${sim.map(x => tarjeta(x)).join("")}</div></section>` : ""}`;
}
// Cuota fija (sistema francés). Todo se calcula en el navegador: no se guarda ni se envía
const calculadora = p => `<form class="calc" data-f="calc" data-valor="${p.precio}"><h2>Calculá tu cuota</h2><label>Entrega inicial en guaraníes<input name="entrega" data-precio inputmode="numeric" autocomplete="off" value="${miles(Math.round(p.precio * .2))}"></label>
<div class="dos"><label>Plazo en años<input name="anios" type="number" min="1" max="40" value="20"></label><label>Interés anual %<input name="tasa" type="number" min="0" max="60" step="0.1" value="10"></label></div>
<label>Ingreso mensual familiar, opcional<input name="ingreso" data-precio inputmode="numeric" autocomplete="off"></label><output aria-live="polite">${cuota(p.precio, Math.round(p.precio * .2), 20, 10, 0)}</output><small>Cálculo orientativo. El interés es un ejemplo: consultá el de tu banco.</small></form>`;
function cuota(valor, entrega, anios, tasa, ingreso) {
  const m = valor - entrega, n = anios * 12, r = tasa / 1200; if (m <= 0) return "<p>Con esa entrega no necesitás financiar.</p>"; if (!(anios >= 1 && anios <= 40) || !(tasa >= 0 && tasa <= 60)) return "<p>Revisá el plazo y el interés.</p>";
  const c = r ? m * r / (1 - (1 + r) ** -n) : m / n;
  return `<p>Cuota por mes<strong>${gs(c)}</strong>${COT.dolar ? `<span class="usd">≈ USD ${Math.round(c / COT.dolar).toLocaleString("es-PY")}</span>` : ""}</p><p>Financiás ${gs(m)}${ingreso ? `. La cuota es el ${Math.round(c / ingreso * 100)}% de tu ingreso` : ""}.</p>`;
}
export const calcular = f => { const v = k => Number(digitos(f.elements[k].value)); $("output", f).innerHTML = cuota(+f.dataset.valor, v("entrega"), +f.elements.anios.value, f.elements.tasa.value === "" ? NaN : +f.elements.tasa.value, v("ingreso")); };
const enlaceVideo = (u, t) => `<a class="btn am" href="${u}" target="_blank" rel="noopener">${ico("play")} ${t}</a>`;
export const noHay = (t, r, b) => `<div class="ancho nada"><img src="marca/ojos.svg" alt="" width="120"><h1>${t}</h1><a class="btn vi" href="#/${r}">${b}</a></div>`;

/* ---------- Noticias e inmobiliarias ---------- */
export const noticias = () => `<section class="ancho encab"><h1>Noticias</h1><p>Novedades y consejos para comprar, vender y alquilar.</p></section><section class="ancho sec"><div class="grilla tres">${NOTICIAS.map(noticiaT).join("") || "<p>Todavía no hay noticias.</p>"}</div></section>`;
export function noticia(id) {
  const n = NOTICIAS.find(x => x.id === id); if (!n) return noHay("No encontramos esa noticia", "noticias", "Ver noticias"); const otras = NOTICIAS.filter(x => x !== n).slice(0, 3);
  return `<article class="ancho nota-b"><a class="volver" href="#/noticias">${ico("atras", 16)} Noticias</a><h1>${n.titulo}</h1><p class="nota-f">${fecha(n.fecha)}</p>${n.fotos[0] ? foto(n.fotos[0], "", "", false) : ""}${n.texto.split(/\n\s*\n/).map(x => `<p>${x.trim().replace(/\n/g, "<br>")}</p>`).join("")}${n.fotos.slice(1).map(x => foto(x, "")).join("")}</article>
${otras.length ? `<section class="ancho sec"><div class="tit"><h2>Más noticias</h2></div><div class="grilla tres">${otras.map(noticiaT).join("")}</div></section>` : ""}`;
}
const ORDEN = { venta: "En venta", alquiler: "En alquiler", temporal: "Por noche" };
const porOperacion = l => Object.entries(ORDEN).map(([k, t]) => [t, l.filter(p => p.op === k)]).filter(x => x[1].length);
const logo = a => a.logo ? `<span class="logo">${foto(a.logo, "", "", true, "120px")}</span>` : "";
const socio = ([k, a]) => { const l = publicadas().filter(p => esSuya(p, k)); return `<article><div>${logo(a)}<small>${a.tipo}</small><h3><a href="#/inmobiliaria/${k}">${a.nombre}</a></h3><p class="cifras">${cartera(k)}</p>${a.texto ? `<p>${a.texto}</p>` : ""}${l.length ? `<p class="nota">${porOperacion(l).map(([t, x]) => `${t}: ${x.length}`).join(". ")}</p>` : ""}<a class="btn vi" href="#/inmobiliaria/${k}">Ver perfil</a></div><div class="ag-f">${l.slice(0, 3).map(p => `<a href="${rutaPropiedad(p)}" aria-label="${esc(p.titulo)}">${foto(p.fotos[0], "")}</a>`).join("")}</div></article>`; };
export function inmobiliarias() {
  const l = socios(), solos = l.filter(x => x[1].tipo === "Agente independiente"), casas = l.filter(x => !solos.includes(x));
  const grupo = (t, g) => g.length ? `<section class="ancho agentes"><h2>${t}</h2>${g.map(socio).join("")}</section>` : "";
  return `<section class="ancho encab"><h1>Inmobiliarias asociadas</h1><p>${casas.length ? cuantos(casas.length, "inmobiliaria", "inmobiliarias") + " con su equipo y sus publicaciones." : "Agentes que publican en Muller Home."}</p></section>${grupo("Inmobiliarias", casas)}${grupo("Agentes independientes", solos)}<section class="ancho sec"><p>¿Sos agente o tenés una inmobiliaria? <a class="enl" href="#/cuenta">Creá tu cuenta</a></p></section>`;
}
/** Perfil: #/inmobiliaria/<id> y, para ver lo de una persona del equipo, ?agente=<id> */
export function inmobiliaria(id, q) {
  const a = AGENTES[id]; if (!a || a.particular || a.inmo) return noHay("No encontramos esa inmobiliaria", "inmobiliarias", "Ver inmobiliarias");
  const eq = equipo(id), ag = eq.find(x => x[0] === q.get("agente")), l = publicadas().filter(p => esSuya(p, ag ? ag[0] : id));
  const wa = a.tel ? `https://wa.me/${a.tel}?text=` + encodeURIComponent("Hola, vi sus propiedades en Muller Home.") : "";
  return `<section class="ancho encab perfil"><div><a class="volver" href="#/inmobiliarias">${ico("atras", 16)} Inmobiliarias</a><div class="perfil-n">${logo(a)}<div><small>${a.tipo}</small><h1>${a.nombre}</h1></div></div><p class="cifras">${cartera(id)}</p>${a.texto ? `<p>${a.texto}</p>` : ""}</div>${a.tel ? `<div class="fila"><a class="btn am" href="${wa}" target="_blank" rel="noopener">Escribir por WhatsApp</a><a class="btn li" href="tel:+${a.tel}">Llamar</a></div>` : ""}</section>
${eq.length ? `<section class="ancho"><h2>Equipo</h2><ul class="equipo">${[[id, { nombre: "Todas las publicaciones" }], ...eq].map(([k, x]) => `<li><a href="#/inmobiliaria/${id}${k === id ? "" : "?agente=" + k}" ${(ag ? ag[0] : id) === k ? 'aria-current="true"' : ""}><b>${x.nombre}</b><span>${cuantos(publicadasDe(k), "publicación", "publicaciones")}</span></a></li>`).join("")}</ul></section>` : ""}
${porOperacion(l).map(([t, x]) => `<section class="ancho sec-p"><h2>${t} <span>${x.length}</span></h2><div class="grilla tres">${x.map(p => tarjeta(p)).join("")}</div></section>`).join("") || `<section class="ancho sec-p"><p>${ag ? `${ag[1].nombre} todavía no tiene publicaciones.` : "Todavía no tiene publicaciones."}</p></section>`}`;
}

/* ---------- Producciones (solo en el portal) ---------- */
export const producciones = q => { const f = q.get("tipo") || ""; return `<section class="ancho encab"><h1>Cada espacio tiene algo que contar</h1><div class="chips">${["", "Residencial", "Comercial", "Fotografía", "Video"].map(t => `<a href="#/portal/producciones${t ? "?tipo=" + t : ""}" ${f === t ? 'aria-current="true"' : ""}>${t || "Todas"}</a>`).join("")}</div></section><section class="ancho mosaico">${PRODUCCIONES.filter(p => !f || p.tipo === f || p.servicio.toLowerCase().includes(f.toLowerCase())).map(produccionT).join("")}</section>${cierre}`; };
const cierre = `<section class="cierre"><img src="marca/cola.svg" alt="" class="cierre-c"><div class="ancho"><h2>¿Y si la próxima es la tuya?</h2><a class="btn am" href="#/portal/contratar">Contratar una producción</a></div></section>`;
export function produccion(id) {
  const i = PRODUCCIONES.findIndex(p => p.id === id), p = PRODUCCIONES[i]; if (!p) return noHay("No encontramos esa producción", "portal/producciones", "Ver producciones"); const s = PRODUCCIONES[(i + 1) % PRODUCCIONES.length];
  return `<section class="pro-h"><div class="ancho pro-g"><div><a class="volver" href="#/portal/producciones">${ico("atras", 16)} Producciones</a><h1>${p.nombre}</h1><p>${p.linea}</p><dl><div><dt>Ubicación</dt><dd>${p.lugar || "Paraguay"}</dd></div><div><dt>Producción</dt><dd>${p.servicio}</dd></div></dl>${p.video ? enlaceVideo(p.video, "Ver recorrido") : !ERP.conectado && /video/i.test(p.servicio) ? `<button class="btn am" data-a="video" data-l="${p.fotos.join()}" data-t="${p.nombre}">${ico("play")} Ver recorrido</button>` : ""}</div>${obturador(p.fotos[0], "blanco", NOMBRES[p.fotos[0]])}</div></section>
<section class="ancho pro-f">${p.fotos.slice(1).map((x, k) => `<button data-a="visor" data-l="${p.fotos.join()}" data-i="${k + 1}" aria-label="Ampliar: ${NOMBRES[x]}">${foto(x)}</button>`).join("")}</section><a class="sig" href="#/portal/producciones/${s.id}"><div class="ancho"><small>Siguiente producción</small><strong>${s.nombre}</strong>${ico("flecha", 40)}</div></a>`;
}

/* ---------- Servicios y planes (solo en el portal) ---------- */
export const servicios = () => `<section class="ancho encab"><h1>Fotografía y video para vender mejor cada propiedad</h1><p>Elegí un servicio puntual o un plan. Nos contás dónde y cuándo; nosotros confirmamos la sesión.</p></section><section class="ancho servs">${SERVICIOS.map(([k, t, d, e]) => `<article><div class="servs-i">${foto(e)}</div><div><h2>${t}</h2><p>${d}</p><a class="enl" href="${{ foto: "#/portal/contratar?plan=simple", video: "#/portal/planes", integral: "#/portal/planes" }[k] || "#/portal/contratar?servicio=" + k}">${{ foto: "Contratar", video: "Ver opciones y precios", integral: "Ver opciones y precios" }[k] || "Consultar"} ${ico("flecha")}</a></div></article>`).join("")}</section>${cierre}`;
const FPLAN = { rookie: "estar-3", ava: "casa-noche-2", pro: "quinta-3", agente: "equipo", simple: "cocina-5" };
// Lo que un plan suma respecto del anterior se destaca en la lista
export const plan = (p, i, l, boton) => { const antes = i && l.length > 2 ? l[i - 1].incluye : null; return `<article class="pl"><div class="pl-i">${foto(FPLAN[p.id] || "casa-patio", "")}</div><h2>${esc(p.nombre)}</h2><p class="pl-p"><strong>${gs(p.precio)}</strong><span>IVA incluido</span></p>${p.formatos.length ? formatos(p) : "<span></span>"}<ul>${p.incluye.map(x => `<li${antes && !antes.includes(x) ? ' class="mas"' : ""}>${ojo("ch")}<span>${esc(x)}</span></li>`).join("")}</ul>${boton(p)}</article>`; };
export const adicional = () => { const x = extra(); return x ? `<section class="ancho sec"><div class="adic"><div>${formatos(x)}<h2>${esc(x.nombre)}</h2><p>${x.incluye.map(esc).join(". ")}.</p></div><div><p class="pl-p"><strong>${gs(x.precio)}</strong><span>IVA incluido</span></p><p>Se suma a cualquier servicio al contratar.</p></div></div></section>` : ""; };

/* ---------- Contratación ---------- */
/** Lo completa el portal cuando un cliente entra con su acceso, para no pedirle de nuevo sus datos. */
export const CLIENTE = {};
const PASOS = ["Servicio", "Propiedad", "Ubicación", "Fecha", "Contacto", "Resumen"]; let W = { paso: 0, d: {} };
export function contratar(q) { const s = SERVICIOS.find(x => x[0] === q.get("servicio")), pl = paquetes().find(p => p.id === q.get("plan")); W = { paso: 0, d: { ...CLIENTE, servicio: s?.[1] || pl?.nombre || "" } }; return `<div id="wiz">${paso()}</div>`; }
const total = d => { const p = paquetes().find(x => x.nombre === d.servicio); return p ? p.precio + (d.ia ? extra().precio : 0) : 0; };
const tomar = f => { const o = Object.fromEntries(new FormData(f)); if (W.paso === 0) W.d.ia = false; Object.assign(W.d, o); if (!paquetes().some(p => p.nombre === W.d.servicio)) W.d.ia = false; };
const resumen = () => { const d = W.d, t = total(d); return `<h2>Tu solicitud</h2><dl>${[["Servicio", d.servicio && d.servicio + (d.ia ? " con " + extra().nombre : "")], ["Propiedad", d.propiedad && `${d.tipo}: ${d.propiedad}`], ["Ubicación", d.direccion && `${d.direccion}, ${d.barrio}, ${d.ciudad}`], ["Fecha preferida", d.fecha && `${fecha(d.fecha)}, ${d.franja.toLowerCase()}`], ["Contacto", d.nombre && `${d.nombre}, ${d.tel}`]].map(([a, b]) => `<div><dt>${a}</dt><dd class="${b ? "" : "pend"}">${esc(b) || "Sin completar"}</dd></div>`).join("")}</dl>${d.servicio ? `<p class="tot"><span>Total</span><strong>${t ? gs(t) : "A cotizar"}</strong>${t ? "<small>IVA incluido</small>" : ""}</p>` : ""}`; };
export const elegir = f => { if (W.paso === 0) { tomar(f); $(".resu").innerHTML = resumen(); const c = $("[name=ia]"); if (c) { c.disabled = !total(W.d); if (c.disabled) c.checked = false; } } };
function paso() {
  const d = W.d, v = k => esc(d[k] || ""), campo = (k, t, a = "") => `<label>${t}<input name="${k}" value="${v(k)}" ${a}></label>`, sel = (k, t, o) => `<label>${t}<select name="${k}">${o.map(x => `<option ${d[k] === x ? "selected" : ""}>${x}</option>`).join("")}</select></label>`;
  const hoy = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  const op = (t, s, x, pr) => `<label class="opc"><input type="radio" name="servicio" value="${esc(t)}" required ${d.servicio === t ? "checked" : ""}><span>${x || ""}<b>${ojo()}${esc(t)}</b><small>${esc(s)}</small>${pr ? `<strong>${gs(pr)}</strong>` : ""}</span></label>`, x = extra();
  const C = [
    ["¿Qué necesitás?", `<div class="opcs">${paquetes().map(p => op(p.nombre, p.incluye.length + " ítems incluidos", formatos(p), p.precio)).join("")}</div>${x ? `<label class="chk ia-x"><input type="checkbox" name="ia" value="1" ${d.ia ? "checked" : ""} ${total(d) ? "" : "disabled"}><span>${ojo()}</span><span><b>Sumar ${esc(x.nombre)}: ${gs(x.precio)}</b><small>${esc(x.incluye.join(". "))}</small></span></label>` : ""}<h3 class="otros">Otros servicios, a cotizar</h3><div class="opcs">${SERVICIOS.slice(3).map(s => op(s[1], s[2])).join("")}</div>`],
    ["Contanos de la propiedad", `<div class="campos">${sel("tipo", "Tipo de inmueble", ["Casa", "Departamento", "Oficina", "Local comercial", "Quinta", "Terreno"])}${campo("propiedad", "Nombre o referencia", 'required placeholder="Ej.: Casa de Villa Morra"')}${campo("m2", "Superficie aproximada en m² (opcional)", 'type="number" min="1"')}</div>`],
    ["¿Dónde queda?", `<div class="campos">${campo("ciudad", "Ciudad", "required")}${campo("barrio", "Barrio", "required")}${campo("direccion", "Dirección", 'required class="ancho2"')}</div>`],
    ["¿Cuándo preferís la sesión?", `<p>La fecha definitiva depende de la disponibilidad y la confirma Muller Home.</p><div class="campos">${campo("fecha", "Fecha preferida", `type="date" required min="${hoy}"`)}${sel("franja", "Franja horaria", ["Mañana", "Tarde", "Indistinto"])}${campo("alt", "Fecha alternativa (opcional)", `type="date" min="${hoy}"`)}<label class="ancho2">Notas: accesos, llaves, horarios del edificio<textarea name="notas" rows="3">${v("notas")}</textarea></label></div>`],
    ["¿Con quién coordinamos?", `<div class="campos">${campo("nombre", "Nombre o agencia", 'required autocomplete="name"')}${campo("tel", "Teléfono", 'required type="tel" autocomplete="tel"')}${campo("mail", "Correo electrónico", 'required type="email" autocomplete="email"')}</div>`],
    ["Revisá tu solicitud", `<p>Al enviarla queda como <strong>Solicitud recibida</strong>. No se realiza ningún cobro en línea.</p>`],
  ][W.paso];
  return `<div class="banda alta wiz-h"><div class="ancho"><h1>Contratá tu producción</h1><ol class="pasos">${PASOS.map((t, i) => `<li ${i === W.paso ? 'aria-current="step"' : ""} class="${i < W.paso ? "ok" : ""}">${i < W.paso ? `<button data-a="paso" data-i="${i}">${ojo()}${t}</button>` : `<span>${ojo()}${t}</span>`}</li>`).join("")}</ol></div></div>
<div class="ancho wiz"><form data-f="wiz"><h2 tabindex="-1">${C[0]}</h2>${C[1]}<div class="fila fin">${W.paso ? `<button type="button" class="btn li" data-a="paso" data-i="${W.paso - 1}">${ico("atras")} Volver</button>` : "<span></span>"}<button class="btn am">${W.paso === 5 ? "Enviar solicitud" : "Continuar"}</button></div></form><aside class="resu" aria-live="polite">${resumen()}</aside></div>`;
}
export function irPaso(i) { const f = $("[data-f=wiz]"); tomar(f); W.paso = +i; pintarPaso(); }
const pintarPaso = () => { $("#wiz").innerHTML = paso(); animar($("#wiz form"), "sube"); scrollTo(0, 0); $("#wiz form h2").focus({ preventScroll: true }); };
// Bloquea el botón mientras se envía; si falla, avisa y deja el formulario como estaba
async function enviar(form, datos) {
  const b = form.querySelector("button.btn.am"), t = b.textContent; if (b.disabled) return null; b.disabled = true; b.textContent = "Enviando";
  try { return await enviarErp(datos); } catch (e) { toast(e.message); b.disabled = false; b.textContent = t; return null; }
}
export async function avanzar(form) {
  tomar(form); if (W.paso < 5) { W.paso++; return pintarPaso(); }
  const d = W.d, serv = d.servicio + (d.ia ? " con " + extra().nombre : ""); let id;
  if (ERP.envia) {
    const r = await enviar(form, { tipo: "produccion", nombre: d.nombre, telefono: d.tel, email: d.mail || null, servicio: serv, valor: total(d), detalle: [`Inmueble: ${d.tipo}, ${d.propiedad}${d.m2 ? `, ${d.m2} m²` : ""}`, `Dirección: ${d.direccion}, ${d.barrio}, ${d.ciudad}`, `Fecha preferida: ${fecha(d.fecha)}, ${d.franja.toLowerCase()}`, d.alt && `Alternativa: ${fecha(d.alt)}`, d.notas && `Notas: ${d.notas}`].filter(Boolean).join("\n") });
    if (!r) return; id = r.numero;
  } else {
    id = "S-" + String(Math.max(0, ...S.solicitudes.map(s => +s.id.slice(2))) + 1).padStart(4, "0");
    S.solicitudes.unshift({ id, cliente: d.nombre, servicio: serv, total: total(d), propiedad: d.propiedad, direccion: `${d.barrio}, ${d.ciudad}`, fecha: d.fecha, franja: d.franja, estado: 0 }); guardar();
  }
  $("#wiz").innerHTML = `<div class="ancho nada"><img src="marca/isotipo.svg" alt="" width="130"><h1>Recibimos tu solicitud ${esc(id)}</h1><p>${ERP.envia ? "Te vamos a contactar para confirmar la fecha." : "Esta copia no está conectada: la solicitud quedó solo en este navegador."}</p><div class="fila"><a class="btn li" href="#/portal">Volver a mi cuenta</a></div></div>`; scrollTo(0, 0);
}
export const visita = id => { const p = PROPIEDADES.find(x => x.id === id); modal(`<form data-f="visita" data-id="${id}" class="caja"><button type="button" class="cerrar" data-a="cerrar" aria-label="Cerrar">${ico("x")}</button><h2>Solicitar visita</h2><p>${esc(p.titulo)}${p.barrio ? ", " + p.barrio : ""}</p><label>Nombre<input name="nombre" required autocomplete="name"></label><label>Teléfono<input name="tel" type="tel" required autocomplete="tel"></label><label>Día preferido<input name="dia" type="date" required></label><button class="btn am">Enviar solicitud</button></form>`); };
export async function enviarVisita(f) {
  const d = Object.fromEntries(new FormData(f)), p = PROPIEDADES.find(x => x.id === f.dataset.id);
  if (ERP.envia) { if (!await enviar(f, { tipo: "visita", nombre: d.nombre, telefono: d.tel, servicio: `Visita ${p.id}: ${p.titulo}`.slice(0, 200), detalle: `Propiedad ${p.id}: ${p.titulo}\n${OPS[p.op]}, ${precio(p)}\nDía preferido: ${fecha(d.dia)}` })) return; }
  else { S.consultas.unshift({ ...d, propiedad: p.id, fecha: new Date().toISOString() }); guardar(); }
  $("#modal").close(); toast("Solicitud de visita enviada");
}

const entradaPortal = (titulo, form, pie) => `<main class="acc" id="contenido" tabindex="-1"><div class="acc-v">${obturador("casa-noche")}</div><div class="acc-f"><a href="#/"><img src="marca/imagotipo-vertical.svg" alt="Muller Home, inicio" width="210" height="137"></a><h1>${titulo}</h1>${form}${pie}</div></main>`;
// El botón va fuera del label: si no, el lector de pantalla lo lee como parte del nombre del campo
const campoClave = (nombre, atributos) => `<div class="clave"><label for="clave-i">${nombre}</label><input id="clave-i" type="password" ${atributos} autocapitalize="none" spellcheck="false" required><button type="button" data-a="verclave" aria-controls="clave-i" aria-label="Mostrar contraseña">${ico("ver", 22)}</button></div>`;
export function verClave(b) { const i = $("#clave-i"), ver = i.type === "password"; i.type = ver ? "text" : "password"; b.innerHTML = ico(ver ? "ocultar" : "ver", 22); b.setAttribute("aria-label", ver ? "Ocultar contraseña" : "Mostrar contraseña"); }
export const acceso = () => entradaPortal("Ingresá a tu cuenta", `<form data-f="acceso"><label>Correo electrónico<input type="email" name="u" autocomplete="username" required></label>${campoClave("Contraseña", `name="c" autocomplete="current-password"`)}<p role="alert" class="acc-e"></p><button class="btn am">Ingresar</button></form>`, `<p>¿Todavía no tenés cuenta? <a class="enl" href="#/cuenta">Crear cuenta gratis</a></p><p><a class="enl" href="#/olvide">Olvidé mi contraseña</a></p>`);
const volver = `<p><a class="enl" href="#/acceso">Volver a ingresar</a></p>`;
export const olvide = () => entradaPortal("Pedí una contraseña nueva", `<form data-f="olvide"><p>Poné el correo de tu cuenta. El pedido le llega a Muller Home y te mandamos una contraseña nueva por WhatsApp.</p><label>Correo electrónico<input type="email" name="email" autocomplete="username" maxlength="160" required></label><p role="alert" class="acc-e"></p><button class="btn am">Pedir contraseña</button></form>`, volver);
/** Dice lo mismo exista o no la cuenta, para no revelar quién tiene una. */
export const enviado = correo => entradaPortal("Pedido enviado", `<div class="acc-ok" role="status"><p>Si hay una cuenta con <strong>${esc(correo)}</strong>, te mandamos una contraseña nueva al WhatsApp que cargaste en tu cuenta.</p>${ERP.whatsapp ? `<p class="nota">¿Cambiaste de número? <a class="enl" href="https://wa.me/${ERP.whatsapp}" target="_blank" rel="noopener">Escribinos</a>.</p>` : ""}</div>`, volver);
// Qué hace cada cuenta: [clave, título, para qué sirve, nombre del primer campo, aviso]
const VISIBLE = "En las propiedades que publiques se ven tu nombre y tu teléfono.";
const CUENTAS = [
  ["busca", "Busco propiedad", "Guardás las que te gustan y las ves desde cualquier dispositivo.", "Nombre y apellido", ""],
  ["dueno", "Dueño particular", "Con un plan, publicás tu propiedad y descargás sus fotos y videos.", "Nombre y apellido", VISIBLE],
  ["agente", "Agente independiente", "Con un plan, publicás tu cartera y descargás tus fotos y videos.", "Nombre y apellido", VISIBLE],
  ["inmobiliaria", "Inmobiliaria", "Con un plan, publicás la cartera de tu agencia y descargás sus fotos y videos.", "Nombre de la inmobiliaria", VISIBLE],
];
/** Primero qué es la persona y después sus datos: #/cuenta y #/cuenta/<tipo> */
export function cuentaNueva(tipo) {
  const c = CUENTAS.find(x => x[0] === tipo), ya = `<p>¿Ya tenés cuenta? <a class="enl" href="#/acceso">Ingresar</a></p>`;
  if (!c) return entradaPortal("Creá tu cuenta", `<p>Es gratis. Primero contanos qué sos.</p><ul class="tipos">${CUENTAS.map(([k, t, d]) => `<li><a href="#/cuenta/${k}"><span><b>${t}</b><small>${d}</small></span>${ico("flecha")}</a></li>`).join("")}</ul>`, `<p>¿Trabajás para una inmobiliaria? Tu cuenta la crea tu inmobiliaria.</p>` + ya);
  return entradaPortal(c[1], `<p>${c[2]} <a class="enl" href="#/cuenta">Cambiar tipo de cuenta</a></p><form data-f="cuenta" data-tipo="${c[0]}"><label>${c[3]}<input name="nombre" autocomplete="${c[0] === "inmobiliaria" ? "organization" : "name"}" minlength="2" maxlength="120" required></label><label>Correo electrónico<input type="email" name="email" autocomplete="username" maxlength="160" required></label><label>Teléfono<input type="tel" name="telefono" autocomplete="tel" minlength="6" maxlength="30" required></label>${campoClave("Contraseña, de 8 caracteres o más", `name="clave" autocomplete="new-password" minlength="8" maxlength="200"`)}${c[4] ? `<p class="nota">${c[4]}</p>` : ""}<p role="alert" class="acc-e"></p><button class="btn am">Crear cuenta</button></form>`, ya);
}

/* ---------- Visor y video ---------- */
let L = [], n = 0, reloj;
export function visor(lista, i) { L = lista; n = +i; modal(`<div class="vis"><div class="vis-b"><span id="vis-n"></span><button data-a="cerrar" aria-label="Cerrar">${ico("x", 28)}</button></div><div id="vis-f"></div><button class="vis-a" data-a="mover" data-i="-1" aria-label="Anterior">${ico("atras", 28)}</button><button class="vis-s" data-a="mover" data-i="1" aria-label="Siguiente">${ico("flecha", 28)}</button></div>`, "lleno"); mover(0); }
export function mover(d) { if (!$("#vis-f")) return; n = (n + +d + L.length) % L.length; const f = L[n], alt = f.src ? f.alt : NOMBRES[f]; $("#vis-f").innerHTML = f.src ? `<img class="foto" src="${esc(f.src)}" alt="${esc(alt)}">` : foto(f, undefined, "", false); $("#vis-n").textContent = `${n + 1} de ${L.length}${alt ? " · " + alt : ""}`; }
export function video(lista, t) { L = lista; n = 0; modal(`<div class="vis vid"><div class="vis-b"><span>${esc(t)} · recorrido de demostración</span><button data-a="cerrar" aria-label="Cerrar">${ico("x", 28)}</button></div><div id="vid-f">${lista.map(x => foto(x, undefined, "", false)).join("")}</div><div class="vid-c"><button data-a="pausa" aria-label="Pausar">${ico("pausa", 24)}</button><div>${lista.map(() => "<i><b></b></i>").join("")}</div></div></div>`, "lleno"); correr(0, 0); }
function correr(i, t0) { clearInterval(reloj); const fs = $$("#vid-f img"), bs = $$(".vid-c b"); let t = t0; const D = 3200, ver = () => { fs.forEach((e, k) => e.classList.toggle("on", k === i)); bs.forEach((e, k) => e.style.width = (k < i ? 100 : k === i ? t / D * 100 : 0) + "%"); }; ver(); correr.p = () => { if (reloj) { clearInterval(reloj); reloj = 0; } else { if (i >= fs.length) { i = 0; t = 0; } andar(); } return !!reloj; }; const andar = () => reloj = setInterval(() => { if (!$("#modal").open) return clearInterval(reloj); t += 50; if (t >= D) { if (i === fs.length - 1) { t = D; ver(); clearInterval(reloj); reloj = 0; i = fs.length; boton(false); return; } i++; t = 0; } ver(); }, 50); andar(); }
const boton = on => { const b = $("[data-a=pausa]"); if (b) { b.innerHTML = ico(on ? "pausa" : "play", 24); b.ariaLabel = on ? "Pausar" : "Reproducir"; } };
export const pausa = () => boton(correr.p());
