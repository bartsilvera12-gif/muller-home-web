/* Animaciones de entrada. El contenido es visible por defecto: solo se oculta mientras hay una animación
   en curso, y cada una tiene un cierre por tiempo. Si algo falla, la página queda completa.
   Con "movimiento reducido" activado en el sistema no se anima nada. */
const CURVA = "cubic-bezier(.2,.7,.2,1)", CENTRO = "45.9% 39.2%";
const TIPOS = {
  // Titulares: suben desde detrás de una línea
  titular: [[{ clipPath: "inset(0 -5% 100% -5%)", translate: "0 55%" }, { clipPath: "inset(-15% -5% -25% -5%)", translate: "0 0" }], 800],
  // Textos y tarjetas
  sube: [[{ opacity: 0, translate: "0 26px" }, { opacity: 1, translate: "0 0" }], 620],
  // Fotos: se destapan de abajo hacia arriba
  destapa: [[{ clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0 0 0 0)" }], 480],
  // Barras de color, líneas y medidores: crecen de izquierda a derecha
  barra: [[{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }], 650],
  // La cola gira y la foto se abre como un obturador
  cola: [[{ rotate: "-150deg", opacity: 0, transformOrigin: CENTRO }, { opacity: 1, offset: .35 }, { rotate: "0deg", opacity: 1, transformOrigin: CENTRO }], 1300],
  portada: [[{ clipPath: "circle(0% at 60% 45%)" }, { clipPath: "circle(110% at 60% 45%)" }], 650],
  obturador: [[{ clipPath: "circle(0%)" }, { clipPath: "circle(72%)" }], 950, 300],
  // Los ojos del lémur se abren
  ojo: [[{ scale: "1 0" }, { scale: "1 1.15", offset: .7 }, { scale: "1 1" }], 420, 160],
  suave: [[{ opacity: 0, translate: "0 10px" }, { opacity: 1, translate: "0 0" }], 320],
};
const SITIO = [
  [".hero h1 span, .banda h1, .encab h1, .cat-t h1, .pro-h h1, .port-h h1, .acc-f h1, .cierre h2, .tit h2, .serv h2, .cli h2, .crm-p h2", "titular"],
  [".hero-f", "portada"], [".obt-cola", "cola"], [".obt-foto", "obturador"], [".hero-sel .ojo, .pl li .ojo, .linea .ojo", "ojo"],
  [".prop-img, .produ-i, .servs-i, .curso-i, .cli-f .foto, .ag-f a, .gal > button, .gal-f figure > button, .vid-p", "destapa"],
  [".pl h2, .pl-p, .franja i, .barras i, .medidor i", "barra"],
  [".hero-t p, .hero-t .fila, .banda p, .busca, .encab > p, .encab .chips, .encab > .btn, .tit .enl, .prop-t, .produ h3, .produ p, .indice li, .serv .btn, .cli p, .cli .btn, .servs article > div:last-child, .agentes article > div:first-child, .fms, .pl .btn, .crm-p article, .cierre .btn, .port-g > div:first-child > :not(h1), .pro-g > div:first-child > :not(h1), .lista-s article, .curso h3, .curso h3 + p, .caja-v, .caja-v + article, .datos > div, .acc-f form, .acc-f .nota, .acc-d, .wiz form, .resu", "sube"],
];
const ADMIN = [[".barras i, .medidor i", "barra"], [".adm-t, .kpi, .tabla, .kan > section, .sem > section, .ed-planes fieldset, main > form, .alm", "suave"]];
const GRUPO = ".prop, .produ, .pl, .indice li, .servs article, .agentes article, .crm-p article, .curso, .lista-s article, .kan > section, .sem > section, fieldset";
const quieto = () => document.hidden || !Element.prototype.animate || matchMedia("(prefers-reduced-motion: reduce)").matches;
let pend = new Map, obs;

const crear = (el, tipo) => { const [cuadros, duration, previo = 0] = TIPOS[tipo]; const an = el.animate(cuadros, { duration, delay: previo, easing: CURVA, fill: "backwards" }); an.pause(); return an; };
function soltar(el, espera = 0) {
  const an = pend.get(el); if (!an) return; pend.delete(el); obs?.unobserve(el);
  const t = an.effect.getTiming(); an.effect.updateTiming({ delay: t.delay + espera }); an.play();
  setTimeout(() => { if (an.playState !== "finished" && an.playState !== "idle") an.cancel(); }, t.delay + espera + t.duration + 400);
}
function tanda(els) {
  const grupos = [], dentro = new Map;
  for (const el of els) { const g = el.closest(GRUPO) || el; let i = grupos.indexOf(g); if (i < 0) i = grupos.push(g) - 1; const j = dentro.get(g) || 0; dentro.set(g, j + 1); soltar(el, Math.min(i, 5) * 40 + Math.min(j, 6) * 30); }
}
const todo = () => { for (const an of pend.values()) an.cancel(); pend.clear(); obs?.disconnect(); };
const aLaVista = el => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };

export function entrar() {
  todo(); if (quieto()) return;
  const app = document.getElementById("app"), reglas = document.body.dataset.zona === "admin" ? ADMIN : SITIO;
  for (const [sel, tipo] of reglas) for (const el of app.querySelectorAll(sel)) if (!pend.has(el)) pend.set(el, crear(el, tipo));
  obs = new IntersectionObserver(l => tanda(l.filter(x => x.isIntersecting).map(x => x.target)), { threshold: 0, rootMargin: "0px 0px 12% 0px" });
  for (const el of pend.keys()) obs.observe(el);
  setTimeout(() => tanda([...pend.keys()].filter(aLaVista)), 900);
}
/** Anima un solo elemento, por ejemplo al cambiar de paso en la contratación. */
export function animar(el, tipo = "suave") { if (!el || quieto()) return; pend.set(el, crear(el, tipo)); soltar(el); }

// Nunca dejar contenido oculto al imprimir, al pasar a segundo plano o al llegar con el teclado
addEventListener("beforeprint", todo);
document.addEventListener("visibilitychange", () => { if (document.hidden) todo(); });
document.addEventListener("focusin", e => { for (const el of [...pend.keys()]) if (el.contains(e.target) && e.target.id !== "contenido") soltar(el); });
