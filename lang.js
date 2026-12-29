// Languages. English lives in the code; ar.js holds the Arabic for each phrase, with the English as its key.
import { UI, EXAR, FOODAR, SCI, TOWNS, SAID } from './ar.js';
let ar = false, person = () => null; export const missed = new Set();
export const speak = (l, who) => { ar = l === 'ar'; person = who; }, isAr = () => ar;
/* {0} a value · {0:one|two|few|many} a counted noun, # is the number · [a|b] said to a man | to a woman · verb~ adds the feminine ending */
export function fill(s, v = [], woman = person()?.sex === 'f') {
  return s.replace(/\{(\d)(?::([^}]*))?\}/g, (_, i, forms) => { if (!forms) return v[i]; const n = +v[i], h = n % 100, f = forms.split('|'); return (n === 1 ? f[0] : n === 2 ? f[1] : h >= 3 && h <= 10 ? f[2] : f[3]).replace('#', v[i]); })
    .replace(/\[([^|\]]*)\|([^\]]*)\]/g, (_, m, w) => woman ? w : m).replace(/~/g, woman ? 'ي' : '');
}
export function L(s, ...v) { // L`text ${value}` or L(text)
  const tag = Array.isArray(s); if (!tag && typeof s !== 'string') return s;
  if (!ar) return tag ? s.reduce((a, x, i) => a + v[i - 1] + x) : s;
  const k = tag ? s.join('{}') : s; if (UI[k] === undefined) { if (/[a-z]{2}/i.test(k)) missed.add(k); return tag ? s.reduce((a, x, i) => a + v[i - 1] + x) : s; } return fill(UI[k], v);
}
export const N = e => ar ? EXAR[e.id][0] : e.n, tip = e => ar ? fill(EXAR[e.id][1]) : e.tip;
export const foods = (all, r) => (ar ? FOODAR : all)[r], sources = l => ar ? l.map((x, i) => [...SCI[i], x[2]]) : l;
export const cityName = (c, n, i) => ar && TOWNS[c]?.split('؛')[i] || n;
export const wordAr = w => SAID[w.s] ? [SAID[w.s], ''] : SAID[w.e];
