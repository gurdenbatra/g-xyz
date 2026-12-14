import { describe, it, expect } from 'vitest';
import { at, drift, thread } from './weave';

describe('weave', () => {
  const a = { x: 10, y: 10 }, b = { x: 90, y: 50 };

  it('every thread and its twine run from knot to knot', () => {
    for (const twine of [false, true]) for (let k = 0; k < 8; k++) {
      const c = thread(a, b, k, 12.3, twine);
      expect(at(c, 0)).toEqual(a);
      expect(at(c, 1)).toEqual(b);
    }
  });

  it('neighbouring threads bow to opposite sides', () => {
    const mid = (k: number) => at(thread(a, b, k, 0), 0.5);
    const side = (p: { x: number; y: number }) => Math.sign((b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x));
    expect(side(mid(0))).toBe(-side(mid(1)));
  });

  it('a knot only wanders a little way from home', () => {
    for (let t = 0; t < 600; t += 7.7) {
      const p = drift({ x: 50, y: 50 }, 3, t);
      expect(Math.abs(p.x - 50)).toBeLessThanOrEqual(1.8);
      expect(Math.abs(p.y - 50)).toBeLessThanOrEqual(1.8);
    }
  });
});
