# Open Chords

**Open Chords** es una biblioteca abierta, gratuita y **sin anuncios** de acordes y tablaturas musicales, construida como sitio estático con **Astro 7** y **Bun**, y desplegada automáticamente en **GitHub Pages**.

- **Sitio en vivo:** [https://kikindb.github.io/open-chords/](https://kikindb.github.io/open-chords/)
- **Repositorio:** [https://github.com/kikindb/open-chords](https://github.com/kikindb/open-chords)

No usa bases de datos, cuentas de usuario, rastreadores ni publicidad: todo el catálogo vive como archivos Markdown en este repositorio y cualquiera puede colaborar mediante **Pull Requests** e **Issues**.

---

## Características principales

- **Organización clara del catálogo:** portada ligera con los **artistas agregados recientemente** (`/`), **buscador dedicado** (`/buscar/`), directorio por **artista** (`/artistas/<artista>/`), por **álbum o lanzamiento** (`/artistas/<artista>/<album>/`), por **instrumento** (`/instrumentos/`) y por **canción** (`/charts/<artista>/<album>/<cancion>/<instrumento>/`).
- **Arquitectura multi-instrumento:** soporta cualquier instrumento que use acordes o tablaturas (`guitarra`, `bajo`, `ukulele`, `piano`, `mandolina`, `banjo`, `charango`, `cuatro`, `acordeon`, `otro`). Cada canción puede incluir varias versiones en paralelo con selector automático de instrumento.
- **Buscador rápido en página dedicada (`/buscar/`):** búsqueda instantánea sin distinción de acentos ni signos (`jose` encuentra `José Madero`, `beatles` encuentra `The Beatles`), **selectores con búsqueda integrada** (artista, álbum, instrumento, formato, dificultad, orden y afinación), filtro rápido **«Sin cejilla»** (`?sin-cejilla=1`) y sincronización en la URL (`?q=...&artista=...`).
- **Interfaz multi-idioma (Español, English, Français):** detecta automáticamente el idioma de tu sistema operativo por defecto y permite cambiarlo al instante desde la barra superior o el menú móvil (con persistencia local y opción *Automático*).
- **Herramientas interactivas de práctica y análisis (en cada canción):**
  - **Análisis automático de acordes:** muestra cuántos acordes esenciales cubren el grueso de la canción con barra proporcional de porcentajes, detecta la **vuelta principal** con botón directo *«Practicar vuelta (0.75×)»*, lista los cambios más repetidos y sugiere automáticamente un **capo sin cejilla** con aplicación en un clic.
  - **Estudio de práctica en vivo y reproductor YouTube sincronizado:** metrónomo **100 % offline** con Web Audio y línea de tiempo interactiva por compás, **bucle A–B**, control de velocidad (`0.5×`, `0.75×`, `0.85×`, `1×`), diagrama SVG en vivo y soporte opcional de **video de YouTube sincronizado** (carga diferida mediante fachada sin cargar scripts externos hasta pulsar *Play*, con `youtubeId` y `chordTimeline` en el frontmatter).
  - **Diagramas visuales SVG con números de dedo (`1–4`):** sincronizados con el transpositor y **Nivel sencillo** (simplifica acordes extendidos/con barra como `D7 → D`, `Am7 → Am`, `G/B → G`), insignia de porcentaje de uso, leyenda de dedos/cejillas, digitaciones alternativas y **modo Zurdo**.
  - **Plan de práctica personalizado en 3 pasos** y sección **«Canciones con acordes parecidos»** calculada automáticamente entre todo el catálogo.
  - **Afinador de guitarra (`/afinador/`):** detección en tiempo real por micrófono (algoritmo YIN), aguja de precisión en cents, tonos guía sintetizados 100 % offline, calibración `A4` y selector con búsqueda para afinaciones preestablecidas (Estándar, Drop D, Eb, D Standard, DADGAD, Open G y Ukulele).
  - **Transpositor de acordes** (`−1` / `+1` semitono y restablecer) con resumen interactivo de acordes usados, sin alterar líneas de tablatura.
  - **Dock flotante de autoscroll** manos libres con velocidad continua (calibrada por BPM), cuenta regresiva de 3 s, pausa inteligente al tocar/desplazar, atajo `Espacio` y bloqueo de pantalla activa (*Screen Wake Lock*).
  - **Barra de progreso de lectura** y botón rápido para subir en páginas largas.
  - **Tema claro / oscuro** automático según el sistema con cambio manual sin parpadeo.
  - **Control de tamaño de texto** (`A−` / `A+`) y vista optimizada para impresión / PDF.
- **PWA instalable, soporte offline y pantalla siempre activa:** cuenta con manifiesto web (`manifest.webmanifest`), iconos propios en todos los tamaños (incluyendo iOS y maskable), *Service Worker* (`sw.js`) para tocar sin conexión y **bloqueo automático de suspensión de pantalla (*Screen Wake Lock*)** activo por defecto al abrir la PWA (con interruptor rápido en el dock de canciones, barra superior y menú móvil).
- **Colaboración directa desde cada canción:** cada ficha incluye botones prellenados para **reportar una corrección mediante Issue** o **editar/mejorar la ficha mediante Pull Request**.

---

## Catálogo actual

El catálogo cuenta con **1,343 fichas para Guitarra** distribuidas en **42 artistas** y **230 lanzamientos**:

- **Catálogos completos:**
  - **The Beatles** (216 canciones en 15 lanzamientos)
  - **Eros Ramazzotti** (194 canciones en 17 lanzamientos, bilingüe español/italiano)
  - **The Rasmus** (132 canciones en 12 lanzamientos, 1996–2025)
  - **José Madero** (114 canciones en 11 lanzamientos — **100 % con YouTube sincronizado**, carril dinámico por compás y pulsos calibrados, incluyendo *Querido…* completo)
  - **Arctic Monkeys** (90 canciones en 8 lanzamientos: los 7 álbumes de estudio + *EPs, Sencillos y Caras B*, todas con YouTube sincronizado y carril dinámico por compás)
  - **Álex Ubago** (86 canciones en 8 lanzamientos)
  - **Boyce Avenue** (72 canciones en 7 lanzamientos: álbumes originales, EP, sesiones acústicas y duetos)
- **Regional Mexicano (15 referentes, 239 fichas curadas con bajeo, 6/8, 3/4, 2/4 y tablaturas de requinto):** **Fuerza Regida** (29, incluyendo *Es de Tejas* con YouTube sincronizado), **Peso Pluma** (26), **Tito Double P** (24, incluyendo *Incómodo* completo), **Grupo Frontera** (20), **Edén Muñoz** (20), **Junior H** (12), **Natanael Cano** (12), **Carín León** (12), **Christian Nodal** (12), **Eslabón Armado** (12), **Ariel Camacho y Los Plebes del Rancho** (12), **Julión Álvarez y su Norteño Banda** (12), **Joan Sebastian** (12), **Los Tigres del Norte** (12) y **Vicente Fernández** (12).
- **Top 20 artistas más buscados para acordes y tablaturas** (200 fichas curadas, 10 clásicos esenciales por artista): **Soda Stereo**, **Metallica**, **Nirvana**, **Oasis**, **Pink Floyd**, **Queen**, **Maná**, **Los Enanitos Verdes**, **Andrés Calamaro**, **Gustavo Cerati**, **Alejandro Sanz**, **Radiohead**, **Coldplay**, **Guns N' Roses**, **Red Hot Chili Peppers**, **Led Zeppelin**, **AC/DC**, **Green Day**, **Ed Sheeran** y **Taylor Swift**.

Las fichas muestran su estado de revisión (`verificado`, `comunidad` o `borrador`) para que cualquier persona pueda identificar rápidamente dónde aportar correcciones, tablaturas de intros/solos o versiones para otros instrumentos.

---

## Instrumentos soportados

| Identificador (`instrument`) | Instrumento | Afinación habitual | Notación |
| --- | --- | --- | --- |
| `guitarra` | Guitarra (acústica / eléctrica) | Estándar (`E A D G B E`) | Acordes y tablaturas (6 cuerdas) |
| `bajo` | Bajo | Estándar (`E A D G`) | Tablaturas y cifrado (4/5 cuerdas) |
| `ukulele` | Ukulele | Estándar (`G C E A`) | Acordes y tablaturas (4 cuerdas) |
| `piano` | Piano / Teclado | Concierto (`A4 = 440 Hz`) | Cifrado armónico y voicings |
| `mandolina` | Mandolina | Estándar (`G D A E`) | Acordes y tablaturas |
| `banjo` | Banjo | Open G (`g D G B D`) | Acordes y tablaturas |
| `charango` | Charango | Estándar (`G C E A E`) | Acordes y tablaturas |
| `cuatro` | Cuatro / Requinto | Según variante regional | Acordes y tablaturas |
| `acordeon` | Acordeón | Teclas / botones | Cifrado armónico y bajos |
| `otro` | Otro instrumento | Personalizada | Acordes o tablaturas |

---

## Estructura del proyecto

```text
open-chords/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── config.yml
│   │   ├── corregir-cancion.yml      # Reportar errores en acordes/tabs
│   │   └── solicitar-cancion.yml     # Solicitar nuevas canciones o instrumentos
│   ├── PULL_REQUEST_TEMPLATE.md      # Checklist para PRs de canciones
│   └── workflows/
│       ├── ci.yml                    # Validación en push y pull_request
│       └── deploy.yml                # Despliegue automático a GitHub Pages
├── public/
│   ├── .nojekyll
│   └── favicon.svg
├── src/
│   ├── content.config.ts             # Esquema Zod de la colección `charts`
│   ├── content/charts/
│   │   └── <artista>/<album>/<cancion>/<instrumento>.md
│   ├── layouts/SiteLayout.astro
│   ├── lib/
│   │   ├── catalog.ts                # Agrupación artista/álbum, búsqueda y URLs GitHub
│   │   └── instruments.ts            # Registro multi-instrumento
│   ├── pages/
│   │   ├── index.astro               # Catálogo principal y buscador
│   │   ├── artistas/
│   │   │   ├── index.astro           # Directorio de artistas
│   │   │   └── [artist]/
│   │   │       ├── index.astro       # Discografía del artista por álbum
│   │   │       └── [album]/index.astro # Página dedicada de cada álbum
│   │   ├── charts/[...id].astro      # Ficha de canción con transpositor y herramientas
│   │   ├── instrumentos/index.astro  # Instrumentos soportados
│   │   └── colaborar/index.astro     # Guía rápida de colaboración
│   ├── scripts/
│   │   ├── chart-search.ts           # Buscador y filtros en cliente
│   │   └── chart-tools.ts            # Transpositor, zoom, autoscroll e impresión
│   └── styles/global.css
├── astro.config.mjs
├── CONTRIBUTING.md
└── package.json
```

---

## Requisitos y desarrollo local

### Requisitos

- **Bun** 1.5+ (usado en CI/CD) o **Node.js** 22.23.4+

### Comandos

```sh
# Con Bun
bun install
bun run dev

# Verificación de tipos/esquema y build estático
bun run check
bun run build
bun run preview
```

El servidor de desarrollo se abre en `http://localhost:4321/open-chords/`.

---

## Despliegue automático en GitHub Pages

Cada `push` a la rama `main` ejecuta el flujo [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), que:

1. Instala dependencias con `bun install --frozen-lockfile`.
2. Valida tipos de Astro y el esquema de todas las fichas Markdown con `bun run check`.
3. Genera el sitio estático en `dist/` con `bun run build`.
4. Publica el artefacto en el entorno `github-pages` bajo `https://kikindb.github.io/open-chords/`.

Los Pull Requests ejecutan [`.github/workflows/ci.yml`](.github/workflows/ci.yml) para verificar que ninguna ficha rompa el esquema o el build antes de integrarse.

---

## Cómo colaborar

Consulta [CONTRIBUTING.md](CONTRIBUTING.md) para ver la guía detallada, los ejemplos de frontmatter y las convenciones de formato.

- **Añadir una canción o instrumento:** abre un **Pull Request** creando `src/content/charts/<artista>/<album>/<cancion>/<instrumento>.md`.
- **Corregir acordes, capo, tonalidad o tablaturas:** abre un **Issue** con la plantilla *Corregir canción* (o directamente desde el botón en la página de la canción).
- **Solicitar una canción:** abre un **Issue** con la plantilla *Solicitar canción*.

---

## Política de contenido y licencias

- El código fuente y la documentación del repositorio están bajo la **Licencia MIT** ([LICENSE](LICENSE)).
- Cada ficha musical declara su propia licencia en el frontmatter (por defecto `CC0-1.0`).
- **Sin letras protegidas por derechos de autor:** Open Chords publica únicamente metadatos musicales, progresiones de acordes por sección, diagramas de digitación, patrones rítmicos y tablaturas de referencia comunitarias, **sin reproducir letras completas con copyright**.
