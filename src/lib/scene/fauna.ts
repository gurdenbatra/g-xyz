// Everyone who lives in the garden, redrawn from Gurden's sketchbook pages: the chubby
// striped bee, the bat with scalloped wings and the one asleep, the frog on its leaf,
// the ladybird, the grasshopper, the moth, the stag beetle, the centipede.
// Each drawing assumes the pencil is already in hand (strokeStyle and lineWidth set).
import { at, dot, face, leaf, loop, ring, sketch, ticks, tint, wash, POPPY, MALLOW, type Kit } from './pen';

/** A bee, facing right: striped and smiling. Its four wings are hooked in pairs, so from the side we see two. `flap` runs -1…1. */
export function bee(k: Kit, x: number, y: number, s: number, flap: number, flip = 1, rot = 0) {
  const { c, pal } = k;
  at(c, x, y, s, () => {
    for (const [wx, a] of [[-0.12, -1.95], [0.16, -1.2]]) {
      const b = a + flap * 0.45, ex = wx + Math.cos(b) * 0.8, ey = -0.3 + Math.sin(b) * 0.8;
      wash(c, (wx + ex) / 2, (ey - 0.3) / 2, 0.4, 0.22, pal.indigo, 0.14, b); leaf(c, wx, -0.3, ex, ey, 0.3, k.lite ? -1 : 2);
    }
    wash(c, 0, 0, 0.56, 0.38, pal.paper, 0.92, 0, 0); wash(c, 0, 0, 0.56, 0.38, pal.ochre, 0.85, 0, 0.5); loop(c, 0, 0, 0.56, 0.38);
    const lw = c.lineWidth; c.lineWidth = lw * 1.7;
    for (const sx of [-0.24, -0.02, 0.2]) { const f = Math.sqrt(1 - (sx / 0.56) ** 2) * 0.34; sketch(c, [sx, -f, sx + 0.05, 0, sx, f]); }
    c.lineWidth = lw;
    wash(c, 0.62, -0.02, 0.2, 0.2, pal.paper, 0.92, 0, 0); ring(c, 0.62, -0.02, 0.2); face(c, 0.65, -0.02, 0.2);
    sketch(c, [0.7, -0.2, 0.82, -0.44, 0.92, -0.4]); sketch(c, [0.58, -0.21, 0.62, -0.46, 0.73, -0.5]);
    sketch(c, [-0.56, 0, -0.74, 0.03]);
  }, rot, flip);
}

/** A butterfly: `open` 0…1 is how wide the wings stand. */
export function butterfly(k: Kit, x: number, y: number, s: number, open: number, col: string) {
  const { c } = k;
  at(c, x, y, s, () => {
    for (const g of [-1, 1]) {
      const o = g * open, up = [0, -0.1, o * 0.5, -1, o * 1.15, -0.85, o * 0.9, -0.05], low = [0, 0, o * 0.9, 0.15, o * 0.8, 0.8, o * 0.2, 0.62];
      tint(c, up, col, 0.55); tint(c, low, col, 0.4); sketch(c, up, true); sketch(c, low, true);
      if (!k.lite) ring(c, o * 0.72, -0.55, 0.14 * open);
      sketch(c, [0, -0.38, g * 0.16, -0.72, g * 0.27, -0.72]);
    }
    const lw = c.lineWidth; c.lineWidth = lw * 2; sketch(c, [0, -0.38, 0, 0.5]); c.lineWidth = lw;
  }, Math.sin(x * 0.02) * 0.3);
}

