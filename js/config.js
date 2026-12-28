/* ==========================================================================
   CONFIG — TODO lo que cambia entre un cliente y otro está acá.
   --------------------------------------------------------------------------
   Para adaptar la plantilla a un negocio nuevo:
     1. Editá los datos de este archivo (de arriba hacia abajo).
     2. Reemplazá las fotos (ver README.md).
     3. Revisá title, description y Open Graph en index.html.

   Sobre las imágenes:
     - Si el valor empieza con "photo-" se toma como foto de Unsplash
       (sirve para la demo).
     - Si no, se usa como ruta a un archivo propio, ej: "img/platos/clasica.webp".
   ========================================================================== */

/* ---------- 1. Datos del negocio ---------- */
export const negocio = {
  nombre: "Humo Burgers",
  // Identificador corto sin espacios. Se usa para guardar el carrito en el navegador.
  slug: "humo-burgers",
  // Texto del logo. El último carácter se pinta con el color de acento si es un punto.
  logoTexto: "Humo.",
  // Si el cliente tiene logo en imagen, poné la ruta acá (ej: "img/logo.svg") y se usa en lugar del texto.
  logoImagen: null,
  eslogan: "Smash burgers a la plancha, en Mar del Plata",

  // WhatsApp: código de país + 9 + característica sin 0 + número sin 15.
  // Ej: (0223) 15 512-3456  →  "5492235123456"
  whatsapp: "5492230000000",
  whatsappVisible: "223 000-0000", // cómo se muestra escrito en la página

  direccion: "Av. Constitución 5240",
  ciudad: "Mar del Plata",
  referencia: "A media cuadra de la rotonda, frente a la estación de servicio.",

  redes: {
    instagram: "https://instagram.com/",
    facebook: null, // si un valor queda en null, el ícono no se muestra
    tiktok: null,
  },
};

/* ---------- Crédito del diseñador (aparece al pie). Poné tu web o tu Instagram. ---------- */
export const creditos = {
  nombre: "Lautaro Cufré",
  url: "#", // ej: "https://tu-portfolio.vercel.app"
};

/* ---------- 2. Colores (opcional) ----------
   Si dejás todo en null, se usan los colores de css/tokens.css.
   Si completás un valor, pisa al de tokens.css. Usá HEX. */
export const tema = {
  fondo: null, // ej: "#f4efe6"
  texto: null, // ej: "#1b1a17"
  acento: null, // ej: "#2f7d4f"
  superficie: null, // ej: "#ebe4d8"
  textoSobreAcento: null, // color del texto arriba del acento (botones). Revisá el contraste.
};

/* ---------- 3. Horarios ----------
   Días: 0 = domingo, 1 = lunes ... 6 = sábado.
   Cada día es una lista de turnos ["abre", "cierra"] en formato 24 h.
   Si "cierra" es menor o igual que "abre", el turno pasa la medianoche
   (ej: ["19:30", "01:30"] = de 19:30 a 1:30 del día siguiente).
   Día sin turnos = cerrado. */
export const horarios = {
  zonaHoraria: "America/Argentina/Buenos_Aires",
  semana: {
    0: [["12:00", "15:30"], ["19:30", "00:00"]],
    1: [],
    2: [["19:30", "00:00"]],
    3: [["19:30", "00:00"]],
    4: [["19:30", "00:30"]],
    5: [["19:30", "01:30"]],
    6: [["12:00", "15:30"], ["19:30", "01:30"]],
  },
  // Si está cerrado, ¿se puede igual mandar el pedido? (se avisa que se prepara al abrir)
  permitirPedidosCerrado: true,
};

/* ---------- 4. Entrega ---------- */
export const entrega = {
  delivery: true,
  retiro: true,
  demoraDelivery: "40 a 60 min",
  demoraRetiro: "20 a 25 min",
  pedidoMinimoDelivery: 8000, // en pesos. Poné 0 si no hay mínimo.
  envioGratisDesde: 35000, // en pesos. Poné null si nunca es gratis.
  // Zonas de envío con su costo. El cliente elige la suya de una lista.
  zonas: [
    { nombre: "Centro / Plaza Mitre", costo: 1500 },
    { nombre: "La Perla", costo: 1800 },
    { nombre: "Güemes / Los Troncos", costo: 2000 },
    { nombre: "Chauvín / San José", costo: 2000 },
    { nombre: "Playa Grande / Stella Maris", costo: 2200 },
    { nombre: "Constitución / Parque Luro", costo: 1200 },
    { nombre: "Punta Mogotes", costo: 3000 },
  ],
};

