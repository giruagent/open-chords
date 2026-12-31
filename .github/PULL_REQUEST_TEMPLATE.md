## Resumen del cambio

<!-- Describe brevemente qué canción(es), instrumento(s), corrección o mejora técnica añade este Pull Request. -->

- **Tipo de cambio:**
  - [ ] Nueva canción / catálogo
  - [ ] Nueva versión de instrumento para canción existente
  - [ ] Corrección de acordes, tablatura o metadatos
  - [ ] Mejora de interfaz, buscador o documentación

- **Issue relacionado (si aplica):** Closes #

## Lista de verificación para fichas musicales

- [ ] Los archivos siguen la ruta `src/content/charts/<artista>/<album>/<cancion>/<instrumento>.md`.
- [ ] El frontmatter cumple con el esquema de `src/content.config.ts` (`title`, `artist`, `album`, `year`, `instrument`, `key`, `status`, etc.).
- [ ] Los acordes usan notación americana estándar (`C`, `Dm`, `F#m`, `Bb`, etc.) dentro de bloques de código para ser compatibles con el transpositor.
- [ ] La ficha **no incluye letras completas** protegidas por derechos de autor.
- [ ] Ejecuté `bun run check` y `bun run build` localmente sin errores.
