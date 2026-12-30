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
let outfit = 0; export const dress = n => { outfit = n; }; // earned by training, see RANKS in coach.js
const KIT = ['', '<path d="M-8-2.5H8M-8-2.5l-6 4M-8-2.5l-7-1"/>', '<path d="M-8.5-3.5A8.5 8.5 0 0 1 8.5-3.5ZM8-3.5h8"/>', '<path d="M-7-1H10M1 0h2M7 0h2"/>', '', '<path d="M-7-8V-15L-3-11 0-17 3-11 7-15V-8Z"/>'];
export function drawing(ex, phase = 0) {
  const o = poseAt(ex, phase), a = o.t * Math.PI / 180, u = [Math.sin(a), -Math.cos(a)];
  const hip = o.p, sh = [hip[0] + u[0] * TO, hip[1] + u[1] * TO], head = [sh[0] + u[0] * 16 + (o.hd || 0), sh[1] + u[1] * 16];
  const wS = ex.front ? 9 : 0, wH = ex.front ? 5 : 0, c = o.c || 0;
  const mid = [(hip[0] + sh[0]) / 2 + u[1] * c, (hip[1] + sh[1]) / 2 - u[0] * c - (c ? 0 : 0)];
  const arm = i => {
    const s = [sh[0] + (i ? wS : -wS), sh[1]], sg = ex.front ? (i ? 1 : -1) : -1, [e, h] = joint(s, o.H[i], AR, sg);
    return [`<path d="M${f(s[0])} ${f(s[1])}L${f(e[0])} ${f(e[1])}L${f(h[0])} ${f(h[1])}"/>`, h];
  };
  const leg = i => {
    const s = [hip[0] + (i ? wH : -wH), hip[1]], sg = ex.front ? (i ? 1 : -1) : 1, [k, h] = joint(s, o.F[i], LG, sg);
    const sx = h[0] - k[0], sy = h[1] - k[1], L = Math.hypot(sx, sy) || 1; // foot sits square to the shin
    let fx = sy / L * 9, fy = -sx / L * 9; if (ex.front) { fx = i ? 6 : -6; fy = 3; } else if (h[1] > 128 && sy > 0 && !o.up) { fx = 9; fy = Math.min(3, G - 1 - h[1]); }
    if (fy + h[1] > G - 1) fy = G - 1 - h[1];
    return `<path d="M${f(s[0])} ${f(s[1])}L${f(k[0])} ${f(k[1])}L${f(h[0])} ${f(h[1])}l${f(fx)} ${f(fy)}"/>`;
  };
  const bell = h => `<g class="bell" transform="translate(${f(h[0])} ${f(h[1])})"><path d="M-8 0H8"/><path d="M-8-5V5M8-5V5"/></g>`;
  const [a0, h0] = arm(0), [a1, h1] = arm(1), D = ex.eq === 'd';
  const kit = outfit ? `<g class="kit" transform="translate(${f(head[0])} ${f(head[1])}) rotate(${f(o.t)})">${KIT[outfit]}</g>` : '', sway = Math.sin(phase * 6.283) * 4, cape = outfit === 4 ? `<path class="cape" d="M${f(sh[0])} ${f(sh[1])}Q${f(sh[0] - 14 - sway)} ${f((sh[1] + hip[1]) / 2)} ${f(hip[0] - 22 - sway)} ${f(hip[1] + 8)}L${f(hip[0] - 3)} ${f(hip[1] + 4)}Z"/>` : '';
  return `<g class="prop"><path d="M14 ${G}H190"/>${PROPS[ex.prop] || ''}</g>`
    + cape + `<g class="${ex.front ? '' : 'far'}">${leg(1)}${a1}${D && !ex.one ? bell(h1) : ''}</g>`
    + `<path d="M${f(hip[0])} ${f(hip[1])}Q${f(mid[0])} ${f(mid[1])} ${f(sh[0])} ${f(sh[1])}"/>${ex.front ? `<path d="M${f(sh[0] - wS)} ${f(sh[1])}h${2 * wS}M${f(hip[0] - wH)} ${f(hip[1])}h${2 * wH}"/>` : ''}`
    + `<circle class="head" cx="${f(head[0])}" cy="${f(head[1])}" r="8.5"/>${kit}${leg(0)}${a0}${D ? bell(h0) : ''}`;
}
export const figure = (ex, phase = 0, cls = '') => `<svg class="fig ${cls}" viewBox="8 -18 188 164" aria-hidden="true">${drawing(ex, phase)}</svg>`;