/* ---------- 5. Medios de pago ----------
   Para desactivar uno, ponelo en null. */
export const pagos = {
  efectivo: { activo: true },
  transferencia: {
    alias: "HUMO.BURGERS.MDQ",
    titular: "Humo Burgers SRL",
    banco: "Banco Provincia",
  },
  mercadoPago: {
    alias: "humo.burgers",
    // Link de pago fijo de Mercado Pago (opcional). Si lo tenés, se muestra un botón.
    link: null,
  },
};

/* ---------- 6. Hero (portada) ----------
   lineas: cada string es una línea del título grande.
   Lo que pongas entre *asteriscos* se pinta con el color de acento. */
export const hero = {
  platoId: "doble-cheddar", // el plato estrella (tiene que existir en "platos")
  sobretitulo: "La de la casa",
  lineas: ["La doble", "*cheddar* que", "te debías."],
  bajada:
    "Dos medallones aplastados en la plancha bien caliente, cuádruple cheddar y panceta crocante. Te la llevamos o la pasás a buscar.",
  imagen: "photo-1572802419224-296b0aeee0d9",
  imagenAlt: "Hamburguesa doble con cheddar fundido sobre fondo oscuro",
};

/* ---------- 7. Promos por día de la semana ----------
   dias: lista de días en que aplica (0 = domingo ... 6 = sábado).
   Si hoy no hay promo, la página muestra la próxima que viene. */
export const promos = [
  {
    id: "martes-doble",
    dias: [2],
    titulo: "Martes de doble cheddar",
    descripcion: "La doble cheddar con papas fritas chicas. Solo los martes, hasta agotar medallones.",
    precio: 13900,
    precioAntes: 17800,
    imagen: "photo-1594212699903-ec8a3eca50f5",
    imagenAlt: "Hamburguesa con papas fritas en un vaso de metal",
  },
  {
    id: "miercoles-combo",
    dias: [3],
    titulo: "Miércoles combo clásico",
    descripcion: "Humo clásica + papas chicas + gaseosa en lata. El combo de siempre, más barato.",
    precio: 15500,
    precioAntes: 19300,
    imagen: "photo-1568901346375-23c9450c58cd",
    imagenAlt: "Hamburguesa clásica con queso",
  },
  {
    id: "jueves-de-a-dos",
    dias: [4],
    titulo: "Jueves de a dos",
    descripcion: "Dos Humo clásicas y unas papas grandes para compartir. Traé a alguien.",
    precio: 26900,
    precioAntes: 33500,
    imagen: "photo-1550547660-d9450f859349",
    imagenAlt: "Dos hamburguesas sobre una tabla de madera",
  },
  {
    id: "domingo-familiar",
    dias: [0],
    titulo: "Domingo en familia",
    descripcion: "Cuatro hamburguesas a elección de la línea clásica y dos papas grandes.",
    precio: 52900,
    precioAntes: 64000,
    imagen: "photo-1553979459-d2229ba7433b",
    imagenAlt: "Hamburguesa triple con panceta",
  },
];

/* ---------- 8. Grupos de opciones / extras ----------
   tipo "unica": se elige una sola (radio). La primera opción viene marcada.
   tipo "multiple": se pueden elegir varias (checkbox). "max" limita cuántas.
   Cada plato elige qué grupos usa en su propiedad "opciones". */
