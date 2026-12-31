/* El panel del broker: la cuenta de la inmobiliaria crea las cuentas de sus agentes, ve lo de cada uno y qué hizo (receta 914 del ERP).
   Lo que cargan los agentes también pasa por la revisión de Muller Home. */
import { esc, $, ico, modal, toast, hace } from "./nucleo.js";
import { pedir, reintentar, vencida } from "./portal.js"; import { celular } from "./erp.js"; import { noHay } from "./publico.js";
import * as M from "./publicar.js"; import * as N from "./panel.js"; import * as R from "./reservar.js";
let D = null, L = null, mensaje = "";
const mini = f => f.src.replace(/-\d+\.webp$/, `-${f.anchos[0]}.webp`);
const verLogo = () => `${L ? `<span class="logo"><img src="${esc(mini(L))}" alt="Logo actual"></span>` : ""}<label class="btn li sube">${ico("subir")} ${L ? "Cambiar logo" : "Subir logo"}<input type="file" name="logo" accept="image/jpeg,image/png,image/webp"></label>${L ? `<button type="button" class="btn li" data-a="quitarlogo">Quitar logo</button>` : ""}`;
const n = (l, uno, varios) => `${l} ${l === 1 ? uno : varios}`;
const dia = f => { const d = new Date(f), p = x => String(x).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
const ingreso = x => x.activo ? x.ultimo_acceso ? `Último ingreso: ${hace(dia(x.ultimo_acceso)).toLowerCase()}` : "Todavía no ingresó" : "Sin acceso";
/** Lo de un agente: { publicaciones, contactos, mensajes, solicitudes } */
const suyo = (D, id) => Object.fromEntries(["publicaciones", "contactos", "mensajes", "solicitudes"].map(k => [k, D[k].filter(x => x.agente_id === id)]));
const numeros = (D, x) => { const s = suyo(D, x.id), sin = s.mensajes.filter(m => !m.leido).length; return `${n(s.publicaciones.filter(p => p.en_web).length, "propiedad", "propiedades")} en la página, ${n(s.contactos.length, "cliente", "clientes")}${sin ? `, ${n(sin, "mensaje", "mensajes")} sin leer` : ""}`; };
export const filas = (D, l) => `<ul class="arch sols equipo-m">${l.map(x => `<li><a href="#/portal/equipo/${x.id}"><span class="nom"><b>${esc(x.nombre)}</b><small>${numeros(D, x)}</small><small>${ingreso(x)}</small></span><span class="ver-m">Ver ${ico("flecha", 16)}</span></a></li>`).join("")}</ul>`;
/** "Todos", la cuenta principal o un agente, en las listas del broker. */
export const elegido = q => q?.get("agente") || "";
export const deAgente = (l, a) => a ? l.filter(x => a === "propias" ? !x.agente_id : x.agente_id === a) : l;
export const filtro = (D, sub, a, propias = true) => D.agentes?.length ? `<label class="buscar-p">Agente<select data-agente="${sub}"><option value="">Todo el equipo</option>${propias ? `<option value="propias" ${a === "propias" ? "selected" : ""}>Solo la cuenta principal</option>` : ""}${D.agentes.filter(x => x.activo || x.id === a).map(x => `<option value="${x.id}" ${x.id === a ? "selected" : ""}>${esc(x.nombre)}</option>`).join("")}</select></label>` : "";

/* ---------- Actividad ---------- */
const HIZO = { ingreso: "Ingresó a su cuenta", propiedad_cargada: "Mandó una propiedad a revisión", propiedad_editada: "Editó una propiedad", propiedad_retirada: "Retiró una propiedad", propiedad_aprobada: "Propiedad publicada", propiedad_rechazada: "Propiedad para corregir",
  produccion_pedida: "Pidió una producción", produccion_pago_enviado: "Mandó el comprobante de una producción", produccion_confirmada: "Producción confirmada", produccion_rechazada: "Producción rechazada", produccion_cancelada: "Canceló una producción",
  cliente_nuevo: "Agregó un cliente", cliente_editado: "Editó un cliente", cliente_seguimiento: "Pasó un cliente a En seguimiento", cliente_cerrado: "Pasó un cliente a Cerrado", cliente_borrado: "Eliminó un cliente", mensaje_nuevo: "Llegó un mensaje", mensaje_leido: "Marcó un mensaje como leído",
  agente_nuevo: "Se sumó al equipo", agente_alta: "Recuperó el acceso", agente_baja: "Quedó sin acceso" };
const hora = f => { const d = new Date(f); return `${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`; };
const hecho = x => { const quien = x.autor || (x.tipo === "mensaje_nuevo" ? "Desde la página" : "Muller Home"), de = x.agente && x.agente !== quien && x.agente !== x.detalle ? `. Agente: ${x.agente}` : "";
  return `<li><time datetime="${x.fecha}">${hora(x.fecha)}</time><span class="nom"><b>${HIZO[x.tipo] || "Hizo un cambio"}${x.detalle ? `: ${esc(x.detalle)}` : ""}</b><small>${esc(quien + de)}</small></span></li>`; };
let A = null;
/** Se dibuja vacía y se completa sola: la actividad se pide aparte, para que el panel no espere. */
export const actividadDe = (id = "", titulo = "") => `<section class="bloque" id="activ" data-id="${id}">${titulo ? `<h2>${titulo}</h2>` : ""}<div role="status"><p>Cargando actividad</p></div></section>`;
export const actividad = (D, q) => { const a = elegido(q); return `<section class="encab"><h1>Actividad</h1><p>Lo que hizo cada integrante de tu equipo y cuándo.</p></section>${filtro(D, "actividad", a, false)}${actividadDe(D.agentes.some(x => x.id === a) ? a : "")}`; };
function dibujarActividad(c) {
  let ultimo = ""; const dias = []; for (const x of A.l) { const d = dia(x.fecha); if (d !== ultimo) dias.push([ultimo = d, []]); dias.at(-1)[1].push(x); }
  c.innerHTML = A.l.length ? `${dias.map(([d, l]) => `<h3>${hace(d)}</h3><ul class="arch activ">${l.map(hecho).join("")}</ul>`).join("")}${A.mas ? `<button class="btn li" data-a="masactividad">Ver más</button>` : ""}` : "<p>Todavía no hay actividad. Desde ahora, todo lo que haga el equipo aparece acá.</p>";
}
async function traerActividad() {
  const s = $("#activ"), c = s && $("div", s), mia = A; if (!c) return;
  try { const l = await pedir("GET", null, `/equipo?${new URLSearchParams({ ...(mia.id ? { agente: mia.id } : {}), ...(mia.l.length ? { antes: mia.l.at(-1).id } : {}) })}`); if (A !== mia || !c.isConnected) return; mia.l.push(...l); mia.mas = l.length === 30; dibujarActividad(c); }
  catch (e) { if (vencida(e) || !c.isConnected) return; if (mia.l.length) toast(e.message); else c.innerHTML = `<p>No pudimos cargar la actividad.</p><button class="btn li" data-a="masactividad">Reintentar</button>`; }
}
export async function masActividad(b) { if (b.disabled) return; b.disabled = true; await traerActividad(); if (b.isConnected) b.disabled = false; }
export const montar = () => { const s = $("#activ"); if (s) { A = { id: s.dataset.id, l: [], mas: false }; traerActividad(); } };

/* ---------- Un agente, visto por el broker ---------- */
export function agente(D, id) {
  const x = D.agentes.find(a => a.id === id); if (!x) return noHay("No encontramos a ese agente", "portal/equipo", "Volver a mi equipo");
  const s = suyo(D, id), T = 4, tel = celular(x.telefono), cifra = (t, c, sub) => `<a class="cifra" href="#/portal/${sub}?agente=${id}"><b>${t}</b><strong class="${c ? "" : "cero"}">${c}</strong><i>Ver ${ico("flecha", 16)}</i></a>`;
  const bloque = (t, l, f, sub) => l.length ? `<section class="bloque"><h2>${t}</h2>${f(l.slice(0, T))}${l.length > T ? `<a class="enl" href="#/portal/${sub}?agente=${id}">Ver ${sub === "propiedades" || sub === "solicitudes" ? "las" : "los"} ${l.length}</a>` : ""}</section>` : "";
  return `<section class="encab gal-h"><div><a class="volver" href="#/portal/equipo">${ico("atras", 16)} Mi equipo</a><h1>${esc(x.nombre)}</h1><p>${esc([x.telefono, x.email].filter(Boolean).join(". "))}</p><p>${ingreso(x)}</p></div><div class="fila">${tel ? `<a class="btn li" href="https://wa.me/${tel}" target="_blank" rel="noopener">WhatsApp</a>` : ""}<button class="btn li" data-a="agente" data-id="${id}">${x.activo ? "Editar" : "Volver a dar acceso"}</button></div></section>
<div class="cifras-p">${cifra("En la página", s.publicaciones.filter(p => p.en_web).length, "propiedades")}${cifra("Esperan aprobación", s.publicaciones.filter(p => p.estado === "pendiente").length, "propiedades")}${cifra("Clientes", s.contactos.length, "clientes")}${cifra("Mensajes sin leer", s.mensajes.filter(m => !m.leido).length, "mensajes")}</div>
${bloque("Propiedades", s.publicaciones, M.filas, "propiedades")}${bloque("Producciones", s.solicitudes, l => `<ul class="arch sols">${l.map(R.fila).join("")}</ul>`, "solicitudes")}${bloque("Clientes", s.contactos, N.filasClientes, "clientes")}${bloque("Mensajes", s.mensajes, N.filasMensajes, "mensajes")}${actividadDe(id, "Actividad")}`;
}

export function pagina(d) {
  if (D !== d) { D = d; L = d.perfil.logo || null; }
  const a = d.agentes || [], activos = a.filter(x => x.activo).length, cupo = d.cupo || 20;
  return `<section class="encab gal-h"><div><h1>Mi equipo</h1><p>${a.length ? "Cada agente entra con su cuenta y ve solo lo suyo. Vos ves las propiedades, los clientes, los mensajes y la actividad de todos." : "Todavía no agregaste agentes. Cada uno entra con su cuenta y maneja sus propiedades y clientes. Vos ves lo de todos."}</p><p class="cifras">${activos} de ${cupo} agentes</p></div>${activos < cupo ? `<button class="btn am" data-a="agente">${ico("mas")} Agregar agente</button>` : ""}</section>${activos < cupo ? "" : `<p class="aviso-p"><span>Tu equipo está completo. Para sumar a alguien, quitale el acceso a un agente${cupo < 20 ? " o pedinos más lugares" : ""}.</span></p>`}
${filas(d, a)}`;
}
/** Lo que se ve en Inmobiliarias asociadas. Va en Mi perfil. */
export function perfil(d) {
  if (D !== d) { D = d; L = d.perfil.logo || null; }
  return `<form class="carga corta" data-f="perfil"><h2>Perfil público</h2><p>${d.perfil.asociada ? "Se ve en Inmobiliarias asociadas." : "Todavía no figurás en Inmobiliarias asociadas. Completalo: Muller Home lo revisa y lo activa."}</p><div class="fila" id="logo-c">${verLogo()}</div><label>Descripción<textarea name="descripcion" rows="4" maxlength="600" placeholder="Qué zonas trabajan y qué tipo de propiedades">${esc(d.perfil.descripcion || "")}</textarea></label><p role="alert" class="acc-e"></p><button class="btn vi">Guardar perfil</button></form>`;
}
const dibujarLogo = () => { const c = $("#logo-c"); if (c) c.innerHTML = verLogo(); };
export const quitarLogo = () => { L = null; dibujarLogo(); };
export async function subirLogo(i) {
  const f = i.files[0], err = $("[data-f=perfil] .acc-e"); if (!f) return; err.textContent = ""; toast("Subiendo logo");
  try { const c = new FormData; c.append("file", f); L = await pedir("POST", c, "/foto"); dibujarLogo(); toast("Logo listo. Guardá el perfil para que quede."); }
  catch (e) { if (!vencida(e)) err.textContent = e.message; i.value = ""; }
}
export async function guardarPerfil(f) {
  const b = f.querySelector("button.vi"), err = f.querySelector(".acc-e"); if (b.disabled) return; b.disabled = true; err.textContent = "";
  try { const p = { descripcion: f.descripcion.value.trim(), logo: L }; await pedir("PUT", p, "/equipo"); Object.assign(D.perfil, p); toast("Perfil guardado"); }
  catch (e) { if (vencida(e)) return; err.textContent = e.message; }
  b.disabled = false;
}
export function fichaAgente(id, d) {
  if (D !== d) { D = d; L = d.perfil.logo || null; }
  const x = D.agentes.find(a => a.id === id), v = k => esc(x?.[k] || "");
  modal(`<form class="caja" data-f="agente" data-id="${v("id")}"><button type="button" class="cerrar" data-a="cerrar" aria-label="Cerrar">${ico("x")}</button><h2>${!x ? "Agregar agente" : x.activo ? "Editar agente" : "Volver a dar acceso"}</h2><p>${!x ? "Le creamos una cuenta y una contraseña para que se la pases." : x.activo ? "Su nombre y teléfono se ven en las propiedades que publica." : "Se genera una contraseña nueva. Las propiedades que pasaron a tu cuenta quedan en tu cuenta."}</p>
<label>Nombre y apellido<input name="nombre" required minlength="2" maxlength="120" value="${v("nombre")}"></label><label>Correo electrónico<input type="email" name="email" required maxlength="160" value="${v("email")}"></label><label>Teléfono<input type="tel" name="telefono" required minlength="6" maxlength="30" value="${v("telefono")}"></label><p role="alert" class="acc-e"></p>
<button class="btn am">${!x ? "Crear cuenta" : x.activo ? "Guardar" : "Dar acceso"}</button>${x?.activo ? `<button class="btn li" value="clave">Generar otra contraseña</button><button type="button" class="btn li" data-a="quitaragente" data-id="${x.id}">Quitar acceso</button>` : ""}</form>`);
}
export async function guardarAgente(f, boton, repintar) {
  const x = D.agentes.find(a => a.id === f.dataset.id), b = boton || f.querySelector(".am"), err = f.querySelector(".acc-e"), clave_nueva = b.value === "clave" || !!x && !x.activo; if (b.disabled) return;
  if (b.value === "clave" && !confirm("La contraseña actual deja de funcionar. ¿Generar otra?")) return;
  const p = { nombre: f.nombre.value.trim(), email: f.email.value.trim(), telefono: f.telefono.value.trim() }; b.disabled = true; err.textContent = "";
  try {
    const r = await pedir("POST", x ? { id: x.id, ...p, clave_nueva } : p, "/equipo"); reintentar();
    if (r.clave) {
      mensaje = `Hola ${p.nombre}, ya tenés tu cuenta de ${D.cliente} en Muller Home para cargar tus propiedades.\n${location.origin}${location.pathname}#/acceso\nCorreo: ${p.email}\nContraseña: ${r.clave}`;
      modal(`<div class="caja"><h2>Cuenta lista</h2><p>La contraseña se muestra solo ahora. Copiá el mensaje y mandáselo.</p><pre class="copia">${esc(mensaje)}</pre><button class="btn am" data-a="copiar">Copiar mensaje</button><button class="btn li" data-a="cerrar">Listo</button></div>`);
    } else { $("#modal").close(); toast("Agente guardado"); }
    repintar();
  } catch (e) { if (vencida(e)) return $("#modal").close(); err.textContent = e.message; b.disabled = false; }
}
export const copiar = () => navigator.clipboard.writeText(mensaje).then(() => toast("Mensaje copiado"), () => toast("No se pudo copiar. Seleccioná el texto."));
export async function quitar(id, b, repintar) {
  const x = D.agentes.find(a => a.id === id); if (b.disabled || !confirm(`¿Quitarle el acceso a ${x.nombre}? Sus propiedades pasan a tu cuenta y siguen publicadas.`)) return; b.disabled = true;
  try { await pedir("DELETE", { id }, "/equipo"); reintentar(); $("#modal").close(); toast("Acceso quitado"); repintar(); } catch (e) { if (vencida(e)) return $("#modal").close(); toast(e.message); b.disabled = false; }
}
