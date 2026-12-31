/* Propiedades que la persona carga desde su cuenta. Muller Home las revisa en el ERP (Fotografía › Clientes y entregas › Propiedades)
   y recién ahí salen en la página. Al editar una publicada, se sigue viendo la versión anterior hasta que aprueben el cambio. */
import { esc, $, gs, ico, tilde, toast } from "./nucleo.js";
import { CARACTERISTICAS, OPS } from "./datos.js"; import { rutaPropiedad } from "./ruta.mjs";
import { pedir, reintentar, vencida } from "./portal.js"; import { digitos, miles, noHay } from "./publico.js"; import * as Q from "./equipo.js"; import { mapaPunto } from "./mapa.js";
export const TIPOS = ["Casa", "Departamento", "Dúplex", "Terreno / lote", "Local comercial", "Oficina", "Depósito / galpón", "Quinta", "Campo / estancia", "Edificio"];
export const DEPTOS = ["Capital", "Alto Paraguay", "Alto Paraná", "Amambay", "Boquerón", "Caaguazú", "Caazapá", "Canindeyú", "Central", "Concepción", "Cordillera", "Guairá", "Itapúa", "Misiones", "Ñeembucú", "Paraguarí", "Presidente Hayes", "San Pedro"];
const PRECIO = { venta: "Precio en guaraníes", alquiler: "Alquiler por mes, en guaraníes" };
const MAX_FOTOS = 20, MAX_PESO = 25 * 1024 ** 2;
const mini = f => !f ? "" : f.src.replace(/-\d+\.webp$/, `-${f.anchos[0]}.webp`);

/* ---------- Mis propiedades ---------- */
const ESTADO = { borrador: "Sin terminar", pendiente: "En revisión", aprobada: "Publicada", rechazada: "Hay que corregirla", retirada: "Retirada" };
const detalle = x => x.estado === "borrador" ? "Cuando tengas las fotos de tu producción, sumalas y mandala para publicar." : x.estado === "pendiente" ? (x.en_web ? "Estamos revisando tus cambios. Mientras tanto se ve la versión anterior." : "La revisamos y, cuando la aprobemos, sale en la página.")
  : x.estado === "rechazada" ? `${esc(x.motivo)}${x.en_web ? ". Mientras tanto se ve la versión anterior." : ""}` : x.estado === "retirada" ? "No se ve en la página. Editala para volver a mandarla." : x.en_web ? "" : "Muller Home la sacó de la página. Escribinos si querés volver a publicarla.";
export const lista = (D, q) => { const a = Q.elegido(q), l = D.publicaciones || [], suyas = Q.deAgente(l, a), puede = D.puede_publicar; return `<section class="ancho encab gal-h"><div><h1>Mis propiedades</h1>${D.inmobiliaria ? `<p>Publicás como agente de <strong>${esc(D.inmobiliaria)}</strong>.</p>` : ""}<p>${l.length ? "Muller Home revisa cada propiedad antes de publicarla." : "Todavía no tenés propiedades. Tocá Quiero publicar: agendamos la producción y, con las fotos listas, sale en la página."}</p></div><div class="fila">${puede ? `<a class="btn li" href="#/portal/cargar">${ico("mas")} Cargar propiedad</a>` : ""}<a class="btn am" href="#/portal/publicar">Quiero publicar</a></div></section>
<section class="ancho sec">${Q.filtro(D, "propiedades", a)}${suyas.length ? filas(suyas) : a ? "<p>Todavía no tiene propiedades.</p>" : ""}</section>`; };
export const filas = l => `<ul class="mias">${l.map(x => { const d = x.datos; return `<li>${d.fotos[0] ? `<img src="${esc(mini(d.fotos[0]))}" alt="" loading="lazy" decoding="async">` : `<span class="sin-foto">${ico("casa", 34)}</span>`}<div><span class="estado-m ${x.estado}">${x.estado === "aprobada" && !x.en_web ? "Fuera de la página" : ESTADO[x.estado]}</span><h2>${esc(d.titulo)}</h2><p>${OPS[d.operacion]}${d.precio ? `: <strong>${gs(d.precio)}</strong>` : ""}. ${esc([d.barrio, d.ciudad].filter(Boolean).join(", "))}</p>${x.agente ? `<p class="nota">Agente: ${esc(x.agente)}</p>` : ""}${detalle(x) ? `<p class="nota">${detalle(x)}</p>` : ""}</div>
<div class="mias-a"><a class="btn ${x.estado === "borrador" ? "am" : "li"}" href="#/portal/cargar/${x.id}">${x.estado === "borrador" ? "Completar" : "Editar"}</a>${x.en_web ? `<a class="btn li" href="${rutaPropiedad({ id: x.codigo, titulo: d.titulo })}" target="_blank" rel="noopener">Ver en la página</a>` : ""}${x.estado === "retirada" ? "" : `<button class="btn li" data-a="retirar" data-id="${x.id}">Retirar</button>`}</div></li>`; }).join("")}</ul>`;
export async function retirar(id, b, repintar) {
  if (b.disabled || !confirm("¿Retirar esta propiedad? Deja de verse en la página.")) return; b.disabled = true;
  try { await pedir("DELETE", { id }, "/publicaciones"); reintentar(); toast("Propiedad retirada"); repintar(); } catch (e) { if (vencida(e)) return; toast(e.message); b.disabled = false; }
}

