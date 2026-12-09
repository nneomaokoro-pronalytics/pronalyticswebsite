// Shared header (morphing mega menu, scroll pill, mobile overlay), footer year and hero gold phrases.
// Ported as-is from the static site; runs once per page load.
export default function runSite() {
// Pronalytics shared header (morphing mega menu, scroll pill, mobile overlay) + footer year
(() => {
  const header = document.querySelector('.px-header');
  if (!header) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* footer year */
  const y = document.getElementById('px-year');
  if (y) y.textContent = new Date().getFullYear();

  /* scroll: collapse into floating pill */
  const onScroll = () => header.classList.toggle('is-scrolled', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* hover highlight that glides between items */
  const list = header.querySelector('.px-nav > ul');
  const hl = header.querySelector('.px-hl');
  const items = [...list.querySelectorAll('.px-trigger, .px-link')];
  const moveHl = el => {
    if (!el) { hl.style.opacity = 0; return; }
    hl.style.width = el.offsetWidth + 'px';
    hl.style.transform = `translate(${el.offsetLeft}px,-50%)`;
    hl.style.opacity = 1;
  };
  items.forEach(el => { el.addEventListener('mouseenter', () => moveHl(el)); el.addEventListener('focus', () => moveHl(el)); });

  /* morphing popover */
  const nav = header.querySelector('.px-nav');
  const pop = header.querySelector('.px-pop');
  const bg = pop.querySelector('.px-pop-bg');
  const panelsWrap = pop.querySelector('.px-panels');
  const caret = pop.querySelector('.px-caret');
  const triggers = [...header.querySelectorAll('.px-trigger')];
  const panels = Object.fromEntries([...pop.querySelectorAll('.px-panel')].map(p => [p.dataset.panel, p]));
  let current = null, closeT;

  function open(trigger){
    clearTimeout(closeT);
    const name = trigger.dataset.menu, panel = panels[name];
    const prevIdx = current ? triggers.indexOf(current) : -1, idx = triggers.indexOf(trigger);
    triggers.forEach(t => t.setAttribute('aria-expanded', String(t === trigger)));
    Object.values(panels).forEach(p => {
      if (p === panel) { p.style.setProperty('--from', prevIdx < 0 ? '0px' : (idx > prevIdx ? '60px' : '-60px')); }
      else if (p.classList.contains('is-active')) { p.style.setProperty('--from', idx > prevIdx ? '-60px' : '60px'); }
    });
    // force from-position before activating
    panel.classList.remove('is-active'); void panel.offsetWidth;
    Object.values(panels).forEach(p => p.classList.toggle('is-active', p === panel));

    const w = panel.offsetWidth, h = panel.offsetHeight;
    const navBox = nav.getBoundingClientRect(), tBox = trigger.getBoundingClientRect();
    let x = (tBox.left + tBox.width / 2) - navBox.left - w / 2;
    const minX = 16 - navBox.left, maxX = innerWidth - 16 - navBox.left - w;
    x = Math.max(minX, Math.min(maxX, x));
    const cx = (tBox.left + tBox.width / 2) - navBox.left - 6;
    pop.style.setProperty('--x', x + 'px');
    bg.style.setProperty('--w', w + 'px'); bg.style.setProperty('--h', h + 'px');
    caret.style.setProperty('--cx', cx + 'px');
    if (!current) { // first open: no slide of the bg position
      bg.style.transition = 'none'; panelsWrap.style.transition = 'none';
      void bg.offsetWidth; bg.style.transition = ''; panelsWrap.style.transition = '';
    }
    pop.classList.add('is-open');
    current = trigger;
  }
  function close(){
    pop.classList.remove('is-open');
    triggers.forEach(t => t.setAttribute('aria-expanded', 'false'));
    Object.values(panels).forEach(p => p.classList.remove('is-active'));
    current = null; moveHl(null);
  }
  const schedule = () => { clearTimeout(closeT); closeT = setTimeout(close, 160); };

  triggers.forEach(t => {
    t.addEventListener('mouseenter', () => open(t));
    t.addEventListener('click', e => { e.preventDefault(); current === t && pop.classList.contains('is-open') ? close() : open(t); });
    t.addEventListener('keydown', e => { if (e.key === 'ArrowDown') { e.preventDefault(); open(t); panels[t.dataset.menu].querySelector('a')?.focus(); } });
  });
  header.querySelectorAll('.px-link').forEach(l => l.addEventListener('mouseenter', () => { if (current) close(); moveHl(l); }));
  nav.addEventListener('mouseleave', schedule);
  pop.addEventListener('mouseenter', () => clearTimeout(closeT));
  nav.addEventListener('focusout', e => { if (!nav.contains(e.relatedTarget)) close(); });
  list.addEventListener('mouseleave', () => { if (!current) moveHl(null); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && current) { const t = current; close(); t.focus(); } });
  document.addEventListener('click', e => { if (!nav.contains(e.target)) close(); });
  addEventListener('resize', () => { if (current) open(current); });

  /* mobile full-screen menu */
  const burger = header.querySelector('.px-burger');
  const mob = document.getElementById('px-mobile');
  const scrim = document.createElement('div'); scrim.className = 'px-scrim'; document.body.appendChild(scrim);
  const place = () => { const b = header.querySelector('.px-bar').getBoundingClientRect(); document.documentElement.style.setProperty('--px-mt', (b.bottom + 8) + 'px'); };
  const setMob = o => {
    if (o) place();
    burger.setAttribute('aria-expanded', String(o));
    mob.classList.toggle('is-open', o);
    mob.setAttribute('aria-hidden', String(!o));
    document.documentElement.classList.toggle('px-lock', o);
    header.classList.toggle('is-menu', o);
  };
  burger.addEventListener('click', () => setMob(burger.getAttribute('aria-expanded') !== 'true'));
  mob.addEventListener('click', e => { if (e.target.closest('a')) setMob(false); });
  scrim.addEventListener('click', () => setMob(false));
  addEventListener('resize', () => { if (mob.classList.contains('is-open')) place(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && mob.classList.contains('is-open')) setMob(false); });
})();

/* gold phrase in hero headlines: <h1 data-gold="phrase" data-break="word">
   The gold phrase never splits across lines; data-break forces a line break after that word (wide screens only). */
(() => {
  document.querySelectorAll('h1[data-gold],h1[data-break]').forEach(h => {
    const ws = [...h.querySelectorAll(':scope > .w')];
    if (!ws.length) { if (h.dataset.gold) h.innerHTML = h.innerHTML.replace(h.dataset.gold, `<span class="gold-t gold-run">${h.dataset.gold}</span>`); return; }
    const txt = w => w.textContent.trim();
    if (h.dataset.gold) {
      const want = h.dataset.gold.trim().split(/\s+/);
      for (let i = 0; i + want.length <= ws.length; i++) {
        if (want.every((w, k) => txt(ws[i + k]) === w)) {
          const run = document.createElement('span'); run.className = 'gold-run';
          ws[i].before(run);
          for (let k = 0; k < want.length; k++) { ws[i + k].firstElementChild.classList.add('gold-t'); if (k) run.append(' '); run.append(ws[i + k]); }
          // drop the stray space text node left behind between moved words
          break;
        }
      }
    }
    if (h.dataset.break) { const w = [...h.querySelectorAll('.w')].find(x => txt(x) === h.dataset.break); if (w) w.closest('.gold-run, h1 > .w').after(Object.assign(document.createElement('br'), { className: 'hbr' })); }
    h.normalize();
  });
})();
}
