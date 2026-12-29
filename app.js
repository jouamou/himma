import { EX, byId, CODES, FOOD, regionOf, isHot, imperial, lowerBmi, weekStart } from './data.js';
import * as E from './engine.js';
import { figure, drawing } from './figure.js';
import { WORDS } from './words.js';
import { distance } from './prayer.js';
import { L, N, tip, foods, sources, cityName, wordAr, isAr, speak } from './lang.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], app = $('#app'), dlg = $('#dlg'), tabs = $('#tabs');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const KEY = 'himma', LIVE = 'himma-live';
let mem = {}; const store = { get(k) { try { return localStorage.getItem(k); } catch { return mem[k] ?? null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { mem[k] = v; } }, del(k) { try { localStorage.removeItem(k); } catch { /* memory only */ } delete mem[k]; } };
let S; try { S = E.clean(JSON.parse(store.get(KEY))); } catch { S = E.fresh(); S.set.lang = /^ar/i.test(navigator.language || '') ? 'ar' : 'en'; }
const save = () => store.set(KEY, JSON.stringify(S));
const lang = v => { if (v) { S.set.lang = v; save(); } const a = S.set.lang === 'ar', h = document.documentElement; speak(S.set.lang, () => S.p); h.lang = S.set.lang; h.dir = a ? 'rtl' : 'ltr'; document.title = L('Himma'); tabs.setAttribute('aria-label', L('Sections')); $('#file').setAttribute('aria-label', L('Backup file')); names = null; try { names = new Intl.DisplayNames([S.set.lang], { type: 'region' }); } catch { /* codes are shown */ } };
let names; const today = () => E.iso(new Date()), day = (d = today()) => S.days[d] ??= { walk: 0, water: 0, fast: false, desk: 0, eat: [] };
let tab = 'today', minToday = null, P = null;

const I = {
  today: '<path d="M8 5h8a7 7 0 0 1 0 14H8A7 7 0 0 1 8 5Z"/><path d="M8 10h8a2 2 0 0 1 0 4H8a2 2 0 0 1 0-4Z"/>', plan: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>', food: '<path d="M4 12h16a8 8 0 0 1-16 0ZM12 8c0-3 2-4 4-4"/>', progress: '<path d="M4 6c5 1 7 11 16 12M15 18h5v-5"/>',
  gear: '<path d="M4 8h9M19 8h1M4 16h1M11 16h9"/><circle cx="16" cy="8" r="2.6"/><circle cx="8" cy="16" r="2.6"/>', go: '<path d="m9 5 7 7-7 7"/>', back: '<path d="m15 5-7 7 7 7"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
  play: '<path d="M8 5.5v13l11-6.5Z"/>', pause: '<path d="M8 5v14M16 5v14" stroke-width="4"/>', next: '<path d="m6 6 8 6-8 6ZM18 6v12"/>', prev: '<path d="m18 6-8 6 8 6ZM6 6v12"/>', on: '<path d="M4 10v4h4l5 4V6L8 10ZM17 9a4 4 0 0 1 0 6"/>', off: '<path d="M4 10v4h4l5 4V6L8 10ZM17 10l4 4M21 10l-4 4"/>',
};
const ic = (n, c = 'ic') => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const fmt = n => Math.round(n).toLocaleString('en'), mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const LB = 2.20462, wt = (kg, dp = 1) => { const v = S.p?.imperial ? kg * LB : kg; return `${(+v.toFixed(dp)).toLocaleString('en')} ${L(S.p?.imperial ? 'lb' : 'kg')}`; };
const load = (e, w) => { const a = S.p.imperial ? `${Math.round(w * LB)} ${L('lb')}` : `${+w.toFixed(1)} ${L('kg')}`; return e.one ? a : L`${a} each`; };
const dstr = (d, o = { day: 'numeric', month: 'long' }) => E.fromIso(d).toLocaleDateString(isAr() ? `ar-${/^(maghreb|mideast)$/.test(regionOf(S.p?.country)) ? S.p.country : 'EG'}-u-nu-latn-ca-gregory` : 'en-GB', o);
const NAME = { strength: 'Strength', cardio: 'Intervals', stretch: 'Stretching', posture: 'Posture', warm: 'Warm-up', rest: 'Rest day' }, DN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const dn = (d, n = 9) => isAr() ? n === 2 ? 'حنثرخجس'[d] : L(DN[d]) : DN[d].slice(0, n); const cname = c => names?.of(c) || c;
const hm = d => d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }), dur = m => m % 60 ? L`${Math.floor(m / 60)} h ${m % 60} min` : L`${m / 60} h`;
const cur = () => E.trend(S.weights).at(-1)?.avg ?? S.p.kg;
const toast = t => { const n = $('#toast'); n.textContent = L(t); n.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => n.classList.remove('on'), 2600); };

// ---------- the lap ----------
const OVAL = 'M170 10H250A70 70 0 0 1 250 150H90A70 70 0 0 1 90 10H170';
function oval(segs, extra = '') {
  const sum = segs.reduce((s, x) => s + x.sec, 0) || 1; let at = 0;
  return `<svg class="oval" viewBox="10 0 320 160" aria-hidden="true"><path class="lane" d="${OVAL}"/>${segs.map(s => { const len = s.sec / sum * 100, r = `<path class="${s.k}" pathLength="100" stroke-dasharray="${Math.max(.1, len - (segs.length > 1 ? .9 : 0)).toFixed(2)} 100" stroke-dashoffset="${(-at).toFixed(2)}" d="${OVAL}"/>`; at += len; return r; }).join('')}${extra}</svg>`;
}
function makeSession(type) {
  const d = day(), p = { ...S.p }; const short = (d.sleep ?? (S.p.follow === 'prayer' ? 7 : S.p.sleep)) < 6; // a calculated short night is only a hint, a logged one counts
  return E.session(p, today(), { type, min: minToday || undefined, short, fasting: d.fast, lifts: S.lifts, swap: S.swap });
}

