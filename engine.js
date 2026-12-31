// All the reasoning, with no screen code. Sources are listed in SOURCES and in the README.
import { EX, byId, isHot } from './data.js';
import { prayers } from './prayer.js';
import { CITIES } from './cities.js';
import { food } from './foodlog.js';
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), round = (x, s) => Math.round(x / s) * s;
export const DAY = 864e5;
export const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const fromIso = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
export const addDays = (s, n) => { const d = fromIso(s); d.setDate(d.getDate() + n); return iso(d); };
export const daysBetween = (a, b) => Math.round((fromIso(b) - fromIso(a)) / DAY);

export const DEFAULTS = {
  sex: 'm', born: 1985, cm: 175, kg: 85, goal: 78, pace: 'steady', country: 'MA', lowBmi: true, imperial: false, sleep: 7,
  days: [1, 3, 5], min: 30, at: '18:00', follow: 'prayer', train: 'maghrib', bed: 60, adjF: 0, adjI: 0, city: null, bells: true, step: 2, maxBell: 12, mix: 'move', level: 'new', job: 'sit', sore: [], flags: [], start: '2026-01-01', shape: null, aim: 'lose', since: null,
};
export const age = (p, today = iso(new Date())) => +today.slice(0, 4) - p.born;

// ---------- the day's rhythm ----------
export const towns = c => (CITIES[c] || '').split(';').filter(Boolean).map(x => { const [n, lat, lon] = x.split(','); return { n, lat: +lat, lon: +lon }; });
export const SLOTS = { fajr: 'After Fajr', dhuhr: 'After Dhuhr', asr: 'After Asr', before: 'Before Maghrib', maghrib: 'After Maghrib', isha: 'After Isha', clock: 'At a fixed time' };
const plus = (d, m) => new Date(+d + m * 6e4);
export const times = (p, day) => prayers(day, p.city || towns(p.country)[0], p.country, { f: p.adjF, i: p.adjI });
/* When to train, sleep and wake on a given day. Training starts 30 minutes after a prayer, or ends 20 before Maghrib.
   night: minutes slept if yesterday's bedtime and today's Fajr were both kept */
export function rhythm(p, day) {
  const [h, m] = p.at.split(':').map(Number), fixed = fromIso(day); fixed.setHours(h, m, 0, 0);
  if (p.follow !== 'prayer') return { train: fixed, night: p.sleep * 60 };
  const t = times(p, day), y = times(p, addDays(day, -1)), key = p.train === 'before' ? 'maghrib' : p.train;
  return { pr: t, train: p.train === 'clock' ? fixed : p.train === 'before' ? plus(t.maghrib, -p.min - 20) : plus(t[key], 30), bed: plus(t.isha, p.bed), wake: t.fajr, night: Math.round((t.fajr - plus(y.isha, p.bed)) / 6e4) };
}

// ---------- body and energy ----------
export const bmi = (kg, cm) => kg / (cm / 100) ** 2;
export function bmiBand(p, kg = p.kg) {
  const b = bmi(kg, p.cm), [o, ob] = p.lowBmi ? [23, 27.5] : [25, 30];
  return { b, name: b < 18.5 ? 'under' : b < o ? 'healthy' : b < ob ? 'over' : 'obese', healthyMax: (o - .1) * (p.cm / 100) ** 2, min: 18.5 * (p.cm / 100) ** 2 };
}
// Mifflin-St Jeor
export const bmr = (p, kg, today) => 10 * kg + 6.25 * p.cm - 5 * age(p, today) + (p.sex === 'm' ? 5 : -161);
const PAL = { sit: 1.4, feet: 1.55, hard: 1.7 };
// 2024 Compendium of Physical Activities
export const MET = { posture: 2.3, warm: 2.8, strength: 3.5, cardio: 5, stretch: 2.3, walk: 3.5 };
export const net = (met, kg, min) => (met - 1) * kg * min / 60;

