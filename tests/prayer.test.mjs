// Compared with adhan-js: npm i adhan somewhere, then ADHAN=/path/to/adhan/lib/bundles/adhan.esm.min.js node --test tests/prayer.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict';
import { prayers } from '../prayer.js'; import { CITIES } from '../cities.js'; import { CODES } from '../data.js';
const list = c => CITIES[c].split(';').map(x => { const [n, a, b] = x.split(','); return { n, lat: +a, lon: +b }; });
test('every town gives six times in order, all year', () => { for (const c of CODES) for (const p of list(c)) for (const d of ['2027-01-04', '2027-03-20', '2027-06-21', '2027-09-22', '2027-12-21']) { if (Math.abs(p.lat) > 65) continue; const t = Object.values(prayers(d, p, c)).map(Number); t.forEach((x, i) => assert.ok(Number.isFinite(x) && (!i || x > t[i - 1]), `${c} ${p.n} ${d} ${i}`)); } });
test('matches adhan-js within two minutes', { skip: !process.env.ADHAN }, async () => {
  const A = await import(process.env.ADHAN), ang = { MA: [19, 17], EG: [19.5, 17.5], ID: [20, 18], US: [15, 15], ZA: [18, 17], FR: [12, 12], GB: [18, 17] }; let worst = 0;
  for (const c in ang) for (const p of list(c)) for (let m = 1; m <= 12; m++) { const d = `2027-${String(m).padStart(2, '0')}-14`, P = A.CalculationMethod.Other(); [P.fajrAngle, P.ishaAngle] = ang[c]; if (c === 'MA') Object.assign(P.adjustments, { sunrise: -3, dhuhr: 5, maghrib: 5 }); // as the ministry prints them
    P.highLatitudeRule = Math.abs(p.lat) > 48 ? A.HighLatitudeRule.SeventhOfTheNight : A.HighLatitudeRule.MiddleOfTheNight;
    const a = new A.PrayerTimes(new A.Coordinates(p.lat, p.lon), new Date(2027, m - 1, 14, 12), P), b = prayers(d, p, c); for (const k of ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha']) { const e = Math.abs(a[k] - b[k]) / 6e4; worst = Math.max(worst, e); assert.ok(e <= 2, `${c} ${p.n} ${d} ${k} ${e}`); } }
  console.log('worst difference, minutes', worst);
});
test('close to the official Moroccan times (Casablanca, 27 October 2026, as printed by Le Matin)', () => {
  const t = prayers('2026-10-27', { lat: 33.59, lon: -7.61 }, 'MA'), want = { fajr: '05:16', sunrise: '06:42', dhuhr: '12:20', asr: '15:19', maghrib: '17:48', isha: '19:02' };
  for (const k in want) { const got = t[k].toISOString().slice(11, 16), m = x => x.slice(0, 2) * 60 + +x.slice(3); console.log(k, got, want[k]); assert.ok(Math.abs(m(got) - m(want[k])) <= 6, k); }
});
import { DEFAULTS, rhythm, reset, clean, fresh, addDays, total } from '../engine.js'; import { WORDS } from '../words.js'; import { byId } from '../data.js';
test('the day follows the prayers', () => {
  for (const c of ['MA', 'FR', 'ID', 'SA']) for (let i = 0; i < 365; i += 5) for (const train of ['fajr', 'dhuhr', 'asr', 'before', 'maghrib', 'isha']) { const r = rhythm({ ...DEFAULTS, country: c, train }, addDays('2027-01-01', i)); assert.ok(r.wake < r.bed && r.night > 120 && r.night < 840, c + i + r.night); if (train === 'before') assert.ok(+r.train + 30 * 6e4 < +r.pr.maghrib); }
  assert.equal(rhythm({ ...DEFAULTS, follow: 'fixed' }, '2027-01-01').train.getHours(), 18);
});
test('desk breaks are short, need no floor and respect sore spots', () => { for (const n of [0, 1]) for (const sore of [[], ['shoulder', 'knee', 'back']]) { const o = reset({ sore }, 'office', n); assert.ok(o.filter(x => x.id).every(x => byId[x.id].desk && !byId[x.id].no.some(y => sore.includes(y)))); assert.ok(total(o) >= 75 && total(o) <= 150, String(total(o))); assert.ok(total(reset({ sore }, 'home', n)) <= 270); } });
test('old saved data opens and moves to the new rhythm', () => { const s = fresh(); s.p = { ...DEFAULTS }; for (const k of ['follow', 'train', 'bed', 'city']) delete s.p[k]; const c = clean(JSON.parse(JSON.stringify(s))); assert.equal(c.p.follow, 'prayer'); assert.equal(c.p.train, 'clock'); assert.equal(c.p.city, null); });
test('every daily word has a source', () => { for (const w of WORDS) assert.ok(w.e && w.s && (w.k === 'w' || (w.a && w.u))); });