export const gruposOpciones = {
  medallones: {
    titulo: "¿Cuántos medallones?",
    tipo: "unica",
    opciones: [
      { nombre: "Doble", precio: 0 },
      { nombre: "Simple", precio: -2400 },
      { nombre: "Triple", precio: 3200 },
    ],
  },
  extras: {
    titulo: "Sumale",
    tipo: "multiple",
    max: 4,
    opciones: [
      { nombre: "Medallón extra", precio: 3200 },
      { nombre: "Panceta crocante", precio: 1600 },
      { nombre: "Cheddar extra", precio: 1200 },
      { nombre: "Huevo frito", precio: 900 },
      { nombre: "Cebolla crispy", precio: 900 },
    ],
  },
  sacale: {
    titulo: "Sacale",
    tipo: "multiple",
    opciones: [
      { nombre: "Sin cebolla", precio: 0 },
      { nombre: "Sin pepinos", precio: 0 },
      { nombre: "Sin salsa", precio: 0 },
    ],
  },
  acompanamiento: {
    titulo: "Acompañala con",
    tipo: "multiple",
    max: 1,
    opciones: [
      { nombre: "Papas chicas", precio: 2900 },
      { nombre: "Papas Humo chicas", precio: 4800 },
    ],
  },
  tamanoPapas: {
    titulo: "Tamaño",
    tipo: "unica",
    opciones: [
      { nombre: "Chicas", precio: 0 },
      { nombre: "Grandes (para 2)", precio: 2600 },
    ],
  },
  salsaDip: {
    titulo: "Salsa para mojar",
    tipo: "unica",
    opciones: [
      { nombre: "Barbacoa ahumada", precio: 0 },
      { nombre: "Mayo de ajo", precio: 0 },
      { nombre: "Mayo picante", precio: 0 },
      { nombre: "Cheddar", precio: 800 },
    ],
  },
  napolitana: {
    titulo: "¿La hacemos napolitana?",
    tipo: "unica",
    opciones: [
      { nombre: "Común", precio: 0 },
      { nombre: "Napolitana", precio: 1900 },
    ],
  },
  sabor: {
    titulo: "Sabor",
    tipo: "unica",
    opciones: [
      { nombre: "Coca-Cola", precio: 0 },
      { nombre: "Coca-Cola Zero", precio: 0 },
      { nombre: "Sprite", precio: 0 },
      { nombre: "Agua sin gas", precio: -500 },
    ],
  },
  estiloCerveza: {
    titulo: "Estilo",
    tipo: "unica",
    opciones: [
      { nombre: "Golden", precio: 0 },
      { nombre: "IPA", precio: 400 },
      { nombre: "Stout", precio: 400 },
    ],
  },
};

/* ---------- 9. Categorías del menú (en el orden en que aparecen) ---------- */
export const categorias = [
  {
    id: "hamburguesas",
    nombre: "Hamburguesas",
    bajada: "Medallones de 90 g de carne picada en el día, aplastados en la plancha. Todas vienen en pan de papa.",
  },
  {
    id: "para-picar",
    nombre: "Para picar",
    bajada: "Papas cortadas a mano, todos los días. Nada de congeladas.",
  },
  {
    id: "lomitos",
    nombre: "Lomitos y sánguches",
    bajada: "En pan francés de la panadería de la vuelta, que nos lo trae a las seis.",
  },
  {
    id: "bebidas",
    nombre: "Bebidas y postre",
    bajada: "Birra de una cervecería de acá y un brownie que hace la mamá del dueño.",
  },
];

/* ---------- 10. Platos ----------
   destacado: true → se muestra grande al principio de su categoría (uno por categoría).
   etiqueta: texto chiquito opcional sobre la foto ("Nuevo", "Pica", etc).
   opciones: claves de gruposOpciones, en el orden en que se muestran. */
