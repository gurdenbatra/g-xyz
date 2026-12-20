// Everything that grows in the garden, redrawn from Gurden's sketchbook pages:
// cloud-topped trees with knots and squiggly roots, pine boughs with tick needles,
// veined leaves, tulip cups, loop-capped mushrooms, a prickly pear, a Venus flytrap.
// Each drawing assumes the pencil is already in hand (strokeStyle and lineWidth set).
import { noise2D } from '../noise';
import { alpha, at, cloud, dot, fillIn, scallop, leaf, loop, ring, sketch, ticks, tint, wash, rng, POPPY, MALLOW, CREAM, type Ctx, type Kit } from './pen';

const TAU = 6.283, BARK = '#9A4F35';
/** Leaves turn in autumn. */
const leafy = (k: Kit) => (k.season === 'autumn' ? k.pal.ochre : k.pal.moss);

/** A stalk with strokes (or leaflets) leaning off both sides: a fern frond, a pine bough, a compound leaf. */
export function frond(c: Ctx, x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, n: number, len: number, leaflets = false) {
  c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(cx, cy, x1, y1);
  for (let i = 1; i <= n; i++) {
    const t = i / (n + 1), a = 1 - t, x = a * a * x0 + 2 * a * t * cx + t * t * x1, y = a * a * y0 + 2 * a * t * cy + t * t * y1;
    const dx = a * (cx - x0) + t * (x1 - cx), dy = a * (cy - y0) + t * (y1 - cy), d = Math.hypot(dx, dy) || 1, L = len * (1 - t * 0.55);
    for (const g of [-1, 1]) {
      const ex = x + ((dx / d) * 0.55 - (dy / d) * g * 0.83) * L, ey = y + ((dy / d) * 0.55 + (dx / d) * g * 0.83) * L;
      if (leaflets) { c.stroke(); leaf(c, x, y, ex, ey, 0.3, -1); c.beginPath(); } else { c.moveTo(x, y); c.lineTo(ex, ey); }
    }
  }
  c.stroke();
}

/** A leaf with green behind it. */
export function greenLeaf(k: Kit, x0: number, y0: number, x1: number, y1: number, fat = 0.28, veins = 3, a = 0.26) {
  wash(k.c, (x0 + x1) / 2, (y0 + y1) / 2, Math.hypot(x1 - x0, y1 - y0) / 2, Math.hypot(x1 - x0, y1 - y0) * fat, leafy(k), a, Math.atan2(y1 - y0, x1 - x0));
  leaf(k.c, x0, y0, x1, y1, fat, k.lite ? Math.min(veins, 0) : veins);
}

/** A tree as the sketchbook has it: a cloud on a trunk, a knot in the bark, roots that wriggle. */
export function tree(k: Kit, x: number, ground: number, H: number, lean: number, nest = false) {
  const { c } = k;
  at(c, x, ground, H, () => {
    const crown = scallop(lean, -0.72, 0.34, 0.24, 9);
    fillIn(c, crown, leafy(k), k.season === 'winter' ? 0.08 : 0.24);
    for (const g of [-1, 1]) {
      sketch(c, [g * 0.11, 0, g * 0.065, -0.1, g * 0.055, -0.3, g * 0.05 + lean * 0.5, -0.5]);
      sketch(c, [g * 0.02, -0.33, g * 0.046, -0.27, g * 0.02, -0.21]); // the bark parts round a knot
      if (!k.lite) sketch(c, [g * 0.1, 0, g * 0.17, 0.035, g * 0.13, 0.07, g * 0.21, 0.1, g * 0.17, 0.135]);
    }
    ring(c, 0, -0.27, 0.02, 0, 5);
    ticks(c, 0.03, -0.06, 0.028, -0.18, 4, 0.02, 0.012);
    c.stroke(crown);
    if (!k.lite) for (const [dx, dy] of [[-0.14, -0.05], [0.1, -0.1], [0.02, 0.08]]) { c.beginPath(); c.arc(lean + dx, -0.72 + dy, 0.05, 0.4, 1.9); c.stroke(); }
    if (nest) for (let i = 0; i < 3; i++) ring(c, lean - 0.1, -1.0, 0.065 - i * 0.014, i * 1.7, i * 1.7 + 6.6); // a scribbled nest
  });
}

