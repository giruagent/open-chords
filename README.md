# Open Chords

Open Chords is a small, static chartroom for community chord charts and guitar tablature. It is built with Astro 7 and Bun. The catalog is generated at build time from individually authored Markdown files, and its search filters the rendered catalog in the browser. There is no backend, database, account system, or runtime content service.

## Requirements

- Bun
- Node.js 22.23.4 or newer

## Local development

```sh
bun install
bun run dev
```

Astro starts at `http://localhost:4321`.

## Check and build

```sh
bun run check
bun run build
bun run preview
bun run version
```

`check` runs Astro's diagnostics and TypeScript checks. `build` writes the fully static site to `dist/`; `preview` serves that output locally. `version` prints the package version shown in the interface. The `dist/` directory can be published to any static file host. No deployment configuration is included.

## Add a chart

Add one `.md` file per chart under `src/content/charts/`. The collection uses Astro's `src/content.config.ts` schema and current `glob()` loader API. Filename becomes the chart ID and static route at `/charts/<filename>/`.

Every chart needs this frontmatter:

```yaml
---
title: A clear chart title
description: A concise description used in the catalog and page metadata.
category: Chord exercise
level: Beginner
tuning: Standard (E A D G B E)
duration: 4 min
author: Contributor name
attribution: Original exercise written by Contributor name
license: CC0-1.0
source: https://creativecommons.org/publicdomain/zero/1.0/
date: 2026-12-31
featured: false
---
```

`category` must be `Chord exercise` or `Tab exercise`; `level` must be `Beginner` or `Beginner+`. Use a license identifier and a direct source or license URL that honestly describes the chart's origin and permissions. Write chart notation in fenced Markdown code blocks so spacing is preserved. The two current entries are original practice exercises, not arrangements of songs.

## Contributions and licensing

Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request. The repository's software and documentation are licensed under the MIT License in [LICENSE](LICENSE). That license does not automatically apply to chart content. Each chart has its own license and provenance in its frontmatter.

Contributors must submit only material they created, public-domain material, or material they are explicitly authorized to share. Do not submit copyrighted songs, lyrics, melodies, tablature, or arrangements without permission. Supply accurate creator attribution, source/provenance, and a clear content license for every chart. A pull request is a declaration that the contributor has the rights needed to share the submitted material under the stated license.
