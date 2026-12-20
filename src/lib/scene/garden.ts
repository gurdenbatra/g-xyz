// ×1 · the garden: overgrown, unmown, buzzing, and full of things that react to a tap.
import { noise2D } from '../noise';
import { alpha, at, dot, face, leaf, loop, ring, sheet, sketch, tint, wash, zig, rng, frame, MONO, POPPY, MALLOW, type Kit, type Painter, type Mood } from './pen';
import { bush, onBush, heads, cactus, clock, flower, flytrap, greenLeaf, meal, mossy, nonflower, plant, redwood, shroom, tree, PLANT_KINDS, TRAP_HEADS } from './flora';
import { bat, batAsleep, bee, beetle, blink, butterfly, caterpillar, centipede, dragonfly, flycatcher, frog, grasshopper, housefly, ladybird, moth, owl, snail, spider, sunbird } from './fauna';

// ── Easter eggs: things the garden does when poked ──────────────────────────
const eggs = {
  rustle: new Map<number, { t: number; face: string }>(), // bush index → who is hiding there
  blown: new Map<number, number>(),                        // dandelion index → when it was blown
  puffs: [] as { x: number; y: number; t: number; fall: boolean }[], // spores: a puffball's cloud, or a fall from under a cap
  planted: [] as { x: number; y: number; t: number }[],
  spider: -99, heap: -99, trap: -99, touch: -99,
  plops: [] as { x: number; y: number; t: number }[], // taps on the pond
};
const HIDERS = ['(o.o)', '=^.^=', '(\\_/)', "('v')", '>.<', '~(00)~', '@..'];
const NIGHT_HIDERS = ['(O,O)', '(-.-)zZ', '^..^'];

// ── ×1 · the garden: overgrown, unmown, buzzing ─────────────────────────────
// Seeded by the day, so the garden rearranges itself overnight.
const DAY = Math.floor(Date.now() / 864e5);
const r0 = rng(7 + DAY);
const TREES = [{ x: 0.17 + r0() * 0.1, H: 0.2 + r0() * 0.06, nest: true }, { x: 0.7 + r0() * 0.14, H: 0.15 + r0() * 0.06, nest: false }];
const PLANTS = Array.from({ length: 7 }, (_, i) => ({ kind: i % PLANT_KINDS, x: (i + r0() * 0.9) / 7, H: 0.09 + r0() * 0.12, lean: (r0() - 0.5) * 0.2, flip: r0() > 0.5 ? 1 : -1, front: r0() > 0.5 }));
const BLADES = Array.from({ length: 34 }, () => ({ x: r0(), h: 0.03 + r0() * 0.1, lean: r0() - 0.5 }));
const DRIFT = Array.from({ length: 14 }, () => ({ x: r0(), y: r0(), s: 0.4 + r0(), ph: r0() * 9 }));
const TRAP = 0.4 + r0() * 0.12; // the Venus flytrap, between the heap and the cactus
const clearOfTrap = (x: number) => (Math.abs(x - TRAP) < 0.09 ? x + (x < TRAP ? -0.1 : 0.1) : x); // nothing bushy grows over it
const BUSHES = Array.from({ length: 4 }, () => ({
  x: clearOfTrap(r0()), r: 0.045 + r0() * 0.05, fruit: Math.floor(r0() * 3),
  berries: Array.from({ length: 8 }, () => [(r0() - 0.5) * 1.3, -0.1 - r0()]),
}));
// `col` is the kind of flower: 0 tulip, 1 peony, 2 daisy open by day; 3 evening primrose, open at night.
const FLOWERS = Array.from({ length: 12 }, () => ({ x: r0(), h: 0.04 + r0() * 0.19, petals: 6 + Math.floor(r0() * 4), col: Math.floor(r0() * 4), r: 0.6 + r0() * 0.8, clock: r0() > 0.72, ph: r0() * 9 }));
// Mushrooms of many kinds; `kind` picks the species (see `shroom` in the painter).
const SHROOMS = Array.from({ length: 7 }, (_, i) => ({ x: r0(), s: 0.6 + r0() * 0.9, kind: (i * 3) % 8 }));
/** A mushroom's size in pixels, shared by the painter and the tap test. */
const shroomSize = (m: (typeof SHROOMS)[number], u: number) => m.s * u * 14 + 4;
const TUFTS = Array.from({ length: 8 }, () => ({ x: r0(), g: ['\\|/', '\\\\|', '|//', '\\|', '"'][Math.floor(r0() * 5)] }));
// Two coast redwoods stand at the edges, far back, so they never crowd the words.
const REDWOODS = [{ x: 0.045, top: 0.05, ph: 1.3 }, { x: 0.955, top: 0.11, ph: 4.2 }];
// Cushions of moss on open ground (the redwoods get their own at the foot).
const MOSS = Array.from({ length: 3 }, () => ({ x: r0(), r: 0.7 + r0() * 0.7 }));
const CACTUS = 0.6 + r0() * 0.22;
const ZIGS = Array.from({ length: 6 }, (_, i) => ({ x: (i + r0() * 0.6) / 6, len: 0.04 + r0() * 0.05 }));
const trapSize = (u: number) => 78 * u + 16;
// The fireflies' clocks (see `blink`): out of step at dusk, in step before long. A tap in the dark scatters them again.
const glow = { clocks: Array.from({ length: 8 }, () => r0()), t: 0 };
/** A bush's radius in pixels: smaller on a narrow screen, where there is less ground to share. Shared with the tap test. */
const bushR = (b: (typeof BUSHES)[number], w: number, h: number) => b.r * Math.min(h, w * 1.3);

const GROUND = 0.92;
const HEAP = 0.28; // where the compost heap sits along the ground
/** Today's lantana, the sunbird's flowers: the bush with most open ground round it (clear of the pond, heap,
 *  flytrap and cactus), preferring the ones a phone keeps. */
