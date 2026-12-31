# Contribuir a Open Chords

¡Gracias por ayudar a construir un catálogo gratuito, sin anuncios y de código abierto de acordes y tablaturas!

Puedes colaborar de tres maneras principales:

1. **Añadir canciones nuevas o artistas** mediante un Pull Request.
2. **Añadir una versión para otro instrumento** (bajo, ukulele, piano, mandolina, banjo, etc.) a una canción existente.
3. **Corregir acordes, tonalidades, capos o tablaturas** abriendo un Issue o enviando un Pull Request directo.

---

## 1. Dónde guardar cada ficha

Las fichas son archivos Markdown dentro de `src/content/charts/` organizados jerárquicamente por artista, álbum, canción e instrumento:

```text
src/content/charts/<artista-slug>/<album-slug>/<cancion-slug>/<instrumento>.md
```

### Reglas de nombres (slugs)

- Todo en minúsculas, sin acentos, sin signos de puntuación y usando guiones (`-`).
- El nombre del archivo debe ser el identificador del instrumento:
  `guitarra`, `bajo`, `ukulele`, `piano`, `mandolina`, `banjo`, `charango`, `cuatro`, `acordeon` u `otro`.
- Ejemplo para una misma canción con dos instrumentos:
  - `src/content/charts/jose-madero/carmesi/plural-siendo-singular/guitarra.md`
  - `src/content/charts/jose-madero/carmesi/plural-siendo-singular/ukulele.md`

Cuando existan varios archivos de instrumento dentro de la misma carpeta de canción, Open Chords mostrará automáticamente un selector de versiones en la página.

---

## 2. Esquema del frontmatter

Cada archivo `.md` es validado en tiempo de compilación por `src/content.config.ts`. Usa esta plantilla:

```yaml
---
title: "Nombre de la canción"
artist: "Nombre del artista"
artistSlug: "nombre-del-artista"
album: "Nombre del álbum"
albumSlug: "nombre-del-album"
albumType: "Álbum de estudio" # Álbum de estudio | Edición Deluxe | EP | Recopilatorio | Sencillo
year: 2024
track: 1
featuring: "Artista invitado" # Opcional
instrument: "guitarra" # guitarra | bajo | ukulele | piano | mandolina | banjo | charango | cuatro | acordeon | otro
instrumentDetail: "Guitarra acústica" # Opcional
chartType: "Acordes y tablatura" # Acordes | Tablatura | Acordes y tablatura
level: "Principiante" # Principiante | Intermedio | Avanzado
key: "Am"
tuning: "Estándar (E A D G B E)"
capo: 0
bpm: 116 # Opcional
duration: "3:30" # Opcional
status: "comunidad" # verificado | comunidad | borrador
tags: ["rock alternativo", "guitarra"]
description: "Descripción breve del arreglo, estilo o notas útiles para tocarla."
contributor: "Tu usuario de GitHub"
license: "CC0-1.0"
updatedAt: 2026-12-31
---
```

### Significado de `status`

- `verificado`: acordes, tonalidad, capo y secciones comprobados contra la grabación o interpretación oficial.
- `comunidad`: progresión revisada con tonalidad/acordes de referencia y abierta a mejoras de la comunidad.
- `borrador`: ficha inicial con metadatos y estructura armónica base que invita a verificación auditiva por PR o Issue.

---

## 3. Formato de acordes y tablaturas (compatible con el transpositor)

Escribe las progresiones y tablaturas dentro de bloques de código (` ```text `) para conservar la alineación monoespaciada.

- Usa notación americana (`C`, `D`, `E`, `F`, `G`, `A`, `B`, `#`, `b`, `m`, `7`, `maj7`, `sus4`, `D/F#`) para que el **transpositor automático** del sitio reconozca y transponga cada acorde correctamente.
- Para canciones propias, de dominio público o con autorización explícita para incluir letra, el transpositor soporta tanto **acordes en línea superior** (una línea de acordes arriba de cada verso) como **notación ChordPro** (`[Am]Verso de ejemplo [G]aquí`) sin alterar palabras en español.
- Separa las secciones con encabezados claros entre corchetes (`[Intro]`, `[Verso]`, `[Pre-coro]`, `[Coro]`, `[Puente]`, `[Solo]`, `[Outro]`).
- Para tablaturas de guitarra/bajo/ukulele, usa líneas estándar (`e|...|`, `B|...|`, `G|...|`, `D|...|`, `A|...|`, `E|...|`). El transpositor respeta las líneas de tablatura sin alterarlas.

### Ejemplo de cuerpo

````markdown
## Progresión armónica (Guitarra)

Notas breves sobre el capo, dinámica o rasgueo.

```text
[Intro]
| Am    | G     | Am    | G     |  (x2)

[Verso]
| Am    | G     | F     | C     |

[Coro]
| C     | G     | Am    | F     |  (x2)
```

## Acordes y posiciones sugeridas (E A D G B e)

```text
Am      x02210
G       320003
F       133211
C       x32010
```
````

---

## 4. Reglas de contenido y derechos de autor

- **No incluyas letras completas protegidas por derechos de autor.** Limítate a progresiones de acordes por sección, cifrado armónico, diagramas de digitación, patrones rítmicos y tablaturas originales de referencia.
- No copies transcripciones comerciales completas de sitios de pago ni reclames licencias que no correspondan.
- Al enviar un Pull Request declaras que tu contribución es original o cuenta con permiso para compartirse bajo la licencia indicada en el frontmatter.

---

## 5. Cómo reportar correcciones mediante Issues

Si detectas un acorde equivocado, un capo incorrecto o un dato del álbum inexacto:

1. Entra a la página de la canción en el sitio y haz clic en **Reportar corrección (Issue)**, o abre un Issue usando la plantilla **Corregir canción**.
2. Indica la sección exacta (`[Intro]`, `[Coro]`, etc.), el acorde actual y la propuesta corregida.

---

## 6. Verificación local antes de abrir tu PR

Ejecuta desde la raíz del proyecto:

```sh
bun install --frozen-lockfile
bun run check
bun run build
```

Si ambos comandos terminan sin errores ni advertencias, abre tu Pull Request describiendo las canciones o mejoras incluidas.
