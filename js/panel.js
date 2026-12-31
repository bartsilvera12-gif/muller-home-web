/* El panel de la cuenta: menú, resumen, clientes, mensajes y perfil. Lo dibuja js/portal.js con los datos que trae el ERP. */
import { esc, $, ico, modal, toast, fecha } from "./nucleo.js";
import { AGENTES } from "./datos.js"; import { celular } from "./erp.js";
import { pedir, reintentar, vencida } from "./portal.js"; import * as Q from "./equipo.js"; import * as R from "./reservar.js";
const TIPO = { busca: "Busca propiedad", dueno: "Dueño particular", agente: "Agente independiente", inmobiliaria: "Inmobiliaria" };
const iniciales = n => n.split(/\s+/).filter(Boolean).slice(0, 2).map(x => x[0].toUpperCase()).join("");
const sinLeer = D => D.mensajes.filter(m => !m.leido).length;
/** [ruta, texto, ícono, número] · La primera es la que se abre al entrar. */
export const secciones = D => D.tipo === "busca" ? [["guardadas", "Favoritos", "corazon"], ...(D.plan || D.entregas.length ? [["entregas", "Mis entregas", "bajar"]] : []), ["perfil", "Mi perfil", "persona"]]
  : [["resumen", "Resumen", "tablero"], ["propiedades", "Mis propiedades", "casa"], ["solicitudes", "Mis solicitudes", "agenda"], ["entregas", "Mis entregas", "bajar"], ...(D.tipo === "inmobiliaria" ? [["equipo", "Mi equipo", "personas"], ["actividad", "Actividad", "reloj"]] : []),
    ["clientes", "Clientes", "libreta"], ["mensajes", "Mensajes", "sobre", sinLeer(D)], ["guardadas", "Favoritos", "corazon"], ["perfil", "Mi perfil", "persona"]];
const ES_DE = { cargar: "propiedades", galeria: "entregas" };
const publico = D => D.codigo && AGENTES[D.codigo] && !AGENTES[D.codigo].particular ? `#/inmobiliaria/${D.codigo}` : "";
export function marco(D, sub, html, franja) {
  const s = secciones(D), en = ES_DE[sub] || sub || s[0][0], enlaces = s.map(([k, t, i, n]) => `<a href="#/portal/${k}" ${k === en ? 'aria-current="page"' : ""}>${ico(i)}<span>${t}</span>${n ? `<b aria-label="${n} sin leer">${n}</b>` : ""}</a>`).join("");
  const quiero = D.tipo === "busca" ? "" : `<a class="btn am" href="#/portal/publicar" ${sub === "publicar" ? 'aria-current="page"' : ""}>${ico("mas")} Quiero publicar</a>`, pub = publico(D);
  return `<header class="cab"><a class="placa" href="#/portal" aria-label="Mi cuenta"><img src="marca/imagotipo-horizontal.svg" alt="Muller Home" width="184" height="54"></a><nav id="nav" class="nav-p" aria-label="Mi cuenta">${enlaces}<a href="#/">${ico("lupa")}<span>Ver propiedades</span></a><a href="#/acceso" data-a="salir">${ico("salir")}<span>Salir</span></a></nav><div class="cab-acc"><a class="cab-link" href="#/">Ver propiedades</a><a class="cab-link" href="#/acceso" data-a="salir">Salir</a>${quiero}<button class="hamb" data-a="menu" aria-expanded="false" aria-controls="nav" aria-label="Abrir menú">${ico("menu", 26)}</button></div></header>
<div class="panel"><aside><div class="quien"><span class="ini" aria-hidden="true">${esc(iniciales(D.cliente))}</span><div><strong>${esc(D.cliente)}</strong><small>${D.inmobiliaria ? `Agente de ${esc(D.inmobiliaria)}` : D.tipo === "inmobiliaria" ? "Inmobiliaria, cuenta principal" : TIPO[D.tipo]}</small></div>${pub ? `<a class="enl" href="${pub}">Ver mi perfil público</a>` : ""}</div><nav aria-label="Secciones de mi cuenta">${enlaces}</nav></aside><main id="contenido" tabindex="-1" class="portal">${html}</main></div>${franja}`;
}