/** A moth, as on the insect page: wings held in a flat triangle, a fat striped body, feathered antennae. */
export function moth(k: Kit, x: number, y: number, s: number, open: number, rot = 0) {
  const { c, pal } = k;
  at(c, x, y, s, () => {
    for (const g of [-1, 1]) {
      const o = g * (0.55 + open * 0.45), wing = [0, -0.2, 0, -0.2, o * 1.05, -0.6, o * 1.2, 0.28, o * 0.3, 0.32];
      tint(c, wing, pal.soil, 0.4); sketch(c, wing, true); sketch(c, [o * 0.35, -0.28, o * 0.8, 0.26]);
      sketch(c, [g * 0.05, -0.38, g * 0.2, -0.75, g * 0.36, -0.82]); if (!k.lite) ticks(c, g * 0.12, -0.56, g * 0.33, -0.8, 3, g * 0.07, 0.05);
    }
    wash(c, 0, 0.25, 0.16, 0.42, pal.paper, 0.92, 0, 0); loop(c, 0, 0.25, 0.16, 0.42); ticks(c, -0.13, 0.08, -0.13, 0.52, 4, 0.26, 0.02);
    ring(c, 0, -0.28, 0.12);
  }, rot);
}

/** A dragonfly, seen from above, heading right. */
export function dragonfly(k: Kit, x: number, y: number, s: number, flap: number, rot = 0) {
  const { c, pal } = k;
  at(c, x, y, s, () => {
    for (const g of [-1, 1]) for (const [x0, x1] of [[0.3, 0.12], [0.12, -0.25]]) { wash(c, (x0 + x1) / 2, g * 0.45, 0.14, 0.45, pal.indigo, 0.18); leaf(c, x0, 0, x1, g * (0.9 + flap * 0.12), 0.17, -1); }
    wash(c, -0.3, 0, 0.75, 0.05, pal.indigo, 0.6, 0, 0.3);
    sketch(c, [-1.05, 0, 0.4, 0]); ticks(c, -0.9, -0.05, 0, -0.05, 5, 0, 0.1);
    ring(c, 0.5, -0.08, 0.1); ring(c, 0.5, 0.08, 0.1);
  }, rot);
}

/** A housefly: big hatched eyes, two veined wings. Flies are a small part of what a flytrap catches (mostly ants and spiders), but it takes them. */
export function housefly(k: Kit, x: number, y: number, s: number, flap: number, rot = 0) {
  const { c, pal } = k;
  at(c, x, y, s, () => {
    for (const g of [-1, 1]) leaf(c, 0.1, g * 0.15, -0.75, g * (0.55 + flap * 0.25), 0.3, k.lite ? -1 : 1);
    wash(c, 0, 0, 0.5, 0.3, pal.paper, 0.92, 0, 0); wash(c, 0, 0, 0.5, 0.3, pal.ink, 0.25); loop(c, 0, 0, 0.5, 0.3);
    for (const g of [-1, 1]) { wash(c, 0.5, g * 0.15, 0.15, 0.15, POPPY, 0.6, 0, 0.3); ring(c, 0.5, g * 0.15, 0.15); }
  }, rot);
}

/** A bat on the wing: arms, finger bones, a scalloped trailing edge. `f` runs -1…1 through a wingbeat. */
export function bat(k: Kit, x: number, y: number, s: number, f: number) {
  const { c, pal } = k;
  at(c, x, y, s, () => {
    for (const g of [-1, 1]) {
      const wrist = [g * 0.7, -0.42 - f * 0.3], tip = [g * 1.55, -0.12 - f * 0.6], a = [g * 1.02, 0.3 - f * 0.25], b = [g * 0.56, 0.38 - f * 0.1], end = [g * 0.12, 0.32];
      const wing = [g * 0.12, -0.05, ...wrist, ...tip, ...tip, (tip[0] + a[0]) / 2, (tip[1] + a[1]) / 2 - 0.2, ...a, ...a, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.18, ...b, ...b, (b[0] + end[0]) / 2, (b[1] + end[1]) / 2 - 0.16, ...end, ...end];
      tint(c, wing, pal.ink, 0.2, 0); sketch(c, wing);
      if (!k.lite) { sketch(c, [...wrist, ...a]); sketch(c, [...wrist, ...b]); }
      sketch(c, [g * 0.05, -0.28, g * 0.05, -0.28, g * 0.14, -0.5, g * 0.14, -0.5, g * 0.13, -0.22]); // an ear
    }
    wash(c, 0, 0.1, 0.14, 0.26, pal.paper, 0.9, 0, 0); loop(c, 0, 0.1, 0.14, 0.26);
    wash(c, 0, -0.18, 0.14, 0.14, pal.paper, 0.9, 0, 0); ring(c, 0, -0.18, 0.14); face(c, 0, -0.17, 0.14, false); dot(c, 0, -0.1, 0.025);
  });
}

