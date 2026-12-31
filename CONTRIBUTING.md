# Contributing to Open Chords

Thanks for helping make a useful, welcoming chartroom. Contributions should stay simple, readable, accessible, and compatible with a static Astro build.

## Chart contributions

Create one Markdown file per chart in `src/content/charts/`. Follow the frontmatter shape and category/level values documented in the README. Use a short lowercase filename with hyphens; the filename determines the public chart URL.

Every chart must be material you created, public-domain material, or material you are explicitly authorized to share. Do not submit copyrighted lyrics, melodies, tablature, or song arrangements without permission. Include truthful attribution, source/provenance, and a clear license identifier and URL in the metadata. Code licensing and chart licensing are separate: the repository is MIT licensed, while chart content uses its own stated license.

Keep notation legible on narrow screens, include a short practice explanation, and avoid claiming a source or license that does not apply. If public-domain material is used, identify the work and source edition. If authorized material is used, identify the permission or source and the allowed license.

## Code and documentation

- Keep the site static; do not add server features, a database, framework integrations, or deployment configuration.
- Use semantic HTML, keyboard-accessible controls, visible focus, and responsive styles.
- Keep user-facing documentation and code comments in English.
- Avoid adding dependencies unless they solve a concrete project need.

## Before submitting

Run the checks from the project root:

```sh
bun install --frozen-lockfile
bun run check
bun run build
```

Describe what changed in the pull request and identify the source and license for any new chart material.
