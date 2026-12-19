import { describe, it, expect } from 'vitest';
import { seed, step } from './slime';
import { rng } from './scene/pen';

describe('slime mould', () => {
  const rand = rng(5), food = [{ x: 30, y: 20 }, { x: 90, y: 60 }];
  const s = seed(120, 80, 670, rand);
  for (let i = 0; i < 400; i++) step(s, food, rand);

  it('gathers into veins: a fifth of the dish holds most of the trail', () => {
    const cells = [...s.trail].sort((a, b) => b - a), total = cells.reduce((a, b) => a + b, 0);
    expect(cells.slice(0, cells.length / 5).reduce((a, b) => a + b, 0) / total).toBeGreaterThan(0.7);
  });
  it('marks its meals, and never leaves the dish', () => {
    const mean = s.trail.reduce((a, b) => a + b, 0) / s.trail.length;
    for (const p of food) expect(s.trail[p.y * s.w + p.x]).toBeGreaterThan(mean * 5);
    for (let i = 0; i < s.x.length; i++) { expect(s.x[i]).toBeGreaterThanOrEqual(1); expect(s.x[i]).toBeLessThan(s.w - 1); expect(s.y[i]).toBeGreaterThanOrEqual(1); expect(s.y[i]).toBeLessThan(s.h - 1); }
  });
});
