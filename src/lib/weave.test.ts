import { describe, it, expect } from 'vitest';
import { at, drift, squiggle, thread, yinD } from './weave';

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

  it('the squiggle starts in a tangle and ends in one level line; AI\'s strand gets there sooner', () => {
    const pts = (d: string) => d.split(/[ML] /).filter(Boolean).map((p) => p.trim().split(' ').map(Number));
    const me = pts(squiggle()), ai = pts(squiggle(2.2));
    const level = (p: number[][]) => p.findIndex((_, i) => p.slice(i).every(([, y]) => y === 10)) / p.length; // how far along it settles
    expect(me.some(([x], i) => i > 0 && x < me[i - 1][0])).toBe(true); // it doubles back on itself: loops, not a wave
    expect(level(me)).toBeGreaterThan(0.5);
    expect(level(me)).toBeLessThan(0.75);
    expect(level(ai)).toBeLessThan(level(me));
    expect(me.at(-1)).toEqual([93, 10]);
  });
});

describe('yinD', () => {
  it('keeps the two radii summing to the disc, so the S always meets both edges', () => {
    for (const lean of [-1, -0.3, 0, 0.7, 1]) {
      const [r2, r1] = [...yinD(lean).matchAll(/A([\d.]+) /g)].slice(1).map((m) => +m[1]);
      expect(r1 + r2).toBeCloseTo(1);
    }
  });
});
