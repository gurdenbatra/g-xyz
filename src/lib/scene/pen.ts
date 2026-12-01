// The two hands that drew this garden. Anything alive is inked by hand: wobbly
// outlines that "boil" a few times a second, colour printed slightly off-register.
// Anything mineral is typed: soil, strata, signals and dust are ASCII.
import { noise2D } from '../noise';

export interface Palette { ink: string; soil: string; moss: string; ochre: string; pollen: string; indigo: string }
export interface Mood { night: boolean; season: string; hour: number; px: number; py: number; hover?: string; lite?: boolean; grow?: number }
export type Ctx = CanvasRenderingContext2D;
export type Painter = (c: Ctx, w: number, h: number, t: number, pal: Palette, mood: Mood) => void;

export const MONO = "'NectoMono', ui-monospace, monospace";
export const POPPY = '#C8553D', MALLOW = '#B48EAD', CREAM = '#EFE3C4';

// Deterministic randomness so the garden is the same garden on every frame.
export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ── The two hands ───────────────────────────────────────────────────────────
/** The scene's clock. `boil` steps 5×/s: hand-drawn lines re-wobble like cel animation. */
export const frame = { t: 0, boil: 0 };
export const alpha = (c: Ctx, a: number, fn: () => void) => { const g = c.globalAlpha; c.globalAlpha = g * a; fn(); c.globalAlpha = g; };
export const dot = (c: Ctx, x: number, y: number, r: number) => { c.beginPath(); c.arc(x, y, r, 0, 6.3); c.fill(); };
export const oval = (c: Ctx, x: number, y: number, rx: number, ry: number, rot = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 6.3); c.fill(); };
/** A circle the way a pen draws it: not quite round, not quite closed. */
export function ring(c: Ctx, x: number, y: number, r: number, from = 0, to = 6.6) {
  c.beginPath();
  for (let i = 0; i <= 12; i++) {
    const a = from + ((to - from) * i) / 12;
    const rr = r * (1 + noise2D(x * 0.07 + i * 0.9, y * 0.07 + frame.boil * 3.1) * 0.13);
    c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  c.stroke();
}

/** Typed texture is static, so it is set once into an offscreen sheet and reused. */
const sheets = new Map<string, HTMLCanvasElement>();
export function sheet(key: string, w: number, h: number, draw: (c: Ctx) => void): HTMLCanvasElement {
  const id = `${key}|${w}|${h}|${document.fonts.check(`10px ${MONO}`)}`;
  let s = sheets.get(id);
  if (!s) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    s = document.createElement('canvas');
    s.width = Math.max(1, w * dpr); s.height = Math.max(1, h * dpr);
    const sc = s.getContext('2d')!;
    sc.scale(dpr, dpr);
    sc.font = `10px ${MONO}`; sc.textBaseline = 'top';
    draw(sc);
    if (sheets.size > 12) sheets.clear();
    sheets.set(id, s);
  }
  return s;
}