/** A bat asleep, hanging by its feet from (x, y), wrapped in its wings. */
export function batAsleep(k: Kit, x: number, y: number, s: number) {
  const { c, pal } = k;
  at(c, x, y, s, () => {
    ticks(c, -0.08, 0, 0.08, 0, 2, 0, 0.16);
    wash(c, 0, 0.65, 0.3, 0.55, pal.paper, 0.9, 0, 0); wash(c, 0, 0.65, 0.3, 0.55, pal.ink, 0.22);
    leaf(c, 0, 0.12, 0, 1.2, 0.3, -1); sketch(c, [-0.2, 0.35, 0.08, 0.7, -0.02, 1.1]); // the fold of a wing across the body
    wash(c, 0, 1.25, 0.18, 0.18, pal.paper, 0.9, 0, 0); ring(c, 0, 1.25, 0.18);
    for (const g of [-1, 1]) { sketch(c, [g * 0.07, 1.4, g * 0.07, 1.4, g * 0.17, 1.62, g * 0.17, 1.62, g * 0.16, 1.34]); c.beginPath(); c.arc(g * 0.07, 1.22, 0.045, 0.3, 2.8); c.stroke(); }
  });
}

/** An Indian paradise flycatcher (the rufous male), perched facing right: a glossy black crested head,
 *  a blue ring round the eye, and two tail ribbons about half as long again as its body that ripple as it sits. `sway` (the wind) bends them. */
export function flycatcher(k: Kit, x: number, y: number, s: number, flip = 1, sway = 0) {
  const { c, pal } = k, RUFOUS = '#A8552F';
  at(c, x, y, s, () => {
    ticks(c, -0.1, 0.65, 0.25, 0.65, 2, 0.05, 0.5);
    for (const d of [0, 1]) { // two ribbons, each rippling on its own beat, so they part and cross as they stream
      const r: number[] = [];
      for (let j = 0; j <= 8; j++) { const v = j / 8; r.push(-0.75 + d * 0.2 - v * (1.1 - d * 0.9) + Math.sin(k.t * 2.6 - v * 5 + d * 2.1) * v * 0.7 + sway * v * v, 0.2 + v * (3.5 - d * 0.4)); }
      marker(c, r, RUFOUS); sketch(c, r);
    }
    wash(c, 0, 0, 1, 0.72, pal.paper, 0.92, -0.2, 0); wash(c, 0, 0, 1, 0.72, RUFOUS, 0.6, -0.2); loop(c, 0, 0, 1, 0.72, -0.2);
    const crest = [0.55, -1.02, 0.55, -1.02, 0.1, -1.5, 0.1, -1.5, 0.9, -1.13];
    tint(c, crest, pal.ink, 0.75, 0); sketch(c, crest);
    wash(c, 0.85, -0.72, 0.42, 0.42, pal.paper, 0.92, 0, 0); wash(c, 0.85, -0.72, 0.42, 0.42, pal.ink, 0.75, 0, 0); ring(c, 0.85, -0.72, 0.42);
    const beak = [1.23, -0.84, 1.23, -0.84, 1.58, -0.72, 1.58, -0.72, 1.21, -0.62, 1.21, -0.62];
    tint(c, beak, pal.indigo, 0.8, 0); sketch(c, beak, true);
    wash(c, 0.98, -0.8, 0.13, 0.13, pal.indigo, 0.95, 0, 0); wash(c, 0.98, -0.8, 0.07, 0.07, pal.paper, 1, 0, 0);
    leaf(c, 0.3, -0.1, -0.7, 0.25, 0.3, k.lite ? -1 : 1);
  }, 0, flip);
}
/** A line gone over in marker, so a ribbon reads as coloured. */
const marker = (c: Kit['c'], p: number[], col: string) => { c.save(); c.strokeStyle = col; c.globalAlpha *= 0.55; c.lineWidth *= 3.4; sketch(c, p); c.restore(); };

