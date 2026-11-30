import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
  build: { inlineStylesheets: 'always' }, // tiny CSS: inlining removes the only render-blocking request
  site: 'https://gurden.garden',
});
