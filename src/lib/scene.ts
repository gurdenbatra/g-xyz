// The living backdrop behind each depth of the microscope. One painter per
// depth; every painter draws in a W×H box and is zoomed by the caller.
import { noise2D } from './noise';
import { generatePlant, type PlantType, type Segment } from './plants';

export interface Palette {
  ink: string; soil: string; moss: string; ochre: string; pollen: string; indigo: string;
}
export interface Mood { night: boolean; season: string; hour: number; px: number; py: number }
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
// Seeded by the day, so the garden rearranges itself overnight.
const DAY = Math.floor(Date.now() / 864e5);
const POPPY = '#C8553D', MALLOW = '#B48EAD';
const TYPES: PlantType[] = ['fern', 'sunflower', 'thistle', 'vine', 'grass', 'shrub'];
const r0 = rng(7 + DAY);
const PLANTS = Array.from({ length: 14 }, (_, i) => {
  const segs = generatePlant(`wild-${DAY}-${i}`, TYPES[i % TYPES.length]) as Segment[];
  return { segs, tall: Math.max(1, -Math.min(...segs.map((s) => s.y2))), x: (i + r0() * 0.9) / 14, k: 0.1 + r0() * 0.24, lean: (r0() - 0.5) * 0.25, front: r0() > 0.6 };
});
const BLADES = Array.from({ length: 70 }, () => ({ x: r0(), h: 0.03 + r0() * 0.1, lean: r0() - 0.5 }));
const DRIFT = Array.from({ length: 22 }, () => ({ x: r0(), y: r0(), s: 0.4 + r0(), ph: r0() * 9 }));
const BUSHES = Array.from({ length: 6 }, () => ({
  x: r0(), r: 0.045 + r0() * 0.05, fruit: Math.floor(r0() * 3),
  blobs: Array.from({ length: 11 }, () => [r0() - 0.5, -r0() * 0.9, 0.35 + r0() * 0.4]),
  berries: Array.from({ length: 8 }, () => [(r0() - 0.5) * 1.3, -0.1 - r0()]),
}));
const FLOWERS = Array.from({ length: 18 }, () => ({ x: r0(), h: 0.04 + r0() * 0.19, petals: 5 + Math.floor(r0() * 4), col: Math.floor(r0() * 4), r: 0.6 + r0() * 0.8, clock: r0() > 0.78, ph: r0() * 9 }));
const SHROOMS = Array.from({ length: 8 }, () => ({ x: r0(), s: 0.6 + r0() * 0.9, red: r0() > 0.5 }));
const MOSS = Array.from({ length: 34 }, () => ({ x: r0(), r: 0.5 + r0() }));