/** A purple sunbird facing right: small, glossy, with a long down-curved bill. In flight its wings blur (`flap` runs -1…1);
 *  `perched`, they fold and its feet grip. */
export function sunbird(k: Kit, x: number, y: number, s: number, flap: number, flip = 1, rot = 0, perched = false) {
  const { c, pal } = k;
  at(c, x, y, s, () => {
    if (!perched) for (const a of [-2.2, -1.5]) { const b = a + flap * 0.5; leaf(c, -0.05, -0.2, -0.05 + Math.cos(b) * 1.05, -0.2 + Math.sin(b) * 1.05, 0.26, -1); } // wings, a blur
    sketch(c, [-0.5, 0.25, -1, 0.6]); sketch(c, [-0.45, 0.32, -0.85, 0.8]); // a short tail
    wash(c, 0, 0, 0.66, 0.44, pal.paper, 0.92, -0.5, 0); wash(c, 0, 0, 0.66, 0.44, pal.indigo, 0.7, -0.5, 0.4); wash(c, 0.1, 0.08, 0.4, 0.26, MALLOW, 0.6, -0.5); loop(c, 0, 0, 0.66, 0.44, -0.5);
    wash(c, 0.55, -0.5, 0.3, 0.3, pal.paper, 0.92, 0, 0); wash(c, 0.55, -0.5, 0.3, 0.3, pal.indigo, 0.75, 0, 0.3); ring(c, 0.55, -0.5, 0.3);
    const lw = c.lineWidth; c.lineWidth = lw * 1.5; sketch(c, [0.82, -0.56, 1.3, -0.62, 1.68, -0.3]); c.lineWidth = lw; // the bill
    wash(c, 0.63, -0.56, 0.06, 0.06, pal.paper, 1, 0, 0); wash(c, -0.1, -0.05, 0.09, 0.09, pal.ochre, 0.9, 0, 0); // an eye, and the yellow tuft under the wing
    if (perched) { leaf(c, 0.2, -0.15, -0.7, 0.2, 0.3, -1); sketch(c, [-0.05, 0.4, 0, 0.66]); sketch(c, [0.12, 0.38, 0.2, 0.64]); } // wing folded, feet on the stalk
  }, rot, flip);
}

/** Fireflies keeping time, after Nicky Case's Fireflies: each carries a clock (`ph` 0…1) and flashes when it
 *  comes round. Seeing a flash nudges every other clock on, the more the nearer it is to flashing itself,
 *  so a field that starts out of step ends up flashing as one. Returns the clocks `dt` seconds later. */
export function blink(clocks: number[], dt: number, every = 2.4, nudge = 0.12): number[] {
  let next = clocks.map((ph) => ph + dt / every);
  const fired = next.filter((ph) => ph >= 1).length;
  if (fired) next = next.map((ph) => (ph >= 1 ? ph : Math.min(1, ph + nudge * ph * fired)));
  return next.map((ph) => (ph >= 1 ? 0 : ph));
}

