// Turns "2 eggs, half a khobz and coffee with milk" into foods and calories, in English, Arabic and French. All on the device.
import { FOODS } from './foods.js';
export const food = Object.fromEntries(FOODS.map(f => [f.id, f]));
const flat = s => s.toLowerCase().replace(/[œ]/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[٠-٩۰-۹]/g, c => c.charCodeAt(0) & 15).replace(/٫/g, '.').replace(/[’‘]/g, "'").replace(/\b[dl]'/g, '');
const stem = t => /[a-z]/.test(t) ? (t.length > 3 ? t.replace(/(?<=(o|sh|ch|ss))es$|(?<=[^s])s$|(?<=eau)x$/, '') : t) : t.replace(/^ال(?=..)/, '');
const words = s => (flat(s).replace(/-/g, ' ').match(/[\p{L}']+/gu) || []).map(stem);
const NAMES = new Map(), LONE = []; ['en', 'ar', 'fr'].forEach(l => FOODS.forEach(f => f[l].forEach(n => { const w = words(n), k = w.join(' '); if (!NAMES.has(k)) { NAMES.set(k, f); if (w.length === 1 && k.length > 4) LONE.push(k); } })));
const list = (s, v) => s.split(' ').map(w => [stem(flat(w)), v]);
const NUM = new Map([...list('a an one un une واحد واحده', 1), ...list('two deux اثنان اثنين زوج جوج couple', 2), ...list('three trois few quelque ثلاث ثلاثه تلاته بضع', 3), ...list('four quatre اربع اربعه', 4), ...list('five cinq خمس خمسه', 5), ...list('six ست سته', 6), ...list('half demi demie نصف نص', .5), ...list('quarter quart ربع', .25)]);
const UNIT = new Map([...list('g gr gram gramme غ غرام جرام غراما ml مل', 'g'), ...list('kg kilo كيلو كغ', 'kg'), ...list('cl', 'cl'), ...list('oz', 'oz'), ...list('l litre liter لتر', 'l'), ...list('cup tasse كوب فنجان', 'cup'), ...list('glass verre كاس كاسين', 'glass'), ...list('bowl bol وعاء زلافه زلافة', 'bowl'), ...list('plate assiette طبق صحن', 'plate'), ...list('slice tranche شريحه شرايح', 'sl'), ...list('tablespoon tbsp spoon cuillere ملعقه ملاعق معلقه', 'tbsp'), ...list('teaspoon tsp', 'tsp'), ...list('handful poignee حفنه', 'hand'), ...list('can canette علبه', 'can'), ...list('scoop مكيال', 'scoop'), ...list('piece morceau حبه حبات قطعه قطع pc', 'pc')]);
const SIZE = new Map([...list('small petit petite صغيره صغير little قليل شويه', .7), ...list('large big grand grande كبيره كبير', 1.4)]);
const SKIP = new Set('and with of the some my on plain lean plus extra plenty fresh homemade more i ate had drank avec et de du des la le les au aux en sur مع من في علي و بعض طبيعي كثيره اضافيه طازج طازجه كليت شربت اكلت'.split(' ').map(w => stem(flat(w)))), WITHOUT = new Set(['without', 'no', 'san', 'sans', 'بلا', 'بدون', 'دون']), OR = new Set(['or', 'ou', 'او']);
const GRAMS = { cup: 200, glass: 200, bowl: 250, plate: 300, sl: 40, tbsp: 15, tsp: 5, hand: 30, can: 330, scoop: 30, bag: 30, bar: 45, g: 1 };
export const grams = x => x.q * (x.u === 'g' ? 1 : food[x.i]?.u.find(u => u[0] === x.u)?.[1] ?? GRAMS[x.u] ?? 100);
export const kcalOf = x => x.i ? Math.round(grams(x) * food[x.i].k / 100) : Math.round(x.k1 * x.q), protOf = x => x.i ? Math.round(grams(x) * food[x.i].p / 100) : 0;
const near = (a, b) => { if (Math.abs(a.length - b.length) > 1 || a[0] !== b[0]) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++; const r = (x, y) => a.slice(x) === b.slice(y); return r(i + 1, i + 1) || r(i + 1, i) || r(i, i + 1); };

/* returns { items: [{ i, q, u }] or [{ n, k1, q }] for your own foods, unknown: ['words not understood'] } */
export function parse(text, mine = {}) {
  const own = new Map(Object.keys(mine).map(n => [words(n).join(' '), n])), T = flat(text).replace(/(\d),(?=\d)/g, '$1.').replace(/½/g, ' 1/2 ').replace(/¼/g, ' 1/4 ').replace(/-/g, ' ').match(/\d+(?:\.\d+)?(?:\/\d+)?|[\p{L}']+|[,،;+\n.]/gu) || [];
  const items = [], unknown = []; let q = null, u = null, size = 1, no = false, last = null, lost = [];
  const miss = () => { if (lost.length) unknown.push(lost.join(' ')); lost = []; };
  const find = i => { for (let n = Math.min(5, T.length - i); n > 0; n--) { const w = T.slice(i, i + n); if (w.some(x => /^[\d,،;+\n.]/.test(x))) continue; const k = w.map(stem).join(' '); if (own.has(k)) return [n, { own: own.get(k) }]; if (NAMES.has(k)) return [n, { f: NAMES.get(k) }]; } return null; };
  const set = (x, q, u) => { if (x.n) { x.q = q ?? 1; return; } const f = food[x.i]; if (u === 'kg' || u === 'l') { q = (q ?? 1) * 1000; u = 'g'; } if (u === 'cl') { q *= 10; u = 'g'; } if (u === 'oz') { q *= 28; u = 'g'; } if (u === 'pc' || !u) u = f.u[0][0]; if (u === 'g' && q === null) q = 100; x.u = u; x.q = Math.min(u === 'g' ? 3000 : 30, q ?? 1); };
  for (let i = 0; i < T.length;) {
    let t = T[i]; if (/^[,،;+\n.]$/.test(t)) { if (q !== null && last && !last.given) set(last, q, u); q = u = null; size = 1; no = false; last = null; miss(); i++; continue; }
    if (/^\d/.test(t)) { const [a, b] = t.split('/'), v = b ? a / b : +a; q = b && q ? q + v : v; i++; continue; }
    let hit = find(i), s = stem(t);
    if (!hit && /^[وب]../.test(t) && !NUM.has(s) && !UNIT.has(s)) { const c = t.slice(1); if (t[0] === 'و' || NUM.has(stem(c)) || UNIT.has(stem(c)) || SKIP.has(stem(c))) { T[i] = c; continue; } const o = T[i]; T[i] = c; hit = find(i); if (!hit) T[i] = o; }
    if (!hit && !NUM.has(s) && !UNIT.has(s)) { const d = s.match(/^(..+?)(?:تان|تين|ان|ين)$/); if (d) for (const e of ['', 'ه']) if (NAMES.has(d[1] + e)) { hit = [1, { f: NAMES.get(d[1] + e) }]; q ??= 2; break; } else if (UNIT.has(d[1] + e)) { T[i] = d[1] + e; q ??= 2; t = null; break; } if (t === null) continue; }
    const small = NUM.has(s) || UNIT.has(s) || SIZE.has(s) || SKIP.has(s) || WITHOUT.has(s) || OR.has(s);
    if (!hit && !small && s.length > 4) { const k = LONE.find(k => near(k, s)); if (k) hit = [1, { f: NAMES.get(k) }]; }
    if (hit) { miss(); if (no) no = false; else { last = hit[1].own ? { n: hit[1].own, k1: mine[hit[1].own], q: 1 } : { i: hit[1].f.id }; set(last, q, u); if (size !== 1 && last.i && u !== 'g') last.q = Math.max(.25, Math.round(last.q * size * 4) / 4); last.given = q !== null; items.push(last); } q = u = null; size = 1; i += hit[0]; continue; }
    if (NUM.has(s)) { const v = NUM.get(s); q = v < 1 ? (q && q >= 1 && (SKIP.has(stem(T[i - 1] || '')) || T[i - 1] === 'a') ? q + v : v) : q === null ? v : q < 1 && v === 1 ? q : v; i++; continue; }
    if (UNIT.has(s)) { u = UNIT.get(s); if (u === 'tbsp' && ((T[i + 1] === 'a' && T[i + 2] === 'cafe') || T[i + 1] === 'صغيره')) { u = 'tsp'; i += T[i + 1] === 'a' ? 2 : 1; } else if (u === 'tbsp' && T[i + 1] === 'a' && T[i + 2] === 'soupe') i += 2; i++; continue; }
    if (SIZE.has(s)) { size = SIZE.get(s); i++; continue; } if (WITHOUT.has(s) || (OR.has(s) && items.length)) { no = true; i++; continue; } if (SKIP.has(s)) { i++; continue; }
    lost.push(T[i]); i++;
  }
  if (q !== null && last && !last.given) set(last, q, u); miss(); items.forEach(x => delete x.given); return { items, unknown };
}
export const foodName = (id, l) => { const n = food[id]?.[l][0] || ''; return n[0]?.toUpperCase() + n.slice(1); };
export function complete(text, l) { // finish the word being typed
  const w = words(text.split(/[,،;+\n]/).at(-1)); while (w.length && (NUM.has(w[0]) || UNIT.has(w[0]) || SKIP.has(w[0]))) w.shift(); const s = w.join(' '); if (s.length < 2) return [];
  const out = new Set(); for (const [k, f] of NAMES) if (k.startsWith(s) && k !== s) out.add(f.id); return [...out].slice(0, 4).map(id => ({ id, t: foodName(id, l) }));
}