// noDeficit: calorie cutting is not appropriate without a professional
const noAim = (p, today) => p.flags.includes('preg') || p.flags.includes('ed') || age(p, today) < 18;
export const SHAPES = ['slim', 'athletic', 'belly', 'heavy'], AIMS = ['lose', 'build', 'keep'];
/* What fits a body: the shape says where to go, the healthy range says how far. Returns the aim and a goal weight. */
export function advise(p, kg, shape = p.shape, aim) {
  const b = bmiBand(p, kg), over = b.name === 'over' || b.name === 'obese', low = 20 * (p.cm / 100) ** 2;
  aim ??= b.name === 'under' ? 'build' : shape === 'slim' ? (over ? 'lose' : 'build') : shape === 'belly' ? (kg * .96 > low ? 'lose' : 'keep') : shape === 'athletic' ? (b.name === 'obese' ? 'lose' : 'keep') : over ? 'lose' : 'keep';
  const goal = aim === 'lose' ? Math.max(low, Math.min(kg * .95, over ? Math.max(b.healthyMax, kg * .9) : kg)) : aim === 'build' ? kg * 1.05 : kg;
  return { aim, goal: Math.round(goal) };
}
export const noDeficit = (p, today) => p.flags.includes('preg') || p.flags.includes('ed') || age(p, today) < 18 || bmi(p.kg, p.cm) < 18.5;
export function walkGoal(p) { if (p.aim === 'build') return 10; // tops training up to the WHO range of 150 to 300 minutes a week
  const left = (p.level === 'new' ? 180 : 225) - p.days.length * p.min;
  return clamp(round(left / 7, 5), 10, 35);
}
export function burn(p, kg, today) {
  const base = bmr(p, kg, today) * PAL[p.job];
  const train = net((MET.strength + MET.cardio) / 2 - .4, kg, p.days.length * p.min) / 7, walk = net(MET.walk, kg, walkGoal(p));
  return { base, train, walk, all: base + train + walk };
}
export function target(p, kg = p.kg, adj = 0, today) {
  const out = burn(p, kg, today), old = age(p, today) >= 65, floor = p.sex === 'm' ? 1500 : 1200;
  const [share, cap] = { easy: [.12, 350], steady: [.2, 550], fast: [.25, 750] }[old && p.pace !== 'easy' ? 'easy' : p.pace];
  const losing = p.aim === 'lose' && !noDeficit(p, today) && kg > p.goal + .05, gaining = p.aim === 'build' && !noAim(p, today) && kg < p.goal - .05;
  const cut = losing ? Math.min(out.all * share, cap, kg * .01 * 7700 / 7) : 0; // never faster than 1% of body weight a week
  const plus = gaining ? Math.min(out.all * { easy: .05, steady: .1, fast: .15 }[p.pace], kg * .005 * 7700 / 7) : 0; // a small surplus: 0.25 to 0.5% of body weight a week at most
  const kcal = losing ? Math.max(floor, round(out.all - cut - adj, 10)) : round(out.all + plus - (gaining ? adj : 0), 10);
  // Protein: 1.6 g/kg, counted on a weight adjusted for extra fat so it stays realistic
  const lean = 25 * (p.cm / 100) ** 2, ref = kg > lean ? lean + (kg - lean) * .25 : kg;
  const protein = round(Math.min(ref * 1.6, kcal * .35 / 4), 5), fat = round(kcal * .3 / 9, 5);
  return { ...out, kcal, cut: losing ? Math.max(0, out.all - kcal) : 0, plus: gaining ? Math.max(0, kcal - out.all) : 0, floor, floored: losing && kcal === floor, losing, gaining, protein, fat, carbs: round((kcal - protein * 4 - fat * 9) / 4, 5) };
}
/* Day-by-day projection. The body burns less as it shrinks: about 22 kcal a day for each kg lost
   (Hall, 10 kcal per pound), so the curve flattens, unlike the old "7700 kcal per kg" straight line.
   share: how much of the planned deficit is really kept. */
export function project(p, { kg = p.kg, weeks = 52, share = 1, adj = 0, from = iso(new Date()) } = {}) {
  const pts = [{ w: 0, kg }]; let w = kg, reach = null; const first = burn(p, kg, from).all;
  let t = target(p, w, adj, from);
  for (let d = 1; d <= weeks * 7; d++) {
    if (d % 14 === 1) t = target(p, w, adj, from);
    if (t.losing && reach === null) { const out = first - 22 * (kg - w), eat = t.all - t.cut * share; w -= Math.max(0, out - eat) / 7700; }
    if (t.gaining && reach === null) { const out = first + 22 * (w - kg); w += Math.max(0, t.all + t.plus * share - out) / 7700; if (w >= p.goal - .05) { reach = d; w = p.goal; } }
    if (p.aim === 'lose' && reach === null && w <= p.goal + .05) { reach = d; w = Math.min(w, p.goal); }
    if (d % 7 === 0) pts.push({ w: d / 7, kg: w });
  }
  return { pts, reach };
}
export const at = (pts, w) => { const i = clamp(Math.floor(w), 0, pts.length - 1), n = pts[Math.min(i + 1, pts.length - 1)]; return pts[i].kg + (n.kg - pts[i].kg) * (w - i); };

// Weekly average beats a single weigh-in: water moves the scale by a kilo or more
export function trend(weights) {
  const k = Object.keys(weights).sort(); if (!k.length) return [];
  let e = weights[k[0]], prev = k[0];
  return k.map(d => { const a = 1 - Math.exp(-Math.max(1, daysBetween(prev, d)) / 7); e += (weights[d] - e) * (d === k[0] ? 1 : a); prev = d; return { d, kg: weights[d], avg: e }; });
}
// After three weeks of weigh-ins, compare real loss with planned loss and offer a small correction
export function checkup(p, weights, adj, last, today) {
  const t = trend(weights), from = last || p.since || p.start, use = t.filter(x => x.d >= from);
  if (use.length < 6 || daysBetween(use[0].d, today) < 21 || (p.aim === 'build' ? noAim : noDeficit)(p, today)) return null;
  const a = use.slice(0, 3).reduce((s, x) => s + x.kg, 0) / 3, z = use.slice(-3).reduce((s, x) => s + x.kg, 0) / 3;
  const weeks = daysBetween(use[1].d, use.at(-2).d) / 7; if (weeks < 2) return null;
  const real = (a - z) / weeks, now = target(p, z, adj, today);
  if (now.gaining) { const up = -real, plan = now.plus * 7 / 7700; return up < plan * .4 ? { kind: 'small', real: up, plan, adj: adj - 100 } : up > z * .006 ? { kind: 'big', real: up, plan, adj: adj + 100 } : { kind: 'on', real: up, plan, adj }; }
  if (!now.losing) return null;
  const plan = now.cut * 7 / 7700;
  if (real < plan * .5 && !now.floored) return { kind: 'slow', real, plan, adj: adj + 100 };
  if (real > z * .012) return { kind: 'quick', real, plan, adj: adj - 150 };
  return { kind: 'on', real, plan, adj };
}