export const platos = [
  /* --- Hamburguesas --- */
  {
    id: "humo-clasica",
    categoria: "hamburguesas",
    nombre: "Humo clásica",
    descripcion: "Doble medallón, doble cheddar, cebolla a la plancha, pepinos y nuestra salsa Humo.",
    precio: 12500,
    imagen: "photo-1568901346375-23c9450c58cd",
    imagenAlt: "Hamburguesa doble con queso, cebolla y salsa",
    destacado: true,
    etiqueta: "La más pedida",
    opciones: ["medallones", "extras", "sacale", "acompanamiento"],
  },
  {
    id: "doble-cheddar",
    categoria: "hamburguesas",
    nombre: "Doble cheddar",
    descripcion: "Dos medallones, cuádruple cheddar fundido y panceta crocante. Para los que vienen con hambre en serio.",
    precio: 14900,
    imagen: "photo-1572802419224-296b0aeee0d9",
    imagenAlt: "Hamburguesa doble con cheddar fundido sobre fondo oscuro",
    opciones: ["medallones", "extras", "sacale", "acompanamiento"],
  },
  {
    id: "la-picante",
    categoria: "hamburguesas",
    nombre: "La picante",
    descripcion: "Jalapeños encurtidos en casa, pepper jack, cebolla crispy y mayo de chipotle. Pica, avisamos.",
    precio: 14200,
    imagen: "photo-1586190848861-99aa4a171e90",
    imagenAlt: "Hamburguesa alta con panceta, lechuga y tomate",
    etiqueta: "Pica",
    opciones: ["medallones", "extras", "sacale", "acompanamiento"],
  },
  {
    id: "bbq-ahumada",
    categoria: "hamburguesas",
    nombre: "BBQ ahumada",
    descripcion: "Cheddar, aros de cebolla adentro y barbacoa ahumada que hacemos acá. Panceta de regalo.",
    precio: 15400,
    imagen: "photo-1553979459-d2229ba7433b",
    imagenAlt: "Hamburguesa triple con panceta y queso",
    opciones: ["medallones", "extras", "sacale", "acompanamiento"],
  },
  {
    id: "la-de-campo",
    categoria: "hamburguesas",
    nombre: "La de campo",
    descripcion: "Provoleta a la plancha, huevo frito, lechuga, tomate y un chimichurri suavecito.",
    precio: 14600,
    imagen: "photo-1571091718767-18b5b1457add",
    imagenAlt: "Hamburguesa con lechuga, tomate y queso",
    opciones: ["medallones", "extras", "sacale", "acompanamiento"],
  },
  {
    id: "veggie",
    categoria: "hamburguesas",
    nombre: "Veggie de lentejas",
    descripcion: "Medallón casero de lentejas y quinoa, queso tybo, rúcula, tomate y alioli de limón.",
    precio: 12900,
    imagen: "photo-1525059696034-4967a8e1dca2",
    imagenAlt: "Hamburguesa vegetariana con lechuga y vegetales",
    etiqueta: "Veggie",
    opciones: ["sacale", "acompanamiento"],
  },

  /* --- Para picar --- */
  {
    id: "papas-humo",
    categoria: "para-picar",
    nombre: "Papas Humo",
    descripcion: "Papas rústicas con doble cheddar, panceta y verdeo. Para compartir (o no, no te juzgamos).",
    precio: 9800,
    imagen: "photo-1573080496219-bb080dd4f877",
    imagenAlt: "Papas fritas con queso rallado en una canasta",
    destacado: true,
    opciones: ["tamanoPapas"],
  },
  {
    id: "papas-fritas",
    categoria: "para-picar",
    nombre: "Papas fritas",
    descripcion: "Bastón cortado a mano, doble cocción y sal de Las Grutas.",
    precio: 5900,
    imagen: "photo-1585109649139-366815a0d713",
    imagenAlt: "Porción de papas fritas finas en un bowl",
    opciones: ["tamanoPapas", "salsaDip"],
  },
  {
    id: "aros-cebolla",
    categoria: "para-picar",
    nombre: "Aros de cebolla",
    descripcion: "Rebozados en cerveza, bien crocantes. Vienen con dip de barbacoa.",
    precio: 7400,
    imagen: "photo-1639024471283-03518883512d",
    imagenAlt: "Aros de cebolla rebozados sobre papel",
    opciones: [],
  },
  {
    id: "bastones-pollo",
    categoria: "para-picar",
    nombre: "Bastones de pollo",
    descripcion: "Pollo de verdad rebozado en panko. Ocho unidades con la salsa que elijas.",
    precio: 8900,
    imagen: "photo-1562967914-608f82629710",
    imagenAlt: "Bastones de pollo rebozados con salsa",
    opciones: ["salsaDip"],
  },

  /* --- Lomitos y sánguches --- */
  {
    id: "lomito-completo",
    categoria: "lomitos",
    nombre: "Lomito completo",
    descripcion: "Lomo en tiras finitas, jamón, queso, huevo, lechuga, tomate y mayo casera. Viene con papas.",
    precio: 18900,
    imagen: "photo-1539252554453-80ab65ce3586",
    imagenAlt: "Sándwich completo con lechuga y tomate",
    destacado: true,
    etiqueta: "Viene con papas",
    opciones: ["sacale"],
  },
  {
    id: "sanguche-milanesa",
    categoria: "lomitos",
    nombre: "Sánguche de milanesa",
    descripcion: "Milanesa de nalga, lechuga, tomate y mayo. Si la querés napolitana, avisanos abajo.",
    precio: 15200,
    imagen: "photo-1528735602780-2552fd46c7af",
    imagenAlt: "Sándwich tostado con salsas para acompañar",
    opciones: ["napolitana", "sacale"],
  },
  {
    id: "crispy-pollo",
    categoria: "lomitos",
    nombre: "Crispy de pollo",
    descripcion: "Pechuga crocante, coleslaw, pepinos y mayo picante en pan de papa.",
    precio: 13400,
    imagen: "photo-1606755962773-d324e0a13086",
    imagenAlt: "Sándwich de pollo crocante con ensalada de repollo",
    opciones: ["sacale", "acompanamiento"],
  },

  /* --- Bebidas y postre --- */
  {
    id: "gaseosa",
    categoria: "bebidas",
    nombre: "Gaseosa en lata",
    descripcion: "Bien fría. Elegí el sabor.",
    precio: 2900,
    imagen: "photo-1622483767028-3f66f32aef97",
    imagenAlt: "Latas de gaseosa sobre hielo",
    opciones: ["sabor"],
  },
  {
    id: "cerveza",
    categoria: "bebidas",
    nombre: "Cerveza artesanal 500 ml",
    descripcion: "De una cervecería marplatense, bien fría. Venta solo a mayores de 18.",
    precio: 5200,
    imagen: "photo-1608270586620-248524c67de9",
    imagenAlt: "Jarra de cerveza rubia bien fría",
    opciones: ["estiloCerveza"],
  },
  {
    id: "brownie",
    categoria: "bebidas",
    nombre: "Brownie con helado",
    descripcion: "Brownie tibio, una bocha de americana y un hilo de dulce de leche.",
    precio: 6400,
    imagen: "photo-1606313564200-e75d5e30476c",
    imagenAlt: "Porciones de brownie de chocolate",
    opciones: [],
  },
];

