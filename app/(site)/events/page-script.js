// The page's own behaviour, ported as-is from the static site. Runs once in the browser.
export default function run() {
/* Upcoming events: add entries here. When empty, the whole section stays hidden. */
const UPCOMING = [
  // SAMPLE entries: replace with confirmed events
  { day: '9 to 11', mon: 'Feb 2027', name: 'Africa Tech Summit', place: 'Nairobi, Kenya', what: 'Meeting founders and investors on e-invoicing readiness across East Africa.' },
  { day: '14 to 16', mon: 'Apr 2027', name: 'GITEX Africa', place: 'Marrakech, Morocco', what: 'On the floor with TaxAnchor360 and our compliance team.' },
  { day: '20', mon: 'May 2027', name: 'Finance leaders roundtable', place: 'Lagos, Nigeria', what: 'Hosting CFOs for a closed-door session on what the new rules cost in practice.' },
];
/* Past events: add entries here, newest first. f = filter: eco, ind, reg, par. When empty, the empty-state copy shows. */
const PAST = [
  // SAMPLE entries: replace with real events, photos and lines
  { f: 'eco', date: 'November 2026', name: '11th AfriLabs Annual Gathering', place: 'Cotonou, Benin', why: 'Hubs and founders told us what compliance actually costs a young business.' },
  { f: 'reg', date: 'October 2026', name: 'NRS e-invoicing stakeholder forum', place: 'Abuja, Nigeria', why: 'Heard the regulator explain the intent behind the rollout timeline.' },
  { f: 'ind', date: 'September 2026', name: 'Africa Fintech Summit', place: 'Lagos, Nigeria', why: 'Finance teams compared notes on reconciliation under the new rules.' },
  { f: 'par', date: 'August 2026', name: 'Partner briefing', place: 'Accra, Ghana', why: 'Walked partners through how TaxAnchor360 connects to their systems.' },
  { f: 'ind', date: 'June 2026', name: 'Manufacturing finance forum', place: 'Kano, Nigeria', why: 'Manufacturers shared where VAT treatment trips them up most.' },
  { f: 'eco', date: 'May 2026', name: 'Africa Tech Summit', place: 'Nairobi, Kenya', why: 'Investors asked how to see compliance risk across a portfolio.' },
  { f: 'reg', date: 'March 2026', name: 'Tax policy dialogue', place: 'Abuja, Nigeria', why: 'Policy makers and practitioners on closing the gap between rule and practice.' },
  { f: 'par', date: 'February 2026', name: 'Partner day', place: 'London, United Kingdom', why: 'Met partners supporting businesses that trade into Nigeria.' },
];
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const h1 = document.querySelector('[data-split]');
  h1.innerHTML = h1.textContent.trim().split(/\s+/).map((w, i) => `<span class="w"><span style="transition-delay:${.1 + i * .06}s">${w}</span></span>`).join(' ');
  requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('loaded')));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.rv').forEach(el => io.observe(el));

  // upcoming: hidden entirely when nothing is scheduled
  if (UPCOMING.length) {
    document.getElementById('up-list').innerHTML = UPCOMING.map(e => `<a class="up rv" href="/contact#message"><span class="up-date"><b>${e.day}</b><small>${e.mon}</small></span><span class="up-n"><b>${e.name}</b><small>${e.place}</small></span><p>${e.what}</p><span class="up-ar"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></a>`).join('');
    document.getElementById('upcoming').hidden = false;
    document.querySelectorAll('#up-list .rv').forEach(el => io.observe(el));
  }

  // past events: filters + "see earlier"
  const grid = document.getElementById('pe-grid'), more = document.getElementById('pe-more'), empty = document.getElementById('pe-empty'), filt = document.getElementById('filters');
  const cam = "<svg viewBox=\"0 0 24 24\"><path d=\"M3 7h4l2-3h6l2 3h4v13H3z M12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z\"/></svg>";
  let f = 'all', shown = 6;
  const render = () => {
    const list = PAST.filter(e => f === 'all' || e.f === f);
    grid.innerHTML = list.slice(0, shown).map((e, i) => `<article class="pe" style="animation-delay:${(i % 6) * .05}s"><div class="pe-ph"><div class="ph">${cam}</div></div><div class="pe-b"><span class="pe-d">${e.date}</span><b>${e.name}</b><small>${e.place}</small><p>${e.why}</p></div></article>`).join('');
    empty.hidden = list.length > 0;
    more.parentElement.hidden = list.length <= shown;
  };
  if (!PAST.length) filt.hidden = true;
  filt.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { f = b.dataset.f; shown = 6; filt.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); render(); }));
  more.addEventListener('click', () => { shown += 6; render(); });
  render();

  // pass QR
  const q = document.getElementById('pass-qr'), N = 17; let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const fin = (r, c) => { for (const [R, C] of [[0, 0], [0, 10], [10, 0]]) { const y = r - R, x = c - C; if (y >= 0 && y < 7 && x >= 0 && x < 7) return (y === 0 || y === 6 || x === 0 || x === 6 || (y >= 2 && y <= 4 && x >= 2 && x <= 4)) ? 1 : 0; if (y >= -1 && y <= 7 && x >= -1 && x <= 7) return 0; } return -1; };
  q.innerHTML = Array.from({ length: N * N }, (_, i) => { const r = Math.floor(i / N), c = i % N, f = fin(r, c); return `<span${(f === -1 ? rnd() > .5 : f === 1) ? '' : ' class="o"'}></span>`; }).join('');

  // pass tilts toward the cursor
  const pass = document.getElementById('pass'), hero = document.getElementById('hero');
  if (!reduce) hero.addEventListener('pointermove', e => { const r = pass.getBoundingClientRect(); const x = (e.clientX - (r.left + r.width / 2)) / innerWidth, y = (e.clientY - (r.top + r.height / 2)) / innerHeight; pass.style.setProperty('--ry', (x * 22).toFixed(2) + 'deg'); pass.style.setProperty('--rx', (-y * 14).toFixed(2) + 'deg'); });

  const hsp = document.getElementById('hspot');
  if (!reduce && hsp) hero.addEventListener('pointermove', e => { const r = hero.getBoundingClientRect(); hsp.style.transform = `translate(${e.clientX - r.left}px,${e.clientY - r.top}px)`; });

  // pass track cycles through the kinds of events we attend
  const cyc = document.getElementById('pass-cyc'), tracks = ['Ecosystem and innovation', 'Industry and sector', 'Regulatory and policy', 'Partner events']; let ti = 0;
  if (!reduce) setInterval(() => { cyc.classList.add('out'); setTimeout(() => { ti = (ti + 1) % tracks.length; cyc.textContent = tracks[ti]; cyc.classList.remove('out'); }, 350); }, 2600);

  // why: the gap closes as you scroll through the section
  const why = document.getElementById('why');
  const gapScroll = () => { const r = why.getBoundingClientRect(); const p = reduce ? 1 : Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * .9))); why.style.setProperty('--g', p.toFixed(3)); };
  addEventListener('scroll', gapScroll, { passive: true }); gapScroll();

  // read the write-up
  const wu = document.getElementById('writeup');
  document.getElementById('wu-btn').addEventListener('click', () => wu.classList.add('open'));

  const cc = document.getElementById('close-card'), cs = cc.querySelector('.cspot');
  if (!reduce && cs) cc.addEventListener('pointermove', e => { const r = cc.getBoundingClientRect(); cs.style.transform = `translate(${e.clientX - r.left}px,${e.clientY - r.top}px)`; });
})();
}
