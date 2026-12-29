import test from 'node:test'; import assert from 'node:assert/strict';
import { DEFAULTS, target, project, session, total, weekTypes, progress, clean, fresh, noDeficit, checkup, addDays, bmiBand, iso } from '../engine.js';
import { EX, byId, CODES, FOOD, regionOf } from '../data.js';
const P = o => ({ ...DEFAULTS, start: '2027-01-04', ...o }), D = '2027-01-04';
test('Mifflin and target are right for a known person', () => {
  const t = target(P({ born: 1987, kg: 90, cm: 178, goal: 80 }), 90, 0, D); // BMR 900+1112.5-200+5
  assert.ok(Math.abs(t.base - 1817.5 * 1.4) < .1); assert.ok(t.kcal > 1500 && t.kcal < t.all); assert.ok(t.cut <= 555);
});
test('never below the floor, never faster than 1% a week, over every body', () => {
  for (const sex of ['m', 'f']) for (const kg of [50, 70, 95, 140]) for (const cm of [150, 175, 195]) for (const born of [2005, 1980, 1950]) for (const pace of ['easy', 'steady', 'fast']) {
    const p = P({ sex, kg, cm, born, pace, goal: kg - 8 }), t = target(p, kg, 0, D);
    assert.ok(t.kcal >= (sex === 'm' ? 1500 : 1200)); assert.ok(t.cut * 7 / 7700 <= kg * .01 + .02); assert.ok(t.carbs > 0);
    const { pts } = project(p, { from: D }); pts.forEach((x, i) => { if (i) assert.ok(x.kg <= pts[i - 1].kg + 1e-9 && x.kg >= p.goal - .1); });
  }
});
test('projection slows down and partial effort loses less', () => {
  const p = P({ kg: 110, goal: 70 }), a = project(p, { from: D }).pts, b = project(p, { from: D, share: .6 }).pts;
  assert.ok(a[0].kg - a[12].kg > a[40].kg - a[52].kg); assert.ok(b[26].kg > a[26].kg); assert.ok(a[0].kg - a[52].kg < target(p, 110, 0, D).cut * 364 / 7700);
});
test('no deficit when it would be unsafe', () => { for (const o of [{ flags: ['preg'] }, { flags: ['ed'] }, { born: 2012 }, { kg: 50, cm: 180, goal: 45 }]) { assert.ok(noDeficit(P(o), D)); assert.equal(target(P(o), P(o).kg, 0, D).losing, false); } });
test('sessions fit the time, warm up first, stretch last, respect limits', () => {
  let worst = 0;
  for (const min of [10, 15, 20, 30, 45, 60, 90]) for (const level of ['new', 'some', 'fit']) for (const born of [2000, 1955]) for (const bells of [true, false]) for (const sore of [[], ['knee', 'back', 'shoulder']]) for (const type of ['strength', 'cardio', 'stretch']) for (const w of [0, 4, 9]) for (const short of [false, true]) {
    const p = P({ min, level, born, bells, sore }), s = session(p, addDays(D, w * 7 + 2), { type, short }), tag = JSON.stringify({ min, level, born, bells, sore, type, w, short, got: s.sec / 60 });
    assert.equal(s.steps[0].k, 'warm', tag); assert.equal(s.steps.at(-1).k, 'stretch', tag);
    const over = s.sec / 60 / min; worst = Math.max(worst, Math.abs(over - 1)); assert.ok(over < 1.16 && over > (short ? .55 : .74), tag);
    for (const x of s.steps) { assert.ok(x.sec > 0 && Number.isFinite(x.sec), tag); if (x.id) { const e = byId[x.id]; assert.ok(!e.no.some(n => sore.includes(n)), tag + x.id); if (!bells) assert.notEqual(e.eq, 'd'); if (born === 1955) assert.ok(!e.imp); } }
    if (type !== 'stretch') assert.ok(s.steps.some(x => x.k === 'work'), tag);
  }
  console.log('worst time error', worst.toFixed(2));
});
test('dumbbell and bodyweight moves alternate', () => {
  for (const o of [{}, { level: 'some' }, { level: 'fit', min: 45 }]) for (const type of ['strength', 'cardio']) for (const d of [0, 2, 9]) {
    const w = session(P(o), addDays(D, d), { type }).steps.filter(s => s.k === 'work' && byId[s.id].pat !== 'core'), e = w.map(x => byId[x.id].eq); let same = 0; e.forEach((x, i) => { if (i && x === e[i - 1]) same++; });
    assert.ok(same <= e.length * .25, JSON.stringify(w.map(x => x.id)));
  }
  const day = session(P({ mix: 'day' }), D, { type: 'strength' }); assert.ok(day.steps.filter(s => s.reps).every(s => byId[s.id].eq === 'd'));
});
test('strength days are spread out', () => { assert.deepEqual(weekTypes([1, 3, 5]), { 1: 'strength', 3: 'strength', 5: 'strength' }); const t = weekTypes([0, 1, 2, 3, 4, 5, 6]); for (let i = 0; i < 7; i++) assert.ok(!(t[i] === 'strength' && t[(i + 1) % 7] === 'strength')); });
test('progress adds reps, then weight, and backs off', () => {
  const p = P(), e = byId.rdl; assert.deepEqual(progress(p, { rdl: { w: 6, r: 12 } }, e, 'good'), { w: 8, r: 8 }); assert.deepEqual(progress(p, { rdl: { w: 6, r: 8 } }, e, 'hard'), { w: 4, r: 8 }); assert.deepEqual(progress(p, { rdl: { w: 6, r: 8 } }, e, 'easy'), { w: 6, r: 10 });
});
test('check-up offers a correction only with enough data', () => {
  const p = P({ kg: 90, goal: 80 }), flat = {}, few = { [D]: 90 }; for (let i = 0; i < 28; i += 3) flat[addDays(D, i)] = 90;
  assert.equal(checkup(p, few, 0, null, addDays(D, 28)), null); assert.equal(checkup(p, flat, 0, null, addDays(D, 28)).kind, 'slow');
});
test('backups survive a round trip and hostile files are cleaned', () => {
  const s = fresh(); s.p = P({}); s.weights[D] = 88; assert.deepEqual(clean(JSON.parse(JSON.stringify(s))), s);
  const bad = clean({ v: 1, p: { kg: '<img>', country: '<b>' }, weights: { x: 1, [D]: 'NaN' }, lifts: { __proto__: 1, constructor: { w: 1 } }, days: { [D]: { eat: [null] } } }); assert.equal(bad.p.kg, 85); assert.equal(bad.p.country, 'MA'); assert.deepEqual(bad.weights, {}); assert.deepEqual(bad.lifts, {});
  assert.throws(() => clean({}));
});
test('data is complete', () => { assert.equal(new Set(CODES).size, CODES.length); for (const c of CODES) assert.ok(FOOD[regionOf(c)]); assert.equal(new Set(EX.map(e => e.id)).size, EX.length); for (const e of EX) { assert.ok(e.pose.length && e.tip); if (e.eq === 'd') assert.ok(e.load); } });