const LANTANA = BUSHES.map((b, i) => Math.min(...[0.15, HEAP, TRAP, CACTUS].map((x) => Math.abs(b.x - x))) - (i % 2) * 0.05)
  .reduce((best, room, i, all) => (room > all[best] ? i : best), 0);
/** The pond, front left, sunk into the ground in front of everything (a wide screen only; a phone has no room). */
const pondAt = (w: number, h: number) => { const u = h / 760; return { x: 0.15 * w, y: h * GROUND + 15 * u, rx: Math.min(0.075 * w, 115 * u), ry: 14 * u + 3 }; };
/** How far the moon is through its 29.53-day cycle at `ms`: 0 new, 0.5 full. From the new moon of 6 Jan 2000, 18:14 UTC. */
export const moonAge = (ms: number) => ((((ms / 864e5 - 10962.76) / 29.530589) % 1) + 1) % 1;
/** The lit part of the moon as seen from the north: the limb on the lit side, then the terminator back. */
const moonPath = (c: CanvasRenderingContext2D, x: number, y: number, r: number, age: number) => {
  const side = age < 0.5 ? 1 : -1, term = side * r * Math.cos(age * 2 * Math.PI);
  c.beginPath(); c.arc(x, y, r, -Math.PI / 2, Math.PI / 2, side < 0);
  if (term >= 0) c.ellipse(x, y, term, r, 0, Math.PI / 2, -Math.PI / 2, true); else c.ellipse(x, y, -term, r, 0, Math.PI / 2, 1.5 * Math.PI);
};
const WATER = ['#9DBCC6', '#35505C']; // grey-blue by day, deep slate at night
/** On a phone held upright there is little ground to share: every other thing stays in the seed packet,
 *  and nothing grows over the flytrap or the heap. Shared by the painter and the tap test. */
