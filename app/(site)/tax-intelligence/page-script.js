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
  // live record count
  const live = document.querySelector('.rd-live'); let n = 14206;
  if (!reduce) setInterval(() => { n += Math.ceil(Math.random() * 4); live.textContent = 'Watching ' + n.toLocaleString('en-NG') + ' records'; }, 1400);
  // "what that removes": struck through one by one as you scroll
  const rms = [...document.querySelectorAll('#removes li')], radar = document.getElementById('radar');
  let tick = false;
  const onScroll = () => { tick = false; const vh = innerHeight; if (!reduce) radar.style.setProperty('--p', Math.min(1, scrollY / (vh * .7)).toFixed(3)); rms.forEach(li => li.classList.toggle('x', reduce || li.getBoundingClientRect().top < vh * .62)); };
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true }); onScroll();
  const cc = document.getElementById('close-card'), cs = cc.querySelector('.cspot');
  if (!reduce && cs) cc.addEventListener('pointermove', e => { const r = cc.getBoundingClientRect(); cs.style.transform = `translate(${e.clientX - r.left}px,${e.clientY - r.top}px)`; });
})();
}
