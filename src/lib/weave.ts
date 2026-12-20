// How I work: the threads between the knots are hyphae, not wires. Each one bows to a side
// and sways on noise, a finer strand twines round it, and the knots themselves wander a little.
// Coordinates are % of the web's box, as in the page's SVG (viewBox 0 0 100 100).
import { noise2D } from './noise';

export interface Pt { x: number; y: number }
export type Curve = [Pt, Pt, Pt, Pt];

/** Where knot `i` has wandered to at time `t` (seconds): a slow drift of at most ±`by` around its home. */
export const drift = (home: Pt, i: number, t: number, by = 1.8): Pt => ({
  x: home.x + noise2D(i * 7.1, t * 0.06) * by,
  y: home.y + noise2D(t * 0.06, i * 3.3 + 40) * by,
});

/** Thread `k` from a to b at time t, as a cubic Bézier. `twine` is the finer strand, which crosses over it. */
export function thread(a: Pt, b: Pt, k: number, t: number, twine = false): Curve {
  const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
  const sway = noise2D(k * 5.7, t * 0.15), bow = len * ((k % 2 ? 0.16 : -0.16) + 0.05 * sway);
  const [m1, m2] = twine ? [-0.35, 1.25 + 0.2 * sway] : [1, 0.55 + 0.3 * sway]; // unequal pulls: a flowing curve, not an arc
  return [a, { x: a.x + dx / 3 + nx * bow * m1, y: a.y + dy / 3 + ny * bow * m1 }, { x: a.x + (2 * dx) / 3 + nx * bow * m2, y: a.y + (2 * dy) / 3 + ny * bow * m2 }, b];
}

/** The point at `u` (0…1) along a curve. */
export function at([p0, p1, p2, p3]: Curve, u: number): Pt {
  const v = 1 - u, a = v * v * v, b = 3 * v * v * u, c = 3 * v * u * u, d = u * u * u;
  return { x: a * p0.x + b * p1.x + c * p2.x + d * p3.x, y: a * p0.y + b * p1.y + c * p2.y + d * p3.y };
}

const f = (n: number) => n.toFixed(2);
export const pathD = ([p0, p1, p2, p3]: Curve) => `M ${f(p0.x)} ${f(p0.y)} C ${f(p1.x)} ${f(p1.y)}, ${f(p2.x)} ${f(p2.y)}, ${f(p3.x)} ${f(p3.y)}`;

/** The process as one line, after Damien Newman's Design Squiggle: a tangle on the left (not knowing yet) that
 *  settles into a single clear stroke. `hurry` above 1 loops tighter and settles sooner: the strand AI adds.
 *  Drawn fresh from noise in a 100 × 20 box, never traced from his drawing. Returns an SVG path. */
export function squiggle(hurry = 1, n = 420): string {
  const settle = 0.66 / Math.sqrt(hurry), r = 1 / Math.sqrt(hurry);
  return Array.from({ length: n + 1 }, (_, i) => {
    const u = i / n, a = Math.max(0, 1 - (u / settle) ** 2); // how tangled it still is
    const turn = u * 88 * hurry + noise2D(u * 9, hurry) * 8; // it coils, and the coils wander
    // (The box is stretched wide on the page, so the swing along x is kept small: the loops stay round.)
    const x = 3 + u * 90 + a * (Math.cos(turn) * 4.5 * r + noise2D(u * 11, hurry * 3.1) * 6), y = 10 + a * (Math.sin(turn) * 6 * r + noise2D(u * 11 + 40, hurry * 7.7) * 7);
    return `${i ? 'L' : 'M'} ${f(x)} ${f(y)}`;
  }).join(' ');
}

/** A yin yang's drop in a unit disc: the top half, then an S of two semicircles whose radii always sum to 1.
 *  `lean` (-1..1) moves the S: one side swells as the other gives way. */
export function yinD(lean: number): string {
  const r2 = 0.5 + 0.25 * lean, r1 = 1 - r2, mid = (1 - 2 * r2).toFixed(3);
  return `M-1 0A1 1 0 0 1 1 0A${r2.toFixed(3)} ${r2.toFixed(3)} 0 0 1 ${mid} 0A${r1.toFixed(3)} ${r1.toFixed(3)} 0 0 0 -1 0Z`;
}
