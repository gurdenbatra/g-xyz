// The living backdrop behind each depth of the microscope: one painter per depth.
import { frame, type Ctx, type Mood, type Painter, type Palette } from './pen';
import { garden, pokeGarden } from './garden';
import { stem, mycelium, strata, spores, sendRipple, sendScatter } from './depths';

export type { Mood, Palette };
export { skyAt, peek } from './garden';

const PAINTERS: Painter[] = [garden, stem, mycelium, strata, spores];
export function paint(depth: number, c: Ctx, w: number, h: number, t: number, pal: Palette, mood: Mood) {
  frame.t = t; frame.boil = Math.floor(t * 5);
  PAINTERS[depth](c, w, h, t, pal, mood);
}

/** Something was tapped at (x, y) on `depth`. Returns the name of the egg it
 *  found, or null. The painters pick the change up on the next frame. */
export function poke(depth: number, x: number, y: number, w: number, h: number, mood: Mood): string | null {
  if (depth === 0) return pokeGarden(x, y, w, h, mood);
  if (depth === 2) { sendRipple(x, y); return 'ripple'; }
  if (depth === 4) { sendScatter(x, y); return 'scatter'; }
  return null;
}

/** The eyepiece: a ring of tick marks that turns as the focus is racked. */
export function reticle(c: Ctx, w: number, h: number, p: number, pal: Palette) {
  const r = Math.min(w, h) * 0.47, cx = w / 2, cy = h / 2;
  c.strokeStyle = pal.ink; c.lineWidth = 1; c.globalAlpha = 0.22;
  c.beginPath();
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * 6.283 + p * 1.2, len = i % 6 ? 5 : 12;
    c.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    c.lineTo(cx + Math.cos(a) * (r - len), cy + Math.sin(a) * (r - len));
  }
  c.stroke();
  c.globalAlpha = 1;
}