/** A coast redwood: a long red trunk, furrowed, with drooping boughs of tick needles and shelves of fungus. */
export function redwood(k: Kit, bx: number, ground: number, top: number, tw: number, sway: number, reach: number) {
  const { c, pal } = k, H = ground - top;
  const ax = (q: number) => bx + sway * q * q, half = (q: number) => tw * 0.5 * (1 - q) + 1.5, y = (q: number) => ground - q * H;
  const edge = (g: number) => [bx + g * tw * 1.05, ground, bx + g * half(0.03), y(0.03), ax(0.3) + g * half(0.3), y(0.3), ax(0.65) + g * half(0.65), y(0.65), ax(1) + g * 1.5, top];
  const right = edge(1), bark = edge(-1);
  for (let i = right.length - 2; i >= 0; i -= 2) bark.push(right[i], right[i + 1]);
  tint(c, bark, BARK, 0.32);
  for (const g of [-1, 1]) {
    sketch(c, edge(g));
    if (!k.lite) sketch(c, [bx + g * tw, ground, bx + g * tw * 1.7, ground + tw * 0.25, bx + g * tw * 1.4, ground + tw * 0.5, bx + g * tw * 2.2, ground + tw * 0.7]);
  }
  alpha(c, 0.55, () => { // furrows in the bark, and one knot
    for (const f of [-0.35, 0.3]) for (const [a, b] of [[0.02, 0.2], [0.24, 0.44], [0.5, 0.66]]) sketch(c, [ax(a) + f * half(a), y(a), ax((a + b) / 2) + f * half(a) * 1.15, y((a + b) / 2), ax(b) + f * half(b), y(b)]);
    ring(c, ax(0.1), y(0.1), tw * 0.11, 0, 5.2);
  });
  // Boughs: no two the same length, none level with its neighbour across the trunk.
  const tiers = k.lite ? 6 : 12;
  for (let i = 0; i < tiers; i++) for (const g of [-1, 1]) {
    const v = noise2D(i * 1.7 + g * 3.1, bx * 0.01), q = 1 - ((i + 0.4 + g * 0.22) / tiers) * 0.62;
    const out = reach * (10 + (i * 50) / tiers) * (0.8 + v * 0.45), droop = reach * (6 + (i * 12) / tiers) * (1 + v * 0.4);
    wash(c, ax(q) + g * out * 0.55, y(q) + droop * 0.5, out * 0.55, droop * 0.8 + 2, pal.moss, 0.2, g * 0.25);
    frond(c, ax(q), y(q), ax(q) + g * out * 0.55, y(q) - droop * 0.4, ax(q) + g * out, y(q) + droop, k.lite ? 3 : 6, droop * 0.6 + 2.5);
  }
  frond(c, ax(0.97), y(0.97), ax(1), top - reach * 6, ax(1) + sway * 0.2, top - reach * 12, 3, reach * 5); // the leader, at the very top
  for (const [q, g] of [[0.15, 1], [0.23, 1], [0.19, -1]]) { // bracket fungi: shelves on the bark
    const fx = ax(q) + g * (half(q) + tw * 0.2), shelf = [fx - tw * 0.28, y(q), fx - tw * 0.28, y(q), fx, y(q) - tw * 0.24, fx + tw * 0.28, y(q), fx + tw * 0.28, y(q)];
    tint(c, shelf, pal.ochre, 0.7); sketch(c, shelf, true);
  }
}

/** Where a berry (or a lantana head) sits on a bush of radius 1, as the bush leans with the wind. */
export const onBush = (dx: number, dy: number, sway: number): [number, number] => [dx * 0.75 + sway * -dy, dy * 0.95 - 0.1];
/** A lantana flowers at its branch tips: its five highest berry spots carry a head instead. */
export const heads = (berries: number[][]) => [...berries].sort((a, b) => a[1] - b[1]).slice(0, 5);

