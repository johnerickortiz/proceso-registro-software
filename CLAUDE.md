# CLAUDE.md — Portal de Registro de Productos de Investigación

Contexto para Claude Code. Léelo al iniciar cada sesión. Este archivo es la
fuente de verdad de las decisiones de arquitectura; si algo aquí contradice una
suposición, gana este archivo.

---

## 1. Qué es este proyecto

Sitio web **estático** desplegable en **GitHub Pages** que guía a los profesores
del programa de Ingeniería de Sistemas de la Universidad Mariana en el registro
de productos de investigación ante entidades externas.

Hoy cubre **un** trámite: el registro de software ante la Dirección Nacional de
Derechos de Autor (DNDA). El diseño está pensado para **escalar a otros trámites**
sin reescribir código: cada trámite es un archivo de datos, no código.

El sitio reúne en un solo lugar, para cada trámite: la explicación del proceso
paso a paso, un checklist con progreso persistente, los formatos oficiales
descargables, documentos de ejemplo, y las instrucciones de envío.

### Usuarios y mantenimiento
- **Consultan** (mayoría): profesores del programa, perfil no técnico. La interfaz
  debe ser clara, autoexplicativa y accesible.
- **Mantiene** (una persona, perfil técnico): edita contenido tocando **solo los
  archivos JSON en `data/`**, nunca el código. Esta separación es un requisito,
  no una comodidad.

---

## 2. Decisiones de arquitectura (ya tomadas — no re-litigar)

1. **HTML/CSS/JS puro (vanilla).** Sin framework, sin paso de build, sin
   bundler. GitHub Pages sirve los archivos tal cual.
2. **Patrón de interfaz: guía lineal + checklist con progreso.** Una página que
   se lee de arriba abajo, con casillas por documento y barra de progreso. No es
   un wizard (descartado por fricción innecesaria).
3. **Contenido dirigido por datos (data-driven).** El contenido de cada trámite
   vive en un JSON bajo `data/`. Un renderizador genérico lo transforma en la
   interfaz. Agregar un trámite = agregar un JSON, sin tocar la lógica.
4. **Los datos se cargan con `fetch` de archivos `.json`.** Requiere servir por
   HTTP (no abrir con `file://`). El desarrollo y las pruebas se hacen con un
   servidor local (ver sección 6).
5. **Progreso persistente con `localStorage`,** con clave por trámite (usando el
   `id` del JSON) para que trámites distintos no compartan estado.
6. **Idioma:** código, identificadores y comentarios en **inglés**. El contenido
   de cara al usuario (JSON, textos, README de contenido) en **español**.

---

## 3. Estructura del repositorio

```
.
├── index.html                  Entry point: empty containers + <script type="module">
├── .nojekyll                   Prevents GitHub Pages from running Jekyll
├── README.md                   How to maintain the site (content editors)
├── CLAUDE.md                   This file
│
├── assets/
│   ├── css/
│   │   └── styles.css          All styling. Custom properties for theming.
│   ├── js/
│   │   ├── app.js              Orchestrator: load → validate → render → wire progress
│   │   ├── loader.js           fetch + parse + schema validation of a procedure JSON
│   │   ├── render.js           Pure render functions: data object → DOM
│   │   └── progress.js         localStorage read/write, keyed by procedure id
│   └── icons/                  Self-hosted Tabler Icons (no CDN)
│
├── data/
│   ├── schema.json             JSON Schema (draft 2020-12) for a procedure file
│   ├── procedures.json         Index of available procedures (id, title, path)
│   └── registro-software.json  The software-registration procedure (currently the only one)
│
├── templates/                  Official downloadable forms
│   ├── 1_RegistroDerechosAutor.docx
│   └── 8_DeclaracionTitularidad.pdf
│
└── examples/                   Sample documents shown to users
    ├── 2_CredencialesDNDA.pdf
    ├── 4_InformeTecnico.pdf
    └── 5_LinkVideoFuncionamiento.pdf
```

Note: ALL repository folders and code use English (`templates/`, `examples/`,
`data/`). Resource paths inside the JSON also use these English folder names
(e.g. `templates/1_RegistroDerechosAutor.docx`). Only user-facing text values
and the `tipo` enum (`plantilla`/`ejemplo`) remain in Spanish, since those are
content the renderer interprets, not paths.

---

## 4. Modelo de datos

The whole UI is generated from a procedure JSON. The renderer must be **generic**:
it reads fields and renders whatever is present, never hardcoding anything specific
to software registration. See `data/schema.json` for the formal contract and
`data/registro-software.json` for a complete real example.

Key points the renderer must honor:
- `meta` → institutional header (program, responsibles, version, date).
- `steps[]` is ordered by `n`. Each step may optionally carry:
  - `prerequisito` → render as an advisory notice with an optional link.
  - `contenido_requerido[]` → render as a bulleted checklist of required content.
  - `recursos[]` → render as download buttons; `tipo` is `plantilla` or `ejemplo`.
  - `aclaraciones_pendientes` → internal note, pending GISMAR review. Do NOT show
    to end users by default (render only in a dev/edit mode, or omit). It documents
    unfinished content, it is not user-facing copy.
