// Pure maths for the microscope: scroll progress → what each depth looks like.

export const DEPTHS = 5;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Raw progress (0…DEPTHS-1) → focused progress that rests on each depth, so
 *  content sits still for a while before the next rack of the focus. */
export function focus(raw: number): number {
  const r = clamp(raw, 0, DEPTHS - 1);
  const i = Math.min(Math.floor(r), DEPTHS - 2);
  const f = clamp((r - i - 0.3) / 0.4, 0, 1);
  return i + f * f * (3 - 2 * f);
}

/** How depth `i` appears at focused progress `p`: zoomed past (big, fading)
 *  when p > i, still a speck in the centre when p < i. */
export function layerState(p: number, i: number): { scale: number; opacity: number } {
  const d = clamp(p - i, -1, 1);
  return { scale: Math.pow(7, d), opacity: clamp(1 - Math.abs(d) * 1.7, 0, 1) };
}

/** Magnification readout: ×1 at the surface, ×10 per depth. */
export const magnification = (p: number) => Math.round(Math.pow(10, p));
