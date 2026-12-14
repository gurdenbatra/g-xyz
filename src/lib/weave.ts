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
