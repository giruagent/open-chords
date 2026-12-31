// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  site: 'https://kikindb.github.io',
  base: '/open-chords/',
  output: 'static',
  markdown: {
    syntaxHighlight: false,
  },
});
