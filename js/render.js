/* ==========================================================================
   RENDER — arma el HTML de la página a partir de config.js
   --------------------------------------------------------------------------
   Regla de oro: cada tipo de bloque tiene UNA sola función que lo dibuja.
   Si querés cambiar cómo se ve una card de plato, se cambia en un solo lugar
   (plantillaPlato) y se actualizan las 16.
   ========================================================================== */

/* ==========================================================================
   1. HERRAMIENTAS
   ========================================================================== */

/** Formatea un número como precio argentino: 12500 → "$ 12.500" */
const formateador = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 });
export function formatearPrecio(numero) {
  const signo = numero < 0 ? "− " : "";
  return `${signo}$ ${formateador.format(Math.abs(Math.round(numero)))}`;
}

/** Escapa texto para meterlo en HTML sin riesgo (evita que un "<" rompa la página) */
export function escapar(texto = "") {
  return String(texto)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/**
 * Devuelve la URL de una imagen.
 * - "photo-xxxx" → foto de Unsplash recortada al tamaño pedido, en formato moderno.
 * - cualquier otra cosa → ruta a un archivo propio (se usa tal cual).
 */
export function urlImagen(src, ancho, alto) {
  if (!src) return "";
  if (!src.startsWith("photo-")) return src;
  const params = new URLSearchParams({ auto: "format", fit: "crop", w: ancho, q: "70" });
  if (alto) params.set("h", alto);
  return `https://images.unsplash.com/${src}?${params}`;
}

/**
 * Genera una etiqueta <img> completa y optimizada.
 * opciones: { alt, ancho, alto, anchos: [..], sizes, lazy, clase, prioridad }
 */
export function imagen(src, { alt = "", ancho, alto, anchos = [ancho], sizes = "100vw", lazy = true, clase = "", prioridad = false }) {
  const proporcion = alto / ancho;
  const esUnsplash = src?.startsWith("photo-");
  // srcset: el navegador elige el tamaño justo según la pantalla (ahorra datos en 4G)
  const srcset = esUnsplash
    ? anchos.map((w) => `${urlImagen(src, w, Math.round(w * proporcion))} ${w}w`).join(", ")
    : "";
  return `<img
    src="${urlImagen(src, ancho, alto)}"
    ${srcset ? `srcset="${srcset}" sizes="${sizes}"` : ""}
    alt="${escapar(alt)}"
    width="${ancho}" height="${alto}"
    ${lazy ? 'loading="lazy"' : ""}
    decoding="async"
    ${prioridad ? 'fetchpriority="high"' : ""}
    ${clase ? `class="${clase}"` : ""}>`;
}

/** Convierte "*palabra*" en <span class="acento">palabra</span> (para títulos) */
function conAcentos(texto) {
  return escapar(texto).replace(/\*(.+?)\*/g, '<span class="acento">$1</span>');
}

/* ==========================================================================
   2. ÍCONOS (SVG inline, estilo Lucide)
   ========================================================================== */
const trazos = {
  mas: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  menos: '<path d="M5 12h14"/>',
  cerrar: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  bolsa: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
  mensaje: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  enviar: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  reloj: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  moto: '<circle cx="18.5" cy="17.5" r="3.5"/><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="15" cy="5" r="1"/><path d="M12 17.5V14l-3-3 4-3 2 3h2"/>',
  local: '<path d="M3 21h18"/><path d="M5 21V8l7-5 7 5v13"/><path d="M9 21v-6h6v6"/>',
  flecha: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  flechaIzq: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
  lapiz: '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',
  tacho: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
  copiar: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  llegar: '<path d="M3 11 22 2l-9 19-2-8-8-2Z"/>',
  instagram: '<rect width="20" height="20" x="2" y="2" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><path d="M17.5 6.5h.01"/>',
  facebook: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
  tiktok: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  estrella: '<path fill="currentColor" stroke="none" d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>',
};

/** Devuelve un SVG listo para insertar. Siempre aria-hidden: el texto lo pone el botón. */
export function icono(nombre, clase = "") {
  return `<svg class="${clase}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${trazos[nombre] ?? ""}</svg>`;
}

function estrellas(cantidad) {
  let html = "";
  for (let i = 1; i <= 5; i++) html += icono("estrella", i > cantidad ? "es-vacia" : "");
  return `<span class="estrellas" role="img" aria-label="${cantidad} de 5 estrellas">${html}</span>`;
}

/* ==========================================================================
   3. TEMA Y MARCA
   ========================================================================== */

/** Si config.js trae colores, pisan a los de tokens.css */
export function aplicarTema(tema) {
  const raiz = document.documentElement.style;
  const mapa = {
    fondo: "--color-fondo",
    texto: "--color-texto",
    acento: "--color-acento",
    superficie: "--color-superficie",
    textoSobreAcento: "--color-sobre-acento",
  };
  for (const [clave, variable] of Object.entries(mapa)) {
    if (tema?.[clave]) raiz.setProperty(variable, tema[clave]);
  }
}

/** Logo: imagen si hay, si no el texto con el punto en color de acento */
export function plantillaLogo(negocio) {
  if (negocio.logoImagen) {
    return `<img class="logo-img" src="${escapar(negocio.logoImagen)}" alt="${escapar(negocio.nombre)}" width="120" height="36">`;
  }
  const texto = escapar(negocio.logoTexto || negocio.nombre);
  const conPunto = texto.endsWith(".") ? `${texto.slice(0, -1)}<span class="logo__punto">.</span>` : texto;
  return `<span class="logo" aria-label="${escapar(negocio.nombre)}">${conPunto}</span>`;
}

/* ==========================================================================
   4. HERO
   ========================================================================== */
export function plantillaHero({ hero, plato, negocio, entrega }) {
  const lineas = hero.lineas
    .map((l) => `<span class="linea-mascara"><span>${conAcentos(l)}</span></span>`)
    .join("");

  return `
    <div class="hero__media" data-parallax>
      ${imagen(hero.imagen, {
        alt: hero.imagenAlt,
        ancho: 1600,
        alto: 1200,
        anchos: [640, 960, 1280, 1600, 2000],
        sizes: "(min-width: 1024px) 66vw, 100vw",
        lazy: false,
        prioridad: true,
      })}
    </div>
    <div class="hero__contenido contenedor">
      <p class="sobretitulo" data-hero="sobre">${escapar(hero.sobretitulo)}</p>
      <h1 class="hero__titulo">${lineas}<span class="sr-only"> — ${escapar(negocio.nombre)}, ${escapar(negocio.ciudad)}</span></h1>
      <p class="hero__bajada" data-hero="bajada">${escapar(hero.bajada)}</p>
      ${
        plato
          ? `<p class="hero__precio" data-hero="precio">
              <span>${escapar(plato.nombre)}</span>
              <span class="hero__precio-sep" aria-hidden="true"></span>
              <strong class="precio">${formatearPrecio(plato.precio)}</strong>
            </p>`
          : ""
      }
      <div class="hero__ctas" data-hero="ctas">
        ${
          plato
            ? `<button class="btn btn--acento" type="button" data-abrir-plato="${plato.id}">
                Pedila ahora ${icono("flecha", "btn__flecha")}
              </button>`
            : ""
        }
        <a class="btn" href="#menu">Ver la carta</a>
      </div>
      <ul class="hero__meta" role="list" data-hero="meta">
        ${entrega.delivery ? `<li class="hero__meta-item">${icono("moto")} Delivery en ${escapar(entrega.demoraDelivery)}</li>` : ""}
        ${entrega.retiro ? `<li class="hero__meta-item">${icono("local")} Retiro en ${escapar(entrega.demoraRetiro)}</li>` : ""}
        <li class="hero__meta-item">${icono("pin")} ${escapar(negocio.direccion)}</li>
      </ul>
    </div>`;
}

/* ==========================================================================
   5. PROMO DEL DÍA
   ========================================================================== */

/**
 * info = { promo, esHoy, diaTexto, otras: [promos] }
 */
export function plantillaPromo({ promo, esHoy, diaTexto, otras }) {
  const ahorro = promo.precioAntes ? Math.round((1 - promo.precio / promo.precioAntes) * 100) : 0;
  const otrasTexto = otras.length ? `También en la semana: ${otras.map((p) => p.titulo).join(" · ")}.` : "";

  return `
    <div class="promo__caja" data-revelar="subir">
      <div class="promo__texto">
        <p class="promo__dia">
          <span class="promo__dia-chip">${esHoy ? "Hoy" : "Se viene"}</span>
          ${escapar(diaTexto)}
        </p>
        <h2 class="promo__titulo" id="promo-titulo">${escapar(promo.titulo)}</h2>
        <p class="promo__desc">${escapar(promo.descripcion)}</p>
        <p class="promo__precios">
          <span class="promo__precio precio">${formatearPrecio(promo.precio)}</span>
          ${promo.precioAntes ? `<span class="promo__antes precio"><span class="sr-only">Antes </span>${formatearPrecio(promo.precioAntes)}</span>` : ""}
          ${ahorro > 0 ? `<span class="promo__ahorro">${ahorro}% menos</span>` : ""}
        </p>
        <div class="promo__acciones">
          ${
            esHoy
              ? `<button class="btn btn--oscuro" type="button" data-agregar-promo="${promo.id}">
                  ${icono("mas")} <span class="btn__texto">La quiero</span>
                </button>`
              : `<a class="btn btn--oscuro" href="#menu">Mientras tanto, la carta ${icono("flecha", "btn__flecha")}</a>`
          }
        </div>
        ${otrasTexto ? `<p class="promo__otras">${escapar(otrasTexto)}</p>` : ""}
      </div>
      <div class="promo__media">
        ${imagen(promo.imagen, {
          alt: promo.imagenAlt,
          ancho: 900,
          alto: 700,
          anchos: [480, 720, 900, 1200],
          sizes: "(min-width: 768px) 45vw, 100vw",
        })}
      </div>
    </div>`;
}

/* ==========================================================================
   6. MENÚ
   ========================================================================== */

/** LA card de plato. Una sola plantilla con dos variantes: "destacado" y "fila". */
export function plantillaPlato(plato, variante = "fila") {
  const esDestacado = variante === "destacado";
  const tieneOpciones = plato.opciones?.length > 0;
  const accion = tieneOpciones ? `data-abrir-plato="${plato.id}"` : `data-agregar-directo="${plato.id}"`;
  const etiquetaAccion = tieneOpciones ? `Elegir ${plato.nombre}` : `Agregar ${plato.nombre} al pedido`;

  const foto = esDestacado
    ? imagen(plato.imagen, {
        alt: plato.imagenAlt,
        ancho: 800,
        alto: 600,
        anchos: [480, 640, 800, 1100],
        sizes: "(min-width: 768px) 40vw, 100vw",
      })
    : imagen(plato.imagen, { alt: plato.imagenAlt, ancho: 208, alto: 208, anchos: [176, 208, 320], sizes: "104px" });

  const etiqueta = plato.etiqueta ? `<span class="plato__etiqueta">${escapar(plato.etiqueta)}</span>` : "";
  const precio = `<span class="plato__precio precio">${formatearPrecio(plato.precio)}</span>`;

  if (esDestacado) {
    return `
      <article class="plato plato--destacado" data-plato="${plato.id}">
        <div class="plato__media">${foto}${etiqueta}</div>
        <div class="plato__cuerpo">
          <h4 class="plato__nombre display">${escapar(plato.nombre)}</h4>
          <p class="plato__desc">${escapar(plato.descripcion)}</p>
          <div class="plato__pie">
            ${precio}
            <button class="btn btn--acento btn--sm plato__accion" type="button" ${accion} aria-label="${escapar(etiquetaAccion)}">
              <span class="plato__accion-visual">${icono("mas")}</span> Agregar
            </button>
          </div>
        </div>
      </article>`;
  }

  return `
    <article class="plato plato--fila" data-plato="${plato.id}">
      <div class="plato__media">${foto}</div>
      <div class="plato__cuerpo">
        <div class="plato__titulo-fila">
          <h4 class="plato__nombre">${escapar(plato.nombre)}</h4>
          ${etiqueta}
        </div>
        <p class="plato__desc">${escapar(plato.descripcion)}</p>
        ${precio}
      </div>
      <button class="btn-icono btn-icono--acento plato__accion" type="button" ${accion} aria-label="${escapar(etiquetaAccion)}">
        <span class="plato__accion-visual">${icono("mas")}</span>
      </button>
    </article>`;
}

/** Tabs de categorías */
export function plantillaTabs(categorias, platos) {
  const tabs = categorias
    .map((c) => {
      const cant = platos.filter((p) => p.categoria === c.id).length;
      return `<a class="tabs__tab" href="#cat-${c.id}" data-tab="${c.id}">
        ${escapar(c.nombre)} <span class="tabs__num">${String(cant).padStart(2, "0")}</span>
      </a>`;
    })
    .join("");
  // Se inserta dentro de <nav class="tabs"> (está en index.html)
  return `<div class="contenedor">
      <div class="tabs__lista" data-tabs>${tabs}<span class="tabs__indicador" data-tabs-indicador aria-hidden="true"></span></div>
    </div>`;
}

/** Todas las categorías con sus platos */
export function plantillaCategorias(categorias, platos) {
  return categorias
    .map((cat) => {
      const lista = platos.filter((p) => p.categoria === cat.id);
      const destacado = lista.find((p) => p.destacado);
      const resto = lista.filter((p) => p !== destacado);

      return `
        <section class="categoria" id="cat-${cat.id}" data-categoria="${cat.id}" aria-labelledby="titulo-${cat.id}">
          <header class="categoria__cabecera">
            <h3 class="categoria__titulo" id="titulo-${cat.id}" data-revelar="titulo">${escapar(cat.nombre)}</h3>
            ${cat.bajada ? `<p class="categoria__bajada">${escapar(cat.bajada)}</p>` : ""}
          </header>
          <div class="categoria__cuerpo">
            ${destacado ? plantillaPlato(destacado, "destacado") : ""}
            <div class="categoria__lista ${destacado ? "" : "categoria__lista--completa"}" data-revelar="lista">
              ${resto.map((p) => plantillaPlato(p, "fila")).join("")}
            </div>
          </div>
        </section>`;
    })
    .join("");
}

/* ==========================================================================
   7. MODAL DE PLATO (opciones, extras, nota y cantidad)
   ========================================================================== */
export function plantillaModalPlato(plato, gruposOpciones) {
  const grupos = (plato.opciones || [])
    .map((clave) => {
      const g = gruposOpciones[clave];
      if (!g) return "";
      const esUnica = g.tipo === "unica";
      const ayuda = esUnica
        ? `<span class="grupo__ayuda grupo__ayuda--requerido">Elegí 1</span>`
        : `<span class="grupo__ayuda">${g.max > 1 ? `Hasta ${g.max}` : "Opcional"}</span>`;

      const opciones = g.opciones
        .map(
          (op, i) => `
          <label class="opcion">
            <input class="opcion__input" type="${esUnica ? "radio" : "checkbox"}" name="${clave}" value="${i}" ${esUnica && i === 0 ? "checked" : ""}>
            <span class="opcion__marca">${icono("check")}</span>
            <span class="opcion__nombre">${escapar(op.nombre)}</span>
            ${op.precio ? `<span class="opcion__precio">${op.precio > 0 ? "+ " : ""}${formatearPrecio(op.precio)}</span>` : ""}
          </label>`
        )
        .join("");

      return `
        <fieldset class="grupo" data-grupo="${clave}" ${g.max ? `data-max="${g.max}"` : ""}>
          <legend class="grupo__leyenda">${escapar(g.titulo)} ${ayuda}</legend>
          <div class="grupo__opciones">${opciones}</div>
        </fieldset>`;
    })
    .join("");

  return `
    <form class="dialogo__panel" method="dialog" data-form-plato="${plato.id}" novalidate>
      <button class="btn-icono modal-plato__cerrar" type="button" data-cerrar aria-label="Cerrar">${icono("cerrar")}</button>
      <div class="dialogo__cuerpo">
        <div class="modal-plato__media">
          ${imagen(plato.imagen, { alt: plato.imagenAlt, ancho: 880, alto: 550, anchos: [480, 720, 880, 1200], sizes: "(min-width: 768px) 44rem, 100vw", lazy: false })}
        </div>
        <div class="modal-plato__info">
          <h2 class="modal-plato__nombre" id="modal-plato-titulo">${escapar(plato.nombre)}</h2>
          <p class="modal-plato__desc">${escapar(plato.descripcion)}</p>
          <p class="modal-plato__precio-base precio">Desde ${formatearPrecio(plato.precio)}</p>
        </div>
        ${grupos}
        <div class="grupo">
          <label class="campo">
            <span class="campo__label">Nota para la cocina <span class="campo__opcional">(opcional)</span></span>
            <textarea class="campo__input" name="nota" rows="2" maxlength="140" placeholder="Ej: el pan bien tostado, la salsa aparte"></textarea>
          </label>
        </div>
      </div>
      <div class="dialogo__pie modal-plato__pie">
        <div class="cantidad" data-cantidad>
          <button class="cantidad__btn" type="button" data-restar aria-label="Restar uno">${icono("menos")}</button>
          <output class="cantidad__valor" data-cantidad-valor aria-live="polite">1</output>
          <button class="cantidad__btn" type="button" data-sumar aria-label="Sumar uno">${icono("mas")}</button>
        </div>
        <button class="btn btn--acento" type="submit">
          <span>Agregar</span>
          <span class="precio" data-total-modal>${formatearPrecio(plato.precio)}</span>
        </button>
      </div>
    </form>`;
}

/* ==========================================================================
   8. TICKET (carrito)
   ========================================================================== */
export function plantillaItemTicket(item) {
  // "+" para lo que se suma con costo, "·" para elecciones y "sin ..."
  const detalle = item.opciones
    .map((o) => `<li>${o.precio > 0 ? "+" : "·"} ${escapar(o.nombre)}${o.precio ? ` (${formatearPrecio(o.precio)})` : ""}</li>`)
    .join("");

  return `
    <li class="ticket__item" data-item="${item.uid}">
      <div class="ticket__fila">
        <span class="ticket__cant">${item.cantidad}×</span>
        <span class="ticket__nombre">${escapar(item.nombre)}</span>
        <span class="ticket__importe">${formatearPrecio(item.precioUnitario * item.cantidad)}</span>
      </div>
      ${detalle ? `<ul class="ticket__detalle">${detalle}</ul>` : ""}
      ${item.nota ? `<p class="ticket__nota">“${escapar(item.nota)}”</p>` : ""}
      <div class="ticket__acciones">
        <div class="cantidad cantidad--chica">
          <button class="cantidad__btn" type="button" data-item-restar="${item.uid}" aria-label="${item.cantidad === 1 ? "Quitar" : "Restar uno de"} ${escapar(item.nombre)}">${icono(item.cantidad === 1 ? "tacho" : "menos")}</button>
          <span class="cantidad__valor">${item.cantidad}</span>
          <button class="cantidad__btn" type="button" data-item-sumar="${item.uid}" aria-label="Sumar uno de ${escapar(item.nombre)}">${icono("mas")}</button>
        </div>
        <button class="ticket__mini-btn" type="button" data-item-nota="${item.uid}" aria-expanded="false">${icono("lapiz")} Nota</button>
        <button class="ticket__mini-btn ticket__mini-btn--quitar" type="button" data-item-quitar="${item.uid}">Quitar</button>
      </div>
      <input class="ticket__nota-input" type="text" maxlength="140" value="${escapar(item.nota)}" placeholder="Ej: sin sal en las papas" data-item-nota-input="${item.uid}" aria-label="Nota para ${escapar(item.nombre)}" hidden>
    </li>`;
}

export function plantillaTicket({ negocio, items, subtotal, ahora }) {
  if (!items.length) {
    return `
      <div class="ticket ticket--vacio">
        <p class="ticket__meta">Comanda nº —</p>
        <p class="ticket__vacio-titulo">Todavía no pediste nada</p>
        <p class="ticket__vacio-texto">Elegí algo de la carta y lo vas a ver acá, como en la comanda de la cocina.</p>
        <button class="btn" type="button" data-ir-menu>Ver la carta ${icono("flecha", "btn__flecha")}</button>
      </div>`;
  }
  return `
    <div class="ticket">
      <div class="ticket__encabezado">
        <p class="ticket__local">${escapar(negocio.nombre)}</p>
        <p class="ticket__meta">Comanda · ${escapar(ahora)}</p>
      </div>
      <ul class="ticket__lista" role="list">
        ${items.map(plantillaItemTicket).join("")}
      </ul>
      <div class="ticket__totales">
        <div class="ticket__total-fila ticket__total-fila--final">
          <span>Subtotal</span><span data-tick>${formatearPrecio(subtotal)}</span>
        </div>
      </div>
    </div>`;
}

/* ==========================================================================
   9. PASOS DE ENTREGA Y PAGO (dentro del drawer)
   ========================================================================== */
export function plantillaPasoEntrega({ entrega, datos }) {
  const opcionEntrega = (valor, titulo, sub, icon) => `
    <label class="opcion">
      <input class="opcion__input" type="radio" name="tipoEntrega" value="${valor}" ${datos.tipoEntrega === valor ? "checked" : ""}>
      <span class="opcion__marca">${icono("check")}</span>
      <span class="opcion__nombre"><strong>${titulo}</strong><span class="opcion__sub">${sub}</span></span>
      ${icono(icon, "opcion__icono")}
    </label>`;

  const zonas = entrega.zonas
    .map((z, i) => `<option value="${i}" ${String(datos.zona) === String(i) ? "selected" : ""}>${escapar(z.nombre)} — ${formatearPrecio(z.costo)}</option>`)
    .join("");

  return `
    <fieldset class="grupo grupo--plano">
      <legend class="grupo__leyenda">¿Cómo lo querés?</legend>
      <div class="grupo__opciones grupo__opciones--chips">
        ${entrega.delivery ? opcionEntrega("delivery", "Delivery", escapar(entrega.demoraDelivery), "moto") : ""}
        ${entrega.retiro ? opcionEntrega("retiro", "Retiro", escapar(entrega.demoraRetiro), "local") : ""}
      </div>
    </fieldset>

    <div class="drawer__bloque" data-campos-delivery ${datos.tipoEntrega === "delivery" ? "" : "hidden"}>
      <label class="campo">
        <span class="campo__label">Zona</span>
        <select class="campo__input" name="zona" data-campo="zona">
          <option value="">Elegí tu barrio</option>
          ${zonas}
        </select>
        <span class="campo__ayuda">${entrega.envioGratisDesde ? `Envío gratis en pedidos desde ${formatearPrecio(entrega.envioGratisDesde)}.` : ""}</span>
      </label>
      <label class="campo">
        <span class="campo__label">Dirección</span>
        <input class="campo__input" name="direccion" type="text" autocomplete="street-address" placeholder="Calle, número, piso y depto" value="${escapar(datos.direccion)}" data-campo="direccion">
      </label>
      <label class="campo">
        <span class="campo__label">Entre calles o referencia <span class="campo__opcional">(opcional)</span></span>
        <input class="campo__input" name="referencia" type="text" placeholder="Ej: entre Alberti y Rawson, portón negro" value="${escapar(datos.referencia)}">
      </label>
    </div>

    <label class="campo">
      <span class="campo__label">Tu nombre</span>
      <input class="campo__input" name="nombre" type="text" autocomplete="given-name" placeholder="Para saber de quién es el pedido" value="${escapar(datos.nombre)}" data-campo="nombre">
    </label>`;
}

export function plantillaPasoPago({ pagos, datos, resumen, negocio }) {
  const opcion = (valor, titulo) => `
    <label class="opcion">
      <input class="opcion__input" type="radio" name="pago" value="${valor}" ${datos.pago === valor ? "checked" : ""}>
      <span class="opcion__marca">${icono("check")}</span>
      <span class="opcion__nombre"><strong>${titulo}</strong></span>
    </label>`;

  const dato = (etiqueta, valor) => `
    <div class="dato-copiable">
      <span><span class="campo__ayuda">${etiqueta}</span><span class="dato-copiable__valor">${escapar(valor)}</span></span>
      <button class="btn-icono" type="button" data-copiar="${escapar(valor)}" aria-label="Copiar ${etiqueta.toLowerCase()}">${icono("copiar")}</button>
    </div>`;

  const t = pagos.transferencia;
  const mp = pagos.mercadoPago;

  return `
    <fieldset class="grupo grupo--plano">
      <legend class="grupo__leyenda">¿Cómo pagás?</legend>
      <div class="grupo__opciones">
        ${pagos.efectivo?.activo ? opcion("efectivo", "Efectivo") : ""}
        ${t ? opcion("transferencia", "Transferencia") : ""}
        ${mp ? opcion("mercadopago", "Mercado Pago") : ""}
      </div>
    </fieldset>

    <div data-pago-detalle="efectivo" ${datos.pago === "efectivo" ? "" : "hidden"} class="drawer__bloque drawer__bloque--chico">
      <label class="campo">
        <span class="campo__label">¿Con cuánto pagás? <span class="campo__opcional">(para llevarte el cambio)</span></span>
        <span class="campo__con-prefijo">
          <span class="campo__prefijo">$</span>
          <input class="campo__input" name="pagaCon" type="text" inputmode="numeric" placeholder="Ej: 20000" value="${escapar(datos.pagaCon)}" data-campo="pagaCon">
        </span>
      </label>
      <p class="vuelto" data-vuelto hidden><span>Tu vuelto</span><strong class="precio" data-vuelto-monto></strong></p>
    </div>

    ${
      t
        ? `<div data-pago-detalle="transferencia" ${datos.pago === "transferencia" ? "" : "hidden"} class="drawer__bloque drawer__bloque--chico">
            ${dato("Alias", t.alias)}
            <p class="campo__ayuda">A nombre de ${escapar(t.titular)}${t.banco ? ` · ${escapar(t.banco)}` : ""}. Mandá el comprobante por WhatsApp después del pedido.</p>
          </div>`
        : ""
    }
    ${
      mp
        ? `<div data-pago-detalle="mercadopago" ${datos.pago === "mercadopago" ? "" : "hidden"} class="drawer__bloque drawer__bloque--chico">
            ${dato("Alias de Mercado Pago", mp.alias)}
            ${mp.link ? `<a class="btn" href="${escapar(mp.link)}" target="_blank" rel="noopener">Pagar con link de Mercado Pago ${icono("flecha", "btn__flecha")}</a>` : ""}
            <p class="campo__ayuda">Cuando ${escapar(negocio.nombre)} confirme el pedido, te pasan el total final para pagar.</p>
          </div>`
        : ""
    }

    <div class="ticket">
      <div class="ticket__encabezado">
        <p class="ticket__local">Resumen</p>
        <p class="ticket__meta">${resumen.cantidad} ${resumen.cantidad === 1 ? "producto" : "productos"} · ${resumen.tipoEntrega === "delivery" ? "Delivery" : "Retiro en el local"}</p>
      </div>
      <div class="ticket__totales" style="margin-top:0;border-top:0;padding-top:0">
        <div class="ticket__total-fila"><span>Subtotal</span><span>${formatearPrecio(resumen.subtotal)}</span></div>
        ${
          resumen.tipoEntrega === "delivery"
            ? `<div class="ticket__total-fila"><span>Envío${resumen.zonaNombre ? ` · ${escapar(resumen.zonaNombre)}` : ""}</span><span>${resumen.envio === 0 ? "Gratis" : formatearPrecio(resumen.envio)}</span></div>`
            : ""
        }
        <div class="ticket__total-fila ticket__total-fila--final"><span>Total</span><span>${formatearPrecio(resumen.total)}</span></div>
      </div>
    </div>`;
}

/* ==========================================================================
   10. CÓMO PEDIR, UBICACIÓN, RESEÑAS, FOOTER
   ========================================================================== */
export function plantillaPasos(pasos) {
  return pasos
    .map(
      (p, i) => `
      <li class="como__paso" data-revelar="paso">
        <span class="como__numero" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span>
        <h3 class="como__paso-titulo"><span class="como__marca" aria-hidden="true"></span><span class="sr-only">Paso ${i + 1}: </span>${escapar(p.titulo)}</h3>
        <p class="como__paso-texto">${escapar(p.texto)}</p>
      </li>`
    )
    .join("");
}

/** filasHorario = [{ dia: "Lunes", texto: "19:30 a 00:00", esHoy, cerrado }] */
export function plantillaUbicacion({ negocio, ubicacion, filasHorario, urlMaps, urlWhatsApp }) {
  const filas = filasHorario
    .map(
      (f) => `<tr class="${f.esHoy ? "es-hoy" : ""}">
        <th scope="row">${f.dia}</th>
        <td class="${f.cerrado ? "es-cerrado" : ""}">${f.texto}</td>
      </tr>`
    )
    .join("");

  return `
    <div class="mapa" data-mapa data-revelar="subir">
      <div data-parallax style="position:absolute;inset:0">
        ${imagen(ubicacion.imagenMapa, { alt: ubicacion.imagenMapaAlt, ancho: 1000, alto: 800, anchos: [480, 760, 1000, 1400], sizes: "(min-width: 1024px) 55vw, 100vw" })}
      </div>
      <button class="mapa__boton" type="button" data-cargar-mapa aria-label="Cargar el mapa interactivo de Google Maps">
        <span class="mapa__boton-texto">${icono("pin")} Ver en el mapa</span>
      </button>
    </div>
    <div class="ubicacion__info">
      <div data-revelar="subir">
        <p class="sobretitulo">Dónde estamos</p>
        <h2 class="ubicacion__direccion" style="margin-top:var(--esp-4)">${escapar(negocio.direccion)}<br>${escapar(negocio.ciudad)}</h2>
        ${negocio.referencia ? `<p class="ubicacion__ref">${escapar(negocio.referencia)}</p>` : ""}
      </div>
      <table class="horarios" data-revelar="subir">
        <caption><span class="estado" data-estado><span class="estado__punto"></span><span class="estado__texto">Horarios</span></span></caption>
        <tbody>${filas}</tbody>
      </table>
      <div class="ubicacion__acciones" data-revelar="subir">
        <a class="btn btn--acento" href="${urlMaps}" target="_blank" rel="noopener">${icono("llegar")} Cómo llegar</a>
        <a class="btn" href="${urlWhatsApp}" target="_blank" rel="noopener">${icono("mensaje")} ${escapar(negocio.whatsappVisible)}</a>
      </div>
    </div>`;
}

export function plantillaResenas(resenas) {
  const cards = resenas.lista
    .map(
      (r, i) => `
      <figure class="resena ${i === 0 ? "resena--grande" : ""}" data-revelar="subir">
        <blockquote class="resena__texto"><p>${escapar(r.texto)}</p></blockquote>
        <figcaption class="resena__autor">
          <span class="resena__inicial" aria-hidden="true">${escapar(r.nombre.charAt(0))}</span>
          <span>
            <strong>${escapar(r.nombre)}</strong>
            <span class="resena__meta">${estrellas(r.estrellas)} · ${escapar(r.fecha)}</span>
          </span>
        </figcaption>
      </figure>`
    )
    .join("");

  const puntaje = resenas.puntaje.toLocaleString("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const cantidad = resenas.cantidad.toLocaleString("es-AR");

  return `
    <header class="resenas__cabecera">
      <div>
        <p class="sobretitulo">Lo que dicen</p>
        <h2 id="resenas-titulo" style="margin-top:var(--esp-4);text-transform:uppercase" data-revelar="titulo">Vuelven. Y traen<br>a los amigos.</h2>
      </div>
      <div class="puntaje" data-revelar="subir">
        <span class="puntaje__numero" data-contar="${resenas.puntaje}" data-decimales="1">${puntaje}</span>
        <span class="puntaje__detalle">
          ${estrellas(Math.round(resenas.puntaje))}
          <span><span data-contar="${resenas.cantidad}" data-decimales="0">${cantidad}</span> reseñas en ${escapar(resenas.fuente)}</span>
        </span>
      </div>
    </header>
    <div class="resenas__grilla">${cards}</div>`;
}

export function plantillaFooter({ negocio, filasHorario, urlWhatsApp, urlMaps, creditos }) {
  const redes = Object.entries(negocio.redes || {})
    .filter(([, url]) => url)
    .map(([red, url]) => `<a class="btn-icono" href="${escapar(url)}" target="_blank" rel="noopener" aria-label="${red.charAt(0).toUpperCase() + red.slice(1)} de ${escapar(negocio.nombre)}">${icono(red)}</a>`)
    .join("");

  const horariosResumen = filasHorario
    .map((f) => `<li class="footer__horario"><span class="footer__horario-dia">${f.dia}</span><span>${f.texto}</span></li>`)
    .join("");

  const anio = new Date().getFullYear();

  return `
    <div class="contenedor">
      <div class="footer__grilla">
        <div style="display:grid;gap:var(--esp-4);align-content:start">
          ${plantillaLogo(negocio)}
          <p style="max-width:22rem;color:var(--color-texto-medio);font-size:var(--texto-sm)">${escapar(negocio.eslogan)}.</p>
          ${redes ? `<div class="footer__redes">${redes}</div>` : ""}
        </div>
        <div>
          <h2 class="footer__titulo">Pedidos</h2>
          <ul class="footer__lista" role="list">
            <li><a class="link" href="${urlWhatsApp}" target="_blank" rel="noopener">WhatsApp ${escapar(negocio.whatsappVisible)}</a></li>
            <li><a class="link" href="#menu">La carta</a></li>
            <li><a class="link" href="#como-pedir">Cómo pedir</a></li>
          </ul>
        </div>
        <div>
          <h2 class="footer__titulo">Local</h2>
          <ul class="footer__lista" role="list">
            <li>${escapar(negocio.direccion)}</li>
            <li>${escapar(negocio.ciudad)}</li>
            <li><a class="link" href="${urlMaps}" target="_blank" rel="noopener">Cómo llegar</a></li>
          </ul>
        </div>
        <div>
          <h2 class="footer__titulo">Horarios</h2>
          <ul class="footer__lista tabular" role="list" style="font-size:var(--texto-xs)">${horariosResumen}</ul>
        </div>
      </div>
      <p class="footer__firma" aria-hidden="true">${escapar((negocio.logoTexto || negocio.nombre).replace(/\.$/, ""))}</p>
      <div class="footer__legal">
        <span>© ${anio} ${escapar(negocio.nombre)}. Precios en pesos argentinos, sujetos a cambios.</span>
        ${creditos?.nombre ? `<span>Sitio por <a class="link" href="${escapar(creditos.url)}" target="_blank" rel="noopener">${escapar(creditos.nombre)}</a></span>` : ""}
      </div>
    </div>`;
}
