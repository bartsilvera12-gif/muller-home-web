import { S, guardar, irA, $, $$, toast } from "./nucleo.js";
import { cargarErp } from "./erp.js";
import * as P from "./publico.js"; import * as C from "./portal.js"; import * as M from "./publicar.js"; import * as Q from "./equipo.js"; import * as N from "./panel.js"; import * as R from "./reservar.js";
import { fotoPortada } from "./escenas.js"; import { entrar } from "./entrada.js"; import { cerca, montarMapa, resaltar } from "./mapa.js"; import { idDeRuta } from "./ruta.mjs";
const app = $("#app"), TIT = { "": "Inicio", propiedades: "Propiedades", propiedad: "Propiedad", inmobiliarias: "Inmobiliarias", inmobiliaria: "Inmobiliaria", noticias: "Noticias", noticia: "Noticias", acceso: "Ingresar", olvide: "Pedir contraseña", cuenta: "Crear cuenta", portal: "Mi cuenta" };
// Direcciones de antes, que pueden estar compartidas
const VIEJAS = { servicios: "portal/servicios", planes: "portal/planes", producciones: "portal/producciones", produccion: "portal/producciones", contratar: "portal/contratar", agentes: "inmobiliarias" };
// Cada propiedad tiene su dirección (/propiedad/<código>/<título>), para Google y para compartir. El resto de la página va después del #
const leer = () => { const id = location.hash.startsWith("#/") ? "" : idDeRuta(location.pathname); if (id) return [["propiedad", id], new URLSearchParams()]; const [r, q] = location.hash.replace(/^#\/?/, "").split("?"); return [r.split("/"), new URLSearchParams(q)]; };
export function pintar() {
  const [[r = "", a = "", b], q] = leer(), conHash = location.hash.startsWith("#/");
  if (r === "propiedad" && a && conHash) history.replaceState(null, "", P.direccionDe(a)); // enlaces de antes: #/propiedad/<código>
  else if (conHash && location.pathname !== "/") history.replaceState(null, "", "/" + location.hash);
  if (VIEJAS[r]) return irA("#/" + VIEJAS[r]); document.title = r === "propiedad" && P.tituloDe(a) || `${TIT[r] || "Página no encontrada"} · Muller Home`; document.body.dataset.zona = r;
  if (r === "publicar") return irA(P.conSesion() ? "#/portal/publicar" : "#/cuenta");
  if (r === "acceso") return app.innerHTML = P.acceso(); if (r === "olvide") return app.innerHTML = P.olvide(); if (r === "cuenta") return app.innerHTML = P.cuentaNueva(a); if (r === "portal") { const h = location.hash; return C.abrir(app, a, b, q, () => location.hash === h); }
  const v = { "": P.inicio, propiedades: () => P.propiedades(q), propiedad: () => P.propiedad(a), inmobiliarias: P.inmobiliarias, inmobiliaria: () => P.inmobiliaria(a, q), noticias: P.noticias, noticia: () => P.noticia(a) }[r];
  app.innerHTML = P.marco(r, v ? v() : P.noHay("No encontramos esa página", "", "Ir al inicio")); P.contar(); montarMapa();
}
const repintar = () => { const y = scrollY; pintar(); scrollTo(0, y); };
let ultima = "", cuando = 0;
const cambiar = () => {
  if (location.href === ultima && performance.now() - cuando < 100) return; // el navegador avisa el mismo cambio dos veces
  $("#modal").close(); pintar(); scrollTo(0, 0); entrar(); $("#contenido")?.focus({ preventScroll: true }); ultima = location.href; cuando = performance.now();
};
addEventListener("hashchange", cambiar); addEventListener("popstate", cambiar);
// Los enlaces de la página se abren sin recargarla
document.addEventListener("click", e => {
  const a = e.target.closest("a[href]"); if (!a || a.dataset.a || a.target || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || a.origin !== location.origin) return;
  if (!(a.pathname === "/" && a.hash.startsWith("#/") || idDeRuta(a.pathname))) return;
  e.preventDefault(); if (a.pathname === location.pathname && a.hash === location.hash) return;
  history.pushState(null, "", a.pathname + a.hash); cambiar();
});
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
  fav: (d, b) => { const on = S.favoritos.includes(d.id); S.favoritos = on ? S.favoritos.filter(x => x !== d.id) : [...S.favoritos, d.id]; guardar(); C.favorita(d.id, !on); b.setAttribute("aria-pressed", !on); if (b.classList.contains("btn")) b.textContent = on ? "Guardar" : "Guardada"; toast(on ? "Quitada de guardadas" : "Propiedad guardada"); },
  vista: d => { P.ponerFiltro("vista", d.id); if (d.subir) $("#res").scrollIntoView(); }, cerca: (d, b) => cerca(b), cerrarzona: () => $(".mapa-r")?.remove(), explora: d => P.explora(d.k, d.id), limpiar: () => { history.replaceState(null, "", "#/propiedades"); const abierto = $("#mas") && !$("#mas").hidden; repintar(); P.abrirMas(abierto); }, mas: () => P.abrirMas($("#mas").hidden),
  visor: d => P.visor(lista(d), d.i), mover: d => P.mover(d.i), video: d => P.video(lista(d), d.t), pausa: () => P.pausa(), visita: d => P.visita(d.id), paso: d => P.irPaso(d.i),
  compartir: async () => { try { if (navigator.share) await navigator.share({ title: document.title, url: location.href }); else { await navigator.clipboard.writeText(location.href); toast("Enlace copiado"); } } catch (e) { if (e.name !== "AbortError") toast("No se pudo copiar el enlace"); } },
  rmes: d => R.mes(d.id), rdia: d => R.dia(d.id), rhora: d => R.hora(d.id), rdias: () => R.reintentarDias(), rplan: d => R.elegirPlan(d.id), rpaso: d => R.irPaso(d.i), rcancelar: (d, b) => R.cancelar(d.id, b, pintar),
  cliente: d => N.fichaCliente(C.datos(), d.id, d.de), borrarcliente: (d, b) => N.borrarCliente(d.id, b, pintar), leido: (d, b) => N.leido(C.datos(), d.id, !!d.v, b, pintar),
  agente: d => Q.fichaAgente(d.id, C.datos()), quitaragente: (d, b) => Q.quitar(d.id, b, pintar), copiar: () => Q.copiar(), masactividad: (d, b) => Q.masActividad(b), quitarlogo: () => Q.quitarLogo(),
  retirar: (d, b) => M.retirar(d.id, b, pintar), fquitar: d => M.quitarFoto(+d.i), fportada: d => M.portada(+d.i), miubic: (d, b) => M.miUbicacion(b), sinpunto: () => M.sinPunto(),
  verclave: (d, b) => P.verClave(b), salir: () => C.salir(), pedirpub: (d, b) => C.pedirPublicacion(d.id, b), reintentar: () => { C.reintentar(); pintar(); }, ptab: d => C.ptab(d), ptodas: () => C.todas(), psel: () => C.elegidas(), pver: d => P.visor(C.fotosActuales(), d.i),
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
  else if (k === "wiz") P.avanzar(f); else if (k === "visita") P.enviarVisita(f); else if (k === "acceso") C.ingresar(f); else if (k === "cuenta") C.registrar(f); else if (k === "olvide") C.olvide(f, x => { app.innerHTML = P.enviado(x); $("#contenido").focus(); }); else if (k === "carga") M.enviar(f); else if (k === "perfil") Q.guardarPerfil(f); else if (k === "reserva") R.avanzar(f); else if (k === "cliente") N.guardarCliente(f, pintar); else if (k === "datos") N.guardarDatos(f, pintar); else if (k === "agente") Q.guardarAgente(f, e.submitter, pintar);
});
document.addEventListener("input", e => { if ("precio" in e.target.dataset) P.escribirPrecio(e.target); if (e.target.closest("[data-f=filtros]")) P.leerFiltros(); const c = e.target.closest("[data-f=calc]"); if (c) P.calcular(c); const w = e.target.closest("[data-f=wiz]"); if (w) P.elegir(w); const m = e.target.closest("[data-f=carga]"); if (m && e.target.type !== "file") M.tomar(m); const r = e.target.closest("[data-f=reserva]"); if (r) R.tomar(r); if ("cli" in e.target.dataset) N.buscar(e.target.value); });
document.addEventListener("change", e => { const t = e.target, d = t.dataset; if (d.fil) P.ponerFiltro(d.fil, t.value); if (d.psel) C.elegir(d.psel); if (d.agente) location.hash = `#/portal/${d.agente}${t.value ? `?agente=${t.value}` : ""}`; if (t.name === "archivos") M.subirFotos(t); if (t.name === "logo") Q.subirLogo(t); if (t.name === "comprobante") R.pagar(t, pintar); });
document.addEventListener("keydown", e => { if (e.key === "Escape") { const d = $(".des[open]"); if (d) { d.open = false; d.firstElementChild.focus(); } } if ($("#vis-f")?.isConnected && $("#modal").open) { if (e.key === "ArrowRight") P.mover(1); if (e.key === "ArrowLeft") P.mover(-1); } });
let x0; document.addEventListener("touchstart", e => x0 = e.touches[0].clientX, { passive: true }); document.addEventListener("touchend", e => { const dx = e.changedTouches[0].clientX - x0; if ($("#vis-f") && $("#modal").open && Math.abs(dx) > 40) P.mover(dx < 0 ? 1 : -1); });
document.addEventListener("mouseover", e => { const p = e.target.closest?.(".res .prop a, .zona .mini"); resaltar(p && idDeRuta(p.pathname)); });
// Si el ERP trae novedades se redibuja, salvo que haya un formulario o una ventana en uso
await cargarErp(() => { if (!$("#modal").open && !$("#wiz") && !$("#pub-w") && !document.activeElement?.matches("input, select, textarea")) repintar(); });
pintar(); entrar();