const packed = (x: number, i: number, w: number, h: number) =>
  w < h * 0.8 && (i % 2 === 1 || Math.abs(x - TRAP) * w < trapSize(h / 760) * 0.75 || Math.abs(x - HEAP) * w < (50 * h) / 760 + 8);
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
  const ground = h * GROUND, night = mood.night;
  // On a phone that cannot keep up (mood.lite) the garden thins out: fewer plants,
  // leaves without veins, half the grass and pollen. The eggs all stay.
  const lite = !!mood.lite;
  const u = h / 760; // one "garden pixel"
  const A = (a: number, fn: () => void) => alpha(c, a, fn);
  const k: Kit = { c, pal, t, night, lite, season: mood.season };
  const cold = mood.season === 'winter'; // insects, frogs and bats sleep through it, swallows have gone south, nothing flowers
  const narrow = w < h * 0.8; // a phone held upright: every other plant and flower stays in the seed packet
  // The pencil: one grey, one weight, for everything alive.
  const lead = /^#[0-9a-f]{6}$/i.test(pal.ink) ? pal.ink + 'CC' : pal.ink;
  const pencil = () => { c.strokeStyle = lead; c.lineWidth = 0.95 + 0.25 * u; c.setLineDash([]); };
  // Flying things wander on noise and lean toward a finger or cursor: most when it is near, hardly at all across the garden.
  const fly = (i: number, speed: number, pull: number, at = t): [number, number] => {
    let x = (0.5 + noise2D(i * 9.1, at * speed) * 0.62) * w, y = (0.66 + noise2D(at * speed * 1.3, i * 5.3) * 0.24) * h; // below the words, among the plants
    const near = (lure.k * pull) / (1 + (Math.hypot(lure.x - x, lure.y - y) / (0.3 * h)) ** 2);
    x += (lure.x - x) * near; y += (lure.y - y) * near;
    return [x, y];
  };
  /** Where something has just been, dashed: the loops a bee or a fly leaves on the sketchbook page. */
  const trail = (pos: (at: number) => [number, number], secs: number) => {
    c.setLineDash([3 * u + 1, 4 * u + 2]);
    A(0.6, () => { c.beginPath(); for (let j = 1; j <= 12; j++) { const [x, y] = pos(t - (j / 12) * secs); c.lineTo(x, y); } c.stroke(); });
    c.setLineDash([]);
  };
  c.lineCap = c.lineJoin = 'round';
  c.font = `${Math.round(11 * u + 3)}px ${MONO}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic';

  const [sx, sy] = skyAt(w, h, mood);
  const grow = mood.grow ?? 1; // 0…1 while the garden comes up on arrival
  // On arrival everything that grows rises out of the ground together.
  const rise = (fn: () => void) => { c.save(); c.translate(0, ground); c.scale(1, Math.max(0.001, grow)); c.translate(0, -ground); fn(); c.restore(); };
  const wind = (x: number) => noise2D(x * 3 + t * 0.25, 1.7);

  // Stars, typed, only once it is dark.
  c.fillStyle = pal.ink;
  if (night) for (let i = 0; i < (lite ? 7 : 14); i++) A(0.2 + 0.3 * (0.5 + 0.5 * Math.sin(t * (0.7 + i * 0.13) + i * 5)), () => c.fillText('.+*'[i % 3], ((i * 0.618 + 0.05) % 1) * w, h * (0.04 + ((i * 0.37) % 1) * 0.32)));

  // Sun by day, scribbled round and round; by night the moon in tonight's phase, with a face. Colour printed off-register.
  c.fillStyle = night ? pal.pollen : pal.ochre;
  A(grow * (night ? 0.12 : 0.4), () => dot(c, sx + 3 * u, sy + 2 * u, 24 * u));
  const age = moonAge(Date.now()), side = age < 0.5 ? 1 : -1, term = side * 24 * u * Math.cos(age * 2 * Math.PI), wide = Math.abs(side * 24 * u - term) / 2;
  if (night) A(grow * 0.55, () => { moonPath(c, sx + 2 * u, sy + u, 24 * u, age); c.fill(); });
  pencil();
  A(grow, () => {
    if (night) { A(0.3, () => ring(c, sx, sy, 24 * u)); moonPath(c, sx, sy, 24 * u, age); c.stroke(); if (wide > 5 * u) face(c, sx + (term + side * 24 * u) / 2, sy - u, Math.min(6.5 * u, wide * 0.6)); return; } // the dark part faintly, by earthshine
    for (let i = 0; i < 3; i++) ring(c, sx + (i - 1) * 1.5 * u, sy + (i % 2) * 1.5 * u, (22.5 + i * 1.6) * u, i * 2.1, i * 2.1 + 6.5);
    c.beginPath();
    for (let i = 0; i < 11; i++) { const a = (i / 11) * 6.283 + frame.boil * 0.05, r1 = 31 * u, r2 = (38 + (i % 2) * 6 + (mood.hover === 'sky' ? 7 : 0)) * u; c.moveTo(sx + Math.cos(a) * r1, sy + Math.sin(a) * r1); c.lineTo(sx + Math.cos(a) * r2, sy + Math.sin(a) * r2); }
    c.stroke();
  });

  // On the air, typed: petals in spring, pollen in summer, leaves in autumn, snow in winter.
  const air = ({ spring: ["'", MALLOW], summer: ['.', pal.ochre], autumn: [',', pal.soil], winter: ['*', pal.ink] } as Record<string, string[]>)[mood.season] ?? ['.', pal.ochre];
  c.fillStyle = air[1];
  A(0.7, () => { for (let i = 0; i < DRIFT.length; i += lite ? 2 : 1) { const d = DRIFT[i]; c.fillText(air[0], (d.x + noise2D(d.ph, t * 0.1) * 0.06) * w, ((d.y + t * 0.012 * d.s) % 1) * ground); } });

  // Far off, typed: swallows by day. After dark the bats take the sky, flitting the way bats do. Neither in winter.
  c.fillStyle = pal.ink;
  if (!night && !cold) A(0.6, () => { for (let i = 0; i < 4; i++) c.fillText(Math.sin(t * 6 + i) > 0 ? 'v' : '~', (((t * 0.025 + i * 0.29) % 1.3) - 0.15) * w, h * (0.07 + (i % 3) * 0.04) + Math.sin(t + i) * 6); });
  else if (night && !cold) A(0.6, () => { for (let i = 0; i < 4; i++) c.fillText(Math.sin(t * 15 + i * 2) > 0 ? '^v^' : '-v-', (0.5 + noise2D(i * 4.3, t * 0.2) * 0.75) * w, h * (0.1 + i * 0.045) + noise2D(t * 0.7, i * 2.9) * h * 0.05); });

  // The redwoods stand at the edges, far back. A paradise flycatcher sits in one by day, its two tail ribbons
  // streaming; an owl takes the other at night.
  const slim = Math.min(1, (w / h) * 1.4); // on a tall, narrow phone the crowns stay clear of the words
  rise(() => {
    REDWOODS.forEach((rw, i) => {
      const bx = rw.x * w, top = rw.top * h, tw = Math.max(11, 32 * u * slim);
      pencil(); redwood(k, bx, ground, top, tw, noise2D(rw.ph, t * 0.15) * 6 * u, u * slim);
      c.fillStyle = pal.moss; // moss climbs the shady side of the trunk, typed
      A(0.8, () => { for (let j = 0; j < 6; j++) c.fillText(",.:;'"[j % 5], bx - tw * 0.3, ground - 6 * u - j * (ground - top) * 0.025); });
      mossy(k, bx, ground, 16 * u + 4);
      const py = ground - (ground - top) * 0.34, px = bx + (i ? -1 : 1) * (tw * 0.5 + 9 * u);
      sketch(c, [bx, py + 3 * u, px, py + 2 * u, px + (i ? -1 : 1) * 12 * u, py + 3 * u]); // a bare bough to perch on
      if (night && i) owl(k, px, py - 9 * u, 10 * u + 2);
      if (!night && !i) flycatcher(k, px, py - 7 * u - 1 - Math.max(0, Math.sin(t * 2.3)) * u, 8.5 * u + 2, Math.sin(t * 0.09) > -0.6 ? 1 : -1, wind(rw.x) * 0.6); // turns round now and then, not every few seconds
      if (!night && i) ladybird(k, bx + Math.sin(t * 0.3) * tw * 0.2, ground - (ground - top) * (0.12 + 0.1 * (0.5 + 0.5 * Math.sin(t * 0.11))), 3.4 * u + 1.2, Math.cos(t * 0.11) > 0 ? 0 : Math.PI);
    });

    // Cloud-topped trees, a nest scribbled in one of them.
    pencil();
    A(0.85, () => TREES.forEach((tr, i) => (narrow && i) || tree(k, tr.x * w, ground, tr.H * Math.min(h, w * 1.3), wind(tr.x) * 0.05, tr.nest)));
    const nest = TREES[0];
    if (night) { c.fillStyle = pal.ink; const z = (t * 0.3) % 1; A((1 - z) * 0.7, () => c.fillText(z < 0.5 ? 'z' : 'Z', nest.x * w + z * 10 - 0.1 * nest.H * Math.min(h, w * 1.3), ground - nest.H * Math.min(h, w * 1.3) * 1.06 - z * 16 * u)); } // the birds are asleep in it

    const grown = (p: (typeof PLANTS)[number]) => plant(k, p.kind, p.x * w, ground, p.H * h, p.lean + wind(p.x) * 0.09, p.flip);
    if (!lite) A(0.5, () => PLANTS.forEach((p, i) => p.front || packed(p.x, i, w, h) || grown(p)));

    // Bushes: scalloped, with berries, one of them a lantana in flower. Some hide someone.
    BUSHES.forEach((b, i) => {
      if (packed(b.x, i, w, h)) return;
      const hid = eggs.rustle.get(i), age = hid ? t - hid.t : 99;
      const shake = age < 1.2 ? Math.sin(age * 42) * 5 * Math.exp(-age * 3.5) : 0;
      bush(k, b.x * w + shake, ground, bushR(b, w, h), noise2D(b.x * 5 + t * 0.2, 9) * 0.05, b.fruit, b.berries, i === LANTANA);
    });

    cactus(k, CACTUS * w, ground, 70 * u + 12, mood.season === 'spring' || mood.season === 'summer');
    A(0.9, () => PLANTS.forEach((p, i) => p.front && !packed(p.x, i, w, h) && grown(p)));

    // Flowers and weeds. Tulips and daisies open to the sun and shut at night; peonies stay open;
    // the evening primrose opens at dusk. In winter nothing is out. Dandelion clocks can be blown.
    FLOWERS.forEach((f, i) => {
      if (!f.clock && packed(f.x, i, w, h)) return;
      const x0 = f.x * w, x = x0 + noise2D(f.x * 7 + t * 0.4, 2) * 10 * u, y = ground - f.h * h, R = 5.5 * f.r * u + 2;
      sketch(c, [x0, ground, x0, (ground + y) / 2, x, y]);
      if (!lite && f.h > 0.09) greenLeaf(k, x0, ground - f.h * h * 0.3, x0 + (i % 2 ? 1 : -1) * 9 * u, ground - f.h * h * 0.3 - 7 * u, 0.3, -1);
      if (!f.clock) return flower(k, f.col, x, y, R, f.petals, f.ph, !cold && (f.col === 3 ? night : f.col === 1 || !night));
      const gone = t - (eggs.blown.get(i) ?? -99);
      c.fillStyle = pal.ink;
      if (gone < 14) { // seeds on the wind, typed; the clock regrows after a while
        if (gone < 4) A(1 - gone / 4, () => { for (let j = 0; j < 12; j++) c.fillText("'", x + gone * (40 + j * 9) * u + Math.sin(j + gone * 3) * 8, y - gone * (10 + (j % 5) * 9) * u + j); });
        dot(c, x, y, 1.6);
        return;
      }
      A(0.75, () => clock(c, x, y, R, f.ph));
    });
    // Flowers the visitor planted grow where they tapped.
    for (const s of eggs.planted) {
      const g = Math.min(1, (t - s.t) / 1.1), e = 1 - (1 - g) * (1 - g), y = ground - (ground - s.y) * e;
      sketch(c, [s.x, ground, s.x - 6, (ground + y) / 2, s.x, y]);
      if (g > 0.6) nonflower(k, s.x, y, (7 * u + 2) * Math.min(1, (g - 0.6) / 0.4), s.x * 7 + s.t * 13);
    }

    // The Venus flytrap waits with its mouths open, day and night. By day a fly loops round it; once in a visit
    // it lands in the big mouth and is caught (see `meal`). The mouth stays shut: digesting takes about ten days.
    // A trap shuts only when its trigger hairs are touched twice within 20 seconds, so it takes two taps.
    {
      const x = TRAP * w, H = trapSize(u), snapped = t - eggs.trap, shut = eggs.trap > -99, fate = night ? { pull: 0, shut: 0, fly: 0 } : shut ? { pull: 0, shut: 0, fly: 1 } : meal(t);
      const mouth = (i: number): [number, number] => [x + (TRAP_HEADS[i].x + TRAP_HEADS[i].flip * 0.2) * H, ground + TRAP_HEADS[i].y * H];
      const buzz = (at: number): [number, number] => {
        const p = (shut ? 0 : meal(at).pull) ** 2, bx = x + (Math.cos(at * 1.3) * 62 + Math.cos(at * 4.3) * 13) * u, by = ground - H * 1.05 + (Math.sin(at * 1.7) * 30 + Math.sin(at * 4.3) * 13) * u;
        return [bx + (mouth(0)[0] - bx) * p, by + (mouth(0)[1] - by) * p];
      };
      const [fx, fy] = buzz(t);
      const gape = TRAP_HEADS.map((_, i) => {
        if (shut) return 0; // a trap shut on nothing still takes half a day to open
        if (!i && fate.shut) return 1 - fate.shut;
        return 0.9 + 0.1 * Math.sin(t * 0.8 + i * 2); // open, waiting
      });
      flytrap(k, x, ground, H, gape);
      c.fillStyle = pal.ink;
      if (snapped < 1.2) A(1 - snapped / 1.2, () => c.fillText('snap!', x, ground - H * 1.35 - snapped * 14 * u));
      if (fate.shut === 1 && fate.fly === 0 && meal(t - 1.4).shut < 1) A(0.8, () => c.fillText('gulp', mouth(0)[0], mouth(0)[1] - 22 * u));
      if (fate.fly && (fate.shut === 0 || fate.shut === 1)) A(fate.fly, () => { trail(buzz, 1.5); housefly(k, fx, fy, 4.5 * u + 2, Math.sin(t * 50), Math.atan2(fy - buzz(t - 0.05)[1], fx - buzz(t - 0.05)[0])); });
    }

    // Grass, uncut: swept blades in green pencil, scribbled clumps, typed tufts between them.
    c.strokeStyle = pal.moss; c.lineWidth = 1.2 * u + 0.4;
    c.beginPath();
    for (let i = 0; i < BLADES.length; i += lite || narrow ? 2 : 1) { const b = BLADES[i], x = b.x * w, top = ground - b.h * h, s = (b.lean * 30 + noise2D(b.x * 8 + t * 0.5, 4) * 16) * u; c.moveTo(x, ground + 6); c.quadraticCurveTo(x + s * 0.3, (ground + top) / 2, x + s, top); }
    c.stroke();
    pencil();
    A(0.7, () => { for (const z of ZIGS) zig(c, z.x * w, (z.x + z.len) * w, ground + 1, 11 * u, 6 * u + 2); });
    c.fillStyle = pal.moss;
    for (const tf of TUFTS) c.fillText(tf.g, tf.x * w, ground + 1);
  });

  // The ground itself is type: a horizon line, then soil set in characters.
  const floor = Math.max(h, mood.floor ?? h); // the canvas runs on below the layout when a phone's address bar tucks away: more soil
  c.drawImage(sheet(`soil${night}`, w, Math.ceil(floor - ground) + 2, (sc) => {
    const rs = rng(99), rows = Math.ceil((floor - ground) / 11) + 1, cols = Math.ceil(w / 6.2);
    for (let r = 0; r < rows; r++) {
      let line = '';
      for (let j = 0; j < cols; j++) { const v = rs(); line += r === 0 ? '~^"\'~-_'[Math.floor(v * 7)] : v < 0.5 - r * 0.07 ? ' ' : '.,:;\'"oO#'[Math.min(8, Math.floor(rs() * (3 + r * 1.6)))]; }
      sc.fillStyle = r === 0 ? pal.moss : pal.soil; sc.globalAlpha = r === 0 ? 0.9 : 0.75;
      sc.fillText(line, 0, r * 11);
    }
  }), 0, ground - 2, w, Math.ceil(floor - ground) + 2);

  pencil();
  for (const m of MOSS) {
    const r = (15 * u + 4) * m.r; mossy(k, m.x * w, ground, r);
    c.fillStyle = pal.pollen; A(0.8, () => { for (let j = 0; j < 5; j++) c.fillText(".,'`:"[j], m.x * w + (j - 2) * r * 0.5, ground - r * (0.35 + (j % 2) * 0.35)); });
  }

  // Mushrooms of many kinds. Tap a puffball and it puffs; tap any other and spores fall from under its cap.
  SHROOMS.forEach((m, i) => packed(m.x, i, w, h) || shroom(k, m.kind, m.x * w, ground, shroomSize(m, u)));
  c.fillStyle = pal.soil;
  for (const p of eggs.puffs) { const a = t - p.t; if (a < 1.6) A(1 - a / 1.6, () => { for (let j = 0; j < 12; j++) c.fillText('.', p.fall ? p.x + (j - 5.5) * 1.8 * u : p.x + Math.cos(j * 1.9) * a * 26 * u, p.fall ? p.y + a * (8 + (j % 4) * 4) * u : p.y - a * (18 + j * 4) * u); }); }

  // Ground crew. By day: a line of typed ants, a caterpillar, a grasshopper, and a sunbird working the flowers.
  // After dark they are gone and the night shift is out: a snail, a centipede, a stag beetle.
  // The frog keeps to a leaf (a lily pad, where there is a pond), asleep by day; at night it calls.
  pencil();
  const call = night && !cold ? Math.max(0, Math.sin(t * 5)) * (Math.sin(t * 0.7) > -0.2 ? 1 : 0) : 0;
  const croak = (fx: number, fy: number, awake: boolean) => {
    frog(k, fx, fy, 7 * u + 2, call, awake);
    if (call > 0.5) { c.fillStyle = pal.ink; A(0.7, () => c.fillText('crk', fx + 20 * u, fy - 18 * u - call * 3)); }
  };
  if (narrow && !cold) { const fx = 0.13 * w, fy = ground - 5 * u; greenLeaf(k, fx - 26 * u, fy + 3 * u, fx + 24 * u, fy - 2 * u, 0.3, 3, 0.4); croak(fx, fy - 4 * u, night); }
  if (night && !cold) {
    snail(k, (0.12 + ((t * 0.002) % 0.7)) * w, ground - 9 * u, 7 * u + 1);
    centipede(k, (1.05 - ((t * 0.012) % 1.3)) * w, ground + 8 * u, 2.2 * u + 0.8);
    if (mood.season === 'summer') beetle(k, (0.5 + Math.sin(t * 0.05) * 0.14) * w, ground + 13 * u, 5 * u + 1.5, Math.cos(t * 0.05) > 0 ? 1.57 : -1.57);
  } else if (!night) {
    c.fillStyle = pal.ink;
    if (!cold) for (let i = 0; i < 9; i++) c.fillText(i % 3 ? '.' : ':', ((((i / 26 - t * 0.008) % 1) + 1) % 1) * w, ground + 9 * u + Math.sin(i * 3 + t * 9));
    if (!cold) caterpillar(k, w * 0.62 + ((t * 3) % 60) * u * 0.2, ground - 3 * u, 3 * u + 0.5);
    const lb = BUSHES[LANTANA];
    const nectar = cold || packed(lb.x, LANTANA, w, h) ? [] : heads(lb.berries); // the lantana's flower heads
    if (nectar.length) { // the sunbird perches beside a head to drink (it seldom hovers), then flies to the next
      const n = Math.floor(t / 7), q = Math.min(1, Math.max(0, ((t / 7) % 1) - 0.72) / 0.28), e = q * q * (3 - 2 * q), s = 9 * u + 3;
      const R = bushR(lb, w, h), sway = noise2D(lb.x * 5 + t * 0.2, 9) * 0.05;
      const perch = ([dx, dy]: number[]) => { // on a twig, on the head's outer side, bill tilted up into its edge
        const [lx, ly] = onBush(dx, dy, sway), dir = dx < 0 ? 1 : -1;
        return [lb.x * w + lx * R - dir * (0.17 * R + 1.09 * s), ground + ly * R + 1.31 * s, dir];
      };
      const a = perch(nectar[n % nectar.length]), b = perch(nectar[(n + 1) % nectar.length]);
      const face = q > 0 ? Math.sign(b[0] - a[0]) || a[2] : a[2]; // in flight it faces where it is going: it cannot fly backwards
      sunbird(k, a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e - Math.sin(q * Math.PI) * 30 * u, s, Math.sin(t * 38), face, -0.7 * face * (1 - Math.sin(q * Math.PI)), q === 0);
    }
    const hop = (t * 0.22) % 1, leap = hop < 0.14 ? Math.sin((hop / 0.14) * Math.PI) : 0, hx = (0.48 + Math.floor(t * 0.22) * 0.13) % 0.8 + 0.06 + (hop < 0.14 ? (hop / 0.14) * 0.13 : 0.13); // it sits, then springs
    if (!cold) grasshopper(k, hx * w, ground - 5 * u - leap * 34 * u, 8 * u + 2, 1, -leap * 0.5);
  }

  // The pond: pencilled water over the typed soil, wind on it, a ring now and then where something touches it
  // (and wherever it is tapped), cattails in the shallows, lily pads, a water lily, and the frog.
  if (!narrow) {
    const P = pondAt(w, h), bob = Math.sin(t * 1.2) * 0.8 * u;
    pencil();
    wash(c, P.x, P.y, P.rx, P.ry, pal.paper, 0.95, 0, 0); // the soil's type stops at the water's edge
    wash(c, P.x, P.y, P.rx, P.ry, WATER[night ? 1 : 0], 0.5, 0, 0);
    loop(c, P.x, P.y, P.rx, P.ry);
    c.save(); c.beginPath(); c.ellipse(P.x, P.y, P.rx, P.ry, 0, 0, 6.3); c.clip();
    const n = Math.floor(t / 3.7), drops = [...eggs.plops, { x: P.x + noise2D(n * 1.7, 3) * 0.7 * P.rx, y: P.y + noise2D(n * 2.3, 7) * 0.5 * P.ry, t: n * 3.7 }];
    for (const d of drops) {
      const a = t - d.t;
      if (a >= 0 && a < 3) A((1 - a / 3) * 0.6, () => { c.beginPath(); for (const j of [0, 1]) { const r = (a * 16 - j * 7) * u; if (r > 0) { c.moveTo(d.x + r, d.y); c.ellipse(d.x, d.y, r, r * 0.36, 0, 0, 6.3); } } c.stroke(); });
    }
    A(0.5, () => { c.beginPath(); for (let j = 0; j < 4; j++) { const x = P.x + ((j * 0.31 + t * 0.015) % 1 - 0.5) * P.rx * 1.6, y = P.y + (j % 2 ? 0.3 : -0.25) * P.ry; c.moveTo(x - 7 * u, y); c.quadraticCurveTo(x, y - 2 * u, x + 7 * u, y); } c.stroke(); });
    if (night) { c.fillStyle = pal.pollen; for (let j = 0; j < 3; j++) A(0.3 + 0.3 * Math.sin(t * 1.3 + j * 2), () => c.fillText('.', P.x + (j - 1) * P.rx * 0.45, P.y + (j % 2 ? 0.2 : -0.3) * P.ry)); } // stars, in the water
    c.restore();
    for (let j = 0; j < 4; j++) { // cattails, rooted in the shallows at the far end
      const bx = P.x + P.rx * (0.6 + j * 0.09), by = P.y - P.ry * (0.15 + (j % 2) * 0.25), H = (58 + ((j * 23) % 30)) * u, lean = wind(0.15 + j * 0.03) * 10 * u;
      sketch(c, [bx, by, bx + lean * 0.4, by - H * 0.5, bx + lean, by - H]);
      if (j % 2) sketch(c, [bx, by, bx - 6 * u + lean * 0.3, by - H * 0.45, bx - 11 * u + lean * 0.5, by - H * 0.7]); // a blade
      else { const hx = bx + lean * 0.9, hy = by - H * 0.78, tilt = lean / H; wash(c, hx, hy, 2.6 * u + 0.6, 8 * u, pal.soil, 0.85, tilt, 0); loop(c, hx, hy, 2.6 * u + 0.6, 8 * u, tilt); }
    }
    const pad = (x: number, y: number, r: number, turn: number) => at(c, x, y, r, () => { // round, with the notch a lily pad has
      const p = [0, 0];
      for (let j = 0; j <= 10; j++) { const a = turn + 0.3 + (j / 10) * 5.68; p.push(Math.cos(a), Math.sin(a) * 0.36); }
      tint(c, p, pal.paper, 0.92, 0); tint(c, p, pal.moss, 0.45); sketch(c, p, true);
    });
    if (!cold) { // in winter the lily dies back and the frog sleeps in the mud
    pad(P.x + P.rx * 0.25, P.y + P.ry * 0.35 + bob, 9 * u + 2, 2.5);
    pad(P.x - P.rx * 0.3, P.y - P.ry * 0.05 - bob, 15 * u + 3, 1.2);
    at(c, P.x + P.rx * 0.27, P.y + P.ry * 0.25 + bob, 7 * u + 2, () => { // a water lily: open by day, shut at night
      const o = night ? 0.25 : 1;
      for (const j of [-2, 2, -1, 1, 0]) { const tx = j * 0.42 * o, ty = -1 + Math.abs(j) * 0.25 * o; wash(c, tx / 2, ty / 2, 0.2, 0.5, MALLOW, 0.55, Math.atan2(tx, -ty), 0); leaf(c, 0, 0, tx, ty, 0.3, -1); }
      if (!night) wash(c, 0, -0.35, 0.16, 0.1, pal.ochre, 0.9, 0, 0);
    });
    croak(P.x - P.rx * 0.3, P.y - P.ry * 0.05 - bob - 6 * u, night || eggs.plops.some((d) => t - d.t < 3)); // a splash wakes it
    }
  }

  // A vine drooping in from the corner, and a spider that drops when touched.
  const vine = (q: number): [number, number] => [2 * q * (1 - q) * w * 0.16 + q * q * w * 0.34, (1 - q) * (1 - q) * h * 0.02 + 2 * q * (1 - q) * (h * 0.13 + Math.sin(t * 0.5) * 4) + q * q * h * 0.045];
  pencil();
  if (!narrow) { // on a phone it would hang across the title, so it stays off
    sketch(c, [-5, h * 0.02, ...vine(0.25), ...vine(0.5), ...vine(0.75), ...vine(1)]);
    for (let i = 1; i < 9; i += 2) { const [x, y] = vine(i / 9); greenLeaf(k, x, y, x + (i % 4 === 1 ? 5 : -4) * u, y + (11 + (i % 3) * 3) * u, 0.3, lite ? -1 : 1, 0.5); }
  }
  // By day a bat sleeps under the vine, wrapped in its wings, snoring in type. At night the roost is empty.
  if (!night) {
    // (On a phone there is no vine, so it roosts under the far redwood's bare bough instead.)
    const far = REDWOODS[1], [bx, by] = narrow ? [far.x * w - 22 * u, ground - (ground - far.top * h) * 0.34 + 3 * u] : vine(0.63);
    batAsleep(k, bx, by, 17 * u + 4);
    const z = (t * 0.4) % 1;
    c.fillStyle = pal.ink; A((1 - z) * 0.7, () => c.fillText(z < 0.5 ? 'z' : 'Z', bx + (9 + z * 10) * u, by + (14 - z * 18) * u));
  }
  const sa = t - eggs.spider, spx = w * 0.88, spy = h * (0.1 + 0.03 * Math.sin(t * 0.7) + (sa < 4 ? Math.abs(Math.sin(sa * 2.4)) * Math.exp(-sa * 0.9) * 0.3 : 0));
  A(0.7, () => { c.beginPath(); c.moveTo(spx, 0); c.lineTo(spx, spy); c.stroke(); });
  spider(k, spx, spy, 4.5 * u + 1);

  // Whoever was hiding in a poked bush pops up over the top, typed, then ducks.
  BUSHES.forEach((b, i) => {
    const hid = eggs.rustle.get(i), age = hid ? t - hid.t : 99;
    if (!hid || age > 3.2) return;
    const up = Math.sin(Math.min(1, age / 0.4) * 1.57) * (age > 2.6 ? 1 - (age - 2.6) / 0.6 : 1), R = bushR(b, w, h);
    c.font = `bold ${Math.round(13 * u + 4)}px ${MONO}`;
    c.lineWidth = 5; c.strokeStyle = pal.paper; c.fillStyle = pal.ink;
    A(up, () => { const y = ground - R * 1.5 - up * 26 * u; c.strokeText(hid.face, b.x * w, y); c.fillText(hid.face, b.x * w, y); });
  });

  // The compost heap: typed, because it is turning back into soil. It steams. It stands in
  // front of the plants with a paper edge to stay readable. (Older work lives on /archive, unlinked for now.)
  // Tap it and it gets turned: the heap shudders, scraps fly, steam billows, and a worm looks out.
  const turned = t - eggs.heap, hx = HEAP * w + (turned < 1 ? Math.sin(turned * 40) * 4 * Math.exp(-turned * 4) : 0);
  c.font = `bold ${Math.round(12 * u + 4)}px ${MONO}`;
  c.lineWidth = 4; c.strokeStyle = pal.paper; c.fillStyle = pal.soil;
  const typed = (s: string, x: number, y: number) => { c.strokeText(s, x, y); c.fillText(s, x, y); };
  if (turned < 3.2) { // the worm, up over the top and back down, like whoever hides in the bushes
    const up = Math.sin(Math.min(1, turned / 0.5) * 1.57) * (turned > 2.6 ? 1 - (turned - 2.6) / 0.6 : 1);
    c.fillStyle = POPPY; A(up, () => typed(Math.sin(t * 9) > 0 ? 'S' : '2', hx + 4 * u, ground - (28 + up * 16) * u)); c.fillStyle = pal.soil;
  }
  ['.:%#:.', '.:;%#@#%;:.', '.,:;#%@#%@#;:,.'].forEach((row, j) => typed(row, hx, ground - (2 - j) * 12 * u + 2));
  if (turned < 1.3) A(1 - turned / 1.3, () => { for (let j = 0; j < 9; j++) c.fillText(';%#@:.,'[j % 7], hx + (j - 4) * 22 * u * turned, ground - (34 + (150 + (j % 3) * 40) * turned - 190 * turned * turned) * u); });
  const steam = turned < 3 ? 9 : 3; // a turned heap lets off more
  for (let j = 0; j < steam; j++) { const a = (t * 0.35 + j / steam) % 1; A((1 - a) * 0.7, () => c.fillText('~', hx + ((j % 3) - 1) * 12 * u * (1 + Math.floor(j / 3) * 0.7) + Math.sin(t * 2 + j) * 3, ground - (38 + a * (26 + Math.floor(j / 3) * 18)) * u)); }

  // In the air. By day: a few bees (one leaves dashed loops), butterflies, a dragonfly.
  // By night: fireflies in summer, falling into step; moths (one at the evening primrose), and a bat out hunting them.
  // In winter only a winter moth flies, at night.
  const ga = c.globalAlpha; c.globalAlpha = ga * grow * grow; // they arrive once there is something to visit
  pencil();
  if (night && mood.season === 'summer') {
    glow.clocks = blink(glow.clocks, Math.min(0.1, Math.max(0, t - glow.t))); glow.t = t;
    glow.clocks.forEach((ph, i) => {
      if ((lite || narrow) && i % 2) return;
      const [x, y] = fly(i, 0.13, 0.22), on = Math.exp(-ph * 5);
      wash(c, x, y, 7 * u, 7 * u, pal.pollen, on * 0.3, 0, 0); wash(c, x, y, 2.4 * u + 1, 2.4 * u + 1, pal.pollen, 0.25 + on * 0.75, 0, 0);
    });
  } else if (!night && !cold) for (let i = 0; i < (lite || narrow ? 2 : 3); i++) {
    const at = (at: number): [number, number] => { const [x, y] = fly(i, 0.13, 0.22, at); return [x + Math.cos(at * 2.4 + i * 2) * 11 * u, y + Math.sin(at * 2.4 + i * 2) * 9 * u]; }; // loop-the-loops
    const [x, y] = at(t), [ox, oy] = at(t - 0.1);
    if (!i) trail(at, 1.6);
    bee(k, x, y, 10 * u + 4, Math.sin(t * 40 + i), x < ox ? -1 : 1, Math.max(-0.5, Math.min(0.5, ((y - oy) / (10 * u)) * (x < ox ? -1 : 1))));
  }
  const prim = FLOWERS.find((f, i) => f.col === 3 && !f.clock && !packed(f.x, i, w, h));
  for (let i = 0; i < (cold ? +night : narrow ? 1 : 2); i++) {
    const [x, y] = fly(20 + i, 0.09, 0.12), open = Math.abs(Math.sin(t * 7 + i * 2)) * 0.9 + 0.1, s = 8 * u + 3;
    if (!night) { butterfly(k, x, y, s, open, [POPPY, MALLOW][i]); continue; }
    const a = t * 0.9, to = !i && !cold && prim; // moths come to pale, scented flowers that open at night
    const mx = to ? prim.x * w + noise2D(prim.x * 7 + t * 0.4, 2) * 10 * u + Math.cos(a) * 16 * u : x, my = to ? ground - prim.h * h - 6 * u + Math.sin(a * 1.3) * 9 * u : y;
    moth(k, mx, my, s, open, i ? 0 : Math.sin(a) * 0.6);
  }
  if (night && !cold) { const [x, y0] = fly(60, 0.32, 0.1); bat(k, x, y0 - h * 0.2, 13 * u + 4, Math.sin(t * 13)); }
  else if (!night && !cold && !narrow) { const [x, y] = fly(40, 0.3, 0.05), [ox, oy] = fly(40, 0.3, 0.05, t - 0.1); dragonfly(k, x, y, 12 * u + 3, Math.sin(t * 45), Math.atan2(y - oy, x - ox)); }
  c.globalAlpha = ga;
};

