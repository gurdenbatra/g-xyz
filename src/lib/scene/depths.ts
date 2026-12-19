// The four depths under the garden: leaves, mycelium, strata, spores.
import { noise2D } from '../noise';
import { alpha, at, dot, leaf, ring, sheet, sketch, tint, wash, rng, frame, MONO, type Kit, type Painter } from './pen';
import { frond } from './flora';
import { frog, ladybird } from './fauna';

// Taps the deeper layers remember: a ring through the mycelium, a shove among the spores.
let ripple = { x: 0, y: 0, t: -99 }, scatter = { x: 0, y: 0, t: -99 };
export const sendRipple = (x: number, y: number) => { ripple = { x, y, t: frame.t }; };
export const sendScatter = (x: number, y: number) => { scatter = { x, y, t: frame.t }; };

// ── ×10 · leaves up close, no two alike, a ladybird on its rounds ───────────
// The kinds come off Gurden's page of leaf studies: almond, oak, maple, a compound
// leaf, a broad one, a lily pad (with its frog) and a swept tuft of grass.
const r1 = rng(21);
const LEAVES = Array.from({ length: 9 }, (_, i) => ({ y: 0.08 + i * 0.105, side: i % 2 ? 1 : -1, len: 0.3 + r1() * 0.3, ph: r1() * 6, kind: [0, 2, 3, 1, 5, 4, 6, 2, 0][i] }));
const MAPLE = [[150, 0.2], [110, 0.34], [82, 0.21], [55, 0.47], [28, 0.25], [0, 0.56], [-28, 0.25], [-55, 0.47], [-82, 0.21], [-110, 0.34], [-150, 0.2]];

function leafKind(k: Kit, kind: number) {
  const { c, pal } = k, fill = (p: number[]) => tint(c, p, pal.moss, 0.3);
  if (kind === 0 || kind === 4) { const fat = kind ? 0.4 : 0.24; wash(c, 0.5, 0, 0.5, fat, pal.moss, 0.3); leaf(c, 0, 0, 1, 0, fat, kind ? 6 : 5); }
  else if (kind === 1) { // oak: lobes in and out along both edges
    const top: number[] = [], low: number[] = [];
    for (let j = 0; j <= 8; j++) { const q = 0.08 + j * 0.11, r = Math.sin(Math.PI * Math.min(1, q)) * 0.27 * (j % 2 ? 1 : 0.5) + 0.03; top.push(q, -r); low.unshift(q + 0.04, r); }
    const p = [0, 0, ...top, 1.04, 0, ...low];
    fill(p); sketch(c, p, true); sketch(c, [-0.15, 0, 0.5, 0.01, 1, 0]);
    for (let j = 1; j <= 7; j += 2) { const q = 0.08 + j * 0.11; sketch(c, [q - 0.07, 0, q, -top[j * 2 + 1] * -0.8]); sketch(c, [q - 0.03, 0, q + 0.04, top[j * 2 + 1] * -0.8]); }
  } else if (kind === 2) { // maple: five points, a vein to each
    const p: number[] = [0.32, 0];
    for (const [deg, r] of MAPLE) { const a = (deg * Math.PI) / 180, x = 0.44 + Math.cos(a) * r, y = Math.sin(a) * r; p.push(x, y); if (r > 0.3) { p.push(x, y); sketch(c, [0.34, 0, x, y]); } }
    fill(p); sketch(c, p, true); sketch(c, [-0.12, 0.02, 0.34, 0]);
  } else if (kind === 3) { // a compound leaf: leaflets in pairs down a stalk
    frond(c, 0, 0, 0.5, -0.1, 1, 0, 5, 0.26, true); leaf(c, 0.97, 0, 1.2, 0.02, 0.3, -1);
  } else if (kind === 5) { // a lily pad, a slice out of it, and whoever is sitting on it
    wash(c, 0.5, 0, 0.44, 0.44, pal.moss, 0.3); ring(c, 0.5, 0, 0.44, 0.35, 5.93);
    c.beginPath(); for (const a of [0.35, 5.93, 1.3, 2.3, 3.3, 4.3, 5.1]) { c.moveTo(0.5, 0); c.lineTo(0.5 + Math.cos(a) * (a === 0.35 || a === 5.93 ? 0.44 : 0.34), Math.sin(a) * (a === 0.35 || a === 5.93 ? 0.44 : 0.34)); } c.stroke();
    frog(k, 0.42, 0.02, 0.11, k.night ? Math.max(0, Math.sin(k.t * 5)) : 0, k.night);
  } else for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.2; sketch(c, [0, 0, 0.35, Math.sin(a) * 0.2, 0.8 + (i % 2) * 0.2, Math.sin(a) * 0.9, 1 + (i % 2) * 0.25, Math.sin(a) * 1.25 + 0.05]); } // grass, swept
}