/* ---------- Cargar o editar ---------- */
// Lo escrito se conserva al cambiar de página o si vence la sesión
let E = null, poner = null, subiendo = 0;
const NUEVA = { operacion: "venta", tipo: "Casa", titulo: "", precio: "", departamento: "Central", ciudad: "", barrio: "", dormitorios: "", banos: "", cocheras: "", m2: "", terreno: "", caracteristicas: [], descripcion: "", video_url: "", fotos: [], lat: null, lng: null };
export const olvidarCarga = () => { E = null; };
export function formulario(D, id = "") {
  const x = id && D.publicaciones?.find(p => p.id === id); if (id && !x) return noHay("No encontramos esa propiedad", "portal/propiedades", "Volver a mis propiedades");
  if (E?.id !== id || E.de !== D.email) E = { id, de: D.email, d: structuredClone(x ? { ...NUEVA, ...x.datos } : NUEVA) };
  const d = E.d, v = k => esc(d[k] || ""), campo = (k, t, a = "", valor = v(k)) => `<label>${t}<input name="${k}" value="${valor}" ${a}></label>`, num = (k, t, max) => campo(k, t, `type="number" inputmode="numeric" min="0" max="${max}"`);
  const sel = (k, t, o) => `<label>${t}<select name="${k}">${o.map(y => `<option ${d[k] === y ? "selected" : ""}>${y}</option>`).join("")}</select></label>`;
  return `<section class="ancho encab"><a class="volver" href="#/portal/propiedades">${ico("atras", 16)} Mis propiedades</a><h1>${x?.estado === "borrador" ? "Completar propiedad" : x ? "Editar propiedad" : "Cargar propiedad"}</h1><p>${x?.estado === "rechazada" ? `Para corregir: ${esc(x.motivo)}` : "La revisamos antes de publicarla. En la página se ven tu nombre y tu teléfono."}</p></section>
<form class="ancho carga" data-f="carga"><fieldset><legend>Operación</legend><div class="opcs">${Object.entries({ venta: "Venta", alquiler: "Alquiler" }).map(([k, t]) => `<label class="opc"><input type="radio" name="operacion" value="${k}" ${d.operacion === k ? "checked" : ""}><span><b>${tilde()}${t}</b></span></label>`).join("")}</div></fieldset>
<div class="campos">${sel("tipo", "Tipo de propiedad", TIPOS)}<label><span id="et-precio">${PRECIO[d.operacion]}</span><input name="precio" data-precio inputmode="numeric" autocomplete="off" required value="${miles(d.precio)}"></label>
${campo("titulo", "Título", 'required minlength="5" maxlength="120" placeholder="Ej.: Casa con patio en Villa Morra"').replace("<label>", '<label class="ancho2">')}
${sel("departamento", "Departamento", DEPTOS)}${campo("ciudad", "Ciudad", 'required minlength="2" maxlength="80"')}${campo("barrio", "Barrio, opcional", 'maxlength="120"')}${num("dormitorios", "Dormitorios", 99)}${num("banos", "Baños", 99)}${num("cocheras", "Cocheras", 99)}${num("m2", "Metros construidos", 1e7)}${num("terreno", "Metros de terreno", 1e9)}</div>
<fieldset><legend>Características</legend><div class="car-c">${CARACTERISTICAS.map(c => `<label class="chk"><input type="checkbox" name="caracteristicas" value="${c}" ${d.caracteristicas.includes(c) ? "checked" : ""}><span>${tilde()}</span>${c}</label>`).join("")}</div></fieldset>
<label>Descripción<textarea name="descripcion" rows="6" required minlength="20" maxlength="3000">${v("descripcion")}</textarea></label>
<section aria-label="Fotos"><h2>Fotos</h2><p>Hasta ${MAX_FOTOS}, en JPG, PNG o WEBP. La primera es la portada.</p><div id="fotos-c">${fotos()}</div><label class="btn li sube">${ico("subir")} Agregar fotos<input type="file" name="archivos" accept="image/jpeg,image/png,image/webp" multiple></label></section>
<section aria-label="Ubicación en el mapa"><h2>Ubicación en el mapa</h2><p>Tocá el mapa para marcarla. Es opcional y alcanza con un punto aproximado.</p><div class="mapa" id="mapa-p" role="region" aria-label="Mapa para marcar la ubicación"><p class="mapa-c">Cargando mapa</p></div><div class="fila"><button type="button" class="btn li" data-a="miubic">Usar mi ubicación</button><button type="button" class="btn li" id="sin-punto" data-a="sinpunto" ${d.lat ? "" : "hidden"}>Quitar el punto</button></div></section>
${campo("video_url", "Link del video, opcional", 'type="url" maxlength="500" placeholder="https://"')}
<p role="alert" class="acc-e"></p><div class="fila"><button class="btn am">Enviar para revisión</button><a class="btn li" href="#/portal/propiedades">Volver sin enviar</a></div></form>`;
}
const fotos = () => { const l = E.d.fotos; return `${l.length ? `<ul class="fotos-l">${l.map((f, i) => `<li><img src="${esc(mini(f))}" alt="Foto ${i + 1}"><div>${i ? `<button type="button" data-a="fportada" data-i="${i}">Usar de portada</button>` : "<span>Portada</span>"}<button type="button" data-a="fquitar" data-i="${i}" aria-label="Quitar la foto ${i + 1}">Quitar</button></div></li>`).join("")}</ul>` : ""}<p class="nota" role="status">${subiendo ? `Subiendo ${subiendo === 1 ? "1 foto" : subiendo + " fotos"}` : ""}</p>`; };
const pintarFotos = () => { const c = $("#fotos-c"); if (c) c.innerHTML = fotos(); };
export const quitarFoto = i => { E.d.fotos.splice(i, 1); pintarFotos(); };
export const portada = i => { E.d.fotos.unshift(...E.d.fotos.splice(i, 1)); pintarFotos(); };
export async function subirFotos(input) {
  const mia = E, err = t => { const p = $("[data-f=carga] .acc-e"); if (p) p.textContent = t; }; let l = [...input.files]; input.value = ""; err("");
  const malas = l.filter(f => !["image/jpeg", "image/png", "image/webp"].includes(f.type) || f.size > MAX_PESO); l = l.filter(f => !malas.includes(f));
  const lugar = MAX_FOTOS - mia.d.fotos.length - subiendo, sobran = Math.max(0, l.length - lugar); l = l.slice(0, Math.max(0, lugar));
  const avisos = [malas.length && `No subimos ${malas.map(f => f.name).join(", ")}: tiene que ser JPG, PNG o WEBP de hasta 25 MB.`, sobran && `Se pueden cargar hasta ${MAX_FOTOS} fotos.`].filter(Boolean); if (avisos.length) err(avisos.join(" "));
  subiendo += l.length; pintarFotos();
  while (l.length) { // de a una, para no trabar conexiones lentas
    const f = l.shift(), c = new FormData; c.append("file", f);
    try { const r = await pedir("POST", c, "/foto"); mia.d.fotos.push(r); subiendo--; }
    catch (e) { subiendo -= l.length + 1; pintarFotos(); if (!vencida(e)) err(`No se pudo subir ${f.name}. ${e.message}`); return; }
    pintarFotos();
  }
}
/** Se llama en cada cambio: lo cargado queda en E aunque la página se redibuje. */
export function tomar(f) {
  if (!E) return; const d = new FormData(f);
  for (const k of ["operacion", "tipo", "titulo", "departamento", "ciudad", "barrio", "dormitorios", "banos", "cocheras", "m2", "terreno", "descripcion", "video_url"]) E.d[k] = d.get(k);
  E.d.precio = digitos(d.get("precio")); E.d.caracteristicas = d.getAll("caracteristicas"); $("#et-precio").textContent = PRECIO[E.d.operacion];
}
const marcarPunto = p => { E.d.lng = p ? p[0] : null; E.d.lat = p ? p[1] : null; const b = $("#sin-punto"); if (b) b.hidden = !p; };
export async function montar() {
  const h = $("#mapa-p"); if (!h) return; poner = null;
  poner = await mapaPunto(h, E.d.lat ? [E.d.lng, E.d.lat] : null, marcarPunto);
  if (!poner && h.isConnected) h.innerHTML = `<p class="mapa-c">No pudimos mostrar el mapa. Podés enviarla sin el punto.</p>`;
}
export const sinPunto = () => { poner?.(null); marcarPunto(null); };
export function miUbicacion(b) {
  if (!navigator.geolocation) return toast("No pudimos usar tu ubicación"); b.disabled = true;
  navigator.geolocation.getCurrentPosition(q => { b.disabled = false; const p = [+q.coords.longitude.toFixed(6), +q.coords.latitude.toFixed(6)]; marcarPunto(p); poner?.(p, true); },
    e => { b.disabled = false; toast(e.code === 1 ? "Permití el acceso a tu ubicación en el navegador" : "No pudimos encontrar tu ubicación"); }, { timeout: 10000, maximumAge: 60000 });
}
export async function enviar(f) {
  tomar(f); const b = f.querySelector("button.btn.am"), err = f.querySelector(".acc-e"), d = E.d, n = k => Number(d[k]) || 0, falla = t => { err.textContent = t; err.scrollIntoView({ block: "center" }); }; if (b.disabled) return;
  if (subiendo) return falla("Esperá a que terminen de subir las fotos."); if (!d.fotos.length) return falla("Subí al menos una foto.");
  err.textContent = ""; b.disabled = true; b.textContent = "Enviando";
  const datos = { titulo: d.titulo.trim(), descripcion: d.descripcion.trim(), tipo: d.tipo, operacion: d.operacion, precio: n("precio"), departamento: d.departamento, ciudad: d.ciudad.trim(), barrio: d.barrio.trim(), m2: n("m2") || null, terreno: n("terreno") || null, dormitorios: n("dormitorios"), banos: n("banos"), cocheras: n("cocheras"), caracteristicas: d.caracteristicas, lat: d.lat, lng: d.lng, video_url: d.video_url?.trim() || null, fotos: d.fotos };
  try { await pedir("POST", { id: E.id || null, datos }, "/publicaciones"); E = null; reintentar(); toast("Propiedad enviada para revisión"); location.hash = "#/portal/propiedades"; }
  catch (e) { if (vencida(e)) return; falla(e.message); b.disabled = false; b.textContent = "Enviar para revisión"; }
}