- `envio` → final block with destination email, subject, and instruction.
- Every step with `genera_documento: true` contributes one checkbox to the
  checklist and one entry to the final attachments list.

When adding a new procedure: add its JSON to `data/`, register it in
`procedures.json`, drop its files in `templates/`/`examples/`. No code changes.

---

## 5. Buenas prácticas de código (requisitos)

### Arquitectura y escalabilidad
- **Separation of concerns.** Keep the four JS modules single-purpose: `loader`
  fetches and validates, `render` turns data into DOM (pure, no side effects,
  no fetch), `progress` handles persistence, `app` orchestrates. Do not let
  responsibilities leak across modules.
- **Data-driven, always.** No procedure-specific strings or logic in JS. If you
  ever find yourself writing `if (procedureId === 'registro-software')`, stop —
  that belongs in data.
- **ES modules** (`import`/`export`), one concern per file. No global namespace
  pollution.
- **Fail loudly in dev, gracefully in prod.** If a JSON is malformed or a
  referenced file path is missing, surface a clear error in the console and a
  friendly message in the UI — never a blank page.

### Accesibilidad (WCAG 2.1 AA como objetivo)
This is a public institutional site. Accessibility is a requirement, not a nice-to-have.
- Semantic HTML: real `<button>`, `<nav>`, `<main>`, `<ol>`/`<li>` for steps,
  `<label>` bound to each checkbox.
- Full keyboard operability; visible focus states; logical tab order.
- Color contrast ≥ 4.5:1 for text. Never encode meaning by color alone (the
  `plantilla`/`ejemplo` distinction needs a text label, not just a hue).
- `aria-current`/`aria-live` where progress updates dynamically.
- Respect `prefers-reduced-motion`.
- Alt text on any meaningful image.

### Rendimiento
- It's a static site — the win is restraint. No frameworks, no heavy libraries.
  Vanilla JS is enough here.
- Minimize network work: a single `fetch` per procedure; don't refetch on
  re-render.
- Keep CSS in one file, use custom properties for theming; avoid runtime style
  recalculation in loops.

### Iconos (decisión fijada)
- Usar **Tabler Icons AUTOALOJADO**: descargar el asset y servirlo desde
  `assets/` (p. ej. `assets/fonts/` o `assets/icons/`). **NO cargar por CDN** —
  una petición de red externa en cada carga contradice "minimizar trabajo de
  red" y hace el sitio dependiente de un tercero.
- Esto NO cuenta como dependencia de build (no hay compilación; es un archivo
  estático más en el repo), así que es compatible con la sección 8.
- Los iconos son **decorativos**: marcarlos `aria-hidden="true"` para que los
  lectores de pantalla no los anuncien (el significado va siempre en el texto
  del botón, nunca solo en el icono).

### Mantenibilidad
- Editing content must never require touching code. Guard this invariant.
- Comentarios en inglés, concisos, explicando el *porqué* no el *qué*.
- Keep `render.js` functions small and composable (one function per step section).

### Higiene de GitHub Pages
- Keep the `.nojekyll` file at the root.
- Lowercase file names, no spaces, to avoid path issues on Pages.
- All internal paths relative (the site may be served from a subpath like
  `usuario.github.io/repo/`).

---

## 6. Desarrollo local

No build step. Serve over HTTP (required for `fetch` to work):

```bash
python -m http.server 8000
# then open http://localhost:8000
```

Do NOT open `index.html` via `file://` — `fetch` of the JSON will fail by
browser security policy.

---

## 7. Estado y pendientes

- **Contenido pendiente de GISMAR:** los pasos 3 (código fuente) y 6 (manual del
  sistema) tienen el campo `aclaraciones_pendientes` en el JSON. No inventes ese
  contenido; déjalo tal cual hasta que se defina.
- **Archivos descargables:** los formatos reales (pasos 1 y 8) y los ejemplos
  (pasos 2, 4, 5) deben colocarse en `templates/`/`examples/`. Se puede arrancar
  con archivos marcador (placeholder) y reemplazarlos después; el sitio debe
  manejar con elegancia un recurso aún no disponible.
- **`procedures.json`:** hoy hay un solo trámite. El índice existe para no
  rehacer nada cuando llegue el segundo. Con uno solo, el sitio puede cargar
  `registro-software.json` directamente, pero mantén el índice como punto de
  extensión.