// ---------- forms, shared by setup and settings ----------
const seg = (n, v, o) => `<div class="seg" role="radiogroup">${o.map(([k, t]) => `<label><input type="radio" name="${n}" value="${k}"${String(v) === String(k) ? ' checked' : ''}><span>${L(t)}</span></label>`).join('')}</div>`;
const chips = (n, v, o, type = 'checkbox') => `<div class="chips">${o.map(([k, t]) => `<label><input type="${type}" name="${n}" value="${k}"${(Array.isArray(v) ? v : [v]).map(String).includes(String(k)) ? ' checked' : ''}><span>${L(t)}</span></label>`).join('')}</div>`;
const num = (n, l, v, u, a = '') => `<div class="f"><label for="i-${n}">${L(l)}</label><div class="num"><input id="i-${n}" name="${n}" inputmode="decimal" autocomplete="off" value="${v}" ${a}><span>${L(u)}</span></div></div>`;
const f = (l, c, h = '') => `<div class="f" role="group" aria-label="${L(l)}"><p>${L(l)}</p>${c}${h ? `<p class="hint">${L(h)}</p>` : ''}</div>`;
const val = (r, n) => $(`[name=${n}]:checked`, r)?.value, vals = (r, n) => $$(`[name=${n}]:checked`, r).map(x => x.value), dec = (r, n) => parseFloat($(`[name=${n}]`, r).value.replace(/[٠-٩۰-۹]/g, c => c.charCodeAt(0) & 15).replace(/[,٫]/, '.').replace(/[−‎‏]/g, m => m === '−' ? '-' : ''));
const order = p => { const s = weekStart(p.country); return [0, 1, 2, 3, 4, 5, 6].map(i => (i + s) % 7); };
const FORMS = {
  place: { t: 'Where do you live?', s: 'For prayer times, food ideas, hot-season advice and units.', html: p => `<div class="f"><label for="i-c">${L`Country`}</label><select class="sel" id="i-c" name="country">${CODES.map(c => [c, cname(c)]).sort((a, b) => a[1].localeCompare(b[1], S.set.lang)).map(([c, n]) => `<option value="${c}"${c === p.country ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></div>`
    + `<div class="f"><label for="i-t">${L`Nearest city`}</label><select class="sel" id="i-t" name="city">${cityOpts(p.country, p.city?.n)}</select><button type="button" class="link" data-loc>${L`Find my nearest city`}</button></div>`
    + f('Units', seg('imperial', p.imperial ? 1 : 0, [[0, 'kg and cm'], [1, 'lb and feet']])) + f('Family background', seg('low', p.lowBmi ? 1 : 0, [[1, 'Asian, African, Middle Eastern, Caribbean'], [0, 'Other']]), 'Health risks start at a lower weight for some backgrounds, so this changes your healthy range.'),
    read(r, p) { p.country = $('[name=country]', r).value; p.city = E.towns(p.country).find(t => t.n === $('[name=city]', r).value) || null; p.imperial = val(r, 'imperial') === '1'; p.lowBmi = val(r, 'low') === '1'; } },
  body: { t: 'About you', s: 'These set the calories your body uses.', html: p => { const inch = Math.round(p.cm / 2.54); return f('Sex', seg('sex', p.sex, [['m', 'Man'], ['f', 'Woman']]), 'Changes calories and starting weights. The exercises themselves work for both.') + num('age', 'Age', p.fresh ? '' : E.age(p), 'years')
    + (p.imperial ? `<div class="two">${num('ft', 'Height', p.fresh ? '' : Math.floor(inch / 12), 'ft')}${num('inch', '&nbsp;', p.fresh ? '' : inch % 12, 'in', `aria-label="${L`Inches`}"`)}</div>` : num('cm', 'Height', p.fresh ? '' : p.cm, 'cm')) + num('kg', 'Weight today', p.fresh ? '' : +(p.imperial ? (p.now ?? p.kg) * LB : (p.now ?? p.kg)).toFixed(1), p.imperial ? 'lb' : 'kg'); },
    read(r, p) { const a = dec(r, 'age'), c = p.imperial ? (dec(r, 'ft') * 12 + (dec(r, 'inch') || 0)) * 2.54 : dec(r, 'cm'), k = dec(r, 'kg') / (p.imperial ? LB : 1);
      if (!(a >= 18 && a <= 95)) return 'Himma is made for adults. Enter an age from 18 to 95.'; if (!(c >= 130 && c <= 220)) return 'Check your height.'; if (!(k >= 35 && k <= 300)) return 'Check your weight.';
      p.sex = val(r, 'sex'); p.born = new Date().getFullYear() - Math.round(a); p.cm = Math.round(c); p.now = k; if (p.fresh) { p.kg = k; const b = E.bmiBand(p, k); p.goal = b.name === 'over' || b.name === 'obese' ? Math.round(Math.max(b.healthyMax, k * .9)) : Math.round(k); delete p.fresh; } } },
  goal: { t: 'Your goal', s: '', html: p => { const b = E.bmiBand(p, p.now ?? p.kg), u = p.imperial ? LB : 1, w = x => `${Math.round(x * u)} ${L(p.imperial ? 'lb' : 'kg')}`; return `<p class="soft" style="margin-top:6px">${L`A healthy range for your height is about ${w(b.min)} to ${w(b.healthyMax)}. Losing the first 5 to 10% already improves blood sugar and blood fats.`}</p>` + num('goal', 'Goal weight', Math.round(p.goal * u), p.imperial ? 'lb' : 'kg') + f('Pace', seg('pace', p.pace, [['easy', 'Gentle'], ['steady', 'Steady'], ['fast', 'Faster']]), 'Steady is easiest to keep. Himma never plans more than 1% of your weight a week.'); },
    read(r, p) { const g = dec(r, 'goal') / (p.imperial ? LB : 1), b = E.bmiBand(p); if (!(g >= b.min - .5)) return 'That goal is below a healthy weight for your height.'; if (g > (p.now ?? p.kg) + .6) return 'Himma plans weight loss. Enter your current weight to stay as you are and get fitter.'; p.goal = Math.round(g * 10) / 10; p.pace = val(r, 'pace'); } },
  time: { t: 'Your week', s: 'Three to five days works well for most people.', html: p => f('Training days', chips('days', p.days, order(p).map(d => [d, dn(d, 3)]))) + f('Minutes each time', chips('min', p.min, [15, 20, 30, 45, 60].map(m => [m, m]), 'radio')) + f('My day follows', seg('follow', p.follow, [['prayer', 'Fajr and Isha'], ['fixed', 'Fixed hours']]))
    + `<div data-pr><div class="f"><label for="i-tr">${L`I train`}</label><select class="sel" id="i-tr" name="train">${Object.entries(E.SLOTS).map(([k, n]) => `<option value="${k}"${k === p.train ? ' selected' : ''}>${L(n)}</option>`).join('')}</select></div></div><div data-ck class="f"><label for="i-at">${L`Training time`}</label><div class="num"><input type="time" id="i-at" name="at" value="${p.at}"></div></div><div data-pr>${num('bed', 'I sleep after Isha by', p.bed, 'minutes')}<p class="tip" data-now style="margin:18px 0 0" role="status"></p><details><summary><span>${L`My mosque differs`}</span>${ic('go', 'go')}</summary><div class="two">${num('adjF', 'Fajr', p.adjF, 'min')}${num('adjI', 'Isha', p.adjI, 'min')}</div><p class="hint" style="padding-top:8px">${L`Use a minus sign for earlier.`}</p></details></div><div data-fx>${num('sleep', 'Usual sleep', p.sleep, 'hours')}</div>`,
    read(r, p) { const d = vals(r, 'days').map(Number), s = dec(r, 'sleep'); if (!d.length) return 'Choose at least one day.'; if (!(s >= 3 && s <= 12)) return 'Check your hours of sleep.'; const bed = dec(r, 'bed'), af = dec(r, 'adjF') || 0, ai = dec(r, 'adjI') || 0; if (!(bed >= 0 && bed <= 300)) return 'Enter 0 to 300 minutes after Isha.'; if (Math.abs(af) > 30 || Math.abs(ai) > 30) return 'Adjust Fajr and Isha by 30 minutes at most.'; p.follow = val(r, 'follow'); p.train = $('[name=train]', r).value; p.bed = bed; p.adjF = af; p.adjI = ai; p.days = d; p.min = +val(r, 'min') || p.min; p.at = $('[name=at]', r).value || p.at; p.sleep = s; } },
  gear: { t: 'Training', s: '', html: p => f('How active are you now?', seg('level', p.level, [['new', 'Starting again'], ['some', 'Now and then'], ['fit', 'Every week']])) + f('Your days are mostly', seg('job', p.job, [['sit', 'Sitting'], ['feet', 'On my feet'], ['hard', 'Physical work']])) + f('Do you have dumbbells?', seg('bells', p.bells ? 1 : 0, [[1, 'Yes'], [0, 'No']])) + `<div class="two" id="dbs">${num('max', 'Heaviest', +(p.maxBell * (p.imperial ? LB : 1)).toFixed(1), p.imperial ? 'lb' : 'kg')}${num('step', 'Goes up by', +(p.step * (p.imperial ? LB : 1)).toFixed(1), p.imperial ? 'lb' : 'kg')}</div>`.replace('id="dbs"', p.bells ? 'id="dbs"' : 'id="dbs" hidden') + f('Alternate dumbbells and bodyweight', seg('mix', p.mix, [['move', 'Every exercise'], ['day', 'Every other day']])),
    read(r, p) { const u = p.imperial ? LB : 1, m = dec(r, 'max') / u, s = dec(r, 'step') / u; p.bells = val(r, 'bells') === '1'; if (p.bells && !(m >= 1 && m <= 60 && s >= .5 && s <= 5)) return 'Check your dumbbell weights.'; p.level = val(r, 'level'); p.job = val(r, 'job'); p.mix = val(r, 'mix'); if (p.bells) { p.maxBell = m; p.step = s; } } },
  safe: { t: 'Before you start', s: 'Tick what applies. Himma adapts, and stays on your device.', html: p => f('Sore or weak spots', chips('sore', p.sore, [['knee', 'Knees'], ['back', 'Lower back'], ['shoulder', 'Shoulders']])) + f('Health', chips('flags', p.flags, [['heart', 'Heart condition, chest pain or fainting'], ['meds', 'Diabetes or blood pressure medicine'], ['injury', 'Recent injury or surgery'], ['preg', 'Pregnant or breastfeeding'], ['ed', 'Past or present eating disorder']])),
    read(r, p) { p.sore = vals(r, 'sore'); p.flags = vals(r, 'flags'); } },
};
const cityOpts = (c, n) => E.towns(c).map((t, i) => [t.n, i, cityName(c, t.n, i)]).sort((a, b) => a[2].localeCompare(b[2], S.set.lang)).map(([t, i, a]) => `<option value="${esc(t)}"${(n ? t === n : !i) ? ' selected' : ''}>${esc(a)}</option>`).join('');
function wire(r, p) { // small live behaviours shared by setup and settings
  const c = $('[name=country]', r); if (c) c.onchange = () => { const v = c.value; $(`[name=imperial][value="${+imperial(v)}"]`, r).checked = true; $(`[name=low][value="${+lowerBmi(v)}"]`, r).checked = true; $('[name=city]', r).innerHTML = cityOpts(v); };
  const loc = $('[data-loc]', r); if (loc) loc.onclick = () => { if (!navigator.geolocation) return toast('Location is not available here. Choose from the list.'); loc.textContent = L`Looking`; navigator.geolocation.getCurrentPosition(g => { const best = CODES.flatMap(k => E.towns(k).map(t => ({ ...t, k, d: distance(g.coords.latitude, g.coords.longitude, t.lat, t.lon) }))).sort((a, b) => a.d - b.d)[0]; if (best.k !== c.value) { c.value = best.k; c.onchange(); } $('[name=city]', r).value = best.n; { const b = $('[name=city]', r).selectedOptions[0].text; loc.textContent = L`Found ${b}`; }; }, () => { loc.textContent = L`Not available. Choose from the list.`; }, { timeout: 9000, maximumAge: 36e5 }); };
  if ($('[name=follow]', r)) { const up = () => { const pr = val(r, 'follow') === 'prayer', t = $('[name=train]', r).value, q = { ...p, follow: pr ? 'prayer' : 'fixed', train: t, min: +val(r, 'min') || p.min, at: $('[name=at]', r).value || p.at, bed: dec(r, 'bed') || 0, adjF: dec(r, 'adjF') || 0, adjI: dec(r, 'adjI') || 0 }; $$('[data-pr]', r).forEach(x => x.hidden = !pr); $$('[data-fx]', r).forEach(x => x.hidden = pr); $('[data-ck]', r).hidden = pr && t !== 'clock';
    const y = E.rhythm(q, today()), end = +y.train + q.min * 6e4; $('[data-now]', r).innerHTML = pr ? `<b>${L`Today`}</b>${L`Wake ${hm(y.wake)}, train ${hm(y.train)}, sleep ${hm(y.bed)}.`}${y.bed - end < 6e4 * 45 && y.bed - end > -108e5 ? ' ' + L`That leaves little time to wind down before sleep. After Fajr or after Maghrib may suit you better.` : ''}` : ''; $('[data-now]', r).hidden = !pr; }; r.addEventListener('change', up); r.addEventListener('input', up); up(); }
}
const STEPS = ['place', 'body', 'goal', 'time', 'gear', 'safe'];
const head = (t, l = '', r = '') => `<div class="top">${l}<h1 tabindex="-1">${L(t)}</h1>${r}</div>`;
const show = (h, navOn) => { app.innerHTML = h; tabs.hidden = !navOn; window.scrollTo(0, 0); $('h1', app)?.focus({ preventScroll: true }); };

function welcome() {
  const demo = byId.goblet;
  show(`<div class="setup"><button class="link" id="ln" style="align-self:end" lang="${isAr() ? 'en' : 'ar'}">${isAr() ? 'English' : 'العربية'}</button><div class="lap" style="margin-top:6px">${oval([{ k: 'warm', sec: 14 }, { k: 'strength', sec: 55 }, { k: 'cardio', sec: 17 }, { k: 'stretch', sec: 14 }])}<div class="in" style="place-items:center">${figure(demo, 0)}</div></div><h1 tabindex="-1" style="margin-top:20px;font-size:38px">${L`Himma`}</h1><p class="soft" style="margin-top:8px;font-size:18px;max-width:34ch">${L`Your daily training, built around your body, your time and your country.`}</p><div class="btns"><button class="btn" id="a">${L`Build my plan`}</button><button class="btn plain" id="b">${L`Open a backup`}</button></div></div>`);
  $('.in .fig').style.width = '112px'; anim($('.in .fig'), demo); $('#a').onclick = () => { const c = [...(navigator.languages || [])].map(l => l.split('-').at(-1)).find(x => CODES.includes(x)) || 'MA'; setup(0, { ...E.DEFAULTS, country: c, imperial: imperial(c), lowBmi: lowerBmi(c), fresh: true, start: today() }); }; $('#b').onclick = () => $('#file').click(); $('#ln').onclick = () => { lang(isAr() ? 'en' : 'ar'); welcome(); };
}
document.addEventListener('change', e => { if (e.target.name === 'bells') $('#dbs').hidden = e.target.value === '0'; });
function setup(i, p) {
  const k = STEPS[i], F = FORMS[k];
  show(`<form class="setup" novalidate><div class="top"><button type="button" class="ib" id="bk" aria-label="${L`Back`}" style="margin-inline-start:-12px">${ic('back', 'flip')}</button><div class="dots" role="img" aria-label="${L`Step ${i + 1} of ${STEPS.length}`}">${STEPS.map((_, j) => `<i class="${j <= i ? 'on' : ''}"></i>`).join('')}</div></div><h1 tabindex="-1">${L(F.t)}</h1>${F.s ? `<p class="soft" style="margin-top:6px">${L(F.s)}</p>` : ''}<div id="fields">${F.html(p)}</div><p class="err" role="alert"></p><div class="btns"><button class="btn">${L(i === STEPS.length - 1 ? 'See my plan' : 'Continue')}</button></div></form>`);
  $('#bk').onclick = () => i ? setup(i - 1, p) : welcome();
  wire($('form'), p);
  $('form').onsubmit = e => { e.preventDefault(); const er = F.read(e.target, p); if (er) { $('.err').textContent = L(er); return; } if (i < STEPS.length - 1) return setup(i + 1, p);
    delete p.now; S.p = p; S.weights[today()] = p.kg; save(); navigator.storage?.persist?.().catch(() => {}); ready(); };
}
const care = p => { const o = []; if (p.flags.some(x => ['heart', 'injury', 'preg'].includes(x))) o.push('Speak to your doctor before you start. Until then Himma keeps every move gentle.'); if (p.flags.includes('meds')) o.push('Eating less and moving more can change how your medicine works. Agree the plan with your doctor first.'); if (p.flags.includes('ed')) o.push('Himma will not set a calorie cut for you. A doctor or dietitian is the right person to guide food goals.'); if (p.flags.includes('preg')) o.push('No calorie cut is planned while you are pregnant or breastfeeding.'); return o.map(x => L(x)); };
function forecast() {
  const kg = cur(), a = E.project(S.p, { kg, weeks: 104, adj: S.adj, from: today() }), b = E.project(S.p, { kg, weeks: 104, share: .65, adj: S.adj, from: today() }); return { kg, a, b, date: a.reach === null ? null : E.addDays(today(), a.reach) };
}
function ready() {
  const t = E.target(S.p, cur(), S.adj), F = forecast(), c = care(S.p), when = F.date && dstr(F.date, { month: 'long', year: 'numeric' });
  show(`<div class="setup"><h1 tabindex="-1" style="margin-top:26px">${L`Your plan is ready`}</h1>${c.map(x => `<p class="tip" style="margin:16px 0 0">${x}</p>`).join('')}<p class="soft" style="margin-top:26px">${L`Eat each day`}</p><p class="big">${fmt(t.kcal)} <small>${L`kcal`}</small></p><p class="soft">${t.losing ? L`Your body uses about ${fmt(t.all)}.` : L`This keeps your weight steady.`} ${L`Aim for ${t.protein} g of protein.`}</p>${t.losing ? `<p class="soft" style="margin-top:26px">${L`In 12 weeks, followed to the letter`}</p><p class="big">${wt(E.at(F.a.pts, 12))}</p><p class="soft">${F.date ? L`And ${wt(S.p.goal)} around ${when}.` + ' ' : ''}${L`Most people miss some days, and then ${wt(E.at(F.b.pts, 12))} is more likely.`}</p>` : ''}<p class="soft" style="margin-top:26px">${L`Train`}</p><p class="big">${L`${S.p.days.length} <small>× ${S.p.min} minutes a week</small>`}</p><p class="soft">${L`Plus a ${E.walkGoal(S.p)}-minute walk every day.`}</p><div class="btns"><button class="btn" id="a">${L`Go to today`}</button></div></div>`);
  $('#a').onclick = () => go('today');
}

// ---------- tabs ----------
const TABS = [['today', 'Today'], ['plan', 'Week'], ['food', 'Food'], ['progress', 'Progress']];
function go(t) { tab = t; if (!S.p) return welcome(); tabs.innerHTML = `<div>${TABS.map(([k, n]) => `<button class="tab" data-t="${k}"${k === t ? ' aria-current="page"' : ''}>${ic(k)}${L(n)}</button>`).join('')}</div>`; $$('.tab').forEach(b => b.onclick = () => go(b.dataset.t)); ({ today: viewToday, plan: viewPlan, food: viewFood, progress: viewProgress })[t](); $('#set')?.addEventListener('click', settings); }
const gear = () => `<button class="ib" id="set" aria-label="${L`Settings`}">${ic('gear')}</button>`;
const stay = fn => { const y = scrollY; fn(); scrollTo(0, y); };

const sleepOf = d => day(d).sleep ?? E.rhythm(S.p, d).night / 60;
// ---------- daily words ----------
const wordPool = () => WORDS.filter(w => S.set[{ q: 'quran', h: 'hadith', w: 'said' }[w.k]]);
function wordFor(d, fasting) { // one a day, taking turns, short enough for the home screen
  const l = wordPool().filter(w => w.e.length < 125); if (!l.length) return null; const n = E.daysBetween('2026-01-01', d); if (fasting && S.set.quran) return l.find(w => w.s === 'Quran 2:185');
  const kinds = ['q', 'h', 'w', 'q', 'h'].filter(k => l.some(w => w.k === k)), k = kinds[n % kinds.length], g = l.filter(w => w.k === k); return g[Math.floor(n / 2) % g.length];
}
const wordHtml = w => `${w.a ? `<span class="ar ${w.k}" lang="ar" dir="rtl">${w.a}</span>` : ''}${isAr() ? `${w.a ? '' : `<span class="ar">${wordAr(w)[1]}</span>`}<small>${wordAr(w)[0]}</small>` : `<span class="en">${esc(w.e)}</span><small>${esc(w.s)}</small>`}`;
function words(w) { const l = wordPool(); open(`<h2 id="dt" class="sr">${L`Daily words`}</h2><div class="word full">${wordHtml(w)}</div><div class="btns"><button class="btn" id="an">${L`Another one`}</button>${w.u ? `<a class="btn alt" href="${w.u}" target="_blank" rel="noopener">${L`Read it in full`}</a>` : ''}<button class="btn plain" data-x>${L`Close`}</button></div>`); const jump = [11, 7, 1].find(x => l.length % x || x === 1); $('#an').onclick = () => words(l[(l.indexOf(w) + jump) % l.length] || w); }

// ---------- posture ----------
const POINTS = ['Top of the screen level with your eyes, about an arm’s length away', 'Shoulders relaxed, not lifted', 'Keyboard just below elbow height, mouse close to you', 'Lower back supported by the chair, or a cushion', 'Feet flat, a small gap behind your knees'];
const SITTING = { pose: [{ p: [74, 106], t: 0, H: [[97, 85], [99, 86]], F: [[104, 138], [106, 138]] }], prop: 'desk' };
function posture() {
  const D = day(), pin = [[138, 34], [46, 60], [60, 92], [46, 108], [122, 132]];
  open(`<h2 id="dt">${L`Posture`}</h2><p class="soft">${L`The best position is the next one. Change it often, and move a little every hour.`}</p><svg class="fig" viewBox="30 14 136 132" role="img" aria-label="${L`Sitting at a desk, with five numbered points`}">${drawing(SITTING)}${pin.map(([x, y], i) => `<g class="pin"><circle cx="${x}" cy="${y}" r="7"/><text x="${x}" y="${y + 3.2}">${i + 1}</text></g>`).join('')}</svg>
  <ol class="pts">${POINTS.map(x => `<li><span>${L(x)}</span></li>`).join('')}</ol><p class="soft small">${L`On a laptop, raise it on a few books and use a separate keyboard and mouse.`}</p>
  <div class="btns"><button class="btn" id="po">${L`At my desk, 2 minutes, silent`}</button><button class="btn alt" id="ph">${L`At home, 4 minutes`}</button></div>
  ${f('Remind me while Himma is open', seg('nudge', S.set.nudge, [[0, 'Off'], [30, '30 min'], [45, '45 min'], [60, '1 hour']]), 'Keep it open in a browser tab at work. For your phone, use the calendar.')}<button class="btn alt" id="pc" style="margin-top:12px">${L`Add three breaks a day to my calendar`}</button><button class="btn plain" data-x>${L`Close`}</button>`);
  $('#po').onclick = () => rest2('office'); $('#ph').onclick = () => rest2('home'); $('#pc').onclick = deskIcs; $$('[name=nudge]', dlg).forEach(r => r.onchange = () => { S.set.nudge = +r.value; save(); moved = Date.now(); if (S.set.nudge && window.Notification?.permission === 'default') try { Notification.requestPermission()?.catch?.(() => {}); } catch { /* not allowed here */ } });
}
function rest2(place) { if (dlg.open) dlg.close(); play(E.reset(S.p, place, day().desk || 0), 'desk', 0, place === 'office'); }
let moved = Date.now();
setInterval(() => { const h = new Date().getHours(); if (!S.p || P || !S.set.nudge || h < 8 || h >= 19 || Date.now() - moved < S.set.nudge * 6e4) return; moved = Date.now(); document.title = L`Time to move`; toast('Time to stand up and move for two minutes'); beep(660, .15);
  if (window.Notification?.permission === 'granted') { const o = { body: L`Two minutes for your back and shoulders.`, lang: S.set.lang, dir: isAr() ? 'rtl' : 'ltr', icon: 'icon-192.png', tag: 'himma' }; navigator.serviceWorker?.getRegistration().then(r => r ? r.showNotification(L`Time to move`, o) : new Notification(L`Time to move`, o)).catch(() => {}); } }, 20000);
addEventListener('focus', () => { document.title = L('Himma'); });

function viewToday() {
  const d = today(), D = day(d), type = E.typeOn(S.p, d), done = S.done.filter(x => x.d === d), t = E.target(S.p, cur(), S.adj), eat = D.eat.reduce((s, x) => s + x.k, 0);
  const y = E.rhythm(S.p, d), slept = sleepOf(d), w = wordFor(d, D.fast), kind = type === 'rest' ? 'stretch' : type, s = type === 'rest' ? E.session(S.p, d, { type: 'stretch', min: minToday || 10, lifts: S.lifts }) : makeSession(), sl = slept;
  let live = null; try { live = JSON.parse(store.get(LIVE)); if (live?.d !== d || !Array.isArray(live.steps) || live.steps.some(x => x.id && !byId[x.id])) live = null; } catch { /* none */ }
  const notes = []; const ck = E.checkup(S.p, S.weights, S.adj, S.checked, d);
  if (live) notes.push(`<b>${L`You stopped partway`}</b>${L`Step ${live.i + 1} of ${live.steps.length}`}<br><button class="pill" id="cont">${L`Continue`}</button><button class="pill" id="drop">${L`Forget it`}</button>`);
  if (ck && ck.kind !== 'on') notes.push(ck.kind === 'slow' ? `<b>${L`Slower than planned`}</b>${L`You are losing ${wt(Math.max(0, ck.real), 2)} a week. The estimate may be a little high for your body, or some food goes uncounted.`} <br><button class="pill" data-ck="1">${L`Eat 100 kcal less a day`}</button><button class="pill" data-ck="0">${L`Keep it`}</button>` : `<b>${L`Faster than is good for you`}</b>${L`You are losing ${wt(ck.real, 2)} a week, which can cost muscle.`} <br><button class="pill" data-ck="1">${L`Eat 150 kcal more a day`}</button><button class="pill" data-ck="0">${L`Keep it`}</button>`);
  if (S.p.follow === 'prayer' && !S.p.city) notes.push(`<b>${L`Your day now follows Fajr and Isha`}</b>${L`Choose your city and when you like to train.`} <br><button class="pill" id="rh">${L`Set it up`}</button>`);
  if (sl < 6 && y.pr && D.sleep === undefined) notes.push(`<b>${L`Short nights this season`}</b>${L`Isha to Fajr leaves you about ${dur(y.night)}. A nap after Dhuhr helps. If you slept badly, add it below and today gets lighter.`}`);
  else if (sl < 6 && type !== 'rest') notes.push(`<b>${L`Short night`}</b>${L`Fewer sets and longer pauses today. An early night will help more than extra effort.`}`);
  if (D.fast && type !== 'rest') notes.push(`<b>${L`Fasting today`}</b>${L`A lighter session.`} ${y.pr ? L`Iftar is at ${hm(y.pr.maghrib)}.` + ' ' : ''}${L`Train just before iftar, or an hour or two after it, so you can drink.`}`);
  if (s.hot && !D.fast && type !== 'rest') notes.push(`<b>${L`Hot season in ${esc(cname(S.p.country))}`}</b>${L`Train indoors or before the heat, and drink before you feel thirsty. Pauses are a little longer.`}`);
  if (s.light && type !== 'rest') notes.push(`<b>${L`Easier week`}</b>${L`Fewer sets on purpose. Your body builds up while it recovers.`}`);
  const ps = E.parts(s.steps), sum = {}; ps.forEach(x => sum[x.k] = (sum[x.k] || 0) + x.sec);
  const list = []; s.steps.forEach(x => { if (!x.id) return; const l = list.at(-1), same = list.find(y => y.id === x.id && y.k === x.k); if (same) same.n++; else list.push({ ...x, n: 1 }); });
  const walk = E.walkGoal(S.p), lead = done.length ? L`Done today: ${done.reduce((a, x) => a + x.min, 0)} minutes. Rest well.` : type === 'rest' ? L`Rest day. Walk, and stretch if you like.` : L`${L(NAME[kind])} day, week ${E.weekNo(S.p, d) + 1}`;
  show(`${head(dn(new Date().getDay()), '', gear())}<p class="soft">${lead}</p>${w ? `<button class="word" id="word">${wordHtml(w)}</button>` : '<div style="height:18px"></div>'}${notes.map(n => `<div class="tip">${n}</div>`).join('')}
  <div class="lap">${oval(ps)}<div class="in"><b>${Math.round(s.sec / 60)}</b><span>${L`minutes, about ${fmt(E.energy(S.p, s.steps, cur()))} kcal`}</span></div></div>
  <div class="key">${Object.entries(sum).map(([k, v]) => `<div class="${k}"><b>${mmss(v)}</b>${L(NAME[k])}</div>`).join('')}</div>
  ${y.pr ? `<button class="slots" id="slots" aria-label="${L`Today`}: ${L`Wake ${hm(y.wake)}, train ${hm(y.train)}, sleep ${hm(y.bed)}.`} ${L`Change`}">${(type === 'rest' ? [['Wake', y.wake], ['Sleep', y.bed]] : [['Wake', y.wake], ['Train', y.train], ['Sleep', y.bed]]).sort((a, b) => a[1] - b[1]).map(([n, t]) => `<span>${L(n)}<b>${hm(t)}</b></span>`).join('')}</button>` : ''}
  <button class="btn" id="start">${L(done.length ? 'Train again' : type === 'rest' ? 'Start stretching' : 'Start')}</button>
  ${f('Time I have today', chips('mt', minToday || (type === 'rest' ? 10 : S.p.min), [...new Set([10, 15, 20, 30, 45, 60, ...(type === 'rest' ? [] : [S.p.min])])].sort((a, b) => a - b).slice(0, 7).map(m => [m, m]), 'radio'))}
  <h2>${L`Through the day`}</h2><div class="card">
  <div class="row"><button class="t" id="pos"><b>${L`Posture`}</b><em>${D.desk ? L`${D.desk} of 4 short breaks` : L`How to sit, and four short breaks a day`}</em></button><button class="pill" id="brk">${L`2 min`}</button></div>
  <button class="row" id="sleep"><span class="t"><b>${L`Sleep last night`}</b><em>${D.sleep === undefined ? L(y.pr ? 'From Isha and Fajr. Tap if it was different.' : 'Your usual. Tap if it was different.') : L(sl >= 7 ? 'Good. Sleep protects muscle while you lose fat.' : 'Aim for 7 hours or more.')}</em></span><strong>${D.sleep === undefined ? L`About ${dur(Math.round(sl * 60))}` : dur(Math.round(sl * 60))}</strong>${ic('go', 'go')}</button>
  <div class="row"><span class="t"><b>${L`Brisk walk`}</b><em>${L`${D.walk || 0} of ${walk} minutes`}</em></span><button class="pill" id="walk" aria-label="${L`Add 5 minutes of walking`}">${L`+5 min`}</button></div>
  <button class="row" id="eat"><span class="t"><b>${L`Calories`}</b><em>${L`${fmt(eat)} of ${fmt(t.kcal)} eaten`}</em></span><strong>${t.kcal - eat >= 0 ? L`${fmt(t.kcal - eat)} left` : L`${fmt(eat - t.kcal)} over`}</strong>${ic('go', 'go')}</button>
  <label class="row"><span class="t"><b>${L`Fasting today`}</b><em>${L`Lighter training, meals moved to the evening`}</em></span><input type="checkbox" id="fast" style="width:24px;height:24px;accent-color:var(--track)"${D.fast ? ' checked' : ''}></label></div>
  <div class="card" style="margin-top:12px"><details id="mv"${viewToday.open ? ' open' : ''}><summary><span>${L`Today’s moves`}</span><span class="soft" style="flex:none">${list.length}</span>${ic('go', 'go')}</summary>${list.map(x => { const e = byId[x.id]; return `<button class="row" data-ex="${x.id}" data-k="${x.k}">${figure(e, e.pose.length > 1 ? .42 : 0, 'mini')}<span class="t"><b>${N(e)}</b><em>${x.reps ? (e.uni ? L`${x.n} × ${x.reps} each side` : `${x.n} × ${x.reps}`) : `${x.n > 1 ? x.n + ' × ' : ''}${L`${x.sec} seconds`}`}${e.eq === 'd' ? `${L(', ')}${load(e, x.w)}` : ''}</em></span>${ic('go', 'go')}</button>`; }).join('')}</details></div>`, true);
  $('#pos').onclick = posture; $('#brk').onclick = () => rest2('office'); $('#mv').ontoggle = e => { viewToday.open = e.target.open; }; $('#word')?.addEventListener('click', () => words(w)); $('#slots')?.addEventListener('click', () => edit('time')); $('#rh')?.addEventListener('click', () => edit('place', () => edit('time')));
  $('#start').onclick = () => play(s.steps, s.type); $$('[name=mt]').forEach(r => r.onchange = () => { minToday = +r.value; stay(viewToday); $('#set').onclick = settings; });
  const again = () => { stay(() => go('today')); };
  $$('[data-ex]').forEach(b => b.onclick = () => exercise(b.dataset.ex, b.dataset.k)); $('#eat').onclick = () => go('food');
  $('#walk').onclick = () => { D.walk = (D.walk || 0) + 5; save(); again(); }; $('#fast').onchange = e => { D.fast = e.target.checked; save(); again(); };
  $('#sleep').onclick = () => sheet('Sleep last night', num('h', 'Hours', D.sleep ?? +(slept).toFixed(1), 'hours'), r => { const h = dec(r, 'h'); if (!(h >= 0 && h <= 14)) return 'Enter a number from 0 to 14.'; D.sleep = h; save(); again(); });
  if (live) { $('#cont').onclick = () => play(live.steps, live.type, live.i); $('#drop').onclick = () => { store.del(LIVE); again(); }; }
  $$('[data-ck]').forEach(b => b.onclick = () => { if (b.dataset.ck === '1') S.adj = Math.max(-400, Math.min(400, ck.adj)); S.checked = d; save(); again(); toast(b.dataset.ck === '1' ? 'Calories updated' : 'Checking again in three weeks'); });
}
function exercise(id, k) {
  const e = byId[id], sw = k === 'work' ? E.swaps(S.p, today(), id) : [], from = Object.keys(S.swap).find(x => S.swap[x] === id) || id;
  open(`<h2 id="dt">${N(e)}</h2>${figure(e, 0)}<p style="margin-top:14px">${tip(e)}</p>${sw.length ? `<h2 style="font-size:18px;margin-top:26px">${L`Swap it for`}</h2><div class="card">${sw.map(x => `<button class="row" data-sw="${x.id}">${figure(x, .42, 'mini')}<span class="t"><b>${N(x)}</b><em>${L(x.eq === 'd' ? 'Dumbbell' : 'Bodyweight')}</em></span></button>`).join('')}</div>` : ''}<div class="btns"><button class="btn alt" data-x>${L`Close`}</button></div>`);
  anim($('.fig', dlg), e); $$('[data-sw]', dlg).forEach(b => b.onclick = () => { const to = b.dataset.sw; if (to === from) delete S.swap[from]; else S.swap[from] = to; save(); dlg.close(); stay(() => go('today')); toast(L`${N(byId[to])} it is`); });
}

function viewPlan() {
  const d = today(), ord = order(S.p), t = E.weekTypes(S.p.days), off = (new Date().getDay() - ord[0] + 7) % 7, first = E.addDays(d, -off), wk = E.weekNo(S.p, d), n = S.done.filter(x => x.d >= first && x.type !== 'stretch').length, mins = S.done.filter(x => x.d >= first).reduce((s, x) => s + x.min, 0) + ord.reduce((s, _, i) => s + (S.days[E.addDays(first, i)]?.walk || 0), 0);
  const p = S.p, wn = E.rhythm(p, d).night, slot = p.follow === 'prayer' && p.train !== 'clock' ? isAr() ? L(E.SLOTS[p.train]) : E.SLOTS[p.train].toLowerCase() : L`at ${p.at}`, why = [
    ['Your body', L`Sex, age, height and weight set your calories and first dumbbell weights.` + ' ' + L(E.age(p) >= 60 ? 'From 60 the plan has no jumping, uses lighter weights with more reps, and holds stretches longer.' : 'Jumping moves only appear when your level and weight make them sensible.')],
    ['Your time', (p.days.length === 1 ? L`${p.min} minutes, one day a week, ${slot}.` : L`${p.min} minutes, ${p.days.length} days a week, ${slot}.`) + ' ' + L`Strength days get a day between them when possible, so muscles recover.`],
    ['Your country', L`${cname(p.country)} sets prayer times, food ideas, hot-season pauses and advice, the first day of your week and your units.` + (p.lowBmi ? ' ' + L`Your background uses the lower healthy-weight range.` : '')],
    ['Your posture', L`Every warm-up has one posture move, and strength days pair pushing with pulling. Short breaks through the day do the rest.`],
    ['Your sleep', wn < 420 ? L`You sleep about ${dur(wn)}. Getting to 7 is one of the best things you can do here, because short sleep makes you lose more muscle and less fat.` : L`When you log a night under 6 hours, the session gets shorter by itself.`],
    ['How it gets harder', L`After each last set, say how many more you could have done. You get more reps first, then more weight. Moves change every four weeks, and every fifth week is easier.`],
  ];
  show(`${head(L`Week ${wk + 1}`, '', gear())}<p class="soft" style="margin-bottom:20px">${L`${n} of ${p.days.length} sessions done, ${mins} active minutes. The health goal is 150 or more.`}</p>
  <div class="wk">${ord.map((g, i) => { const x = E.addDays(first, i), did = S.done.some(y => y.d === x); return `<div class="${did ? 'did' : t[g] ? 'plan' : ''} ${x === d ? 'now' : ''}" aria-label="${dn(g)}: ${L(did ? 'done' : t[g] ? 'planned' : 'rest')}"><i></i>${dn(g, 2)}</div>`; }).join('')}</div>
  <h2>${L`Days`}</h2><div class="card">${ord.map(g => `<div class="row"><span class="t"><b>${dn(g)}</b><em>${t[g] === 'strength' ? L(p.min >= 25 ? 'Whole-body strength, short intervals' : 'Whole-body strength') : t[g] === 'cardio' ? L`Intervals and core` : L`Walk ${E.walkGoal(p)} minutes`}</em></span><strong>${t[g] ? L`${p.min} min` : L`Rest`}</strong></div>`).join('')}</div>
  <button class="btn alt" id="ics">${L`Add reminders to my calendar`}</button>
  <h2>${L`Why this plan`}</h2><div class="card">${why.map(([a, b]) => `<details><summary><span>${L(a)}</span>${ic('go', 'go')}</summary><p>${esc(b)}</p></details>`).join('')}</div>
  <h2>${L`The science`}</h2><div class="card">${sources(E.SOURCES).map(([a, b, u]) => `<details><summary><span>${a}</span>${ic('go', 'go')}</summary><p>${b} <a href="${u}" target="_blank" rel="noopener">${L`Read the source`}</a></p></details>`).join('')}</div>
  <p class="soft small" style="margin-top:20px">${L`Himma gives general fitness guidance, not medical care. Stop and get help if you feel chest pain, faint or very short of breath.`}</p>`, true);
  $('#ics').onclick = ics;
}
function download(name, text, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
const stamp = d => d.toISOString().replace(/[-:]|\.\d+/g, ''), local = (d, t) => d.replace(/-/g, '') + 'T' + t.replace(':', '') + '00';
const event = (id, title, start, min, rule, warn) => ['BEGIN:VEVENT', `UID:himma-${id}-${Date.now()}`, `DTSTAMP:${stamp(new Date())}`, `DTSTART:${start}`, `DURATION:PT${min}M`, ...(rule ? [`RRULE:${rule}`] : []), `SUMMARY:${title}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${title}`, `TRIGGER:-PT${warn}M`, 'END:VALARM', 'END:VEVENT'];
const calendar = ev => { download('himma.ics', ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Himma//EN', ...ev, 'END:VCALENDAR', ''].join('\r\n'), 'text/calendar'); };
const BD = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
function ics() {
  const p = S.p; let d = today(); while (!p.days.includes(E.fromIso(d).getDay())) d = E.addDays(d, 1);
  if (p.follow !== 'prayer' || p.train === 'clock') { calendar(event('t', L`Himma training`, local(d, p.at), p.min, `FREQ=WEEKLY;BYDAY=${p.days.map(x => BD[x]).join(',')}`, 15)); return toast('Open the file to add it to your calendar'); }
  const ev = []; for (let i = 0; i < 90; i++) { const x = E.addDays(d, i); if (p.days.includes(E.fromIso(x).getDay())) ev.push(...event(x, L`Himma training`, stamp(E.rhythm(p, x).train), p.min, '', 15)); } // times move daily, so each session is its own event
  calendar(ev); toast('Open the file to add the next three months');
}
function deskIcs() {
  const thu = /^(SA|QA|KW|BH|OM|YE|IQ|JO|SY|EG|SD|LY|DZ|PS)$/.test(S.p.country), days = thu ? [0, 1, 2, 3, 4] : [1, 2, 3, 4, 5]; let d = today(); while (!days.includes(E.fromIso(d).getDay())) d = E.addDays(d, 1);
  calendar(['10:30', '14:30', '16:30'].flatMap((t, i) => event('d' + i, L`Stand up and move`, local(d, t), 5, `FREQ=WEEKLY;BYDAY=${days.map(x => BD[x]).join(',')}`, 0))); toast('Open the file to add it to your calendar');
}

function viewFood() {
  const D = day(), t = E.target(S.p, cur(), S.adj), eat = D.eat.reduce((s, x) => s + x.k, 0), left = t.kcal - eat, m = E.meals(S.p, t.kcal, t.protein, D.fast), food = foods(FOOD, regionOf(S.p.country)), seed = E.daysBetween('2026-01-01', today());
  const idea = x => food[x.i][(seed + (viewFood.alt?.[x.i] || 0)) % 3], again = () => stay(() => go('food'));
  show(`${head('Food', '', gear())}<p class="big">${fmt(Math.abs(left))} <small>${left >= 0 ? L`kcal left of ${fmt(t.kcal)}` : L`kcal over ${fmt(t.kcal)}`}</small></p><div class="meter"><i style="width:${Math.min(100, eat / t.kcal * 100)}%"></i></div>
  <div class="trio"><div><b>${L`${t.protein} g`}</b><span>${L`Protein`}</span></div><div><b>${L`${t.carbs} g`}</b><span>${L`Carbs`}</span></div><div><b>${L`${t.fat} g`}</b><span>${L`Fat`}</span></div></div>
  ${t.floored ? `<p class="tip" style="margin-top:18px">${L`This is the lowest Himma goes. More walking is a better way to speed up than eating less.`}</p>` : ''}
  <h2>${L`Ideas for today`}</h2><div class="card">${m.map((x, i) => `<div class="row"><button class="t" data-alt="${x.i}" aria-label="${L(x.n)}: ${idea(x)}. ${L`Tap for another idea`}"><b>${L`${L(x.n)}, ${fmt(x.kcal)} kcal`}</b><em>${idea(x)}. ${L`Aim for ${x.protein} g of protein.`}</em></button><button class="pill" data-ate="${i}">${L`Ate it`}</button></div>`).join('')}</div>
  <p class="soft small" style="margin-top:12px">${L`Tap an idea to see another. The calories are your budget for that meal, so adjust the portion to fit. Half the plate vegetables, a quarter protein, a quarter grains is a good start.`}</p>
  <h2>${L`Eaten today`}</h2>${D.eat.length ? `<div class="card">${D.eat.map((x, i) => `<div class="row"><span class="t"><b>${esc(L(x.n))}</b></span><strong>${L`${fmt(x.k)} kcal`}</strong><button class="ib" data-rm="${i}" aria-label="${L`Remove ${esc(L(x.n))}`}" style="margin-inline-end:-12px">${ic('x')}</button></div>`).join('')}</div>` : '<p class="soft">${L`Nothing yet.`}</p>'}
  <button class="btn alt" id="add" style="margin-top:12px">${L`Add something else`}</button>`, true);
  $$('[data-alt]').forEach(b => b.onclick = () => { (viewFood.alt ??= {})[b.dataset.alt] = (viewFood.alt[b.dataset.alt] || 0) + 1; again(); }); $$('[data-ate]').forEach(b => b.onclick = () => { const x = m[b.dataset.ate]; D.eat.push({ n: x.n, k: x.kcal }); save(); again(); toast(L`${L(x.n)} added`); });
  $$('[data-rm]').forEach(b => b.onclick = () => { D.eat.splice(+b.dataset.rm, 1); save(); again(); });
  $('#add').onclick = () => sheet('Add food or drink', `<div class="f"><label for="i-n">${L`What was it?`}</label><div class="num"><input id="i-n" name="n" maxlength="60" autocomplete="off"></div></div>${num('k', 'Calories', '', 'kcal')}`, r => { const k = dec(r, 'k'); if (!(k > 0 && k <= 5000)) return 'Enter the calories.'; D.eat.push({ n: $('[name=n]', r).value.trim().slice(0, 60) || 'Food', k: Math.round(k) }); save(); again(); });
}

function viewProgress() {
  const F = forecast(), t = E.target(S.p, F.kg, S.adj), tr = E.trend(S.weights), lost = S.p.kg - F.kg, b = E.bmiBand(S.p, F.kg), ws = Object.keys(S.waist).sort().at(-1), wst = ws && S.waist[ws], len = v => S.p.imperial ? `${(v / 2.54).toFixed(1)} ${L('in')}` : `${+v.toFixed(1)} ${L('cm')}`;
  const u = S.p.imperial ? LB : 1, again = () => stay(() => go('progress')), all = S.done.reduce((s, x) => s + x.min, 0), when = F.date && dstr(F.date, { day: 'numeric', month: 'long', year: 'numeric' });
  show(`${head('Progress', '', gear())}<p class="big">${wt(F.kg)}</p><p class="soft">${Math.abs(lost) < .1 ? L`Your starting point.` : lost > 0 ? L`${wt(Math.abs(lost))} lost since ${dstr(S.p.start)}.` : L`${wt(Math.abs(lost))} gained since ${dstr(S.p.start)}.`} ${L(tr.length > 2 ? 'This is your weekly average, which hides daily water changes.' : 'Weigh yourself in the morning, two or three times a week.')}</p>
  <button class="btn" id="w" style="margin:18px 0 6px">${L`Add today’s weight`}</button>
  ${t.losing ? `<h2>${L`Forecast`}</h2><div id="ch"></div><div class="card" style="margin-top:14px"><table><tr><th>${L`From today`}</th><th>${L`To the letter`}</th><th>${L`About two thirds`}</th></tr>${[4, 12, 26, 52].map(w => `<tr><td>${L({ 4: '1 month', 12: '3 months', 26: '6 months', 52: '1 year' }[w])}</td><td>${wt(E.at(F.a.pts, w))}</td><td>${wt(E.at(F.b.pts, w))}</td></tr>`).join('')}</table></div>
  <p class="soft small" style="margin-top:12px">${F.date ? L`To the letter, you reach ${wt(S.p.goal)} around ${when}.` + ' ' : ''}${L`The curve bends because a lighter body burns less. It is an estimate: water can move the scale by a kilo or two, most of all in the first weeks.`}</p>` : E.noDeficit(S.p) ? `<p class="tip" style="margin-top:18px">${L`No weight-loss forecast is shown, because cutting calories is not right for you now without a professional.`}</p>` : `<p class="tip" style="margin-top:18px">${L`You are at your goal. Calories now keep you steady while you get fitter.`}</p>`}
  <h2>${L`Body`}</h2><div class="card"><button class="row" id="waist"><span class="t"><b>${L`Waist`}</b><em>${wst ? (wst / S.p.cm < .5 ? L`Under half your height, which is healthy.` : L`Aim for under ${len(S.p.cm / 2)}, half your height.`) : L`Often shows change before the scale does.`}</em></span><strong>${wst ? len(wst) : L`Add`}</strong>${ic('go', 'go')}</button><div class="row"><span class="t"><b>${L`BMI`}</b><em>${L({ under: 'Below the healthy range', healthy: 'In the healthy range', over: 'Above the healthy range', obese: 'Well above the healthy range' }[b.name])}. ${L`For you, healthy is 18.5 to ${S.p.lowBmi ? 23 : 25}.`}</em></span><strong>${b.b.toFixed(1)}</strong></div></div>
  <h2>${L`Training`}</h2><div class="card"><div class="row"><span class="t"><b>${L`Sessions finished`}</b><em>${L`Missed days are never counted against you`}</em></span><strong>${S.done.length}</strong></div><div class="row"><span class="t"><b>${L`Time trained`}</b></span><strong>${L`${Math.floor(all / 60)} h ${all % 60} min`}</strong></div>${Object.keys(S.lifts).filter(k => byId[k].eq === 'd').map(k => `<div class="row"><span class="t"><b>${N(byId[k])}</b><em>${L`Next time: ${S.lifts[k].r} reps`}</em></span><strong>${load(byId[k], S.lifts[k].w)}</strong></div>`).join('')}</div>
  ${tr.length ? `<h2>${L`Weigh-ins`}</h2><div class="card">${tr.slice(-6).reverse().map(x => `<div class="row"><span class="t"><b>${dstr(x.d)}</b></span><strong>${wt(x.kg)}</strong>${tr.length > 1 ? `<button class="ib" data-rm="${x.d}" aria-label="${L`Remove ${dstr(x.d)}`}" style="margin-inline-end:-12px">${ic('x')}</button>` : ''}</div>`).join('')}</div>` : ''}`, true);
  if (t.losing) chart($('#ch'));
  $('#w').onclick = () => sheet('Weight today', num('v', 'Weight', '', S.p.imperial ? 'lb' : 'kg'), r => { const v = dec(r, 'v') / u; if (!(v >= 35 && v <= 300)) return 'Check your weight.'; S.weights[today()] = Math.round(v * 100) / 100; save(); again(); toast('Saved. Your calories follow your weight.'); });
  $('#waist').onclick = () => sheet('Waist', `<p class="soft">${L`Measure halfway between your lowest rib and hip bone, after breathing out.`}</p>` + num('v', 'Waist', '', S.p.imperial ? 'in' : 'cm'), r => { const v = dec(r, 'v') * (S.p.imperial ? 2.54 : 1); if (!(v >= 50 && v <= 200)) return 'Check the measurement.'; S.waist[today()] = v; save(); again(); });
  $$('[data-rm]').forEach(b => b.onclick = () => { delete S.weights[b.dataset.rm]; save(); again(); });
}
function chart(el) { // plan from the first day, with real weigh-ins on top
  const o = { kg: S.p.kg, weeks: 104, from: S.p.start }, A = E.project(S.p, o), B = E.project(S.p, { ...o, share: .65 }), gone = E.daysBetween(S.p.start, today()) / 7, N = Math.min(104, Math.max(12, Math.ceil(gone) + 4, A.reach ? Math.ceil(A.reach / 7) + 3 : 52));
  const act = E.trend(S.weights).filter(x => x.d >= S.p.start), lo = Math.min(S.p.goal, ...act.map(x => x.kg)) - 1, hi = Math.max(S.p.kg, ...act.map(x => x.kg)) + 1, W = 350, H = 200, X = 34, x = w => X + w / N * (W - X - 6), y = k => 10 + (hi - k) / (hi - lo) * (H - 34), u = S.p.imperial ? LB : 1;
  const ln = q => q.slice(0, N + 1).map((z, i) => `${i ? 'L' : 'M'}${x(z.w).toFixed(1)} ${y(z.kg).toFixed(1)}`).join(''), stp = [1, 2, 5, 10, 20, 50].find(s => (hi - lo) * u / s <= 5), tk = []; for (let v = Math.ceil(lo * u / stp) * stp; v <= hi * u; v += stp) tk.push(v);
  const mon = N > 30 ? 13 : N > 14 ? 8 : 4;
  el.innerHTML = `<p class="read" aria-live="off"></p><svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${L`Forecast from ${wt(S.p.kg)} towards ${wt(S.p.goal)}`}">${tk.map(v => `<path class="grid" d="M${X} ${y(v / u).toFixed(1)}H${W - 6}"/><text x="${X - 7}" y="${(y(v / u) + 4).toFixed(1)}" text-anchor="end">${v}</text>`).join('')}${Array.from({ length: Math.floor(N / mon) + 1 }, (_, i) => i * mon > N * .93 ? '' : `<text x="${x(i * mon).toFixed(1)}" y="${H - 4}" text-anchor="${i ? 'middle' : 'start'}">${i ? L`Week ${i * mon}` : isAr() ? 'البداية' : 'Start'}</text>`).join('')}
  <path class="band" d="${ln(A.pts)}${ln(B.pts.slice(0, N + 1).reverse()).replace('M', 'L')}Z"/><path class="less" d="${ln(B.pts)}"/><path class="best" d="${ln(A.pts)}"/><path class="goal" d="M${X} ${y(S.p.goal).toFixed(1)}H${W - 6}"/><text x="${X + 6}" y="${(y(S.p.goal) - 6).toFixed(1)}">${L`Goal`}</text>${act.map(z => `<circle class="me" r="4" cx="${x(E.daysBetween(S.p.start, z.d) / 7).toFixed(1)}" cy="${y(z.kg).toFixed(1)}"/>`).join('')}<path class="cur" d=""/></svg>`;
  const sv = $('svg', el), rd = $('.read', el), base = () => { rd.innerHTML = L`<b>Solid line:</b> to the letter. <b>Dashed:</b> about two thirds of the time. <b>Dots:</b> you.`; $('.cur', el).setAttribute('d', ''); }; base();
  sv.onpointermove = sv.onpointerdown = e => { const r = sv.getBoundingClientRect(), w = Math.max(0, Math.min(N, ((e.clientX - r.left) / r.width * W - X) / (W - X - 6) * N)), k = Math.round(w); rd.innerHTML = `<b>${dstr(E.addDays(S.p.start, k * 7), { day: 'numeric', month: 'short', year: 'numeric' })}:</b> ${L`${wt(E.at(A.pts, k))} to the letter, ${wt(E.at(B.pts, k))} at two thirds`}`; $('.cur', el).setAttribute('d', `M${x(k).toFixed(1)} 6V${H - 22}`); }; sv.onpointerleave = base;
}

// ---------- sheets and settings ----------
function open(h) { dlg.innerHTML = h; if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; $('[data-x]', dlg)?.addEventListener('click', () => dlg.close()); }
dlg.onclick = e => { if (e.target === dlg) { const r = dlg.getBoundingClientRect(); if (e.clientY < r.top || e.clientX < r.left || e.clientX > r.right || e.clientY > r.bottom) dlg.close(); } };
function sheet(title, html, ok, label = 'Save') { open(`<form novalidate><h2 id="dt">${L(title)}</h2>${html}<p class="err" role="alert"></p><div class="btns"><button class="btn">${L(label)}</button><button type="button" class="btn plain" data-x>${L`Cancel`}</button></div></form>`); $('input:not([type=radio]):not([type=checkbox])', dlg)?.focus(); $('form', dlg).onsubmit = e => { e.preventDefault(); const er = ok(e.target); if (er) $('.err', dlg).textContent = L(er); else dlg.close(); }; }
const LABEL = { place: 'Country, city and units', body: 'Body', goal: 'Goal and pace', time: 'Days, training time and sleep', gear: 'Level and dumbbells', safe: 'Health and sore spots' };
function edit(k, then) { const F = FORMS[k], p = { ...S.p, now: cur() }, was = p.now; sheet(LABEL[k], F.html(p), r => { const er = F.read(r, p); if (er) return er; if (k === 'body' && Math.abs(p.now - was) > .05) S.weights[today()] = p.now; delete p.now; S.p = p; minToday = null; save(); go(tab); if (then) return void setTimeout(then, 30); const c = k === 'safe' && care(p); if (c?.length) setTimeout(() => open(`<h2 id="dt">${L`Please note`}</h2>${c.map(x => `<p style="margin-top:12px">${x}</p>`).join('')}<div class="btns"><button class="btn" data-x>${L`I understand`}</button></div>`), 50); else toast('Plan updated'); }); wire($('form', dlg), p); }
function settings() {
  open(`<h2 id="dt">${L`Settings`}</h2><div class="f" style="margin-top:14px">${seg('lang', S.set.lang, [['en', 'English'], ['ar', 'العربية']])}</div><div class="card" style="margin-top:14px">${STEPS.map(k => `<button class="row" data-f="${k}"><span class="t"><b>${L(LABEL[k])}</b></span>${ic('go', 'go')}</button>`).join('')}</div><h2 style="font-size:18px;margin-top:26px">${L`During training`}</h2><div class="card">${[['voice', 'Spoken guidance'], ['beep', 'Beeps'], ['buzz', 'Vibration']].map(([k, n]) => `<label class="row"><span class="t"><b>${L(n)}</b>${k === 'voice' && mute() ? `<em>${L`This device has no Arabic voice. The beeps still guide you.`}</em>` : ''}</span><input type="checkbox" data-s="${k}" style="width:24px;height:24px;accent-color:var(--track)"${S.set[k] ? ' checked' : ''}></label>`).join('')}</div>
  <h2 style="font-size:18px;margin-top:26px">${L`Daily words`}</h2><div class="card">${[['quran', 'Quran'], ['hadith', 'Hadith'], ['said', 'Known sayings']].map(([k, n]) => `<label class="row"><span class="t"><b>${L(n)}</b></span><input type="checkbox" data-s="${k}" style="width:24px;height:24px;accent-color:var(--track)"${S.set[k] ? ' checked' : ''}></label>`).join('')}</div>
  <h2 style="font-size:18px;margin-top:26px">${L`Your data`}</h2><p class="soft small" style="margin-bottom:10px">${L`Everything stays in this browser. Save a copy now and then, or to move to another device.`}</p><button class="btn alt" id="ex">${L`Save a backup`}</button><button class="btn alt" id="im">${L`Open a backup`}</button><button class="btn plain" id="wipe">${L`Erase everything`}</button><div class="btns"><button class="btn" data-x>${L`Done`}</button></div>`);
  $$('[data-s]', dlg).forEach(c => c.onchange = () => { S.set[c.dataset.s] = c.checked; save(); if (tab === 'today') viewToday.dirty = 1; }); dlg.addEventListener('close', () => { if (viewToday.dirty) { viewToday.dirty = 0; stay(() => go('today')); } }, { once: true });
  $$('[data-f]', dlg).forEach(b => b.onclick = () => edit(b.dataset.f)); $$('[name=lang]', dlg).forEach(b => b.onchange = () => { lang(b.value); go(tab); settings(); $('[name=lang]:checked', dlg).focus(); });
  $('#ex').onclick = () => { download(`himma-${today()}.json`, JSON.stringify(S), 'application/json'); }; $('#im').onclick = () => { dlg.close(); $('#file').click(); };
  $('#wipe').onclick = () => { open(`<h2 id="dt">${L`Erase everything?`}</h2><p>${L`Your plan, weigh-ins and history are removed from this device. This cannot be undone.`}</p><div class="btns"><button class="btn" id="yes">${L`Erase`}</button><button class="btn alt" data-x>${L`Keep my data`}</button></div>`); $('#yes').onclick = () => { const l = S.set.lang; S = E.fresh(); S.set.lang = l; store.del(KEY); store.del(LIVE); dlg.close(); welcome(); }; };
}
$('#file').onchange = async e => { const x = e.target.files[0]; e.target.value = ''; if (!x) return; try { if (x.size > 5e6) throw new Error('That file is too large.'); const raw = JSON.parse(await x.text()), n = E.clean(raw); if (!raw.set?.lang) n.set.lang = S.set.lang; if (!n.p) throw new Error('This backup has no plan in it.'); S = n; lang(); save(); go('today'); toast('Backup opened'); } catch (er) { toast(er instanceof SyntaxError ? 'This is not a Himma backup.' : er.message); } };

// ---------- figures in motion ----------
const still = matchMedia('(prefers-reduced-motion: reduce)');
function anim(svg, e) { if (e.pose.length < 2 || still.matches) return; const t0 = performance.now(); (function loop(t) { if (!svg.isConnected) return; svg.innerHTML = drawing(e, (t - t0) / 1000 / (e.spr || 4)); requestAnimationFrame(loop); })(t0); }

// ---------- player ----------
let ac; const beep = (hz = 880, s = .12) => { if (!S.set.beep || P?.quiet) return; try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = hz; g.gain.setValueAtTime(.25, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + s); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + s); } catch { /* silent */ } };
const mute = () => { const v = window.speechSynthesis?.getVoices() || []; return isAr() && v.length > 0 && !v.some(x => /^ar/i.test(x.lang)); }; window.speechSynthesis?.getVoices();
const say = t => { if (!S.set.voice || P?.quiet || !window.speechSynthesis || mute()) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = isAr() ? 'ar-SA' : 'en-GB'; u.rate = 1.02; speechSynthesis.speak(u); };
const buzz = p => { if (S.set.buzz) navigator.vibrate?.(p); };
async function awake() { try { P.lock = await navigator.wakeLock?.request('screen'); } catch { /* not supported */ } }
function play(steps, type, from = 0, quiet = false) {
  steps = steps.map(x => ({ ...x })); if (steps[0].k !== 'rest') steps.unshift({ k: 'rest', sec: type === 'desk' ? 5 : 10, ready: 1 });
  P = { steps, type, quiet, i: from, t: 0, last: performance.now(), on: true, moved: 0, day: today(), feel: {}, all: E.total(steps) }; document.body.classList.add('play'); tabs.hidden = true; awake(); beep(660, .05); step(true); P.raf = requestAnimationFrame(tick);
}
const upNext = i => P.steps.slice(i + 1).find(s => s.id);
function step(talk) {
  const s = P.steps[P.i], work = s.k !== 'rest', x = work ? s : upNext(P.i), e = byId[x.id], prev = P.steps[P.i - 1], ask = !work && prev?.ask, dose = x.reps ? (e.uni ? L`${x.reps} reps each side` : L`${x.reps} reps`) : L`${x.sec} seconds`; P.cue = null; P.e = e; P.x = x; P.side = 0;
  if (P.type !== 'desk') store.set(LIVE, JSON.stringify({ d: P.day, type: P.type, i: P.i, steps: P.steps }));
  app.innerHTML = `<div class="pl ${work ? 'work' : ''}"><div class="top"><button class="ib" id="quit" aria-label="${L`Stop training`}">${ic('x')}</button><p>${work ? (s.of > 1 ? L`Set ${s.set} of ${s.of}` : L(NAME[s.part || s.k])) : ask ? L`How was the ${isAr() ? N(byId[prev.id]) : byId[prev.id].n.toLowerCase()}?` : s.ready ? L`Get ready` : L`Breathe`}</p><button class="ib" id="snd" aria-label="${L`Sound`}" aria-pressed="${S.set.voice}"${P.quiet ? ' style="visibility:hidden"' : ''}>${ic(S.set.voice ? 'on' : 'off')}</button></div>
  <div class="allbar"><i></i></div>
  ${ask ? `<div class="feel" style="margin-top:12px" role="group" aria-label="${L`How many more could you have done?`}">${[['hard', 'None left'], ['good', '1 to 3 more'], ['easy', '4 or more']].map(([k, n]) => `<button data-feel="${k}" aria-pressed="${P.feel[prev.id] === k}">${L(n)}</button>`).join('')}</div>` : ''}
  <div class="stage"><svg class="oval" viewBox="10 0 320 160" preserveAspectRatio="none" aria-hidden="true"><path class="lane" vector-effect="non-scaling-stroke" d="${OVAL}"/><path class="left" vector-effect="non-scaling-stroke" pathLength="100" stroke-dasharray="100 100" d="${OVAL}"/></svg>${figure(e, 0)}</div>
  <div><h1 tabindex="-1">${work ? N(e) : L`Next: ${N(e)}`}</h1>${!work && e.eq === 'd' ? `<div class="adj"><button class="ib" data-w="-1" aria-label="${L`Lighter`}">${ic('minus')}</button><b>${load(e, x.w)}</b><button class="ib" data-w="1" aria-label="${L`Heavier`}">${ic('plus')}</button></div>` : `<p class="load">${work && s.reps ? `${e.eq === 'd' ? load(e, x.w) : L`Bodyweight`}<span id="side"></span>` : work ? `${e.eq === 'd' ? load(e, x.w) : L(NAME[s.part || s.k])}<span id="side"></span>` : dose}</p>`}
  <p class="count" role="timer"></p><p class="cue" style="margin-inline:auto">${tip(e)}</p></div>
  <div class="ctl"><button class="ib" id="pv" aria-label="${L`Back`}">${ic('prev')}</button><button class="ib pp" id="pp"></button>${work ? `<button class="ib" id="nx" aria-label="${L`Done, next`}">${ic('next')}</button>` : `<button class="ib" id="nx" aria-label="${L`Skip the pause`}">${ic('next')}</button>`}</div></div>`;
  P.ui = { root: $('.pl'), fig: $('.fig'), left: $('.left'), count: $('.count'), all: $('.allbar i'), side: $('#side'), pp: $('#pp') }; P.before = P.steps.slice(0, P.i).reduce((a, b) => a + b.sec, 0); btn();
  $('#pp').onclick = () => { P.on = !P.on; P.last = performance.now(); if (!P.on) window.speechSynthesis?.cancel(); btn(); }; $('#nx').onclick = () => move(1); $('#pv').onclick = () => { if (P.t > 3 || !P.i) { P.t = 0; P.cue = null; P.side = 0; } else move(-1); }; $('#quit').onclick = () => { if (P.type === 'desk') { stop(); go('today'); } else quit(); };
  $('#snd').onclick = b => { const v = !S.set.voice; S.set.voice = S.set.beep = v; save(); if (!v) window.speechSynthesis?.cancel(); b.currentTarget.innerHTML = ic(v ? 'on' : 'off'); b.currentTarget.setAttribute('aria-pressed', v); };
  $$('[data-feel]').forEach(b => b.onclick = () => { P.feel[prev.id] = b.dataset.feel; $$('[data-feel]').forEach(q => q.setAttribute('aria-pressed', q === b)); buzz(20); });
  $$('[data-w]').forEach(b => b.onclick = () => { const w = Math.min(S.p.maxBell, Math.max(S.p.step, x.w + b.dataset.w * S.p.step)); P.steps.forEach((q, i) => { if (i > P.i && q.id === x.id) q.w = w; }); S.lifts[x.id] = { ...E.dose(S.p, S.lifts, e), w }; save(); $('.adj b').textContent = load(e, w); });
  if (talk && P.on) { if (work) { beep(1046, .3); buzz(120); say(s.reps ? `${N(e)}. ${dose}.` : s.k === 'work' ? `${N(e)}. ${L`Go.`}` : `${N(e)}.`); } else { beep(523, .3); buzz([60, 60, 60]); say(s.ready ? `${L`Get ready`}. ${N(e)}.` : L`Rest. Next, ${N(e)}.`); } }
  paint();
}
const btn = () => { P.ui.pp.innerHTML = ic(P.on ? 'pause' : 'play'); P.ui.pp.setAttribute('aria-label', L(P.on ? 'Pause' : 'Continue')); };
function move(n) { const s = P.steps[P.i]; if (n > 0 && s.k !== 'rest') P.moved += Math.min(P.t, s.sec); P.t = 0; P.last = performance.now(); if (P.i + n >= P.steps.length) return finish(); P.i = Math.max(0, P.i + n); step(true); }
function paint() {
  const s = P.steps[P.i], u = P.ui, e = P.e, left = Math.max(0, s.sec - P.t); u.left.setAttribute('stroke-dashoffset', (P.t / s.sec * 100).toFixed(2)); u.all.style.width = `${((P.before + P.t) / P.all * 100).toFixed(2)}%`;
  const sides = e.uni && s.k !== 'rest', half = s.sec / 2, side = sides && P.t >= half ? 1 : 0, spr = e.spr || 4; if (sides) u.side.textContent = L(side ? ', other side' : ', first side');
  let txt; if (s.reps) { const n = Math.min(s.reps, Math.floor((sides ? P.t % half : P.t) / spr) + 1); txt = L`${n}<small> of ${s.reps}</small>`; } else { const v = Math.ceil(sides ? (side ? left : half - P.t) : left); txt = v >= 60 ? mmss(v) : String(v); }
  if (txt !== u.txt) { if (s.reps && u.txt && P.on) beep(440, .05); u.count.innerHTML = u.txt = txt; }
  if (!still.matches || !u.drawn) { u.fig.innerHTML = drawing(e, still.matches ? .4 : s.reps ? P.t / spr : P.t / spr); u.drawn = 1; }
}
function tick(now) {
  if (!P) return; const dt = (now - P.last) / 1000; P.last = now;
  if (P.on) { P.t += Math.min(dt, 1.5); const s = P.steps[P.i], left = s.sec - P.t, c = Math.ceil(left);
    if (left <= 3 && left > 0 && c !== P.cue) { P.cue = c; beep(784, .09); }
    if (P.e.uni && s.k !== 'rest' && !P.side && P.t >= s.sec / 2) { P.side = 1; beep(1046, .25); buzz(80); say(L`Switch sides.`); }
    if (left <= 0) { move(1); if (!P) return; } else paint(); }
  P.raf = requestAnimationFrame(tick);
}
document.addEventListener('visibilitychange', () => { if (!P) return; if (document.hidden) { P.on = false; window.speechSynthesis?.cancel(); } else { P.last = performance.now(); awake(); } btn(); });
function stop() { cancelAnimationFrame(P.raf); P.lock?.release?.().catch(() => {}); window.speechSynthesis?.cancel(); document.body.classList.remove('play'); const x = P; P = null; return x; }
function quit() {
  P.on = false; btn(); const sec = P.before + P.t; open(`<h2 id="dt">${L`Stop here?`}</h2><p>${sec > 180 ? L`You did ${Math.round(sec / 60)} minutes. That counts.` : L`You can come back to it later today.`}</p><div class="btns"><button class="btn" data-x>${L`Keep going`}</button>${sec > 180 ? '<button class="btn alt" id="sv">${L`Save and stop`}</button>' : ''}<button class="btn plain" id="lv">${L`Leave, continue later`}</button></div>`);
  $('#lv').onclick = () => { stop(); dlg.close(); go('today'); }; if ($('#sv')) $('#sv').onclick = () => { dlg.close(); finish(true); };
}
function finish(part) {
  if (P.type === 'desk') { const p = stop(); day(p.day).desk = (day(p.day).desk || 0) + 1; save(); moved = Date.now(); go('today'); return toast('Good. Sit tall, and change position soon.'); }
  const s = P.steps, upto = part ? s.slice(0, P.i) : s, sec = part ? P.before + P.t : P.all; const x = stop(), kcal = E.energy(S.p, upto, cur()), min = Math.max(1, Math.round(sec / 60)); store.del(LIVE);
  const asked = [...new Set(upto.filter(q => q.ask).map(q => q.id))], ups = [];
  asked.forEach(id => { const e = byId[id], a = E.dose(S.p, S.lifts, e), n = E.progress(S.p, S.lifts, e, x.feel[id] || 'good'); S.lifts[id] = n; if (n.w > a.w) ups.push(L`${N(e)}: ${load(e, n.w)} next time`); });
  S.done.push({ d: x.day, type: x.type, min, kcal }); save(); beep(1318, .5); say(L`Well done.`);
  const n = S.done.length, fl = wordPool().filter(w => w.e.length < 125), fw = fl[(n * 5) % fl.length];
  show(`<div class="end"><h1 tabindex="-1" style="font-size:38px">${L(part ? 'That counts.' : 'Lap complete.')}</h1><p class="soft" style="margin-top:6px">${n === 1 ? L`The first session is the hardest one to start.` : L`Session number ${n}.`}</p><div class="lap">${oval([{ k: 'strength', sec: 1 }])}<div class="in"><b>${min}</b><span>${L`minutes, about ${fmt(kcal)} kcal`}</span></div></div>${ups.length ? `<div class="tip"><b>${L`You are getting stronger`}</b>${ups.map(esc).join('<br>')}</div>` : ''}${fw ? `<div class="word">${wordHtml(fw)}</div>` : ''}<p class="soft">${L`Eat some protein in the next meal, and drink.`}</p><div class="btns" style="margin-top:24px"><button class="btn" id="a">${L`Done`}</button></div></div>`); $('#a').onclick = () => go('today');
}
document.addEventListener('keydown', e => { if (!P || dlg.open) return; if (e.code === 'Space' && e.target.tagName !== 'BUTTON') { e.preventDefault(); $('#pp').click(); } if (e.key === 'ArrowRight') move(1); if (e.key === 'ArrowLeft') $('#pv').click(); });

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
lang();
S.p ? go('today') : welcome();
