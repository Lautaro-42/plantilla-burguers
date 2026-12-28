/* ==========================================================================
   MAIN — arranque y lógica del sitio
   --------------------------------------------------------------------------
   Índice:
     1. Utilidades
     2. Horarios (abierto / cerrado)
     3. Carrito: estado, guardado y cálculos
     4. Dibujo inicial de la página
     5. Header y navegación mobile
     6. Tabs del menú que se marcan al scrollear
     7. Diálogos (abrir / cerrar con animación)
     8. Modal de plato (opciones, extras, nota)
     9. Drawer del pedido (comanda → entrega → pago → WhatsApp)
    10. Mensaje de WhatsApp
    11. Eventos (un solo "escuchador" para todos los clics)
    12. Arranque
   ========================================================================== */

import * as config from "./config.js";
import {
  aplicarTema,
  escapar,
  formatearPrecio,
  icono,
  plantillaCategorias,
  plantillaFooter,
  plantillaHero,
  plantillaLogo,
  plantillaModalPlato,
  plantillaPasoEntrega,
  plantillaPasoPago,
  plantillaPasos,
  plantillaPromo,
  plantillaResenas,
  plantillaTabs,
  plantillaTicket,
  plantillaUbicacion,
} from "./render.js";
import {
  entradaPaso,
  entradaTicket,
  feedbackAgregado,
  iniciarAnimaciones,
  pulsoContador,
  refrescarDisparadores,
  tickTotal,
} from "./animations.js";

const { negocio, tema, horarios, entrega, pagos, hero, promos, gruposOpciones, categorias, platos, pasos, ubicacion, resenas, creditos } = config;

/* ==========================================================================
   1. UTILIDADES
   ========================================================================== */
const $ = (selector, contexto = document) => contexto.querySelector(selector);
const $$ = (selector, contexto = document) => [...contexto.querySelectorAll(selector)];
const menosMovimiento = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