/* ---------- Resumen ---------- */
const n = (l, uno, varios) => `${l} ${l === 1 ? uno : varios}`;
export function resumen(D) {
  const p = D.publicaciones, cuantas = f => p.filter(f).length, viva = x => x.estado !== "retirada";
  const falta = p.filter(x => x.estado === "borrador" || x.estado === "rechazada").length, revision = cuantas(x => x.estado === "pendiente");
  const C = [["En la página", cuantas(x => x.en_web), "Las ve cualquiera que entre a Muller Home.", "Ver", "vi"], ["Esperan aprobación", revision, "Las está revisando Muller Home.", "Ver"], ["Sin terminar", falta, "Les faltan fotos o hay algo para corregir.", falta ? "Completar" : "Ver"], ["Retiradas", cuantas(x => !viva(x)), "Fuera de la página. Siguen guardadas.", "Ver"]];
  const s = D.solicitudes.filter(x => ["a_cotizar", "pago_pendiente", "pago_enviado"].includes(x.estado) || x.estado === "confirmada" && Date.parse(x.fin) > Date.now()), m = sinLeer(D);
  return `<section class="encab"><h1>Resumen</h1><p>${[D.tipo === "inmobiliaria" && n(D.agentes.filter(a => a.activo).length, "agente", "agentes"), n(cuantas(viva), "propiedad", "propiedades"), D.contactos.length && n(D.contactos.length, "cliente", "clientes")].filter(Boolean).join(", ")}</p></section>
<div class="cifras-p">${C.map(([t, c, d, v, k]) => `<a class="cifra ${k || ""}" href="#/portal/propiedades"><b>${t}</b><strong class="${c ? "" : "cero"}">${c}</strong><span>${d}</span><i>${v} ${ico("flecha", 16)}</i></a>`).join("")}</div>
${m ? `<p class="aviso-p"><span>Tenés ${n(m, "mensaje sin leer", "mensajes sin leer")}.</span><a class="enl" href="#/portal/mensajes">Ver mensajes</a></p>` : ""}
${D.agentes?.some(a => a.activo) ? `<section class="bloque"><h2>Tu equipo</h2>${Q.filas(D, D.agentes.filter(a => a.activo).slice(0, 5))}<div class="fila enl-f"><a class="enl" href="#/portal/equipo">Ver todo el equipo</a><a class="enl" href="#/portal/actividad">Ver actividad</a></div></section>` : ""}
${s.length ? `<section class="bloque"><h2>Tus producciones</h2><ul class="arch sols">${s.slice(0, 4).map(R.fila).join("")}</ul></section>` : ""}
<section class="bloque"><h2>Accesos rápidos</h2><div class="fila"><a class="btn am" href="#/portal/publicar">${ico("mas")} Quiero publicar</a>${D.tipo === "inmobiliaria" ? `<button class="btn li" data-a="agente">${ico("personas")} Agregar agente</button>` : ""}<button class="btn li" data-a="cliente">${ico("libreta")} Agregar cliente</button><a class="btn li" href="#/portal/entregas">${ico("bajar")} Mis entregas</a></div></section>`;
}