/** A bush: a scalloped outline with a fold or two inside, and berries the birds have not found yet.
 *  A `lantana` carries domed heads of tiny tubular flowers, yellow in the middle and red round the rim, and glossy
 *  black berries; out of season (winter) only the berries. Purple sunbirds drink from it. */
export function bush(k: Kit, x: number, ground: number, R: number, sway: number, fruit: number, berries: number[][], lantana = false) {
  const { c, pal } = k;
  at(c, x, ground, R, () => {
    // The colour fills the outline itself, down to the ground: tracing paper over what grows behind, which shows faintly through.
    const top = scallop(sway, -0.5, 1.2, 1.0, 7, Math.PI * 0.97, Math.PI * 2.03), body = new Path2D(top);
    body.lineTo(sway + 1.2, 0); body.lineTo(sway - 1.2, 0); body.closePath();
    fillIn(c, body, pal.paper, 0.55); fillIn(c, body, leafy(k), 0.2);
    c.stroke(top);
    cloud(c, sway - 0.35, -0.4, 0.55, 0.5, 3, Math.PI * 1.1, Math.PI * 1.85, 0.5);
    if (!k.lite) cloud(c, sway + 0.5, -0.3, 0.42, 0.4, 2, Math.PI * 1.2, Math.PI * 1.85, 0.5);
    const r = fruit === 2 && !lantana ? 0.1 : 0.07, tops = lantana && k.season !== 'winter' ? heads(berries) : [];
    berries.forEach((berry) => {
      const [dx, dy] = berry;
      const [bx, by] = onBush(dx, dy, sway);
      if (tops.includes(berry)) { // a lantana head
        for (let j = 0; j < 7; j++) wash(c, bx + Math.cos(j * 0.9) * 0.11, by + Math.sin(j * 0.9) * 0.08, 0.06, 0.06, POPPY, 0.7, 0, 0);
        wash(c, bx, by, 0.08, 0.07, pal.pollen, 0.8, 0, 0); if (!k.lite) ring(c, bx, by, 0.17);
        return;
      }
      wash(c, bx, by, r, r, lantana ? pal.ink : [POPPY, pal.indigo, pal.ochre][fruit], 0.85, 0, 0.4); if (!k.lite) ring(c, bx, by, r);
    });
  });
}

/** A flower head at (x, y). Kinds: 0 a tulip cup, 1 a peony in layers, 2 a daisy, 3 an evening primrose.
 *  Closed, it is a nodding bud: the day flowers shut at night and the primrose shuts by day. */

export function flower(k: Kit, kind: number, x: number, y: number, R: number, n = 6, ph = 0, open = true) {
  const { c, pal } = k, col = [POPPY, MALLOW, pal.ochre, pal.pollen][kind];
  if (!open) return at(c, x, y, R, () => { wash(c, 0, -0.5, 0.3, 0.7, col, 0.5, 0, 0.5); leaf(c, 0, 0.3, 0, -1.3, 0.2, -1); }, 0.5 + Math.sin(ph) * 0.3);
  at(c, x, y, R, () => {
    if (kind === 0) { // three points on a cup, like the tulips on the flytrap page
      const cup = [-0.8, -1.6, -0.9, -0.6, 0, 0.1, 0.9, -0.6, 0.8, -1.6];
      tint(c, cup, col, 0.6); sketch(c, cup);
      sketch(c, [-0.8, -1.6, -0.8, -1.6, -0.4, -0.9, -0.4, -0.9, 0, -1.85, 0, -1.85, 0.4, -0.9, 0.4, -0.9, 0.8, -1.6]);
    } else if (kind === 1) { // petals in rings round a small curl
      wash(c, 0, 0, 1, 1, col, 0.5);
      cloud(c, 0, 0, 0.8, 0.8, 6, ph, ph + TAU); cloud(c, 0, 0, 0.42, 0.42, 4, ph + 0.5, ph + 0.5 + TAU, 0.5); ring(c, 0, 0, 0.14, 0, 5);
    } else { // petals as loops round an eye: many and thin for a daisy, four and wide for the primrose
      const m = kind === 3 ? 4 : n, fat = kind === 3 ? 0.75 : 0.3;
      if (kind === 3) wash(c, 0, 0, 1.05, 1.05, col, 0.5);
      c.beginPath();
      for (let i = 0; i < m; i++) {
        const a = ph + (i / m) * TAU, ca = Math.cos(a), sa = Math.sin(a);
        c.moveTo(ca * 0.3, sa * 0.3);
        c.quadraticCurveTo(ca * 0.8 - sa * fat, sa * 0.8 + ca * fat, ca * 1.2, sa * 1.2); c.quadraticCurveTo(ca * 0.8 + sa * fat, sa * 0.8 - ca * fat, ca * 0.3, sa * 0.3);
      }
      c.stroke();
      wash(c, 0, 0, 0.3, 0.3, kind === 3 ? pal.ochre : col, 0.85, 0, 0.3); ring(c, 0, 0, 0.3);
    }
  }, Math.sin(ph) * 0.25);
}

