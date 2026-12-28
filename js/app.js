import { S, guardar, $, $$, toast } from "./nucleo.js";
import { cargarErp } from "./erp.js";
import * as P from "./publico.js"; import * as C from "./portal.js";
import { cambiarFoto, fotoPortada } from "./escenas.js"; import { entrar } from "./entrada.js"; import { montarMapa, resaltar } from "./mapa.js";
const app = $("#app"), TIT = { "": "Inicio", propiedades: "Propiedades", propiedad: "Propiedad", producciones: "Producciones", produccion: "Producción", servicios: "Servicios", planes: "Planes", agentes: "Agentes", contratar: "Contratar", acceso: "Acceso clientes", cuenta: "Crear cuenta", portal: "Portal de clientes" };
const leer = () => { const [r, q] = location.hash.replace(/^#\/?/, "").split("?"); return [r.split("/"), new URLSearchParams(q)]; };
export function pintar() {
  const [[r = "", a = "", b], q] = leer(); document.title = `${TIT[r] || "Página no encontrada"} · Muller Home`; document.body.dataset.zona = r;
  if (r === "acceso") return app.innerHTML = P.acceso(); if (r === "cuenta") return app.innerHTML = P.cuentaNueva(); if (r === "portal") { const h = location.hash; return C.abrir(app, a, b, () => location.hash === h); }
  const v = { "": P.inicio, propiedades: () => P.propiedades(q), propiedad: () => P.propiedad(a), producciones: () => P.producciones(q), produccion: () => P.produccion(a), servicios: P.servicios, planes: P.planes, agentes: P.agentes, contratar: () => P.contratar(q) }[r];
  app.innerHTML = P.marco(r, v ? v() : P.noHay("No encontramos esa página", "", "Ir al inicio")); P.contar(); montarMapa();
  const s = $(".sub [aria-current]"); if (s) s.parentElement.scrollLeft = s.offsetLeft - 60;
}
const repintar = () => { const y = scrollY; pintar(); scrollTo(0, y); };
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
  salir: () => C.salir(), pedirplan: (d, b) => C.pedirPlan(d.id, b), reintentar: () => { C.reintentar(); pintar(); }, ptab: d => C.ptab(d), ptodas: () => C.todas(), psel: () => C.elegidas(), pver: d => P.visor(C.fotosActuales(), d.i),
};
document.addEventListener("click", e => {
  P.cerrarDes(e.target);
  const b = e.target.closest("[data-a]"); if (e.target === $("#modal")) return $("#modal").close(); if (!b) return; if (b.tagName === "A") e.preventDefault();
  const k = b.dataset.a; if (ACC[k]) return ACC[k](b.dataset, b);
});
document.addEventListener("submit", e => {
  e.preventDefault(); const f = e.target, k = f.dataset.f, d = new FormData(f);
  if (k === "filtros") { P.leerFiltros(); P.cerrarDes(); P.abrirMas(false); if (innerWidth <= 960) $("#res").scrollIntoView({ behavior: "smooth" }); }
  else if (k === "buscar") { const q = new URLSearchParams([...d].filter(x => x[1])); const h = "#/propiedades?" + q; if (location.hash === h) pintar(); else location.hash = h; }
  else if (k === "wiz") P.avanzar(f); else if (k === "visita") P.enviarVisita(f); else if (k === "acceso") C.ingresar(f); else if (k === "cuenta") C.registrar(f);
});
document.addEventListener("input", e => { if ("precio" in e.target.dataset) P.escribirPrecio(e.target); if (e.target.closest("[data-f=filtros]")) P.leerFiltros(); const w = e.target.closest("[data-f=wiz]"); if (w) P.elegir(w); });
document.addEventListener("change", e => { const t = e.target, d = t.dataset; if (d.fil) P.ponerFiltro(d.fil, t.value); if (d.psel) C.elegir(d.psel); });
document.addEventListener("keydown", e => { if (e.key === "Escape") { const d = $(".des[open]"); if (d) { d.open = false; d.firstElementChild.focus(); } } if ($("#vis-f")?.isConnected && $("#modal").open) { if (e.key === "ArrowRight") P.mover(1); if (e.key === "ArrowLeft") P.mover(-1); } });
let x0; document.addEventListener("touchstart", e => x0 = e.touches[0].clientX, { passive: true }); document.addEventListener("touchend", e => { const dx = e.changedTouches[0].clientX - x0; if ($("#vis-f") && $("#modal").open && Math.abs(dx) > 40) P.mover(dx < 0 ? 1 : -1); });
document.addEventListener("mouseover", e => { const a = e.target.closest?.("[data-ver]"); if (a) cambiarFoto($(".serv-o .obt-foto img"), a.dataset.ver); const p = e.target.closest?.(".res .prop a"); resaltar(p?.hash.split("/").pop()); });
// Si el ERP trae novedades se redibuja, salvo que haya un formulario o una ventana en uso
await cargarErp(() => { if (!$("#modal").open && !$("#wiz") && !document.activeElement?.matches("input, select, textarea")) repintar(); });
pintar(); entrar();
