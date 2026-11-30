// The living backdrop behind each depth of the microscope. One painter per
// depth; every painter draws in a W×H box and is zoomed by the caller.
import { noise2D } from './noise';
import { generatePlant, type PlantType, type Segment } from './plants';

export interface Palette {
  ink: string; soil: string; moss: string; ochre: string; pollen: string; indigo: string;
}
export interface Mood { night: boolean; season: string }
type Painter = (c: CanvasRenderingContext2D, w: number, h: number, t: number, pal: Palette, mood: Mood) => void;

// Deterministic randomness so the garden is the same garden on every frame.
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ── ×1 · the garden: overgrown, unmown, buzzing ─────────────────────────────
const TYPES: PlantType[] = ['fern', 'sunflower', 'thistle', 'vine', 'grass', 'shrub'];
const r0 = rng(7);
const PLANTS = Array.from({ length: 22 }, (_, i) => {
  const segs = generatePlant(`wild-${i}`, TYPES[i % TYPES.length]) as Segment[];
  return {
  segs,
  tall: Math.max(1, -Math.min(...segs.map((s) => s.y2))),
  x: (i + r0() * 0.9) / 22,
  k: 0.1 + r0() * 0.24, // fraction of screen height: the wild stays in the lower half, under the words
  lean: (r0() - 0.5) * 0.25,
  front: r0() > 0.6,
  };
});
const BLADES = Array.from({ length: 90 }, () => ({ x: r0(), h: 0.04 + r0() * 0.12, lean: r0() - 0.5 }));
const DRIFT = Array.from({ length: 26 }, () => ({ x: r0(), y: r0(), s: 0.4 + r0(), ph: r0() * 9 }));

const garden: Painter = (c, w, h, t, pal, mood) => {
  const ground = h * 0.92;
  const unit = h / 760;
  c.lineCap = 'round';

  // Things on the air: petals in spring, pollen in summer, leaves in autumn, snow in winter.
  const air = { spring: pal.pollen, summer: pal.ochre, autumn: pal.soil, winter: pal.ink }[mood.season] ?? pal.ochre;
  c.fillStyle = air;
  for (const d of DRIFT) {
    const y = ((d.y + t * 0.012 * d.s) % 1) * ground;
    const x = (d.x + noise2D(d.ph, t * 0.1) * 0.06) * w;
    c.globalAlpha *= 0.5;
    c.beginPath();
    c.ellipse(x, y, 2.2 * d.s * unit + 1, 1.2 * d.s * unit + 0.6, d.ph + t * 0.4, 0, 6.3);
    c.fill();
    c.globalAlpha /= 0.5;
  }

  for (const pass of [false, true]) {
    for (const p of PLANTS) {
      if (p.front !== pass) continue;
      const k = (p.k * h) / p.tall;
      const bx = p.x * w;
      const wind = noise2D(p.x * 3 + t * 0.25, 1.7) * 14 + p.lean * 40;
      c.strokeStyle = pass ? pal.ink : pal.moss;
      c.globalAlpha *= pass ? 0.9 : 0.55;
      c.beginPath();
      for (const s of p.segs) {
        const a = wind * s.growth * s.growth, b = wind * s.growth * s.growth;
        c.moveTo(bx + (s.x1 + a) * k, ground + s.y1 * k);
        c.lineTo(bx + (s.x2 + b) * k, ground + s.y2 * k);
      }
      c.lineWidth = Math.max(0.8, 1.3 * k);
      c.stroke();
      for (const s of p.segs) {
        if (!s.tip) continue;
        const x = bx + (s.x2 + wind * s.growth * s.growth) * k, y = ground + s.y2 * k;
        c.fillStyle = s.tip === 'bloom' ? pal.ochre : s.tip === 'leaf' ? pal.moss : pal.indigo;
        c.beginPath();
        c.arc(x, y, (s.tip === 'bloom' ? 3.4 : 2) * k + 0.6, 0, 6.3);
        c.fill();
      }
      c.globalAlpha /= pass ? 0.9 : 0.55;
    }
  }

  c.strokeStyle = pal.moss;
  c.lineWidth = 1.4 * unit + 0.4;
  c.beginPath();
  for (const b of BLADES) {
    const x = b.x * w, top = ground - b.h * h;
    const sway = (b.lean * 30 + noise2D(b.x * 8 + t * 0.5, 4) * 16) * unit;
    c.moveTo(x, ground + 30);
    c.quadraticCurveTo(x + sway * 0.3, (ground + top) / 2, x + sway, top);
  }
  c.stroke();

  // Creatures: bees by day, fireflies by night.
  for (let i = 0; i < 7; i++) {
    const x = (0.5 + noise2D(i * 9.1, t * 0.13) * 0.62) * w;
    const y = (0.45 + noise2D(t * 0.17, i * 5.3) * 0.42) * h;
    if (mood.night) {
      const glow = 0.5 + 0.5 * Math.sin(t * 2 + i * 2.1);
      c.fillStyle = pal.pollen;
      c.globalAlpha *= glow;
      c.beginPath(); c.arc(x, y, 2.6 * unit + 1, 0, 6.3); c.fill();
      c.globalAlpha /= glow || 1;
    } else {
      const flap = Math.sin(t * 40 + i) * 1.5;
      c.fillStyle = pal.ink;
      c.globalAlpha *= 0.35;
      c.beginPath(); c.ellipse(x - 2, y - 4 + flap * 0.3, 4, 2, -0.5, 0, 6.3); c.ellipse(x + 3, y - 4 - flap * 0.3, 4, 2, 0.5, 0, 6.3); c.fill();
      c.globalAlpha /= 0.35;
      c.fillStyle = pal.ochre;
      c.beginPath(); c.ellipse(x, y, 5, 3.2, 0, 0, 6.3); c.fill();
      c.fillStyle = pal.ink;
      c.fillRect(x - 1.6, y - 3, 1.4, 6); c.fillRect(x + 1, y - 3, 1.4, 6);
    }
  }
};