/** A flower that grows nowhere else: how many petals, how long, how wide and what colour all come from `seed`.
 *  (After LingDong's nonflowers.) What a visitor plants comes up as one of these. */
export function nonflower(k: Kit, x: number, y: number, R: number, seed: number) {
  const { c, pal } = k, r = rng(Math.floor(seed)), n = 4 + Math.floor(r() * 6), fat = 0.2 + r() * 0.4, len = 1 + r() * 0.7, tiers = 1 + Math.floor(r() * 2), spin = r() * TAU;
  const col = [POPPY, MALLOW, pal.ochre, pal.indigo, '#D98C9F'][Math.floor(r() * 5)];
  at(c, x, y, R, () => {
    for (let j = 0; j < tiers; j++) for (let i = 0; i < n; i++) {
      const a = spin + ((i + j * 0.5) / n) * TAU, L = len * (1 - j * 0.38), ex = Math.cos(a) * L, ey = Math.sin(a) * L;
      wash(c, ex / 2, ey / 2, L / 2, L * fat * 0.5, col, 0.42, a); leaf(c, 0, 0, ex, ey, fat, -1);
    }
    wash(c, 0, 0, 0.24, 0.24, pal.ochre, 0.9, 0, 0); ring(c, 0, 0, 0.24);
  });
}

