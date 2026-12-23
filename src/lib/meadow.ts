// The garden in characters, for the minimal page: stems on a ground line, leaning with a slow wind.
// Seasons as in the garden: flowers in spring and summer, seed heads in autumn, stubble in winter.
import { noise2D } from './noise';

export type Season = 'winter' | 'spring' | 'summer' | 'autumn';
const HEADS: Record<Season, string> = { spring: "*'°", summer: '*o°"', autumn: '":\'', winter: '' };
const TALL: Record<Season, number> = { spring: 0.7, summer: 1, autumn: 0.9, winter: 0.25 };

/** `rows` lines of `cols` characters. The same `t` always gives the same meadow. Stems near column `at` lean away from it. */
export function meadow(cols: number, rows: number, t: number, season: Season, at = -99): string {
  const heads = HEADS[season];
  const lines: string[] = [];
  for (let r = 0; r < rows; r++) {
    const y = rows - 1 - r; // height above the ground
    let line = '';
    for (let c = 0; c < cols; c++) {
      const seed = noise2D(c, 5); // whole numbers: each column gets its own value, no blending with its neighbour
      const h = seed > 0.1 ? 1 + Math.round(((seed - 0.1) / 0.9) * (rows - 2) * TALL[season]) : 0; // under half the columns grow
      const d = c - at;
      const lean = d !== 0 && Math.abs(d) < 7 ? Math.sign(d) : noise2D(c * 0.09 + t * 0.35, y * 0.4 + t * 0.1);
      line += y > h ? ' '
        : h === 0 ? (seed < -0.55 ? '.' : ' ')
        : y === h && heads ? heads[Math.round(Math.abs(seed) * 97) % heads.length]
        : lean > 0.22 ? '/' : lean < -0.22 ? '\\' : '|';
    }
    lines.push(line);
  }
  return lines.join('\n');
}
