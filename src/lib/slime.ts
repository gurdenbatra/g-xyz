// A slime mould, after Jeff Jones's Physarum model (the one Sebastian Lague's Slime Simulation made famous).
// Many blind agents each smell the trail a little way ahead, to the left and to the right, turn toward the
// strongest, take a step, and leave some trail of their own. The trail spreads and fades, so a fog of agents
// gathers into veins that branch, join and move. Food leaves trail too, and the veins hold on to it.
// Everything is in grid cells.
export interface Pt { x: number; y: number }
export interface Slime { w: number; h: number; trail: Float32Array; next: Float32Array; x: Float32Array; y: Float32Array; a: Float32Array }

const TAU = Math.PI * 2;
const REACH = 5, SPREAD = 0.55, TURN = 0.45; // how far ahead it smells, how wide, how hard it turns
const LEAVE = 0.5, FOOD = 1.2, FADE = 0.9, BLUR = 0.2;
const RETURN = 0.006; // the share of agents that start again each tick

/** A new mould of `n` agents scattered over a `w` × `h` grid, facing every which way. */
export function seed(w: number, h: number, n: number, rand: () => number): Slime {
  const s: Slime = { w, h, trail: new Float32Array(w * h), next: new Float32Array(w * h), x: new Float32Array(n), y: new Float32Array(n), a: new Float32Array(n) };
  for (let i = 0; i < n; i++) { s.x[i] = 1 + rand() * (w - 2); s.y[i] = 1 + rand() * (h - 2); s.a[i] = rand() * TAU; }
  return s;
}

/** One tick. Changes `s` in place, on purpose: it runs thirty times a second and must not allocate. */
export function step(s: Slime, food: Pt[], rand: () => number): void {
  const { w, h, trail, next, x, y, a } = s;
  const smell = (px: number, py: number) => { const ix = px | 0, iy = py | 0; return ix < 0 || iy < 0 || ix >= w || iy >= h ? -1 : trail[iy * w + ix]; };
  for (let i = 0; i < x.length; i++) {
    const ahead = smell(x[i] + Math.cos(a[i]) * REACH, y[i] + Math.sin(a[i]) * REACH);
    const left = smell(x[i] + Math.cos(a[i] - SPREAD) * REACH, y[i] + Math.sin(a[i] - SPREAD) * REACH);
    const right = smell(x[i] + Math.cos(a[i] + SPREAD) * REACH, y[i] + Math.sin(a[i] + SPREAD) * REACH);
    if (ahead < left || ahead < right) a[i] += (left > right ? -1 : right > left ? 1 : rand() < 0.5 ? -1 : 1) * TURN;
    a[i] += (rand() - 0.5) * 0.25; // never perfectly sure
    const nx = x[i] + Math.cos(a[i]), ny = y[i] + Math.sin(a[i]);
    if (nx < 1 || ny < 1 || nx >= w - 1 || ny >= h - 1) { a[i] = rand() * TAU; continue; } // the edge of the dish: turn round
    x[i] = nx; y[i] = ny; trail[(ny | 0) * w + (nx | 0)] += LEAVE;
  }
  // A few agents each tick give up where they are and set out again from a meal: veins that lead nowhere thin out,
  // the ones between meals are kept fed, and every meal keeps sending feelers into the open.
  for (let k = 0; k < x.length * RETURN; k++) {
    const i = (rand() * x.length) | 0, p = food.length ? food[(rand() * food.length) | 0] : { x: rand() * w, y: rand() * h };
    if (p.x >= 1 && p.y >= 1 && p.x < w - 1 && p.y < h - 1) { x[i] = p.x; y[i] = p.y; a[i] = rand() * TAU; }
  }
  for (const p of food) {
    const fx = p.x | 0, fy = p.y | 0;
    if (fx < 1 || fy < 1 || fx >= w - 1 || fy >= h - 1) continue;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) trail[(fy + dy) * w + fx + dx] += FOOD;
  }
  // The trail spreads into its neighbours and fades.
  for (let j = 1; j < h - 1; j++) for (let i = 1, k = j * w + 1; i < w - 1; i++, k++) {
    const mean = (trail[k - w - 1] + trail[k - w] + trail[k - w + 1] + trail[k - 1] + trail[k] + trail[k + 1] + trail[k + w - 1] + trail[k + w] + trail[k + w + 1]) / 9;
    next[k] = (trail[k] + (mean - trail[k]) * BLUR) * FADE;
  }
  s.trail = next; s.next = trail;
}
