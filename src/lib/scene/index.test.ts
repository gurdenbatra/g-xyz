// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { peek, poke, skyAt, type Mood } from './index';
import { follow, sight } from './garden';
import { meal, ROUND } from './flora';
import { blink } from './fauna';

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
  it('creatures feel the pointer gradually: no snap when it arrives, jumps or leaves', () => {
    let t = 100;
    const step = (px: number, py: number) => ({ ...follow((t += 1 / 60), px, py) });
    step(-1, -1); // a frame with no pointer, so the clock is running
    const first = step(200, 200);
    expect(first.k).toBeLessThan(0.05); // arrives: barely felt in the first frame
    for (let i = 0; i < 300; i++) step(200, 200);
    const jumped = step(800, 200);
    expect(jumped.x - 200).toBeLessThan(60); // the pointer jumps 600px: the felt one moves a little
    const left = step(-1, -1);
    expect(left.k).toBeGreaterThan(0.9); // leaves: the pull fades, it does not cut
  });
  it('on a phone the sun never slips under the zoom rail on the right edge', () => {
    for (let hour = 0; hour < 24; hour += 0.25) {
      for (const [w, h] of [[320, 568], [390, 844], [430, 932]]) expect(skyAt(w, h, { ...mood, hour })[0]).toBeLessThan(w - 48);
    }
  });
  it('tapping the compost heap turns it', () => {
    expect(poke(0, 390 * 0.28, 844 * 0.92 - 8, 390, 844, mood)).toBe('heap');
  });
  it('tapping the Venus flytrap makes it snap, wherever today has put it', () => {
    const xs = Array.from({ length: 390 }, (_, x) => x).filter((x) => peek(x, 844 * 0.92 - 30, 390, 844, mood)?.egg === 'flytrap');
    expect(xs.length).toBeGreaterThan(20);
    expect(poke(0, xs[Math.floor(xs.length / 2)], 844 * 0.92 - 30, 390, 844, mood)).toBe('flytrap');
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

describe('the garden keeps its own time', () => {
  it('a pollinator\'s view comes on, holds until it is switched off, then lets go', () => {
    expect(sight(-1)).toBe(0); expect(sight(0.4)).toBeCloseTo(0.5); expect(sight(600)).toBe(1); // it stays on until it is switched off
    expect(sight(600, 0.75)).toBeCloseTo(0.5); expect(sight(600, 2)).toBe(0); expect(sight(99, 99)).toBe(0); // then lets go; never tapped
  });
  it('the flytrap eats now and then: some rounds the fly is gone, most rounds it gets away', () => {
    const rounds = Array.from({ length: 60 }, (_, r) => meal(r * ROUND + 15)); // mid-chew, if it was caught
    const eaten = rounds.filter((m) => m.shut === 1 && m.fly === 0).length;
    expect(eaten).toBeGreaterThan(8);
    expect(eaten).toBeLessThan(35);
    expect(rounds.filter((m) => m.shut === 0 && m.fly === 1).length).toBe(60 - eaten);
    for (let t = 0; t < 60 * ROUND; t += 0.5) { const m = meal(t); expect(m.shut > 0.5 && m.fly > 0).toBe(false); } // never a fly outside a shut mouth it is inside
  });
  it('fireflies that start out of step end up flashing together', () => {
    let clocks = [0.05, 0.2, 0.33, 0.47, 0.6, 0.71, 0.84, 0.95];
    for (let i = 0; i < 60 * 90; i++) clocks = blink(clocks, 1 / 60);
    expect(Math.max(...clocks) - Math.min(...clocks)).toBeLessThan(0.02);
  });
});