/** A dandelion clock: spokes with a seed at each end. */
export function clock(c: Ctx, x: number, y: number, R: number, ph: number) {
  c.fillStyle = c.strokeStyle;
  c.beginPath();
  for (let i = 0; i < 13; i++) { const a = (i / 13) * TAU + ph, r = R * (1.3 + (i % 3) * 0.15); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
  c.stroke();
  for (let i = 0; i < 13; i++) { const a = (i / 13) * TAU + ph, r = R * (1.3 + (i % 3) * 0.15); dot(c, x + Math.cos(a) * r, y + Math.sin(a) * r, 0.9); }
}

export const PLANT_KINDS = 6;
/** The plants between the trees, one unit tall. 0 fern · 1 broad leaves and a tulip bud · 2 sapling ·
 *  3 a swept tuft of grass · 4 a forking twig · 5 a peony on a stalk between blade leaves. */
export function plant(k: Kit, kind: number, x: number, ground: number, H: number, rot: number, flip = 1) {
  const { c } = k;
  at(c, x, ground, H, () => {
    if (kind === 0) {
      for (const [ex, ey, cx] of [[-0.5, -0.75, -0.05], [0.1, -1, 0.12], [0.55, -0.6, 0.15]]) { wash(c, ex * 0.6, ey * 0.62, 0.3, 0.14, leafy(k), 0.2, Math.atan2(ey, ex)); frond(c, 0, 0, cx, ey * 0.75, ex, ey, k.lite ? 5 : 8, 0.13); }
    } else if (kind === 1) {
      for (const [ex, ey] of [[-0.55, -0.5], [-0.15, -0.98], [0.52, -0.66]]) { sketch(c, [0, 0, ex * 0.3, ey * 0.42, ex * 0.45, ey * 0.5]); greenLeaf(k, ex * 0.45, ey * 0.5, ex, ey, 0.3, 3); }
      sketch(c, [0, 0, 0.14, -0.4, 0.22, -0.74]); flower(k, 0, 0.22, -0.74, 0.085, 5, 0.6, !k.night);
    } else if (kind === 2) {
      sketch(c, [0, 0, 0.04, -0.5, 0, -0.98]);
      for (let i = 1; i < 5; i++) for (const g of [-1, 1]) greenLeaf(k, 0.02, -i * 0.2, g * 0.3, -i * 0.2 - 0.13, 0.3, 2);
      greenLeaf(k, 0, -0.95, 0.04, -1.22, 0.3, 2);
    } else if (kind === 3) {
      for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.3, ex = Math.sin(a) * 0.9, ey = -Math.cos(a) * (0.95 - (i % 2) * 0.25); sketch(c, [0, 0, ex * 0.25, ey * 0.7, ex, ey, ex * 1.3, ey * 0.8]); }
    } else if (kind === 4) {
      const tips = [[-0.3, -0.95], [-0.02, -0.96], [0.22, -1], [0.4, -0.84]];
      sketch(c, [0, 0, 0.02, -0.3, 0, -0.5]); sketch(c, [0, -0.5, -0.15, -0.7, -0.3, -0.95]); sketch(c, [0, -0.5, 0.12, -0.72, 0.22, -1]);
      sketch(c, [-0.15, -0.7, -0.05, -0.85, -0.02, -0.96]); sketch(c, [0.12, -0.72, 0.3, -0.78, 0.4, -0.84]);
      if (k.season !== 'winter') for (const [tx, ty] of tips) greenLeaf(k, tx, ty, tx + tx * 0.35, ty - 0.14, 0.34, 1); // in winter the twig is bare
    } else {
      greenLeaf(k, 0, 0, -0.32, -0.62, 0.11, 0); greenLeaf(k, 0, 0, 0.27, -0.72, 0.11, 0); greenLeaf(k, 0, 0, 0.42, -0.36, 0.11, 0);
      sketch(c, [0, 0, 0.04, -0.5, -0.02, -0.86]); flower(k, 1, -0.02, -0.9, 0.14, 6, 1, !k.night);
    }
  }, rot, flip);
}

/** A Venus flytrap after the sketchbook's: two toothed heads with an eye each, on stems among curled tendrils.
 *  `gape` is how far each head's jaws stand open, 0 shut … 1 wide. */
/** The fly's luck, a round at a time. Each round the fly loops past and gets away, until round `FED`
 *  (about a minute in): then it is drawn in (`pull` 0…1) and the mouth shuts on it (`shut` 0…1)
 *  and stays shut, since digesting takes days. A new fly turns up later (`fly` 0…1) and loops past the shut mouth. */
export const ROUND = 26;
export const FED = 2;
export function meal(t: number): { pull: number; shut: number; fly: number } {
  const round = Math.floor(t / ROUND), q = t - round * ROUND, ramp = (from: number, to: number) => Math.min(1, Math.max(0, (q - from) / (to - from)));
  if (round < FED) return { pull: 0, shut: 0, fly: 1 };
  if (round > FED) return { pull: 0, shut: 1, fly: 1 };
  return { pull: q < 12 ? ramp(10, 12) : 0, shut: ramp(11.8, 12), fly: q < 12 ? 1 : ramp(23, 25) };
}

