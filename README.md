# Plantilla gastronomía · "Comanda"

Sitio de una página para hamburgueserías, rotiserías y pizzerías con delivery.
El cliente arma su pedido (extras, notas, delivery o retiro, forma de pago) y lo manda
**armado por WhatsApp** a la cocina. No hace falta backend ni base de datos.

- HTML + CSS + JavaScript, sin frameworks ni build.
- Animaciones con GSAP + ScrollTrigger (CDN). Si el CDN falla, el sitio anda igual.
- Se publica gratis en Vercel.

---

## 1. Estructura

```
index.html            → estructura de la página + SEO (title, description, Open Graph)
favicon.svg           → ícono de la pestaña
css/tokens.css        → COLORES, tipografías, espaciados, duraciones
css/base.css          → reset y estilos generales
css/components.css    → botones, header, cards, modal, carrito (ticket), formularios
css/sections.css      → hero, promo, menú, cómo pedir, ubicación, reseñas, footer
js/config.js          → TODOS los datos del negocio  ← lo que más vas a tocar
js/render.js          → plantillas HTML (una por tipo de bloque)
js/animations.js      → todas las animaciones
js/main.js            → lógica: carrito, horarios, checkout, WhatsApp
img/                  → acá van las fotos del cliente
```

---

## 2. Probarlo en tu compu

Los archivos JS usan **módulos** (`import`/`export`), así que **no funciona abriendo
`index.html` con doble clic** (el navegador bloquea los módulos desde `file://`).
Necesitás un servidor local. La forma más fácil:

1. Instalá VS Code y la extensión **Live Server**.
2. Abrí la carpeta del proyecto, clic derecho en `index.html` → **Open with Live Server**.

Para probar en el celular: con Live Server abierto, entrá desde el celu a
`http://IP-DE-TU-PC:5500` (los dos en el mismo wifi). O publicalo en Vercel (punto 6).

---

## 3. Adaptar a un cliente nuevo (checklist de ~1 hora)

Hacelo en este orden:

### a) `js/config.js` (20-30 min)
1. **negocio**: nombre, `slug` (sin espacios, ej: `"pizzeria-don-tito"`), logo, eslogan,
   WhatsApp, dirección, redes.
   - WhatsApp va así: `549` + característica sin 0 + número sin 15.
     (0223) 15 512-3456 → `"5492235123456"`.
2. **horarios**: turnos por día. Si cierra pasada la medianoche, poné igual la hora
   (`["20:00", "01:00"]`): el código lo entiende.
3. **entrega**: zonas y costos de envío, pedido mínimo, envío gratis.
4. **pagos**: alias de transferencia y de Mercado Pago. Si no acepta alguno, ponelo en `null`.
5. **hero**: el plato estrella y el título (lo que va entre `*asteriscos*` se pinta del color de acento).
6. **promos**: una por día o las que tenga. Si no tiene promos, dejá `promos = []` y la sección desaparece.
7. **gruposOpciones**: extras y variantes (ej: "Tamaño", "Sumale", "Sacale").
8. **categorias** y **platos**. Cada plato elige qué grupos de opciones usa.
   Marcá `destacado: true` en **uno** por categoría (se muestra grande).
9. **resenas**: ⚠️ reemplazalas por **reseñas reales** del cliente (de su perfil de Google).
   Las que vienen son de ejemplo. Si todavía no tiene, poné `mostrar: false`.
10. **creditos**: tu nombre y tu web (aparece al pie).

### b) Colores (5 min)
Dos opciones:
- En `config.js` → `tema`, completá `fondo`, `texto`, `acento`, `superficie`.
- O directamente en `css/tokens.css`, las 4 primeras variables.

Revisá el contraste en https://webaim.org/resources/contrastchecker/ (mínimo 4.5:1 para texto).
Si el acento es claro (amarillo, por ejemplo), `textoSobreAcento` tiene que ser oscuro.

Ejemplos de paleta para arrancar:

| Rubro | fondo | texto | acento | superficie |
|---|---|---|---|---|
| Hamburguesería (actual) | `#15120f` | `#f3ebdd` | `#ff5a1f` | `#231e1a` |
| Pizzería napolitana | `#1a1714` | `#f4efe6` | `#e8b23a` | `#26211c` |
| Rotisería de barrio (claro) | `#f4efe6` | `#1b1a17` | `#b5371f` | `#ebe4d8` |