/** An owl, awake: two round eyes that blink now and then, ear tufts, a ticked chest. */
export function owl(k: Kit, x: number, y: number, s: number) {
  const { c, pal } = k, blink = Math.sin(k.t * 0.9 + x) > 0.96;
  at(c, x, y, s, () => {
    wash(c, 0, 0, 0.6, 0.92, pal.paper, 0.92, 0, 0); wash(c, 0, 0, 0.6, 0.92, pal.soil, 0.45); loop(c, 0, 0, 0.6, 0.92);
    for (const g of [-1, 1]) {
      sketch(c, [g * 0.5, -0.72, g * 0.5, -0.72, g * 0.46, -1.12, g * 0.46, -1.12, g * 0.2, -0.86]);
      if (blink) { sketch(c, [g * 0.08, -0.4, g * 0.4, -0.4]); continue; }
      wash(c, g * 0.24, -0.4, 0.2, 0.2, pal.pollen, 0.7, 0, 0); ring(c, g * 0.24, -0.4, 0.2); c.fillStyle = c.strokeStyle; dot(c, g * 0.24, -0.4, 0.08);
    }
    sketch(c, [-0.07, -0.22, -0.07, -0.22, 0, -0.06, 0, -0.06, 0.07, -0.22]);
    ticks(c, -0.26, 0.12, 0.26, 0.12, 4, 0, 0.12); ticks(c, -0.16, 0.4, 0.16, 0.4, 3, 0, 0.12); ticks(c, -0.2, 0.9, 0.2, 0.9, 2, 0, 0.14);
  });
}

/** A ladybird from above, heading up the page: spots, a seam, short feelers. */
export function ladybird(k: Kit, x: number, y: number, s: number, rot = 0) {
  const { c, pal } = k;
  at(c, x, y, s, () => {
    ticks(c, -0.75, -0.4, -0.75, 0.5, 3, -0.4, 0.1); ticks(c, 0.75, -0.4, 0.75, 0.5, 3, 0.4, 0.1);
    wash(c, 0, -0.85, 0.42, 0.35, pal.ink, 0.6, 0, 0); sketch(c, [-0.2, -1.1, -0.38, -1.5]); sketch(c, [0.2, -1.1, 0.38, -1.5]);
    wash(c, 0, 0, 0.8, 1, pal.paper, 0.92, 0, 0); wash(c, 0, 0, 0.8, 1, POPPY, 0.85, 0, 0.4); loop(c, 0, 0, 0.8, 1); sketch(c, [0, -0.95, 0, 1]);
    c.fillStyle = c.strokeStyle; for (const g of [-1, 1]) { dot(c, g * 0.38, -0.35, 0.14); dot(c, g * 0.45, 0.3, 0.13); dot(c, g * 0.2, 0.7, 0.1); }
  }, rot);
}

/** A frog from above, as it sits on its leaf: toe pads, eye bumps. `call` 0…1 swells the throat at night. */
export function frog(k: Kit, x: number, y: number, s: number, call: number, awake: boolean) {
  const { c, pal } = k;
  at(c, x, y, s, () => {
    c.fillStyle = c.strokeStyle;
    for (const g of [-1, 1]) {
      sketch(c, [g * 0.6, 0.5, g * 1.3, 0.3, g * 1.15, 0.95, g * 0.7, 1]); ticks(c, g * 0.6, 1, g * 0.8, 1.05, 3, g * 0.1, 0.18);
      sketch(c, [g * 0.6, -0.4, g * 1.1, -0.7, g * 1, -1.05]); dot(c, g * 1, -1.08, 0.06); dot(c, g * 1.12, -1, 0.06);
    }
    if (call > 0.05) { wash(c, 0, -1.05, 0.34 * call, 0.3 * call, pal.pollen, 0.5, 0, 0); ring(c, 0, -1.05, 0.32 * call); }
    wash(c, 0, 0, 0.75, 1, pal.paper, 0.92, 0, 0); wash(c, 0, 0, 0.75, 1, pal.moss, 0.6); loop(c, 0, 0, 0.75, 1);
    for (const g of [-1, 1]) {
      wash(c, g * 0.4, -0.85, 0.24, 0.24, pal.paper, 0.92, 0, 0); ring(c, g * 0.4, -0.85, 0.24);
      if (awake) dot(c, g * 0.4, -0.88, 0.1); else sketch(c, [g * 0.26, -0.84, g * 0.54, -0.84]);
    }
    if (!k.lite) ticks(c, -0.25, 0.1, 0.3, 0.5, 3, 0.1, 0.06);
  });
}

