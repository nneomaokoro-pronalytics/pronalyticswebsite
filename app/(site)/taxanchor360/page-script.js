// The page's own behaviour, ported as-is from the static site. Runs once in the browser.
export default function run() {
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const h1 = document.querySelector('[data-split]');
  h1.innerHTML = h1.textContent.trim().split(/\s+/).map((w, i) => `<span class="w"><span style="transition-delay:${.1 + i * .06}s">${w}</span></span>`).join(' ');
  requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('loaded')));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.rv').forEach(el => io.observe(el));

  const hsp = document.getElementById('hspot'), heroEl = document.getElementById('hero');
  if (!reduce && hsp) heroEl.addEventListener('pointermove', e => { const r = heroEl.getBoundingClientRect(); hsp.style.transform = `translate(${e.clientX - r.left}px,${e.clientY - r.top}px)`; });
  // hero dashboard: KPIs count up, rows flow through statuses
  const kInv = document.getElementById('k-inv'), kClr = document.getElementById('k-clr'), kExc = document.getElementById('k-exc');
  let inv = 1284;
  const count = (el, to, fmt, ms) => { const t0 = performance.now(); const f = now => { const k = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(to * e); if (k < 1) requestAnimationFrame(f); }; reduce ? el.textContent = fmt(to) : requestAnimationFrame(f); };
  setTimeout(() => { count(kInv, inv, v => Math.round(v).toLocaleString('en-NG'), 1600); count(kClr, 99.4, v => v.toFixed(1) + '%', 1600); count(kExc, 3, v => Math.round(v), 1200); }, 600);
  const rowsEl = document.getElementById('dash-rows');
  const firms = ['Adeyemi Foods Ltd', 'Kano Steel Works', 'Lekki Logistics', 'Ibadan Agro Mills', 'Delta Marine Services', 'Abuja Health Partners'];
  const LAB = { review: 'needs review', validated: 'validated', submitting: 'submitting', submitted: 'submitted' };
  const FLOW = ['review', 'validated', 'submitting', 'submitted'];
  let n = 4182, fi = 0;
  const naira = () => '₦' + Math.round(Math.random() * 9e6 + 4e5).toLocaleString('en-NG');
  for (let i = 0; i < 4; i++) {
    const r = document.createElement('div'); r.className = 'dr'; r.innerHTML = '<b></b><small></small><span class="amt"></span><em></em>'; rowsEl.appendChild(r);
    const em = r.querySelector('em');
    const fill = () => { r.querySelector('b').textContent = 'INV-2026-' + n++; r.querySelector('small').textContent = firms[fi++ % firms.length]; r.querySelector('.amt').textContent = naira(); };
    const set = k => { em.className = 's-' + k; em.textContent = LAB[k]; };
    fill(); set(FLOW[3 - i]);
    if (reduce) continue;
    const run = () => { r.style.animation = 'none'; void r.offsetWidth; r.style.animation = ''; fill(); FLOW.forEach((k, j) => setTimeout(() => set(k), j * 1200)); inv++; kInv.textContent = inv.toLocaleString('en-NG'); };
    const k0 = 3 - i; for (let j = k0 + 1; j < 4; j++) setTimeout(() => set(FLOW[j]), (j - k0) * 1200);
    setTimeout(() => { run(); setInterval(run, 6200); }, (3 - k0) * 1200 + 2600);
  }

  // showcase: auto-advancing tabs with swapping visual
  const tabsEl = document.getElementById('show-tabs'), tabs = [...tabsEl.children], panes = [...document.querySelectorAll('.pane')];
  let cur = 0, timer;
  const show = i => { cur = i; tabs.forEach((t, k) => { t.classList.remove('on'); if (k === i) { void t.offsetWidth; t.classList.add('on'); } }); panes.forEach((p, k) => p.classList.toggle('on', k === i)); clearTimeout(timer); if (!reduce) timer = setTimeout(next, 6000); };
  const next = () => { if (tabsEl.classList.contains('paused')) { timer = setTimeout(next, 500); return; } show((cur + 1) % tabs.length); };
  tabs.forEach((t, i) => t.querySelector('button').addEventListener('click', () => show(i)));
  const stage = document.querySelector('.show');
  stage.addEventListener('mouseenter', () => tabsEl.classList.add('paused')); stage.addEventListener('mouseleave', () => tabsEl.classList.remove('paused'));
  new IntersectionObserver(([e]) => { if (e.isIntersecting && !timer) show(0); }, { threshold: .3 }).observe(stage);
  // qr
  const q = document.getElementById('qr'), N = 21; let seed = 11; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const fin = (r, c) => { for (const [R, C] of [[0, 0], [0, 14], [14, 0]]) { const y = r - R, x = c - C; if (y >= 0 && y < 7 && x >= 0 && x < 7) return (y === 0 || y === 6 || x === 0 || x === 6 || (y >= 2 && y <= 4 && x >= 2 && x <= 4)) ? 1 : 0; if (y >= -1 && y <= 7 && x >= -1 && x <= 7) return 0; } return -1; };
  q.innerHTML = Array.from({ length: N * N }, (_, i) => { const r = Math.floor(i / N), c = i % N, f = fin(r, c); return `<span${(f === -1 ? rnd() > .5 : f === 1) ? '' : ' class="o"'}></span>`; }).join('');

  // layers: pick a layer, stack responds
  const lItems = [...document.querySelectorAll('#lay-list li')], stack = document.getElementById('stack');
  const pickL = li => { lItems.forEach(x => x.classList.toggle('on', x === li)); stack.dataset.on = li.dataset.l; };
  lItems.forEach(li => { const b = li.querySelector('button'); b.addEventListener('click', () => pickL(li)); if (matchMedia('(hover:hover)').matches) b.addEventListener('mouseenter', () => pickL(li)); });

  // flow: line fills as you scroll through it
  const flow = document.getElementById('flow'), fFill = document.getElementById('flow-fill'), fSteps = [...flow.querySelectorAll('li')];
  // closing card spotlight
  const cc = document.getElementById('close-card'), cs = cc.querySelector('.cspot');
  if (!reduce && cs) cc.addEventListener('pointermove', e => { const r = cc.getBoundingClientRect(); cs.style.transform = `translate(${e.clientX - r.left}px,${e.clientY - r.top}px)`; });
  const ds = document.getElementById('dash-stage');
  let tick = false;
  const hbg = document.getElementById('hbg');
  const onScroll = () => { tick = false; if (!reduce) ds.style.setProperty('--p', Math.min(1, scrollY / (innerHeight * .7)).toFixed(3)); const r = flow.getBoundingClientRect(), vh = innerHeight; const p = Math.min(1, Math.max(0, (vh * .8 - r.top) / (vh * .5))); fFill.style.width = (p * 100) + '%'; fSteps.forEach((s, k) => s.classList.toggle('on', reduce || p >= k / (fSteps.length - 1) - .02)); };
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true }); onScroll();
})();
}
