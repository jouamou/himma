import test from 'node:test'; import assert from 'node:assert/strict';
import { heat, tint } from '../heat.js'; import { DEFAULTS, session, options, change, addDays, total } from '../engine.js'; import { byId } from '../data.js';
const D = '2027-01-04', P = o => ({ ...DEFAULTS, start: D, ...o }), lin = c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
test('training starts calm, peaks once near the end and cools down', () => {
  for (const type of ['strength', 'cardio']) for (const min of [15, 30, 60]) for (const level of ['new', 'fit']) {
    const s = session(P({ min, level }), D, { type }).steps, h = heat(s), work = s.map((x, i) => [x, h[i]]).filter(([x]) => x.k === 'work').map(x => x[1]);
    assert.ok(h.every(x => x >= 0 && x <= 1)); assert.ok(h[0] < .11); assert.equal(work.at(-1), 1); assert.ok(work.slice(0, -1).every(x => x < 1)); assert.ok(work[0] < .35, `${type} ${min} ${work[0]}`); assert.equal(h.at(-1), 0);
  }
  assert.ok(heat(session(P(), D, { type: 'stretch', min: 10 }).steps).every(x => x <= .1));
});
test('calm is not red, the peak is, and white text stays readable on all of it', () => {
  const a = tint(0), b = tint(1); assert.ok(a[0] < a[1] && a[0] < a[2]); assert.ok(b[0] > .65 && b[1] < .25);
  for (let h = 0; h <= 1; h += .02) { const [r, g, c] = tint(h).map(lin); assert.ok(1.05 / (.2126 * r + .7152 * g + .0722 * c + .05) >= 5, h); }
});
test('position switches suit the person, and changing a move keeps the session valid', () => {
  let seen = 0; for (const type of ['strength', 'cardio']) for (const level of ['new', 'some', 'fit']) for (const sore of [[], ['knee'], ['shoulder', 'back']]) for (const w of [0, 7, 14]) {
    const p = P({ level, sore, min: 45 }), day = addDays(D, w), s = session(p, day, { type }).steps;
    for (const x of s) if (x.alt) { seen++; const e = byId[x.alt]; assert.ok(e.hold && !e.uni && e.eq !== 'd' && x.alt !== x.id && !x.reps); assert.ok(!e.no.some(n => sore.includes(n))); if (level === 'new') assert.ok(!e.imp); }
    const i = s.findIndex(x => x.k === 'work'), o = options(p, day, s[i].id, s); for (const e of o) assert.ok(!e.no.some(n => sore.includes(n)));
    if (o.length) { const n = change(p, {}, s, i, o[0].id); assert.equal(n.length, s.length); assert.equal(n[i].id, o[0].id); assert.ok(!n.slice(i).some(x => x.id === s[i].id && x.k === 'work')); assert.ok(Number.isFinite(total(n)) && n.every(x => x.sec > 0)); assert.ok(byId[o[0].id].hold ? !n[i].reps : n[i].reps > 0); }
  }
  assert.ok(seen > 5); assert.ok(session(P({ min: 45 }), D, { type: 'cardio', alt: false }).steps.every(x => !x.alt));
});
test('every move has a nickname', async () => { const { nick } = await import('../coach.js'), { EX } = await import('../data.js'); for (const e of EX) assert.ok(nick(e.id), e.id); });
