// The page's own behaviour, ported as-is from the static site. Runs once in the browser.
export default function run() {
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const h1 = document.querySelector('[data-split]');
  h1.innerHTML = h1.textContent.trim().split(/\s+/).map((w, i) => `<span class="w"><span style="transition-delay:${.1 + i * .06}s">${w}</span></span>`).join(' ');
  requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('loaded')));

  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.rv').forEach(el => io.observe(el));

  if (innerWidth <= 640) { const hh = document.getElementById('hero'); hh.dataset.horizon = '.3'; hh.dataset.cardsFrom = '.45'; }
  pxPlanet(document.getElementById('hz'), document.getElementById('hero'));

  // who we serve: pick a row, image swaps
  const rows = [...document.querySelectorAll('#serve-list li')], sImg = document.getElementById('serve-img'), sI = sImg.querySelector('img');
  const pick = li => {
    if (li.classList.contains('on')) return;
    rows.forEach(r => r.classList.toggle('on', r === li));
    sImg.classList.add('swap');
    setTimeout(() => { sI.src = li.dataset.img; sImg.classList.remove('swap'); }, reduce ? 0 : 250);
  };
  rows.forEach(li => { const b = li.querySelector('button'); b.addEventListener('click', () => pick(li)); if (matchMedia('(hover:hover)').matches) b.addEventListener('mouseenter', () => pick(li)); });

  // team: hover (or tap) flips; Read full bio opens a modal
  const tms = [...document.querySelectorAll('.tm')], bm = document.getElementById('bio-modal'), bmPhoto = document.getElementById('bm-photo'), bmBody = document.getElementById('bm-body');
  const hoverable = matchMedia('(hover:hover)').matches;
  const openBio = t => {
    bmBody.innerHTML = document.getElementById('bio-' + t.dataset.p).innerHTML;
    const img = t.querySelector('.tm-photo img'); bmPhoto.innerHTML = img ? `<img src="${img.src}" alt="">` : '';
    bm.showModal(); document.documentElement.classList.add('bm-lock'); bmBody.scrollTop = 0;
  };
  tms.forEach(t => {
    t.addEventListener('click', e => {
      if (e.target.closest('.tb-more')) { openBio(t); return; }
      if (!hoverable) { const on = !t.classList.contains('flip'); tms.forEach(x => x.classList.remove('flip')); t.classList.toggle('flip', on); }
      else openBio(t);
    });
    t.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openBio(t); } });
  });
  bm.addEventListener('close', () => { document.documentElement.classList.remove('bm-lock'); tms.forEach(x => x.classList.remove('flip')); if (document.activeElement && document.activeElement.closest('.tm')) document.activeElement.blur(); });
  document.getElementById('bm-x').addEventListener('click', () => bm.close());
  bm.addEventListener('click', e => { if (e.target === bm) bm.close(); });

  // parallax on photos
  const para = [...document.querySelectorAll('[data-parallax]')];
  let ticking = false;
  const onScroll = () => { ticking = false; if (reduce) return; const vh = innerHeight; para.forEach(img => { const b = img.parentElement.getBoundingClientRect(); if (b.bottom < 0 || b.top > vh) return; img.style.transform = `translateY(${((b.top + b.height / 2 - vh / 2) / vh) * -6}%)`; }); };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
})();
}
