/* La cuenta de una inmobiliaria: su perfil público y las cuentas de sus agentes. Lo que cargan los agentes también pasa por la revisión de Muller Home. */
import { esc, $, ico, modal, toast } from "./nucleo.js";
import { pedir, reintentar, vencida } from "./portal.js";
let D = null, L = null, mensaje = "";
const mini = f => f.src.replace(/-\d+\.webp$/, `-${f.anchos[0]}.webp`);
const verLogo = () => `${L ? `<span class="logo"><img src="${esc(mini(L))}" alt="Logo actual"></span>` : ""}<label class="btn li sube">${ico("subir")} ${L ? "Cambiar logo" : "Subir logo"}<input type="file" name="logo" accept="image/jpeg,image/png,image/webp"></label>${L ? `<button type="button" class="btn li" data-a="quitarlogo">Quitar logo</button>` : ""}`;
const publicaciones = n => `${n} ${n === 1 ? "publicación" : "publicaciones"}`;

export function pagina(d) {
  if (D !== d) { D = d; L = d.perfil.logo || null; }
  const a = d.agentes || [];
  return `<section class="encab gal-h"><div><h1>Mis agentes</h1><p>${a.length ? "Cada uno entra con su cuenta. Vos ves todas sus propiedades, clientes y mensajes." : "Todavía no agregaste agentes. Cada uno entra con su cuenta, carga sus propiedades y vos las ves todas en Mis propiedades."}</p></div><button class="btn am" data-a="agente">${ico("mas")} Agregar agente</button></section>
<ul class="arch equipo-m">${a.map(x => `<li><span class="nom">${esc(x.nombre)}<small>${publicaciones(x.publicaciones)}. ${esc(x.email)}. ${esc(x.telefono || "")}${x.activo ? "" : ". Sin acceso"}</small></span><button class="btn li" data-a="agente" data-id="${x.id}">${x.activo ? "Editar" : "Volver a dar acceso"}</button></li>`).join("")}</ul>`;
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
