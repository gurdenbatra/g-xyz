// The four depths under the garden: leaves, mycelium, strata, spores.
import { noise2D } from '../noise';
import { seed, step, type Slime } from '../slime';
import { alpha, at, dot, leaf, ring, sheet, sketch, tint, wash, rng, frame, MONO, type Kit, type Painter } from './pen';
import { frond } from './flora';
import { frog, ladybird } from './fauna';

// Taps the deeper layers remember: a ring through the mycelium, a shove among the spores.
let ripple = { x: 0, y: 0, t: -99 }, scatter = { x: 0, y: 0, t: -99 };
export const sendRipple = (x: number, y: number) => { ripple = { x, y, t: frame.t }; };
export const sendScatter = (x: number, y: number) => { scatter = { x, y, t: frame.t }; };

// ── ×10 · one leaf to a project, no two alike, a ladybird on the first ───────
// The kinds come off Gurden's page of leaf studies: almond, maple, a compound leaf, oak,
// a lily pad (with its frog), a broad one and a swept tuft of grass.
const KINDS = [0, 2, 3, 1, 5, 4, 6];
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
  const k: Kit = { c, pal, t, night: mood.night, lite: !!mood.lite, season: mood.season };
  const size = Math.min(w * 0.2, h * 0.17), tilt = w < h * 0.8 ? -1.05 : -0.5; // on a phone the margin is thin, so they stand up
  c.lineCap = c.lineJoin = 'round';
  c.strokeStyle = /^#[0-9a-f]{6}$/i.test(pal.ink) ? pal.ink + 'CC' : pal.ink; c.lineWidth = 1.1;
  // The page's own vine is the stem. A leaf grows at each of its bends, in the open space beside that project.
  (mood.bends ?? []).forEach((b, i) => alpha(c, 0.8, () => at(c, b.x, b.y, size, () => {
    leafKind(k, KINDS[i % KINDS.length]);
    if (!i) ladybird(k, 0.5 + 0.3 * Math.sin(t * 0.25), -0.02, 0.07, Math.cos(t * 0.25) > 0 ? 1.57 : -1.57); // up the midrib and back
  }, (tilt + Math.sin(t * 0.6 + i * 2.1) * 0.06) * b.side, b.side)));
};

// ── ×100 · a slime mould under the words: it feeds at the knots and wears veins between them ──
// The rules are in ../slime (after Sebastian Lague's Slime Simulation). Here it is only fed and drawn:
// the trail as a faint wash, every agent as a pencil stipple, a few of them carrying a typed signal.
const TICK = 1 / 30, r2 = rng(33);
let mould: Slime | undefined, due = 0, plate: HTMLCanvasElement | undefined, ink: ImageData | undefined;

export const mycelium: Painter = (c, w, h, t, pal, mood) => {
  const cell = Math.max(4, w / 360), gw = Math.ceil(w / cell), gh = Math.ceil(h / cell);
  const ra = t - ripple.t, rr = ra * 260;
  // A phone's address bar comes and goes and changes the height a little: the same mould carries on, stretched.
  const fresh = !mould || !plate || !ink || mould.w !== gw || Math.abs(mould.h - gh) > gh * 0.15;
  if (fresh) {
    mould = seed(gw, gh, Math.round(gw * gh * (mood.lite ? 0.04 : 0.07)), r2);
    plate = document.createElement('canvas'); plate.width = gw; plate.height = gh;
    ink = new ImageData(gw, gh);
  }
  const m = mould!, sx = w / m.w, sy = h / m.h;
  // It eats at the knots of How I work, and for a while wherever you last tapped.
  const food = [...(mood.food ?? []), ...(ra < 9 ? [ripple] : [])].map((p) => ({ x: p.x / sx, y: p.y / sy }));
  if (fresh) { for (let i = 0; i < 140; i++) step(m, food, r2); due = t; } // so it is never seen as a fog
  if (t - due > 1 || t < due) due = t; // the tab was away: carry on from here
  for (let n = 0; n < 3 && due + TICK <= t; n++, due += TICK) step(m, food, r2);

  const px = ink!.data, pc = plate!.getContext('2d')!;
  for (let i = 0; i < m.trail.length; i++) px[i * 4 + 3] = Math.min(255, Math.max(0, (m.trail[i] - 0.35) * 80));
  pc.globalCompositeOperation = 'source-over'; pc.putImageData(ink!, 0, 0);
  pc.globalCompositeOperation = 'source-in'; pc.fillStyle = pal.soil; pc.fillRect(0, 0, m.w, m.h); // the wash takes the soil's colour
  alpha(c, 0.2, () => c.drawImage(plate!, 0, 0, w, h)); // faint: the words sit on top of this

  // A tap sends a ring through the network; whatever it passes flares up.
  if (ra < 2.2) { c.strokeStyle = pal.ink; c.lineWidth = 1; alpha(c, (1 - ra / 2.2) * 0.6, () => ring(c, ripple.x, ripple.y, rr)); }
  const lit = (x: number, y: number) => ra < 2.2 && Math.abs(Math.hypot(x - ripple.x, y - ripple.y) - rr) < 40;
  c.fillStyle = pal.soil;
  alpha(c, 0.45, () => { for (let i = 0; i < m.x.length; i++) c.fillRect(m.x[i] * sx, m.y[i] * sy, 1.3, 1.3); });
  c.font = `12px ${MONO}`; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (let i = 0; i < m.x.length; i += 110) {
    const x = m.x[i] * sx, y = m.y[i] * sy, on = lit(x, y);
    c.fillStyle = on ? pal.ink : pal.moss;
    alpha(c, on ? 1 : 0.55, () => c.fillText(on ? '*' : '+', x, y));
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