const garden: Painter = (c, w, h, t, pal, mood) => {
  const ground = h * 0.92;
  const u = h / 760; // one "garden pixel"
  const A = (a: number, fn: () => void) => { const g = c.globalAlpha; c.globalAlpha = g * a; fn(); c.globalAlpha = g; };
  const dot = (x: number, y: number, r: number) => { c.beginPath(); c.arc(x, y, r, 0, 6.3); c.fill(); };
  const oval = (x: number, y: number, rx: number, ry: number, rot = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 6.3); c.fill(); };
  // Flying things wander on noise and lean toward a finger or cursor.
  const fly = (i: number, speed: number, pull: number): [number, number] => {
    let x = (0.5 + noise2D(i * 9.1, t * speed) * 0.62) * w, y = (0.42 + noise2D(t * speed * 1.3, i * 5.3) * 0.42) * h;
    if (mood.px >= 0) { x += (mood.px - x) * pull; y += (mood.py - y) * pull; }
    return [x, y];
  };
  c.lineCap = 'round';

  // Sun by day, moon by night, where the visitor's clock says it should be.
  const arc = ((mood.hour + (mood.night ? 6 : 18)) % 12) / 12;
  const sx = w * (0.08 + arc * 0.84), sy = h * (0.3 - Math.sin(arc * Math.PI) * 0.22);
  c.fillStyle = mood.night ? pal.pollen : pal.ochre;
  A(0.16, () => dot(sx, sy, 46 * u));
  A(0.3, () => dot(sx, sy, 26 * u));

  // On the air: petals in spring, pollen in summer, leaves in autumn, snow in winter.
  c.fillStyle = ({ spring: MALLOW, summer: pal.ochre, autumn: pal.soil, winter: pal.ink } as Record<string, string>)[mood.season] ?? pal.ochre;
  A(0.5, () => { for (const d of DRIFT) oval((d.x + noise2D(d.ph, t * 0.1) * 0.06) * w, ((d.y + t * 0.012 * d.s) % 1) * ground, 2.2 * d.s * u + 1, 1.2 * d.s * u + 0.6, d.ph + t * 0.4); });

  // Far birds (day only).
  if (!mood.night) {
    c.strokeStyle = pal.ink; c.lineWidth = 1.4;
    A(0.55, () => { for (let i = 0; i < 3; i++) {
      const x = (((t * 0.025 + i * 0.37) % 1.3) - 0.15) * w, y = h * (0.07 + i * 0.045) + Math.sin(t + i) * 6, f = Math.sin(t * 7 + i) * 4 * u;
      c.beginPath(); c.moveTo(x - 9 * u, y - f); c.quadraticCurveTo(x - 4 * u, y - 5 * u, x, y); c.quadraticCurveTo(x + 4 * u, y - 5 * u, x + 9 * u, y - f); c.stroke();
    } });
  }

  const plant = (p: (typeof PLANTS)[number], front: boolean) => {
    const k = (p.k * h) / p.tall, bx = p.x * w, wind = noise2D(p.x * 3 + t * 0.25, 1.7) * 14 + p.lean * 40;
    c.strokeStyle = front ? pal.ink : pal.moss;
    c.lineWidth = Math.max(0.8, 1.3 * k);
    c.beginPath();
    for (const s of p.segs) { const d = wind * s.growth * s.growth; c.moveTo(bx + (s.x1 + d) * k, ground + s.y1 * k); c.lineTo(bx + (s.x2 + d) * k, ground + s.y2 * k); }
    c.stroke();
    for (const s of p.segs) {
      if (!s.tip) continue;
      c.fillStyle = s.tip === 'bloom' ? pal.ochre : s.tip === 'leaf' ? pal.moss : pal.indigo;
      dot(bx + (s.x2 + wind * s.growth * s.growth) * k, ground + s.y2 * k, (s.tip === 'bloom' ? 3.4 : 2) * k + 0.6);
    }
  };
  A(0.5, () => PLANTS.forEach((p) => p.front || plant(p, false)));

  // Bushes and shrubs, some heavy with berries or fruit.
  for (const b of BUSHES) {
    const bx = b.x * w, R = b.r * h, sway = noise2D(b.x * 5 + t * 0.2, 9) * 3;
    c.fillStyle = pal.moss;
    A(0.55, () => b.blobs.forEach(([dx, dy, r]) => dot(bx + dx * R * 2 + sway * -dy, ground + dy * R * 1.6, r * R)));
    c.fillStyle = [POPPY, pal.indigo, pal.ochre][b.fruit];
    b.berries.forEach(([dx, dy]) => dot(bx + dx * R + sway * -dy, ground + dy * R * 1.3, (b.fruit === 2 ? 4 : 2.6) * u + 0.5));
  }

  A(0.9, () => PLANTS.forEach((p) => p.front && plant(p, true)));

  // Flowers and weeds: poppies, mallow, daisies, dandelion clocks.
  const petals = [POPPY, MALLOW, pal.ochre, pal.pollen];
  for (const f of FLOWERS) {
    const x0 = f.x * w, sway = noise2D(f.x * 7 + t * 0.4, 2) * 10 * u, x = x0 + sway, y = ground - f.h * h, R = 5.5 * f.r * u + 2;
    c.strokeStyle = pal.moss; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(x0, ground); c.quadraticCurveTo(x0, (ground + y) / 2, x, y); c.stroke();
    if (f.clock) {
      c.strokeStyle = pal.ink; c.lineWidth = 0.8;
      A(0.5, () => { c.beginPath(); for (let k = 0; k < 14; k++) { const a = (k / 14) * 6.283 + f.ph; c.moveTo(x, y); c.lineTo(x + Math.cos(a) * R * 1.5, y + Math.sin(a) * R * 1.5); } c.stroke(); });
    } else {
      c.fillStyle = petals[f.col];
      for (let k = 0; k < f.petals; k++) { const a = (k / f.petals) * 6.283 + f.ph; oval(x + Math.cos(a) * R * 0.8, y + Math.sin(a) * R * 0.8, R * 0.75, R * 0.42, a); }
      c.fillStyle = f.col === 2 ? pal.soil : pal.ochre; dot(x, y, R * 0.42);
    }
  }

  // Grass, uncut.
  c.strokeStyle = pal.moss; c.lineWidth = 1.4 * u + 0.4;
  c.beginPath();
  for (const b of BLADES) { const x = b.x * w, top = ground - b.h * h, s = (b.lean * 30 + noise2D(b.x * 8 + t * 0.5, 4) * 16) * u; c.moveTo(x, ground + 40); c.quadraticCurveTo(x + s * 0.3, (ground + top) / 2, x + s, top); }
  c.stroke();

  // Moss and mushrooms at ground level.
  c.fillStyle = pal.pollen;
  A(0.75, () => MOSS.forEach((m) => oval(m.x * w, ground + 3, 13 * m.r * u + 4, 5 * m.r * u + 2)));
  for (const m of SHROOMS) {
    const x = m.x * w, s = m.s * u * 9 + 3;
    c.fillStyle = mood.night ? pal.ink : '#EFE3C4'; c.fillRect(x - s * 0.18, ground - s * 0.9, s * 0.36, s * 0.95);
    c.fillStyle = m.red ? POPPY : pal.soil;
    c.beginPath(); c.ellipse(x, ground - s * 0.9, s * 0.75, s * 0.55, 0, Math.PI, 0); c.fill();
    if (m.red) { c.fillStyle = '#EFE3C4'; dot(x - s * 0.3, ground - s * 1.1, s * 0.09); dot(x + s * 0.2, ground - s * 1.2, s * 0.08); }
  }

  // Ground crew: a snail, a line of ants, a caterpillar, a hopping bird.
  const sn = (0.12 + ((t * 0.002) % 0.7)) * w;
  c.fillStyle = pal.ochre; oval(sn + 5 * u, ground - 3 * u, 11 * u, 3.2 * u);
  c.fillStyle = pal.soil; dot(sn, ground - 9 * u, 7 * u);
  c.strokeStyle = pal.ink; c.lineWidth = 1;
  c.beginPath(); c.arc(sn, ground - 9 * u, 3.5 * u, 0, 4.4); c.moveTo(sn + 14 * u, ground - 5 * u); c.lineTo(sn + 17 * u, ground - 12 * u); c.stroke();
  c.fillStyle = pal.ink;
  for (let i = 0; i < 9; i++) dot(((((i / 26 - t * 0.008) % 1) + 1) % 1) * w, ground + 7 * u + Math.sin(i * 3 + t * 9), 1.5 * u + 0.4);
  c.fillStyle = pal.pollen;
  for (let i = 0; i < 6; i++) dot(w * 0.62 + i * 5 * u + ((t * 3) % 60) * u * 0.2, ground - 3 * u - Math.max(0, Math.sin(t * 4 - i * 0.9)) * 3 * u, 3 * u + 0.5);
  if (!mood.night) {
    const bx = (((t * 0.018 + 0.35) % 1.2) - 0.1) * w, by = ground - 7 * u - Math.abs(Math.sin(t * 5)) * 7 * u;
    c.fillStyle = pal.soil; oval(bx, by, 9 * u, 6 * u, -0.2); dot(bx + 8 * u, by - 5 * u, 4 * u);
    c.fillStyle = pal.ochre; c.beginPath(); c.moveTo(bx + 11 * u, by - 6 * u); c.lineTo(bx + 16 * u, by - 4.5 * u); c.lineTo(bx + 11 * u, by - 3.5 * u); c.fill();
    c.strokeStyle = pal.soil; c.lineWidth = 2; c.beginPath(); c.moveTo(bx - 8 * u, by); c.lineTo(bx - 16 * u, by - 4 * u); c.stroke();
  }

  // A vine drooping in from the corner, and a spider letting itself down.
  c.strokeStyle = pal.moss; c.lineWidth = 2; c.fillStyle = pal.moss;
  A(0.8, () => {
    c.beginPath(); c.moveTo(-5, h * 0.02); c.quadraticCurveTo(w * 0.16, h * 0.13 + Math.sin(t * 0.5) * 4, w * 0.34, h * 0.045); c.stroke();
    for (let i = 1; i < 9; i++) { const q = i / 9, x = 2 * q * (1 - q) * w * 0.16 + q * q * w * 0.34, y = (1 - q) * (1 - q) * h * 0.02 + 2 * q * (1 - q) * h * 0.13 + q * q * h * 0.045; oval(x, y + 6 * u, 6 * u + 2, 3 * u + 1, i % 2 ? 0.9 : 2.2); }
  });
  const spx = w * 0.88, spy = h * (0.1 + 0.03 * Math.sin(t * 0.7));
  c.strokeStyle = pal.ink; c.lineWidth = 0.7; c.fillStyle = pal.ink;
  A(0.7, () => { c.beginPath(); c.moveTo(spx, 0); c.lineTo(spx, spy); for (let k = 0; k < 8; k++) { const a = (k / 8) * 6.283; c.moveTo(spx, spy); c.lineTo(spx + Math.cos(a) * 7 * u, spy + Math.sin(a) * 5 * u); } c.stroke(); dot(spx, spy, 3 * u + 0.5); });

  // In the air: bees and butterflies by day, fireflies and moths by night, one dragonfly.
  for (let i = 0; i < 6; i++) {
    const [x, y] = fly(i, 0.13, 0.22);
    if (mood.night) { c.fillStyle = pal.pollen; A(0.5 + 0.5 * Math.sin(t * 2 + i * 2.1), () => dot(x, y, 2.6 * u + 1)); continue; }
    const flap = Math.sin(t * 40 + i) * 0.5;
    c.fillStyle = pal.ink; A(0.3, () => { oval(x - 2, y - 4 + flap, 4, 2, -0.5); oval(x + 3, y - 4 - flap, 4, 2, 0.5); });
    c.fillStyle = pal.ochre; oval(x, y, 5, 3.2);
    c.fillStyle = pal.ink; c.fillRect(x - 1.6, y - 3, 1.4, 6); c.fillRect(x + 1, y - 3, 1.4, 6);
  }
  for (let i = 0; i < 3; i++) {
    const [x, y] = fly(20 + i, 0.09, 0.12), open = Math.abs(Math.sin(t * 7 + i * 2)) * 0.9 + 0.1, s = 6 * u + 3;
    c.fillStyle = mood.night ? pal.ink : [POPPY, MALLOW, pal.indigo][i];
    A(mood.night ? 0.55 : 0.9, () => { oval(x - s * open * 0.7, y - s * 0.3, s * open, s * 0.8, -0.4); oval(x + s * open * 0.7, y - s * 0.3, s * open, s * 0.8, 0.4); oval(x - s * open * 0.5, y + s * 0.5, s * open * 0.7, s * 0.5, 0.4); oval(x + s * open * 0.5, y + s * 0.5, s * open * 0.7, s * 0.5, -0.4); });
    c.fillStyle = pal.ink; oval(x, y, 1.2, s * 0.8);
  }
  const [dx, dy] = fly(40, 0.3, 0.05);
  c.strokeStyle = pal.indigo; c.lineWidth = 2; c.beginPath(); c.moveTo(dx - 10 * u, dy); c.lineTo(dx + 10 * u, dy); c.stroke();
  c.fillStyle = pal.ink; A(0.25, () => { oval(dx + 3 * u, dy - 5 * u, 9 * u, 2.5 * u, -0.5); oval(dx + 3 * u, dy + 5 * u, 9 * u, 2.5 * u, 0.5); });
};

