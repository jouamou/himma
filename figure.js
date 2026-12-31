// The coach in 3D: a round, white, faceless figure in a loose training tunic with a pointed hood. No face is ever drawn; mood shows in how it moves and in the marks around its head.
// Head, hood, hands, shoes and outfits are modelled in Blender (tools/parts.py, parts.js); limbs and clothes are swept here every frame, so they bend softly and never change length.
// Space: x forward, y up from the floor, z to the coach's right. A side pose and a front pose live in the same space, so any position can move into any other.
import { PARTS, DATA } from './parts.js';
const TO = 44, L1 = 22, L2 = 24, LG = 28, PI = Math.PI, RAD = PI / 180;
const { sin, cos, min, max, abs, hypot, sqrt } = Math, lerp = (a, b, k) => a + (b - a) * k, clamp = (x, a = 0, b = 1) => min(b, max(a, x)), smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, mixv = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)], spin = (v, ax, a) => add(add([v[0] * cos(a), v[1] * cos(a), v[2] * cos(a)], cross(ax, v), sin(a)), ax, dot(ax, v) * (1 - cos(a)));

// ---------- poses ----------
export function mix(A, B, k) {
  const v = (a, b) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)], n = q => lerp(A[q] || 0, B[q] || 0, k);
  return { p: v(A.p, B.p), t: n('t'), c: n('c'), hd: n('hd'), tw: n('tw'), H: A.H.map((h, i) => v(h, B.H[i])), F: A.F.map((h, i) => v(h, B.F[i])), up: A.up };
}
// phase 0 to 1 is one full rep: there and back, or once around for loops. Slow moves lower with control, hold a moment, and come back a little faster.
export function poseAt(ex, phase) {
  const P = ex.pose, n = P.length, x1 = ((phase % 1) + 1) % 1; if (n < 2) return P[0];
  if (n === 2 && !ex.loop && (ex.spr || 4) >= 2.2) return mix(P[0], P[1], x1 < .46 ? smooth(x1 / .46) : x1 < .54 ? 1 : x1 < .92 ? 1 - smooth((x1 - .54) / .38) : 0);
  const path = ex.loop ? [...P, P[0]] : [...P, ...P.slice(1, -1).reverse(), P[0]], x = x1 * (path.length - 1), i = Math.floor(x);
  return mix(path[i], path[i + 1], ex.loop ? x - i : smooth(x - i));
}
// back, chest, belly and limbs: [shoulder, chest w f b, waist w f b, hip w f b, arm, leg]
const BUILD = { slim: [13, [13, 9.4, 8.4], [12, 9.6, 8], [12.6, 9.4, 9.4], .98, .96], athletic: [17, [18, 13, 11], [13.6, 10.6, 8.8], [13.6, 10, 10.4], 1.24, 1.1], belly: [15, [16, 13, 11], [19, 20.5, 11.6], [16, 14, 12.4], 1.12, 1.1], heavy: [17.4, [20, 16.4, 13.6], [24.5, 24.5, 15.4], [21, 18.4, 16.4], 1.34, 1.32] };
let look = { gear: 0, shape: 'belly', sex: 'm' }; export const dress = (gear, shape, sex) => { look = { gear, shape: shape || 'belly', sex: sex || 'm' }; }; // gear is earned, see RANKS in coach.js
const FLOOR = 143, YAW = { wall: 12, desk: 26, table: 22, bench: 26, chair: 34 };
function solve(ex, phase, o) { // a drawn pose becomes a pose in space
  const q = poseAt(ex, phase), fr = ex.front, B = BUILD[o.shape] || BUILD.belly, sw = B[0] + 2.4, hw = B[3][0] * .46, one = ex.one && ex.pose[0].H[0][0] === ex.pose[0].H[1][0], flip = o.mirror && !ex.pose[0].tw && !ex.pose.at(-1).tw;
  const y = v => FLOOR - v, lying = q.t < -60, bob = ex.pat === 'cardio' || ex.pat === 'warm' ? ((ex.spr || 4) < 2 && q.t < 40 ? abs(sin(phase * 2 * PI)) * 1.5 : 0) : 0;
  const S0 = [q.p[0] + sin(q.t * RAD) * (TO - 5), q.p[1] - cos(q.t * RAD) * (TO - 5)];
  const pt = (h, i, z) => fr ? [i < 2 && ex.reach || 0, y(h[1]), -(h[0] - 100) + (i < 2 ? (h[0] < 100 ? 1 : -1) * (sw - 11) * .9 : 0)] : [h[0] - 100, y(h[1]), z];
  const hint = (a, b, s, i, arm) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = hypot(dx, dy) || 1; return fr ? unit(arm ? [-.15, -.6, i ? -1 : 1] : [1, s * dx / d * .2, -s * dy / d * .25]) : unit([s * dy / d, s * dx / d, (i ? -1 : 1) * (arm ? (lying ? .9 : .38) : .16)]); };
  const r = {
    p: [fr ? 0 : q.p[0] - 100, y(q.p[1]) + bob, fr ? -(q.p[0] - 100) : 0], t: fr ? 0 : q.t, roll: fr ? q.t : 0, c: q.c || 0, hd: q.hd || 0, tw: q.tw || 0, up: q.up ? 1 : 0, yaw: fr ? 76 : YAW[ex.prop] ?? 34,
    H: q.H.map((h, i) => { const s = i ? -1 : 1, down = h[1] > 128 && !lying; return pt(h, i, q.tw ? 0 : s * (one ? 3 : ex.id === 'box' ? 7 : down ? sw + 3 : sw)); }), F: q.F.map((h, i) => pt(h, 2, (i ? -1 : 1) * (q.tw > 60 ? 3 : ex.id === 'fig4' ? (i ? 8 : -4) : hw + .8))),
    eh: q.H.map((h, i) => hint(fr ? [100 + (i ? 1 : -1) * 13, q.p[1] - 39] : S0, h, fr ? (i ? 1 : -1) : -1, i, 1)), kh: q.F.map((h, i) => hint(q.p, h, fr ? (i ? 1 : -1) : 1, i, 0)),
  };
  if (ex.loop) { const s = add(r.p, [0, TO - 5, 0]); r.H = r.H.map(h => { const d = unit([h[0] - s[0], h[1] - s[1], 0]); return [s[0] + d[0] * 44, s[1] + d[1] * 44, h[2]]; }); }
  if (flip) { const m = v => [v[0], v[1], -v[2]]; for (const k of ['H', 'F', 'eh', 'kh']) r[k] = [m(r[k][1]), m(r[k][0])]; r.p = m(r.p); r.roll *= -1; }
  return r;
}
function between(A, B, k) { const o = {}; for (const q of ['t', 'roll', 'c', 'hd', 'tw', 'up', 'yaw']) o[q] = lerp(A[q], B[q], k); o.p = mixv(A.p, B.p, k); for (const q of ['H', 'F', 'eh', 'kh']) o[q] = A[q].map((v, i) => mixv(v, B[q][i], k)); return o; }