export const TRAP_HEADS = [{ x: -0.3, y: -1, rot: 0.55, flip: -1, s: 0.36 }, { x: 0.36, y: -0.7, rot: -0.35, flip: 1, s: 0.3 }];
export function flytrap(k: Kit, x: number, ground: number, H: number, gape: number[]) {
  const { c, pal } = k;
  at(c, x, ground, H, () => {
    for (const [ex, ey] of [[-0.5, -0.22], [-0.56, -0.52], [0.44, -0.18], [0.58, -0.44], [0.12, -0.5], [-0.12, -0.62]]) { sketch(c, [0, 0, ex * 0.5, ey * 0.35, ex, ey]); ring(c, ex + Math.sign(ex) * 0.045, ey - 0.03, 0.05, 1, 6.6); }
    TRAP_HEADS.forEach((hd, i) => {
      sketch(c, [0, 0, hd.x * 0.15, hd.y * 0.6, hd.x, hd.y]);
      at(c, hd.x, hd.y, hd.s, () => {
        for (const g of [-1, 1]) {
          c.save(); c.rotate(g * (0.05 + gape[i] * 0.5));
          const jaw = [0, 0, 0.22, g * 0.42, 0.8, g * 0.38, 1.05, 0];
          tint(c, [...jaw, 0.5, 0], pal.paper, 0.9, 0); tint(c, [...jaw, 0.5, 0], pal.moss, 0.4);
          if (gape[i] > 0.2) tint(c, [0.1, 0, 0.5, g * 0.1, 1, 0], POPPY, 0.35, 0); // the red of an open trap
          sketch(c, jaw);
          c.beginPath(); c.moveTo(0.1, 0); for (let j = 0; j < 6; j++) { c.lineTo(0.18 + j * 0.15, -g * 0.11); c.lineTo(0.25 + j * 0.15, 0); } c.stroke(); // teeth
          if (g < 0) { c.fillStyle = c.strokeStyle; dot(c, 0.42, -0.2, 0.05); }
          c.restore();
        }
      }, hd.rot, hd.flip);
    });
  });
}

/** A prickly pear: pads on pads, ticked with spines; its flower opens to the sun and shuts at night. */
export function cactus(k: Kit, x: number, ground: number, H: number, inBloom: boolean) {
  const { c, pal } = k;
  at(c, x, ground, H, () => {
    for (const [cx, cy, rx, ry, rot] of [[0, -0.33, 0.25, 0.34, 0], [-0.24, -0.74, 0.15, 0.2, -0.5], [0.2, -0.8, 0.16, 0.23, 0.35], [0.37, -0.42, 0.1, 0.13, 0.9]]) {
      wash(c, cx, cy, rx, ry, pal.paper, 0.92, rot, 0); wash(c, cx, cy, rx, ry, pal.moss, 0.34, rot);
      loop(c, cx, cy, rx, ry, rot);
      c.beginPath();
      for (let i = 0; i < 9; i++) { const a = i * 0.7 + rot, ex = Math.cos(a) * rx, ey = Math.sin(a) * ry, f = i % 3 ? 1 : 0.45; c.moveTo(cx + ex * f, cy + ey * f); c.lineTo(cx + ex * (f + 0.22) + 0.02, cy + ey * (f + 0.22) - 0.02); }
      c.stroke();
    }
    if (inBloom) flower(k, 0, 0.26, -1.0, 0.07, 5, 0.4, !k.night);
  });
}

/** Mushrooms, one unit of cap each: 0 fly agaric · 1 porcini · 2 chanterelle · 3 shaggy inkcap ·
 *  4 parasol · 5 morel · 6 a cluster of bonnets (they glow at night) · 7 puffball. */