// ---------- training ----------
export const weekNo = (p, day) => Math.max(0, Math.floor(daysBetween(p.start, day) / 7));
// Strength on up to four non-consecutive days where possible; the other chosen days are intervals and core
export function weekTypes(days) {
  const s = [...days].sort((a, b) => a - b), out = {}; let n = 0;
  if (s.length <= 2) { s.forEach(d => out[d] = 'strength'); return out; }
  s.forEach(d => { const prev = out[d - 1] === 'strength', wrap = d === 6 && out[0] === 'strength'; out[d] = !prev && !wrap && n < 4 ? (n++, 'strength') : 'cardio'; });
  return out;
}
export const typeOn = (p, day) => weekTypes(p.days)[fromIso(day).getDay()] || 'rest';
export const strong = (p, day) => { // how many strength days came before this one in the week
  const t = weekTypes(p.days), g = fromIso(day).getDay(); return Object.keys(t).filter(d => t[d] === 'strength' && +d < g).length;
};
export function ability(p, day) {
  const a = age(p, day), w = weekNo(p, day), base = { new: 1, some: 2, fit: 3 }[p.level], heavy = bmi(p.kg, p.cm) >= 35, careful = p.flags.includes('heart') || p.flags.includes('preg') || p.flags.includes('injury');
  const cap = careful ? 1 : a >= 60 || heavy ? 2 : 3;
  return { lvl: clamp(base + (w >= 6 ? 1 : 0), 1, cap), impact: base > 1 && a < 60 && !heavy && !careful, older: a >= 60, careful };
}
function pool(p, day, pat, eq, off) {
  const c = ability(p, day);
  return EX.filter(e => e.pat === pat && (!eq || e.eq === eq || !e.eq) && (p.bells || e.eq !== 'd') && e.lvl <= c.lvl && (!e.imp || c.impact) && !e.no.some(x => p.sore.includes(x)) && !off.includes(e.id));
}
function choose(p, day, pat, eq, turn, used, off) {
  const other = eq === 'd' ? 'b' : 'd';
  for (const [pt, q] of [[pat, eq], [pat, other], ['hinge', eq], ['core', 'b'], ['arms', eq], ['squat', other], ['hinge', other], ['push', other], ['pull', other]]) {
    let l = pool(p, day, pt, q, off).filter(e => !used.has(e.id)); if (!l.length) continue;
    const top = Math.max(...l.map(e => e.lvl)); if (q === 'b' && pt !== 'cardio' && pt !== 'core') l = l.filter(e => e.lvl >= top - (pt === 'squat' ? 1 : 0)); // hardest variation you are ready for
    const e = l[turn % l.length]; used.add(e.id); return e;
  }
  return null;
}
const PLAN = { A: [['squat', 'd'], ['push', 'b'], ['pull', 'd'], ['hinge', 'b'], ['pull', 'd'], ['core', 'b']], B: [['hinge', 'd'], ['squat', 'b'], ['push', 'd'], ['pull', 'b'], ['arms', 'd'], ['core', 'b']] };
const WARM = [['wmarch', 'circles', 'hinge', 'wsquat', 'swingleg', 'cat'], ['wmarch', 'circles', 'cat', 'wsquat', 'calf', 'hinge']];

export function startLoad(p, e) {
  if (e.eq !== 'd') return 0;
  const k = { new: .75, some: 1, fit: 1.25 }[p.level] * (p.sex === 'm' ? 1 : .7) * (age(p) >= 60 ? .8 : 1), ref = Math.min(p.kg, 25 * (p.cm / 100) ** 2);
  return clamp(round(e.load * ref * k, p.step), p.step, p.maxBell);
}
export const range = (p, e) => e.eq === 'd' ? (age(p) >= 60 ? [10, 15] : [8, 12]) : [8, 20];
export function dose(p, lifts, e) {
  const [lo] = range(p, e), s = lifts[e.id] || {}; return { w: e.eq === 'd' ? Math.min(s.w ?? startLoad(p, e), p.maxBell) : 0, r: s.r ?? (e.eq === 'd' ? lo : p.level === 'new' ? 8 : 10) };
}
// Double progression: first more reps, then more weight. feel: easy (4+ left), good (1 to 3 left), hard (none left)
export function progress(p, lifts, e, feel) {
  const [lo, hi] = range(p, e), d = dose(p, lifts, e), up = Math.min(p.maxBell, d.w + p.step); let { w, r } = d;
  if (feel === 'hard') { if (r > lo) r = Math.max(lo, r - 2); else if (w) w = Math.max(p.step, w - p.step); }
  else { r += feel === 'easy' ? 2 : 1; if (r > hi) { if (e.eq === 'd' && up > w) { w = up; r = lo; } else r = e.eq === 'd' ? Math.min(r, 20) : hi; } }
  return { w, r };
}
const secOf = (e, r) => Math.round(r * (e.spr || 3) * (e.uni ? 2 : 1));
export const total = steps => steps.reduce((s, x) => s + x.sec, 0);