// ---------- one mesh, rebuilt every frame ----------
const VX = new Float32Array(16000 * 10), IX = new Uint16Array(80000); let vn = 0, xn = 0;
const SKIN = 0, SHIRT = 1, PANTS = 2, SHOE = 3, SOLE = 4, GOLD = 5, DARK = 6, METAL = 7, WHITE = 8, WOOD = 9, MAT = 10, WALL = 11, CAPE = 12;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), GLOSS = [0, 0, 0, .1, 0, .12, .4, .5, 0, .06, 0, 0, .02];
const BASE = ['#FFFDF8', '#F4B63C', '#2F5062', '#2E9A94', '#FFFFFF', '#F2B93B', '#22303A', '#B9C6CB', '#FFFFFF', '#C79A6B', '#8FC4BC', '#DCE7E5', '#25808A'].map(hex); let K = BASE; const dark = matchMedia('(prefers-color-scheme: dark)'), NIGHT = hex('#587186');
const vert = (p, n, c, g) => { const o = vn * 10; VX[o] = p[0]; VX[o + 1] = p[1]; VX[o + 2] = p[2]; VX[o + 3] = n[0]; VX[o + 4] = n[1]; VX[o + 5] = n[2]; VX[o + 6] = c[0]; VX[o + 7] = c[1]; VX[o + 8] = c[2]; VX[o + 9] = g; return vn++; };
const tri = (a, b, c) => { IX[xn++] = a; IX[xn++] = b; IX[xn++] = c; };
function grid(rows, m, wrap = true, out = 1, col = K[m], g = GLOSS[m]) { // rows of points become a smooth skin
  const R = rows.length, N = rows[0].length, s = vn;
  for (let i = 0; i < R; i++) for (let j = 0; j < N; j++) {
    const a = rows[max(0, i - 1)][j], b = rows[min(R - 1, i + 1)][j], c = rows[i][wrap ? (j + N - 1) % N : max(0, j - 1)], d = rows[i][wrap ? (j + 1) % N : min(N - 1, j + 1)], n = unit(cross(sub(d, c), sub(b, a)));
    vert(rows[i][j], out > 0 ? n : [-n[0], -n[1], -n[2]], col, g);
  }
  for (let i = 0; i < R - 1; i++) for (let j = 0; j < (wrap ? N : N - 1); j++) { const a = s + i * N + j, b = s + i * N + (j + 1) % N; tri(a, b, a + N); tri(b, b + N, a + N); }
}
const RN = 14, CS = Array.from({ length: RN }, (_, i) => [cos(i / RN * 2 * PI), sin(i / RN * 2 * PI)]);
function limb(a, j, b, hint, bands) { // bands: [material, [place 0 to 2, radius], ...]; 1 is the elbow or the knee
  const A = unit(sub(j, a)), N = unit(cross(unit(sub(b, a)), hint)), cut = .3, seg = (s) => s < 1 ? mixv(a, j, s) : mixv(j, b, s - 1), C = unit(sub(b, j)), P0 = seg(1 - cut), P1 = seg(1 + cut);
  const at = s => { if (s <= 1 - cut) return [add(a, sub(j, a), s), A]; if (s >= 1 + cut) return [add(j, sub(b, j), s - 1), C]; const k = (s - 1 + cut) / (2 * cut); return [mixv(mixv(P0, j, k), mixv(j, P1, k), k), unit(mixv(A, C, k))]; };
  for (const [m, ...pr] of bands) grid(pr.map(([s, r]) => { const [p, T] = at(s), X = unit(cross(T, N)); return CS.map(([c, d]) => add(add(p, X, c * r), N, d * r)); }), m, true, -1);
}
function bead(c, r, m, X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1]) { // a small ellipsoid
  const R = 7, N = 10, s = vn; for (let i = 0; i <= R; i++) for (let j = 0; j < N; j++) { const t = i / R * PI, f = j / N * 2 * PI, q = [sin(t) * cos(f), cos(t), sin(t) * sin(f)], n = unit(add(add([X[0] * q[0] / r[0], X[1] * q[0] / r[0], X[2] * q[0] / r[0]], Y, q[1] / r[1]), Z, q[2] / r[2])); vert(add(add(add(c, X, q[0] * r[0]), Y, q[1] * r[1]), Z, q[2] * r[2]), n, K[m], GLOSS[m]); }
  for (let i = 0; i < R; i++) for (let j = 0; j < N; j++) { const a = s + i * N + j, b = s + i * N + (j + 1) % N; tri(a, a + N, b); tri(b, a + N, b + N); }
}
function tube(pts, r, m) { const n = pts.length - 1; grid(pts.map((p, i) => { const T = unit(sub(pts[min(n, i + 1)], pts[max(0, i - 1)])), X = unit(cross(T, abs(T[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), Y = cross(T, X), q = i === 0 || i === n ? r * .45 : r; return CS.filter((_, k) => k % 2 === 0).map(([c, s]) => add(add(p, X, c * q), Y, s * q)); }), m, true, -1); bead(pts[0], [r * .8, r * .8, r * .8], m); bead(pts[n], [r * .8, r * .8, r * .8], m); }
function box(x0, x1, y0, y1, z0, z1, m, turn) { // straight furniture
  for (const [n, q] of [[[1, 0, 0], [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]]], [[-1, 0, 0], [[x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1]]], [[0, 1, 0], [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]]], [[0, 0, 1], [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]], [[0, 0, -1], [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]]]]) { const i = q.map(p => vert(turn ? turn(p) : p, turn ? sub(turn(n), turn([0, 0, 0])) : n, K[m], GLOSS[m])); tri(i[0], i[1], i[2]); tri(i[0], i[2], i[3]); }
}
const MESH = {}; { const raw = Uint8Array.from(atob(DATA), c => c.charCodeAt(0)), d = new DataView(raw.buffer); let o = 0; for (const [k, [n, m]] of Object.entries(PARTS)) { const P = [], N = [], M = [], I = []; for (let i = 0; i < n; i++, o += 10) { P.push([d.getInt16(o, true) / 400, d.getInt16(o + 2, true) / 400, d.getInt16(o + 4, true) / 400]); N.push([d.getInt8(o + 6) / 127, d.getInt8(o + 7) / 127, d.getInt8(o + 8) / 127]); M.push(d.getUint8(o + 9)); } for (let i = 0; i < m; i++, o += 2) I.push(d.getUint16(o, true)); MESH[k] = { P, N, M, I }; } }
function part(k, at, X, Y, Z, s = 1, flip = 1, only) { const q = MESH[k], b = vn; for (let i = 0; i < q.P.length; i++) { const p = q.P[i], n = q.N[i], z = p[2] * flip, w = n[2] * flip, m = only ?? q.M[i]; vert([at[0] + (X[0] * p[0] + Y[0] * p[1] + Z[0] * z) * s, at[1] + (X[1] * p[0] + Y[1] * p[1] + Z[1] * z) * s, at[2] + (X[2] * p[0] + Y[2] * p[1] + Z[2] * z) * s], [X[0] * n[0] + Y[0] * n[1] + Z[0] * w, X[1] * n[0] + Y[1] * n[1] + Z[1] * w, X[2] * n[0] + Y[2] * n[1] + Z[2] * w], K[m], GLOSS[m]); } for (let i = 0; i < q.I.length; i++) IX[xn++] = q.I[i] + b; }

