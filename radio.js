// Free radio. Station list: radio-browser.info, a public-domain directory. The stream comes straight from the station.
const HOSTS = ['de1', 'fi1', 'all'], cache = new Map(); let el = null, now = null, back = 0; export const events = new EventTarget();
const tell = k => events.dispatchEvent(new CustomEvent('radio', { detail: k }));
export async function stations(q) { // q: { countrycode, tag, name }
  const s = new URLSearchParams({ ...q, is_https: 'true', hidebroken: 'true', order: 'clickcount', reverse: 'true', limit: '60' }).toString(); if (cache.has(s)) return cache.get(s);
  for (const h of HOSTS) try {
    const r = await fetch(`https://${h}.api.radio-browser.info/json/stations/search?${s}`, { signal: AbortSignal.timeout(7000), credentials: 'omit', referrerPolicy: 'no-referrer' }); if (!r.ok) continue; const seen = new Set();
    const l = (await r.json()).filter(x => !+x.hls && /^https:\/\//.test(x.url_resolved) && x.name?.trim() && !seen.has(x.name.trim().toLowerCase()) && seen.add(x.name.trim().toLowerCase())).slice(0, 30).map(x => ({ n: x.name.trim().slice(0, 60), u: x.url_resolved.slice(0, 499), t: String(x.tags || '').split(',').filter(Boolean).slice(0, 2).join(', ').slice(0, 40) }));
    cache.set(s, l); return l;
  } catch { /* next server */ }
  return null;
}
export const playing = () => now;
export function tune(st) { // call from a tap, so the browser allows sound
  if (!el) { el = new Audio(); el.preload = 'none'; el.addEventListener('playing', () => tell('on')); el.addEventListener('error', () => { if (now) { hush(); tell('fail'); } }); }
  now = st; el.volume = 1; el.src = st.u; el.play().catch(e => { if (now === st && e.name !== 'AbortError') { hush(); tell('fail'); } }); if ('mediaSession' in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: st.n, artist: 'Himma' });
}
export function hush() { now = null; if (el) { el.pause(); el.removeAttribute('src'); el.load(); } tell('off'); }
export function duck(on) { if (!el) return; clearTimeout(back); el.volume = on ? .22 : 1; if (on) back = setTimeout(() => { el.volume = 1; }, 7000); } // quieter while the voice speaks
