/* Conexión con el ERP de Muller Home, que es el panel de administración del sitio.
   GET  /api/publico/web → contenido y propiedades publicadas. POST → visita o contratación, que entra al CRM.
   Mientras en el ERP (Fotografía › Planes y página web) no se prenda "Mostrar los datos del ERP", quedan los de ejemplo.
   En localhost no se conecta, salvo que se pida: http://localhost:4327/?erp=http://localhost:3000 */
import { PROPIEDADES, UBICACION, AGENTES, PRODUCCIONES, NOTICIAS } from "./datos.js";
import { S, COT } from "./nucleo.js";
import { registrarFoto } from "./escenas.js";
const local = ["localhost", "127.0.0.1"].includes(location.hostname);
export const BASE = local ? new URLSearchParams(location.search).get("erp") || "" : "https://mullerhome.neura.com.py";
const API = BASE && BASE + "/api/publico/web", CLAVE = "muller-home-erp";
/** conectado: se muestran los datos del ERP. envia: los formularios llegan al ERP. */
export const ERP = { conectado: false, envia: !!API, whatsapp: "", fallo: false };

// Los textos los escribe el equipo y se insertan en el HTML: se cambian los signos que lo romperían.
const limpio = s => String(s ?? "").replace(/</g, "‹").replace(/>/g, "›").replace(/"/g, "”").trim();
const enlace = u => /^https:\/\/[^\s"'<>]+$/.test(u || "") ? u.replace(/&/g, "&amp;") : "";
const reemplazar = (lista, nueva) => lista.splice(0, lista.length, ...nueva);
const fotos = (l, titulo) => l.map((f, i) => registrarFoto(f, `${titulo}, foto ${i + 1}`)).filter(Boolean);

// Quien publicó desde su cuenta. Un dueño particular se ve en su propiedad, pero no entre las inmobiliarias.
const celular = t => { const n = String(t || "").replace(/\D/g, ""); return n.startsWith("0") ? "595" + n.slice(1) : n.length === 9 ? "595" + n : n; };
function anunciante(a) {
  const id = limpio(a?.id); if (!id) return "";
  const inmo = limpio(a.inmobiliaria);
  // Sin marcar como asociada se ve en sus propiedades, pero no en el listado de inmobiliarias
  if (inmo) AGENTES[inmo] ??= { nombre: limpio(a.inmobiliaria_nombre), tipo: "Inmobiliaria", texto: "", tel: "", suelta: true };
  AGENTES[id] ??= { nombre: limpio(a.nombre), tipo: inmo ? "Agente" : limpio(a.tipo), texto: "", tel: celular(a.telefono), particular: a.tipo === "Dueño particular", suelta: true, inmo };
  return id;
}
function propiedad(p) {
  const titulo = limpio(p.titulo), n = x => Number(x) || 0;
  const base = { titulo, tipo: limpio(p.tipo) || "Propiedad", dep: limpio(p.departamento), ciudad: limpio(p.ciudad), barrio: limpio(p.barrio), dorm: n(p.dormitorios), banos: n(p.banos), m2: Math.round(n(p.m2)), terreno: Math.round(n(p.terreno)), coch: n(p.cocheras), car: (p.caracteristicas || []).map(limpio), video: enlace(p.video_url), agente: AGENTES[p.agente] ? p.agente : anunciante(p.anunciante), x: 50, y: 50, fotos: fotos(p.fotos || [], titulo), desc: limpio(p.descripcion), destacada: p.destacada, estado: p.estado === "reservada" ? "reservada" : "disponible", desde: /^\d{4}-\d{2}-\d{2}$/.test(p.desde) ? p.desde : "" };
  if (!base.fotos.length) return [];
  // Una propiedad en venta y alquiler sale una vez por cada operación
  const ops = [];
  if (p.modo !== "noche") { if (n(p.precio_venta)) ops.push(["venta", p.precio_venta, ""]); if (n(p.precio_alquiler)) ops.push(["alquiler", p.precio_alquiler, "-A"]); }
  if (p.modo !== "gestion" && n(p.precio_noche)) ops.push(["temporal", p.precio_noche, "-N"]);
  return ops.map(([op, precio, fin], i) => {
    const id = limpio(p.codigo) + (i ? fin : "");
    if (p.lat && p.lng) UBICACION[id] = [n(p.lng), n(p.lat)];
    return { ...base, id, op, precio: n(precio) };
  });
}
function aplicar(d) {
  const c = d?.contenido; if (!c?.conectado) return false;
  ERP.conectado = true; COT.dolar = Number(c.dolar) || 0; ERP.whatsapp = String(c.whatsapp || "").replace(/\D/g, "");
  for (const k in AGENTES) delete AGENTES[k];
  for (const a of c.agentes || []) AGENTES[a.id] = { nombre: limpio(a.nombre), tipo: limpio(a.tipo), texto: limpio(a.texto), tel: String(a.telefono || "").replace(/\D/g, "") };
  for (const i of d.inmobiliarias || []) {
    const id = limpio(i.id), nombre = limpio(i.nombre); AGENTES[id] = { nombre, tipo: limpio(i.tipo), texto: limpio(i.descripcion), tel: celular(i.telefono), logo: i.logo ? registrarFoto(i.logo, "Logo de " + nombre) : "" };
    for (const a of i.agentes || []) AGENTES[limpio(a.id)] = { nombre: limpio(a.nombre), tipo: "Agente", texto: "", tel: celular(a.telefono), inmo: id };
  }
  reemplazar(PROPIEDADES, (d.propiedades || []).flatMap(propiedad));
  reemplazar(PRODUCCIONES, (c.producciones || []).map(p => ({ id: p.id, nombre: limpio(p.nombre), tipo: p.tipo, servicio: limpio(p.servicio), lugar: limpio(p.lugar), linea: limpio(p.linea), video: enlace(p.video_url), fotos: fotos(p.fotos || [], limpio(p.nombre)) })).filter(p => p.fotos.length));
  reemplazar(NOTICIAS, (c.noticias || []).map(n => ({ id: limpio(n.id), titulo: limpio(n.titulo), fecha: limpio(n.fecha), resumen: limpio(n.resumen), texto: limpio(n.texto), fotos: fotos(n.fotos || [], limpio(n.titulo)) })));
  // Este sí pasa por esc() al dibujarse
  if (c.titular) S.titular = c.titular;
  S.destacadas = PROPIEDADES.filter(p => p.destacada).map(p => p.id);
  return true;
}
const guardado = () => { try { return JSON.parse(localStorage.getItem(CLAVE)); } catch { return null; } };
/** Primero lo último que se vio (aparece al instante); `alCambiar` avisa si el ERP trajo algo distinto. */
export async function cargarErp(alCambiar) {
  if (!API) return;
  const antes = guardado(), habia = antes && aplicar(antes);
  const pedido = (async () => {
    const r = await fetch(API, { signal: AbortSignal.timeout(8000) });
    if (r.status === 404) return; // el ERP todavía no tiene esta parte: siguen los ejemplos
    const j = await r.json(); if (!r.ok || !j.ok) throw new Error(j.error || r.status);
    const igual = JSON.stringify(j.data) === JSON.stringify(antes);
    try { localStorage.setItem(CLAVE, JSON.stringify(j.data)); } catch {}
    if (igual) return;
    if (habia && !j.data.contenido?.conectado) return location.reload(); // se apagó: vuelve a los ejemplos
    if (aplicar(j.data) && habia) alCambiar();
  })().catch(e => {
    console.warn("ERP no disponible:", e.message);
    // Sin respuesta y sin nada guardado no se muestran propiedades de ejemplo como si fueran reales
    if (!antes) { ERP.fallo = true; reemplazar(PROPIEDADES, []); }
  });
  if (!habia) await pedido;
}
export async function enviarErp(datos) {
  let r; try { r = await fetch(API, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(datos), signal: AbortSignal.timeout(15000) }); } catch { throw new Error("No se pudo enviar. Revisá tu conexión y probá de nuevo."); }
  const j = await r.json().catch(() => null); if (!r.ok || !j?.ok) throw new Error(j?.error || "No se pudo enviar. Probá de nuevo.");
  return j.data;
}