/** The pokeable thing under (x, y) in the garden, if any. Touches nothing. */
export function peek(x: number, y: number, w: number, h: number, mood: Mood): { egg: string; i: number } | null {
  const t = frame.t, ground = h * GROUND, u = h / 760, near = (ax: number, ay: number, r: number) => Math.hypot(x - ax, y - ay) < r;
  const [sx, sy] = skyAt(w, h, mood);
  if (near(sx, sy, 44 * u)) return { egg: 'sky', i: 0 };
  if (near(w * 0.88, h * 0.1, 40)) return { egg: 'spider', i: 0 };
  if (w >= h * 0.8) { const P = pondAt(w, h); if (((x - P.x) / P.rx) ** 2 + ((y - P.y) / P.ry) ** 2 < 1) return { egg: 'pond', i: 0 }; }
  if (Math.abs(x - HEAP * w) < 50 * u + 8 && y > ground - 40 * u && y < ground + 6) return { egg: 'heap', i: 0 };
  if (Math.abs(x - TRAP * w) < trapSize(u) * 0.6 && y > ground - trapSize(u) * 1.25 && y < ground) return { egg: 'flytrap', i: 0 };
  for (let i = 0; i < FLOWERS.length; i++) {
    const f = FLOWERS[i];
    if (f.clock && near(f.x * w, ground - f.h * h, 26) && t - (eggs.blown.get(i) ?? -99) > 14) return { egg: 'dandelion', i };
  }
  for (let i = 0; i < SHROOMS.length; i++) if (!packed(SHROOMS[i].x, i, w, h) && near(SHROOMS[i].x * w, ground - shroomSize(SHROOMS[i], u) * 0.9, 24)) return { egg: 'mushroom', i };
  for (let i = 0; i < BUSHES.length; i++) {
    const R = bushR(BUSHES[i], w, h);
    if (!packed(BUSHES[i].x, i, w, h) && Math.abs(x - BUSHES[i].x * w) < R * 1.3 && y > ground - R * 1.9 && y < ground + 8) return { egg: 'bush', i };
  }
  return null;
}

