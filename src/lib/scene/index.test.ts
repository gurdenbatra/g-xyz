// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { peek, poke, skyAt, type Mood } from './index';

const mood: Mood = { night: false, season: 'summer', hour: 12, px: -1, py: -1 };

describe('easter eggs', () => {
  it('tapping the sun finds the sky egg', () => {
    const [x, y] = skyAt(390, 844, mood);
    expect(poke(0, x, y, 390, 844, mood)).toBe('sky');
  });
  it('hovering only looks: it names a pokeable thing, and open ground is not one', () => {
    const [x, y] = skyAt(390, 844, mood);
    expect(peek(x, y, 390, 844, mood)?.egg).toBe('sky');
    expect(peek(5, 300, 390, 844, mood)).toBeNull();
  });
  it('on a wide screen the sun never sits behind the title', () => {
    for (let hour = 0; hour < 24; hour += 0.5) {
      const x = skyAt(1440, 900, { ...mood, hour })[0] / 1440;
      expect(x < 0.3 || x > 0.7).toBe(true);
    }
  });
  it('the compost heap is a door: it answers a tap on the ground at its spot', () => {
    expect(poke(0, 390 * 0.28, 844 * 0.92 - 8, 390, 844, mood)).toBe('compost');
  });
  it('tapping the spider makes it drop', () => {
    expect(poke(0, 390 * 0.88, 844 * 0.1, 390, 844, { ...mood, hour: 7 })).toBe('spider');
  });
  it('the mycelium ripples and the spores scatter wherever they are tapped', () => {
    expect(poke(2, 10, 10, 390, 844, mood)).toBe('ripple');
    expect(poke(4, 10, 10, 390, 844, mood)).toBe('scatter');
  });
  it('depths without eggs stay quiet, and so does empty sky', () => {
    expect(poke(1, 100, 100, 390, 844, mood)).toBeNull();
    expect(poke(3, 100, 100, 390, 844, mood)).toBeNull();
    expect(poke(0, 5, 300, 390, 844, mood)).toBeNull();
  });
});
