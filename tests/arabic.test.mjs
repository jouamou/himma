import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { UI, EXAR, FOODAR, SCI, TOWNS, SAID } from '../ar.js'; import { EX, FOOD } from '../data.js'; import { CITIES } from '../cities.js'; import { WORDS } from '../words.js'; import { SOURCES, SLOTS, clean, fresh } from '../engine.js'; import { fill } from '../lang.js';
test('every phrase, move, meal, source and town has Arabic', () => {
  const s = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8'), miss = [];
  for (let i = 0; (i = s.indexOf('L`', i)) >= 0; i += 2) { if (/[\w$]/.test(s[i - 1])) continue; let j = i + 2, k = ''; while (s[j] !== '`') { if (s[j] === '$' && s[j + 1] === '{') { j += 2; for (let d = 1; d; j++) { if (s[j] === '{') d++; if (s[j] === '}') d--; } k += '{}'; } else k += s[j++]; } if (UI[k] === undefined) miss.push(k); }
  assert.deepEqual(miss, []); for (const v of Object.values(SLOTS)) assert.ok(UI[v]); for (const e of EX) assert.equal(EXAR[e.id]?.length, 2, e.id);
  for (const r in FOOD) FOOD[r].forEach((m, i) => assert.equal(FOODAR[r][i].length, m.length)); assert.equal(SCI.length, SOURCES.length); for (const c in TOWNS) assert.equal(TOWNS[c].split('؛').length, CITIES[c].split(';').length, c); for (const w of WORDS) assert.ok(SAID[w.s] || SAID[w.e], w.s);
});
test('placeholders match, and counting and gender work', () => {
  for (const [k, v] of Object.entries(UI)) { const n = (k.match(/\{\}/g) || []).length, u = new Set((v.match(/\{\d/g) || [])); assert.equal(u.size, n, k); for (const w of [true, false]) assert.ok(!/[{}~[\]|]/.test(fill(v, [3, 3, 3], w)), k); }
  const f = '{0:واحد|اثنان|# قليل|# كثير}'; assert.deepEqual([1, 2, 5, 15, 103].map(n => fill(f, [n], false)), ['واحد', 'اثنان', '5 قليل', '15 كثير', '103 قليل']); assert.equal(fill('ارفع~ [قف|قفي]', [], true), 'ارفعي قفي');
});
test('older saved data stays in English', () => { const s = fresh(); delete s.set.lang; assert.equal(clean(s).set.lang, 'en'); s.set.lang = 'ar'; assert.equal(clean(s).set.lang, 'ar'); });
