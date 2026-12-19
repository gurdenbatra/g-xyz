// The light under the microscope: one small fragment shader on its own canvas,
// behind the drawing. It adds what ink and type cannot: a glow around the sun or
// moon, damp patches in the mycelium, sediment in the strata, static among the
// spores, and the darkened rim of an eyepiece that tightens while the focus moves.
//
// Kept cheap on purpose: raw WebGL (no library), one draw call, two noise
// lookups at most per pixel, rendered at half resolution and stretched.
// If WebGL is missing the site simply goes without it.

const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';

const FRAG = `
precision mediump float;
uniform vec2 r, sun;          // canvas size and sun position, in canvas pixels
uniform float t, p, night;    // seconds, focused depth 0…4, 0 day … 1 night

float hash(vec2 v) { return fract(sin(dot(v, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 v) {
  vec2 i = floor(v), f = fract(v);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y);
}
float at(float d) { return max(0., 1. - abs(p - d) * 1.7); } // how much depth d is in focus

void main() {
  float m = min(r.x, r.y);
  vec2 q = (gl_FragCoord.xy - .5 * r) / m;
  vec3 soil = mix(vec3(.54, .31, .18), vec3(.79, .63, .43), night);
  vec4 o = vec4(0.); // premultiplied

  // x1: light pooling around the sun (ochre) or moon (pale green)
  float glow = exp(-length(gl_FragCoord.xy - sun) / m * 4.5) * at(0.);
  o += vec4(mix(vec3(.85, .66, .34), vec3(.82, .88, .54), night), 1.) * glow * mix(.5, .22, night);

  // x100: damp patches creeping through the soil
  float damp = noise(q * 3. + noise(q * 2. + t * .04) * 1.6);
  o += vec4(soil, 1.) * smoothstep(.45, .85, damp) * .13 * at(2.);

  // x1,000: sediment, stretched sideways and gently folded
  float bed = noise(vec2(q.x * 1.3, q.y * 16. + noise(q * 1.5) * 2.5));
  o += vec4(soil, 1.) * smoothstep(.35, .9, bed) * .14 * at(3.);

  // x10,000: static, the eternal noise, in drifting clouds
  float grain = hash(floor(gl_FragCoord.xy) + floor(t * 14.) * 7.3);
  o += vec4(vec3(night), 1.) * step(.55, grain) * (.02 + .08 * noise(q * 2.2 + t * .12)) * at(4.);

  // The eyepiece: a dark rim, closing in while the focus is between depths
  float racking = 1. - abs(fract(p) - .5) * 2.;
  float rim = smoothstep(.62 - .2 * racking, 1.15, length(q) * 1.25);
  float dark = rim * (.14 + .18 * racking);
  o = o * (1. - dark) + vec4(mix(vec3(.17, .22, .16), vec3(0.), night) , 1.) * dark;

  gl_FragColor = o;
}`;

/** Sets the shader up on `canvas`. Returns a draw function, or null without WebGL. */
export function createLens(canvas: HTMLCanvasElement): ((t: number, p: number, night: number, sunX: number, sunY: number) => void) | null {
  const gl = canvas.getContext('webgl', { antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const prog = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src); gl.compileShader(sh); gl.attachShader(prog, sh);
  }
  gl.bindAttribLocation(prog, 0, 'a');
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null; // a driver that rejects the shader: go without
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); // one triangle covers the screen
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const u = Object.fromEntries(['r', 'sun', 't', 'p', 'night'].map((n) => [n, gl.getUniformLocation(prog, n)]));
  const SCALE = 0.5;
  canvas.dataset.lens = 'on';

  return (t, p, night, sunX, sunY) => {
    const w = Math.round(canvas.clientWidth * SCALE), h = Math.round(canvas.clientHeight * SCALE);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
    gl.uniform2f(u.r, w, h);
    gl.uniform2f(u.sun, sunX * SCALE, h - sunY * SCALE); // GL counts pixels from the bottom
    gl.uniform1f(u.t, t % 3600); gl.uniform1f(u.p, p); gl.uniform1f(u.night, night);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