export function shroom(k: Kit, kind: number, x: number, ground: number, s: number) {
  const { c, pal } = k;
  at(c, x, ground, s, () => {
    const stem = (wd: number, ht: number) => { wash(c, 0, -ht / 2, wd, ht / 2, CREAM, 0.8, 0, 0); for (const g of [-1, 1]) sketch(c, [g * wd * 1.15, 0, g * wd * 0.9, -ht * 0.5, g * wd, -ht]); };
    const body = (p: number[], col: string, a = 0.55) => { tint(c, p, pal.paper, 0.92, 0); tint(c, p, col, a); sketch(c, p, true); };
    const dome = (cy: number, rx: number, ry: number, col: string) => body([-rx, cy, -rx, cy, -rx * 0.95, cy - ry * 0.9, 0, cy - ry * 1.3, rx * 0.95, cy - ry * 0.9, rx, cy, rx, cy], col);
    if (kind === 0) {
      stem(0.15, 0.9); sketch(c, [-0.2, -0.56, 0, -0.5, 0.2, -0.56]); dome(-0.85, 0.72, 0.5, POPPY);
      for (const [dx, dy, r] of [[-0.3, -1.08, 0.08], [0.18, -1.2, 0.07], [0.42, -1, 0.06]]) { wash(c, dx, dy, r, r, CREAM, 1, 0, 0); ring(c, dx, dy, r); }
    } else if (kind === 1) {
      wash(c, 0, -0.3, 0.3, 0.34, CREAM, 0.85, 0, 0); loop(c, 0, -0.3, 0.3, 0.34); dome(-0.52, 0.72, 0.42, pal.soil);
    } else if (kind === 2) {
      body([-0.12, 0, -0.12, 0, -0.3, -0.6, -0.68, -1, -0.68, -1, -0.3, -1.12, 0, -0.98, 0.32, -0.88, 0.68, -1.05, 0.68, -1.05, 0.3, -0.6, 0.12, 0, 0.12, 0], pal.ochre, 0.6);
      for (const f of [-0.3, 0, 0.3]) sketch(c, [f * 0.3, -0.15, f * 1.5, -0.9]);
    } else if (kind === 3) {
      stem(0.09, 1); body([-0.3, -0.75, -0.3, -0.75, -0.34, -1.3, 0, -1.95, 0.34, -1.3, 0.3, -0.75, 0.3, -0.75], CREAM, 0.7);
      ticks(c, -0.16, -1.6, 0.18, -1.05, 5, 0.07, 0.1); ticks(c, -0.26, -0.75, 0.26, -0.75, 7, 0, 0.16); // shaggy scales, and the edge dripping to ink
    } else if (kind === 4) {
      stem(0.06, 1.7); sketch(c, [-0.14, -1.26, 0, -1.2, 0.14, -1.26]); dome(-1.68, 1, 0.26, CREAM); ring(c, 0, -2.02, 0.08);
      ticks(c, -0.7, -1.78, 0.7, -1.78, 6, 0.05, -0.05);
    } else if (kind === 5) { // the honeycomb of the morel on the sketchbook page
      stem(0.15, 0.55); body([-0.34, -0.5, -0.34, -0.5, -0.42, -1.1, 0, -1.62, 0.42, -1.1, 0.34, -0.5, 0.34, -0.5], pal.ochre, 0.5);
      for (const [dx, dy] of [[-0.16, -0.68], [0.14, -0.72], [0, -0.92], [-0.17, -1.12], [0.15, -1.14], [0, -1.36]]) ring(c, dx, dy, 0.1);
    } else if (kind === 6) {
      for (const [dx, ht] of [[-0.4, 0.9], [0, 1.3], [0.35, 0.7]]) {
        sketch(c, [dx * 0.4, 0, dx * 0.6, -ht * 0.5, dx, -ht]);
        if (k.night) wash(c, dx, -ht - 0.1, 0.5, 0.5, pal.pollen, 0.18 + 0.12 * Math.sin(k.t * 1.4 + dx * 7), 0, 0);
        dome(-ht, 0.2, 0.22, k.night ? pal.pollen : pal.soil);
      }
    } else {
      wash(c, 0, -0.42, 0.48, 0.44, pal.paper, 0.92, 0, 0); wash(c, 0, -0.42, 0.48, 0.44, CREAM, 0.6); loop(c, 0, -0.42, 0.48, 0.44); ring(c, 0, -0.84, 0.06);
      c.fillStyle = c.strokeStyle; for (const [dx, dy] of [[-0.18, -0.55], [0.14, -0.62], [0.04, -0.36], [-0.05, -0.22]]) dot(c, dx, dy, 0.03);
    }
  });
}

/** A cushion of moss: a wash of green under scribbled bumps. */
export function mossy(k: Kit, x: number, ground: number, r: number) {
  const { c, pal } = k;
  wash(c, x, ground - r * 0.25, r * 1.5, r * 0.5, pal.moss, 0.4);
  if (!k.lite) alpha(c, 0.8, () => cloud(c, x, ground, r * 1.4, r * 0.6, 5, Math.PI, TAU, 0.6));
}