export const stem: Painter = (c, w, h, t, pal, mood) => {
  const sx = (y: number) => w * 0.5 + Math.sin(y * 5 + t * 0.3) * w * 0.03;
  const k: Kit = { c, pal, t, night: mood.night, lite: !!mood.lite, season: mood.season };
  c.lineCap = c.lineJoin = 'round';
  // No drawn stem here: the page's own vine is the stem; these are its leaves.
  c.strokeStyle = pal.moss; c.lineWidth = 1.1;
  alpha(c, 0.36, () => { for (const l of LEAVES) at(c, sx(l.y), l.y * h, l.len * Math.min(w, h * 0.9), () => leafKind(k, l.kind), -0.22 + Math.sin(t * 0.6 + l.ph) * 0.07, l.side); });
  const ly = 1 - ((t * 0.02) % 1.1);
  c.strokeStyle = pal.ink; c.lineWidth = 1;
  ladybird(k, sx(ly) + 6, ly * h, 7, Math.sin(t * 2) * 0.12);
};

// ── ×100 · mycelium: inked threads carrying typed signals ───────────────────
const r2 = rng(33);
const HYPHAE = Array.from({ length: 34 }, () => {
  let x = 0.2 + r2() * 0.6, y = 0.2 + r2() * 0.6, a = r2() * 6.3;
  const pts: [number, number][] = [];
  for (let i = 0; i < 46; i++) { pts.push([x, y]); a += (r2() - 0.5) * 0.9; x += Math.cos(a) * 0.022; y += Math.sin(a) * 0.022; }
  return { pts, speed: 0.05 + r2() * 0.08, ph: r2() };
});

export const mycelium: Painter = (c, w, h, t, pal) => {
  c.lineCap = c.lineJoin = 'round';
  c.strokeStyle = pal.soil; c.lineWidth = 1.1;
  alpha(c, 0.24, () => { // faint: the words sit on top of this
    c.beginPath();
    for (const hy of HYPHAE) hy.pts.forEach(([x, y], i) => { const wob = noise2D(x * 6 + t * 0.1, y * 6) * 0.006; i ? c.lineTo((x + wob) * w, (y + wob) * h) : c.moveTo(x * w, y * h); });
    c.stroke();
  });
  // A tap sends a ring through the network; signals it passes flare up.
  const ra = t - ripple.t, rr = ra * 260;
  if (ra < 2.2) { c.strokeStyle = pal.ink; c.lineWidth = 1; alpha(c, (1 - ra / 2.2) * 0.6, () => ring(c, ripple.x, ripple.y, rr)); }
  c.font = `12px ${MONO}`; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const hy of HYPHAE) {
    const f = ((t * hy.speed + hy.ph) % 1) * (hy.pts.length - 1), i = Math.floor(f);
    const [x1, y1] = hy.pts[i], [x2, y2] = hy.pts[Math.min(i + 1, hy.pts.length - 1)];
    const x = (x1 + (x2 - x1) * (f - i)) * w, y = (y1 + (y2 - y1) * (f - i)) * h;
    const lit = ra < 2.2 && Math.abs(Math.hypot(x - ripple.x, y - ripple.y) - rr) < 40;
    c.fillStyle = lit ? pal.ink : pal.moss;
    alpha(c, lit ? 1 : 0.55, () => c.fillText(lit ? '*' : '+', x, y));
    const [ex, ey] = hy.pts[hy.pts.length - 1];
    alpha(c, 0.5, () => c.fillText('o', ex * w, ey * h));
  }
};

