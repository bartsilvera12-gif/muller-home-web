/* Portal de clientes. La cuenta gratis se crea acá mismo y cada tipo ve lo suyo: quien busca, sus guardadas; dueños, agentes
   e inmobiliarias, un panel (js/panel.js) con sus propiedades (js/publicar.js) y "Quiero publicar" (js/reservar.js). Cuando Muller Home lo acepta en el ERP
   (Fotografía › Clientes y entregas), el cliente descarga lo que incluye su plan, en calidad original. Los enlaces a los archivos vienen firmados y vencen a las 6 horas. */
import { S, guardar, irA, esc, $, fecha, peso, tilde, ico, toast, bajar, zip } from "./nucleo.js";
import { BASE, enviarErp } from "./erp.js"; import { PRODUCCIONES } from "./datos.js";
import * as P from "./publico.js"; import * as M from "./publicar.js"; import * as Q from "./equipo.js"; import * as N from "./panel.js"; import * as R from "./reservar.js"; import { CLIENTE, SESION, adicional, formatos, franja, noHay, paquetes, plan, ponerPlanes, publicaciones } from "./publico.js";
const API = BASE && BASE + "/api/publico/portal", CLAVE = SESION, VIGENCIA = 6e4, ZIP_MAX = 500 * 1024 ** 2;
let D = null, traido = 0, G = { id: "", tab: "foto", sel: new Set };
const token = () => { try { return localStorage.getItem(CLAVE); } catch { return null; } };
const olvidar = () => { D = null; ponerPlanes([]); for (const k in CLIENTE) delete CLIENTE[k]; try { localStorage.removeItem(CLAVE); } catch {} };
/** `cuerpo` puede ser un objeto o un FormData con una foto; `sub`, una parte del portal ("/foto", "/publicaciones"). */
export async function pedir(metodo, cuerpo, sub = "") {
  if (!API) throw new Error("El portal no está disponible en esta copia de la página.");
  const t = token(), h = {}, archivo = cuerpo instanceof FormData; if (cuerpo && !archivo) h["content-type"] = "application/json"; if (t && (metodo !== "POST" || sub)) h.authorization = "Bearer " + t;
  let r; try { r = await fetch(API + sub, { method: metodo, headers: h, body: archivo ? cuerpo : cuerpo && JSON.stringify(cuerpo), signal: AbortSignal.timeout(archivo ? 120000 : 20000) }); } catch { throw new Error("No se pudo conectar. Revisá tu conexión y probá de nuevo."); }
  const j = await r.json().catch(() => null);
  if (!r.ok || !j?.ok) { const e = new Error(j?.error || "Algo falló. Probá de nuevo."); e.status = r.status; throw e; }
  return j.data;
}
const publica = () => D.tipo !== "busca";
const simple = html => `<header class="cab"><a class="placa" href="#/portal" aria-label="Mi cuenta"><img src="marca/imagotipo-horizontal.svg" alt="Muller Home" width="184" height="54"></a></header><main id="contenido" tabindex="-1" class="portal">${html}</main>${franja}`;

const ingresarCon = async (form, datos, haciendo) => {
  const b = form.querySelector(".btn"), err = form.querySelector("[role=alert]"), antes = b.textContent; if (b.disabled) return;
  b.disabled = true; b.textContent = haciendo; err.textContent = "";
  try { const { token: t } = await pedir("POST", datos); localStorage.setItem(CLAVE, t); D = null; location.hash = "#/portal"; }
  catch (e) { err.textContent = e.message; b.disabled = false; b.textContent = antes; }
};
export const ingresar = f => ingresarCon(f, { email: f.u.value.trim(), clave: f.c.value }, "Ingresando");
export const registrar = f => ingresarCon(f, { nombre: f.nombre.value.trim(), email: f.email.value.trim(), telefono: f.telefono.value.trim(), tipo: f.dataset.tipo, clave: f.clave.value }, "Creando tu cuenta");
export async function olvide(f, listo) {
  const b = f.querySelector("button"), err = f.querySelector("[role=alert]"), email = f.email.value.trim(), antes = b.textContent; if (b.disabled) return; b.disabled = true; b.textContent = "Enviando"; err.textContent = "";
  try { await pedir("POST", { email }, "/clave"); if (f.isConnected) listo(email); } catch (e) { err.textContent = e.message; b.disabled = false; b.textContent = antes; }
}
export async function salir() { await pedir("DELETE").catch(() => {}); olvidar(); M.olvidarCarga(); R.olvidarReserva(); if (S.favDe) { S.favoritos = []; delete S.favDe; guardar(); } location.hash = "#/acceso"; }

