/* ==========================================================================
   ANIMACIONES — todo lo que se mueve, en un solo lugar (GSAP + ScrollTrigger)
   --------------------------------------------------------------------------
   Reglas que seguimos:
   - Solo animamos transform y opacity (son las propiedades baratas para el celu).
   - Si el usuario pidió "reducir movimiento" en su sistema, no hay desplazamientos.
   - Si GSAP no carga (sin internet, CDN caído), el sitio funciona igual y sin animar.
   ========================================================================== */

const hayGsap = () => typeof window.gsap !== "undefined";
const prefiereMenosMovimiento = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Curvas de aceleración propias (equivalentes a las de tokens.css)
const EASE_SALIDA = "expo.out";
const EASE_SUAVE = "power3.out";

/* ==========================================================================
   1. INICIO — se llama una vez, después de dibujar la página
   ========================================================================== */
export function iniciarAnimaciones() {
  if (!hayGsap()) return;
  const { gsap } = window;
  if (window.ScrollTrigger) gsap.registerPlugin(window.ScrollTrigger);

  // matchMedia de GSAP: lo de adentro solo corre si NO se pidió menos movimiento.
  // Si el usuario cambia la preferencia, GSAP deshace todo solo.
  const mm = gsap.matchMedia();
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    entradaHero();
    if (window.ScrollTrigger) {
      revelados();
      parallax();
      contadores();
    }
  });

  // Cuando terminan de cargar las fuentes, las alturas cambian: recalculamos los disparadores
  if (window.ScrollTrigger && document.fonts?.ready) {
    document.fonts.ready.then(() => window.ScrollTrigger.refresh());
  }
}

/* ==========================================================================
   2. HERO — entrada coreografiada (< 1,2 s en total)
   ========================================================================== */
function entradaHero() {
  const { gsap } = window;
  const hero = document.querySelector(".hero");
  if (!hero) return;

  const tl = gsap.timeline({ defaults: { ease: EASE_SALIDA } });

  tl.from(hero.querySelector(".hero__media img"), { scale: 1.08, opacity: 0, duration: 1.1, ease: EASE_SUAVE }, 0)
    // el título sube línea por línea desde atrás de su máscara
    .from(hero.querySelectorAll(".hero__titulo .linea-mascara > span"), { yPercent: 110, duration: 0.8, stagger: 0.08 }, 0.1)
    .from(hero.querySelector('[data-hero="sobre"]'), { opacity: 0, x: -12, duration: 0.5 }, 0.15)
    .from(hero.querySelector('[data-hero="bajada"]'), { opacity: 0, y: 16, duration: 0.6 }, 0.45)
    .from(hero.querySelector('[data-hero="precio"]'), { opacity: 0, y: 12, rotation: -6, duration: 0.6 }, 0.55)
    .from(hero.querySelectorAll('[data-hero="ctas"] > *'), { opacity: 0, y: 14, duration: 0.5, stagger: 0.06 }, 0.6)
    .from(hero.querySelector('[data-hero="meta"]'), { opacity: 0, duration: 0.5 }, 0.7);

  // Los elementos son clickeables desde el primer momento (la animación no bloquea nada)
}

/* ==========================================================================
   3. REVELADO AL SCROLLEAR
   Cada elemento con data-revelar="tipo" se anima al entrar en pantalla.
   Tipos: titulo | subir | lista | paso
   ========================================================================== */
function revelados() {
  const { gsap } = window;
  const base = { start: "top 88%", once: true };

  // Títulos: suben desde abajo con un leve recorte
  gsap.utils.toArray('[data-revelar="titulo"]').forEach((el) => {
    gsap.from(el, { y: 40, opacity: 0, duration: 0.9, ease: EASE_SALIDA, scrollTrigger: { trigger: el, ...base } });
  });

  // Bloques: suben y aparecen
  gsap.utils.toArray('[data-revelar="subir"]').forEach((el) => {
    gsap.from(el, { y: 32, opacity: 0, duration: 0.8, ease: EASE_SUAVE, scrollTrigger: { trigger: el, ...base } });
  });

  // Listas: cada hijo entra escalonado
  gsap.utils.toArray('[data-revelar="lista"]').forEach((lista) => {
    gsap.from(lista.children, {
      y: 20,
      opacity: 0,
      duration: 0.6,
      ease: EASE_SUAVE,
      stagger: 0.06,
      scrollTrigger: { trigger: lista, ...base },
    });
  });

  // Platos destacados: la foto aparece con un zoom que se asienta
  gsap.utils.toArray(".plato--destacado").forEach((card) => {
    const img = card.querySelector(".plato__media img");
    gsap.from(img, { scale: 1.18, opacity: 0, duration: 1.1, ease: EASE_SALIDA, clearProps: "transform,opacity", scrollTrigger: { trigger: card, ...base } });
    gsap.from(card.querySelector(".plato__cuerpo"), { y: 24, opacity: 0, duration: 0.7, delay: 0.25, ease: EASE_SUAVE, scrollTrigger: { trigger: card, ...base } });
  });

  // "Cómo pedir": los números grandes suben uno tras otro
  const pasos = gsap.utils.toArray('[data-revelar="paso"]');
  if (pasos.length) {
    gsap.from(pasos, {
      y: 60,
      opacity: 0,
      duration: 0.9,
      ease: EASE_SALIDA,
      stagger: 0.14,
      scrollTrigger: { trigger: pasos[0].parentElement, start: "top 80%", once: true },
    });
  }
}