/** Arma un link de WhatsApp con el mensaje ya escrito */
const urlWhatsApp = (texto) => `https://wa.me/${negocio.whatsapp}?text=${encodeURIComponent(texto)}`;
const urlMaps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ubicacion.consultaMapa)}`;

/** Aviso flotante breve ("Agregado al pedido") */
let timerToast;
function mostrarToast(texto) {
  const toast = $("[data-toast]");
  if (!toast) return;
  toast.innerHTML = `${icono("check")}<span>${escapar(texto)}</span>`;
  toast.classList.add("esta-visible");
  clearTimeout(timerToast);
  timerToast = setTimeout(() => toast.classList.remove("esta-visible"), 2200);
}

/** Lee solo los dígitos de un texto: "$ 20.000" → 20000 */
const soloNumero = (texto) => parseInt(String(texto).replace(/\D/g, ""), 10) || 0;

/* ==========================================================================
   2. HORARIOS — siempre en hora argentina, aunque el visitante esté en otro país
   ========================================================================== */
const aMinutos = (hhmm) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

/** Día de la semana (0-6) y minutos desde las 00:00 en la zona horaria del local */
function ahoraEnElLocal() {
  const partes = new Intl.DateTimeFormat("en-US", {
    timeZone: horarios.zonaHoraria,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const valor = (tipo) => partes.find((p) => p.type === tipo)?.value;
  const dias = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  const hora = parseInt(valor("hour"), 10) % 24; // algunos navegadores dicen "24" a la medianoche
  return { dia: dias[valor("weekday")], minutos: hora * 60 + parseInt(valor("minute"), 10) };
}

const horaLocalTexto = () =>
  new Intl.DateTimeFormat("es-AR", { timeZone: horarios.zonaHoraria, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date());

/**
 * Calcula si está abierto ahora.
 * Devuelve { abierto, cierra, minutosParaCerrar } o { abierto: false, abre, enDias, dia }
 */
function calcularEstado() {
  const { dia, minutos } = ahoraEnElLocal();
  const semana = horarios.semana;

  // a) ¿Estamos dentro de un turno de hoy?
  for (const [abre, cierra] of semana[dia] || []) {
    const a = aMinutos(abre);
    const c = aMinutos(cierra);
    const pasaMedianoche = c <= a;
    if (pasaMedianoche ? minutos >= a : minutos >= a && minutos < c) {
      const restantes = pasaMedianoche ? 24 * 60 - minutos + c : c - minutos;
      return { abierto: true, cierra, minutosParaCerrar: restantes };
    }
  }

  // b) ¿Seguimos en un turno de ayer que pasó la medianoche? (ej: viernes 19:30 a 01:30, ahora es sábado 00:40)
  const ayer = (dia + 6) % 7;
  for (const [abre, cierra] of semana[ayer] || []) {
    const c = aMinutos(cierra);
    if (c <= aMinutos(abre) && minutos < c) {
      return { abierto: true, cierra, minutosParaCerrar: c - minutos };
    }
  }

  // c) Está cerrado: buscamos el próximo turno
  for (let i = 0; i < 8; i++) {
    const d = (dia + i) % 7;
    const turnos = [...(semana[d] || [])].sort((x, y) => aMinutos(x[0]) - aMinutos(y[0]));
    for (const [abre] of turnos) {
      if (i === 0 && aMinutos(abre) <= minutos) continue;
      return { abierto: false, abre, enDias: i, dia: d };
    }
  }
  return { abierto: false };
}

/** Texto corto para la pastilla: "Abierto · cierra 00:30" */
function textoEstado(estado) {
  if (estado.abierto) {
    const detalle = estado.minutosParaCerrar <= 30 ? `cierra en ${estado.minutosParaCerrar} min` : `cierra ${estado.cierra}`;
    return { fuerte: "Abierto", detalle };
  }
  if (!estado.abre) return { fuerte: "Cerrado", detalle: "" };
  const cuando = estado.enDias === 0 ? "hoy" : estado.enDias === 1 ? "mañana" : `el ${DIAS[estado.dia].toLowerCase()}`;
  return { fuerte: "Cerrado", detalle: `abre ${cuando} ${estado.abre}` };
}

function pintarEstado() {
  const estado = calcularEstado();
  const { fuerte, detalle } = textoEstado(estado);
  $$("[data-estado]").forEach((el) => {
    el.classList.toggle("es-abierto", estado.abierto);
    $(".estado__texto", el).innerHTML = `<span class="estado__fuerte">${fuerte}</span><span class="estado__detalle">${detalle ? ` · ${detalle}` : ""}</span>`;
  });
  return estado;
}

/** Filas para la tabla de horarios, empezando por el lunes */
function filasHorario() {
  const { dia } = ahoraEnElLocal();
  return [1, 2, 3, 4, 5, 6, 0].map((d) => {
    const turnos = horarios.semana[d] || [];
    return {
      dia: DIAS[d],
      texto: turnos.length ? turnos.map(([a, c]) => `${a} a ${c}`).join(" y ") : "Cerrado",
      cerrado: !turnos.length,
      esHoy: d === dia,
    };
  });
}

/* ==========================================================================
   3. CARRITO
   ========================================================================== */
const CLAVE_CARRITO = `${negocio.slug}-carrito-v1`;
const CLAVE_DATOS = `${negocio.slug}-datos-v1`;

let carrito = [];
let datos = {
  tipoEntrega: entrega.delivery ? "delivery" : "retiro",
  zona: "",
  direccion: "",
  referencia: "",
  nombre: "",
  pago: pagos.efectivo?.activo ? "efectivo" : pagos.transferencia ? "transferencia" : "mercadopago",
  pagaCon: "",
};

/** localStorage puede fallar (modo incógnito de algunos navegadores, almacenamiento lleno): por eso el try/catch */
function guardar() {
  try {
    localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
    localStorage.setItem(CLAVE_DATOS, JSON.stringify(datos));
  } catch {
    /* si no se puede guardar, el carrito igual funciona mientras la página esté abierta */
  }
}

function promoDeHoy() {
  const { dia } = ahoraEnElLocal();
  return promos.find((p) => p.dias.includes(dia));
}

/**
 * Carga lo guardado y lo "re-valida" contra config.js:
 * si el dueño cambió un precio o sacó un plato, el carrito viejo se corrige solo.
 */
function cargar() {
  let guardado = [];
  try {
    guardado = JSON.parse(localStorage.getItem(CLAVE_CARRITO)) || [];
    datos = { ...datos, ...(JSON.parse(localStorage.getItem(CLAVE_DATOS)) || {}) };
  } catch {
    guardado = [];
  }
  if (!Array.isArray(guardado)) guardado = [];

  const hoy = promoDeHoy();
  let seQuitoAlgo = false;

  carrito = guardado
    .map((item) => {
      if (item.platoId?.startsWith("promo:")) {
        const promo = promos.find((p) => `promo:${p.id}` === item.platoId);
        if (!promo || promo !== hoy) return null; // la promo ya no corre hoy
        return { ...item, nombre: promo.titulo, precioUnitario: promo.precio, opciones: [] };
      }
      const plato = platos.find((p) => p.id === item.platoId);
      if (!plato) return null;
      const opciones = (item.opciones || [])
        .map((o) => {
          const op = gruposOpciones[o.grupo]?.opciones[o.indice];
          return op ? { ...o, nombre: op.nombre, precio: op.precio } : null;
        })
        .filter(Boolean);
      return { ...item, nombre: plato.nombre, opciones, precioUnitario: plato.precio + opciones.reduce((s, o) => s + o.precio, 0) };
    })
    .filter((item) => {
      if (!item) seQuitoAlgo = true;
      return item && item.cantidad > 0;
    });

  if (seQuitoAlgo) setTimeout(() => mostrarToast("Actualizamos tu pedido: algo ya no estaba disponible"), 800);
  guardar();
}

const nuevoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const firmaItem = (i) => `${i.platoId}|${i.opciones.map((o) => `${o.grupo}:${o.indice}`).join(",")}|${(i.nota || "").trim()}`;

/** Suma un ítem. Si ya hay uno idéntico (mismo plato, extras y nota), aumenta la cantidad. */
function agregarItem(nuevo) {
  const existente = carrito.find((i) => firmaItem(i) === firmaItem(nuevo));
  if (existente) existente.cantidad += nuevo.cantidad;
  else carrito.push({ ...nuevo, uid: nuevoId() });
  guardar();
  actualizarCarritoUI({ animar: true });
}

function cambiarCantidad(uid, delta) {
  const item = carrito.find((i) => i.uid === uid);
  if (!item) return;
  item.cantidad += delta;
  if (item.cantidad <= 0) carrito = carrito.filter((i) => i.uid !== uid);
  guardar();
  actualizarCarritoUI({ animar: true });
}

function quitarItem(uid) {
  carrito = carrito.filter((i) => i.uid !== uid);
  guardar();
  actualizarCarritoUI({ animar: true });
}

/** Todos los números del pedido en un solo lugar */
function totales() {
  const subtotal = carrito.reduce((s, i) => s + i.precioUnitario * i.cantidad, 0);
  const cantidad = carrito.reduce((s, i) => s + i.cantidad, 0);
  const zona = entrega.zonas[datos.zona];
  const esDelivery = datos.tipoEntrega === "delivery";
  let envio = 0;
  if (esDelivery && zona) {
    envio = entrega.envioGratisDesde && subtotal >= entrega.envioGratisDesde ? 0 : zona.costo;
  }
  return { subtotal, cantidad, envio, total: subtotal + envio, zonaNombre: zona?.nombre || "", tipoEntrega: datos.tipoEntrega };
}

/* ==========================================================================
   4. DIBUJO INICIAL
   ========================================================================== */
function datosPromo() {
  if (!promos.length) return null;
  const { dia } = ahoraEnElLocal();
  const hoy = promos.find((p) => p.dias.includes(dia));
  if (hoy) {
    return { promo: hoy, esHoy: true, diaTexto: DIAS[dia], otras: promos.filter((p) => p !== hoy) };
  }
  // Hoy no hay: mostramos la próxima
  for (let i = 1; i <= 7; i++) {
    const d = (dia + i) % 7;
    const proxima = promos.find((p) => p.dias.includes(d));
    if (proxima) {
      return {
        promo: proxima,
        esHoy: false,
        diaTexto: i === 1 ? "Mañana" : `El ${DIAS[d].toLowerCase()}`,
        otras: promos.filter((p) => p !== proxima),
      };
    }
  }
  return null;
}

function dibujarPagina() {
  aplicarTema(tema);

  $$("[data-logo]").forEach((el) => (el.innerHTML = plantillaLogo(negocio)));

  const platoHero = platos.find((p) => p.id === hero.platoId);
  $('[data-render="hero"]').innerHTML = plantillaHero({ hero, plato: platoHero, negocio, entrega });

  const promo = datosPromo();
  const seccionPromo = $('[data-render="promo"]');
  if (promo) seccionPromo.querySelector(".contenedor").innerHTML = plantillaPromo(promo);
  else seccionPromo.remove();

  $('[data-render="tabs"]').innerHTML = plantillaTabs(categorias, platos);
  $('[data-render="categorias"]').innerHTML = plantillaCategorias(categorias, platos);
  $('[data-render="pasos"]').innerHTML = plantillaPasos(pasos);

  const filas = filasHorario();
  const mensajeConsulta = urlWhatsApp(`Hola ${negocio.nombre}! Quería hacerles una consulta.`);
  $('[data-render="ubicacion"]').innerHTML = plantillaUbicacion({
    negocio,
    ubicacion,
    filasHorario: filas,
    urlMaps,
    urlWhatsApp: mensajeConsulta,
  });

  const seccionResenas = $('[data-render="resenas"]');
  if (resenas.mostrar && resenas.lista.length) seccionResenas.querySelector(".contenedor").innerHTML = plantillaResenas(resenas);
  else seccionResenas.remove();

  $('[data-render="footer"]').innerHTML = plantillaFooter({ negocio, filasHorario: filas, urlWhatsApp: mensajeConsulta, urlMaps, creditos });
  $$("[data-wa-consulta]").forEach((a) => (a.href = mensajeConsulta));

  pintarEstado();
}

/* ==========================================================================
   5. HEADER Y NAVEGACIÓN MOBILE
   ========================================================================== */
function iniciarHeader() {
  const header = $("[data-header]");
  let pendiente = false;
  const revisar = () => {
    header.classList.toggle("es-solido", window.scrollY > 12 || navAbierta);
    pendiente = false;
  };
  window.addEventListener(
    "scroll",
    () => {
      if (!pendiente) {
        pendiente = true;
        requestAnimationFrame(revisar);
      }
    },
    { passive: true }
  );
  revisar();
}

let navAbierta = false;
function alternarNav(abrir = !navAbierta) {
  navAbierta = abrir;
  const boton = $("[data-toggle-nav]");
  boton.setAttribute("aria-expanded", String(abrir));
  boton.setAttribute("aria-label", abrir ? "Cerrar menú" : "Abrir menú");
  $("#nav-principal").classList.toggle("esta-abierta", abrir);
  $("[data-nav-velo]").classList.toggle("esta-visible", abrir);
  $("[data-header]").classList.toggle("es-solido", abrir || window.scrollY > 12);
  if (abrir) $("#nav-principal a")?.focus();
}

/* ==========================================================================
   6. TABS DEL MENÚ — se marcan solas según la categoría que estás viendo
   ========================================================================== */
function iniciarTabs() {
  const lista = $("[data-tabs]");
  const indicador = $("[data-tabs-indicador]");
  if (!lista) return;
  const tabs = $$("[data-tab]", lista);
  const secciones = $$("[data-categoria]");
  const visibles = new Set();

  function activar(id) {
    const tab = tabs.find((t) => t.dataset.tab === id);
    if (!tab || tab.getAttribute("aria-current") === "true") return;
    tabs.forEach((t) => t.removeAttribute("aria-current"));
    tab.setAttribute("aria-current", "true");
    moverIndicador(tab);
    // en mobile, la tab activa se acomoda a la vista
    const izquierda = tab.offsetLeft - 16;
    if (izquierda < lista.scrollLeft || tab.offsetLeft + tab.offsetWidth > lista.scrollLeft + lista.clientWidth) {
      lista.scrollTo({ left: izquierda, behavior: menosMovimiento() ? "auto" : "smooth" });
    }
  }

  function moverIndicador(tab = tabs.find((t) => t.getAttribute("aria-current") === "true")) {
    if (!tab) return;
    // el indicador mide 1 px: lo movemos y lo "estiramos" con transform (barato para el navegador)
    const padding = tab === tabs[0] ? 0 : 16;
    const ancho = tab.offsetWidth - padding - 16;
    indicador.style.transform = `translateX(${tab.offsetLeft + padding}px) scaleX(${ancho})`;
  }

  // El observador avisa qué categorías están en la franja superior de la pantalla
  const observador = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((e) => (e.isIntersecting ? visibles.add(e.target.dataset.categoria) : visibles.delete(e.target.dataset.categoria)));
      const primera = secciones.find((s) => visibles.has(s.dataset.categoria));
      if (primera) activar(primera.dataset.categoria);
    },
    { rootMargin: "-140px 0px -55% 0px" }
  );
  secciones.forEach((s) => observador.observe(s));

  activar(secciones[0]?.dataset.categoria);
  moverIndicador();
  window.addEventListener("resize", () => moverIndicador(), { passive: true });
  document.fonts?.ready.then(() => moverIndicador());
}

/* ==========================================================================
   7. DIÁLOGOS — <dialog> nativo + animación de entrada y salida
   ========================================================================== */
const focoPrevio = new WeakMap();

function abrirDialogo(dialogo) {
  if (dialogo.open) return;
  focoPrevio.set(dialogo, document.activeElement);
  dialogo.showModal();
  document.body.classList.add("sin-scroll");
  // doble requestAnimationFrame: el navegador pinta el estado inicial y después anima
  requestAnimationFrame(() => requestAnimationFrame(() => dialogo.classList.add("esta-visible")));
}

function cerrarDialogo(dialogo) {
  if (!dialogo?.open || dialogo.dataset.cerrando) return;
  dialogo.dataset.cerrando = "1";
  dialogo.classList.remove("esta-visible");
  const terminar = () => {
    dialogo.close();
    delete dialogo.dataset.cerrando;
    if (!$$("dialog[open]").length) document.body.classList.remove("sin-scroll");
    const foco = focoPrevio.get(dialogo);
    if (foco?.isConnected) foco.focus({ preventScroll: true });
  };
  if (menosMovimiento()) terminar();
  else setTimeout(terminar, 320);
}

function iniciarDialogos() {
  $$("dialog").forEach((d) => {
    // Esc: cerramos nosotros para que también tenga animación
    d.addEventListener("cancel", (e) => {
      e.preventDefault();
      cerrarDialogo(d);
    });
    // Clic afuera del panel (sobre el fondo oscuro) = cerrar
    d.addEventListener("click", (e) => {
      if (e.target === d) cerrarDialogo(d);
    });
  });
}

/* ==========================================================================
   8. MODAL DE PLATO
   ========================================================================== */
function abrirPlato(id) {
  const plato = platos.find((p) => p.id === id);
  if (!plato) return;
  const modal = $("[data-modal-plato]");
  modal.innerHTML = plantillaModalPlato(plato, gruposOpciones);
  modal.setAttribute("aria-labelledby", "modal-plato-titulo");

  const form = $("form", modal);
  let cantidad = 1;
  const valorCant = $("[data-cantidad-valor]", form);
  const btnRestar = $("[data-restar]", form);

  /** Lee lo que el usuario marcó y lo convierte en una lista de opciones */
  const leerOpciones = () =>
    (plato.opciones || []).flatMap((clave) => {
      const grupo = gruposOpciones[clave];
      if (!grupo) return [];
      return $$(`input[name="${clave}"]:checked`, form).map((input) => {
        const op = grupo.opciones[Number(input.value)];
        return { grupo: clave, indice: Number(input.value), nombre: op.nombre, precio: op.precio, unica: grupo.tipo === "unica" };
      });
    });

  const precioUnitario = () => plato.precio + leerOpciones().reduce((s, o) => s + o.precio, 0);

  function actualizar() {
    // límite de extras: si llegaste al máximo, se deshabilitan los demás
    $$("[data-max]", form).forEach((fs) => {
      const max = Number(fs.dataset.max);
      const marcados = $$("input:checked", fs).length;
      $$("input", fs).forEach((i) => (i.disabled = !i.checked && marcados >= max));
    });
    valorCant.textContent = cantidad;
    btnRestar.disabled = cantidad <= 1;
    $("[data-total-modal]", form).textContent = formatearPrecio(precioUnitario() * cantidad);
  }

  form.addEventListener("change", actualizar);
  $("[data-sumar]", form).addEventListener("click", () => {
    cantidad = Math.min(cantidad + 1, 20);
    actualizar();
  });
  btnRestar.addEventListener("click", () => {
    cantidad = Math.max(cantidad - 1, 1);
    actualizar();
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    agregarItem({
      platoId: plato.id,
      nombre: plato.nombre,
      precioUnitario: precioUnitario(),
      opciones: leerOpciones(),
      nota: form.nota.value.trim(),
      cantidad,
    });
    cerrarDialogo(modal);
    mostrarToast(`${cantidad > 1 ? `${cantidad} × ` : ""}${plato.nombre} al pedido`);
    $$(`[data-abrir-plato="${plato.id}"]`).forEach(feedbackAgregado);
  });

  actualizar();
  abrirDialogo(modal);
}

/* ==========================================================================
   9. DRAWER DEL PEDIDO
   ========================================================================== */
let pasoActual = 1;
let estadoLocal = { abierto: true };

/** Actualiza todo lo que muestra info del carrito: contador, barra mobile, ticket */
function actualizarCarritoUI({ animar = false } = {}) {
  const t = totales();

  $$("[data-contador]").forEach((el) => {
    el.textContent = t.cantidad;
    el.classList.toggle("tiene-items", t.cantidad > 0);
  });
  $$("[data-abrir-carrito]").forEach((b) => b.setAttribute("aria-label", `Ver tu pedido: ${t.cantidad} ${t.cantidad === 1 ? "producto" : "productos"}`));
  if (animar) pulsoContador($$("[data-contador]"));

  // Barra inferior en mobile
  const barra = $("[data-barra-pedido]");
  const hayItems = t.cantidad > 0;
  barra.classList.toggle("esta-visible", hayItems);
  barra.setAttribute("aria-hidden", String(!hayItems));
  barra.tabIndex = hayItems ? 0 : -1;
  $("[data-barra-cant]").textContent = t.cantidad;
  $("[data-barra-total]").textContent = formatearPrecio(t.subtotal);
  $("[data-wa-flotante]").classList.toggle("se-oculta", hayItems);

  if ($("[data-drawer]").open) pintarDrawer({ animarTotal: animar });
}

function pintarTicket() {
  const cont = $("[data-ticket]");
  // Guardamos qué botón tenía el foco para devolvérselo después de redibujar
  const activo = document.activeElement;
  const claveFoco = activo && cont.contains(activo) ? [...activo.attributes].find((a) => a.name.startsWith("data-item-")) : null;

  const t = totales();
  cont.innerHTML = plantillaTicket({ negocio, items: carrito, subtotal: t.subtotal, ahora: horaLocalTexto() });

  if (claveFoco) {
    const mismo = $(`[${claveFoco.name}="${claveFoco.value}"]`, cont) || $(".ticket__item button", cont) || $("[data-cerrar]", $("[data-drawer]"));
    mismo?.focus({ preventScroll: true });
  }
}

function pintarDrawer({ animarTotal = false, direccion = 0 } = {}) {
  const drawer = $("[data-drawer]");
  const t = totales();

  // Si se vació el carrito estando en otro paso, volvemos al primero
  if (!carrito.length && pasoActual !== 4) pasoActual = 1;

  // Mostrar el paso actual
  $$("[data-paso]", drawer).forEach((p) => (p.hidden = Number(p.dataset.paso) !== pasoActual));
  $$("[data-paso-ind]", drawer).forEach((li) => {
    const n = Number(li.dataset.pasoInd);
    li.classList.toggle("es-actual", n === pasoActual);
    li.classList.toggle("es-hecho", n < pasoActual);
    if (n === pasoActual) li.setAttribute("aria-current", "step");
    else li.removeAttribute("aria-current");
  });
  $("[data-pasos-indicador]", drawer).hidden = pasoActual === 4 || !carrito.length;

  if (pasoActual === 1) pintarTicket();
  if (pasoActual === 2) $("[data-form-entrega]").innerHTML = plantillaPasoEntrega({ entrega, datos });
  if (pasoActual === 3) {
    $("[data-form-pago]").innerHTML = plantillaPasoPago({ pagos, datos, resumen: t, negocio });
    actualizarVuelto();
  }

  // Pie: total, avisos y botones según el paso
  const pie = $("[data-drawer-pie]", drawer);
  pie.hidden = pasoActual === 4 || !carrito.length;
  const etiqueta = pasoActual === 1 ? "Subtotal" : t.tipoEntrega === "delivery" && t.zonaNombre ? "Total con envío" : "Total";
  $("[data-pie-etiqueta]", drawer).textContent = etiqueta;
  const totalEl = $("[data-pie-total]", drawer);
  totalEl.textContent = formatearPrecio(pasoActual === 1 ? t.subtotal : t.total);
  if (animarTotal) tickTotal(totalEl);

  const aviso = $("[data-aviso]", drawer);
  const textoAviso = avisoDelPaso(t);
  aviso.hidden = !textoAviso;
  aviso.textContent = textoAviso;

  const volver = $("[data-drawer-pie] [data-volver]", drawer);
  const avanzar = $("[data-avanzar]", drawer);
  volver.hidden = pasoActual === 1;
  const bloqueado = pasoActual === 3 && !estadoLocal.abierto && !horarios.permitirPedidosCerrado;
  avanzar.disabled = bloqueado;
  avanzar.innerHTML =
    pasoActual === 3
      ? `${icono("enviar")} Enviar por WhatsApp`
      : `Continuar ${icono("flecha", "btn__flecha")}`;

  if (direccion) entradaPaso($(`[data-paso="${pasoActual}"]`, drawer), direccion);
}

function avisoDelPaso(t) {
  // El aviso de "cerrado" va al principio (paso 1) y antes de enviar (paso 3)
  if (!estadoLocal.abierto && pasoActual !== 2) {
    const { detalle } = textoEstado(estadoLocal);
    return horarios.permitirPedidosCerrado
      ? `Ahora estamos cerrados${detalle ? ` (${detalle})` : ""}. Podés mandar el pedido igual y lo preparamos apenas abramos.`
      : `Ahora estamos cerrados${detalle ? ` (${detalle})` : ""}. Vas a poder enviar el pedido cuando abramos.`;
  }
  if (pasoActual >= 2 && t.tipoEntrega === "delivery" && entrega.envioGratisDesde && t.subtotal < entrega.envioGratisDesde) {
    return `Te faltan ${formatearPrecio(entrega.envioGratisDesde - t.subtotal)} para el envío gratis.`;
  }
  return "";
}

function abrirCarrito() {
  pasoActual = 1;
  estadoLocal = calcularEstado();
  pintarDrawer();
  abrirDialogo($("[data-drawer]"));
  entradaTicket($("[data-ticket]"));
}

/* ---------- Validación de cada paso ---------- */
function marcarError(input, mensaje) {
  if (!input) return;
  input.setAttribute("aria-invalid", "true");
  const campo = input.closest(".campo");
  let error = $(".campo__error", campo);
  if (!error) {
    error = document.createElement("span");
    error.className = "campo__error";
    error.id = `error-${input.name}`;
    campo.append(error);
  }
  error.textContent = mensaje;
  input.setAttribute("aria-describedby", error.id);
}

function limpiarErrores(form) {
  $$("[aria-invalid]", form).forEach((i) => i.removeAttribute("aria-invalid"));
  $$(".campo__error", form).forEach((e) => e.remove());
}

function validarEntrega() {
  const form = $("[data-form-entrega]");
  limpiarErrores(form);
  const errores = [];
  const t = totales();

  if (datos.tipoEntrega === "delivery") {
    if (datos.zona === "" || !entrega.zonas[datos.zona]) errores.push([form.zona, "Elegí tu zona para calcular el envío."]);
    if (datos.direccion.trim().length < 4) errores.push([form.direccion, "Necesitamos la dirección para llevártelo."]);
    if (entrega.pedidoMinimoDelivery && t.subtotal < entrega.pedidoMinimoDelivery) {
      errores.push([form.zona, `El mínimo para delivery es ${formatearPrecio(entrega.pedidoMinimoDelivery)}. Te faltan ${formatearPrecio(entrega.pedidoMinimoDelivery - t.subtotal)}.`]);
    }
  }
  if (datos.nombre.trim().length < 2) errores.push([form.nombre, "Decinos tu nombre."]);

  errores.forEach(([input, msj]) => marcarError(input, msj));
  errores[0]?.[0]?.focus();
  return errores.length === 0;
}

function validarPago() {
  const form = $("[data-form-pago]");
  limpiarErrores(form);
  const t = totales();
  if (datos.pago === "efectivo" && datos.pagaCon) {
    const pagaCon = soloNumero(datos.pagaCon);
    if (pagaCon && pagaCon < t.total) {
      marcarError(form.pagaCon, `Tiene que ser igual o mayor al total (${formatearPrecio(t.total)}).`);
      form.pagaCon.focus();
      return false;
    }
  }
  return true;
}

function actualizarVuelto() {
  const caja = $("[data-vuelto]");
  if (!caja) return;
  const pagaCon = soloNumero(datos.pagaCon);
  const vuelto = pagaCon - totales().total;
  caja.hidden = !(datos.pago === "efectivo" && pagaCon && vuelto >= 0);
  $("[data-vuelto-monto]").textContent = formatearPrecio(Math.max(vuelto, 0));
}

function avanzar() {
  if (pasoActual === 1 && carrito.length) pasoActual = 2;
  else if (pasoActual === 2 && validarEntrega()) pasoActual = 3;
  else if (pasoActual === 3 && validarPago()) return enviarPedido();
  else return;
  pintarDrawer({ direccion: 1 });
  $(".dialogo__cuerpo", $("[data-drawer]")).scrollTop = 0;
}

function retroceder() {
  if (pasoActual === 4) pasoActual = 3;
  else if (pasoActual > 1) pasoActual -= 1;
  pintarDrawer({ direccion: -1 });
}

/** Cuando el usuario escribe o elige algo en los pasos 2 y 3 */
function alCambiarDatos(e) {
  const campo = e.target;
  if (!campo.name || !(campo.name in datos)) return;
  datos[campo.name] = campo.value;
  guardar();

  if (campo.getAttribute("aria-invalid")) {
    campo.removeAttribute("aria-invalid");
    campo.closest(".campo")?.querySelector(".campo__error")?.remove();
  }
  if (campo.name === "tipoEntrega") $("[data-campos-delivery]").hidden = datos.tipoEntrega !== "delivery";
  if (campo.name === "pago") {
    $$("[data-pago-detalle]").forEach((d) => (d.hidden = d.dataset.pagoDetalle !== datos.pago));
  }
  if (campo.name === "pagaCon") actualizarVuelto();

  // El total del pie cambia con la zona o el tipo de entrega
  if (["tipoEntrega", "zona"].includes(campo.name)) {
    const t = totales();
    const pieTotal = $("[data-pie-total]");
    pieTotal.textContent = formatearPrecio(t.total);
    $("[data-pie-etiqueta]").textContent = t.tipoEntrega === "delivery" && t.zonaNombre ? "Total con envío" : "Total";
    tickTotal(pieTotal);
    const aviso = $("[data-aviso]");
    const texto = avisoDelPaso(t);
    aviso.hidden = !texto;
    aviso.textContent = texto;
  }
}

/* ==========================================================================
   10. MENSAJE DE WHATSAPP — prolijo para que en la cocina lo lean de un vistazo
   ========================================================================== */
function armarMensaje() {
  const t = totales();
  const L = [];
  const nombrePago = { efectivo: "Efectivo", transferencia: "Transferencia", mercadopago: "Mercado Pago" };

  L.push(`*NUEVO PEDIDO · ${negocio.nombre.toUpperCase()}*`);
  L.push(`Hola! Soy ${datos.nombre.trim()} y quiero pedir:`);
  L.push("");

  carrito.forEach((item) => {
    L.push(`*${item.cantidad}x ${item.nombre}* — ${formatearPrecio(item.precioUnitario * item.cantidad)}`);
    item.opciones.forEach((o) => L.push(`    ${o.precio > 0 ? "+" : "·"} ${o.nombre}`));
    if (item.nota) L.push(`    _Nota: ${item.nota}_`);
  });

  L.push("");
  L.push(`Subtotal: ${formatearPrecio(t.subtotal)}`);
  if (t.tipoEntrega === "delivery") L.push(`Envío (${t.zonaNombre}): ${t.envio === 0 ? "gratis" : formatearPrecio(t.envio)}`);
  L.push(`*TOTAL: ${formatearPrecio(t.total)}*`);
  L.push("");

  if (t.tipoEntrega === "delivery") {
    L.push(`*Entrega:* Delivery`);
    L.push(`*Dirección:* ${datos.direccion.trim()}`);
    if (datos.referencia.trim()) L.push(`*Referencia:* ${datos.referencia.trim()}`);
    L.push(`*Zona:* ${t.zonaNombre}`);
  } else {
    L.push(`*Entrega:* Retiro en el local`);
  }

  let pago = nombrePago[datos.pago] || datos.pago;
  const pagaCon = soloNumero(datos.pagaCon);
  if (datos.pago === "efectivo" && pagaCon >= t.total && pagaCon > 0) {
    const vuelto = pagaCon - t.total;
    pago += ` — pago con ${formatearPrecio(pagaCon)} ${vuelto > 0 ? `(vuelto: ${formatearPrecio(vuelto)})` : "(justo, sin vuelto)"}`;
  }
  L.push(`*Pago:* ${pago}`);

  if (!estadoLocal.abierto) {
    L.push("");
    L.push("_(Lo mando con el local cerrado: prepárenlo cuando abran)_");
  }

  return L.join("\n");
}

function enviarPedido() {
  estadoLocal = calcularEstado();
  if (!estadoLocal.abierto && !horarios.permitirPedidosCerrado) return;

  const url = urlWhatsApp(armarMensaje());
  // window.open puede devolver null si el navegador lo bloquea: en ese caso navegamos directo
  const ventana = window.open(url, "_blank", "noopener");
  if (!ventana) window.location.href = url;

  // No vaciamos el carrito todavía: si WhatsApp no se abrió, el pedido no se pierde
  pasoActual = 4;
  $("[data-reintentar-wa]").href = url;
  pintarDrawer();
}

function vaciarPedido() {
  carrito = [];
  datos.pagaCon = "";
  guardar();
  pasoActual = 1;
  actualizarCarritoUI();
  cerrarDialogo($("[data-drawer]"));
  mostrarToast("Listo, empezamos de cero");
}

/* ==========================================================================
   11. EVENTOS
   ========================================================================== */
function iniciarEventos() {
  // Un solo escuchador para todos los clics del sitio ("delegación de eventos")
  document.addEventListener("click", async (e) => {
    const el = e.target.closest(
      "[data-abrir-plato],[data-agregar-directo],[data-agregar-promo],[data-abrir-carrito],[data-cerrar],[data-toggle-nav],[data-nav-velo],#nav-principal a," +
        "[data-item-sumar],[data-item-restar],[data-item-quitar],[data-item-nota],[data-copiar],[data-cargar-mapa],[data-ir-menu]," +
        "[data-avanzar],[data-volver],[data-vaciar]"
    );
    if (!el) return;
    const d = el.dataset;

    if (d.abrirPlato) return abrirPlato(d.abrirPlato);

    if (d.agregarDirecto) {
      const plato = platos.find((p) => p.id === d.agregarDirecto);
      agregarItem({ platoId: plato.id, nombre: plato.nombre, precioUnitario: plato.precio, opciones: [], nota: "", cantidad: 1 });
      feedbackAgregado(el);
      return mostrarToast(`${plato.nombre} al pedido`);
    }

    if (d.agregarPromo) {
      const promo = promos.find((p) => p.id === d.agregarPromo);
      agregarItem({ platoId: `promo:${promo.id}`, nombre: promo.titulo, precioUnitario: promo.precio, opciones: [], nota: "", cantidad: 1 });
      el.classList.add("es-agregado");
      $(".btn__texto", el).textContent = "¡Sumada!";
      setTimeout(() => {
        el.classList.remove("es-agregado");
        $(".btn__texto", el).textContent = "La quiero";
      }, 1500);
      return mostrarToast(`${promo.titulo} al pedido`);
    }

    if ("abrirCarrito" in d) {
      if (navAbierta) alternarNav(false);
      return abrirCarrito();
    }
    if ("cerrar" in d) return cerrarDialogo(el.closest("dialog"));
    if ("toggleNav" in d) return alternarNav();
    if ("navVelo" in d) return alternarNav(false);
    if (el.matches("#nav-principal a")) return navAbierta && alternarNav(false);

    if (d.itemSumar) return cambiarCantidad(d.itemSumar, 1);
    if (d.itemRestar) return cambiarCantidad(d.itemRestar, -1);
    if (d.itemQuitar) return quitarItem(d.itemQuitar);
    if (d.itemNota) {
      const input = $(`[data-item-nota-input="${d.itemNota}"]`);
      input.hidden = !input.hidden;
      el.setAttribute("aria-expanded", String(!input.hidden));
      if (!input.hidden) input.focus();
      return;
    }

    if (d.copiar) {
      try {
        await navigator.clipboard.writeText(d.copiar);
        mostrarToast("Copiado");
      } catch {
        mostrarToast(`No se pudo copiar. Es: ${d.copiar}`);
      }
      return;
    }

    if ("cargarMapa" in d) {
      const mapa = el.closest("[data-mapa]");
      mapa.innerHTML = `<iframe src="https://www.google.com/maps?q=${encodeURIComponent(ubicacion.consultaMapa)}&output=embed" title="Mapa con la ubicación de ${escapar(negocio.nombre)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>`;
      return;
    }

    if ("irMenu" in d) {
      cerrarDialogo($("[data-drawer]"));
      setTimeout(() => $("#menu").scrollIntoView({ behavior: menosMovimiento() ? "auto" : "smooth" }), 340);
      return;
    }

    if ("avanzar" in d) return avanzar();
    if ("volver" in d) return retroceder();
    if ("vaciar" in d) return vaciarPedido();
  });

  // Notas dentro del ticket: se guardan mientras escribís
  document.addEventListener("input", (e) => {
    const uid = e.target.dataset?.itemNotaInput;
    if (uid) {
      const item = carrito.find((i) => i.uid === uid);
      if (item) item.nota = e.target.value.slice(0, 140);
      guardar();
      return;
    }
    if (e.target.closest("[data-form-entrega], [data-form-pago]")) alCambiarDatos(e);
  });

  document.addEventListener("change", (e) => {
    if (e.target.closest("[data-form-entrega], [data-form-pago]")) alCambiarDatos(e);
  });

  // Al salir del campo de nota (o apretar Enter), redibujamos el ticket para mostrarla
  document.addEventListener("focusout", (e) => {
    if (e.target.dataset?.itemNotaInput) setTimeout(pintarTicket, 0);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.dataset?.itemNotaInput) e.target.blur();
    if (e.key === "Escape" && navAbierta) {
      alternarNav(false);
      $("[data-toggle-nav]").focus();
    }
  });

  // Los formularios del drawer no se envían "de verdad": avanzamos con Enter
  $$("[data-form-entrega], [data-form-pago]").forEach((f) =>
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      avanzar();
    })
  );

  // Si la pantalla pasa a desktop con el menú mobile abierto, lo cerramos
  window.matchMedia("(min-width: 1024px)").addEventListener("change", (m) => m.matches && navAbierta && alternarNav(false));
}

/* ==========================================================================
   12. ARRANQUE
   ========================================================================== */
function iniciar() {
  document.documentElement.classList.replace("no-js", "js");
  dibujarPagina();
  cargar();
  iniciarHeader();
  iniciarTabs();
  iniciarDialogos();
  iniciarEventos();
  actualizarCarritoUI();
  iniciarAnimaciones();
  refrescarDisparadores();

  // El indicador "Abierto/Cerrado" se actualiza solo cada minuto
  setInterval(() => (estadoLocal = pintarEstado()), 60 * 1000);
  estadoLocal = calcularEstado();
}

iniciar();