/** Dibuja el portal. `vigente` avisa si el cliente ya se fue a otra página mientras cargaba. */
export async function abrir(app, sub, id, q, vigente) {
  if (!token()) return irA("#/acceso");
  // Se vuelve a consultar seguido: el equipo pudo confirmar un pago o aprobar una propiedad recién
  if (!D || Date.now() - traido > VIGENCIA) {
    if (!D && !$(".panel")) app.innerHTML = simple(`<section class="ancho encab" role="status"><h1>Cargando tu cuenta</h1></section>`);
    try { D = await pedir("GET");
      // Los archivos muy grandes los entrega el ERP: su enlace viene sin dominio
      for (const e of D.entregas) for (const a of e.archivos) for (const k of ["ver", "descarga"]) if (a[k]?.startsWith("/")) a[k] = BASE + a[k];
      ponerPlanes(D.planes); await juntarFavoritas(); traido = Date.now(); Object.assign(CLIENTE, { nombre: D.cliente, mail: D.email, tel: D.telefono || "" }); }
    catch (e) {
      if (e.status === 401) { olvidar(); if (vigente()) { toast(e.message); irA("#/acceso"); } return; }
      if (vigente()) app.innerHTML = simple(`<section class="ancho nada"><h1>No pudimos cargar tu cuenta</h1><p>${esc(e.message)}</p><button class="btn am" data-a="reintentar">Reintentar</button></section>`);
      return;
    }
    if (!vigente()) return;
  }
  sub ||= N.secciones(D)[0][0];
  if (sub === "contratar" && q.get("plan")) return irA("#/portal/publicar?plan=" + encodeURIComponent(q.get("plan")));
  if (sub === "cargar" && !id && !D.puede_publicar) return irA("#/portal/publicar");
  const v = { guardadas, perfil: () => N.perfil(D), ...(publica() || D.plan || D.entregas.length ? { entregas: lista, galeria: () => galeria(id) } : {}), ...(D.tipo === "inmobiliaria" ? { equipo: () => Q.pagina(D) } : {}),
    ...(publica() ? { resumen: () => N.resumen(D), publicar: () => R.publicar(D, q), solicitudes: () => id ? R.ficha(D, id) : R.lista(D), propiedades: () => M.lista(D), cargar: () => M.formulario(D, id), clientes: () => N.clientes(D), mensajes: () => N.mensajes(D),
      planes, servicios: P.servicios, producciones: () => id ? P.produccion(id) : P.producciones(q), contratar: () => P.contratar(q) } : {}) }[sub];
  if (!v) return irA("#/portal"); app.innerHTML = N.marco(D, sub, v(), franja); M.montar(); R.montar();
}
export const datos = () => D;
// La primera vez en este dispositivo se suman las que ya tenía guardadas; después manda la cuenta
async function juntarFavoritas() {
  const mias = D.favoritas || [];
  if (!S.favDe) { const faltan = S.favoritos.filter(x => !mias.includes(x)).slice(0, 200); if (faltan.length) { try { await pedir("PUT", { favoritas: faltan, quitar: false }); } catch { return; } mias.push(...faltan); } }
  S.favoritos = mias; S.favDe = D.email; guardar();
}
/** Al tocar "guardar" en cualquier parte de la página. Si falla, queda en este dispositivo hasta volver a entrar a la cuenta. */
export const favorita = (id, guardada) => { if (token() && S.favDe) pedir("PUT", { favoritas: [id], quitar: !guardada }).catch(() => {}); if (D) D.favoritas = [...S.favoritos]; };
const guardadas = () => { const l = P.publicadas().filter(p => S.favoritos.includes(p.id)); return `<section class="ancho encab"><h1>Favoritos</h1><p>${l.length ? "Estas son las propiedades que guardaste." : "Todavía no guardaste propiedades. Tocá el marcador de una para encontrarla acá."}</p></section><section class="ancho sec"><div class="grilla tres">${l.map(p => P.tarjeta(p)).join("")}</div>${l.length ? "" : `<a class="btn vi" href="#/propiedades">Ver propiedades</a>`}</section>`; };
const cuenta = (n, uno, varios) => n ? `${n} ${n === 1 ? uno : varios}` : "";
const TIPOS = [["foto", "Fotos", "foto", "fotos"], ["video", "Videos", "video", "videos"], ["raw", "En crudo", "foto en crudo", "fotos en crudo"], ["otro", "Otros archivos", "archivo", "archivos"]];
const resumen = e => { return [...TIPOS.map(([k, , uno, varios]) => cuenta(e.archivos.filter(a => a.tipo === k).length, uno, varios)), peso(e.archivos.reduce((s, a) => s + a.bytes, 0)), fecha(e.fecha)].filter(Boolean).join(" · "); };
const imagen = (a, alt = "") => `<img class="foto" src="${esc(a.ver)}" alt="${esc(alt)}" loading="lazy" decoding="async">`;
const portada = e => { const a = e.archivos.find(x => x.tipo === "foto" && x.ver); return a ? imagen(a) : `<span class="sin-foto">${ico("play", 46)}</span>`; };
const miPlan = p => `<section class="ancho"><div class="mi-plan"><div>${formatos(p)}<h2>${esc(p.nombre)}</h2>${p.gb ? `<p>Usaste ${peso(D.usado)} de ${p.gb.toLocaleString("es-PY")} GB</p>` : ""}</div><ul>${p.incluye.map(x => `<li>${tilde("ch")}<span>${esc(x)}</span></li>`).join("")}</ul></div></section>`;
const boton = p => `<a class="btn vi" href="#/portal/publicar?plan=${esc(p.id)}">Quiero publicar</a>`;
const pedidas = new Set, botonPub = p => pedidas.has(p.id) ? `<p class="pl-e">Solicitud enviada</p>` : `<button class="btn vi" data-a="pedirpub" data-id="${esc(p.id)}">Solicitar ${esc(p.nombre)}</button>`;
const planes = () => { const l = paquetes(), pub = publicaciones(); return `<section class="ancho encab"><h1>Planes y precios</h1><p>Cada plan es para un inmueble. Tocá Quiero publicar, elegí fecha y hora y cargá los datos de la propiedad.</p><p class="fila"><a class="enl" href="#/portal/servicios">Otros servicios</a>${PRODUCCIONES.length ? `<a class="enl" href="#/portal/producciones">Ver trabajos</a>` : ""}</p></section>
${pub.length ? `<section class="ancho"><h2>Producción</h2></section>` : ""}<section class="ancho pls">${l.slice(0, 3).map((p, i, x) => plan(p, i, x, boton)).join("")}</section>${l.length > 3 ? `<section class="ancho pls dos-p">${l.slice(3).map((p, i, x) => plan(p, i, x, boton)).join("")}</section>` : ""}${adicional()}
${pub.length ? `<section class="ancho sec"><h2>Publicación de inmuebles</h2><div class="pls">${pub.map(p => plan(p, 0, [p], botonPub)).join("")}</div></section>` : ""}`; };
/** Los planes de publicación no cambian el plan del cliente: el pedido entra al CRM, como una contratación. */
export async function pedirPublicacion(id, b) {
  const p = publicaciones().find(x => x.id === id); if (!p || b.disabled) return; b.disabled = true; const antes = b.textContent; b.textContent = "Enviando";
  try { await enviarErp({ tipo: "produccion", nombre: D.cliente, telefono: D.telefono || "", email: D.email, servicio: `Publicación: ${p.nombre}`, valor: p.precio, detalle: "Plan de publicación pedido desde su cuenta" }); pedidas.add(id); b.outerHTML = botonPub(p); toast("Solicitud enviada. Te contactamos para coordinar."); }
  catch (e) { toast(e.message); b.disabled = false; b.textContent = antes; }
}
const lista = () => `<section class="ancho encab"><h1>Mis entregas</h1><p>${D.entregas.length ? "Elegí una entrega para ver y descargar tu material." : "Acá vas a ver y descargar las fotos y videos de tus producciones cuando estén listos."}</p></section>
<section class="ancho sec"><div class="grilla tres">${D.entregas.map(e => `<a class="produ" href="#/portal/galeria/${e.id}"><div class="produ-i">${portada(e)}</div><h3>${esc(e.titulo)}</h3><p>${esc(resumen(e))}</p></a>`).join("")}</div></section>${D.plan ? miPlan(D.plan) : ""}`;
const actual = () => D?.entregas.find(e => e.id === G.id);
const de = tipo => actual().archivos.filter(a => a.tipo === tipo);
function galeria(id) {
  const e = D.entregas.find(x => x.id === id); if (!e) return noHay("No encontramos esa entrega", "portal/entregas", "Volver a mis entregas");
  G = { id, tab: TIPOS.find(([k]) => e.archivos.some(a => a.tipo === k))?.[0], sel: new Set }; return `<div id="gal">${cuerpo()}</div>`;
}
function cuerpo() {
  const e = actual(), fotos = de("foto"), videos = de("video");
  const archivos = l => `<ul class="arch">${l.map(a => `<li><span class="nom">${esc(a.nombre)}<small>${peso(a.bytes)}</small></span><a class="btn am" href="${esc(a.descarga)}" download aria-label="Descargar ${esc(a.nombre)}">${ico("bajar")} Descargar</a></li>`).join("")}</ul>`;
  return `<section class="ancho encab gal-h"><div><a class="volver" href="#/portal/entregas">${ico("atras", 16)} Mis entregas</a><h1>${esc(e.titulo)}</h1><p>${esc([e.servicio, e.lugar].filter(Boolean).join(" · "))}</p><p>${esc(resumen(e))}</p></div>${fotos.length ? `<button class="btn am" data-a="ptodas">${ico("bajar")} Descargar ${fotos.length === 1 ? "la foto" : "todas las fotos"}</button>` : ""}</section>
<div class="gal-bar"><div class="ancho"><div class="tabs" role="tablist">${TIPOS.map(([k, t]) => [k, t, de(k)]).filter(x => x[2].length).map(([k, t, l]) => `<button role="tab" aria-selected="${G.tab === k}" data-a="ptab" data-id="${k}">${t} · ${l.length}</button>`).join("")}</div>${G.tab === "foto" && G.sel.size ? `<button class="btn am" data-a="psel">${ico("bajar")} Descargar ${G.sel.size}</button>` : ""}</div></div>
<section class="ancho">${G.tab === "foto" ? `<div class="gal-f">${fotos.map((a, i) => `<figure class="${G.sel.has(a.id) ? "sel" : ""}"><button data-a="pver" data-i="${i}" aria-label="Ampliar ${esc(a.nombre)}">${imagen(a, a.nombre)}</button><label class="chk"><input type="checkbox" data-psel="${a.id}" ${G.sel.has(a.id) ? "checked" : ""} aria-label="Seleccionar ${esc(a.nombre)}"><span>${tilde()}</span></label><figcaption><span class="nom">${esc(a.nombre)}</span><a class="baja" href="${esc(a.descarga)}" download aria-label="Descargar ${esc(a.nombre)}">${ico("bajar")}</a></figcaption></figure>`).join("")}</div>`
    : G.tab !== "video" ? archivos(de(G.tab)) : `<div class="gal-v">${videos.map(a => `<figure><video controls preload="metadata" playsinline src="${esc(a.ver)}"></video><figcaption><span class="nom">${esc(a.nombre)}<small>${peso(a.bytes)}</small></span><a class="btn am" href="${esc(a.descarga)}" download>${ico("bajar")} Descargar</a></figcaption></figure>`).join("")}</div>`}</section>`;
}
const repintar = () => $("#gal").innerHTML = cuerpo();
export const ptab = d => { G.tab = d.id; repintar(); };
export const elegir = id => { G.sel.has(id) ? G.sel.delete(id) : G.sel.add(id); repintar(); $(`[data-psel="${id}"]`)?.focus(); };
export const fotosActuales = () => de("foto").map(a => ({ src: a.ver, alt: a.nombre }));