// ---------- the coach ----------
function props(name, k) {
  if (!name || k <= .01) return; const s = smooth(k), up = p => [p[0], p[1] * s, p[2]], b = (...a) => box(...a, up), leg = (x, z, h) => b(x - 1.4, x + 1.4, 0, h, z - 1.4, z + 1.4, WOOD);
  if (name === 'wall') b(46, 50, 0, 132, -46, 26, WALL);
  if (name === 'chair') { b(-42, -11, 27, 30.5, -15, 15, WOOD); for (const z of [-13, 13]) { leg(-40, z, 27); leg(-13, z, 27); } b(-44, -41, 30, 40, -13, -10, WOOD); b(-44, -41, 30, 40, 10, 13, WOOD); b(-44, -41, 40, 74, -15, 15, WOOD); }
  if (name === 'table') { b(34, 78, 62, 66, -30, 30, WOOD); for (const z of [-26, 26]) { leg(39, z, 62); leg(73, z, 62); } }
  if (name === 'bench') { b(30, 70, 57, 61, -30, 12, WOOD); for (const z of [-27, 9]) { leg(34, z, 57); leg(66, z, 57); } }
  if (name === 'desk') { props('chair', k); b(-6, 50, 48, 51, -34, 30, WOOD); leg(46, -31, 48); leg(46, 27, 48); b(-3, 12, 51, 52, -10, 10, METAL); b(26, 30, 51, 58, -4, 4, DARK); b(26, 28, 58, 96, -22, 22, DARK); b(25.6, 26, 61, 93, -20, 20, WALL); }
  if (name === 'scale') { b(-17, 17, 0, 4.4, -22, 22, DARK); b(-15, 15, 4.4, 5, -20, 20, WALL); b(8, 14, 5, 5.6, -9, 9, METAL); }
}
function marks(c, mood, t, heat, still, yaw = .6) { // what a face would say, said around the head
  const X = [cos(yaw), 0, -sin(yaw)], at = (x, y) => [c[0] + X[0] * x, c[1] + y, c[2] + X[2] * x], pop = still ? 1 : smooth(min(1, t % 60 * 3)), line = (p, r, m) => tube(p.map(q => at(...q)), r, m);
  if (mood === 'zzz') for (let i = 0; i < 3; i++) { const q = still ? .25 + i * .25 : (t * .28 + i / 3) % 1, s = (2 + q * 3.6) * smooth(min(1, (1 - q) * 5)), x = 13 + q * 13 + sin(q * 7) * 2, y = 6 + q * 13; if (s > .5) { const z = [[x - s, y + s], [x + s, y + s], [x - s, y - s], [x + s, y - s]]; for (let j = 0; j < 3; j++) line([z[j], z[j + 1]], 1, CAPE); } }
  if (mood === 'shock') { line([[17, 27], [16, 17]], 2, GOLD); bead(at(15.6, 11.5), [2, 2, 2], GOLD); }
  if (mood === 'joy') for (let i = 0; i < 6; i++) { const a = PI * (.1 + .16 * i), b = 17 + (still ? 1.5 : abs(sin(t * 5)) * 3), l = i % 2 ? 4 : 6.5; line([[cos(a) * b, sin(a) * b + 1], [cos(a) * (b + l), sin(a) * (b + l) + 1]], 1.05, i % 2 ? CAPE : GOLD); }
  if (mood === 'smug') for (let i = 0; i < 3; i++) { const u = still ? 1 : clamp(sin(t * 2.4 - i * .7) * 2 + 1); if (u > .1) bead(at(14 + i * 5, 14 + i * 1.5), [1.7 * u * pop, 1.7 * u * pop, 1.7 * u * pop], CAPE); }
  if (heat > .5 && !still) for (let i = 0; i < 5; i++) { const q = (t * .8 + i * .21) % 1, s = i % 2 ? 1 : -1, d = (heat - .4) * 2.4 * sin(q * PI); if (d > .15) bead(at(s * (12 + q * 13), 8 + 13 * q - 30 * q * q), [d * 1.1, d * 1.9, d * 1.1], WHITE); }
  if (heat > .8 && !still) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const q = (t * 1.1 + i / 3) % 1, d = (heat - .75) * 16 * sin(q * PI) ** .7; if (d > .3) bead(at(s * (13 + q * 15), 3 + q * 7 + sin(q * 6 + i) * 1.4), [d, d * .85, d], WHITE); } // steam from where ears would be
}
function coach(r, ex, o, spots) {
  const B = BUILD[o.shape] || BUILD.belly, t = o.t || 0, heat = o.heat || 0, gr = o.gear ?? look.gear, X0 = [1, 0, 0], breath = sin(t * (1.7 + heat * 3.4)) * (.35 + heat * .55), a = r.t * RAD;
  let u = [sin(a), cos(a), 0], n = [cos(a), -sin(a), 0], z = [0, 0, 1]; if (r.roll) { const q = -r.roll * RAD, w = v => spin(v, X0, q); u = w(u); n = w(n); z = w(z); } if (r.tw) { const q = -r.tw * RAD; n = spin(n, u, q); z = spin(z, u, q); }
  const jig = clamp(o.jig || 0, -5, 5), hip = r.p, spine = s => add(add(hip, u, s * TO), n, -r.c * sin(clamp(s) * PI) * .95), ell = (s, w, f, b, m = 22) => { const c = spine(s); return Array.from({ length: m }, (_, i) => { const q = i / m * 2 * PI, x = cos(q), y = sin(q); return add(add(c, n, x * (x > 0 ? f : b)), z, y * w); }); };
  const [sw, ch, wa, hp, ka, kl] = B, prof = [[.0, hp], [.36, wa], [.74, ch], [.9, [ch[0] * .93, ch[1] * .8, ch[2] * .86]], [1, [ch[0] * .55, ch[1] * .55, ch[2] * .6]], [1.05, [5.4, 5.4, 5]]];
  const wide = s => { let i = 0; while (i < prof.length - 2 && s > prof[i + 1][0]) i++; const k = smooth((s - prof[i][0]) / (prof[i + 1][0] - prof[i][0])), v = prof[i][1].map((x, j) => lerp(x, prof[i + 1][1][j], k)); v[1] += breath * (s > .2 && s < .85 ? 1 : .2) + clamp(1 - abs(s - .36) * 3) * jig * (B === BUILD.belly || B === BUILD.heavy ? 1 : .35); return v; };
  grid([[-.26, .1], [-.25, .45], [-.2, .72], [-.12, .92], [-.02, 1], [.01, .97]].map(([s, k]) => { const w = wide(max(0, s)); return ell(s, w[0] * k, w[1] * k, w[2] * k); }), SHIRT, true, -1); // the tunic always covers the seat
  grid([...[.02, .06, .12, .22, .32, .42, .52, .62, .72, .8, .87, .93, .98, 1.02, 1.05].map(s => [s, .8])].map(([s, g]) => { const w = wide(max(0, s)); return ell(s, w[0] + g, w[1] + g, w[2] + g); }), SHIRT, true, -1);
  // head and neck: the eyes keep looking ahead while the body leans
  const sh = spine(1), lean = r.t < 0 ? r.t : r.t * lerp(.3, .8, clamp((r.t - 45) / 35)), ha = (lean + (o.tilt || 0) * .3) * RAD - breath * .012; let hu = [sin(ha), cos(ha), 0], hn = [cos(ha), -sin(ha), 0], hz = [0, 0, 1];
  { const q = -r.roll * .6 * RAD, w = v => spin(v, X0, q); hu = w(hu); hn = w(hn); hz = w(hz); if (r.tw) { const e = -r.tw * RAD * .9; hn = spin(hn, hu, e); hz = spin(hz, hu, e); } if (o.turn) { hn = spin(hn, hu, o.turn); hz = spin(hz, hu, o.turn); } }
  const HS = .84, hc = add(add(add(sh, u, 2.5), hu, 11.4), hn, 1 + r.hd * .6); if (hc[1] < 12.6) hc[1] = 12.6; limb(spine(.96), mixv(sh, hc, .4), hc, n, [[SKIN, [0, 6], [.5, 5.6], [1, 5.4], [1.5, 5], [1.9, 5]]]); part('head', hc, hn, hu, hz, HS);
  const lady = o.sex === 'f', swing = jig * .07 + sin(t * 1.9) * .03 * (1 + heat);
  if (lady) { // a sports hijab: over the head, then draped on shoulders and chest
    part('veil', hc, hn, hu, hz, HS); const hd = (y, w, d, m = 22) => Array.from({ length: m }, (_, i) => { const q = i / m * 2 * PI; return add(add(add(hc, hu, y), hn, cos(q) * d - .6), hz, sin(q) * w); }), fall = (s, g, f = 0) => { const w = wide(s); return ell(s, w[0] + g, w[1] + g + f, w[2] + g); }, A = hd(-7.6, 10.4, 10), B2 = fall(.95, 3), rows = [hd(-4, 11.6, 11.4), A, A.map((p, i) => mixv(p, B2[i], .5)), B2, fall(.87, 3.2), fall(.79, 2.8, .4), fall(.71, 2.5, .8 + swing * 4), fall(.7, .6)]; grid(rows, CAPE);
  } else { const at = add(add(spine(.97), u, 1), n, -ch[2] * .45), X = spin(n, z, swing), Y = spin(u, z, swing); part('hood', at, X, Y, z, .94); part('tassel', at, spin(X, z, swing), spin(Y, z, swing), z, .94); }
  for (const k of [[], ['band'], ['cap'], ['shades'], ['visor'], ['crown'], ['crown', 'shades']][gr] || []) part(k, hc, hn, hu, hz, HS * (lady ? 1.09 : 1));
  if (!o.still || o.mood) marks(hc, o.mood || 'meh', t, heat, o.still, o.yaw);
  // arms
  const hands = [0, 1].map(i => {
    const s = i ? -1 : 1, S = add(add(spine(.87), z, s * sw), n, -.5), T = [...r.H[i]], rise = clamp(dot(unit(sub(T, S)), u)); S[0] += u[0] * rise * 2.6; S[1] += u[1] * rise * 2.6; S[2] += u[2] * rise * 2.6 - z[2] * s * rise * 1.4; T[1] = max(T[1], 3.2);
    const [e, h] = joint(S, T, L1, L2, r.eh[i]), w = mixv(e, h, .84);
    limb(S, e, w, r.eh[i], [[SHIRT, [-.2, 1.2 * ka], [-.17, 3.8 * ka], [-.08, 5.8 * ka], [.06, 6.8 * ka], [.25, 6.8 * ka], [.55, 6.4 * ka], [1, 6 * ka], [1.3, 5.9 * ka], [1.55, 5.7 * ka], [1.72, 5.6 * ka]], [SOLE, [1.71, 5.9 * ka], [1.86, 5.9 * ka], [1.87, 3.4]], [SKIN, [1.7, 3.6], [2, 3.4]]]);
    let d = unit(sub(h, e)), pal = unit(sub(e, S)); const flat = h[1] < 7 && !(a < -1) ? 1 : 0; if (flat) { d = unit([r.up ? .6 : 1, .02, 0]); pal = [0, -1, 0]; } let Y = unit(cross(cross(d, flat ? [0, 1, 0] : r.eh[i]), d)); if (hypot(...Y) < .1) Y = [0, 1, 0]; if (!flat) Y = [-Y[0], -Y[1], -Y[2]]; const Z = cross(d, Y);
    part('hand', w, d, Y, Z, .92 + ka * .1, dot(Z, z) * s > 0 ? 1 : -1); spots.push([...e, 5], [...h, 5]); return [h, d];
  });
  // legs and shoes
  const knees = [];
  [0, 1].forEach(i => {
    const s = i ? -1 : 1, S = add(hip, z, s * hp[0] * .46), T = [...r.F[i]]; T[1] = max(T[1], 5.4); const [k, h] = joint(S, T, LG, LG, r.kh[i]);
    knees[i] = [S, k]; limb(S, k, h, r.kh[i], [[SHIRT, [-.16, 3 * kl], [-.08, 7.2 * kl], [.08, 8.7 * kl], [.34, 8.3 * kl]], [PANTS, [.32, 8 * kl], [.7, 6.7 * kl], [.95, 6.1 * kl], [1.15, 6.1 * kl], [1.4, 6.2 * kl], [1.7, 5.4 * kl], [1.84, 5.1 * kl], [1.85, 3.6]]]);
    const shin = unit(sub(h, k)), flat = !r.up && h[1] < 16 && -shin[1] > .55; let d = flat ? unit([1, -clamp((h[1] - 5.4) / 13, 0, .75), s * .16]) : unit(add([-shin[1], shin[0], 0], [.02, 0, s * .05])); if (!flat && !r.up && d[1] < 0 && h[1] + d[1] * 13 < 2) { d[1] = -clamp((h[1] - 2) / 13, 0, .95); d = unit([sqrt(1 - d[1] * d[1]) * (d[0] < -.2 ? -1 : 1), d[1], d[2]]); }
    let Y = flat ? [0, 1, 0] : [-shin[0], -shin[1], -shin[2]]; Y = unit(add(Y, d, -dot(Y, d))); const Z = cross(d, Y); part('shoe', h, d, Y, Z, 1, s); part('sole', h, d, Y, Z, 1, s); spots.push([...h, 6], [...k, 7]);
  });
  { // the skirt of the tunic goes around both thighs, wherever they go, and swings a little late
    const rows = [], N = 24; for (let i = 0; i <= 6; i++) { const k = i / 6, [A, C] = knees.map(([a, b]) => mixv(a, b, k * (lady ? .96 : .56))), c = mixv(A, C, .5), T = unit(sub(mixv(knees[0][1], knees[1][1], .5), hip)), sep = sub(A, C), ax = unit(add(sep, T, -dot(sep, T))), X = unit(cross(ax, T)), rad = lerp(8.4 * kl + 1.2, (lady ? 8.4 : 9.4) * kl + (lady ? 4.4 : 3.4), k), w = wide(.05), lag = add([0, 0, 0], [0, 1, 0], -jig * k * .5);
      rows.push(Array.from({ length: N }, (_, j) => { const q = j / N * 2 * PI, x = cos(q), y = sin(q), b = add(add(add(c, sep, clamp(y * 1.7, -1, 1) * .5), X, x * max(rad, (x > 0 ? w[1] : w[2]) * lerp(1, .82, k) + 1.4)), ax, y * max(rad, w[0] - hypot(...sep) * .5 + 1.4)), top = add(add(spine(.05), n, x * ((x > 0 ? w[1] : w[2]) + .8)), z, y * (w[0] + .8)); return add(mixv(top, b, smooth(k * 1.4)), lag); })); }
    grid(rows.slice(0, 6), SHIRT, true, 1); const a = rows[5], e = rows[6]; grid([a, e, e.map((p, j) => mixv(p, a[j], -.02))], SOLE, true, 1); }
  if (ex.eq === 'd' && (o.bells ?? 1) > .02) { const s = o.bells ?? 1, ax = ['lat', 'farmer', 'row', 'row1'].includes(ex.id) ? 'x' : ex.id === 'goblet' ? 'y' : 'z', [bx, by, bz] = ax === 'x' ? [[0, 0, -1], [0, 1, 0], [1, 0, 0]] : ax === 'y' ? [[1, 0, 0], [0, 0, -1], [0, 1, 0]] : [[1, 0, 0], [0, 1, 0], [0, 0, 1]], both = ex.one && ex.pose[0].H[0][0] === ex.pose[0].H[1][0], l = both ? [mixv(hands[0][0], hands[1][0], .5)] : ex.one ? [hands[o.mirror ? 1 : 0][0]] : hands.map(h => h[0]); l.forEach(p => part('bell', [p[0], max(p[1], 6.4), p[2]], bx, by, bz, s * (both ? 1.15 : 1))); }
  if (gr === 4 || gr === 6) { const g = [0, -1, 0], rows = Array.from({ length: 9 }, (_, i) => { const k = i / 8, d = unit(add([-u[0] * .7, -u[1] * .7, -u[2] * .7], g, .5)), c = add(add(spine(.94), d, k * 62), n, -(ch[2] + 3 + k * 9 + sin(t * 2.6 - k * 3) * k * (2.2 + heat * 3))); const deep = dot(sub(c, hip), n), need = -(max(ch[2], hp[2]) + 3); return Array.from({ length: 11 }, (_, j) => { const q = j / 5 - 1; return add(add(c, n, (deep > need ? need - deep : 0) + (k < .2 ? q * q * 6 * (1 - k * 5) : 0) + sin(q * 7 + k * 2) * k * 1.4), z, q * (sw * .95 + k * 9)); }); }); grid(rows, CAPE, false); grid(rows.map(r => r.map(p => add(p, n, .35))), CAPE, false, -1); }
  if (o.medal) { const p = add(spine(.62), n, wide(.62)[1] + 1.8); for (const s of [1, -1]) tube([add(add(spine(.97), n, 6.5), z, 7 * s), add(add(spine(.82), n, wide(.82)[1] + 1.4), z, 4 * s), p], .9, SHOE); bead(p, [1.6, 5, 5], GOLD, n, u, z); }
  spots.push([...hip, 13], [...spine(.6), 13], [...hc, 11]); return hc;
}
function joint(a, b, A, B, hint) { const d0 = sub(b, a), l = hypot(...d0) || .01, d = unit(d0), m = clamp(l, abs(A - B) + .5, A + B - .15), x = (A * A - B * B + m * m) / (2 * m), h = sqrt(max(0, A * A - x * x)), s = unit(add(hint, d, -dot(hint, d))), e = add(add(a, d, x), s, h); return [e, add(a, d, m)]; }
const LAP = (() => { const o = [], w = 47, r = 32; for (let i = 0; i <= 96; i++) { let d = i / 96 * (4 * w + 2 * PI * r); const s = [[w, q => [q, -r, 0, -1]], [PI * r, q => [w + sin(q / r) * r, -cos(q / r) * r, sin(q / r), -cos(q / r)]], [2 * w, q => [w - q, r, 0, 1]], [PI * r, q => [-w - sin(q / r) * r, cos(q / r) * r, -sin(q / r), cos(q / r)]], [w + .001, q => [-w + q, -r, 0, -1]]]; for (const [l, f] of s) { if (d <= l) { o.push(f(d)); break; } d -= l; } } return o; })();
function lap(R, yaw) { // the track on the floor is the clock: it empties as the step runs out
  const c = cos(yaw), s = sin(yaw), at = ([x, z, nx, nz], g, y) => { x += nx * g * .8; z += nz * g * 1.9; return [x * c + z * s, y, -x * s + z * c]; }, strip = (i0, i1, col, g, y) => { if (i1 - i0 < .01) return; const p = []; for (let i = Math.floor(i0); i <= Math.ceil(i1); i++) { const q = clamp(i, i0, i1), f = Math.floor(min(q, 95.999)), k = q - f, v = LAP[f].map((x, j) => lerp(x, LAP[f + 1][j], k)); p.push([at(v, -g, y), at(v, g, y)]); } const b = vn; p.forEach(r => r.forEach(q => vert(q, [0, 1, 0], col, -1))); for (let i = 0; i < p.length - 1; i++) { const a = b + i * 2; tri(a, a + 1, a + 2); tri(a + 1, a + 3, a + 2); } };
  strip(0, 96, R.off, 2.6, .05); strip(clamp(R.k) * 96, 96, R.on, 2.6, .16);
}