// ── ×1,000 · strata: every layer of soil is set in a different character ────
export const strata: Painter = (c, w, h, t, pal, mood) => {
  c.drawImage(sheet(`strata${mood.night}`, w, h, (sc) => {
    const sets = [' .  ', " .' ,", ':.;:,', 'o:O.o', '#%o#:', '##%@#'], rs = rng(55), cols = Math.ceil(w / 6.2);
    for (let r = 0; r * 11 < h; r++) {
      let line = '';
      for (let k = 0; k < cols; k++) { const band = Math.min(5, Math.max(0, Math.floor((r * 11) / h * 6 + noise2D(k * 0.05, r * 0.02) * 0.9))); line += sets[band][Math.floor(rs() * sets[band].length)]; }
      sc.fillStyle = pal.soil; sc.globalAlpha = 0.16 + (r * 11 / h) * 0.3;
      sc.fillText(line, 0, r * 11);
    }
  }), 0, 0, w, h);
  // One living thing down here, inked: a worm on its way through.
  const head = ((t * 0.03) % 1.4) - 0.2;
  c.lineCap = 'round';
  for (const [col, lw, off] of [[pal.ochre, 7, 1.5], [pal.ink, 1, 0]] as [string, number, number][]) {
    c.strokeStyle = col; c.lineWidth = lw;
    alpha(c, lw > 1 ? 0.8 : 0.6, () => {
      c.beginPath();
      for (let i = 0; i < 16; i++) { const q = head - i * 0.012; c.lineTo(q * w + off, h * 0.86 + Math.sin(q * 38 + t * 2) * 9 + off - (lw > 1 ? 0 : 4)); }
      c.stroke();
    });
  }
};

// ── ×10,000 · spores: inked grains among typed dust. Tap and they scatter. ──
const r4 = rng(89);
const SPORES = Array.from({ length: 40 }, (_, i) => ({ x: r4(), y: r4(), r: 4 + r4() * 15, spikes: 6 + Math.floor(r4() * 9), hue: i % 3, ph: r4() * 50 }));
const DUST = Array.from({ length: 34 }, () => ({ x: r4(), y: r4(), g: '*+x.o:'[Math.floor(r4() * 6)], ph: r4() * 50 }));

export const spores: Painter = (c, w, h, t, pal) => {
  const cols = [pal.ochre, pal.pollen, pal.indigo];
  const sa = t - scatter.t;
  const place = (px: number, py: number, ph: number): [number, number] => {
    let x = ((px + noise2D(ph, t * 0.05) * 0.12 + 1) % 1) * w, y = ((py + noise2D(t * 0.05, ph) * 0.12 + 1) % 1) * h;
    if (sa < 3) { // pushed away from the tap, easing back
      const dx = x - scatter.x, dy = y - scatter.y, d = Math.hypot(dx, dy) || 1, push = Math.max(0, 1 - d / 240) * 120 * Math.sin(Math.min(1, sa / 0.4) * 1.57) * (1 - sa / 3);
      x += (dx / d) * push; y += (dy / d) * push;
    }
    return [x, y];
  };
  c.font = `12px ${MONO}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = pal.ink;
  // The eternal noise: static, re-typed on every frame.boil.
  const rn = rng(frame.boil * 131 + 7);
  alpha(c, 0.2, () => { for (let k = 0; k < 170; k++) c.fillText(".:'`,;-"[Math.floor(rn() * 7)], rn() * w, rn() * h); });
  alpha(c, 0.4, () => { for (const d of DUST) { const [x, y] = place(d.x, d.y, d.ph); c.fillText(d.g, x, y); } });
  for (const s of SPORES) {
    const [x, y] = place(s.x, s.y, s.ph), rot = t * 0.2 + s.ph;
    c.fillStyle = cols[s.hue];
    alpha(c, 0.26, () => dot(c, x + 2, y + 1.5, s.r));
    c.strokeStyle = pal.ink; c.lineWidth = 0.9;
    alpha(c, 0.32, () => {
      ring(c, x, y, s.r);
      c.beginPath();
      for (let k = 0; k < s.spikes; k++) { const a = rot + (k / s.spikes) * 6.283; c.moveTo(x + Math.cos(a) * s.r, y + Math.sin(a) * s.r); c.lineTo(x + Math.cos(a) * s.r * 1.45, y + Math.sin(a) * s.r * 1.45); }
      c.stroke();
    });
  }
};
