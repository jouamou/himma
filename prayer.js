// Prayer times worked out on the device from the sun's position. No connection and no exact location needed.
// Method per country: [Fajr angle, Isha angle, or minutes after Maghrib when over 30]. Default: Muslim World League.
const M = { MA: [19, 17], EH: [19, 17], DZ: [18, 17], TN: [18, 18], LY: [18, 18], EG: [19.5, 17.5], SD: [18, 18], SA: [18.5, 90], QA: [18, 90], BH: [18, 90], AE: [18.2, 18.2], KW: [18, 17.5], OM: [18, 18], YE: [18, 17], JO: [18, 18], PS: [18, 18], SY: [18.5, 17.5], IQ: [19.5, 17.5], TR: [18, 17], IR: [17.7, 14], PK: [18, 18], IN: [18, 18], BD: [18, 18], AF: [18, 18], SG: [20, 18], MY: [20, 18], ID: [20, 18], BN: [20, 18], FR: [12, 12], DE: [18, 16.5], RU: [16, 15], US: [15, 15], CA: [15, 15] };
const OFFICIAL = { MA: { sunrise: -3, dhuhr: 5, maghrib: 5 } }; // the Moroccan ministry prints these a few minutes off the pure calculation
const HANAFI = 'PK IN BD AF'.split(' ');
const R = Math.PI / 180, sin = d => Math.sin(d * R), cos = d => Math.cos(d * R), acos = x => Math.acos(Math.max(-1, Math.min(1, x))) / R;
function sun(jd) {
  const D = jd - 2451545, g = 357.529 + .98560028 * D, q = 280.459 + .98564736 * D, L = q + 1.915 * sin(g) + .02 * sin(2 * g), e = 23.439 - .00000036 * D;
  let ra = Math.atan2(cos(e) * sin(L), cos(L)) / R / 15; const eq = q / 15 - ra; return { dec: Math.asin(sin(e) * sin(L)) / R, eq: eq - 24 * Math.round(eq / 24) };
}
// day: 'YYYY-MM-DD'. Returns Date objects, shown in the device's own time zone.
export function prayers(day, { lat, lon }, country, adj = {}) {
  const [y, m, d] = day.split('-').map(Number), base = Date.UTC(y, m - 1, d), jd = base / 864e5 + 2440587.5, [fa, ia] = M[country] || [18, 17];
  const noon = t => 12 - sun(jd + (t - lon / 15) / 24).eq - lon / 15, half = (alt, t) => { const s = sun(jd + (t - lon / 15) / 24), x = (sin(alt) - sin(lat) * sin(s.dec)) / (cos(lat) * cos(s.dec)); return { h: acos(x) / 15, ok: Math.abs(x) <= 1 }; };
  const solve = (alt, dir, t) => { let r = t, ok = true; for (let i = 0; i < 4; i++) { const n = noon(r + 0), h = half(alt, r); r = n + dir * h.h + lon / 15; ok = h.ok; } return { t: r - lon / 15, ok }; }; // r in local solar hours
  const dhuhr = noon(12), rise = solve(-.833, -1, 6).t, set = solve(-.833, 1, 18).t;
  let asr = 15; for (let i = 0; i < 4; i++) { const dec = sun(jd + (asr - lon / 15) / 24).dec, a = Math.atan(1 / ((HANAFI.includes(country) ? 2 : 1) + Math.tan(Math.abs(lat - dec) * R))) / R; asr = noon(asr) + half(a, asr).h + lon / 15; } asr -= lon / 15;
  const night = 24 - (set - rise), f = solve(-fa, -1, 5), i = ia > 30 ? { t: set + ia / 60, ok: true } : solve(-ia, 1, 19), far = Math.abs(lat) > 48; // far north or south: share of the night
  const fMin = rise - night * (far ? 1 / 7 : .5), iMax = set + night * (far ? 1 / 7 : .5), o = OFFICIAL[country] || {}, at = (h, a = 0) => new Date(Math.round((base + h * 36e5) / 6e4) * 6e4 + a * 6e4);
  return { fajr: at(!f.ok || f.t < fMin ? fMin : f.t, adj.f), sunrise: at(rise, o.sunrise), dhuhr: at(dhuhr, o.dhuhr), asr: at(asr), maghrib: at(set, o.maghrib), isha: at(!i.ok || i.t > iMax ? iMax : i.t, adj.i) };
}
export const distance = (a, b, c, d) => acos(sin(a) * sin(c) + cos(a) * cos(c) * cos(b - d)) * 111.2;
