# Gurden's Garden

The source of [gurden.garden](https://gurden.garden): a one-scroll portfolio where scrolling is the focus knob of a microscope. Five depths, from the garden (×1) down to the spores (×10,000).

## Stack

- [Astro](https://astro.build) builds the static pages: the garden, `/work` and its case studies, `/built-with`, `/archive` (older work, not linked from anywhere yet) and a 404. Nothing from Astro runs in the browser.
- The browser gets plain HTML, one inlined stylesheet and one small script: hand-written canvas and WebGL, no libraries.
- Netlify builds and serves `main` (see `netlify.toml` for the security headers).

## Where things are

| Path | What |
| --- | --- |
| `src/data/garden.ts` | Every word in the garden. Edit copy here. |
| `src/data/work.ts` | The case studies under `/work`, one entry per project. |
| `src/pages/index.astro` | The garden: markup, styles and the scroll loop. |
| `src/pages/work/` | The plain route through the work: a list of projects, and one template for every case study. |
| `src/pages/built-with.astro`, `archive.astro`, `404.astro` | The other pages. |
| `src/lib/zoom.ts` | Scroll position to focus, scale and opacity. |
| `src/lib/scene/` | The drawing, in the pencil style of Gurden's sketchbook. `pen.ts` holds the shared strokes, `flora.ts` and `fauna.ts` every plant and creature, `garden.ts` the ×1 scene with its day and night casts and easter eggs (sun, heap, flytrap and more; the flytrap sometimes eats its fly, the fireflies fall into step, a tapped bee or moth shows the garden through a pollinator's eyes), `depths.ts` the four layers below. On slow phones the garden draws less. |
| `src/lib/lens.ts` | One fragment shader for the light: sun or moon glow, damp, sediment, static, eyepiece rim. |
| `src/lib/noise.ts` | Value noise: the wind, the wobble, the wandering. |
| `src/lib/slime.ts` | A slime mould (Physarum) simulation: the living web behind How I work, fed at the knots. |
| `src/pages/llms.txt.ts`, `public/robots.txt`, `public/sitemap.xml` | For search engines and AI assistants: a plain-text garden built from the same data, and where to find it. |
| `src/styles/global.css` | Reset, tokens, day and night colours, fonts. |
| `e2e/` | Playwright tests, including contrast and accessibility checks. |

## Commands

```bash
pnpm install
pnpm dev        # http://localhost:4321
pnpm test       # unit tests
pnpm test:e2e   # browser tests (Chromium and WebKit)
pnpm build      # static site in dist/
pnpm lhci       # Lighthouse budget
```

## Licence

Code is MIT. Words and pictures are CC BY 4.0. The fonts are Collletttivo’s Mazius Display and Necto Mono, under the SIL Open Font License. See [LICENSE.MD](LICENSE.MD).