/* ==========================================================================
   4. PARALLAX — solo en imágenes grandes (hero y mapa)
   ========================================================================== */
function parallax() {
  const { gsap } = window;
  gsap.utils.toArray("[data-parallax]").forEach((contenedor) => {
    const img = contenedor.querySelector("img");
    if (!img) return;
    gsap.to(img, {
      yPercent: -8,
      ease: "none",
      scrollTrigger: { trigger: contenedor, start: "top bottom", end: "bottom top", scrub: true },
    });
  });
}

/* ==========================================================================
   5. CONTADORES — los números suben desde 0 (ej: puntaje 4,8)
   ========================================================================== */
function contadores() {
  const { gsap } = window;
  gsap.utils.toArray("[data-contar]").forEach((el) => {
    const final = parseFloat(el.dataset.contar);
    const decimales = parseInt(el.dataset.decimales || "0", 10);
    const formato = (n) => n.toLocaleString("es-AR", { minimumFractionDigits: decimales, maximumFractionDigits: decimales });
    const objeto = { valor: 0 };

    gsap.to(objeto, {
      valor: final,
      duration: 1.6,
      ease: "power2.out",
      scrollTrigger: { trigger: el, start: "top 90%", once: true },
      onStart: () => (el.textContent = formato(0)),
      onUpdate: () => (el.textContent = formato(objeto.valor)),
      onComplete: () => (el.textContent = formato(final)),
    });
  });
}

/* ==========================================================================
   6. MICROINTERACCIONES (las llama main.js)
   ========================================================================== */

/** Contenido nuevo (ej: el menú) necesita registrar sus animaciones */
export function refrescarDisparadores() {
  if (hayGsap() && window.ScrollTrigger) window.ScrollTrigger.refresh();
}

/** El botón "+" se transforma en un check por un momento */
export function feedbackAgregado(boton) {
  if (!boton) return;
  const visual = boton.querySelector(".plato__accion-visual, svg");
  boton.classList.add("es-agregado");
  if (visual && !visual.dataset.original) visual.dataset.original = visual.innerHTML;
  if (visual?.classList.contains("plato__accion-visual")) {
    visual.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
  }
  if (hayGsap() && !prefiereMenosMovimiento()) {
    window.gsap.fromTo(boton, { scale: 0.9 }, { scale: 1, duration: 0.5, ease: "back.out(2)", clearProps: "transform" });
  }
  clearTimeout(boton._timer);
  boton._timer = setTimeout(() => {
    boton.classList.remove("es-agregado");
    if (visual?.dataset.original) visual.innerHTML = visual.dataset.original;
  }, 1400);
}

/** El contador del header "late" cuando cambia */
export function pulsoContador(elementos) {
  if (!hayGsap() || prefiereMenosMovimiento()) return;
  elementos.forEach((el) => {
    window.gsap.fromTo(el, { scale: 1.45 }, { scale: 1, duration: 0.45, ease: "power3.out", clearProps: "transform" });
  });
}

/** El total del ticket hace "tick" como una ticketera */
export function tickTotal(el) {
  if (!el || !hayGsap() || prefiereMenosMovimiento()) return;
  window.gsap.fromTo(el, { y: -6, opacity: 0.3 }, { y: 0, opacity: 1, duration: 0.35, ease: "power2.out" });
}

/** Los ítems del ticket entran uno tras otro al abrir el carrito */
export function entradaTicket(contenedor) {
  if (!contenedor || !hayGsap() || prefiereMenosMovimiento()) return;
  const items = contenedor.querySelectorAll(".ticket__item, .ticket__encabezado, .ticket__totales, .ticket--vacio > *");
  window.gsap.from(items, { y: 10, opacity: 0, duration: 0.4, stagger: 0.04, ease: "power2.out", delay: 0.12, clearProps: "all" });
}

/** Mostrar u ocultar un paso del checkout con un deslizamiento corto */
export function entradaPaso(el, direccion = 1) {
  if (!el || !hayGsap() || prefiereMenosMovimiento()) return;
  window.gsap.from(el, { x: 24 * direccion, opacity: 0, duration: 0.35, ease: "power2.out", clearProps: "all" });
}
