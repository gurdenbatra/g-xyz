// ×1 · the garden: overgrown, unmown, buzzing, and full of things that react to a tap.
import { noise2D } from '../noise';
import { alpha, dot, face, ring, sheet, sketch, wash, zig, rng, frame, MONO, POPPY, MALLOW, type Kit, type Painter, type Mood } from './pen';
import { blooms, bush, cactus, clock, flower, flytrap, greenLeaf, meal, mossy, nonflower, plant, redwood, shroom, tree, PLANT_KINDS, TRAP_HEADS } from './flora';
import { bat, batAsleep, bee, beetle, blink, butterfly, caterpillar, centipede, dragonfly, flycatcher, frog, grasshopper, housefly, ladybird, moth, owl, snail, spider, sunbird } from './fauna';

// ── Easter eggs: things the garden does when poked ──────────────────────────
const eggs = {
  rustle: new Map<number, { t: number; face: string }>(), // bush index → who is hiding there
  blown: new Map<number, number>(),                        // dandelion index → when it was blown
  puffs: [] as { x: number; y: number; t: number }[],      // mushroom spore puffs
  planted: [] as { x: number; y: number; t: number }[],
  spider: -99, heap: -99, trap: -99,
  bee: -99, off: -99, who: 0,       // when a pollinator's view was switched on, and off, and whose it is
  fed: new Map<number, number>(), // open flower (its place in the frame's list) → when the pollinator reached it
};
// Tap a bee (a moth, at night) and the garden is drawn the way a pollinator sees it, until you tap it again.
// (The idea is from Alexandra Daisy Ginsberg's Pollinator Pathmaker: a garden judged by its pollinators, not by us.)
export const IDLE = 30; // seconds without reaching a flower before the view lets go by itself
/** How far into the pollinator's view we are, 0 to 1: `on` seconds after it was switched on, `off` seconds after
 *  it was switched off (negative while it is still on). It comes on quickly and lets go slowly. */