// ── ×10 · a stem up close: leaves, veins, a ladybird on its rounds ──────────
const r1 = rng(21);
const LEAVES = Array.from({ length: 9 }, (_, i) => ({ y: 0.08 + i * 0.105, side: i % 2 ? 1 : -1, len: 0.3 + r1() * 0.3, ph: r1() * 6 }));

const stem: Painter = (c, w, h, t, pal) => {
  const sx = (y: number) => w * 0.5 + Math.sin(y * 5 + t * 0.3) * w * 0.03;
  c.lineCap = 'round';
  c.strokeStyle = pal.moss;
  c.globalAlpha *= 0.5;
  c.lineWidth = Math.max(5, w * 0.012);
  c.beginPath();
  for (let y = -0.05; y <= 1.05; y += 0.03) c.lineTo(sx(y), y * h);
  c.stroke();
  for (const l of LEAVES) {
    const x0 = sx(l.y), y0 = l.y * h;
    const sway = Math.sin(t * 0.6 + l.ph) * 0.08;
    const x1 = x0 + l.side * l.len * w, y1 = y0 - h * (0.07 + sway * 0.3);
    const bulge = h * 0.07;
    c.fillStyle = pal.moss;
    c.globalAlpha *= 0.3;
    c.beginPath();
    c.moveTo(x0, y0);
    c.quadraticCurveTo((x0 + x1) / 2, y0 - bulge * 1.8, x1, y1);
    c.quadraticCurveTo((x0 + x1) / 2, y0 + bulge, x0, y0);
    c.fill();
    c.globalAlpha /= 0.3;
    c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
  }
  c.globalAlpha /= 0.5;
  // Ladybird walking the stem.
  const ly = 1 - ((t * 0.02) % 1.1);
  const lx = sx(ly) + 6, lyy = ly * h;
  c.fillStyle = pal.soil;
  c.beginPath(); c.ellipse(lx, lyy, 6, 8, 0, 0, 6.3); c.fill();
  c.fillStyle = pal.ink;
  c.beginPath(); c.arc(lx, lyy - 8, 3.5, 0, 6.3); c.arc(lx - 2.5, lyy, 1.4, 0, 6.3); c.arc(lx + 2.5, lyy + 3, 1.4, 0, 6.3); c.fill();
};

// ── ×100 · mycelium: the hidden network, signals passing between threads ────
const r2 = rng(33);
const HYPHAE = Array.from({ length: 34 }, () => {
  let x = 0.2 + r2() * 0.6, y = 0.2 + r2() * 0.6, a = r2() * 6.3;
  const pts: [number, number][] = [];
  for (let i = 0; i < 46; i++) {
    pts.push([x, y]);
    a += (r2() - 0.5) * 0.9;
    x += Math.cos(a) * 0.022; y += Math.sin(a) * 0.022;
  }
  return { pts, speed: 0.05 + r2() * 0.08, ph: r2() };
});

