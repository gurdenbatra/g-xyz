// The two hands that drew this garden. Anything alive is inked by hand: wobbly
// outlines that "boil" a few times a second, colour printed slightly off-register.
// Anything mineral is typed: soil, strata, signals and dust are ASCII.
import { noise2D } from '../noise';

export interface Palette { ink: string; soil: string; moss: string; ochre: string; pollen: string; indigo: string; paper: string }
/** `bends` is where the page's own vine bends at ×10, in canvas pixels: a leaf grows at each, out to `side`.
 *  `food` is where the knots of How I work are at ×100, in canvas pixels: the slime mould feeds there. */
export interface Mood { night: boolean; season: string; hour: number; px: number; py: number; hover?: string; lite?: boolean; floor?: number; grow?: number; bends?: { x: number; y: number; side: number }[]; food?: { x: number; y: number }[] }
export type Ctx = CanvasRenderingContext2D;
/** What every drawing is handed: the canvas, the colours, the hour and the season. */
export interface Kit { c: Ctx; pal: Palette; t: number; night: boolean; lite: boolean; season: string }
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
const oval = (c: Ctx, x: number, y: number, rx: number, ry: number, rot = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 6.3); c.fill(); };
const hand = { unit: 1, seed: 0 }; // pixels per local unit (inverse), and which drawing this is
/** A circle the way a pen draws it: not quite round, not quite closed. */
export function ring(c: Ctx, x: number, y: number, r: number, from = 0, to = 6.6) {
  const n = r * (to - from) > 70 * hand.unit ? 24 : 12; // a big circle needs more of the wrist
  c.beginPath();
  for (let i = 0; i <= n; i++) {
    const a = from + ((to - from) * i) / n;
    const rr = r * (1 + noise2D(x * 0.07 + (i * 10.8) / n, y * 0.07 + frame.boil * 3.1) * 0.13);
    c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  c.stroke();
}

// ── The pencil: Gurden's own hand ───────────────────────────────────────────
// Redrawn from his sketchbook pages: one thin line weight, shapes left open and a
// little unsteady, clouds for canopies, zig-zags for grass, dot eyes and a smile.
const q: number[] = [];

/** Draw in a local frame: `fn` works in units of `s` pixels around (x, y). The line stays one pencil wide. */
export function at(c: Ctx, x: number, y: number, s: number, fn: () => void, rot = 0, flip = 1) {
  const { unit, seed } = hand;
  c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(s * flip, s);
  c.lineWidth /= s; hand.unit = unit / s; hand.seed = x * 0.013 + y * 0.029;
  fn();
  c.restore(); hand.unit = unit; hand.seed = seed;
}

/** The path of a pencil line through points (x0, y0, x1, y1, …). A point given twice makes a corner. */
function trace(c: Ctx, p: number[], close = false, wob = 1.1) {
  const n = p.length >> 1, k = wob * hand.unit, f = 0.05 / hand.unit;
  for (let i = 0; i < n; i++) {
    const x = p[i * 2], y = p[i * 2 + 1];
    q[i * 2] = x + noise2D(x * f + hand.seed, y * f + frame.boil * 3.1) * k;
    q[i * 2 + 1] = y + noise2D(y * f + hand.seed + 40, x * f - frame.boil * 3.1) * k;
  }
  const X = (i: number) => q[(i % n) * 2], Y = (i: number) => q[(i % n) * 2 + 1];
  c.beginPath();
  if (close) { c.moveTo((X(n - 1) + X(0)) / 2, (Y(n - 1) + Y(0)) / 2); for (let i = 0; i < n; i++) c.quadraticCurveTo(X(i), Y(i), (X(i) + X(i + 1)) / 2, (Y(i) + Y(i + 1)) / 2); return; }
  c.moveTo(X(0), Y(0));
  for (let i = 1; i < n - 1; i++) c.quadraticCurveTo(X(i), Y(i), (X(i) + X(i + 1)) / 2, (Y(i) + Y(i + 1)) / 2);
  c.lineTo(X(n - 1), Y(n - 1));
}
export const sketch = (c: Ctx, p: number[], close = false, wob = 1.1) => { trace(c, p, close, wob); c.stroke(); };
/** Marker colour inside a closed outline, printed a little off-register (`off` 0 sets it square, for paper). */
export function tint(c: Ctx, p: number[], col: string, a = 0.4, off = 1) {
  c.fillStyle = col;
  alpha(c, a, () => { c.save(); c.translate(1.6 * hand.unit * off, 1.2 * hand.unit * off); trace(c, p, true, 0); c.fill(); c.restore(); });
}
/** The same marker, as a plain oval. */
export function wash(c: Ctx, x: number, y: number, rx: number, ry: number, col: string, a = 0.3, rot = 0, off = 1) {
  c.fillStyle = col;
  alpha(c, a, () => oval(c, x + 1.6 * hand.unit * off, y + 1.2 * hand.unit * off, rx, ry, rot));
}
/** An oval the way a pencil closes one: eight points, never quite the same twice. */
export function loop(c: Ctx, x: number, y: number, rx: number, ry = rx, rot = 0) {
  const p: number[] = [], ca = Math.cos(rot) * 1.08, sa = Math.sin(rot) * 1.08;
  for (let i = 0; i < 8; i++) { const ex = Math.cos(i * 0.785) * rx, ey = Math.sin(i * 0.785) * ry; p.push(x + ex * ca - ey * sa, y + ex * sa + ey * ca); }
  sketch(c, p, true);
}

/** A scalloped outline, the way a canopy or a bush is drawn: bumps round an oval, from angle to angle. */
export function scallop(x: number, y: number, rx: number, ry: number, n: number, from = 0, to = 6.283, puff = 0.42): Path2D {
  const step = (to - from) / n, p = new Path2D();
  for (let i = 0; i <= n; i++) {
    const a = from + step * i, r = 1 + noise2D(i * 2.1 + hand.seed * 31, 0.5) * 0.16 + noise2D(i * 1.7 + hand.seed, frame.boil * 3.1) * 0.03;
    const px = x + Math.cos(a) * rx * r, py = y + Math.sin(a) * ry * r;
    if (!i) p.moveTo(px, py);
    else p.quadraticCurveTo(x + Math.cos(a - step / 2) * rx * (r + puff), y + Math.sin(a - step / 2) * ry * (r + puff), px, py);
  }
  return p;
}
export function cloud(c: Ctx, x: number, y: number, rx: number, ry: number, n: number, from = 0, to = 6.283, puff = 0.42) {
  c.stroke(scallop(x, y, rx, ry, n, from, to, puff));
}
/** Marker colour inside a drawn outline, so it never strays past the line as a plain oval would. */
export function fillIn(c: Ctx, p: Path2D, col: string, a: number) { c.fillStyle = col; alpha(c, a, () => c.fill(p)); }

/** Grass as it is scribbled: a jagged line along the ground, some strokes taller than others. */
export function zig(c: Ctx, x0: number, x1: number, y: number, amp: number, step: number) {
  c.beginPath(); c.moveTo(x0, y);
  for (let x = x0, i = 0; x < x1; x += step, i++) {
    const up = amp * (0.3 + Math.abs(noise2D(i * 1.9 + x0 * 0.01, 3.3 + frame.boil * 0.11)) * 1.5);
    c.lineTo(x + step * (0.35 + noise2D(i * 0.7, x0) * 0.3), y - up); c.lineTo(x + step, y);
  }
  c.stroke();
}

/** A leaf: two curves from stalk to tip, a midrib that runs on past both ends, veins leaning forward. */
export function leaf(c: Ctx, x0: number, y0: number, x1: number, y1: number, fat = 0.28, veins = 4) {
  const dx = x1 - x0, dy = y1 - y0, nx = -dy * fat, ny = dx * fat, mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  const b = 2 + noise2D(mx * 0.05 / hand.unit + hand.seed, frame.boil * 2.3) * 0.2;
  c.beginPath();
  c.moveTo(x0, y0); c.quadraticCurveTo(mx + nx * b, my + ny * b, x1, y1); c.quadraticCurveTo(mx - nx * (4 - b), my - ny * (4 - b), x0, y0);
  if (veins >= 0) { c.moveTo(x0 - dx * 0.14, y0 - dy * 0.14); c.lineTo(x1 + dx * 0.06, y1 + dy * 0.06); }
  for (let k = 1; k <= veins; k++) {
    const t = k / (veins + 1), vx = x0 + dx * t, vy = y0 + dy * t, r = 0.85 - Math.abs(t - 0.45) * 0.9;
    for (const g of [-1, 1]) { c.moveTo(vx, vy); c.quadraticCurveTo(vx + dx * 0.07 + g * nx * r * 0.5, vy + dy * 0.07 + g * ny * r * 0.5, vx + dx * 0.15 + g * nx * r, vy + dy * 0.15 + g * ny * r); }
  }
  c.stroke();
}

/** Short pencil ticks along a line: spines, needles, legs, hatching. Each tick runs (tx, ty) from its foot. */
export function ticks(c: Ctx, x0: number, y0: number, x1: number, y1: number, n: number, tx: number, ty: number, both = false) {
  c.beginPath();
  for (let i = 0; i < n; i++) {
    const t = n > 1 ? i / (n - 1) : 0.5, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, j = 1 + noise2D(i * 3.7 + hand.seed, frame.boil * 1.3) * 0.25;
    c.moveTo(x, y); c.lineTo(x + tx * j, y + ty * j);
    if (both) { c.moveTo(x, y); c.lineTo(x - tx * j, y - ty * j); }
  }
  c.stroke();
}

/** Two dot eyes and, if it is that kind of creature, a smile. Drawn in the pencil's own colour. */
export function face(c: Ctx, x: number, y: number, r: number, smile = true) {
  c.fillStyle = c.strokeStyle;
  const e = Math.max(r * 0.13, 0.8 * hand.unit);
  dot(c, x - r * 0.36, y - r * 0.12, e); dot(c, x + r * 0.36, y - r * 0.12, e);
  if (smile) { c.beginPath(); c.arc(x, y + r * 0.08, r * 0.42, 0.5, 2.64); c.stroke(); }
}

/** Typed texture is static, so it is set once into an offscreen sheet and reused. */
const sheets = new Map<string, HTMLCanvasElement>();
export function sheet(key: string, w: number, h: number, draw: (c: Ctx) => void): HTMLCanvasElement {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5); // as the main canvas: no downscaling every frame
  const id = `${key}|${w}|${h}|${dpr}|${document.fonts.check(`10px ${MONO}`)}`;
  let s = sheets.get(id);
  if (!s) {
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