/** A grasshopper in profile, facing right: short feelers (long ones would make it a bush-cricket), a hind leg folded up past a round knee. */
export function grasshopper(k: Kit, x: number, y: number, s: number, flip = 1, rot = 0) {
  const { c, pal } = k;
  at(c, x, y, s, () => {
    wash(c, -0.2, -0.05, 0.8, 0.2, pal.pollen, 0.6); leaf(c, -1, 0, 0.6, -0.1, 0.16, -1); ticks(c, -0.8, -0.1, -0.1, -0.14, 5, 0, 0.16);
    wash(c, 0.75, -0.2, 0.22, 0.22, pal.paper, 0.92, 0, 0); ring(c, 0.75, -0.2, 0.22); c.fillStyle = c.strokeStyle; dot(c, 0.82, -0.26, 0.06);
    sketch(c, [0.8, -0.4, 1, -0.7, 1.25, -0.8]); sketch(c, [0.85, -0.38, 1.1, -0.6, 1.32, -0.58]);
    leaf(c, -0.2, -0.05, -0.9, -0.85, 0.14, -1); ring(c, -0.94, -0.9, 0.09); sketch(c, [-0.98, -0.82, -1.1, 0.4, -1.3, 0.48]);
    sketch(c, [0.4, 0, 0.5, 0.3, 0.7, 0.48]); sketch(c, [0.1, 0.05, 0.15, 0.35, 0.32, 0.48]);
  }, rot, flip);
}

/** A stag beetle from above, heading up the page: striped wing cases, jaws that open and shut. */
export function beetle(k: Kit, x: number, y: number, s: number, rot = 0) {
  const { c, pal } = k, bite = 0.25 * Math.sin(k.t * 1.5);
  at(c, x, y, s, () => {
    for (const g of [-1, 1]) {
      for (const ly of [-0.55, 0, 0.6]) sketch(c, [g * 0.45, ly, g * 1, ly - 0.2 + Math.sin(k.t * 7 + ly * 5 + g) * 0.08, g * 1.25, ly + 0.28]);
      sketch(c, [g * 0.15, -1.15, g * (0.55 + bite), -1.65, g * (0.12 + bite), -1.82]); sketch(c, [g * (0.42 + bite), -1.5, g * (0.25 + bite), -1.5]);
    }
    wash(c, 0, 0.3, 0.55, 0.8, pal.paper, 0.92, 0, 0); wash(c, 0, 0.3, 0.55, 0.8, pal.soil, 0.45); // dark chestnut, by day or night loop(c, 0, 0.3, 0.55, 0.8); sketch(c, [0, -0.45, 0, 1.1]);
    if (!k.lite) for (const g of [-1, 1]) ticks(c, g * 0.22, -0.2, g * 0.22, 0.8, 4, g * 0.14, 0.08);
    wash(c, 0, -0.65, 0.45, 0.25, pal.paper, 0.92, 0, 0); loop(c, 0, -0.65, 0.45, 0.25);
    wash(c, 0, -1, 0.28, 0.18, pal.paper, 0.92, 0, 0); loop(c, 0, -1, 0.28, 0.18);
  }, rot);
}

