import { EX, byId, CODES, FOOD, regionOf, isHot, imperial, lowerBmi, weekStart } from './data.js';
import * as E from './engine.js';
import { figure, drawing } from './figure.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], app = $('#app'), dlg = $('#dlg'), tabs = $('#tabs');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const KEY = 'himma', LIVE = 'himma-live';
let mem = {}; const store = { get(k) { try { return localStorage.getItem(k); } catch { return mem[k] ?? null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { mem[k] = v; } }, del(k) { try { localStorage.removeItem(k); } catch { /* memory only */ } delete mem[k]; } };
let S; try { S = E.clean(JSON.parse(store.get(KEY))); } catch { S = E.fresh(); }
const save = () => store.set(KEY, JSON.stringify(S));
const today = () => E.iso(new Date()), day = (d = today()) => S.days[d] ??= { walk: 0, water: 0, fast: false, eat: [] };
let tab = 'today', minToday = null, P = null;

const I = {
  today: '<path d="M8 5h8a7 7 0 0 1 0 14H8A7 7 0 0 1 8 5Z"/><path d="M8 10h8a2 2 0 0 1 0 4H8a2 2 0 0 1 0-4Z"/>', plan: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>', food: '<path d="M4 12h16a8 8 0 0 1-16 0ZM12 8c0-3 2-4 4-4"/>', progress: '<path d="M4 6c5 1 7 11 16 12M15 18h5v-5"/>',
  gear: '<path d="M4 8h9M19 8h1M4 16h1M11 16h9"/><circle cx="16" cy="8" r="2.6"/><circle cx="8" cy="16" r="2.6"/>', go: '<path d="m9 5 7 7-7 7"/>', back: '<path d="m15 5-7 7 7 7"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
  play: '<path d="M8 5.5v13l11-6.5Z"/>', pause: '<path d="M8 5v14M16 5v14" stroke-width="4"/>', next: '<path d="m6 6 8 6-8 6ZM18 6v12"/>', prev: '<path d="m18 6-8 6 8 6ZM6 6v12"/>', on: '<path d="M4 10v4h4l5 4V6L8 10ZM17 9a4 4 0 0 1 0 6"/>', off: '<path d="M4 10v4h4l5 4V6L8 10ZM17 10l4 4M21 10l-4 4"/>',
};
const ic = (n, c = 'ic') => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const fmt = n => Math.round(n).toLocaleString('en'), mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const LB = 2.20462, wt = (kg, dp = 1) => { const v = S.p?.imperial ? kg * LB : kg; return `${(+v.toFixed(dp)).toLocaleString('en')} ${S.p?.imperial ? 'lb' : 'kg'}`; };
const load = (e, w) => `${S.p.imperial ? Math.round(w * LB) + ' lb' : +w.toFixed(1) + ' kg'}${e.one ? '' : ' each'}`;
const dstr = (d, o = { day: 'numeric', month: 'long' }) => E.fromIso(d).toLocaleDateString('en-GB', o);
const NAME = { strength: 'Strength', cardio: 'Intervals', stretch: 'Stretching', warm: 'Warm-up', rest: 'Rest day' }, DN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
let names; try { names = new Intl.DisplayNames(['en'], { type: 'region' }); } catch { /* codes are shown */ } const cname = c => names?.of(c) || c;
const cur = () => E.trend(S.weights).at(-1)?.avg ?? S.p.kg;
const toast = t => { const n = $('#toast'); n.textContent = t; n.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => n.classList.remove('on'), 2600); };

// ---------- the lap ----------
const OVAL = 'M170 10H250A70 70 0 0 1 250 150H90A70 70 0 0 1 90 10H170';
function oval(segs, extra = '') {
  const sum = segs.reduce((s, x) => s + x.sec, 0) || 1; let at = 0;
  return `<svg class="oval" viewBox="10 0 320 160" aria-hidden="true"><path class="lane" d="${OVAL}"/>${segs.map(s => { const len = s.sec / sum * 100, r = `<path class="${s.k}" pathLength="100" stroke-dasharray="${Math.max(.1, len - (segs.length > 1 ? .9 : 0)).toFixed(2)} 100" stroke-dashoffset="${(-at).toFixed(2)}" d="${OVAL}"/>`; at += len; return r; }).join('')}${extra}</svg>`;
}
function makeSession(type) {
  const d = day(), p = { ...S.p }; const short = (d.sleep ?? S.p.sleep) < 6;
  return E.session(p, today(), { type, min: minToday || undefined, short, fasting: d.fast, lifts: S.lifts, swap: S.swap });
}