/* The whole session as a flat list of timed steps.
   opt: { type, min, short (slept badly), fasting, lifts, off (swapped-out ids), swap {from: to} } */
export function session(p, day, opt = {}) {
  const lifts = opt.lifts || {}, off = opt.off || [], type = opt.type || (typeOn(p, day) === 'rest' ? 'strength' : typeOn(p, day));
  const wk = weekNo(p, day), block = Math.floor(wk / 4), light = wk % 5 === 4, c = ability(p, day), gentle = opt.short || opt.fasting || light;
  const hot = isHot(p.country, fromIso(day).getMonth()), T = (opt.min || p.min) * 60, letter = (strong(p, day) + wk * Object.values(weekTypes(p.days)).filter(x => x === 'strength').length) % 2 ? 'B' : 'A';
  const ok = id => !byId[id].no.some(x => p.sore.includes(x)), sw = e => { const t = e && byId[opt.swap?.[e.id]]; return t && ok(t.id) ? t : e; };
  const morning = rhythm(p, day).train.getHours() < 10, wt = clamp(T * .14 + (morning ? 30 : 0) + (c.older ? 30 : 0), 150, 390), ct = clamp(T * .14, 150, 360);
  const steps = [], used = new Set();
  const warm = [...WARM[letter === 'A' ? 0 : 1]]; warm.splice(1, 0, ...['angel', 'chin', 'open'].filter(ok).slice(0, 3).filter((_, i, a) => i === (wk * p.days.length + p.days.filter(d => d < fromIso(day).getDay()).length) % a.length)); // one posture move every time
  warm.splice(0, warm.length, ...warm.filter(ok)); const wn = Math.min(warm.length, Math.max(3, Math.round(wt / 45)));
  warm.slice(0, wn).forEach(id => steps.push({ k: 'warm', id, sec: Math.round(wt / wn / 5) * 5 }));
  let main = T - total(steps) - ct;
  const add = (e, x) => steps.push({ k: 'work', id: e.id, ...x }), rest = (sec, big) => steps.push({ k: 'rest', sec, big });

  const intervals = (budget, n, pat = 'cardio') => { // alternate dumbbell and bodyweight, work then breathe
    const on = c.careful || c.lvl === 1 ? 30 : c.lvl === 2 ? 35 : 40, offS = (c.lvl === 1 ? 30 : c.lvl === 2 ? 25 : 20) + (gentle ? 10 : 0) + (hot ? 5 : 0);
    const list = []; for (let i = 0; i < n; i++) { const e = sw(choose(p, day, pat, i % 2 ? 'b' : 'd', wk + i + (letter === 'B' ? 1 : 0), used, off)); if (!e || (list.length > 1 && (e.pat !== pat || (p.bells && pat === 'cardio' && e.eq !== (i % 2 ? 'b' : 'd'))))) break; list.push(e); }
    if (!list.length) return; const rounds = Math.max(1, Math.floor((budget + offS) / (list.length * (on + offS)))), cnt = Math.max(list.length, Math.min(Math.round((budget + offS) / (on + offS)), rounds * list.length + list.length - 1));
    for (let i = 0; i < cnt; i++) { const e = list[i % list.length]; add(e, { sec: on, part: 'cardio', w: dose(p, lifts, e).w, set: Math.floor(i / list.length) + 1, of: Math.ceil(cnt / list.length) }); rest(offS); }
  };

  if (type === 'strength') {
    const build = p.aim === 'build', fin = !build && T >= 25 * 60 && !opt.short && !opt.fasting ? main * .2 : 0; let budget = main - fin;
    const slots = PLAN[letter].map(([pt, eq], i) => [pt, p.mix === 'day' ? (letter === 'A' ? 'd' : 'b') : eq]);
    const cost = e => (e.hold ? 30 * (e.uni ? 2 : 1) : secOf(e, dose(p, lifts, e).r));
    const r1 = c.lvl === 1 ? 35 : 25, r2 = (c.lvl === 1 ? 60 : 50) + (build && T > 1500 ? 35 : 0) + (hot || opt.fasting ? 15 : 0);
    // choose pairs, then as many rounds as time allows; two or three rounds per pair
    let pairs = []; for (let i = 0; i < 6; i += 2) pairs.push([0, 1].map(j => sw(choose(p, day, slots[i + j][0], slots[i + j][1], block, used, off))).filter(Boolean));
    pairs = pairs.filter(x => x.length); const pc = pr => pr.reduce((s, e) => s + cost(e), 0) + r1 * (pr.length - 1) + r2, max = gentle ? 2 : build ? 6 : 4;
    let n = pairs.length; while (n > 2 && pairs.slice(0, n).reduce((s, x) => s + pc(x), 0) * (gentle ? 1.5 : 2) > budget * 1.05) n--;
    const abs = n < 3 && T >= 780 ? pairs.slice(n).flat().find(e => e.pat === 'core') || sw(choose(p, day, 'core', 'b', block, used, off)) : null; if (abs) budget -= cost(abs) + r1; // legs, hips, push, pull and core even on a short day
    pairs = pairs.slice(0, n); const R = pairs.map(() => 1); let spent = pairs.reduce((s, x) => s + pc(x), 0);
    for (let go = true; go;) { go = false; for (let i = 0; i < n; i++) if (R[i] < max && R[i] <= Math.min(...R) && spent + pc(pairs[i]) <= budget * 1.05) { R[i]++; spent += pc(pairs[i]); go = true; } }
    pairs.forEach((pr, i) => { for (let s = 1; s <= R[i]; s++) pr.forEach((e, j) => {
      const d = dose(p, lifts, e); add(e, e.hold ? { sec: cost(e), part: 'strength', set: s, of: R[i], w: d.w } : { sec: cost(e), reps: d.r, w: d.w, part: 'strength', set: s, of: R[i], ask: s === R[i] });
      rest(j < pr.length - 1 ? r1 : r2, j === pr.length - 1);
    }); });
    if (abs) { const d = dose(p, lifts, abs), t = cost(abs); add(abs, { sec: t, ...(abs.hold ? {} : { reps: d.r }), w: d.w, part: 'strength', set: 1, of: 1 }); rest(r1); main -= t + r1; }
    main -= spent; if (!build && main > (gentle ? 420 : 100)) intervals(main, main > 330 ? 4 : 2);
  } else if (type === 'cardio') {
    const core = main > 600 ? 180 : 0; intervals(main - core, main > 700 ? 6 : 4); if (core) { rest(20); intervals(core - 20, 2, 'core'); }
  }
  while (steps.at(-1)?.k === 'rest') steps.pop();
  if (opt.alt !== false) steps.forEach((s, i) => { // from the second round, a timed bodyweight move changes position halfway
    if (s.k !== 'work' || s.reps || s.set < 2 || byId[s.id].eq === 'd' || byId[s.id].uni || s.sec < 30) return;
    const l = options(p, day, s.id, steps).filter(e => e.hold && !e.uni && e.eq !== 'd'); if (l.length) s.alt = l[(i + wk) % Math.min(2, l.length)].id;
  });

  const did = new Set(steps.filter(s => s.k === 'work').map(s => byId[s.id].pat)); if (type === 'stretch') ['squat', 'hinge', 'push', 'pull'].forEach(x => did.add(x));
  const hold = c.older ? 40 : 30, left = type === 'stretch' ? T - total(steps) : Math.max(ct, Math.min(T - total(steps) - 15, 480));
  const score = e => e.m.filter(m => did.has(m)).length, st = EX.filter(e => e.pat === 'stretch' && ok(e.id)).sort((a, b) => score(b) - score(a)); let sum = 0; const pick = [];
  for (const e of st) { const s = hold * (e.uni ? 2 : 1); if (sum + s > left + 20 && pick.length >= 2) continue; pick.push(e); sum += s; }
  for (let i = 0, n = pick.length; n && type === 'stretch' && i < 300; i++) { const e = pick[i % n], s = hold * (e.uni ? 2 : 1); if (sum + s > left + 20) break; pick.push(e); sum += s; }
  if (steps.length) steps.push({ k: 'rest', sec: 20, big: 1 });
  pick.forEach(e => steps.push({ k: 'stretch', id: e.id, sec: hold * (e.uni ? 2 : 1) }));
  return { type, letter, light, gentle, hot, steps, sec: total(steps), kcal: energy(p, steps) };
}
export function energy(p, steps, kg = p.kg) {
  return Math.round(steps.reduce((s, x, i) => { const m = x.k === 'rest' ? (steps[i - 1]?.part === 'cardio' ? MET.cardio : MET.strength) : x.k === 'work' ? (x.part === 'cardio' ? MET.cardio : MET.strength) : MET[x.k]; return s + net(m, kg, x.sec / 60); }, 0));
}
// ---------- today's balance ----------
/* Out: a whole day of living, plus the walk and training really done. In: what was logged. gap > 0 is a deficit. */
export function balance(p, kg, d, done = []) {
  const live = bmr(p, kg) * PAL[p.job], walk = net(MET.walk, kg, d?.walk || 0), train = done.reduce((s, x) => s + x.kcal, 0), eaten = (d?.eat || []).reduce((s, x) => s + x.k, 0);
  return { live, walk, train, out: Math.round(live + walk + train), eaten, protein: (d?.eat || []).reduce((s, x) => s + (x.p || 0), 0), gap: Math.round(live + walk + train) - eaten };
}
// ---------- points: for what you do, never for what you weigh or how little you eat, and nothing is ever taken away ----------
export const POINTS = { train: 30, stretch: 15, back: 15, walk: 10, food: 10, weigh: 5, desk: 2 };
export function points(s) {
  const p = s.p, eat = !p.flags.includes('ed'), goal = walkGoal(p); let n = 0, last = null; const per = {};
  for (const x of [...s.done].sort((a, b) => a.d < b.d ? -1 : 1)) { per[x.d] = (per[x.d] || 0) + 1; if (per[x.d] > 2) continue; n += x.type === 'stretch' ? POINTS.stretch : POINTS.train; if (last && daysBetween(last, x.d) >= 5) n += POINTS.back; last = x.d; }
  for (const d of Object.values(s.days)) { if ((d.walk || 0) >= goal) n += POINTS.walk; if (eat && (d.eat || []).reduce((a, x) => a + x.k, 0) >= 800) n += POINTS.food; n += Math.min(4, d.desk || 0) * POINTS.desk; }
  return n + (eat ? Object.keys(s.weights).length * POINTS.weigh : 0);
}
export const away = (s, today) => { const l = s.done.reduce((a, x) => x.d > a ? x.d : a, ''); return l ? daysBetween(l, today) : 0; };
// Working sets for each muscle over the planned week. A pull also trains the arms, a press the shoulders, each as half a set.
export const MUSCLES = ['legs', 'hips', 'chest', 'back', 'arms', 'core'];
const WORKS = { squat: { legs: 1, hips: .5 }, hinge: { hips: 1 }, push: { chest: 1, arms: .5 }, pull: { back: 1, arms: .5 }, arms: { arms: 1 }, core: { core: 1 } };
export function weekSets(p, day, opt = {}) {
  const o = Object.fromEntries(MUSCLES.map(m => [m, 0])), g = fromIso(day).getDay(), sun = addDays(day, -g);
  for (const d of p.days) { const x = addDays(sun, d); if (typeOn(p, x) !== 'strength') continue; session(p, x, opt).steps.forEach(s => { if (s.k === 'work' && s.part === 'strength') for (const [m, n] of Object.entries(WORKS[byId[s.id].pat] || {})) o[m] += n; }); }
  return o;
}

