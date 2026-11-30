import { describe, it, expect } from 'vitest';
import { DEPTHS, focus, layerState, magnification } from './zoom';

describe('zoom', () => {
  it('focus rests on each depth and stays in range', () => {
    expect(focus(-1)).toBe(0);
    expect(focus(0.2)).toBe(0);
    expect(focus(1)).toBe(1);
    expect(focus(1.25)).toBe(1);
    expect(focus(99)).toBe(DEPTHS - 1);
    for (let r = 0; r < DEPTHS - 1; r += 0.05) expect(focus(r + 0.05)).toBeGreaterThanOrEqual(focus(r));
  });
  it('a depth in focus is full size and opaque; neighbours are invisible', () => {
    expect(layerState(2, 2)).toEqual({ scale: 1, opacity: 1 });
    expect(layerState(2, 1).opacity).toBe(0);
    expect(layerState(2, 3).opacity).toBe(0);
    expect(layerState(2.5, 2).scale).toBeGreaterThan(1);
    expect(layerState(2.5, 3).scale).toBeLessThan(1);
  });
  it('magnification grows tenfold per depth', () => {
    expect([0, 1, 2, 4].map(magnification)).toEqual([1, 10, 100, 10000]);
  });
});
