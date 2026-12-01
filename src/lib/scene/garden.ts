// ×1 · the garden: overgrown, unmown, buzzing, and full of things that react to a tap.
import { noise2D } from '../noise';
import { generatePlant, type PlantType, type Segment } from '../plants';
import { alpha, dot, oval, ring, sheet, rng, frame, MONO, POPPY, MALLOW, CREAM, type Painter, type Mood } from './pen';

// ── Easter eggs: things the garden does when poked ──────────────────────────
const eggs = {
  rustle: new Map<number, { t: number; face: string }>(), // bush index → who is hiding there
  blown: new Map<number, number>(),                        // dandelion index → when it was blown
  puffs: [] as { x: number; y: number; t: number }[],      // mushroom spore puffs
  planted: [] as { x: number; y: number; t: number; col: number; petals: number }[],
  spider: -99, heap: -99,
};
const HIDERS = ['(o.o)', '=^.^=', '(\\_/)', "('v')", '>.<', '~(00)~', '@..'];
const NIGHT_HIDERS = ['(O,O)', '(-.-)zZ', '^..^'];

// ── ×1 · the garden: overgrown, unmown, buzzing ─────────────────────────────
// Seeded by the day, so the garden rearranges itself overnight.
const DAY = Math.floor(Date.now() / 864e5);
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
const FLOWERS = Array.from({ length: 18 }, () => ({ x: r0(), h: 0.04 + r0() * 0.19, petals: 5 + Math.floor(r0() * 4), col: Math.floor(r0() * 4), r: 0.6 + r0() * 0.8, clock: r0() > 0.72, ph: r0() * 9 }));
const SHROOMS = Array.from({ length: 8 }, () => ({ x: r0(), s: 0.6 + r0() * 0.9, red: r0() > 0.5 }));
const TUFTS = Array.from({ length: 16 }, () => ({ x: r0(), g: ['\\|/', '\\\\|', '|//', '\\|', '"'][Math.floor(r0() * 5)] }));

const GROUND = 0.92;
const HEAP = 0.28; // where the compost heap sits along the ground
/** Where the sun (or moon) hangs for this visitor's clock. Exported for the egg test. */
export function skyAt(w: number, h: number, mood: Mood): [number, number] {
  const arc = ((mood.hour + (mood.night ? 6 : 18)) % 12) / 12;
  // On a phone the words fill the top of the screen, so the sun rides low, just over the plants.
  // On a wide screen the title holds the middle of the sky, so the sun crosses on either side of it.
  // On a phone it also stays clear of the zoom rail on the right edge, so it can always be tapped.
  const x = w < h * 0.8 ? 0.08 + arc * 0.74 : arc < 0.5 ? 0.05 + arc * 0.44 : 0.73 + (arc - 0.5) * 0.44;
  return [w * x, h * (w < h * 0.8 ? 0.57 - Math.sin(arc * Math.PI) * 0.08 : 0.3 - Math.sin(arc * Math.PI) * 0.22)];
}

// The pointer as the creatures feel it: eased, so they drift toward it and drift off again, never snap.
const lure = { x: 0, y: 0, k: 0, t: 0 };
/** Moves the felt pointer one frame toward the real one (px < 0 = no pointer). `k` is how much it is felt, 0…1. */
export function follow(t: number, px: number, py: number) {
  const dt = Math.min(0.1, Math.max(0, t - lure.t)), on = px >= 0, ease = 1 - Math.exp(-dt * 2);
  lure.t = t;
  if (on) { if (lure.k < 0.01) { lure.x = px; lure.y = py; } lure.x += (px - lure.x) * ease; lure.y += (py - lure.y) * ease; }
  lure.k += ((on ? 1 : 0) - lure.k) * (1 - Math.exp(-dt * 1.2));
  return lure;
}