// what the coloured lap on the home screen shows
export function parts(steps) {
  const o = []; steps.forEach((s, i) => { const k = s.k === 'work' ? s.part : s.k === 'rest' ? (o.at(-1)?.k ?? 'strength') : s.k; if (o.at(-1)?.k === k) { o.at(-1).sec += s.sec; o.at(-1).n++; } else o.push({ k, sec: s.sec, from: i, n: 1 }); }); return o;
}
// Two or four minutes against sitting. The office one is silent and needs no floor.
export function reset(p, place, n = 0) {
  const O = [['chin', 'squeeze', 'tall', 'hipopen'], ['stand', 'squeeze', 'chin', 'hipopen']], H = [['chin', 'angel', 'open', 'bridge', 'child'], ['squeeze', 'angel', 'deadbug', 'hipopen', 'child']], l = (place === 'home' ? H : O)[n % 2].filter(id => !byId[id].no.some(x => p.sore.includes(x)));
  return l.flatMap((id, i) => [...(i ? [{ k: 'rest', sec: 6 }] : []), { k: 'posture', id, sec: (place === 'home' ? 40 : 25) + (byId[id].uni ? 15 : 0) }]);
}
export function swaps(p, day, id, off = []) { const e = byId[id]; return EX.filter(x => x.id !== id && x.pat === e.pat && (e.pat !== 'core' || x.hold) && (p.bells || x.eq !== 'd') && x.lvl <= Math.max(ability(p, day).lvl, e.lvl) && (!x.imp || ability(p, day).impact) && !x.no.some(s => p.sore.includes(s))); }