const mycelium: Painter = (c, w, h, t, pal) => {
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.strokeStyle = pal.soil;
  c.lineWidth = 1.1;
  c.globalAlpha *= 0.42;
  c.beginPath();
  for (const hy of HYPHAE) {
    hy.pts.forEach(([x, y], i) => {
      const wob = noise2D(x * 6 + t * 0.1, y * 6) * 0.006;
      i ? c.lineTo((x + wob) * w, (y + wob) * h) : c.moveTo(x * w, y * h);
    });
  }
  c.stroke();
  c.globalAlpha /= 0.42;
  c.fillStyle = pal.pollen;
  for (const hy of HYPHAE) {
    const f = ((t * hy.speed + hy.ph) % 1) * (hy.pts.length - 1);
    const i = Math.floor(f), [x1, y1] = hy.pts[i], [x2, y2] = hy.pts[Math.min(i + 1, hy.pts.length - 1)];
    const x = x1 + (x2 - x1) * (f - i), y = y1 + (y2 - y1) * (f - i);
    c.beginPath(); c.arc(x * w, y * h, 2.6, 0, 6.3); c.fill();
  }
};

// ── ×1,000 · strata: layers laid down over years, a worm passing through ────
const r3 = rng(55);
const PEBBLES = Array.from({ length: 60 }, () => ({ x: r3(), y: r3(), r: 1 + r3() * 3.5 }));

const strata: Painter = (c, w, h, t, pal) => {
  c.fillStyle = pal.soil;
  for (let b = 0; b < 6; b++) {
    c.globalAlpha *= 0.05 + b * 0.022;
    c.beginPath();
    c.moveTo(-10, h + 10);
    for (let x = -10; x <= w + 10; x += 14) {
      c.lineTo(x, h * (0.1 + b * 0.16) + noise2D(x * 0.006 + b * 4, b + t * 0.02) * h * 0.04);
    }
    c.lineTo(w + 10, h + 10);
    c.fill();
    c.globalAlpha /= 0.05 + b * 0.022;
  }
  c.fillStyle = pal.ink;
  c.globalAlpha *= 0.16;
  for (const p of PEBBLES) { c.beginPath(); c.arc(p.x * w, p.y * h, p.r, 0, 6.3); c.fill(); }
  c.globalAlpha /= 0.16;
  // Worm
  const head = ((t * 0.03) % 1.4) - 0.2;
  c.strokeStyle = pal.ochre;
  c.lineCap = 'round';
  c.lineWidth = 7;
  c.globalAlpha *= 0.7;
  c.beginPath();
  for (let i = 0; i < 16; i++) {
    const u = head - i * 0.012;
    c.lineTo(u * w, h * 0.66 + Math.sin(u * 38 + t * 2) * 9);
  }
  c.stroke();
  c.globalAlpha /= 0.7;
};

// ── ×10,000 · spores and pollen: small, strange, adrift ─────────────────────
const r4 = rng(89);
const SPORES = Array.from({ length: 46 }, (_, i) => ({ x: r4(), y: r4(), r: 4 + r4() * 15, spikes: 6 + Math.floor(r4() * 9), hue: i % 3, ph: r4() * 50 }));

const spores: Painter = (c, w, h, t, pal) => {
  const cols = [pal.ochre, pal.pollen, pal.indigo];
  for (const s of SPORES) {
    const x = ((s.x + noise2D(s.ph, t * 0.05) * 0.12 + 1) % 1) * w;
    const y = ((s.y + noise2D(t * 0.05, s.ph) * 0.12 + 1) % 1) * h;
    const rot = t * 0.2 + s.ph;
    c.strokeStyle = c.fillStyle = cols[s.hue];
    c.globalAlpha *= 0.4;
    c.beginPath(); c.arc(x, y, s.r, 0, 6.3); c.fill();
    c.globalAlpha /= 0.4;
    c.lineWidth = 1;
    c.globalAlpha *= 0.7;
    c.beginPath();
    for (let k = 0; k < s.spikes; k++) {
      const a = rot + (k / s.spikes) * 6.283;
      c.moveTo(x + Math.cos(a) * s.r, y + Math.sin(a) * s.r);
      c.lineTo(x + Math.cos(a) * s.r * 1.45, y + Math.sin(a) * s.r * 1.45);
    }
    c.stroke();
    c.globalAlpha /= 0.7;
  }
};

export const PAINTERS: Painter[] = [garden, stem, mycelium, strata, spores];

/** The eyepiece: a ring of tick marks that turns as the focus is racked. */
export function reticle(c: CanvasRenderingContext2D, w: number, h: number, p: number, pal: Palette) {
  const r = Math.min(w, h) * 0.47, cx = w / 2, cy = h / 2;
  c.strokeStyle = pal.ink;
  c.lineWidth = 1;
  c.globalAlpha = 0.22;
  c.beginPath();
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * 6.283 + p * 1.2, len = i % 6 ? 5 : 12;
    c.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    c.lineTo(cx + Math.cos(a) * (r - len), cy + Math.sin(a) * (r - len));
  }
  c.stroke();
  c.globalAlpha = 1;
}
