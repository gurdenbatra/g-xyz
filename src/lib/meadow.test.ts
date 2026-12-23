import { describe, expect, it } from 'vitest';
import { meadow } from './meadow';

describe('meadow', () => {
  it('fills the box it is given, the same way every time', () => {
    const m = meadow(60, 7, 1.5, 'summer');
    const lines = m.split('\n');
    expect(lines).toHaveLength(7);
    for (const l of lines) expect(l).toHaveLength(60);
    expect(meadow(60, 7, 1.5, 'summer')).toBe(m);
  });

  it('moves with the wind', () => {
    expect(meadow(60, 7, 0, 'summer')).not.toBe(meadow(60, 7, 9, 'summer'));
  });

  it('flowers in summer and is short, bare stubble in winter', () => {
    expect(meadow(80, 7, 0, 'summer')).toMatch(/[*o°]/);
    const winter = meadow(80, 7, 0, 'winter').split('\n');
    expect(winter.join('')).not.toMatch(/[*o°":']/);
    expect(winter.slice(0, 4).join('').trim(), 'nothing grows above the third row in winter').toBe('');
  });
});
