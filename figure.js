// A faceless jointed figure. Hands and ankles are placed, elbows and knees are solved, so limbs never change length.
const G = 142, AR = 22, LG = 28, TO = 44;
const lerp = (a, b, k) => a + (b - a) * k, f = n => n.toFixed(1);
function joint(a, b, L, s) {
  let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || .01;
  const m = Math.min(d, 2 * L - .1); dx /= d; dy /= d;
  const h = Math.sqrt(L * L - m * m / 4) * s, e = [a[0] + dx * m, a[1] + dy * m];
  return [[a[0] + dx * m / 2 + dy * h, a[1] + dy * m / 2 - dx * h], e];
}
const PROPS = {
  wall: `<path d="M145-10V${G}"/>`, table: `<path d="M134 77h44M142 77v${G - 77}M170 77v${G - 77}"/>`,
  scale: `<path class="box" d="M66 146h68q5 0 5 5v10h-78v-10q0-5 5-5Z"/>`,
  bench: `<path d="M130 81h40M136 81v${G - 81}M164 81v${G - 81}"/>`, desk: `<path d="M58 113h32M60 58v55M84 113v${G - 113}M62 113v${G - 113}M94 92h56M146 92v${G - 92}M97 88h15M128 92v-8M122 40l5 44"/>`, chair: `<path d="M58 113h32M62 60v${G - 60}M86 113v${G - 113}"/>`,
};
export function mix(A, B, k) {
  const v = (a, b) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
  return { p: v(A.p, B.p), t: lerp(A.t, B.t, k), c: lerp(A.c || 0, B.c || 0, k), hd: lerp(A.hd || 0, B.hd || 0, k), H: A.H.map((h, i) => v(h, B.H[i])), F: A.F.map((h, i) => v(h, B.F[i])), up: A.up };
}
// phase 0 to 1 is one full rep: there and back, or once around for loops
export function poseAt(ex, phase) {
  const P = ex.pose, n = P.length; if (n < 2) return P[0];
  const ease = x => x * x * (3 - 2 * x), path = ex.loop ? [...P, P[0]] : [...P, ...P.slice(1, -1).reverse(), P[0]];
  const x = (((phase % 1) + 1) % 1) * (path.length - 1), i = Math.floor(x);
  return mix(path[i], path[i + 1], ex.loop ? x - i : ease(x - i));
}
let look = { gear: 0, shape: 'belly' }; export const dress = (gear, shape) => { look = { gear, shape: shape || 'belly' }; }; // gear is earned, see RANKS in coach.js
const BUILD = { slim: [8, 11, 13], athletic: [10, 17, 13], belly: [12, 15, 24], heavy: [16, 19, 27] }; // back, chest, belly
export const HAT = [
  '', '<path class="g" d="M-12.6-5.5Q0-1.5 12.6-5.5V-1Q0 3-12.6-1ZM-12-4l-7-4 1 6-3 3 9 0Z"/>',
  '<path class="g" d="M-13-3.5A13 13 0 0 1 13-3.5L23-2Q23 1 20 1L-13 0Z"/>', '<path class="i" d="M-12-4.5H13.5V-1Q13 5 8.5 5T3.5-1H1.5Q1 5-3 5T-7.5-1.5L-12-2Z"/>', '<path class="i" d="M-12.6-5Q0-3 12.8-5V2Q0 4-12.6 2Z"/>',
  '<path class="g" d="M-10-9V-21L-4.5-15 0-23 4.5-15 10-21V-9Q0-6-10-9Z"/>', '<path class="g" d="M-10-9V-21L-4.5-15 0-23 4.5-15 10-21V-9Q0-6-10-9Z"/><path class="i" d="M-12-4.5H13.5V-1Q13 5 8.5 5T3.5-1H1.5Q1 5-3 5T-7.5-1.5L-12-2Z"/>',
];
// side view looks to the right; front view looks at you. Moods: meh (default), push, joy, smug, shock, zzz
function face(front, mood, blink, gear) {
  const X = front ? [-4.6, 4.6] : [2.6, 9.2], shades = gear === 3 || gear === 4 || gear === 6, eye = x => mood === 'push' ? `<path d="M${x - 2.4}-3.4l4 2.6-4 2.6"/>` : mood === 'joy' ? `<path d="M${x - 2.6} .6q2.6-4.6 5.2 0"/>` : mood === 'zzz' || blink ? `<path d="M${x - 2.4}-.4h4.8"/>` : `<ellipse class="e" cx="${x}" cy="0" rx="${mood === 'shock' ? 2.8 : 2}" ry="${mood === 'shock' ? 3.8 : 2.8}"/>${mood === 'shock' ? '' : `<path d="M${x - 3}-3.4h6"/>`}`;
  const m = front ? 0 : 6, mouth = mood === 'joy' ? `<path d="M${m - 3.4} 5q3.4 4.4 6.8 0"/>` : mood === 'shock' ? `<ellipse class="e" cx="${m}" cy="6.6" rx="1.7" ry="2.2"/>` : mood === 'smug' ? `<path d="M${m - 3} 6.4q3.6 1.4 6-1.6"/>` : mood === 'push' ? `<path d="M${m - 3} 6h6"/>` : `<path d="M${m - 2.6} 6.2h5"/>`;
  return `<g class="face">${shades ? '' : X.map(eye).join('')}${mouth}</g>`;
}
export function drawing(ex, phase = 0, opt = {}) {
  const o = poseAt(ex, phase), a = o.t * Math.PI / 180, u = [Math.sin(a), -Math.cos(a)], n = [-u[1], u[0]], [bk, ch, be0] = BUILD[look.shape] || BUILD.belly, c = o.c || 0, fr = ex.front;
  const hip = o.p, sh = [hip[0] + u[0] * TO, hip[1] + u[1] * TO], at = (l, w) => [hip[0] + u[0] * l + n[0] * w, hip[1] + u[1] * l + n[1] * w];
  const head = [sh[0] + u[0] * 19 + (o.hd || 0), Math.min(G - 10, sh[1] + u[1] * 19)], wS = fr ? 11 : 0, wH = fr ? 7 : 0;
  const fit = (l, w) => { let q = w; while (q > 3 && at(l, q)[1] > G + 2) q--; return at(l, q); }; // the belly meets the floor before the floor meets the belly
  const pt = p => `${f(p[0])} ${f(p[1])}`, ink = (d, cls, w) => `<path class="cut" stroke-width="${w + 4}" d="${d}"/><path class="${cls}" stroke-width="${w}" d="${d}"/>`;
  const arm = i => { const s = fr ? [sh[0] + (i ? wS : -wS), sh[1] + 4] : at(TO - 5, 1), [e, h] = joint(s, o.H[i], AR, fr ? (i ? 1 : -1) : -1); return [ink(`M${pt(s)}L${pt(e)}L${pt(h)}`, 'limb', 10), h]; };
  const leg = i => {
    const s = [hip[0] + (i ? wH : -wH), hip[1]], [k, h] = joint(s, o.F[i], LG, fr ? (i ? 1 : -1) : 1), sx = h[0] - k[0], sy = h[1] - k[1], L = Math.hypot(sx, sy) || 1;
    let fx = sy / L * 7, fy = -sx / L * 7; if (fr) { fx = i ? 4 : -4; fy = 1; } else if (h[1] > 128 && sy > 0 && !o.up) { fx = 7; fy = Math.min(2, G - 1 - h[1]); } if (fy + h[1] > G - 1) fy = G - 1 - h[1];
    return ink(`M${pt(s)}L${pt(k)}L${pt(h)}l${f(fx)} ${f(fy)}`, 'limb', 12.5);
  };
  const be = be0 + Math.sin((opt.t || 0) * 2) * .5, body = fr // shirt: back, chest and belly as one soft shape
    ? (w => `M${pt(at(TO + 2, 0))}Q${pt(at(TO + 2, w + 1))} ${pt(at(TO - 8, w + 1))}Q${pt(at(18, w + be * .55))} ${pt(at(4, w))}Q${pt(at(-7, w * .6))} ${pt(at(-7, 0))}Q${pt(at(-7, -w * .6))} ${pt(at(4, -w))}Q${pt(at(18, -w - be * .55))} ${pt(at(TO - 8, -w - 1))}Q${pt(at(TO + 2, -w - 1))} ${pt(at(TO + 2, 0))}Z`)(look.shape === 'slim' ? 11 : look.shape === 'heavy' ? 17 : 14)
    : `M${pt(at(TO + 2, 0))}Q${pt(fit(TO + 1, ch))} ${pt(fit(TO - 12, ch))}C${pt(fit(26, be + 1))} ${pt(fit(8, be + 3))} ${pt(fit(1, be * .5))}Q${pt(at(-8, 2))} ${pt(at(-7, -bk * .6))}C${pt(at(2, -bk - 2 - c))} ${pt(at(24, -bk + 1 - c * 1.6))} ${pt(at(TO - 6, -bk + 1))}Q${pt(at(TO + 2, -bk + 2))} ${pt(at(TO + 2, 0))}Z`;
  const bell = h => `<g class="bell" transform="translate(${f(h[0])} ${f(h[1])})"><path class="cut" stroke-width="13" d="M-9 0H9"/><path stroke-width="4" d="M-9 0H9"/><path stroke-width="6.5" d="M-9-4V4M9-4V4"/></g>`;
  const [a0, h0] = arm(0), [a1, h1] = arm(1), D = ex.eq === 'd', gr = look.gear, sway = Math.sin((opt.t || 0) * 5) * 4;
  const cape = gr === 4 || gr === 6 ? `<path class="cape" d="M${pt(at(TO, fr ? -12 : -4))}Q${pt(at(20, (fr ? -30 : -34) - sway))} ${pt(at(-20, (fr ? -32 : -36) - sway))}L${pt(at(-20, fr ? 32 + sway : -10))}${fr ? `Q${pt(at(20, 30 + sway))} ${pt(at(TO, 12))}` : ''}Z"/>` : '';
  const mood = opt.mood || (ex.pat === 'stretch' ? 'zzz' : 'meh'), blink = ((opt.t || 1) % 3.7) < .13, medal = opt.medal ? `<g transform="translate(${pt(at(TO - 14, fr ? 0 : ch - 2))})"><path class="rib" d="M-7-13L0 0 7-13"/><circle class="gold" r="6"/><path class="tick" d="M-2.4 .2l1.8 2 3.4-4"/></g>` : '';
  return `<path class="floor" d="M16 ${G + 5}H188"/><g class="prop">${PROPS[ex.prop] || ''}</g>${cape}`
    + `<g class="${fr ? '' : 'far'}">${leg(1)}${fr ? '' : a1}${D && !ex.one && !fr ? bell(h1) : ''}</g>${fr ? leg(0) : ''}<path class="cut" stroke-width="4" d="${body}"/><path class="top" d="${body}"/>${medal}${fr ? '' : leg(0)}`
    + `<g transform="translate(${pt(head)}) rotate(${f(o.t + (opt.tilt || 0))}) scale(1.2)"><circle class="cut fill" r="14.5"/><circle class="head" r="12.5"/>${face(fr, mood, blink, gr)}${HAT[gr] || ''}</g>${a0}${D ? bell(h0) : ''}${fr ? a1 + (D ? bell(h1) : '') : ''}`;
}
export const figure = (ex, phase = 0, cls = '') => `<svg class="fig ${cls}" viewBox="6 -26 192 178" aria-hidden="true">${drawing(ex, phase)}</svg>`;