export const garden: Painter = (c, w, h, t, pal, mood) => {
  follow(t, mood.px, mood.py);
  const ground = h * GROUND;
  // On a phone that cannot keep up (mood.lite) the garden thins out: no far plants,
  // half the leaves, grass and pollen, plain washes for bushes. The eggs all stay.
  const lite = !!mood.lite;
  const u = h / 760; // one "garden pixel"
  const A = (a: number, fn: () => void) => alpha(c, a, fn);
  // Flying things wander on noise and lean toward a finger or cursor: most when it is near, hardly at all across the garden.
  const fly = (i: number, speed: number, pull: number): [number, number] => {
    let x = (0.5 + noise2D(i * 9.1, t * speed) * 0.62) * w, y = (0.66 + noise2D(t * speed * 1.3, i * 5.3) * 0.24) * h; // below the words, among the plants
    const near = (lure.k * pull) / (1 + (Math.hypot(lure.x - x, lure.y - y) / (0.3 * h)) ** 2);
    x += (lure.x - x) * near; y += (lure.y - y) * near;
    return [x, y];
  };
  const petals = [POPPY, MALLOW, pal.ochre, pal.pollen];
  const bloom = (x: number, y: number, R: number, n: number, col: number, ph: number) => {
    c.fillStyle = petals[col];
    for (let k = 0; k < n; k++) { const a = (k / n) * 6.283 + ph; oval(c, x + Math.cos(a) * R * 0.8 + 1, y + Math.sin(a) * R * 0.8 + 1, R * 0.75, R * 0.42, a); }
    c.fillStyle = col === 2 ? pal.soil : pal.ochre; dot(c, x, y, R * 0.42);
    c.strokeStyle = pal.ink; c.lineWidth = 1; A(0.75, () => ring(c, x, y, R * 1.35));
  };
  c.lineCap = c.lineJoin = 'round';
  c.font = `${Math.round(11 * u + 3)}px ${MONO}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic';

  // Sun by day, moon by night: colour printed off-register, outline inked on top.
  const [sx, sy] = skyAt(w, h, mood);
  const grow = mood.grow ?? 1; // 0…1 while the garden comes up on arrival
  const sun = (fn: () => void) => A(grow, fn);
  c.fillStyle = mood.night ? pal.pollen : pal.ochre;
  sun(() => A(0.4, () => dot(c, sx + 3 * u, sy + 2 * u, 24 * u)));
  c.strokeStyle = pal.ink; c.lineWidth = 1.2;
  sun(() => A(0.7, () => {
    ring(c, sx, sy, 24 * u);
    if (mood.night) { ring(c, sx + 9 * u, sy - 4 * u, 20 * u, 1.9, 4.5); return; }
    c.beginPath();
    for (let k = 0; k < 11; k++) { const a = (k / 11) * 6.283 + frame.boil * 0.05, r1 = 31 * u, r2 = (38 + (k % 2) * 6 + (mood.hover === 'sky' ? 7 : 0)) * u; c.moveTo(sx + Math.cos(a) * r1, sy + Math.sin(a) * r1); c.lineTo(sx + Math.cos(a) * r2, sy + Math.sin(a) * r2); }
    c.stroke();
  }));

  // On the air, typed: petals in spring, pollen in summer, leaves in autumn, snow in winter.
  const air = ({ spring: ["'", MALLOW], summer: ['.', pal.ochre], autumn: [',', pal.soil], winter: ['*', pal.ink] } as Record<string, string[]>)[mood.season] ?? ['.', pal.ochre];
  c.fillStyle = air[1];
  A(0.7, () => { for (let i = 0; i < DRIFT.length; i += lite ? 2 : 1) { const d = DRIFT[i]; c.fillText(air[0], (d.x + noise2D(d.ph, t * 0.1) * 0.06) * w, ((d.y + t * 0.012 * d.s) % 1) * ground); } });

  // Far birds are just the letter v (day only).
  if (!mood.night) {
    c.fillStyle = pal.ink;
    A(0.6, () => { for (let i = 0; i < 4; i++) c.fillText(Math.sin(t * 6 + i) > 0 ? 'v' : '~', (((t * 0.025 + i * 0.29) % 1.3) - 0.15) * w, h * (0.07 + (i % 3) * 0.04) + Math.sin(t + i) * 6); });
  }

  const plant = (p: (typeof PLANTS)[number], front: boolean) => {
    const k = (p.k * h) / p.tall, bx = p.x * w, wind = noise2D(p.x * 3 + t * 0.25, 1.7) * 14 + p.lean * 40;
    c.strokeStyle = front ? pal.ink : pal.moss;
    c.lineWidth = Math.max(0.8, 1.3 * k);
    c.beginPath();
    for (const s of p.segs) { const d = wind * s.growth * s.growth; c.moveTo(bx + (s.x1 + d) * k, ground + s.y1 * k); c.lineTo(bx + (s.x2 + d) * k, ground + s.y2 * k); }
    c.stroke();
    let n = 0;
    for (const s of p.segs) {
      if (!s.tip || (lite && s.tip !== 'bloom' && n++ % 2)) continue; // lite keeps every other leaf
      c.fillStyle = s.tip === 'bloom' ? pal.ochre : s.tip === 'leaf' ? pal.moss : pal.indigo;
      dot(c, bx + (s.x2 + wind * s.growth * s.growth) * k + (front ? 1.2 : 0), ground + s.y2 * k + (front ? 0.8 : 0), (s.tip === 'bloom' ? 3.4 : 2) * k + 0.6);
    }
  };
  // On arrival everything that grows rises out of the ground together.
  c.save(); c.translate(0, ground); c.scale(1, Math.max(0.001, grow)); c.translate(0, -ground);
  if (!lite) A(0.5, () => PLANTS.forEach((p) => p.front || plant(p, false)));

  // Bushes: washes of green with a scribbled outline. Some hide someone.
  BUSHES.forEach((b, i) => {
    const R = b.r * h, hid = eggs.rustle.get(i), age = hid ? t - hid.t : 99;
    const shake = age < 1.2 ? Math.sin(age * 42) * 5 * Math.exp(-age * 3.5) : 0;
    const bx = b.x * w + shake, sway = noise2D(b.x * 5 + t * 0.2, 9) * 3;
    c.fillStyle = pal.moss;
    A(0.34, () => b.blobs.forEach(([dx, dy, r]) => dot(c, bx + dx * R * 2 + sway * -dy + 2, ground + dy * R * 1.6 + 1.5, r * R)));
    c.strokeStyle = pal.ink; c.lineWidth = 1;
    if (!lite) A(0.55, () => b.blobs.forEach(([dx, dy, r], k) => { if (k % 2 === 0) ring(c, bx + dx * R * 2 + sway * -dy, ground + dy * R * 1.6, r * R, 2.6 + k, 5.6 + k); }));
    c.fillStyle = [POPPY, pal.indigo, pal.ochre][b.fruit];
    b.berries.forEach(([dx, dy]) => dot(c, bx + dx * R + sway * -dy, ground + dy * R * 1.3, (b.fruit === 2 ? 4 : 2.6) * u + 0.5));
  });

  A(0.9, () => PLANTS.forEach((p) => p.front && plant(p, true)));

  // Flowers and weeds: poppies, mallow, daisies, and dandelion clocks you can blow.
  FLOWERS.forEach((f, i) => {
    const x0 = f.x * w, sway = noise2D(f.x * 7 + t * 0.4, 2) * 10 * u, x = x0 + sway, y = ground - f.h * h, R = 5.5 * f.r * u + 2;
    c.strokeStyle = pal.moss; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(x0, ground); c.quadraticCurveTo(x0, (ground + y) / 2, x, y); c.stroke();
    if (!f.clock) return bloom(x, y, R, f.petals, f.col, f.ph);
    const gone = t - (eggs.blown.get(i) ?? -99);
    c.strokeStyle = c.fillStyle = pal.ink; c.lineWidth = 0.8;
    if (gone < 14) { // seeds on the wind, typed; the clock regrows after a while
      if (gone < 4) A(1 - gone / 4, () => { for (let k = 0; k < 12; k++) c.fillText("'", x + gone * (40 + k * 9) * u + Math.sin(k + gone * 3) * 8, y - gone * (10 + (k % 5) * 9) * u + k); });
      dot(c, x, y, 1.6);
      return;
    }
    A(0.55, () => { c.beginPath(); for (let k = 0; k < 14; k++) { const a = (k / 14) * 6.283 + f.ph; c.moveTo(x, y); c.lineTo(x + Math.cos(a) * R * 1.5, y + Math.sin(a) * R * 1.5); } c.stroke(); });
  });
  // Flowers the visitor planted grow where they tapped.
  for (const s of eggs.planted) {
    const g = Math.min(1, (t - s.t) / 1.1), e = 1 - (1 - g) * (1 - g), y = ground - (ground - s.y) * e;
    c.strokeStyle = pal.moss; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(s.x, ground); c.quadraticCurveTo(s.x - 6, (ground + y) / 2, s.x, y); c.stroke();
    if (g > 0.6) bloom(s.x, y, (7 * u + 2) * Math.min(1, (g - 0.6) / 0.4), s.petals, s.col, s.x);
  }

  // Grass, uncut: inked blades with typed tufts between them.
  c.strokeStyle = pal.moss; c.lineWidth = 1.4 * u + 0.4;
  c.beginPath();
  for (let i = 0; i < BLADES.length; i += lite ? 2 : 1) { const b = BLADES[i], x = b.x * w, top = ground - b.h * h, s = (b.lean * 30 + noise2D(b.x * 8 + t * 0.5, 4) * 16) * u; c.moveTo(x, ground + 6); c.quadraticCurveTo(x + s * 0.3, (ground + top) / 2, x + s, top); }
  c.stroke();
  c.fillStyle = pal.moss;
  for (const tf of TUFTS) c.fillText(tf.g, tf.x * w, ground + 1);

  c.restore();

  // The ground itself is type: a horizon line, then soil set in characters.
  c.drawImage(sheet(`soil${mood.night}`, w, Math.ceil(h - ground) + 2, (sc) => {
    const rs = rng(99), rows = Math.ceil((h - ground) / 11) + 1, cols = Math.ceil(w / 6.2);
    for (let r = 0; r < rows; r++) {
      let line = '';
      for (let k = 0; k < cols; k++) { const v = rs(); line += r === 0 ? '~^"\'~-_'[Math.floor(v * 7)] : v < 0.5 - r * 0.07 ? ' ' : '.,:;\'"oO#'[Math.min(8, Math.floor(rs() * (3 + r * 1.6)))]; }
      sc.fillStyle = r === 0 ? pal.moss : pal.soil; sc.globalAlpha = r === 0 ? 0.9 : 0.75;
      sc.fillText(line, 0, r * 11);
    }
  }), 0, ground - 2, w, Math.ceil(h - ground) + 2);

  // Mushrooms: tap one and it puffs.
  for (const m of SHROOMS) {
    const x = m.x * w, s = m.s * u * 9 + 3;
    c.fillStyle = CREAM; c.fillRect(x - s * 0.18, ground - s * 0.9, s * 0.36, s * 0.95);
    c.fillStyle = m.red ? POPPY : pal.soil;
    c.beginPath(); c.ellipse(x + 1, ground - s * 0.9 + 1, s * 0.75, s * 0.55, 0, Math.PI, 0); c.fill();
    c.strokeStyle = pal.ink; c.lineWidth = 1; A(0.7, () => ring(c, x, ground - s * 0.9, s * 0.72, Math.PI, 6.4));
    if (m.red) { c.fillStyle = CREAM; dot(c, x - s * 0.3, ground - s * 1.1, s * 0.09); dot(c, x + s * 0.2, ground - s * 1.2, s * 0.08); }
  }
  c.fillStyle = pal.soil;
  for (const p of eggs.puffs) { const a = t - p.t; if (a < 1.6) A(1 - a / 1.6, () => { for (let k = 0; k < 12; k++) c.fillText('.', p.x + Math.cos(k * 1.9) * a * 26 * u, p.y - a * (18 + k * 4) * u); }); }

  // Ground crew: a snail, a line of typed ants, a caterpillar, a hopping bird.
  const sn = (0.12 + ((t * 0.002) % 0.7)) * w;
  c.fillStyle = pal.ochre; oval(c, sn + 5 * u, ground - 3 * u, 11 * u, 3.2 * u);
  c.fillStyle = pal.soil; dot(c, sn + 1, ground - 9 * u + 1, 7 * u);
  c.strokeStyle = pal.ink; c.lineWidth = 1;
  ring(c, sn, ground - 9 * u, 7 * u); ring(c, sn, ground - 9 * u, 3.5 * u, 0, 4.4);
  c.beginPath(); c.moveTo(sn + 14 * u, ground - 5 * u); c.lineTo(sn + 17 * u, ground - 12 * u); c.stroke();
  c.fillStyle = pal.ink;
  for (let i = 0; i < 9; i++) c.fillText(i % 3 ? '.' : ':', ((((i / 26 - t * 0.008) % 1) + 1) % 1) * w, ground + 9 * u + Math.sin(i * 3 + t * 9));
  c.fillStyle = pal.pollen;
  for (let i = 0; i < 6; i++) dot(c, w * 0.62 + i * 5 * u + ((t * 3) % 60) * u * 0.2, ground - 3 * u - Math.max(0, Math.sin(t * 4 - i * 0.9)) * 3 * u, 3 * u + 0.5);
  if (!mood.night) {
    const bx = (((t * 0.018 + 0.35) % 1.2) - 0.1) * w, by = ground - 7 * u - Math.abs(Math.sin(t * 5)) * 7 * u;
    c.fillStyle = pal.soil; oval(c, bx + 1, by + 1, 9 * u, 6 * u, -0.2); dot(c, bx + 8 * u, by - 5 * u, 4 * u);
    c.fillStyle = pal.ochre; c.beginPath(); c.moveTo(bx + 11 * u, by - 6 * u); c.lineTo(bx + 16 * u, by - 4.5 * u); c.lineTo(bx + 11 * u, by - 3.5 * u); c.fill();
    c.strokeStyle = pal.ink; c.lineWidth = 1; A(0.7, () => ring(c, bx, by, 8 * u));
    c.beginPath(); c.moveTo(bx - 8 * u, by); c.lineTo(bx - 16 * u, by - 4 * u); c.stroke();
  }

  // A vine drooping in from the corner, and a spider that drops when touched.
  c.strokeStyle = pal.moss; c.lineWidth = 2; c.fillStyle = pal.moss;
  A(0.8, () => {
    c.beginPath(); c.moveTo(-5, h * 0.02); c.quadraticCurveTo(w * 0.16, h * 0.13 + Math.sin(t * 0.5) * 4, w * 0.34, h * 0.045); c.stroke();
    for (let i = 1; i < 9; i++) { const q = i / 9, x = 2 * q * (1 - q) * w * 0.16 + q * q * w * 0.34, y = (1 - q) * (1 - q) * h * 0.02 + 2 * q * (1 - q) * h * 0.13 + q * q * h * 0.045; oval(c, x, y + 6 * u, 6 * u + 2, 3 * u + 1, i % 2 ? 0.9 : 2.2); }
  });
  const sa = t - eggs.spider, spx = w * 0.88, spy = h * (0.1 + 0.03 * Math.sin(t * 0.7) + (sa < 4 ? Math.abs(Math.sin(sa * 2.4)) * Math.exp(-sa * 0.9) * 0.3 : 0));
  c.strokeStyle = pal.ink; c.lineWidth = 0.7; c.fillStyle = pal.ink;
  A(0.75, () => { c.beginPath(); c.moveTo(spx, 0); c.lineTo(spx, spy); for (let k = 0; k < 8; k++) { const a = (k / 8) * 6.283; c.moveTo(spx, spy); c.lineTo(spx + Math.cos(a) * 7 * u, spy + Math.sin(a) * 5 * u); } c.stroke(); dot(c, spx, spy, 3 * u + 0.5); });

  // Whoever was hiding in a poked bush pops up over the top, typed, then ducks.
  BUSHES.forEach((b, i) => {
    const hid = eggs.rustle.get(i), age = hid ? t - hid.t : 99;
    if (!hid || age > 3.2) return;
    const up = Math.sin(Math.min(1, age / 0.4) * 1.57) * (age > 2.6 ? 1 - (age - 2.6) / 0.6 : 1), R = b.r * h;
    c.font = `bold ${Math.round(13 * u + 4)}px ${MONO}`;
    c.lineWidth = 5; c.strokeStyle = mood.night ? '#0D0F10' : '#F1E8D0'; c.fillStyle = pal.ink;
    A(up, () => { const y = ground - R * 1.5 - up * 26 * u; c.strokeText(hid.face, b.x * w, y); c.fillText(hid.face, b.x * w, y); });
  });

  // The compost heap: typed, because it is turning back into soil. It steams. It stands in
  // front of the plants with a paper edge to stay readable. (Older work lives on /archive, unlinked for now.)
  // Tap it and it gets turned: the heap shudders, scraps fly, steam billows, and a worm looks out.
  const turned = t - eggs.heap, hx = HEAP * w + (turned < 1 ? Math.sin(turned * 40) * 4 * Math.exp(-turned * 4) : 0);
  c.font = `bold ${Math.round(12 * u + 4)}px ${MONO}`;
  c.lineWidth = 4; c.strokeStyle = mood.night ? '#0D0F10' : '#F1E8D0'; c.fillStyle = pal.soil;
  const typed = (s: string, x: number, y: number) => { c.strokeText(s, x, y); c.fillText(s, x, y); };
  if (turned < 3.2) { // the worm, up over the top and back down, like whoever hides in the bushes
    const up = Math.sin(Math.min(1, turned / 0.5) * 1.57) * (turned > 2.6 ? 1 - (turned - 2.6) / 0.6 : 1);
    c.fillStyle = POPPY; A(up, () => typed(Math.sin(t * 9) > 0 ? 'S' : '2', hx + 4 * u, ground - (28 + up * 16) * u)); c.fillStyle = pal.soil;
  }
  ['.:%#:.', '.:;%#@#%;:.', '.,:;#%@#%@#;:,.'].forEach((row, k) => typed(row, hx, ground - (2 - k) * 12 * u + 2));
  if (turned < 1.3) A(1 - turned / 1.3, () => { for (let k = 0; k < 9; k++) c.fillText(';%#@:.,'[k % 7], hx + (k - 4) * 22 * u * turned, ground - (34 + (150 + (k % 3) * 40) * turned - 190 * turned * turned) * u); });
  const steam = turned < 3 ? 9 : 3; // a turned heap lets off more
  for (let k = 0; k < steam; k++) { const a = (t * 0.35 + k / steam) % 1; A((1 - a) * 0.7, () => c.fillText('~', hx + ((k % 3) - 1) * 12 * u * (1 + Math.floor(k / 3) * 0.7) + Math.sin(t * 2 + k) * 3, ground - (38 + a * (26 + Math.floor(k / 3) * 18)) * u)); }

  // In the air: bees and butterflies by day, fireflies and moths by night, one dragonfly.
  const ga = c.globalAlpha; c.globalAlpha = ga * grow * grow; // they arrive once there is something to visit
  for (let i = 0; i < 6; i++) {
    const [x, y] = fly(i, 0.13, 0.22);
    if (mood.night) { c.fillStyle = pal.pollen; A(0.5 + 0.5 * Math.sin(t * 2 + i * 2.1), () => dot(c, x, y, 2.6 * u + 1)); continue; }
    const flap = Math.sin(t * 40 + i) * 0.5;
    c.fillStyle = pal.ink; A(0.3, () => { oval(c, x - 2, y - 4 + flap, 4, 2, -0.5); oval(c, x + 3, y - 4 - flap, 4, 2, 0.5); });
    c.fillStyle = pal.ochre; oval(c, x, y, 5, 3.2);
    c.fillStyle = pal.ink; c.fillRect(x - 1.6, y - 3, 1.4, 6); c.fillRect(x + 1, y - 3, 1.4, 6);
  }
  for (let i = 0; i < 3; i++) {
    const [x, y] = fly(20 + i, 0.09, 0.12), open = Math.abs(Math.sin(t * 7 + i * 2)) * 0.9 + 0.1, s = 6 * u + 3;
    c.fillStyle = mood.night ? pal.ink : [POPPY, MALLOW, pal.indigo][i];
    A(mood.night ? 0.55 : 0.9, () => { oval(c, x - s * open * 0.7, y - s * 0.3, s * open, s * 0.8, -0.4); oval(c, x + s * open * 0.7, y - s * 0.3, s * open, s * 0.8, 0.4); oval(c, x - s * open * 0.5, y + s * 0.5, s * open * 0.7, s * 0.5, 0.4); oval(c, x + s * open * 0.5, y + s * 0.5, s * open * 0.7, s * 0.5, -0.4); });
    c.fillStyle = pal.ink; oval(c, x, y, 1.2, s * 0.8);
  }
  const [dx, dy] = fly(40, 0.3, 0.05);
  c.strokeStyle = pal.indigo; c.lineWidth = 2; c.beginPath(); c.moveTo(dx - 10 * u, dy); c.lineTo(dx + 10 * u, dy); c.stroke();
  c.fillStyle = pal.ink; A(0.25, () => { oval(c, dx + 3 * u, dy - 5 * u, 9 * u, 2.5 * u, -0.5); oval(c, dx + 3 * u, dy + 5 * u, 9 * u, 2.5 * u, 0.5); });
  c.globalAlpha = ga;
};

/** The pokeable thing under (x, y) in the garden, if any. Touches nothing. */
export function peek(x: number, y: number, w: number, h: number, mood: Mood): { egg: string; i: number } | null {
  const t = frame.t, ground = h * GROUND, u = h / 760, near = (ax: number, ay: number, r: number) => Math.hypot(x - ax, y - ay) < r;
  const [sx, sy] = skyAt(w, h, mood);
  if (near(sx, sy, 44 * u)) return { egg: 'sky', i: 0 };
  if (near(w * 0.88, h * 0.1, 40)) return { egg: 'spider', i: 0 };
  if (Math.abs(x - HEAP * w) < 50 * u + 8 && y > ground - 40 * u && y < ground + 6) return { egg: 'heap', i: 0 };
  for (let i = 0; i < FLOWERS.length; i++) {
    const f = FLOWERS[i];
    if (f.clock && near(f.x * w, ground - f.h * h, 26) && t - (eggs.blown.get(i) ?? -99) > 14) return { egg: 'dandelion', i };
  }
  for (let i = 0; i < SHROOMS.length; i++) if (near(SHROOMS[i].x * w, ground - SHROOMS[i].s * u * 9, 22)) return { egg: 'mushroom', i };
  for (let i = 0; i < BUSHES.length; i++) {
    const R = BUSHES[i].r * h;
    if (Math.abs(x - BUSHES[i].x * w) < R * 1.3 && y > ground - R * 1.9 && y < ground + 8) return { egg: 'bush', i };
  }
  return null;
}

/** A tap in the garden: wake whatever is there, or plant a flower on open ground. */
export function pokeGarden(x: number, y: number, w: number, h: number, mood: Mood): string | null {
  const t = frame.t, ground = h * GROUND, u = h / 760;
  const hit = peek(x, y, w, h, mood);
  if (!hit) {
    if (y <= h * 0.5 || y >= ground - 12) return null;
    eggs.planted = [...eggs.planted.slice(-29), { x, y, t, col: Math.floor(t * 3) % 4, petals: 5 + (Math.floor(t * 11) % 4) }];
    return 'seed';
  }
  const { egg, i } = hit;
  if (egg === 'spider') eggs.spider = t;
  if (egg === 'heap') eggs.heap = t;
  if (egg === 'dandelion') eggs.blown.set(i, t);
  if (egg === 'mushroom') eggs.puffs = [...eggs.puffs.slice(-5), { x: SHROOMS[i].x * w, y: ground - SHROOMS[i].s * u * 12, t }];
  if (egg === 'bush') {
    const cast = mood.night ? NIGHT_HIDERS : HIDERS;
    eggs.rustle.set(i, { t, face: cast[Math.floor(t * 7 + i) % cast.length] });
  }
  return egg;
}