// ── ×10 · a stem up close: leaves, veins, a ladybird on its rounds ──────────
const r1 = rng(21);
const LEAVES = Array.from({ length: 9 }, (_, i) => ({ y: 0.08 + i * 0.105, side: i % 2 ? 1 : -1, len: 0.3 + r1() * 0.3, ph: r1() * 6 }));

const stem: Painter = (c, w, h, t, pal) => {
  const sx = (y: number) => w * 0.5 + Math.sin(y * 5 + t * 0.3) * w * 0.03;
  c.lineCap = 'round';
  c.strokeStyle = pal.moss;
  c.globalAlpha *= 0.5;
  // No drawn stem here: the page's own vine is the stem; these are its leaves.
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
    c.globalAlpha *= 0.26;
    c.beginPath(); c.arc(x, y, s.r, 0, 6.3); c.fill();
    c.globalAlpha /= 0.26;
    c.lineWidth = 1;
    c.globalAlpha *= 0.4;
    c.beginPath();
    for (let k = 0; k < s.spikes; k++) {
      const a = rot + (k / s.spikes) * 6.283;
      c.moveTo(x + Math.cos(a) * s.r, y + Math.sin(a) * s.r);
      c.lineTo(x + Math.cos(a) * s.r * 1.45, y + Math.sin(a) * s.r * 1.45);
    }
    c.stroke();
    c.globalAlpha /= 0.4;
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
