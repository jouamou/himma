// How hard each step is, 0 to 1, and its colour: calm teal, through dusk, to red only at the hardest work near the end.
import { byId } from './data.js';
const clamp = x => Math.min(1, Math.max(0, x)), lerp = (a, b, k) => a + (b - a) * k;
export function heat(steps) {
  const S = steps.filter(s => s.k === 'work' && s.part === 'strength'), C = steps.filter(s => s.k === 'work' && s.part === 'cardio'), W = steps.filter(s => s.k === 'warm'), only = !S.length, top = C.length ? C.at(-1) : S.at(-1), place = (l, s) => l.length > 1 ? l.indexOf(s) / (l.length - 1) : 1;
  let last = 0; return steps.map(s => {
    if (s.k === 'rest') return last * .5; const e = byId[s.id]; let h = 0;
    if (s.k === 'warm') h = .1 * place(W, s);
    else if (s.k === 'work') h = s === top ? 1 : (s.part === 'strength' ? .1 + (C.length ? .42 : .56) * place(S, s) + (s.of > 1 && s.set === s.of ? .08 : 0) : (only ? .15 : .55) + (only ? .7 : .35) * place(C, s)) + ((e?.lvl || 1) - 1) * .03 + (e?.imp ? .04 : 0);
    return last = clamp(h);
  });
}
// the colour path is walked in OKLab so it never turns muddy; every stop carries white text
const STOPS = [[0, '#14646E'], [.3, '#2B5C8C'], [.56, '#5E4C93'], [.78, '#97366F'], [1, '#BC2626']];
const lin = c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4, gam = c => clamp(c <= .0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - .055);
export const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const lab = c => { const [r, g, b] = c.map(lin), l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b); return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s]; };
const unlab = ([L, a, b]) => { const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3; return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s].map(gam); };
const PATH = STOPS.map(([k, h]) => [k, lab(rgb(h))]);
export function tint(h) { h = clamp(h); let i = 0; while (i < PATH.length - 2 && h > PATH[i + 1][0]) i++; const [a, A] = PATH[i], [b, B] = PATH[i + 1], k = (h - a) / (b - a); return unlab(A.map((x, j) => lerp(x, B[j], k))); }
export const css = c => `rgb(${c.map(x => Math.round(x * 255)).join(' ')})`;