/* ---------- Clientes ---------- */
const ESTADO = { nuevo: ["Nuevo", "pendiente"], seguimiento: ["En seguimiento", ""], cerrado: ["Cerrado", "aprobada"] };
let D = null, busca = "", ag = "";
const wa = (tel, t) => celular(tel) ? `<a class="btn li" href="https://wa.me/${celular(tel)}" target="_blank" rel="noopener">${t}</a>` : "";
const plano = s => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const listaClientes = () => { const l = Q.deAgente(D.contactos, ag).filter(x => plano([x.nombre, x.telefono, x.email, x.nota].join(" ")).includes(plano(busca))); return l.length ? filasClientes(l) : !D.contactos.length ? "" : busca ? "<p>Ningún cliente coincide con la búsqueda.</p>" : "<p>Todavía no tiene clientes.</p>"; };
export const filasClientes = l => `<ul class="arch gente">${l.map(x => `<li><span class="nom"><b>${esc(x.nombre)}</b><small>${esc([x.telefono, x.email].filter(Boolean).join(". ") || "Sin datos de contacto")}${x.agente ? `. Agente: ${esc(x.agente)}` : ""}</small>${x.nota ? `<small>${esc(x.nota)}</small>` : ""}</span><span class="estado-m ${ESTADO[x.estado][1]}">${ESTADO[x.estado][0]}</span><div class="fila">${wa(x.telefono, "WhatsApp")}<button class="btn li" data-a="cliente" data-id="${x.id}">Editar</button></div></li>`).join("")}</ul>`;
export function clientes(d, q) {
  D = d; busca = ""; ag = Q.elegido(q);
  return `<section class="encab gal-h"><div><h1>Clientes</h1><p>${d.contactos.length ? "Las personas interesadas en tus propiedades y en qué están." : "Anotá a tus interesados y seguilos desde acá. También podés sumarlos desde un mensaje."}</p></div><button class="btn am" data-a="cliente">${ico("mas")} Agregar cliente</button></section>${Q.filtro(d, "clientes", ag)}${d.contactos.length > 6 ? `<label class="buscar-p">Buscar<input type="search" data-cli placeholder="Nombre, teléfono o nota"></label>` : ""}<div id="cli-l">${listaClientes()}</div>`;
}
export const buscar = t => { busca = t; $("#cli-l").innerHTML = listaClientes(); };
export function fichaCliente(d, id, de = "") {
  D = d; const m = D.mensajes.find(y => y.id === de), x = D.contactos.find(y => y.id === id) || (m ? { nombre: m.nombre, telefono: m.telefono, nota: `Le interesa ${[m.codigo, m.titulo].filter(Boolean).join(": ")}`, estado: "nuevo" } : { estado: "nuevo" }), v = k => esc(x[k] || "");
  modal(`<form class="caja" data-f="cliente" data-id="${v("id")}"><button type="button" class="cerrar" data-a="cerrar" aria-label="Cerrar">${ico("x")}</button><h2>${x.id ? "Editar cliente" : "Agregar cliente"}</h2><label>Nombre<input name="nombre" required minlength="2" maxlength="120" value="${v("nombre")}"></label><label>Teléfono<input type="tel" name="telefono" maxlength="30" value="${v("telefono")}"></label><label>Correo electrónico, opcional<input type="email" name="email" maxlength="160" value="${v("email")}"></label>
<label>Estado<select name="estado">${Object.entries(ESTADO).map(([k, [t]]) => `<option value="${k}" ${x.estado === k ? "selected" : ""}>${t}</option>`).join("")}</select></label><label>Notas<textarea name="nota" rows="3" maxlength="1000" placeholder="Qué busca, zona, presupuesto">${v("nota")}</textarea></label><p role="alert" class="acc-e"></p><button class="btn am">Guardar</button>${x.id ? `<button type="button" class="btn li" data-a="borrarcliente" data-id="${x.id}">Eliminar</button>` : ""}</form>`);
}
export async function guardarCliente(f, repintar) {
  const b = $(".am", f), err = $(".acc-e", f), t = k => f.elements[k].value.trim(); if (b.disabled) return; b.disabled = true; err.textContent = "";
  try { await pedir("POST", { accion: "contacto", id: f.dataset.id || null, nombre: t("nombre"), telefono: t("telefono"), email: t("email"), nota: t("nota"), estado: t("estado") }, "/gestion"); reintentar(); $("#modal").close(); toast("Cliente guardado"); repintar(); }
  catch (e) { if (vencida(e)) return $("#modal").close(); err.textContent = e.message; b.disabled = false; }
}
export async function borrarCliente(id, b, repintar) {
  if (b.disabled || !confirm("¿Eliminar este cliente de tu lista?")) return; b.disabled = true;
  try { await pedir("POST", { accion: "borrar_contacto", id }, "/gestion"); reintentar(); $("#modal").close(); toast("Cliente eliminado"); repintar(); } catch (e) { if (vencida(e)) return $("#modal").close(); toast(e.message); b.disabled = false; }
}