// ---------- another position for the same muscles ----------
export const position = e => { const q = e.pose[0], z = e.pose.at(-1); return e.prop === 'chair' && e.pat === 'posture' ? 'seat' : Math.abs(q.t) > 60 && q.p[1] > 105 || q.p[1] > 105 && z.p[1] > 105 && !e.prop ? 'floor' : 'stand'; };
export function options(p, day, id, steps = []) { // different positions first, moves already planned today last
  const used = new Set(steps.map(s => s.id)), at = position(byId[id]), rank = e => (used.has(e.id) ? 2 : 0) + (position(e) === at ? 1 : 0);
  return swaps(p, day, id).sort((a, b) => rank(a) - rank(b));
}
export function change(p, lifts, steps, i, to) { // from this step on, the new move takes the place of the old one
  const from = steps[i].id, e = byId[to], d = dose(p, lifts, e);
  return steps.map((s, n) => { if (n < i || s.id !== from || s.k !== steps[i].k) { if (n >= i && s.alt === to) { const { alt, ...x } = s; return x; } return s; }
    const { reps, ask, alt, w, ...x } = s; if (s.k !== 'work') return { ...x, id: to };
    const last = !steps.slice(n + 1).some(q => q.id === from && q.k === 'work'); return { ...x, id: to, w: d.w, ...(e.hold ? { sec: s.part === 'cardio' ? s.sec : 30 * (e.uni ? 2 : 1) } : { sec: secOf(e, d.r), reps: d.r, ask: last }) }; });
}

export function meals(p, kcal, protein, fasting) {
  return (fasting ? [['Iftar', .4, 1], ['Evening meal', .25, 2], ['Suhoor', .35, 0]] : [['Breakfast', .25, 0], ['Lunch', .35, 1], ['Dinner', .3, 2], ['Snack', .1, 3]])
    .map(([n, s, i]) => ({ n, i, kcal: round(kcal * s, 10), protein: round(protein * s, 1) }));
}