/** Fotos originales en ZIP. Si pesan mucho, sale más de un ZIP para no llenar la memoria del celular. */
let bajando = false;
async function descargar(l) {
  if (bajando) return toast("Ya hay una descarga en curso"); bajando = true;
  const e = actual(), base = e.titulo.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "fotos";
  const tandas = [[]]; let suma = 0;
  for (const a of l) { if (suma + a.bytes > ZIP_MAX && tandas.at(-1).length) { tandas.push([]); suma = 0; } tandas.at(-1).push(a); suma += a.bytes; }
  try {
    let n = 0; const usados = new Set;
    for (const [i, t] of tandas.entries()) {
      const partes = [];
      for (const a of t) {
        toast(`Descargando foto ${++n} de ${l.length}`);
        const r = await fetch(a.descarga); if (!r.ok) throw new Error();
        let nombre = a.nombre.replace(/[\\/:*?"<>|]/g, "-"); if (usados.has(nombre)) nombre = `${n}-${nombre}`; usados.add(nombre); partes.push([nombre, await r.blob()]);
      }
      bajar(await zip(partes), base + (tandas.length > 1 ? `-${i + 1}` : "") + ".zip");
    }
    toast("Descarga lista");
  } catch { toast("Se cortó la descarga. Probá de nuevo."); }
  bajando = false;
}
export const todas = () => descargar(de("foto"));
export const elegidas = () => descargar(de("foto").filter(a => G.sel.has(a.id)));
export const reintentar = () => { D = null; };
/** La sesión venció en medio de algo: se vuelve a entrar sin perder lo cargado. */
export const vencida = e => { if (e.status !== 401) return false; olvidar(); toast("Tu sesión venció. Ingresá de nuevo y seguís donde estabas."); location.hash = "#/acceso"; return true; };
