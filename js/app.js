import { S, guardar, $, $$, toast } from "./nucleo.js";
import * as P from "./publico.js"; import * as C from "./portal.js"; import * as A from "./admin.js";
import { cambiarFoto, fotoPortada } from "./escenas.js"; import { entrar } from "./entrada.js"; import { montarMapa, resaltar } from "./mapa.js";
const app = $("#app"), TIT = { "": "Inicio", propiedades: "Propiedades", propiedad: "Propiedad", producciones: "Producciones", produccion: "Producción", servicios: "Servicios", planes: "Planes", agentes: "Agentes", contratar: "Contratar", acceso: "Acceso clientes", portal: "Portal de clientes", admin: "Administración" };
const leer = () => { const [r, q] = location.hash.replace(/^#\/?/, "").split("?"); return [r.split("/"), new URLSearchParams(q)]; };
export function pintar() {
  const [[r = "", a = "", b], q] = leer(); document.title = `${TIT[r] || "Página no encontrada"} · Muller Home`; document.body.dataset.zona = r;
  if (r === "acceso") return app.innerHTML = P.acceso(); if (r === "portal") return app.innerHTML = C.marcoPortal(a, C.portal(a, b)); if (r === "admin") return app.innerHTML = A.marcoAdmin(a, A.admin(a));
  const v = { "": P.inicio, propiedades: () => P.propiedades(q), propiedad: () => P.propiedad(a), producciones: () => P.producciones(q), produccion: () => P.produccion(a), servicios: P.servicios, planes: P.planes, agentes: P.agentes, contratar: () => P.contratar(q) }[r];
  app.innerHTML = P.marco(r, v ? v() : P.noHay("No encontramos esa página", "", "Ir al inicio")); P.contar(); montarMapa();
}
const repintar = () => { const y = scrollY, k = $(".kan")?.scrollLeft; pintar(); scrollTo(0, y); if (k) $(".kan").scrollLeft = k; };
addEventListener("hashchange", () => { $("#modal").close(); pintar(); scrollTo(0, 0); entrar(); $("#contenido")?.focus({ preventScroll: true }); });
const lista = d => d.l.split(",");
const ACC = {
  saltar: (d, e) => { $("#contenido").focus(); }, menu: (d, b) => b.setAttribute("aria-expanded", $("#nav").classList.toggle("abierto")), cerrar: () => $("#modal").close(),
  escena: (d, b) => {
    $$("[data-a=escena]").forEach(x => x.setAttribute("aria-pressed", x === b));
    const h = $(".hero-f"); h.insertAdjacentHTML("beforeend", fotoPortada(d.id)); const n = h.lastElementChild, listo = () => { if (n.isConnected) h.replaceChildren(n); };
    n.style.opacity = 0; n.decode().catch(() => {}).then(() => {
      if (n !== h.lastElementChild) return; n.style.opacity = ""; if (document.hidden || matchMedia("(prefers-reduced-motion: reduce)").matches) return listo();
      n.animate([{ clipPath: "circle(0% at 60% 45%)" }, { clipPath: "circle(110% at 60% 45%)" }], { duration: 750, easing: "cubic-bezier(.4,0,.2,1)" }); setTimeout(() => { if (n === h.lastElementChild) listo(); }, 800);
    });
  },
  fav: (d, b) => { const on = S.favoritos.includes(d.id); S.favoritos = on ? S.favoritos.filter(x => x !== d.id) : [...S.favoritos, d.id]; guardar(); b.setAttribute("aria-pressed", !on); if (b.classList.contains("btn")) b.textContent = on ? "Guardar" : "Guardada"; toast(on ? "Quitada de guardadas" : "Propiedad guardada"); },
  vista: d => P.ponerFiltro("vista", d.id), limpiar: () => { history.replaceState(null, "", "#/propiedades"); const abierto = $("#mas") && !$("#mas").hidden; repintar(); P.abrirMas(abierto); }, mas: () => P.abrirMas($("#mas").hidden),
  visor: d => P.visor(lista(d), d.i), mover: d => P.mover(d.i), video: d => P.video(lista(d), d.t), pausa: () => P.pausa(), visita: d => P.visita(d.id), paso: d => P.irPaso(d.i),
  compartir: async () => { try { if (navigator.share) await navigator.share({ title: document.title, url: location.href }); else { await navigator.clipboard.writeText(location.href); toast("Enlace copiado"); } } catch (e) { if (e.name !== "AbortError") toast("No se pudo copiar el enlace"); } },
  zip: d => C.descargarZip(d.id), una: d => C.descargarUna(d.i), gtab: d => C.gtab(d.id), gcal: d => C.gcal(d.id), gsel: () => C.descargarSel(), sim: d => A.simular(d.i), "crm-n": () => A.nuevoCrm(),
};
document.addEventListener("click", e => {
  P.cerrarDes(e.target);
  const b = e.target.closest("[data-a]"); if (e.target === $("#modal")) return $("#modal").close(); if (!b) return; if (b.tagName === "A") e.preventDefault();
  const k = b.dataset.a; if (ACC[k]) return ACC[k](b.dataset, b); if (A.acciones[k]) { A.acciones[k](b.dataset); if (k !== "csv") { const s = b.dataset.id ? `[data-a="${k}"][data-id="${b.dataset.id}"]${b.dataset.k ? `[data-k="${b.dataset.k}"]` : ""}` : ""; repintar(); if (s) $(s)?.focus({ preventScroll: true }); } }
});
document.addEventListener("submit", e => {
  e.preventDefault(); const f = e.target, k = f.dataset.f, d = new FormData(f);
  if (k === "filtros") { P.leerFiltros(); P.cerrarDes(); P.abrirMas(false); if (innerWidth <= 960) $("#res").scrollIntoView({ behavior: "smooth" }); }
  else if (k === "buscar") { const q = new URLSearchParams([...d].filter(x => x[1])); const h = "#/propiedades?" + q; if (location.hash === h) pintar(); else location.hash = h; }
  else if (k === "wiz") P.avanzar(f); else if (k === "visita") P.enviarVisita(f); else if (k === "acceso") location.hash = "#/portal"; else if (A.formularios[k]) { A.formularios[k](d); repintar(); }
});
document.addEventListener("input", e => { if ("precio" in e.target.dataset) P.escribirPrecio(e.target); if (e.target.closest("[data-f=filtros]")) P.leerFiltros(); const w = e.target.closest("[data-f=wiz]"); if (w) P.elegir(w); });
document.addEventListener("change", e => { const t = e.target, d = t.dataset; if (d.fil) P.ponerFiltro(d.fil, t.value); if (d.gsel) C.gsel(d.gsel); if (d.rol) { A.cambiarRol(+d.rol, t.value); repintar(); } });
document.addEventListener("keydown", e => { if (e.key === "Escape") { const d = $(".des[open]"); if (d) { d.open = false; d.firstElementChild.focus(); } } if ($("#vis-f")?.isConnected && $("#modal").open) { if (e.key === "ArrowRight") P.mover(1); if (e.key === "ArrowLeft") P.mover(-1); } });
let x0; document.addEventListener("touchstart", e => x0 = e.touches[0].clientX, { passive: true }); document.addEventListener("touchend", e => { const dx = e.changedTouches[0].clientX - x0; if ($("#vis-f") && $("#modal").open && Math.abs(dx) > 40) P.mover(dx < 0 ? 1 : -1); });
document.addEventListener("dragstart", e => { const c = e.target.closest?.("[data-crm]"); if (c) e.dataTransfer.setData("text", c.dataset.crm); });
document.addEventListener("dragover", e => { if (e.target.closest?.("[data-etapa]")) e.preventDefault(); });
document.addEventListener("drop", e => { const s = e.target.closest?.("[data-etapa]"), id = e.dataTransfer.getData("text"); if (s && S.crm.some(c => c.id === id)) { e.preventDefault(); A.moverCrm(id, +s.dataset.etapa); repintar(); } });
document.addEventListener("mouseover", e => { const a = e.target.closest?.("[data-ver]"); if (a) cambiarFoto($(".serv-o .obt-foto img"), a.dataset.ver); const p = e.target.closest?.(".res .prop a"); resaltar(p?.hash.split("/").pop()); });
pintar(); entrar();