// ---------- saved data ----------
export const fresh = () => ({ v: 1, p: null, weights: {}, waist: {}, days: {}, foods: {}, lifts: {}, swap: {}, done: [], lv: null, adj: 0, checked: null, set: { voice: true, beep: true, buzz: true, quran: true, hadith: true, said: true, nudge: 0, lang: 'en', radio: null, tune: true, fun: true, noshape: false, alt: true } });
export function clean(x) { // never trust a file: keep known fields with sane values
  if (!x || typeof x !== 'object' || x.v !== 1) throw new Error('This is not a Himma backup.');
  const s = fresh(), D = /^\d{4}-\d\d-\d\d$/, num = (v, a, b, d) => Number.isFinite(+v) && v !== null && v !== '' ? clamp(+v, a, b) : d, one = (v, l, d) => l.includes(v) ? v : d, sub = (v, l) => Array.isArray(v) ? l.filter(i => v.includes(i)) : [];
  const dict = (o, f) => { const r = {}; for (const [k, v] of Object.entries(o && typeof o === 'object' ? o : {})) if (D.test(k)) { const y = f(v); if (y !== null) r[k] = y; } return r; };
  if (x.p) { const p = x.p, d = DEFAULTS, y = new Date().getFullYear(); s.p = {
    sex: one(p.sex, ['m', 'f'], 'm'), born: Math.round(num(p.born, y - 100, y - 10, d.born)), cm: num(p.cm, 120, 230, d.cm), kg: num(p.kg, 30, 350, d.kg), goal: num(p.goal, 30, 350, d.goal), pace: one(p.pace, ['easy', 'steady', 'fast'], 'steady'),
    country: /^[A-Z]{2}$/.test(p.country) ? p.country : 'MA', lowBmi: !!p.lowBmi, imperial: !!p.imperial, sleep: num(p.sleep, 3, 12, 7), days: sub(p.days, [0, 1, 2, 3, 4, 5, 6]), min: num(p.min, 10, 90, 30), follow: one(p.follow, ['prayer', 'fixed'], 'prayer'), train: one(p.train, Object.keys(SLOTS), 'clock'), bed: num(p.bed, 0, 300, 60), adjF: num(p.adjF, -30, 30, 0), adjI: num(p.adjI, -30, 30, 0), city: towns(p.country).find(t => t.n === p.city?.n) || null, at: /^([01]\d|2[0-3]):[0-5]\d$/.test(p.at) ? p.at : d.at,
    bells: !!p.bells, step: num(p.step, .5, 5, 2), maxBell: num(p.maxBell, 1, 60, 12), mix: one(p.mix, ['move', 'day'], 'move'), level: one(p.level, ['new', 'some', 'fit'], 'new'), job: one(p.job, ['sit', 'feet', 'hard'], 'sit'),
    sore: sub(p.sore, ['knee', 'back', 'shoulder']), flags: sub(p.flags, ['heart', 'preg', 'meds', 'ed', 'injury']), start: D.test(p.start) ? p.start : iso(new Date()), since: D.test(p.since) ? p.since : null, shape: one(p.shape, SHAPES, null), aim: one(p.aim, AIMS, +p.goal < +p.kg - .05 ? 'lose' : 'keep') }; if (!s.p.days.length) s.p.days = [1, 3, 5]; }
  s.weights = dict(x.weights, v => num(v, 30, 350, null)); s.waist = dict(x.waist, v => num(v, 40, 250, null));
  s.days = dict(x.days, v => v && typeof v === 'object' ? { sleep: num(v.sleep, 0, 14, undefined), walk: num(v.walk, 0, 600, 0), water: num(v.water, 0, 40, 0), fast: !!v.fast, desk: num(v.desk, 0, 50, 0), eat: Array.isArray(v.eat) ? v.eat.slice(0, 40).map(e => ({ n: String(e?.n ?? '').slice(0, 60), k: num(e?.k, 0, 5000, 0), ...(e?.p ? { p: num(e.p, 0, 500, 0) } : {}), ...(Object.hasOwn(food, e?.i) ? { i: e.i, q: num(e.q, .1, 3000, 1), u: /^[a-z]{1,6}$/.test(e.u) ? e.u : 'g' } : {}) })) : [] } : null);
  for (const [k, v] of Object.entries(x.lifts || {})) if (Object.hasOwn(byId, k)) s.lifts[k] = { w: num(v?.w, 0, 60, 0), r: num(v?.r, 1, 30, 8) };
  for (const [k, v] of Object.entries(x.swap || {})) if (Object.hasOwn(byId, k) && Object.hasOwn(byId, v)) s.swap[k] = v;
  for (const [k, v] of Object.entries(x.foods || {}).slice(-200)) if (k !== '__proto__') s.foods[k.slice(0, 60)] = num(v, 0, 5000, 0);
  s.done = (Array.isArray(x.done) ? x.done : []).filter(d => d && D.test(d.d)).slice(-3000).map(d => ({ d: d.d, type: one(d.type, ['strength', 'cardio', 'stretch'], 'strength'), min: num(d.min, 0, 300, 0), kcal: num(d.kcal, 0, 3000, 0) }));
  s.lv = num(x.lv, 1, 999, null); s.adj = num(x.adj, -400, 400, 0); s.checked = D.test(x.checked) ? x.checked : null; for (const k of ['voice', 'beep', 'buzz']) s.set[k] = x.set?.[k] !== false; for (const k of ['quran', 'hadith', 'said']) s.set[k] = x.set?.[k] !== false; s.set.lang = one(x.set?.lang, ['en', 'ar'], 'en'); { const q = x.set?.radio; if (q && /^https:\/\//.test(q.u) && q.u.length < 500) s.set.radio = { n: String(q.n ?? '').slice(0, 60), u: q.u }; } s.set.noshape = x.set?.noshape === true; s.set.fun = x.set?.fun !== false; s.set.tune = x.set?.tune !== false; s.set.alt = x.set?.alt !== false; s.set.nudge = one(x.set?.nudge, [0, 30, 45, 60], 0); return s;
}

export const SOURCES = [
  ['Calories you burn at rest', 'Mifflin-St Jeor equation, which uses sex, age, height and weight. It is an estimate, so the app corrects it with your own weigh-ins.', 'https://pubmed.ncbi.nlm.nih.gov/23631843/'],
  ['Why the loss slows down', 'A lighter body burns less, about 10 kcal a day for every pound lost (Hall and colleagues). Straight-line promises ignore this.', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3880593'],
  ['The 3,500 kcal rule promises too much', 'In seven supervised studies people lost 20 lb on average where the rule predicted nearly 28 lb.', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4024447'],
  ['Lifting while eating less', 'In a 2025 network meta-analysis, cutting calories alone lost muscle. Adding exercise protected it.', 'https://www.frontiersin.org/articles/10.3389/fnut.2025.1579024/full'],
  ['Weekly movement', 'WHO: 150 to 300 active minutes a week, plus strength work on two or more days.', 'https://www.ncbi.nlm.nih.gov/books/NBK566048/'],
  ['Full body or split', 'In 14 studies with 392 people, both built the same strength and muscle when the total work was equal. Full body needs fewer days, and a missed day costs less.', 'https://pubmed.ncbi.nlm.nih.gov/38595233/'],
  ['How many sets', 'The 2026 American College of Sports Medicine position: train every major muscle at least twice a week, 2 to 3 sets for strength, and about 10 sets a week per muscle for the most growth. Light and heavy weights both build muscle.', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12965823'],
  ['Belly fat', 'In 13 studies with 1,158 people, training one area did not burn the fat on it. The belly shrinks when the whole body loses fat, so the plan trains all of you.', 'https://doi.org/10.5114/HM.2022.110373'],
  ['Building muscle', 'Researchers suggest eating 5 to 20% above what you burn and gaining 0.25 to 0.5% of your weight a week. In their small trial, gaining faster mostly added fat.', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10620361/'],
  ['Calories in food', 'Values come from the US Department of Agriculture. Dishes such as tagine are worked out from a typical home recipe, so treat them as estimates.', 'https://fdc.nal.usda.gov/'],
  ['Points and levels', 'In 16 trials with 2,407 people, turning activity into a game helped people move more. Much of the effect faded once the game stopped, so points here only reward habits you can keep.', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8767479/'],
  ['Coming back after a break', 'A study of 61,293 gym members compared 54 ideas. The best one gave a small reward for returning after a missed workout. That is why coming back earns extra points, and missing a day costs none.', 'https://www.hks.harvard.edu/publications/megastudies-improve-impact-applied-behavioural-science'],
  ['Writing it down', 'In 138 studies with 19,951 people, checking progress helped people reach their goals, and more so when they recorded it.', 'https://eprints.whiterose.ac.uk/id/eprint/91437/'],
  ['Protein', 'Muscle gains level off at about 1.6 g per kg a day (49 studies, 1,863 people).', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5867436/'],
  ['Sleep', 'On the same diet, short sleep cut the share of weight lost as fat by 55%. A small study of 10 people, so treat it as a strong hint.', 'https://pubmed.ncbi.nlm.nih.gov/20921542/'],
  ['Prayer times', 'Worked out on your device from the sun, with the angles used in your country. In Morocco they match the printed Fajr and Isha. Your mosque may differ by a few minutes, which you can adjust.', 'https://praytimes.org/docs/methods'],
  ['How to sit', 'The UK Health and Safety Executive guidance on screens, chairs and shoulders. It also prefers short breaks often: 5 to 10 minutes an hour beats 20 minutes every two hours.', 'https://hse.gov.uk/msd/dse/good-posture.htm'],
  ['Posture can be trained', 'In 22 trials with 903 people, strength and stretching improved forward head, rounded shoulders and a rounded upper back, mostly over 6 to 12 weeks. Results varied a lot between trials.', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10832142'],
  ['Breaking up sitting', 'Walking 5 minutes every half hour lowered blood sugar and blood pressure. One minute every half hour already lowered blood pressure. A small study of 11 people.', 'https://www.cuimc.columbia.edu/node/25711'],
  ['Calories per activity', '2024 Compendium of Physical Activities. The app counts only what exercise adds, on the cautious side.', 'https://pacompendium.com/conditioning-exercise'],
  ['Healthy weight and background', 'NICE uses lower BMI cut-offs for Asian, Middle Eastern, Black African and African-Caribbean backgrounds, and a waist under half your height.', 'https://www.nice.org.uk/guidance/NG246/chapter/Identifying-and-assessing-overweight-obesity-and-central-adiposity'],
  ['Lowest calorie levels', 'The app never goes below 1,200 kcal for women or 1,500 for men, the lower end of the American Academy of Family Physicians ranges.', 'https://www.aafp.org/pubs/afp/issues/2016/0901/p361-s1.html'],
];
