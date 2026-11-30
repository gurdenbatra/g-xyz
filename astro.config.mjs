import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';

export default defineConfig({
  integrations: [mdx()],
  output: 'static',
  build: { inlineStylesheets: 'always' }, // tiny CSS: inlining removes the only render-blocking request
  site: 'https://gurden.garden',
});