/** A tap in the garden: wake whatever is there, or plant a flower on open ground. */
export function pokeGarden(x: number, y: number, w: number, h: number, mood: Mood): string | null {
  const t = frame.t, ground = h * GROUND, u = h / 760;
  const hit = peek(x, y, w, h, mood);
  if (!hit) {
    if (y <= h * 0.5 || y >= ground - 12) return null;
    eggs.planted = [...eggs.planted.slice(-29), { x, y, t }];
    if (mood.night) glow.clocks = glow.clocks.map((_, i) => (t * (i + 1) * 0.618) % 1); // startled: the fireflies lose the beat
    return 'seed';
  }
  const { egg, i } = hit;
  if (egg === 'spider') eggs.spider = t;
  if (egg === 'heap') eggs.heap = t;
  if (egg === 'pond') eggs.plops = [...eggs.plops.slice(-3), { x, y, t }];
  if (egg === 'flytrap') { if (t - eggs.touch < 20) eggs.trap = t; eggs.touch = t; } // a second touch within 20 s
  if (egg === 'dandelion') eggs.blown.set(i, t);
  if (egg === 'mushroom') eggs.puffs = [...eggs.puffs.slice(-5), { x: SHROOMS[i].x * w, y: ground - shroomSize(SHROOMS[i], u) * (SHROOMS[i].kind === 7 ? 1.3 : 0.8), t, fall: SHROOMS[i].kind !== 7 }];
  if (egg === 'bush') {
    const cast = mood.night ? NIGHT_HIDERS : HIDERS;
    eggs.rustle.set(i, { t, face: cast[Math.floor(t * 7 + i) % cast.length] });
  }
  return egg;
}