/* ---------- Mensajes ---------- */
export const mensajes = (d, q) => { const a = Q.elegido(q), l = Q.deAgente(d.mensajes, a); return `<section class="encab"><h1>Mensajes</h1><p>${d.mensajes.length ? "Las personas que pidieron visitar tus propiedades." : "Todavía no tenés mensajes. Cuando alguien pida visitar una de tus propiedades, aparece acá."}</p></section>${Q.filtro(d, "mensajes", a)}${l.length ? filasMensajes(l) : a ? "<p>Todavía no tiene mensajes.</p>" : ""}`; };
export const filasMensajes = l => `<ul class="arch gente">${l.map(m => `<li class="${m.leido ? "" : "nuevo"}"><span class="nom"><b>${esc(m.nombre)}</b><small>${fecha(m.fecha.slice(0, 10))}. ${esc([m.codigo, m.titulo].filter(Boolean).join(": "))}${m.agente ? `. Agente: ${esc(m.agente)}` : ""}</small>${m.detalle ? `<span class="msj">${esc(m.detalle)}</span>` : ""}<small>${esc(m.telefono)}</small></span><div class="fila">${wa(m.telefono, "Responder por WhatsApp")}<button class="btn li" data-a="cliente" data-de="${m.id}">Guardar como cliente</button><button class="enl" data-a="leido" data-id="${m.id}" data-v="${m.leido ? "" : 1}">${m.leido ? "Marcar sin leer" : "Marcar leído"}</button></div></li>`).join("")}</ul>`;
export async function leido(d, id, si, b, repintar) {
  if (b.disabled) return; b.disabled = true;
  try { await pedir("POST", { accion: "leido", id, leido: si }, "/gestion"); d.mensajes.find(m => m.id === id).leido = si; repintar(); } catch (e) { if (vencida(e)) return; toast(e.message); b.disabled = false; }
}

/* ---------- Mi perfil ---------- */
export const perfil = d => `<section class="encab"><h1>Mi perfil</h1><p>${d.tipo === "busca" ? "Tus datos de contacto." : "Tu nombre y tu teléfono se ven en las propiedades que publicás."}</p>${d.inmobiliaria ? `<p>Sos agente de <strong>${esc(d.inmobiliaria)}</strong>, que ve tus propiedades, clientes, mensajes y actividad.</p>` : ""}</section>
<form class="carga corta" data-f="datos"><label>${d.tipo === "inmobiliaria" ? "Nombre de la inmobiliaria" : "Nombre y apellido"}<input name="nombre" required minlength="2" maxlength="120" value="${esc(d.cliente)}"></label><label>Teléfono<input type="tel" name="telefono" required minlength="6" maxlength="30" value="${esc(d.telefono || "")}"></label><label>Correo electrónico<input value="${esc(d.email)}" disabled></label><p class="nota">Con este correo ingresás. Para cambiarlo, escribinos.</p><p role="alert" class="acc-e"></p><button class="btn vi">Guardar datos</button></form>${d.tipo === "inmobiliaria" ? Q.perfil(d) : ""}`;
export async function guardarDatos(f, repintar) {
  const b = $("button.vi", f), err = $(".acc-e", f); if (b.disabled) return; b.disabled = true; err.textContent = "";
  try { await pedir("POST", { accion: "datos", nombre: f.nombre.value.trim(), telefono: f.telefono.value.trim() }, "/gestion"); reintentar(); toast("Datos guardados"); repintar(); }
  catch (e) { if (vencida(e)) return; err.textContent = e.message; b.disabled = false; }
}