/** A centipede walking left along the ground from its head at (x, y): segments, a leg pair each, a forked tail. */
export function centipede(k: Kit, x: number, y: number, s: number) {
  const { c, pal } = k, n = k.lite ? 8 : 13, at2 = (i: number): [number, number] => [x + i * s * 1.5, y + Math.sin(i * 0.7 - k.t * 5) * s * 0.7];
  c.beginPath();
  for (let i = 1; i <= n; i++) { const [px, py] = at2(i), step = Math.sin(k.t * 9 + i * 1.3) * s * 0.6; c.moveTo(px + step, py - s * 2); c.lineTo(px, py); c.lineTo(px - step, py + s * 2); }
  const [tx, ty] = at2(n); c.moveTo(tx, ty); c.lineTo(tx + s * 2.5, ty - s * 1.2); c.moveTo(tx, ty); c.lineTo(tx + s * 2.5, ty + s * 1.2);
  c.stroke();
  for (let i = n; i >= 0; i--) { const [px, py] = at2(i), r = i ? s : s * 1.3; wash(c, px, py, r, r, pal.paper, 0.92, 0, 0); wash(c, px, py, r, r, pal.soil, 0.45, 0, 0.3); ring(c, px, py, r); }
  const [hx, hy] = at2(0);
  sketch(c, [hx - s, hy - s * 0.5, hx - s * 2.6, hy - s * 2, hx - s * 3.4, hy - s * 1.4]); sketch(c, [hx - s, hy + s * 0.3, hx - s * 2.8, hy + s * 0.2, hx - s * 3.4, hy + s * 1.2]);
  c.fillStyle = c.strokeStyle; dot(c, hx - s * 0.5, hy - s * 0.3, s * 0.22);
}

/** A snail heading right: a shell wound twice, eyes out on stalks. */
export function snail(k: Kit, x: number, y: number, s: number) {
  const { c, pal } = k;
  at(c, x, y, s, () => {
    const foot = [-1.3, 1, -1.3, 1, 1.2, 1, 1.75, 0.75, 1.8, 0.15, 1.45, 0.3, 1.1, 0.62, -0.6, 0.7];
    tint(c, foot, pal.ochre, 0.55); sketch(c, foot, true);
    for (const [ex, ey, bx] of [[1.95, -0.35, 1.75], [1.55, -0.42, 1.6]]) { sketch(c, [bx, 0.25, ex, ey]); c.fillStyle = c.strokeStyle; dot(c, ex, ey, 0.07); }
    wash(c, 0, 0, 1, 1, pal.paper, 0.92, 0, 0); wash(c, 0, 0, 1, 1, pal.soil, 0.5); ring(c, 0, 0, 1); ring(c, 0.1, 0.1, 0.62, 0.4, 5.4); ring(c, 0.15, 0.15, 0.28, 1.2, 5.6);
  });
}

/** A caterpillar inching right: each hump starts at the tail and travels up to the head, the way caterpillars crawl. */
export function caterpillar(k: Kit, x: number, y: number, s: number) {
  const { c, pal } = k;
  for (let i = 0; i < 6; i++) {
    const px = x + i * s * 1.5, py = y - Math.max(0, Math.sin(k.t * 4 - i * 0.9)) * s;
    wash(c, px, py, s, s, pal.paper, 0.92, 0, 0); wash(c, px, py, s, s, pal.pollen, 0.75, 0, 0.3); ring(c, px, py, s);
    if (i === 5) { face(c, px + s * 0.15, py, s); sketch(c, [px, py - s, px + s * 0.3, py - s * 1.9]); sketch(c, [px + s * 0.5, py - s * 0.9, px + s * 1.1, py - s * 1.7]); }
  }
}

/** A spider hanging from its thread: an abdomen above, eight bent legs from the front part, two big eyes of its eight. */
export function spider(k: Kit, x: number, y: number, s: number) {
  const { c, pal } = k;
  at(c, x, y, s, () => {
    wash(c, 0, -1.05, 0.7, 0.8, pal.paper, 0.92, 0, 0); wash(c, 0, -1.05, 0.7, 0.8, pal.ink, 0.3); loop(c, 0, -1.05, 0.7, 0.8);
    for (const g of [-1, 1]) for (let i = 0; i < 4; i++) sketch(c, [0, 0, g * 1.1, -0.9 + i * 0.45, g * (1.9 - (i % 2) * 0.2), -0.3 + i * 0.55]);
    wash(c, 0, 0, 0.62, 0.7, pal.paper, 0.92, 0, 0); wash(c, 0, 0, 0.62, 0.7, pal.ink, 0.3); loop(c, 0, 0, 0.62, 0.7); face(c, 0, 0.2, 0.5, false);
  });
}