// ---------- drawing ----------
let gl, cv, U, FL, bufs, dead = false;
const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; }, prog = (v, f, a) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); a.forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); return p; };
function start() {
  if (gl) return true; if (dead) return false;
  try {
    if (!cv) { cv = document.createElement('canvas'); cv.width = cv.height = 512; cv.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; dead = true; }); cv.addEventListener('webglcontextrestored', () => { dead = false; document.querySelectorAll('canvas.fig').forEach(c => { c.done = 0; }); mount(document); }); }
    gl = cv.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'low-power' }); if (!gl) throw 0;
    const head = 'precision mediump float;', cam = 'uniform mat3 R;uniform vec4 C;uniform vec4 S;vec4 view(vec3 p){vec3 q=R*(p-C.xyz);float w=1.-q.z/C.w;return vec4(q.x*S.x+S.z*w,q.y*S.y+S.w*w,-q.z*.0015*w,w);}';
    const p = prog(`precision highp float;attribute vec3 p,n;attribute vec4 c;varying vec3 N;varying vec4 K;varying float H;${cam}void main(){N=R*n;K=c;H=p.y;gl_Position=view(p);}`,
      `${head}varying vec3 N;varying vec4 K;varying float H;void main(){if(K.a<-.5){gl_FragColor=vec4(K.rgb,1.);return;}vec3 n=normalize(N);vec3 l=normalize(vec3(-.42,.78,.52));float d=dot(n,l),w=smoothstep(-.08,.2,d),e=1.-clamp(n.z,0.,1.);vec3 c=mix(K.rgb*mix(K.rgb,vec3(1.),.62)*vec3(.86,.90,.96),K.rgb,w);c*=1.-.13*smoothstep(.6,.98,e);c*=.9+.1*smoothstep(0.,20.,H);c+=smoothstep(.93,.97,dot(n,normalize(l+vec3(0.,0.,1.))))*K.a*.5;gl_FragColor=vec4(min(c,1.),1.);}`, ['p', 'n', 'c']);
    const q = prog(`precision highp float;attribute vec3 p;varying vec2 F;${cam}void main(){F=p.xz;gl_Position=view(p);}`, `${head.replace('mediump', 'highp')}varying vec2 F;uniform vec4 B[13];void main(){float a=1.;for(int i=0;i<13;i++){vec3 d=vec3(F.x+B[i].y*.16,0.,F.y-B[i].y*.1)-B[i].xyz;float r=B[i].w,q=dot(d,d);a*=1.-clamp(r*r/(q+r*r*.35)*.62*(1.-smoothstep(10.,95.,B[i].y)*.72),0.,.8);}gl_FragColor=vec4(.02,.07,.09,1.)*max(0.,.93-a)*.52*(1.-smoothstep(55.,105.,length(F)));}`, ['p']);
    U = { p, R: gl.getUniformLocation(p, 'R'), C: gl.getUniformLocation(p, 'C'), S: gl.getUniformLocation(p, 'S') }; FL = { p: q, R: gl.getUniformLocation(q, 'R'), C: gl.getUniformLocation(q, 'C'), S: gl.getUniformLocation(q, 'S'), B: gl.getUniformLocation(q, 'B') };
    bufs = [gl.createBuffer(), gl.createBuffer(), gl.createBuffer()]; gl.bindBuffer(gl.ARRAY_BUFFER, bufs[2]); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-190, .3, -190, 190, .3, -190, -190, .3, 190, 190, .3, 190]), gl.STATIC_DRAW); return true;
  } catch { gl = null; dead = true; return false; }
}
const basis = (yaw, pitch) => { const f = [sin(yaw) * cos(pitch), sin(pitch), cos(yaw) * cos(pitch)], x = [cos(yaw), 0, -sin(yaw)], y = cross(f, x); return [x, y, f]; };
const FRAME = new Map();
function frame(ex, yaw) { // how close the camera may come, from every point the move reaches
  const k = `${ex.id || ex.key || ''}|${ex.prop || ''}|${look.gear > 4 ? 1 : 0}`, hit = (ex.id || ex.key) && FRAME.get(k); if (hit) return hit;
  const [X, Y] = basis(yaw * RAD, 11 * RAD), b = [1e9, -1e9, 1e9, -1e9], see = (p, r) => { const x = dot(p, X), y = dot(p, Y); b[0] = min(b[0], x - r); b[1] = max(b[1], x + r); b[2] = min(b[2], y - r); b[3] = max(b[3], y + r); };
  ex.pose.forEach((_, i) => { const q = solve(ex, ex.loop ? i / ex.pose.length : i / (ex.pose.length * 2 - 2 || 1), {}), a = q.t * RAD, h = add(q.p, [sin(a) * 63, cos(a) * 63, 0]); see(q.p, 15); see(h, 25 + (look.gear > 4 ? 9 : 0)); q.H.forEach(p => see(p, ex.eq === 'd' ? 17 : 13)); q.F.forEach(p => see(p, 14)); });
  if (ex.prop === 'chair' || ex.prop === 'desk') { see([-44, 74, 0], 8); } if (ex.prop === 'desk') see([50, 90, 0], 6); if (ex.prop === 'table' || ex.prop === 'bench') see([72, 60, 0], 12);
  const v = { x: (b[0] + b[1]) / 2, y: (b[2] + b[3]) / 2, w: b[1] - b[0], h: b[3] - b[2] }; if (ex.id || ex.key) FRAME.set(k, v); return v;
}
/* o: mood, heat 0 to 1, t seconds for breathing, shirt colour, mirror (other side), turn (degrees the viewer dragged), ring {k,on,off}, from (a pose to leave), blend 0 to 1 */
export function draw(c, ex, phase = 0, o = {}) {
  const W = c.width, H = c.height; if (!W || !H) return; o = { shape: look.shape, sex: look.sex, ...o }; const ok = start(), k = o.from ? smooth(o.blend) : 1; let r = solve(ex, phase, o); if (o.from) r = between(o.from.r, r, k);
  const floorK = isFloor(ex) ? (o.from && !isFloor(o.from.ex) ? k : 1) : o.from && isFloor(o.from.ex) ? 1 - k : 0, F0 = o.ring ? { x: 0, y: lerp(62, 44, floorK), w: 184, h: lerp(168, 126, floorK) } : frame(ex, ex.front ? 76 : YAW[ex.prop] ?? 34), sc = min(W / F0.w, H / F0.h, o.ring ? 1e9 : max(W / 118, H / 132)), yaw = (r.yaw + (o.turn || 0)) * RAD, pitch = 11 * RAD, M = basis(yaw, pitch); c.last = { r, ex, F0, sc, M };
  const g = c.getContext('2d'); g.clearRect(0, 0, W, H); if (!ok) return flat(g, r, sc, W, H, F0, M);
  vn = xn = 0; const heat = o.heat || 0; K = BASE.slice(); if (dark.matches) K[PANTS] = NIGHT; K[SKIN] = mixv(BASE[SKIN], [1, .74, .68], clamp(heat - .55) * .6); if (o.floor) { K[MAT] = mixv([1, 1, 1], o.floor, .58); K[WALL] = mixv([1, 1, 1], o.floor, .5); K[CAPE] = mixv(BASE[CAPE], [.75, .94, .92], o.work || 0); K[PANTS] = mixv(K[PANTS], [.09, .17, .23], o.work || 0); }
  if (o.ring) lap(o.ring, yaw); 
  if (floorK > .02) box(-88 * smooth(floorK), 84 * smooth(floorK), 0, .28, -25, 25, MAT);
  if (o.from && o.from.ex.prop !== ex.prop) { props(o.from.ex.prop, 1 - k * 2); props(ex.prop, k * 2 - 1); } else props(ex.prop, 1);
  if (ex.prop === 'scale') { r.p = add(r.p, [0, 4.6, 0]); r.F = r.F.map(f => add(f, [0, 4.6, 0])); r.H = r.H.map(f => add(f, [0, 4.6, 0])); }
  const jig = o.still || ex.pose.length < 2 ? 0 : (solve(ex, phase - .07 / max(.6, (ex.spr || 4) / 2), o).p[1] - solve(ex, phase, o).p[1]) * .55, body = vn, spots = []; coach(r, ex, { ...o, jig, yaw, turn: o.look || 0, bells: o.from && o.from.ex.eq !== 'd' ? clamp(k * 2 - 1) : 1 }, spots); for (let i = body; i < vn; i++) if (VX[i * 10 + 1] < .3) VX[i * 10 + 1] = .3;
  if (W > cv.width || H > cv.height) { cv.width = max(cv.width, W); cv.height = max(cv.height, H); }
  gl.viewport(0, 0, W, H); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
  const R9 = new Float32Array([M[0][0], M[1][0], M[2][0], M[0][1], M[1][1], M[2][1], M[0][2], M[1][2], M[2][2]]), S = [2 * sc / W, 2 * sc / H, -F0.x * 2 * sc / W, -(F0.y - 60 * cos(pitch)) * 2 * sc / H], set = u => { gl.useProgram(u.p); gl.uniformMatrix3fv(u.R, false, R9); gl.uniform4f(u.C, 0, 60, 0, 760); gl.uniform4f(u.S, ...S); };
  set(U); gl.bindBuffer(gl.ARRAY_BUFFER, bufs[0]); gl.bufferData(gl.ARRAY_BUFFER, VX.subarray(0, vn * 10), gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bufs[1]); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, IX.subarray(0, xn), gl.DYNAMIC_DRAW);
  [[0, 3, 0], [1, 3, 12], [2, 4, 24]].forEach(([i, n, at]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 40, at); }); gl.disable(gl.BLEND); gl.drawElements(gl.TRIANGLES, xn, gl.UNSIGNED_SHORT, 0);
  set(FL); while (spots.length < 13) spots.push([0, -900, 0, 1]); gl.uniform4fv(FL.B, new Float32Array(spots.slice(0, 13).flat())); gl.bindBuffer(gl.ARRAY_BUFFER, bufs[2]); gl.disableVertexAttribArray(1); gl.disableVertexAttribArray(2); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.depthMask(true);
  g.drawImage(cv, 0, cv.height - H, W, H, 0, 0, W, H);
}
export function place(c, p) { const { F0, sc, M } = c.last, q = [p[0], p[1] - 60, p[2]], w = 1 - dot(q, M[2]) / 760; return [50 + (dot(q, M[0]) / w - F0.x) * sc / c.width * 100, 50 - (dot(q, M[1]) / w + 60 * cos(11 * RAD) - F0.y) * sc / c.height * 100]; } // where a point of the scene lands on the picture, in percent
export const isFloor = ex => { const q = ex.pose[0]; return !ex.prop && q.p[1] > 105 && ex.pose.at(-1).p[1] > 105; };
function flat(g, r, sc, W, H, F0, M) { // no WebGL: a plain but correct figure
  const P = p => { const q = add(p, [0, -60, 0]); return [W / 2 + (dot(q, M[0]) - F0.x) * sc, H / 2 - (dot(q, M[1]) + 60 * cos(11 * RAD) - F0.y) * sc]; }, L = (w, col, ...p) => { g.strokeStyle = col; g.lineWidth = w * sc; g.lineCap = g.lineJoin = 'round'; g.beginPath(); p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](...P(q))); g.stroke(); };
  const a = r.t * RAD, u = [sin(a), cos(a), 0], s = add(r.p, u, TO - 6); [1, 0].forEach(i => { const z = i ? -7 : 7, h = add(r.p, [0, 0, z]), [k, f] = joint(h, r.F[i], LG, LG, r.kh[i]); L(12, '#2B3F4E', h, k, f); }); L(30, '#F4B63C', r.p, s); [1, 0].forEach(i => { const S = add(s, [0, 0, i ? -14 : 14]), [e, h] = joint(S, r.H[i], L1, L2, r.eh[i]); L(10, '#F4B63C', S, e, h); }); L(25, '#FFFDF8', add(s, u, 24), add(s, u, 24.1));
}
// figures inside a page: write the markup, then mount() draws them
const JOB = new Map(); let jobs = 0;
export const figure = (ex, phase = 0, cls = '', o) => { const k = String(++jobs); JOB.set(k, [ex, phase, o]); const s = o?.size || (/mini/.test(cls) ? [150, 136] : [576, 534]); return `<canvas class="fig ${cls}" data-fig="${k}" width="${s[0]}" height="${s[1]}" aria-hidden="true"></canvas>`; };
export function mount(root) { root.querySelectorAll('canvas[data-fig]').forEach(c => { if (c.done) return; const j = JOB.get(c.dataset.fig); if (!j) return; c.done = 1; draw(c, j[0], j[1], { still: 1, t: 1, ...j[2] }); }); for (const k of JOB.keys()) if (!document.querySelector(`canvas[data-fig="${k}"]`)) JOB.delete(k); }
export const HAT = [ // small drawings of each outfit, for the list of levels
  '', '<path class="g" d="M-12.6-5.5Q0-1.5 12.6-5.5V-1Q0 3-12.6-1ZM-12-4l-7-4 1 6-3 3 9 0Z"/>',
  '<path class="g" d="M-13-3.5A13 13 0 0 1 13-3.5L23-2Q23 1 20 1L-13 0Z"/>', '<path class="i" d="M-12-4.5H13.5V-1Q13 5 8.5 5T3.5-1H1.5Q1 5-3 5T-7.5-1.5L-12-2Z"/>', '<path class="i" d="M-12.6-5Q0-3 12.8-5V2Q0 4-12.6 2Z"/>',
  '<path class="g" d="M-10-9V-21L-4.5-15 0-23 4.5-15 10-21V-9Q0-6-10-9Z"/>', '<path class="g" d="M-10-9V-21L-4.5-15 0-23 4.5-15 10-21V-9Q0-6-10-9Z"/><path class="i" d="M-12-4.5H13.5V-1Q13 5 8.5 5T3.5-1H1.5Q1 5-3 5T-7.5-1.5L-12-2Z"/>',
];
