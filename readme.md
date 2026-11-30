# Gurden's Garden

The source of [gurden.garden](https://gurden.garden): a one-scroll portfolio where scrolling is the focus knob of a microscope. Five depths, from the garden (×1) down to the spores (×10,000).

## Stack

- [Astro](https://astro.build) builds three static pages. Nothing from Astro runs in the browser.
- The browser gets plain HTML, one inlined stylesheet and one small script: hand-written canvas and WebGL, no libraries.
- Netlify builds and serves `main` (see `netlify.toml` for the security headers).

## Where things are

| Path | What |
| --- | --- |
| `src/data/garden.ts` | Every word on the site. Edit copy here. |
| `src/pages/index.astro` | The page: markup, styles and the scroll loop. |
| `src/lib/zoom.ts` | Scroll position to focus, scale and opacity. |
| `src/lib/scene/` | The drawing. `pen.ts` holds the shared strokes, `garden.ts` the ×1 scene and its easter eggs, `depths.ts` the four layers below. |
| `src/lib/lens.ts` | One fragment shader for the light: sun glow, static, eyepiece rim. |
| `src/lib/plants.ts`, `noise.ts` | L-system plants and value noise. |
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

Code is MIT. Words and pictures are CC BY 4.0.