/* ---------- 11. Cómo pedir (3 pasos) ---------- */
export const pasos = [
  {
    titulo: "Armá tu pedido",
    texto: "Elegí de la carta y personalizalo: sumale medallones, sacale la cebolla, dejá una nota.",
  },
  {
    titulo: "Delivery o retiro",
    texto: "Decinos tu zona y te mostramos el envío. Si pasás a buscar, te avisamos cuando está.",
  },
  {
    titulo: "Mandalo por WhatsApp",
    texto: "Te llega a la cocina con todo armado. Te confirmamos por ahí mismo y arrancamos.",
  },
];

/* ---------- 12. Ubicación ---------- */
export const ubicacion = {
  // Lo que se busca en Google Maps (la dirección completa suele andar bien)
  consultaMapa: "Av. Constitución 5240, Mar del Plata",
  imagenMapa: "photo-1524661135-423995f22d0b",
  imagenMapaAlt: "Mapa ilustrativo (reemplazar por una captura del mapa del barrio)",
};

/* ---------- 13. Reseñas ----------
   IMPORTANTE: estas son DE EJEMPLO. Antes de publicar el sitio de un cliente,
   reemplazalas por reseñas reales (por ejemplo, copiadas de su perfil de Google,
   con el nombre como aparece ahí). Publicar reseñas inventadas engaña a los
   clientes del negocio. Si todavía no tiene reseñas, poné mostrar: false. */
export const resenas = {
  mostrar: true,
  puntaje: 4.8,
  cantidad: 1240,
  fuente: "Google",
  lista: [
    {
      nombre: "Carolina M.",
      texto: "La doble cheddar es otra cosa. Llegó caliente a La Perla un sábado a las 11 de la noche, que ya es decir.",
      estrellas: 5,
      fecha: "Hace 2 semanas",
    },
    {
      nombre: "Nicolás F.",
      texto: "Las papas Humo para dos alcanzan para tres. Pedí por WhatsApp y en 40 minutos estaba.",
      estrellas: 5,
      fecha: "Hace 1 mes",
    },
    {
      nombre: "Agustina R.",
      texto: "Por fin una veggie que no es un medallón de cartón. Volvemos seguro.",
      estrellas: 5,
      fecha: "Hace 3 semanas",
    },
    {
      nombre: "Martín G.",
      texto: "Un viernes tardó un poco más de lo que decían, pero avisaron por WhatsApp y vino todo perfecto.",
      estrellas: 4,
      fecha: "Hace 2 meses",
    },
  ],
};
