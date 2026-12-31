/* "Quiero publicar": fecha y hora de la producción, datos del inmueble, plan, revisión y pago.
   Los horarios libres, los precios y el total los decide el ERP; acá solo se muestran. El equipo confirma el pago en
   Fotografía › Clientes y entregas › Solicitudes: la producción queda en su Agenda y la propiedad pasa a "Mis propiedades". */
import { animar } from "./entrada.js"; import { esc, $, fecha, gs, ico, tilde, toast } from "./nucleo.js";
import { CARACTERISTICAS, OPS } from "./datos.js"; import { ERP } from "./erp.js"; import { mapaPunto } from "./mapa.js";
import { otrosPlanes, pedir, reintentar, vencida } from "./portal.js"; import { digitos, extra, formatos, miles, noHay, paquetes, plan } from "./publico.js"; import { DEPTOS, TIPOS } from "./publicar.js"; import * as Q from "./equipo.js";

const PASOS = ["Fecha y hora", "Inmueble", "Plan", "Revisión", "Pago"], MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const VACIO = { operacion: "venta", tipo: "Casa", titulo: "", precio: "", departamento: "Central", ciudad: "", barrio: "", direccion: "", dormitorios: "", banos: "", cocheras: "", m2: "", terreno: "", caracteristicas: [], descripcion: "", notas: "", lat: null, lng: null };
// Lo elegido se conserva al cambiar de página o si vence la sesión
let R = null, poner = null;
export const olvidarReserva = () => { R = null; };
// Fuera de estas ciudades los viáticos se cotizan aparte. Lo decide el ERP; acá es para avisar antes de mandar.
const plano = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const fuera = () => !!R.zonas && (!["Capital", "Central"].includes(R.d.departamento) || !R.zonas.some(z => plano(z) === plano(R.d.ciudad)));
const ACLARA = "Los precios publicados corresponden a producciones realizadas en Asunción y zonas habilitadas de Gran Asunción. Para otras ubicaciones, se aplicarán costos adicionales de viáticos y movilidad, sujetos a cotización previa vía WhatsApp.";
const enlaceWa = (texto, t, cls = "btn li") => ERP.whatsapp ? `<a class="${cls}" href="https://wa.me/${ERP.whatsapp}?text=${encodeURIComponent(texto)}" target="_blank" rel="noopener">${t}</a>` : "";
const avisoZona = () => R.d.ciudad.trim().length > 1 && fuera() ? `<b>${esc(R.d.ciudad.trim())} está fuera de la zona de los precios publicados.</b> Coordinamos la fecha con vos y te pasamos por WhatsApp los viáticos y la movilidad antes de que pagues.` : "";
const nombreDia = f => new Date(f + "T12:00:00Z").toLocaleDateString("es-PY", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" });
const elPlan = () => paquetes().find(p => p.id === R.plan), total = () => (elPlan()?.precio || 0) + (R.ia && extra() ? extra().precio : 0);

export function publicar(D, q) {
  if (R?.de !== D.email) R = { de: D.email, paso: 0, fecha: "", hora: "", mes: "", dias: null, error: "", plan: "", ia: false, d: structuredClone(VACIO) };
  if (q.get("plan") && paquetes().some(p => p.id === q.get("plan"))) R.plan = q.get("plan");
  traerDias(); return `<div id="pub-w">${cuerpo()}</div>`;
}
async function traerDias() {
  const mia = R; mia.dias = null; mia.error = "";
  try {
    const r = await pedir("GET", undefined, "/solicitudes"); mia.dias = r.dias; mia.zonas = r.zonas; mia.dura = r.duracion_min;
    if (mia.fecha && !r.dias[mia.fecha]?.includes(mia.hora)) mia.hora = ""; if (!r.dias[mia.fecha]) mia.fecha = ""; mia.mes ||= (mia.fecha || Object.keys(r.dias)[0] || "").slice(0, 7);
  } catch (e) { if (vencida(e)) return; mia.error = e.message; }
  if (mia === R && $("#agenda-c")) $("#agenda-c").innerHTML = agenda();
}

/* ---------- Pasos ---------- */
function agenda() {
  if (R.error) return `<p role="alert" class="acc-e">${esc(R.error)}</p><button type="button" class="btn li" data-a="rdias">Reintentar</button>`;
  if (!R.dias) return `<p role="status">Buscando horarios libres</p>`;
  const con = Object.keys(R.dias); if (!con.length) return `<p>No quedan horarios libres por ahora. Escribinos y lo coordinamos.</p>`;
  const [a, m] = R.mes.split("-").map(Number), n = new Date(Date.UTC(a, m, 0)).getUTCDate(), antes = (new Date(Date.UTC(a, m - 1, 1)).getUTCDay() + 6) % 7, otro = k => new Date(Date.UTC(a, m - 1 + k, 1)).toISOString().slice(0, 7);
  const ir = (k, i, t) => { const x = otro(k); return `<button type="button" data-a="rmes" data-id="${x}" aria-label="${t}" ${con.some(f => k < 0 ? f.slice(0, 7) <= x : f.slice(0, 7) >= x) ? "" : "disabled"}>${ico(i)}</button>`; };
  return `<div class="cal"><div class="cal-m">${ir(-1, "atras", "Mes anterior")}<h3 aria-live="polite">${MESES[m - 1]} ${a}</h3>${ir(1, "flecha", "Mes siguiente")}</div><div class="cal-d">${["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"].map(x => `<span aria-hidden="true">${x}</span>`).join("")}${"<i></i>".repeat(antes)}${Array.from({ length: n }, (_, i) => { const f = `${R.mes}-${String(i + 1).padStart(2, "0")}`; return `<button type="button" data-a="rdia" data-id="${f}" aria-pressed="${R.fecha === f}" aria-label="${nombreDia(f)}${R.dias[f] ? "" : ", sin lugar"}" ${R.dias[f] ? "" : "disabled"}>${i + 1}</button>`; }).join("")}</div></div>
<div class="horas" aria-live="polite">${R.fecha ? `<h3>${nombreDia(R.fecha)}</h3><div class="fila">${R.dias[R.fecha].map(h => `<button type="button" class="hora" data-a="rhora" data-id="${h}" aria-pressed="${R.hora === h}">${h}</button>`).join("")}</div><p class="nota">La producción dura alrededor de ${R.dura % 60 ? `${R.dura} minutos` : R.dura === 60 ? "1 hora" : `${R.dura / 60} horas`}. ${ERP.whatsapp ? `¿Necesitás otro horario? ${enlaceWa("Hola, quiero coordinar un horario para una producción.", "Escribinos por WhatsApp", "")}.` : "Si necesitás otro horario, contanos en las notas."} En el interior coordinamos la jornada con vos.</p>` : "<p>Elegí un día para ver sus horarios.</p>"}</div>`;
}
function inmueble() {
  const d = R.d, v = k => esc(d[k] || ""), campo = (k, t, a = "", cls = "") => `<label class="${cls}">${t}<input name="${k}" value="${v(k)}" ${a}></label>`, num = (k, t, max) => campo(k, t, `type="number" inputmode="numeric" min="0" max="${max}"`);
  const sel = (k, t, o) => `<label>${t}<select name="${k}">${o.map(y => `<option ${d[k] === y ? "selected" : ""}>${y}</option>`).join("")}</select></label>`;
  return `<fieldset><legend>Operación</legend><div class="opcs">${Object.entries({ venta: "Venta", alquiler: "Alquiler" }).map(([k, t]) => `<label class="opc"><input type="radio" name="operacion" value="${k}" ${d.operacion === k ? "checked" : ""}><span><b>${tilde()}${t}</b></span></label>`).join("")}</div></fieldset>
<div class="campos">${campo("titulo", "Título", 'required minlength="5" maxlength="120" placeholder="Ej.: Casa con patio en Villa Morra"', "ancho2")}${sel("tipo", "Tipo de propiedad", TIPOS)}<label>Precio en guaraníes, opcional<input name="precio" data-precio inputmode="numeric" autocomplete="off" value="${miles(d.precio)}"></label>
${sel("departamento", "Departamento", DEPTOS)}${campo("ciudad", "Ciudad", 'required minlength="2" maxlength="80" list="zonas-l" autocomplete="off"')}<datalist id="zonas-l">${(R.zonas || []).map(z => `<option value="${esc(z)}">`).join("")}</datalist>${campo("barrio", "Barrio, opcional", 'maxlength="120"')}${campo("direccion", "Dirección para la producción", 'required minlength="3" maxlength="200"')}
<p class="aviso-z ancho2" id="aviso-z" role="status">${avisoZona()}</p>
${num("m2", "Metros construidos", 1e7)}${num("terreno", "Metros de terreno", 1e9)}${num("dormitorios", "Dormitorios", 99)}${num("banos", "Baños", 99)}${num("cocheras", "Cocheras", 99)}</div>
<fieldset><legend>Características</legend><div class="car-c">${CARACTERISTICAS.map(c => `<label class="chk"><input type="checkbox" name="caracteristicas" value="${c}" ${d.caracteristicas.includes(c) ? "checked" : ""}><span>${tilde()}</span>${c}</label>`).join("")}</div></fieldset>
<label>Descripción, opcional<textarea name="descripcion" rows="4" maxlength="3000">${v("descripcion")}</textarea></label>
<section aria-label="Ubicación en el mapa"><h3>Ubicación en el mapa</h3><p>Tocá el mapa para marcarla. Es opcional y ayuda al equipo a llegar.</p><div class="mapa" id="mapa-r" role="region" aria-label="Mapa para marcar la ubicación"><p class="mapa-c">Cargando mapa</p></div></section>
<label>Notas para el equipo, opcional<textarea name="notas" rows="3" maxlength="1000" placeholder="Accesos, llaves, horarios del edificio">${v("notas")}</textarea></label>
<p class="nota">La dirección y las notas las ve solo Muller Home. No salen en la página.</p>`;
}
function planes() {
  const l = paquetes(), x = extra(), b = p => `<button type="button" class="btn ${R.plan === p.id ? "am" : "li"}" data-a="rplan" data-id="${esc(p.id)}" aria-pressed="${R.plan === p.id}">${R.plan === p.id ? "Elegido" : "Elegir"}</button>`;
  return `<div class="pls">${l.slice(0, 3).map((p, i, a) => plan(p, i, a, b)).join("")}</div>${l.length > 3 ? `<div class="pls dos-p">${l.slice(3).map((p, i, a) => plan(p, i, a, b)).join("")}</div>` : ""}
${x ? `<label class="chk ia-x"><input type="checkbox" name="ia" value="1" ${R.ia ? "checked" : ""}><span>${tilde()}</span><span><b>Sumar ${esc(x.nombre)}: ${gs(x.precio)}</b><small>${esc(x.incluye.join(". "))}</small></span></label>` : ""}
<p class="nota aclara">${ACLARA}</p>${avisoZona() ? `<p class="aviso-z">${avisoZona()}</p>` : ""}
${otrosPlanes()}`;
}
const filasInmueble = d => [["Inmueble", `${d.titulo}. ${d.tipo}, ${OPS[d.operacion].toLowerCase()}`], ["Dirección", [d.direccion, d.barrio, d.ciudad, d.departamento].filter(Boolean).join(", ")], ["Precio", +d.precio ? gs(+d.precio) : ""],
  ["Medidas", [+d.m2 && `${miles(d.m2)} m² construidos`, +d.terreno && `${miles(d.terreno)} m² de terreno`].filter(Boolean).join(", ")], ["Ambientes", [[d.dormitorios, "dormitorio"], [d.banos, "baño"], [d.cocheras, "cochera"]].filter(x => +x[0]).map(([n, t]) => `${n} ${t}${+n === 1 ? "" : "s"}`).join(", ")],
  ["Características", d.caracteristicas.join(", ")], ["Descripción", d.descripcion], ["Notas", d.notas]].filter(x => x[1]);
const dl = l => `<dl>${l.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl>`;
function revision() {
  const p = elPlan(), x = R.ia && extra(), z = fuera(), bloque = (i, t, l) => `<section class="rev"><div class="tit"><h3>${t}</h3><button type="button" class="enl" data-a="rpaso" data-i="${i}">Cambiar</button></div>${dl(l)}</section>`;
  return `${bloque(0, "Fecha y hora", [[z ? "Fecha que preferís" : "Producción", `${nombreDia(R.fecha)}, ${R.hora}`]])}${bloque(1, "Inmueble", filasInmueble(R.d))}${bloque(2, "Plan", [[p.nombre, gs(p.precio)], ...(x ? [[x.nombre, gs(x.precio)]] : []), ...(z ? [["Viáticos y movilidad", "A cotizar"]] : [])])}
<p class="tot"><span>${z ? "Total sin viáticos" : "Total"}</span><strong>${gs(total())}</strong><small>IVA incluido</small></p>${z ? `<p class="aviso-z">${avisoZona()}</p>` : `<p class="nota">Al confirmar te mostramos los datos para pagar. Te guardamos el horario por 24 horas.</p>`}`;
}
function cuerpo() {
  const i = R.paso, T = ["¿Cuándo hacemos la producción?", "Contanos del inmueble", "Elegí el plan para este inmueble", "Revisá antes de confirmar"];
  return `<section class="encab"><h1>Quiero publicar</h1><ol class="pasos claros">${PASOS.map((t, k) => `<li ${k === i ? 'aria-current="step"' : ""} class="${k < i ? "ok" : ""}">${k < i ? `<button type="button" data-a="rpaso" data-i="${k}">${tilde()}${t}</button>` : `<span>${tilde()}${t}</span>`}</li>`).join("")}</ol></section>
<form data-f="reserva" class="reserva"><h2 tabindex="-1">${T[i]}</h2>${i === 0 ? `<div id="agenda-c" class="agenda">${agenda()}</div>` : [0, inmueble, planes, revision][i]()}<p role="alert" class="acc-e"></p><div class="fila fin">${i ? `<button type="button" class="btn li" data-a="rpaso" data-i="${i - 1}">${ico("atras")} Volver</button>` : "<span></span>"}<button class="btn am">${i === 3 ? fuera() ? "Pedir presupuesto" : "Confirmar solicitud" : "Continuar"}</button></div></form>`;
}
function pintar() { $("#pub-w").innerHTML = cuerpo(); animar($("#pub-w form"), "sube"); scrollTo(0, 0); $("#pub-w h2").focus({ preventScroll: true }); montar(); }
export async function montar() {
  const h = $("#mapa-r"); if (!h) return; const d = R.d;
  poner = await mapaPunto(h, d.lat ? [d.lng, d.lat] : null, p => { d.lng = p ? p[0] : null; d.lat = p ? p[1] : null; });
  if (!poner && h.isConnected) h.innerHTML = `<p class="mapa-c">No pudimos mostrar el mapa. Podés seguir sin el punto.</p>`;
}
export function tomar(f) {
  if (!R) return; const d = new FormData(f);
  if (R.paso === 1) { for (const k of ["operacion", "tipo", "titulo", "departamento", "ciudad", "barrio", "direccion", "dormitorios", "banos", "cocheras", "m2", "terreno", "descripcion", "notas"]) R.d[k] = d.get(k) ?? ""; R.d.precio = digitos(d.get("precio")); R.d.caracteristicas = d.getAll("caracteristicas"); const z = $("#aviso-z"), t = avisoZona(); if (z && z.dataset.t !== t) { z.dataset.t = t; z.innerHTML = t; } }
  if (R.paso === 2) R.ia = d.has("ia");
}
const foco = (a, id) => $(`#pub-w [data-a=${a}][data-id="${id}"]`)?.focus();
const repintarAgenda = () => { $("#agenda-c").innerHTML = agenda(); $("#pub-w .acc-e").textContent = ""; };
export const mes = id => { R.mes = id; repintarAgenda(); $(".cal-m button:not(:disabled)")?.focus(); };
export const dia = id => { R.fecha = id; R.hora = R.dias[id].length === 1 ? R.dias[id][0] : ""; repintarAgenda(); foco("rdia", id); if (innerWidth <= 960) $(".horas").scrollIntoView({ block: "center", behavior: "smooth" }); };
export const hora = id => { R.hora = id; repintarAgenda(); foco("rhora", id); };
export const reintentarDias = () => { traerDias(); repintarAgenda(); };
export const elegirPlan = id => { R.plan = id; for (const b of document.querySelectorAll("#pub-w [data-a=rplan]")) { const on = b.dataset.id === id; b.setAttribute("aria-pressed", on); b.classList.toggle("am", on); b.classList.toggle("li", !on); b.textContent = on ? "Elegido" : "Elegir"; } $("#pub-w .acc-e").textContent = ""; };
export const irPaso = i => { tomar($("#pub-w form")); R.paso = +i; pintar(); };
export async function avanzar(f) {
  tomar(f); const err = $(".acc-e", f), falta = R.paso === 0 && !(R.fecha && R.hora) ? "Elegí el día y la hora." : R.paso === 2 && !elPlan() ? "Elegí un plan." : ""; err.textContent = falta; if (falta) return err.scrollIntoView({ block: "center" });
  if (R.paso < 3) { R.paso++; return pintar(); }
  const b = $("button.am", f), d = R.d, n = k => Number(d[k]) || 0; if (b.disabled) return; b.disabled = true; b.textContent = "Enviando";
  const datos = { operacion: d.operacion, tipo: d.tipo, titulo: d.titulo.trim(), precio: n("precio") || null, departamento: d.departamento, ciudad: d.ciudad.trim(), barrio: d.barrio.trim(), direccion: d.direccion.trim(), m2: n("m2") || null, terreno: n("terreno") || null, dormitorios: n("dormitorios"), banos: n("banos"), cocheras: n("cocheras"), caracteristicas: d.caracteristicas, descripcion: d.descripcion.trim(), notas: d.notas.trim(), lat: d.lat, lng: d.lng };
  try { const r = await pedir("POST", { fecha: R.fecha, hora: R.hora, inmueble: datos, plan: R.plan, adicional: !!(R.ia && extra()) }, "/solicitudes"); R = null; reintentar(); location.hash = "#/portal/solicitudes/" + r.id; }
  catch (e) {
    if (vencida(e)) return;
    if (e.status === 409) { R.paso = 0; R.hora = ""; traerDias(); pintar(); $("#pub-w .acc-e").textContent = e.message; return; }
    err.textContent = e.message; err.scrollIntoView({ block: "center" }); b.disabled = false; b.textContent = fuera() ? "Pedir presupuesto" : "Confirmar solicitud";
  }
}

/* ---------- Mis solicitudes ---------- */
export const ESTADOS = { a_cotizar: ["Cotizando viáticos", "pendiente"], pago_pendiente: ["Falta el pago", "pendiente"], pago_enviado: ["Revisando el pago", ""], confirmada: ["Confirmada", "aprobada"], rechazada: ["No aceptada", "rechazada"], cancelada: ["Cancelada", ""], vencida: ["Venció sin pago", ""] };
export const cuando = iso => { if (!iso) return ""; const t = new Date(Date.parse(iso) - 18e4 * 60).toISOString(); return `${fecha(t.slice(0, 10))}, ${t.slice(11, 16)}`; };
export const etiqueta = x => `<span class="estado-m ${ESTADOS[x.estado][1]}">${ESTADOS[x.estado][0]}</span>`;
const servicio = x => x.plan.nombre + (x.adicional ? ` con ${x.adicional.nombre}` : "");
export const lista = (D, q) => { const a = Q.elegido(q), l = Q.deAgente(D.solicitudes, a); return `<section class="encab gal-h"><div><h1>Mis solicitudes</h1><p>${D.solicitudes.length ? "Las producciones que pediste y en qué están." : "Todavía no pediste ninguna producción."}</p></div><a class="btn am" href="#/portal/publicar">Quiero publicar</a></section>${Q.filtro(D, "solicitudes", a)}${l.length ? `<ul class="arch sols">${l.map(fila).join("")}</ul>` : a ? "<p>Todavía no pidió producciones.</p>" : ""}`; };
export const fila = x => `<li><a href="#/portal/solicitudes/${x.id}"><span class="nom"><b>${esc(x.inmueble.titulo)}</b><small>${cuando(x.inicio)}. ${esc(servicio(x))}${x.agente ? `. Agente: ${esc(x.agente)}` : ""}</small></span>${etiqueta(x)}</a></li>`;
export function ficha(D, id) {
  const x = D.solicitudes.find(s => s.id === id); if (!x) return noHay("No encontramos esa solicitud", "portal/solicitudes", "Volver a mis solicitudes");
  const paga = ["pago_pendiente", "pago_enviado", "vencida"].includes(x.estado), cot = x.estado === "a_cotizar", wa = enlaceWa(cot ? `Hola, quiero coordinar los viáticos de mi solicitud ${x.numero}: ${x.inmueble.titulo}, en ${x.inmueble.ciudad}, ${x.inmueble.departamento}.` : `Hola, les escribo por mi solicitud ${x.numero}.`, cot ? "Coordinar por WhatsApp" : "Escribir por WhatsApp", cot ? "btn am" : "btn li");
  const T = { a_cotizar: ["Estamos preparando tu presupuesto", `El inmueble está fuera de la zona de los precios publicados. ${ERP.whatsapp ? "Escribinos" : "Te escribimos"} por WhatsApp para coordinar la fecha y los viáticos. Cuando esté el total, lo ves acá y podés pagar.`], pago_pendiente: ["Falta el pago", `Te guardamos el horario hasta el ${cuando(x.vence)}. Pagá y subí el comprobante para confirmar tu reserva.`], vencida: ["Se venció el plazo para pagar", "El horario volvió a quedar libre. Si nadie lo tomó, todavía podés subir el comprobante."], pago_enviado: ["Estamos revisando tu pago", "Cuando lo confirmemos, tu reserva queda confirmada y lo ves acá."],
    confirmada: ["Tu producción está confirmada", `Te esperamos el ${cuando(x.inicio)}. Después de la producción, tus fotos y videos aparecen en Mis entregas.`], rechazada: ["No pudimos aceptar tu solicitud", x.motivo], cancelada: ["Cancelaste esta solicitud", "Podés hacer una nueva cuando quieras."] }[x.estado];
  return `<section class="encab"><a class="volver" href="#/portal/solicitudes">${ico("atras", 16)} Mis solicitudes</a><h1>Solicitud ${x.numero}</h1>${etiqueta(x)}</section>
<div class="sol"><section class="pago"><h2>${T[0]}</h2><p>${esc(T[1])}</p>${cot ? `<p class="tot"><span>Total sin viáticos</span><strong>${gs(x.total)}</strong><small>IVA incluido</small></p>` : ""}${paga ? `<p class="tot"><span>Total</span><strong>${gs(x.total)}</strong><small>IVA incluido</small></p>${x.estado === "pago_enviado" ? "" : D.pago?.trim() ? `<h3>Datos para pagar</h3><p class="copia">${esc(D.pago)}</p>` : "<p>Te pasamos los datos para pagar por WhatsApp.</p>"}
<label class="btn ${x.comprobante ? "li" : "am"} sube">${ico("subir")} ${x.comprobante ? "Cambiar comprobante" : "Subir comprobante"}<input type="file" name="comprobante" data-id="${x.id}" accept="image/jpeg,image/png,image/webp,application/pdf"></label><p class="nota">Una foto o un PDF.</p><p role="alert" class="acc-e"></p>` : ""}
${x.publicacion_id ? `<a class="btn am" href="#/portal/propiedades">Ver mi propiedad</a>` : ""}${x.estado === "rechazada" || x.estado === "cancelada" ? `<a class="btn am" href="#/portal/publicar">Quiero publicar</a>` : ""}${wa}${cot || x.estado === "pago_pendiente" ? `<button class="enl" data-a="rcancelar" data-id="${x.id}">Cancelar solicitud</button>` : ""}</section>
<section class="rev"><h2>Tu pedido</h2>${dl([[cot ? "Fecha que preferís" : "Fecha y hora", cuando(x.inicio)], ["Plan", `${x.plan.nombre}: ${gs(x.plan.precio)}`], ...(x.adicional ? [["Adicional", `${x.adicional.nombre}: ${gs(x.adicional.precio)}`]] : []), ...(cot ? [["Viáticos y movilidad", "A cotizar"]] : x.viaticos ? [["Viáticos y movilidad", gs(x.viaticos)]] : []), [cot ? "Total sin viáticos" : "Total", gs(x.total)], ...filasInmueble(x.inmueble)])}</section></div>`;
}
export async function pagar(i, repintar) {
  const f = i.files[0], err = $(".pago .acc-e"); if (!f) return; err.textContent = ""; i.disabled = true; toast("Subiendo comprobante");
  const c = new FormData; c.append("id", i.dataset.id); c.append("file", f);
  try { await pedir("PUT", c, "/solicitudes"); reintentar(); toast("Comprobante enviado"); repintar(); }
  catch (e) { if (vencida(e)) return; err.textContent = e.message; i.disabled = false; i.value = ""; }
}
export async function cancelar(id, b, repintar) {
  if (b.disabled || !confirm("¿Cancelar esta solicitud?")) return; b.disabled = true;
  try { await pedir("DELETE", { id }, "/solicitudes"); reintentar(); toast("Solicitud cancelada"); repintar(); } catch (e) { if (vencida(e)) return; toast(e.message); b.disabled = false; }
}