> Si usás un fondo **claro**, cambiá también en `tokens.css` el `--color-texto-suave`
> por uno más oscuro (ej: `#6b625a`) y en `base.css` `color-scheme: dark` por `light`.

### c) Fotos (15-20 min)
Guardalas en `img/` y en `config.js` poné la ruta (ej: `"img/platos/clasica.webp"`)
en lugar del código `"photo-..."` de Unsplash.

| Foto | Tamaño recomendado | Peso máximo |
|---|---|---|
| Hero (plato estrella) | 1600 × 1200 px | 250 KB |
| Plato destacado | 1100 × 825 px (4:3) | 150 KB |
| Plato en lista | 320 × 320 px (cuadrada) | 40 KB |
| Promo | 1200 × 930 px | 150 KB |
| Mapa (captura de Google Maps) | 1400 × 1120 px | 200 KB |
| Open Graph (vista previa en WhatsApp) | 1200 × 630 px | 200 KB |

Para convertir y achicar: https://squoosh.app (gratis) → formato **WebP**, calidad 75.
Tip: fotos con fondo oscuro y la comida bien iluminada quedan mucho mejor con este diseño.

> Las fotos de Unsplash sirven para la demo. Para el sitio publicado del cliente usá
> **fotos de sus platos reales**: si un cliente pide algo que no se parece a la foto, el
> reclamo le llega al negocio.

### d) `index.html` (5 min)
Cambiá `<title>`, `meta description` y todos los `og:` del `<head>`.
**WhatsApp no ejecuta JavaScript**: la vista previa del link sale de estas etiquetas, no de `config.js`.
También el `theme-color` (color de la barra del navegador en Android).

### e) Favicon
Reemplazá `favicon.svg` (o usá un PNG de 64×64 y cambiá la línea en `index.html`).

---

## 4. Cómo funciona el pedido

1. El cliente toca un plato → se abre el modal con opciones, extras, nota y cantidad.
2. Se suma al **ticket** (el carrito), que se guarda en el navegador: si cierra la página, sigue ahí.
3. Paso 2: delivery (zona + dirección) o retiro, y su nombre.
4. Paso 3: forma de pago. Si es efectivo, calcula el vuelto.
5. Se abre WhatsApp con el mensaje listo. El carrito **no se borra** hasta que el
   cliente confirme que lo mandó (por si WhatsApp no se abrió).

Si cambiás un precio en `config.js`, los carritos guardados se actualizan solos.

Si el local está cerrado, se puede pedir igual (con aviso). Para bloquearlo:
`horarios.permitirPedidosCerrado = false`.

---

## 5. Cosas que NO hace (y conviene aclararle al cliente)

- **No cobra online.** Mercado Pago y transferencia se muestran como datos (alias, link de pago fijo).
  Cobrar dentro del sitio necesita un backend.
- **No calcula envío por distancia.** Usa zonas fijas, que es como trabajan casi todos los locales.
- **El dueño no edita los precios solo.** Los cambia quien edite `config.js` (vos).
  Esto se puede cobrar como **mantenimiento mensual**.

---

## 6. Publicar en Vercel (gratis)

1. Subí la carpeta a un repositorio de **GitHub** (un repo por cliente).
2. Entrá a https://vercel.com → **Add New → Project** → importá el repo.
3. Framework Preset: **Other**. No hay build command ni output directory: dejalos vacíos.
4. **Deploy**. En 30 segundos tenés `nombre.vercel.app`.
5. Dominio propio (opcional): en el proyecto → **Settings → Domains**. El dominio lo paga el cliente.

Cada vez que hagas `git push`, Vercel publica la versión nueva solo.

---

## 7. Antes de entregar (checklist)

- [ ] Número de WhatsApp real y probado: hacé un pedido de punta a punta desde tu celular.
- [ ] Horarios correctos (mirá que "Abierto / Cerrado" diga lo que tiene que decir).
- [ ] Reseñas reales o sección apagada.
- [ ] Fotos propias, livianas y con `imagenAlt` descriptivo.
- [ ] `<title>`, description y `og:image` del cliente. Probá el link en https://www.opengraph.xyz
- [ ] Probado en un celular real (no solo en el modo responsive de la compu).
