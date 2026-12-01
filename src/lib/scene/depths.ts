// The four depths under the garden: leaves, mycelium, strata, spores.
import { noise2D } from '../noise';
import { alpha, dot, oval, ring, sheet, rng, frame, MONO, POPPY, type Painter } from './pen';

// Taps the deeper layers remember: a ring through the mycelium, a shove among the spores.
let ripple = { x: 0, y: 0, t: -99 }, scatter = { x: 0, y: 0, t: -99 };
export const sendRipple = (x: number, y: number) => { ripple = { x, y, t: frame.t }; };
export const sendScatter = (x: number, y: number) => { scatter = { x, y, t: frame.t }; };

// ── ×10 · leaves up close, hand-veined, a ladybird on its rounds ────────────
const r1 = rng(21);
const LEAVES = Array.from({ length: 9 }, (_, i) => ({ y: 0.08 + i * 0.105, side: i % 2 ? 1 : -1, len: 0.3 + r1() * 0.3, ph: r1() * 6 }));

export const stem: Painter = (c, w, h, t, pal) => {
  const sx = (y: number) => w * 0.5 + Math.sin(y * 5 + t * 0.3) * w * 0.03;
  c.lineCap = 'round';
  // No drawn stem here: the page's own vine is the stem; these are its leaves.
  for (const l of LEAVES) {
    const x0 = sx(l.y), y0 = l.y * h, sway = Math.sin(t * 0.6 + l.ph) * 0.08;
    const x1 = x0 + l.side * l.len * Math.min(w, h * 0.9), y1 = y0 - h * (0.07 + sway * 0.3), bulge = h * 0.07, mx = (x0 + x1) / 2;
    c.fillStyle = pal.moss;
    alpha(c, 0.16, () => { c.beginPath(); c.moveTo(x0 + 3, y0 + 2); c.quadraticCurveTo(mx + 3, y0 - bulge * 1.8 + 2, x1 + 3, y1 + 2); c.quadraticCurveTo(mx + 3, y0 + bulge + 2, x0 + 3, y0 + 2); c.fill(); });
    c.strokeStyle = pal.moss; c.lineWidth = 1.1;
    alpha(c, 0.34, () => {
      const wob = noise2D(l.ph, frame.boil * 2.3) * 3;
      c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(mx, y0 - bulge * 1.8 + wob, x1, y1); c.quadraticCurveTo(mx, y0 + bulge - wob, x0, y0);
      c.moveTo(x0, y0); c.lineTo(x1, y1);
      for (let k = 1; k < 5; k++) { const q = k / 5, vx = x0 + (x1 - x0) * q, vy = y0 + (y1 - y0) * q; c.moveTo(vx, vy); c.lineTo(vx + (x1 - x0) * 0.12, vy - bulge * 0.55 * (1 - q)); c.moveTo(vx, vy); c.lineTo(vx + (x1 - x0) * 0.12, vy + bulge * 0.4 * (1 - q)); }
      c.stroke();
    });
  }
  const ly = 1 - ((t * 0.02) % 1.1), lx = sx(ly) + 6, lyy = ly * h;
  c.fillStyle = POPPY; oval(c, lx + 1, lyy + 1, 6, 8);
  c.strokeStyle = pal.ink; c.lineWidth = 1; ring(c, lx, lyy, 7);
  c.fillStyle = pal.ink; dot(c, lx, lyy - 8, 3.5); dot(c, lx - 2.5, lyy, 1.4); dot(c, lx + 2.5, lyy + 3, 1.4);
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