- **Skills de Claude Code:** no se crean por ahora (un solo trámite, sin patrón
  repetitivo que justifique automatización). Reevaluar cuando existan varios
  trámites y aparezca un flujo repetitivo real (p. ej. "validar JSON nuevo contra
  schema y regenerar índice").

---

## 8. Alcance — qué NO hacer

- No introducir frameworks, bundlers ni dependencias de build.
- No backend, no base de datos: todo estático.
- No hardcodear contenido de un trámite en el código.
- No agregar analítica, tracking ni cookies (sitio institucional simple).
- No crear skills ni infraestructura "por si acaso" — construir lo que el
  requerimiento actual pide, extensible pero no sobre-diseñado.

---

## 9. Especificación de interfaz (diseño acordado)

La interfaz fue diseñada y aprobada en la fase de planeación. Respeta estas
decisiones al construir.

### Identidad visual — Universidad Mariana
Paleta extraída del sitio oficial `https://www.umariana.edu.co`. Definir todos
estos valores como custom properties CSS en `:root` para ajustarlos en un solo
lugar.

| Rol | Custom property | Hex | Uso |
|-----|-----------------|-----|-----|
| Azul institucional | `--um-blue` | `#1572AC` | Encabezado, botones de descarga, contornos, enlaces |
| Azul brillante | `--um-blue-bright` | `#108ECE` | Extremo claro del degradado del encabezado |
| Azul oscuro | `--um-blue-dark` | `#136791` | Texto sobre fondos azul-claro |
| Azul de fondo suave | `--um-blue-bg` | `#E7F1F8` | Fondo de avisos de prerrequisito |
| Verde turquesa | `--um-teal` | `#00B4AA` | Barra de progreso, casillas, línea de acento |
| Naranja | `--um-orange` | `#FC9000` | SOLO el botón de acción final "Redactar correo de envío" |

Jerarquía de color (intencional, replica el uso del sitio): azul = estructura e
identidad; turquesa = progreso; naranja = únicamente la acción culminante (un
solo elemento naranja en toda la página, para que destaque).

El encabezado y el bloque de envío usan un degradado azul
(`linear-gradient(105deg, var(--um-blue-bright), var(--um-blue))`) con una línea
fina turquesa (4px) debajo.

**PROHIBIDO usar logos, escudos o cualquier marca registrada de la Universidad
Mariana** — este NO es un sitio oficial. Solo se toma la paleta de color y el
aire visual. Para el icono del encabezado usar un icono genérico (p. ej. de una
librería de iconos como Tabler: certificado, documento), nunca el escudo
institucional.

**Modo de color: solo modo claro en esta fase.** No implementar custom
properties de modo oscuro ni `prefers-color-scheme`. Definir los colores como
custom properties en `:root` de todos modos (buena práctica y facilita agregar
modo oscuro en el futuro si se decide), pero no hay tema oscuro por ahora.

### Patrón general
- Guía lineal con checklist de progreso persistente (`localStorage`), como se
  decidió. Pasos en orden numérico estricto (1→8).
- Encabezado institucional compacto arriba (título del trámite, programa, versión).
- Barra de progreso siempre visible: "N de 8 documentos" + barra proporcional.

### Tarjeta de paso — anatomía
Cada paso es una tarjeta (`surface-2`, borde 0.5px, radio 12px) con:
- Checkbox a la izquierda (bound a un `<label>`; marca el avance).
- Número de paso ("Paso N") y, si está completado, etiqueta verde "Completado"
  + título tachado.
- Título y descripción.
- Secciones opcionales según los datos del paso (ver modelo de datos).

### Botones de recursos — distinción CLAVE (plantilla vs. ejemplo)
La diferencia debe ser inequívoca y NO depender solo del color (requisito de
accesibilidad):
- **Plantilla** (`tipo: "plantilla"`): botón RELLENO en azul institucional,
  icono `ti-download`, texto "Descargar formato". Es acción primaria: el usuario
  descarga algo que va a diligenciar. Mostrar el nombre del archivo al lado.
- **Ejemplo** (`tipo: "ejemplo"`): botón de CONTORNO (borde azul, fondo
  transparente), icono `ti-eye`, texto "Ver ejemplo". Es acción secundaria: el
  usuario consulta una muestra de referencia.
- Regla mnemónica: relleno = descargas algo que usarás; contorno = consultas
  referencia.

### Prerrequisito
Cuando un paso tiene `prerrequisito`: mostrar un aviso destacado (fondo azul
suave, borde lateral izquierdo azul) con el texto y, si hay `enlace`, un enlace
externo ("Ir a la plataforma DNDA", icono `ti-external-link`).

### Contenido requerido
Cuando un paso tiene `contenido_requerido`: renderizar como lista con viñetas
dentro de la tarjeta.

### Bloque de envío final — botón mailto
- Bloque destacado (fondo azul institucional) al final de la guía.
- Botón principal "Redactar correo de envío" que abre el cliente de correo del
  usuario mediante un enlace **`mailto:`** con el destinatario (`envio.email`) y
  el asunto (`envio.asunto`) pre-rellenados. Construir el href como
  `mailto:${email}?subject=${encodeURIComponent(asunto)}`.
- **Limitación conocida de `mailto`:** no puede adjuntar archivos
  automáticamente (restricción del estándar/navegador). El bloque DEBE indicar
  al usuario que adjunte los documentos manualmente. No intentar sortear esta
  limitación.
- Funciona con cualquier cliente (Gmail, Outlook, etc.); no requiere backend.

### Accesibilidad (recordatorio, ver sección 5)
- Cada checkbox con `<label>` asociado y `aria-label`.
- La distinción plantilla/ejemplo lleva texto e icono distintos, no solo color.
- Contraste del texto sobre el azul institucional ≥ 4.5:1 (verificar al fijar
  el hex exacto).