// ---------- forms, shared by setup and settings ----------
const seg = (n, v, o) => `<div class="seg" role="radiogroup">${o.map(([k, t]) => `<label><input type="radio" name="${n}" value="${k}"${String(v) === String(k) ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div>`;
const chips = (n, v, o, type = 'checkbox') => `<div class="chips">${o.map(([k, t]) => `<label><input type="${type}" name="${n}" value="${k}"${(Array.isArray(v) ? v : [v]).map(String).includes(String(k)) ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div>`;
const num = (n, l, v, u, a = '') => `<div class="f"><label for="i-${n}">${l}</label><div class="num"><input id="i-${n}" name="${n}" inputmode="decimal" autocomplete="off" value="${v}" ${a}><span>${u}</span></div></div>`;
const f = (l, c, h = '') => `<div class="f" role="group" aria-label="${l}"><p>${l}</p>${c}${h ? `<p class="hint">${h}</p>` : ''}</div>`;
const val = (r, n) => $(`[name=${n}]:checked`, r)?.value, vals = (r, n) => $$(`[name=${n}]:checked`, r).map(x => x.value), dec = (r, n) => parseFloat($(`[name=${n}]`, r).value.replace(',', '.'));
const order = p => { const s = weekStart(p.country); return [0, 1, 2, 3, 4, 5, 6].map(i => (i + s) % 7); };
const FORMS = {
  place: { t: 'Where do you live?', s: 'Used for food ideas, hot-season advice, your week and your units.', html: p => `<div class="f"><label for="i-c">Country</label><select class="sel" id="i-c" name="country">${CODES.map(c => [c, cname(c)]).sort((a, b) => a[1].localeCompare(b[1])).map(([c, n]) => `<option value="${c}"${c === p.country ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></div>`
    + f('Units', seg('imperial', p.imperial ? 1 : 0, [[0, 'kg and cm'], [1, 'lb and feet']])) + f('Family background', seg('low', p.lowBmi ? 1 : 0, [[1, 'Asian, African, Middle Eastern, Caribbean'], [0, 'Other']]), 'Health risks start at a lower weight for some backgrounds, so this changes your healthy range.'),
    read(r, p) { p.country = $('[name=country]', r).value; p.imperial = val(r, 'imperial') === '1'; p.lowBmi = val(r, 'low') === '1'; } },
  body: { t: 'About you', s: 'These set the calories your body uses.', html: p => { const inch = Math.round(p.cm / 2.54); return f('Sex', seg('sex', p.sex, [['m', 'Man'], ['f', 'Woman']]), 'Changes calories and starting weights. The exercises themselves work for both.') + num('age', 'Age', p.fresh ? '' : E.age(p), 'years')
    + (p.imperial ? `<div class="two">${num('ft', 'Height', p.fresh ? '' : Math.floor(inch / 12), 'ft')}${num('inch', '&nbsp;', p.fresh ? '' : inch % 12, 'in', 'aria-label="Inches"')}</div>` : num('cm', 'Height', p.fresh ? '' : p.cm, 'cm')) + num('kg', 'Weight today', p.fresh ? '' : +(p.imperial ? (p.now ?? p.kg) * LB : (p.now ?? p.kg)).toFixed(1), p.imperial ? 'lb' : 'kg'); },
    read(r, p) { const a = dec(r, 'age'), c = p.imperial ? (dec(r, 'ft') * 12 + (dec(r, 'inch') || 0)) * 2.54 : dec(r, 'cm'), k = dec(r, 'kg') / (p.imperial ? LB : 1);
      if (!(a >= 18 && a <= 95)) return 'Himma is made for adults. Enter an age from 18 to 95.'; if (!(c >= 130 && c <= 220)) return 'Check your height.'; if (!(k >= 35 && k <= 300)) return 'Check your weight.';
      p.sex = val(r, 'sex'); p.born = new Date().getFullYear() - Math.round(a); p.cm = Math.round(c); p.now = k; if (p.fresh) { p.kg = k; const b = E.bmiBand(p, k); p.goal = b.name === 'over' || b.name === 'obese' ? Math.round(Math.max(b.healthyMax, k * .9)) : Math.round(k); delete p.fresh; } } },
  goal: { t: 'Your goal', s: '', html: p => { const b = E.bmiBand(p, p.now ?? p.kg), u = p.imperial ? LB : 1, w = x => `${Math.round(x * u)} ${p.imperial ? 'lb' : 'kg'}`; return `<p class="soft" style="margin-top:6px">A healthy range for your height is about ${w(b.min)} to ${w(b.healthyMax)}. Losing the first 5 to 10% already improves blood sugar and blood fats.</p>` + num('goal', 'Goal weight', Math.round(p.goal * u), p.imperial ? 'lb' : 'kg') + f('Pace', seg('pace', p.pace, [['easy', 'Gentle'], ['steady', 'Steady'], ['fast', 'Faster']]), 'Steady is easiest to keep. Himma never plans more than 1% of your weight a week.'); },
    read(r, p) { const g = dec(r, 'goal') / (p.imperial ? LB : 1), b = E.bmiBand(p); if (!(g >= b.min - .5)) return 'That goal is below a healthy weight for your height.'; if (g > (p.now ?? p.kg) + .6) return 'Himma plans weight loss. Enter your current weight to stay as you are and get fitter.'; p.goal = Math.round(g * 10) / 10; p.pace = val(r, 'pace'); } },
  time: { t: 'Your week', s: 'Three to five days works well for most people.', html: p => f('Training days', chips('days', p.days, order(p).map(d => [d, DN[d].slice(0, 3)]))) + f('Minutes each time', chips('min', p.min, [15, 20, 30, 45, 60].map(m => [m, m]), 'radio')) + `<div class="f"><label for="i-at">Usual time</label><div class="num"><input type="time" id="i-at" name="at" value="${p.at}"></div><p class="hint">Before 10:00 you get a longer warm-up, because bodies are stiffer early.</p></div>` + num('sleep', 'Usual sleep', p.sleep, 'hours'),
    read(r, p) { const d = vals(r, 'days').map(Number), s = dec(r, 'sleep'); if (!d.length) return 'Choose at least one day.'; if (!(s >= 3 && s <= 12)) return 'Check your hours of sleep.'; p.days = d; p.min = +val(r, 'min') || p.min; p.at = $('[name=at]', r).value || p.at; p.sleep = s; } },
  gear: { t: 'Training', s: '', html: p => f('How active are you now?', seg('level', p.level, [['new', 'Starting again'], ['some', 'Now and then'], ['fit', 'Every week']])) + f('Your days are mostly', seg('job', p.job, [['sit', 'Sitting'], ['feet', 'On my feet'], ['hard', 'Physical work']])) + f('Do you have dumbbells?', seg('bells', p.bells ? 1 : 0, [[1, 'Yes'], [0, 'No']])) + `<div class="two" id="dbs">${num('max', 'Heaviest', +(p.maxBell * (p.imperial ? LB : 1)).toFixed(1), p.imperial ? 'lb' : 'kg')}${num('step', 'Goes up by', +(p.step * (p.imperial ? LB : 1)).toFixed(1), p.imperial ? 'lb' : 'kg')}</div>`.replace('id="dbs"', p.bells ? 'id="dbs"' : 'id="dbs" hidden') + f('Alternate dumbbells and bodyweight', seg('mix', p.mix, [['move', 'Every exercise'], ['day', 'Every other day']])),
    read(r, p) { const u = p.imperial ? LB : 1, m = dec(r, 'max') / u, s = dec(r, 'step') / u; p.bells = val(r, 'bells') === '1'; if (p.bells && !(m >= 1 && m <= 60 && s >= .5 && s <= 5)) return 'Check your dumbbell weights.'; p.level = val(r, 'level'); p.job = val(r, 'job'); p.mix = val(r, 'mix'); if (p.bells) { p.maxBell = m; p.step = s; } } },
  safe: { t: 'Before you start', s: 'Tick what applies. Himma adapts, and stays on your device.', html: p => f('Sore or weak spots', chips('sore', p.sore, [['knee', 'Knees'], ['back', 'Lower back'], ['shoulder', 'Shoulders']])) + f('Health', chips('flags', p.flags, [['heart', 'Heart condition, chest pain or fainting'], ['meds', 'Diabetes or blood pressure medicine'], ['injury', 'Recent injury or surgery'], ['preg', 'Pregnant or breastfeeding'], ['ed', 'Past or present eating disorder']])),
    read(r, p) { p.sore = vals(r, 'sore'); p.flags = vals(r, 'flags'); } },
};
const STEPS = ['place', 'body', 'goal', 'time', 'gear', 'safe'];
const head = (t, l = '', r = '') => `<div class="top">${l}<h1 tabindex="-1">${t}</h1>${r}</div>`;
const show = (h, navOn) => { app.innerHTML = h; tabs.hidden = !navOn; window.scrollTo(0, 0); $('h1', app)?.focus({ preventScroll: true }); };

function welcome() {
  const demo = byId.goblet;
  show(`<div class="setup"><div class="lap" style="margin-top:34px">${oval([{ k: 'warm', sec: 14 }, { k: 'strength', sec: 55 }, { k: 'cardio', sec: 17 }, { k: 'stretch', sec: 14 }])}<div class="in" style="place-items:center">${figure(demo, 0)}</div></div><h1 tabindex="-1" style="margin-top:20px;font-size:38px">Himma</h1><p class="soft" style="margin-top:8px;font-size:18px;max-width:34ch">Your daily training, built around your body, your time and your country.</p><div class="btns"><button class="btn" id="a">Build my plan</button><button class="btn plain" id="b">Open a backup</button></div></div>`);
  $('.in .fig').style.width = '112px'; anim($('.in .fig'), demo); $('#a').onclick = () => { const c = [...(navigator.languages || [])].map(l => l.split('-').at(-1)).find(x => CODES.includes(x)) || 'MA'; setup(0, { ...E.DEFAULTS, country: c, imperial: imperial(c), lowBmi: lowerBmi(c), fresh: true, start: today() }); }; $('#b').onclick = () => $('#file').click();
}
document.addEventListener('change', e => { if (e.target.name === 'bells') $('#dbs').hidden = e.target.value === '0'; });
function setup(i, p) {
  const k = STEPS[i], F = FORMS[k];
  show(`<form class="setup" novalidate><div class="top"><button type="button" class="ib" id="bk" aria-label="Back" style="margin-left:-12px">${ic('back')}</button><div class="dots" role="img" aria-label="Step ${i + 1} of ${STEPS.length}">${STEPS.map((_, j) => `<i class="${j <= i ? 'on' : ''}"></i>`).join('')}</div></div><h1 tabindex="-1">${F.t}</h1>${F.s ? `<p class="soft" style="margin-top:6px">${F.s}</p>` : ''}<div id="fields">${F.html(p)}</div><p class="err" role="alert"></p><div class="btns"><button class="btn">${i === STEPS.length - 1 ? 'See my plan' : 'Continue'}</button></div></form>`);
  $('#bk').onclick = () => i ? setup(i - 1, p) : welcome();
  if (k === 'place') $('[name=country]').onchange = e => { const c = e.target.value; $(`[name=imperial][value="${+imperial(c)}"]`).checked = true; $(`[name=low][value="${+lowerBmi(c)}"]`).checked = true; };
  $('form').onsubmit = e => { e.preventDefault(); const er = F.read(e.target, p); if (er) { $('.err').textContent = er; return; } if (i < STEPS.length - 1) return setup(i + 1, p);
    delete p.now; S.p = p; S.weights[today()] = p.kg; save(); navigator.storage?.persist?.().catch(() => {}); ready(); };
}
const care = p => { const o = []; if (p.flags.some(x => ['heart', 'injury', 'preg'].includes(x))) o.push('Speak to your doctor before you start. Until then Himma keeps every move gentle.'); if (p.flags.includes('meds')) o.push('Eating less and moving more can change how your medicine works. Agree the plan with your doctor first.'); if (p.flags.includes('ed')) o.push('Himma will not set a calorie cut for you. A doctor or dietitian is the right person to guide food goals.'); if (p.flags.includes('preg')) o.push('No calorie cut is planned while you are pregnant or breastfeeding.'); return o; };
function forecast() {
  const kg = cur(), a = E.project(S.p, { kg, weeks: 104, adj: S.adj, from: today() }), b = E.project(S.p, { kg, weeks: 104, share: .65, adj: S.adj, from: today() }); return { kg, a, b, date: a.reach === null ? null : E.addDays(today(), a.reach) };
}
function ready() {
  const t = E.target(S.p, cur(), S.adj), F = forecast(), c = care(S.p);
  show(`<div class="setup"><h1 tabindex="-1" style="margin-top:26px">Your plan is ready</h1>${c.map(x => `<p class="tip" style="margin:16px 0 0">${x}</p>`).join('')}<p class="soft" style="margin-top:26px">Eat each day</p><p class="big">${fmt(t.kcal)} <small>kcal</small></p><p class="soft">${t.losing ? `Your body uses about ${fmt(t.all)}. ` : 'This keeps your weight steady. '}Aim for ${t.protein} g of protein.</p>${t.losing ? `<p class="soft" style="margin-top:26px">In 12 weeks, followed to the letter</p><p class="big">${wt(E.at(F.a.pts, 12))}</p><p class="soft">${F.date ? `And ${wt(S.p.goal)} around ${dstr(F.date, { month: 'long', year: 'numeric' })}. ` : ''}Most people miss some days, and then ${wt(E.at(F.b.pts, 12))} is more likely.</p>` : ''}<p class="soft" style="margin-top:26px">Train</p><p class="big">${S.p.days.length} <small>× ${S.p.min} minutes a week</small></p><p class="soft">Plus a ${E.walkGoal(S.p)}-minute walk every day.</p><div class="btns"><button class="btn" id="a">Go to today</button></div></div>`);
  $('#a').onclick = () => go('today');
}

// ---------- tabs ----------
const TABS = [['today', 'Today'], ['plan', 'Week'], ['food', 'Food'], ['progress', 'Progress']];
function go(t) { tab = t; if (!S.p) return welcome(); tabs.innerHTML = `<div>${TABS.map(([k, n]) => `<button class="tab" data-t="${k}"${k === t ? ' aria-current="page"' : ''}>${ic(k)}${n}</button>`).join('')}</div>`; $$('.tab').forEach(b => b.onclick = () => go(b.dataset.t)); ({ today: viewToday, plan: viewPlan, food: viewFood, progress: viewProgress })[t](); $('#set')?.addEventListener('click', settings); }
const gear = `<button class="ib" id="set" aria-label="Settings">${ic('gear')}</button>`;
const stay = fn => { const y = scrollY; fn(); scrollTo(0, y); };

function viewToday() {
  const d = today(), D = day(d), type = E.typeOn(S.p, d), done = S.done.filter(x => x.d === d), t = E.target(S.p, cur(), S.adj), eat = D.eat.reduce((s, x) => s + x.k, 0);
  const kind = type === 'rest' ? 'stretch' : type, s = type === 'rest' ? E.session(S.p, d, { type: 'stretch', min: minToday || 10, lifts: S.lifts }) : makeSession(), sl = D.sleep;
  let live = null; try { live = JSON.parse(store.get(LIVE)); if (live?.d !== d || !Array.isArray(live.steps) || live.steps.some(x => x.id && !byId[x.id])) live = null; } catch { /* none */ }
  const notes = []; const ck = E.checkup(S.p, S.weights, S.adj, S.checked, d);
  if (live) notes.push(`<b>You stopped partway</b>Step ${live.i + 1} of ${live.steps.length}. <br><button class="pill" id="cont">Continue</button><button class="pill" id="drop">Forget it</button>`);
  if (ck && ck.kind !== 'on') notes.push(ck.kind === 'slow' ? `<b>Slower than planned</b>You are losing ${wt(Math.max(0, ck.real), 2)} a week. The estimate may be a little high for your body, or some food goes uncounted. <br><button class="pill" data-ck="1">Eat 100 kcal less a day</button><button class="pill" data-ck="0">Keep it</button>` : `<b>Faster than is good for you</b>You are losing ${wt(ck.real, 2)} a week, which can cost muscle. <br><button class="pill" data-ck="1">Eat 150 kcal more a day</button><button class="pill" data-ck="0">Keep it</button>`);
  if (sl !== undefined && sl < 6 && type !== 'rest') notes.push('<b>Short night</b>Fewer sets and longer pauses today. An early night will help more than extra effort.');
  if (D.fast && type !== 'rest') notes.push('<b>Fasting today</b>A lighter session. Train just before iftar, or an hour or two after it, so you can drink.');
  if (s.hot && !D.fast && type !== 'rest') notes.push(`<b>Hot season in ${esc(cname(S.p.country))}</b>Train indoors or before the heat, and drink before you feel thirsty. Pauses are a little longer.`);
  if (s.light && type !== 'rest') notes.push('<b>Easier week</b>Fewer sets on purpose. Your body builds up while it recovers.');
  const ps = E.parts(s.steps), sum = {}; ps.forEach(x => sum[x.k] = (sum[x.k] || 0) + x.sec);
  const list = []; s.steps.forEach(x => { if (!x.id) return; const l = list.at(-1), same = list.find(y => y.id === x.id && y.k === x.k); if (same) same.n++; else list.push({ ...x, n: 1 }); });
  const walk = E.walkGoal(S.p), lead = done.length ? `Done today: ${done.reduce((a, x) => a + x.min, 0)} minutes. Rest well.` : type === 'rest' ? 'Rest day. Walk, and stretch if you like.' : `${NAME[kind]} day, week ${E.weekNo(S.p, d) + 1}`;
  show(`${head(DN[new Date().getDay()], '', gear)}<p class="soft" style="margin-bottom:18px">${lead}</p>${notes.map(n => `<div class="tip">${n}</div>`).join('')}
  <div class="lap">${oval(ps)}<div class="in"><b>${Math.round(s.sec / 60)}</b><span>minutes, about ${fmt(E.energy(S.p, s.steps, cur()))} kcal</span></div></div>
  <div class="key">${Object.entries(sum).map(([k, v]) => `<div class="${k}"><b>${mmss(v)}</b>${NAME[k]}</div>`).join('')}</div>
  <button class="btn" id="start">${done.length ? 'Train again' : type === 'rest' ? 'Start stretching' : 'Start'}</button>
  ${f('Time I have today', chips('mt', minToday || (type === 'rest' ? 10 : S.p.min), [...new Set([10, 15, 20, 30, 45, 60, ...(type === 'rest' ? [] : [S.p.min])])].sort((a, b) => a - b).slice(0, 7).map(m => [m, m]), 'radio'))}
  <h2>The moves</h2><div class="card">${list.map(x => { const e = byId[x.id]; return `<button class="row" data-ex="${x.id}" data-k="${x.k}">${figure(e, e.pose.length > 1 ? .42 : 0, 'mini')}<span class="t"><b>${e.n}</b><em>${x.reps ? `${x.n} × ${x.reps}${e.uni ? ' each side' : ''}` : `${x.n > 1 ? x.n + ' × ' : ''}${x.sec} seconds`}${e.eq === 'd' ? `, ${load(e, x.w)}` : ''}</em></span>${ic('go', 'go')}</button>`; }).join('')}</div>
  <h2>The rest of the day</h2><div class="card">
  <button class="row" id="sleep"><span class="t"><b>Sleep last night</b><em>${sl === undefined ? 'Tap to add. It adjusts today’s session.' : sl >= 7 ? 'Good. Sleep protects muscle while you lose fat.' : 'Aim for 7 hours or more.'}</em></span><strong>${sl === undefined ? '' : sl + ' h'}</strong>${ic('go', 'go')}</button>
  <div class="row"><span class="t"><b>Brisk walk</b><em>${D.walk || 0} of ${walk} minutes</em></span><button class="pill" id="walk" aria-label="Add 5 minutes of walking">+5 min</button></div>
  <button class="row" id="eat"><span class="t"><b>Calories</b><em>${fmt(eat)} of ${fmt(t.kcal)} eaten</em></span><strong>${t.kcal - eat >= 0 ? `${fmt(t.kcal - eat)} left` : `${fmt(eat - t.kcal)} over`}</strong>${ic('go', 'go')}</button>
  <label class="row"><span class="t"><b>Fasting today</b><em>Lighter training, meals moved to the evening</em></span><input type="checkbox" id="fast" style="width:24px;height:24px;accent-color:var(--track)"${D.fast ? ' checked' : ''}></label></div>`, true);
  $('#start').onclick = () => play(s.steps, s.type); $$('[name=mt]').forEach(r => r.onchange = () => { minToday = +r.value; stay(viewToday); $('#set').onclick = settings; });
  const again = () => { stay(() => go('today')); };
  $$('[data-ex]').forEach(b => b.onclick = () => exercise(b.dataset.ex, b.dataset.k)); $('#eat').onclick = () => go('food');
  $('#walk').onclick = () => { D.walk = (D.walk || 0) + 5; save(); again(); }; $('#fast').onchange = e => { D.fast = e.target.checked; save(); again(); };
  $('#sleep').onclick = () => sheet('Sleep last night', num('h', 'Hours', D.sleep ?? S.p.sleep, 'hours'), r => { const h = dec(r, 'h'); if (!(h >= 0 && h <= 14)) return 'Enter a number from 0 to 14.'; D.sleep = h; save(); again(); });
  if (live) { $('#cont').onclick = () => play(live.steps, live.type, live.i); $('#drop').onclick = () => { store.del(LIVE); again(); }; }
  $$('[data-ck]').forEach(b => b.onclick = () => { if (b.dataset.ck === '1') S.adj = Math.max(-400, Math.min(400, ck.adj)); S.checked = d; save(); again(); toast(b.dataset.ck === '1' ? 'Calories updated' : 'Checking again in three weeks'); });
}
function exercise(id, k) {
  const e = byId[id], sw = k === 'work' ? E.swaps(S.p, today(), id) : [], from = Object.keys(S.swap).find(x => S.swap[x] === id) || id;
  open(`<h2 id="dt">${e.n}</h2>${figure(e, 0)}<p style="margin-top:14px">${e.tip}</p>${sw.length ? `<h2 style="font-size:18px;margin-top:26px">Swap it for</h2><div class="card">${sw.map(x => `<button class="row" data-sw="${x.id}">${figure(x, .42, 'mini')}<span class="t"><b>${x.n}</b><em>${x.eq === 'd' ? 'Dumbbell' : 'Bodyweight'}</em></span></button>`).join('')}</div>` : ''}<div class="btns"><button class="btn alt" data-x>Close</button></div>`);
  anim($('.fig', dlg), e); $$('[data-sw]', dlg).forEach(b => b.onclick = () => { const to = b.dataset.sw; if (to === from) delete S.swap[from]; else S.swap[from] = to; save(); dlg.close(); stay(() => go('today')); toast(`${byId[to].n} it is`); });
}

function viewPlan() {
  const d = today(), ord = order(S.p), t = E.weekTypes(S.p.days), off = (new Date().getDay() - ord[0] + 7) % 7, first = E.addDays(d, -off), wk = E.weekNo(S.p, d), n = S.done.filter(x => x.d >= first && x.type !== 'stretch').length, mins = S.done.filter(x => x.d >= first).reduce((s, x) => s + x.min, 0) + ord.reduce((s, _, i) => s + (S.days[E.addDays(first, i)]?.walk || 0), 0);
  const p = S.p, why = [
    ['Your body', `Sex, age, height and weight set your calories and first dumbbell weights. ${E.age(p) >= 60 ? 'From 60 the plan has no jumping, uses lighter weights with more reps, and holds stretches longer.' : 'Jumping moves only appear when your level and weight make them sensible.'}`],
    ['Your time', `${p.min} minutes, ${p.days.length} ${p.days.length === 1 ? 'day' : 'days'} a week at ${p.at}. Strength days get a day between them when possible, so muscles recover.`],
    ['Your country', `${cname(p.country)} sets food ideas, hot-season pauses and advice, the first day of your week and your units.${p.lowBmi ? ' Your background uses the lower healthy-weight range.' : ''}`],
    ['Your sleep', p.sleep < 7 ? `You sleep about ${p.sleep} hours. Getting to 7 is one of the best things you can do here, because short sleep makes you lose more muscle and less fat.` : 'After a night under 6 hours, the session gets shorter by itself.'],
    ['How it gets harder', 'After each last set, say how many more you could have done. You get more reps first, then more weight. Moves change every four weeks, and every fifth week is easier.'],
  ];
  show(`${head('Week ' + (wk + 1), '', gear)}<p class="soft" style="margin-bottom:20px">${n} of ${p.days.length} sessions done, ${mins} active minutes. The health goal is 150 or more.</p>
  <div class="wk">${ord.map((g, i) => { const x = E.addDays(first, i), did = S.done.some(y => y.d === x); return `<div class="${did ? 'did' : t[g] ? 'plan' : ''} ${x === d ? 'now' : ''}" aria-label="${DN[g]}: ${did ? 'done' : t[g] ? 'planned' : 'rest'}"><i></i>${DN[g].slice(0, 2)}</div>`; }).join('')}</div>
  <h2>Days</h2><div class="card">${ord.map(g => `<div class="row"><span class="t"><b>${DN[g]}</b><em>${t[g] === 'strength' ? `Whole-body strength${p.min >= 25 ? ', short intervals' : ''}` : t[g] === 'cardio' ? 'Intervals and core' : `Walk ${E.walkGoal(p)} minutes`}</em></span><strong>${t[g] ? p.min + ' min' : 'Rest'}</strong></div>`).join('')}</div>
  <button class="btn alt" id="ics">Add reminders to my calendar</button>
  <h2>Why this plan</h2><div class="card">${why.map(([a, b]) => `<details><summary><span>${a}</span>${ic('go', 'go')}</summary><p>${esc(b)}</p></details>`).join('')}</div>
  <h2>The science</h2><div class="card">${E.SOURCES.map(([a, b, u]) => `<details><summary><span>${a}</span>${ic('go', 'go')}</summary><p>${b} <a href="${u}" target="_blank" rel="noopener">Read the source</a></p></details>`).join('')}</div>
  <p class="soft small" style="margin-top:20px">Himma gives general fitness guidance, not medical care. Stop and get help if you feel chest pain, faint or very short of breath.</p>`, true);
  $('#ics').onclick = ics;
}
function download(name, text, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
function ics() {
  const p = S.p, BD = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA']; let d = today(); while (!p.days.includes(E.fromIso(d).getDay())) d = E.addDays(d, 1); const s = d.replace(/-/g, '') + 'T' + p.at.replace(':', '') + '00';
  download('himma.ics', ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Himma//EN', 'BEGIN:VEVENT', `UID:himma-${Date.now()}`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART:${s}`, `DURATION:PT${p.min}M`, `RRULE:FREQ=WEEKLY;BYDAY=${p.days.map(x => BD[x]).join(',')}`, 'SUMMARY:Himma training', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Himma training', 'TRIGGER:-PT15M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n'), 'text/calendar'); toast('Open the file to add it to your calendar');
}

function viewFood() {
  const D = day(), t = E.target(S.p, cur(), S.adj), eat = D.eat.reduce((s, x) => s + x.k, 0), left = t.kcal - eat, m = E.meals(S.p, t.kcal, t.protein, D.fast), food = FOOD[regionOf(S.p.country)], seed = E.daysBetween('2026-01-01', today());
  const idea = x => food[x.i][(seed + (viewFood.alt?.[x.i] || 0)) % 3], again = () => stay(() => go('food'));
  show(`${head('Food', '', gear)}<p class="big">${fmt(Math.abs(left))} <small>kcal ${left >= 0 ? 'left' : 'over'} of ${fmt(t.kcal)}</small></p><div class="meter"><i style="width:${Math.min(100, eat / t.kcal * 100)}%"></i></div>
  <div class="trio"><div><b>${t.protein} g</b><span>Protein</span></div><div><b>${t.carbs} g</b><span>Carbs</span></div><div><b>${t.fat} g</b><span>Fat</span></div></div>
  ${t.floored ? `<p class="tip" style="margin-top:18px">This is the lowest Himma goes. More walking is a better way to speed up than eating less.</p>` : ''}
  <h2>Ideas for today</h2><div class="card">${m.map((x, i) => `<div class="row"><button class="t" data-alt="${x.i}" aria-label="${x.n}: ${idea(x)}. Tap for another idea"><b>${x.n}, ${fmt(x.kcal)} kcal</b><em>${idea(x)}. Aim for ${x.protein} g of protein.</em></button><button class="pill" data-ate="${i}">Ate it</button></div>`).join('')}</div>
  <p class="soft small" style="margin-top:12px">Tap an idea to see another. The calories are your budget for that meal, so adjust the portion to fit. Half the plate vegetables, a quarter protein, a quarter grains is a good start.</p>
  <h2>Eaten today</h2>${D.eat.length ? `<div class="card">${D.eat.map((x, i) => `<div class="row"><span class="t"><b>${esc(x.n)}</b></span><strong>${fmt(x.k)} kcal</strong><button class="ib" data-rm="${i}" aria-label="Remove ${esc(x.n)}" style="margin-right:-12px">${ic('x')}</button></div>`).join('')}</div>` : '<p class="soft">Nothing yet.</p>'}
  <button class="btn alt" id="add" style="margin-top:12px">Add something else</button>`, true);
  $$('[data-alt]').forEach(b => b.onclick = () => { (viewFood.alt ??= {})[b.dataset.alt] = (viewFood.alt[b.dataset.alt] || 0) + 1; again(); }); $$('[data-ate]').forEach(b => b.onclick = () => { const x = m[b.dataset.ate]; D.eat.push({ n: x.n, k: x.kcal }); save(); again(); toast(`${x.n} added`); });
  $$('[data-rm]').forEach(b => b.onclick = () => { D.eat.splice(+b.dataset.rm, 1); save(); again(); });
  $('#add').onclick = () => sheet('Add food or drink', `<div class="f"><label for="i-n">What was it?</label><div class="num"><input id="i-n" name="n" maxlength="60" autocomplete="off"></div></div>${num('k', 'Calories', '', 'kcal')}`, r => { const k = dec(r, 'k'); if (!(k > 0 && k <= 5000)) return 'Enter the calories.'; D.eat.push({ n: $('[name=n]', r).value.trim().slice(0, 60) || 'Food', k: Math.round(k) }); save(); again(); });
}

function viewProgress() {
  const F = forecast(), t = E.target(S.p, F.kg, S.adj), tr = E.trend(S.weights), lost = S.p.kg - F.kg, b = E.bmiBand(S.p, F.kg), ws = Object.keys(S.waist).sort().at(-1), wst = ws && S.waist[ws], len = v => S.p.imperial ? `${(v / 2.54).toFixed(1)} in` : `${+v.toFixed(1)} cm`;
  const u = S.p.imperial ? LB : 1, again = () => stay(() => go('progress')), all = S.done.reduce((s, x) => s + x.min, 0);
  show(`${head('Progress', '', gear)}<p class="big">${wt(F.kg)}</p><p class="soft">${Math.abs(lost) < .1 ? 'Your starting point.' : `${wt(Math.abs(lost))} ${lost > 0 ? 'lost' : 'gained'} since ${dstr(S.p.start)}.`} ${tr.length > 2 ? 'This is your weekly average, which hides daily water changes.' : 'Weigh yourself in the morning, two or three times a week.'}</p>
  <button class="btn" id="w" style="margin:18px 0 6px">Add today’s weight</button>
  ${t.losing ? `<h2>Forecast</h2><div id="ch"></div><div class="card" style="margin-top:14px"><table><tr><th>From today</th><th>To the letter</th><th>About two thirds</th></tr>${[4, 12, 26, 52].map(w => `<tr><td>${{ 4: '1 month', 12: '3 months', 26: '6 months', 52: '1 year' }[w]}</td><td>${wt(E.at(F.a.pts, w))}</td><td>${wt(E.at(F.b.pts, w))}</td></tr>`).join('')}</table></div>
  <p class="soft small" style="margin-top:12px">${F.date ? `To the letter, you reach ${wt(S.p.goal)} around ${dstr(F.date, { day: 'numeric', month: 'long', year: 'numeric' })}. ` : ''}The curve bends because a lighter body burns less. It is an estimate: water can move the scale by a kilo or two, most of all in the first weeks.</p>` : E.noDeficit(S.p) ? '<p class="tip" style="margin-top:18px">No weight-loss forecast is shown, because cutting calories is not right for you now without a professional.</p>' : '<p class="tip" style="margin-top:18px">You are at your goal. Calories now keep you steady while you get fitter.</p>'}
  <h2>Body</h2><div class="card"><button class="row" id="waist"><span class="t"><b>Waist</b><em>${wst ? (wst / S.p.cm < .5 ? 'Under half your height, which is healthy.' : `Aim for under ${len(S.p.cm / 2)}, half your height.`) : 'Often shows change before the scale does.'}</em></span><strong>${wst ? len(wst) : 'Add'}</strong>${ic('go', 'go')}</button><div class="row"><span class="t"><b>BMI</b><em>${{ under: 'Below the healthy range', healthy: 'In the healthy range', over: 'Above the healthy range', obese: 'Well above the healthy range' }[b.name]}. For you, healthy is 18.5 to ${S.p.lowBmi ? 23 : 25}.</em></span><strong>${b.b.toFixed(1)}</strong></div></div>
  <h2>Training</h2><div class="card"><div class="row"><span class="t"><b>Sessions finished</b><em>Missed days are never counted against you</em></span><strong>${S.done.length}</strong></div><div class="row"><span class="t"><b>Time trained</b></span><strong>${Math.floor(all / 60)} h ${all % 60} min</strong></div>${Object.keys(S.lifts).filter(k => byId[k].eq === 'd').map(k => `<div class="row"><span class="t"><b>${byId[k].n}</b><em>Next time: ${S.lifts[k].r} reps</em></span><strong>${load(byId[k], S.lifts[k].w)}</strong></div>`).join('')}</div>
  ${tr.length ? `<h2>Weigh-ins</h2><div class="card">${tr.slice(-6).reverse().map(x => `<div class="row"><span class="t"><b>${dstr(x.d)}</b></span><strong>${wt(x.kg)}</strong>${tr.length > 1 ? `<button class="ib" data-rm="${x.d}" aria-label="Remove ${dstr(x.d)}" style="margin-right:-12px">${ic('x')}</button>` : ''}</div>`).join('')}</div>` : ''}`, true);
  if (t.losing) chart($('#ch'));
  $('#w').onclick = () => sheet('Weight today', num('v', 'Weight', '', S.p.imperial ? 'lb' : 'kg'), r => { const v = dec(r, 'v') / u; if (!(v >= 35 && v <= 300)) return 'Check your weight.'; S.weights[today()] = Math.round(v * 100) / 100; save(); again(); toast('Saved. Your calories follow your weight.'); });
  $('#waist').onclick = () => sheet('Waist', '<p class="soft">Measure halfway between your lowest rib and hip bone, after breathing out.</p>' + num('v', 'Waist', '', S.p.imperial ? 'in' : 'cm'), r => { const v = dec(r, 'v') * (S.p.imperial ? 2.54 : 1); if (!(v >= 50 && v <= 200)) return 'Check the measurement.'; S.waist[today()] = v; save(); again(); });
  $$('[data-rm]').forEach(b => b.onclick = () => { delete S.weights[b.dataset.rm]; save(); again(); });
}
function chart(el) { // plan from the first day, with real weigh-ins on top
  const o = { kg: S.p.kg, weeks: 104, from: S.p.start }, A = E.project(S.p, o), B = E.project(S.p, { ...o, share: .65 }), gone = E.daysBetween(S.p.start, today()) / 7, N = Math.min(104, Math.max(12, Math.ceil(gone) + 4, A.reach ? Math.ceil(A.reach / 7) + 3 : 52));
  const act = E.trend(S.weights).filter(x => x.d >= S.p.start), lo = Math.min(S.p.goal, ...act.map(x => x.kg)) - 1, hi = Math.max(S.p.kg, ...act.map(x => x.kg)) + 1, W = 350, H = 200, L = 34, x = w => L + w / N * (W - L - 6), y = k => 10 + (hi - k) / (hi - lo) * (H - 34), u = S.p.imperial ? LB : 1;
  const ln = q => q.slice(0, N + 1).map((z, i) => `${i ? 'L' : 'M'}${x(z.w).toFixed(1)} ${y(z.kg).toFixed(1)}`).join(''), stp = [1, 2, 5, 10, 20, 50].find(s => (hi - lo) * u / s <= 5), tk = []; for (let v = Math.ceil(lo * u / stp) * stp; v <= hi * u; v += stp) tk.push(v);
  const mon = N > 30 ? 13 : N > 14 ? 8 : 4;
  el.innerHTML = `<p class="read" aria-live="off"></p><svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Forecast from ${wt(S.p.kg)} towards ${wt(S.p.goal)}">${tk.map(v => `<path class="grid" d="M${L} ${y(v / u).toFixed(1)}H${W - 6}"/><text x="${L - 7}" y="${(y(v / u) + 4).toFixed(1)}" text-anchor="end">${v}</text>`).join('')}${Array.from({ length: Math.floor(N / mon) + 1 }, (_, i) => i * mon > N * .93 ? '' : `<text x="${x(i * mon).toFixed(1)}" y="${H - 4}" text-anchor="${i ? 'middle' : 'start'}">${i ? 'Week ' + i * mon : 'Start'}</text>`).join('')}
  <path class="band" d="${ln(A.pts)}${ln(B.pts.slice(0, N + 1).reverse()).replace('M', 'L')}Z"/><path class="less" d="${ln(B.pts)}"/><path class="best" d="${ln(A.pts)}"/><path class="goal" d="M${L} ${y(S.p.goal).toFixed(1)}H${W - 6}"/><text x="${L + 6}" y="${(y(S.p.goal) - 6).toFixed(1)}">Goal</text>${act.map(z => `<circle class="me" r="4" cx="${x(E.daysBetween(S.p.start, z.d) / 7).toFixed(1)}" cy="${y(z.kg).toFixed(1)}"/>`).join('')}<path class="cur" d=""/></svg>`;
  const sv = $('svg', el), rd = $('.read', el), base = () => { rd.innerHTML = '<b>Solid line:</b> to the letter. <b>Dashed:</b> about two thirds of the time. <b>Dots:</b> you.'; $('.cur', el).setAttribute('d', ''); }; base();
  sv.onpointermove = sv.onpointerdown = e => { const r = sv.getBoundingClientRect(), w = Math.max(0, Math.min(N, ((e.clientX - r.left) / r.width * W - L) / (W - L - 6) * N)), k = Math.round(w); rd.innerHTML = `<b>${dstr(E.addDays(S.p.start, k * 7), { day: 'numeric', month: 'short', year: 'numeric' })}:</b> ${wt(E.at(A.pts, k))} to the letter, ${wt(E.at(B.pts, k))} at two thirds`; $('.cur', el).setAttribute('d', `M${x(k).toFixed(1)} 6V${H - 22}`); }; sv.onpointerleave = base;
}

// ---------- sheets and settings ----------
function open(h) { dlg.innerHTML = h; if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; $('[data-x]', dlg)?.addEventListener('click', () => dlg.close()); }
dlg.onclick = e => { if (e.target === dlg) { const r = dlg.getBoundingClientRect(); if (e.clientY < r.top || e.clientX < r.left || e.clientX > r.right || e.clientY > r.bottom) dlg.close(); } };
function sheet(title, html, ok, label = 'Save') { open(`<form novalidate><h2 id="dt">${title}</h2>${html}<p class="err" role="alert"></p><div class="btns"><button class="btn">${label}</button><button type="button" class="btn plain" data-x>Cancel</button></div></form>`); $('input:not([type=radio]):not([type=checkbox])', dlg)?.focus(); $('form', dlg).onsubmit = e => { e.preventDefault(); const er = ok(e.target); if (er) $('.err', dlg).textContent = er; else dlg.close(); }; }
const LABEL = { place: 'Country and units', body: 'Body', goal: 'Goal and pace', time: 'Days, time and sleep', gear: 'Level and dumbbells', safe: 'Health and sore spots' };
function settings() {
  open(`<h2 id="dt">Settings</h2><div class="card" style="margin-top:14px">${STEPS.map(k => `<button class="row" data-f="${k}"><span class="t"><b>${LABEL[k]}</b></span>${ic('go', 'go')}</button>`).join('')}</div><h2 style="font-size:18px;margin-top:26px">During training</h2><div class="card">${[['voice', 'Spoken guidance'], ['beep', 'Beeps'], ['buzz', 'Vibration']].map(([k, n]) => `<label class="row"><span class="t"><b>${n}</b></span><input type="checkbox" data-s="${k}" style="width:24px;height:24px;accent-color:var(--track)"${S.set[k] ? ' checked' : ''}></label>`).join('')}</div>
  <h2 style="font-size:18px;margin-top:26px">Your data</h2><p class="soft small" style="margin-bottom:10px">Everything stays in this browser. Save a copy now and then, or to move to another device.</p><button class="btn alt" id="ex">Save a backup</button><button class="btn alt" id="im">Open a backup</button><button class="btn plain" id="wipe">Erase everything</button><div class="btns"><button class="btn" data-x>Done</button></div>`);
  $$('[data-s]', dlg).forEach(c => c.onchange = () => { S.set[c.dataset.s] = c.checked; save(); });
  $$('[data-f]', dlg).forEach(b => b.onclick = () => { const k = b.dataset.f, F = FORMS[k], p = { ...S.p, now: cur() }, was = p.now; sheet(LABEL[k], F.html(p), r => { const er = F.read(r, p); if (er) return er; if (k === 'body' && Math.abs(p.now - was) > .05) S.weights[today()] = p.now; delete p.now; S.p = p; minToday = null; save(); go(tab); const c = k === 'safe' && care(p); if (c?.length) setTimeout(() => open(`<h2 id="dt">Please note</h2>${c.map(x => `<p style="margin-top:12px">${x}</p>`).join('')}<div class="btns"><button class="btn" data-x>I understand</button></div>`), 50); else toast('Plan updated'); });
    if (k === 'place') $('[name=country]', dlg).onchange = e => { const c = e.target.value; $(`[name=low][value="${+lowerBmi(c)}"]`, dlg).checked = true; }; });
  $('#ex').onclick = () => { download(`himma-${today()}.json`, JSON.stringify(S), 'application/json'); }; $('#im').onclick = () => { dlg.close(); $('#file').click(); };
  $('#wipe').onclick = () => { open('<h2 id="dt">Erase everything?</h2><p>Your plan, weigh-ins and history are removed from this device. This cannot be undone.</p><div class="btns"><button class="btn" id="yes">Erase</button><button class="btn alt" data-x>Keep my data</button></div>'); $('#yes').onclick = () => { S = E.fresh(); store.del(KEY); store.del(LIVE); dlg.close(); welcome(); }; };
}
$('#file').onchange = async e => { const x = e.target.files[0]; e.target.value = ''; if (!x) return; try { if (x.size > 5e6) throw new Error('That file is too large.'); const n = E.clean(JSON.parse(await x.text())); if (!n.p) throw new Error('This backup has no plan in it.'); S = n; save(); go('today'); toast('Backup opened'); } catch (er) { toast(er instanceof SyntaxError ? 'This is not a Himma backup.' : er.message); } };

// ---------- figures in motion ----------
const still = matchMedia('(prefers-reduced-motion: reduce)');
function anim(svg, e) { if (e.pose.length < 2 || still.matches) return; const t0 = performance.now(); (function loop(t) { if (!svg.isConnected) return; svg.innerHTML = drawing(e, (t - t0) / 1000 / (e.spr || 4)); requestAnimationFrame(loop); })(t0); }

// ---------- player ----------
let ac; const beep = (hz = 880, s = .12) => { if (!S.set.beep) return; try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = hz; g.gain.setValueAtTime(.25, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + s); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + s); } catch { /* silent */ } };
const say = t => { if (!S.set.voice || !window.speechSynthesis) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'en-GB'; u.rate = 1.02; speechSynthesis.speak(u); };
const buzz = p => { if (S.set.buzz) navigator.vibrate?.(p); };
async function awake() { try { P.lock = await navigator.wakeLock?.request('screen'); } catch { /* not supported */ } }
function play(steps, type, from = 0) {
  steps = steps.map(x => ({ ...x })); if (steps[0].k !== 'rest') steps.unshift({ k: 'rest', sec: 10, ready: 1 });
  P = { steps, type, i: from, t: 0, last: performance.now(), on: true, moved: 0, day: today(), feel: {}, all: E.total(steps) }; document.body.classList.add('play'); tabs.hidden = true; awake(); beep(660, .05); step(true); P.raf = requestAnimationFrame(tick);
}
const upNext = i => P.steps.slice(i + 1).find(s => s.id);
function step(talk) {
  const s = P.steps[P.i], work = s.k !== 'rest', x = work ? s : upNext(P.i), e = byId[x.id], prev = P.steps[P.i - 1], ask = !work && prev?.ask, dose = `${x.reps ? `${x.reps} reps${e.uni ? ' each side' : ''}` : `${x.sec} seconds`}`; P.cue = null; P.e = e; P.x = x; P.side = 0;
  store.set(LIVE, JSON.stringify({ d: P.day, type: P.type, i: P.i, steps: P.steps }));
  app.innerHTML = `<div class="pl ${work ? 'work' : ''}"><div class="top"><button class="ib" id="quit" aria-label="Stop training">${ic('x')}</button><p>${work ? (s.of > 1 ? `Set ${s.set} of ${s.of}` : NAME[s.part || s.k]) : ask ? `How was the ${byId[prev.id].n.toLowerCase()}?` : s.ready ? 'Get ready' : 'Breathe'}</p><button class="ib" id="snd" aria-label="Sound" aria-pressed="${S.set.voice}">${ic(S.set.voice ? 'on' : 'off')}</button></div>
  <div class="allbar"><i></i></div>
  ${ask ? `<div class="feel" style="margin-top:12px" role="group" aria-label="How many more could you have done?">${[['hard', 'None left'], ['good', '1 to 3 more'], ['easy', '4 or more']].map(([k, n]) => `<button data-feel="${k}" aria-pressed="${P.feel[prev.id] === k}">${n}</button>`).join('')}</div>` : ''}
  <div class="stage"><svg class="oval" viewBox="10 0 320 160" preserveAspectRatio="none" aria-hidden="true"><path class="lane" vector-effect="non-scaling-stroke" d="${OVAL}"/><path class="left" vector-effect="non-scaling-stroke" pathLength="100" stroke-dasharray="100 100" d="${OVAL}"/></svg>${figure(e, 0)}</div>
  <div><h1 tabindex="-1">${work ? '' : 'Next: '}${e.n}</h1>${!work && e.eq === 'd' ? `<div class="adj"><button class="ib" data-w="-1" aria-label="Lighter">${ic('minus')}</button><b>${load(e, x.w)}</b><button class="ib" data-w="1" aria-label="Heavier">${ic('plus')}</button></div>` : `<p class="load">${work && s.reps ? `${e.eq === 'd' ? load(e, x.w) : 'Bodyweight'}<span id="side"></span>` : work ? `${e.eq === 'd' ? load(e, x.w) : NAME[s.part || s.k]}<span id="side"></span>` : dose}</p>`}
  <p class="count" role="timer"></p><p class="cue" style="margin-inline:auto">${e.tip}</p></div>
  <div class="ctl"><button class="ib" id="pv" aria-label="Back">${ic('prev')}</button><button class="ib pp" id="pp"></button>${work ? `<button class="ib" id="nx" aria-label="Done, next">${ic('next')}</button>` : `<button class="ib" id="nx" aria-label="Skip the pause">${ic('next')}</button>`}</div></div>`;
  P.ui = { root: $('.pl'), fig: $('.fig'), left: $('.left'), count: $('.count'), all: $('.allbar i'), side: $('#side'), pp: $('#pp') }; P.before = P.steps.slice(0, P.i).reduce((a, b) => a + b.sec, 0); btn();
  $('#pp').onclick = () => { P.on = !P.on; P.last = performance.now(); if (!P.on) window.speechSynthesis?.cancel(); btn(); }; $('#nx').onclick = () => move(1); $('#pv').onclick = () => { if (P.t > 3 || !P.i) { P.t = 0; P.cue = null; P.side = 0; } else move(-1); }; $('#quit').onclick = quit;
  $('#snd').onclick = b => { const v = !S.set.voice; S.set.voice = S.set.beep = v; save(); if (!v) window.speechSynthesis?.cancel(); b.currentTarget.innerHTML = ic(v ? 'on' : 'off'); b.currentTarget.setAttribute('aria-pressed', v); };
  $$('[data-feel]').forEach(b => b.onclick = () => { P.feel[prev.id] = b.dataset.feel; $$('[data-feel]').forEach(q => q.setAttribute('aria-pressed', q === b)); buzz(20); });
  $$('[data-w]').forEach(b => b.onclick = () => { const w = Math.min(S.p.maxBell, Math.max(S.p.step, x.w + b.dataset.w * S.p.step)); P.steps.forEach((q, i) => { if (i > P.i && q.id === x.id) q.w = w; }); S.lifts[x.id] = { ...E.dose(S.p, S.lifts, e), w }; save(); $('.adj b').textContent = load(e, w); });
  if (talk && P.on) { if (work) { beep(1046, .3); buzz(120); say(s.reps ? `${e.n}. ${dose}.` : s.k === 'work' ? `${e.n}. Go.` : `${e.n}.`); } else { beep(523, .3); buzz([60, 60, 60]); say(s.ready ? `Get ready. ${e.n}.` : `Rest. Next, ${e.n}.`); } }
  paint();
}
const btn = () => { P.ui.pp.innerHTML = ic(P.on ? 'pause' : 'play'); P.ui.pp.setAttribute('aria-label', P.on ? 'Pause' : 'Continue'); };
function move(n) { const s = P.steps[P.i]; if (n > 0 && s.k !== 'rest') P.moved += Math.min(P.t, s.sec); P.t = 0; P.last = performance.now(); if (P.i + n >= P.steps.length) return finish(); P.i = Math.max(0, P.i + n); step(true); }
function paint() {
  const s = P.steps[P.i], u = P.ui, e = P.e, left = Math.max(0, s.sec - P.t); u.left.setAttribute('stroke-dashoffset', (P.t / s.sec * 100).toFixed(2)); u.all.style.width = `${((P.before + P.t) / P.all * 100).toFixed(2)}%`;
  const sides = e.uni && s.k !== 'rest', half = s.sec / 2, side = sides && P.t >= half ? 1 : 0, spr = e.spr || 4; if (sides) u.side.textContent = side ? ', other side' : ', first side';
  let txt; if (s.reps) { const n = Math.min(s.reps, Math.floor((sides ? P.t % half : P.t) / spr) + 1); txt = `${n}<small> of ${s.reps}</small>`; } else { const v = Math.ceil(sides ? (side ? left : half - P.t) : left); txt = v >= 60 ? mmss(v) : String(v); }
  if (txt !== u.txt) { if (s.reps && u.txt && P.on) beep(440, .05); u.count.innerHTML = u.txt = txt; }
  if (!still.matches || !u.drawn) { u.fig.innerHTML = drawing(e, still.matches ? .4 : s.reps ? P.t / spr : P.t / spr); u.drawn = 1; }
}
function tick(now) {
  if (!P) return; const dt = (now - P.last) / 1000; P.last = now;
  if (P.on) { P.t += Math.min(dt, 1.5); const s = P.steps[P.i], left = s.sec - P.t, c = Math.ceil(left);
    if (left <= 3 && left > 0 && c !== P.cue) { P.cue = c; beep(784, .09); }
    if (P.e.uni && s.k !== 'rest' && !P.side && P.t >= s.sec / 2) { P.side = 1; beep(1046, .25); buzz(80); say('Switch sides.'); }
    if (left <= 0) { move(1); if (!P) return; } else paint(); }
  P.raf = requestAnimationFrame(tick);
}
document.addEventListener('visibilitychange', () => { if (!P) return; if (document.hidden) { P.on = false; window.speechSynthesis?.cancel(); } else { P.last = performance.now(); awake(); } btn(); });
function stop() { cancelAnimationFrame(P.raf); P.lock?.release?.().catch(() => {}); window.speechSynthesis?.cancel(); document.body.classList.remove('play'); const x = P; P = null; return x; }
function quit() {
  P.on = false; btn(); const sec = P.before + P.t; open(`<h2 id="dt">Stop here?</h2><p>${sec > 180 ? `You did ${Math.round(sec / 60)} minutes. That counts.` : 'You can come back to it later today.'}</p><div class="btns"><button class="btn" data-x>Keep going</button>${sec > 180 ? '<button class="btn alt" id="sv">Save and stop</button>' : ''}<button class="btn plain" id="lv">Leave, continue later</button></div>`);
  $('#lv').onclick = () => { stop(); dlg.close(); go('today'); }; if ($('#sv')) $('#sv').onclick = () => { dlg.close(); finish(true); };
}
function finish(part) {
  const s = P.steps, upto = part ? s.slice(0, P.i) : s, sec = part ? P.before + P.t : P.all; const x = stop(), kcal = E.energy(S.p, upto, cur()), min = Math.max(1, Math.round(sec / 60)); store.del(LIVE);
  const asked = [...new Set(upto.filter(q => q.ask).map(q => q.id))], ups = [];
  asked.forEach(id => { const e = byId[id], a = E.dose(S.p, S.lifts, e), n = E.progress(S.p, S.lifts, e, x.feel[id] || 'good'); S.lifts[id] = n; if (n.w > a.w) ups.push(`${e.n}: ${load(e, n.w)} next time`); });
  S.done.push({ d: x.day, type: x.type, min, kcal }); save(); beep(1318, .5); say('Well done.');
  const n = S.done.length, segs = E.parts(s.slice(1));
  show(`<div class="end"><h1 tabindex="-1" style="font-size:38px">${part ? 'That counts.' : 'Lap complete.'}</h1><p class="soft" style="margin-top:6px">${n === 1 ? 'The first session is the hardest one to start.' : `Session number ${n}.`}</p><div class="lap">${oval([{ k: 'strength', sec: 1 }])}<div class="in"><b>${min}</b><span>minutes, about ${fmt(kcal)} kcal</span></div></div>${ups.length ? `<div class="tip"><b>You are getting stronger</b>${ups.map(esc).join('<br>')}</div>` : ''}<p class="soft">Eat some protein in the next meal, and drink.</p><div class="btns" style="margin-top:24px"><button class="btn" id="a">Done</button></div></div>`); $('#a').onclick = () => go('today');
}
document.addEventListener('keydown', e => { if (!P || dlg.open) return; if (e.code === 'Space' && e.target.tagName !== 'BUTTON') { e.preventDefault(); $('#pp').click(); } if (e.key === 'ArrowRight') move(1); if (e.key === 'ArrowLeft') $('#pv').click(); });

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
S.p ? go('today') : welcome();