export const sight = (on: number, off = -1) => Math.max(0, Math.min(1, on / 0.8)) * (off < 0 ? 1 : Math.max(0, 1 - off / 1.5));
let pollinators: number[][] = []; // where they were last drawn, so a tap can find one
const UV = ['#6A4CCB', '#B7A4FF']; // ultraviolet has no colour for us: a violet stands in for it, by day and by night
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
// `col` is the kind of flower: 0 poppy, 1 peony, 2 daisy open by day; 3 evening primrose, open at night.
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
  const last = pollinators[eggs.who]; // where the tapped one was a frame ago: by now good enough to say which flower it is on
  pollinators = []; blooms.length = 0; // both are refilled as this frame is drawn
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

  // Sun by day, scribbled round and round; by night a crescent moon with a face. Colour printed off-register.
  c.fillStyle = night ? pal.pollen : pal.ochre;
  A(grow * (night ? 0.12 : 0.4), () => dot(c, sx + 3 * u, sy + 2 * u, 24 * u));
  if (night) A(grow * 0.55, () => { c.beginPath(); c.arc(sx + 2 * u, sy + u, 24 * u, 0.97, 5.31); c.arc(sx + 13 * u, sy + u, 20 * u, 4.84, 1.45, true); c.fill(); });
  pencil();
  A(grow, () => {
    if (night) { ring(c, sx, sy, 24 * u, 0.97, 5.31); ring(c, sx + 11 * u, sy, 20 * u, 1.45, 4.84); face(c, sx - 15.5 * u, sy - u, 6.5 * u); return; }
    for (let i = 0; i < 3; i++) ring(c, sx + (i - 1) * 1.5 * u, sy + (i % 2) * 1.5 * u, (22.5 + i * 1.6) * u, i * 2.1, i * 2.1 + 6.5);
    c.beginPath();
    for (let i = 0; i < 11; i++) { const a = (i / 11) * 6.283 + frame.boil * 0.05, r1 = 31 * u, r2 = (38 + (i % 2) * 6 + (mood.hover === 'sky' ? 7 : 0)) * u; c.moveTo(sx + Math.cos(a) * r1, sy + Math.sin(a) * r1); c.lineTo(sx + Math.cos(a) * r2, sy + Math.sin(a) * r2); }
    c.stroke();
  });

  // On the air, typed: petals in spring, pollen in summer, leaves in autumn, snow in winter.
  const air = ({ spring: ["'", MALLOW], summer: ['.', pal.ochre], autumn: [',', pal.soil], winter: ['*', pal.ink] } as Record<string, string[]>)[mood.season] ?? ['.', pal.ochre];
  c.fillStyle = air[1];
  A(0.7, () => { for (let i = 0; i < DRIFT.length; i += lite ? 2 : 1) { const d = DRIFT[i]; c.fillText(air[0], (d.x + noise2D(d.ph, t * 0.1) * 0.06) * w, ((d.y + t * 0.012 * d.s) % 1) * ground); } });

  // Far off, typed: swallows by day. After dark the bats take the sky, flitting the way bats do.
  c.fillStyle = pal.ink;
  if (!night) A(0.6, () => { for (let i = 0; i < 4; i++) c.fillText(Math.sin(t * 6 + i) > 0 ? 'v' : '~', (((t * 0.025 + i * 0.29) % 1.3) - 0.15) * w, h * (0.07 + (i % 3) * 0.04) + Math.sin(t + i) * 6); });
  else A(0.6, () => { for (let i = 0; i < 4; i++) c.fillText(Math.sin(t * 15 + i * 2) > 0 ? '^v^' : '-v-', (0.5 + noise2D(i * 4.3, t * 0.2) * 0.75) * w, h * (0.1 + i * 0.045) + noise2D(t * 0.7, i * 2.9) * h * 0.05); });

  // The redwoods stand at the edges, far back. A paradise flycatcher sits in one by day, its tail ribbons
  // hanging; an owl takes the other at night.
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
      if (!night && !i) flycatcher(k, px, py - 7 * u - 1 - Math.max(0, Math.sin(t * 2.3)) * u, 8.5 * u + 2, Math.sin(t * 0.4) > 0 ? 1 : -1, wind(rw.x) * 0.5);
      if (!night && i) ladybird(k, bx + Math.sin(t * 0.3) * tw * 0.2, ground - (ground - top) * (0.12 + 0.1 * (0.5 + 0.5 * Math.sin(t * 0.11))), 3.4 * u + 1.2, Math.cos(t * 0.11) > 0 ? 0 : Math.PI);
    });

    // Cloud-topped trees, a nest scribbled in one of them.
    pencil();
    A(0.85, () => TREES.forEach((tr, i) => (narrow && i) || tree(k, tr.x * w, ground, tr.H * Math.min(h, w * 1.3), wind(tr.x) * 0.05, tr.nest)));
    const nest = TREES[0];
    if (night) { c.fillStyle = pal.ink; const z = (t * 0.3) % 1; A((1 - z) * 0.7, () => c.fillText(z < 0.5 ? 'z' : 'Z', nest.x * w + z * 10 - 0.1 * nest.H * Math.min(h, w * 1.3), ground - nest.H * Math.min(h, w * 1.3) * 1.06 - z * 16 * u)); } // the birds are asleep in it

    const grown = (p: (typeof PLANTS)[number]) => plant(k, p.kind, p.x * w, ground, p.H * h, p.lean + wind(p.x) * 0.09, p.flip);
    if (!lite) A(0.5, () => PLANTS.forEach((p, i) => p.front || packed(p.x, i, w, h) || grown(p)));

    // Bushes: scalloped, with berries. Some hide someone.
    BUSHES.forEach((b, i) => {
      if (packed(b.x, i, w, h)) return;
      const hid = eggs.rustle.get(i), age = hid ? t - hid.t : 99;
      const shake = age < 1.2 ? Math.sin(age * 42) * 5 * Math.exp(-age * 3.5) : 0;
      bush(k, b.x * w + shake, ground, bushR(b, w, h), noise2D(b.x * 5 + t * 0.2, 9) * 0.05, b.fruit, b.berries);
    });

    cactus(k, CACTUS * w, ground, 70 * u + 12, mood.season === 'spring' || mood.season === 'summer');
    A(0.9, () => PLANTS.forEach((p, i) => p.front && !packed(p.x, i, w, h) && grown(p)));

    // Flowers and weeds. Poppies, peonies and daisies open to the sun and shut at night;
    // the evening primrose does the opposite. Dandelion clocks can be blown.
    FLOWERS.forEach((f, i) => {
      if (!f.clock && packed(f.x, i, w, h)) return;
      const x0 = f.x * w, x = x0 + noise2D(f.x * 7 + t * 0.4, 2) * 10 * u, y = ground - f.h * h, R = 5.5 * f.r * u + 2;
      sketch(c, [x0, ground, x0, (ground + y) / 2, x, y]);
      if (!lite && f.h > 0.09) greenLeaf(k, x0, ground - f.h * h * 0.3, x0 + (i % 2 ? 1 : -1) * 9 * u, ground - f.h * h * 0.3 - 7 * u, 0.3, -1);
      if (!f.clock) return flower(k, f.col, x, y, R, f.petals, f.ph, (f.col === 3) === night);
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

    // The Venus flytrap waits with its mouths open. By day a fly loops round it, and a mouth snaps when
    // the fly comes too close. Mostly it gets away. Now and then the big mouth has it (see `meal`): it shuts,
    // chews, and opens empty; a new fly turns up later. Tap the plant and both mouths snap.
    {
      const x = TRAP * w, H = trapSize(u), snapped = t - eggs.trap, fate = night ? { pull: 0, shut: 0, fly: 0 } : meal(t);
      const mouth = (i: number): [number, number] => [x + (TRAP_HEADS[i].x + TRAP_HEADS[i].flip * 0.2) * H, ground + TRAP_HEADS[i].y * H];
      const buzz = (at: number): [number, number] => {
        const p = meal(at).pull ** 2, bx = x + (Math.cos(at * 1.3) * 62 + Math.cos(at * 4.3) * 13) * u, by = ground - H * 1.05 + (Math.sin(at * 1.7) * 30 + Math.sin(at * 4.3) * 13) * u;
        return [bx + (mouth(0)[0] - bx) * p, by + (mouth(0)[1] - by) * p];
      };
      const [fx, fy] = buzz(t);
      const gape = TRAP_HEADS.map((_, i) => {
        if (snapped < 1.6) return Math.max(0, (snapped - 1) / 0.6);
        if (night) return 0.25; // at rest
        if (!i && fate.shut) return (1 - fate.shut) + fate.shut * 0.07 * Math.max(0, Math.sin(t * 7)); // chewing
        if (!i && fate.pull) return 1; // wide, waiting for it
        const d = Math.hypot(fx - mouth(i)[0], fy - mouth(i)[1]) / (16 * u + 6);
        return Math.min(1, Math.max(0, d - 0.8)) * (0.85 + 0.15 * Math.sin(t * 0.8 + i * 2));
      });
      flytrap(k, x, ground, H, gape);
      c.fillStyle = pal.ink;
      if (snapped < 1.2) A(1 - snapped / 1.2, () => c.fillText('snap!', x, ground - H * 1.35 - snapped * 14 * u));
      if (fate.shut === 1 && fate.fly === 0 && meal(t - 1.4).shut < 1) A(0.8, () => c.fillText('gulp', mouth(0)[0], mouth(0)[1] - 22 * u));
      if (fate.fly && !fate.shut) A(fate.fly, () => { trail(buzz, 1.5); housefly(k, fx, fy, 4.5 * u + 2, Math.sin(t * 50), Math.atan2(fy - buzz(t - 0.05)[1], fx - buzz(t - 0.05)[0])); });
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
  c.drawImage(sheet(`soil${night}`, w, Math.ceil(h - ground) + 2, (sc) => {
    const rs = rng(99), rows = Math.ceil((h - ground) / 11) + 1, cols = Math.ceil(w / 6.2);
    for (let r = 0; r < rows; r++) {
      let line = '';
      for (let j = 0; j < cols; j++) { const v = rs(); line += r === 0 ? '~^"\'~-_'[Math.floor(v * 7)] : v < 0.5 - r * 0.07 ? ' ' : '.,:;\'"oO#'[Math.min(8, Math.floor(rs() * (3 + r * 1.6)))]; }
      sc.fillStyle = r === 0 ? pal.moss : pal.soil; sc.globalAlpha = r === 0 ? 0.9 : 0.75;
      sc.fillText(line, 0, r * 11);
    }
  }), 0, ground - 2, w, Math.ceil(h - ground) + 2);

  pencil();
  for (const m of MOSS) {
    const r = (15 * u + 4) * m.r; mossy(k, m.x * w, ground, r);
    c.fillStyle = pal.pollen; A(0.8, () => { for (let j = 0; j < 5; j++) c.fillText(".,'`:"[j], m.x * w + (j - 2) * r * 0.5, ground - r * (0.35 + (j % 2) * 0.35)); });
  }

  // Mushrooms of many kinds. Tap one and it puffs.
  SHROOMS.forEach((m, i) => packed(m.x, i, w, h) || shroom(k, m.kind, m.x * w, ground, shroomSize(m, u)));
  c.fillStyle = pal.soil;
  for (const p of eggs.puffs) { const a = t - p.t; if (a < 1.6) A(1 - a / 1.6, () => { for (let j = 0; j < 12; j++) c.fillText('.', p.x + Math.cos(j * 1.9) * a * 26 * u, p.y - a * (18 + j * 4) * u); }); }

  // Ground crew. By day: a line of typed ants, a caterpillar, a grasshopper, and a sunbird working the flowers.
  // After dark they are gone and the night shift is out: a snail, a centipede, a stag beetle.
  // The frog keeps to its leaf, asleep by day; at night it calls.
  pencil();
  {
    const fx = 0.13 * w, fy = ground - 5 * u, call = night ? Math.max(0, Math.sin(t * 5)) * (Math.sin(t * 0.7) > -0.2 ? 1 : 0) : 0;
    greenLeaf(k, fx - 26 * u, fy + 3 * u, fx + 24 * u, fy - 2 * u, 0.3, 3, 0.4);
    frog(k, fx, fy - 4 * u, 7 * u + 2, call, night);
    if (call > 0.5) { c.fillStyle = pal.ink; A(0.7, () => c.fillText('crk', fx + 20 * u, fy - 22 * u - call * 3)); }
  }
  if (night) {
    snail(k, (0.12 + ((t * 0.002) % 0.7)) * w, ground - 9 * u, 7 * u + 1);
    centipede(k, (1.05 - ((t * 0.012) % 1.3)) * w, ground + 8 * u, 2.2 * u + 0.8);
    beetle(k, (0.5 + Math.sin(t * 0.05) * 0.14) * w, ground + 13 * u, 5 * u + 1.5, Math.cos(t * 0.05) > 0 ? 1.57 : -1.57);
  } else {
    c.fillStyle = pal.ink;
    for (let i = 0; i < 9; i++) c.fillText(i % 3 ? '.' : ':', ((((i / 26 - t * 0.008) % 1) + 1) % 1) * w, ground + 9 * u + Math.sin(i * 3 + t * 9));
    caterpillar(k, w * 0.62 + ((t * 3) % 60) * u * 0.2, ground - 3 * u, 3 * u + 0.5);
    const nectar = FLOWERS.filter((f, i) => !f.clock && f.col < 3 && f.h > 0.08 && !packed(f.x, i, w, h)); // tall flowers, open by day
    if (nectar.length) { // the sunbird hovers at one to drink, then darts to the next
      const n = Math.floor(t / 7), q = Math.min(1, Math.max(0, ((t / 7) % 1) - 0.72) / 0.28), e = q * q * (3 - 2 * q), s = 9 * u + 3;
      const by = (f: (typeof FLOWERS)[number]) => { const dir = f.x < 0.5 ? -1 : 1; return [f.x * w + noise2D(f.x * 7 + t * 0.4, 2) * 10 * u - dir * 1.75 * s, ground - f.h * h, dir]; }; // on the flower's open side, bill to it
      const a = by(nectar[n % nectar.length]), b = by(nectar[(n + 1) % nectar.length]);
      sunbird(k, a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e - Math.sin(q * Math.PI) * 30 * u + Math.sin(t * 3) * 1.5 * u, s, Math.sin(t * 38), (q < 0.5 ? a : b)[2]);
    }
    const hop = (t * 0.22) % 1, air = hop < 0.14 ? Math.sin((hop / 0.14) * Math.PI) : 0, hx = (0.48 + Math.floor(t * 0.22) * 0.13) % 0.8 + 0.06 + (hop < 0.14 ? (hop / 0.14) * 0.13 : 0.13); // it sits, then springs
    grasshopper(k, hx * w, ground - 5 * u - air * 34 * u, 8 * u + 2, 1, -air * 0.5);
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
  // By night: fireflies that fall into step, moths (one circles the moon), and a bat out hunting them.
  // A pollinator's eye: all we drew falls back toward the paper, and each open flower shows what a bee picks out.
  // Bees see ultraviolet, blue and green, and no red. Petals throw ultraviolet back, the middle swallows it,
  // and lines we cannot see run in to the nectar. The one you tapped goes where you point: lead it to a flower
  // and the flower is fed. Feed them all and each drops a seed.
  const viewing = eggs.off < eggs.bee, seen = sight(t - eggs.bee, viewing ? -1 : t - eggs.off);
  const led = () => (viewing && pollinators.length === eggs.who ? lure.k * 0.92 : 0); // asked just before one is drawn: is it the tapped one?
  if (seen > 0) {
    c.save(); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = 0.72 * seen; c.fillStyle = pal.paper; c.fillRect(0, 0, w, h); c.restore();
    const px = c.getTransform().a, spots: number[][] = []; // device pixels to one of ours; where each flower is on screen
    c.font = `${Math.round(11 * u + 3)}px ${MONO}`;
    blooms.forEach((b, i) => { // each under the transform it was drawn with, so a flower on a swaying plant keeps its target
      const bx = (b.m.a * b.x + b.m.c * b.y + b.m.e) / px, by = (b.m.b * b.x + b.m.d * b.y + b.m.f) / px, r = (Math.hypot(b.m.a, b.m.b) * b.R * 2.3) / px;
      spots.push([bx, by]);
      if (viewing && last && !eggs.fed.has(i) && Math.hypot(last[0] - bx, last[1] - by) < r + 8 * u) eggs.fed.set(i, t);
      const fed = eggs.fed.get(i), col = fed === undefined ? UV[+night] : pal.pollen;
      c.save(); c.setTransform(b.m); c.translate(b.x, b.y); c.scale(b.R, b.R);
      c.globalAlpha = seen; c.strokeStyle = col; c.lineWidth = (1.1 * px) / (Math.hypot(b.m.a, b.m.b) * b.R);
      wash(c, 0, 0, 2.3, 2.3, col, fed === undefined ? 0.3 : 0.55, 0, 0);
      c.beginPath(); c.arc(0, 0, 2.3 + Math.sin(t * 3 - i) * 0.12, 0, 6.3);
      for (let j = 0; j < 8; j++) { const a = j * 0.785 + i; c.moveTo(Math.cos(a) * 2, Math.sin(a) * 2); c.lineTo(Math.cos(a) * 0.9, Math.sin(a) * 0.9); }
      c.stroke();
      wash(c, 0, 0, 0.55, 0.55, night ? pal.paper : pal.ink, 0.85, 0, 0); // dark either way
      c.restore();
      if (fed !== undefined && t - fed < 1.4) { c.fillStyle = pal.ink; A(seen * (1 - (t - fed) / 1.4), () => c.fillText('+', bx, by - r - (t - fed) * 26 * u)); }
    });
    if (viewing && blooms.length && eggs.fed.size >= blooms.length) { // all fed: the view lets go, and a seed comes up beside each
      eggs.off = t;
      eggs.planted = [...eggs.planted, ...spots.map(([x], i) => ({ x: x + (i % 2 ? 1 : -1) * (16 + ((i * 7) % 14)) * u, y: ground - (50 + ((i * 37) % 70)) * u, t }))].slice(-30);
    } else if (viewing && t - Math.max(eggs.bee, ...eggs.fed.values()) > IDLE) eggs.off = t; // left alone, it lets go by itself
  }
  const ga = c.globalAlpha; c.globalAlpha = ga * grow * grow; // they arrive once there is something to visit
  pencil();
  if (night) {
    glow.clocks = blink(glow.clocks, Math.min(0.1, Math.max(0, t - glow.t))); glow.t = t;
    glow.clocks.forEach((ph, i) => {
      if ((lite || narrow) && i % 2) return;
      const [x, y] = fly(i, 0.13, 0.22), on = Math.exp(-ph * 5);
      wash(c, x, y, 7 * u, 7 * u, pal.pollen, on * 0.3, 0, 0); wash(c, x, y, 2.4 * u + 1, 2.4 * u + 1, pal.pollen, 0.25 + on * 0.75, 0, 0);
    });
  } else for (let i = 0; i < (lite || narrow ? 2 : 3); i++) {
    const lead = led();
    const at = (at: number): [number, number] => { const [x, y] = fly(i, 0.13, 0.22, at); return [x + (lure.x - x) * lead + Math.cos(at * 2.4 + i * 2) * 11 * u, y + (lure.y - y) * lead + Math.sin(at * 2.4 + i * 2) * 9 * u]; }; // loop-the-loops
    const [x, y] = at(t), [ox, oy] = at(t - 0.1);
    if (!i) trail(at, 1.6);
    pollinators.push([x, y]);
    bee(k, x, y, 10 * u + 4, Math.sin(t * 40 + i), x < ox ? -1 : 1, Math.max(-0.5, Math.min(0.5, ((y - oy) / (10 * u)) * (x < ox ? -1 : 1))));
  }
  for (let i = 0; i < (narrow ? 1 : 2); i++) {
    const [x, y] = fly(20 + i, 0.09, 0.12), open = Math.abs(Math.sin(t * 7 + i * 2)) * 0.9 + 0.1, s = 8 * u + 3;
    if (!night) { butterfly(k, x, y, s, open, [POPPY, MALLOW][i]); continue; }
    const a = t * 0.9, lead = led(), hx = i ? x : sx + Math.cos(a) * 44 * u, hy = i ? y : sy + Math.sin(a * 1.3) * 34 * u; // moths go to the light
    const mx = hx + (lure.x - hx) * lead, my = hy + (lure.y - hy) * lead;
    pollinators.push([mx, my]);
    moth(k, mx, my, s, open, i ? 0 : Math.sin(a) * 0.6);
  }
  if (seen > 0 && pollinators.length) { // whoever was tapped says what it sees, then what to do, then how it is going
    const [x, y] = pollinators[eggs.who % pollinators.length], n = eggs.fed.size;
    const say = !viewing ? (n ? 'thank you' : '') : n ? `${n} of ${blooms.length}` : t - eggs.bee < 3 ? (night ? 'pale flowers, and scent' : 'ultraviolet, no red') : 'lead me to the flowers';
    c.fillStyle = pal.ink; c.font = `${Math.round(11 * u + 3)}px ${MONO}`;
    const half = c.measureText(say).width / 2 + 14;
    A(seen, () => c.fillText(say, Math.min(w - half, Math.max(half, x)), y + 24 * u + 8)); // under it: above would run into the words
  }
  if (night) { const [x, y0] = fly(60, 0.32, 0.1); bat(k, x, y0 - h * 0.2, 13 * u + 4, Math.sin(t * 13)); }
  else if (!narrow) { const [x, y] = fly(40, 0.3, 0.05), [ox, oy] = fly(40, 0.3, 0.05, t - 0.1); dragonfly(k, x, y, 12 * u + 3, Math.sin(t * 45), Math.atan2(y - oy, x - ox)); }
  c.globalAlpha = ga;
};

/** The pokeable thing under (x, y) in the garden, if any. Touches nothing. */
export function peek(x: number, y: number, w: number, h: number, mood: Mood): { egg: string; i: number } | null {
  const t = frame.t, ground = h * GROUND, u = h / 760, near = (ax: number, ay: number, r: number) => Math.hypot(x - ax, y - ay) < r;
  const [sx, sy] = skyAt(w, h, mood);
  for (let i = 0; i < pollinators.length; i++) if (near(pollinators[i][0], pollinators[i][1], 20 * u + 12)) return { egg: 'bee', i }; // first: at night a moth circles the moon
  if (near(sx, sy, 44 * u)) return { egg: 'sky', i: 0 };
  if (near(w * 0.88, h * 0.1, 40)) return { egg: 'spider', i: 0 };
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
  const hit = peek(x, y, w, h, mood), viewing = eggs.off < eggs.bee;
  if (!hit) {
    if (viewing) return 'lead'; // in the pollinator's view a tap is somewhere to fly, not a seed
    if (y <= h * 0.5 || y >= ground - 12) return null;
    eggs.planted = [...eggs.planted.slice(-29), { x, y, t }];
    if (mood.night) glow.clocks = glow.clocks.map((_, i) => (t * (i + 1) * 0.618) % 1); // startled: the fireflies lose the beat
    return 'seed';
  }
  const { egg, i } = hit;
  if (egg === 'spider') eggs.spider = t;
  if (egg === 'bee') { if (viewing) eggs.off = t; else { eggs.bee = t; eggs.who = i; eggs.fed = new Map(); } } // tap again to leave
  if (egg === 'heap') eggs.heap = t;
  if (egg === 'flytrap') eggs.trap = t;
  if (egg === 'dandelion') eggs.blown.set(i, t);
  if (egg === 'mushroom') eggs.puffs = [...eggs.puffs.slice(-5), { x: SHROOMS[i].x * w, y: ground - shroomSize(SHROOMS[i], u) * 1.3, t }];
  if (egg === 'bush') {
    const cast = mood.night ? NIGHT_HIDERS : HIDERS;
    eggs.rustle.set(i, { t, face: cast[Math.floor(t * 7 + i) % cast.length] });
  }
  return egg;
}
