// The page's own behaviour, ported as-is from the static site. Runs once in the browser.
export default function run() {
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* hero headline: slide up the masked words SplitHeading rendered on the server */
  requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('loaded')));
  setTimeout(() => document.documentElement.classList.add('settled'), 2200);

  /* reveal on scroll */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.rv').forEach(el => io.observe(el));

  /* live e-invoicing feed */
  const rowsEl = document.getElementById('live-rows');
  const firms = ['Adeyemi Foods Ltd', 'Kano Steel Works', 'Lekki Logistics', 'Ibadan Agro Mills', 'Delta Marine Services', 'Abuja Health Partners', 'Enugu Textiles', 'Port Harcourt Energy'];
  const LABEL = { review: 'needs review', validated: 'validated', submitting: 'submitting', submitted: 'submitted' };
  const FLOW = ['review', 'validated', 'submitting', 'submitted'];
  const set = (em, k) => { em.className = 'st-' + k; em.textContent = LABEL[k]; };
  let n = 4182, fi = 0;
  const naira = () => '₦' + (Math.round(Math.random() * 9e6 + 4e5)).toLocaleString('en-NG');
  // four rows, each looping through the flow on its own offset, so every state is on screen at once; each always lands on submitted
  const STEP = 1300, HOLD = 2600, CYCLE = STEP * 3 + HOLD;
  rowsEl.innerHTML = '';
  for (let i = 0; i < 4; i++) {
    const r = document.createElement('div'); r.className = 'live-row';
    r.innerHTML = `<b></b><small></small><span class="amt"></span><em></em>`;
    rowsEl.appendChild(r);
    const fill = () => { r.querySelector('b').textContent = 'INV-2026-' + n++; r.querySelector('small').textContent = firms[fi++ % firms.length]; r.querySelector('.amt').textContent = naira(); };
    const em = r.querySelector('em');
    fill();
    if (reduce) { set(em, FLOW[3 - i]); continue; }
    const run = () => {
      r.classList.remove('swap'); void r.offsetWidth; r.classList.add('swap'); fill();
      FLOW.forEach((k, j) => setTimeout(() => set(em, k), j * STEP));
    };
    // start each row at a different point in the flow, then let it carry on to submitted
    const k0 = 3 - i;
    set(em, FLOW[k0]);
    for (let j = k0 + 1; j < 4; j++) setTimeout(() => set(em, FLOW[j]), (j - k0) * STEP);
    setTimeout(() => { run(); setInterval(run, CYCLE); }, (3 - k0) * STEP + HOLD);
  }

  /* hero fan cards: real-looking QR + count-ups */
  (() => {
    const q = document.getElementById('qr-big'), N = 21;
    const finder = (r, c) => { for (const [R, C] of [[0, 0], [0, 14], [14, 0]]) { const y = r - R, x = c - C; if (y >= 0 && y < 7 && x >= 0 && x < 7) return (y === 0 || y === 6 || x === 0 || x === 6 || (y >= 2 && y <= 4 && x >= 2 && x <= 4)) ? 1 : 0; if (y >= -1 && y <= 7 && x >= -1 && x <= 7) return 0; } return -1; };
    let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    q.innerHTML = Array.from({ length: N * N }, (_, i) => { const r = Math.floor(i / N), c = i % N; const f = finder(r, c); const on = f === -1 ? ((r === 6 || c === 6) ? (r + c) % 2 === 0 : rnd() > .5) : f === 1; return `<span${on ? '' : ' class="o"'}></span>`; }).join('');
    const vat = document.getElementById('vat-v'), sub = document.getElementById('sub-v');
    if (reduce) { vat.textContent = '₦12.4M'; sub.textContent = '1,284'; return; }
    const t0 = performance.now() + 1000, ease = k => 1 - Math.pow(1 - k, 3);
    const tick = now => { const k = Math.min(1, Math.max(0, (now - t0) / 1800)), e = ease(k); vat.textContent = '₦' + (12.4 * e).toFixed(1) + 'M'; sub.textContent = Math.round(1284 * e).toLocaleString('en-NG'); if (k < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  })();

  /* hero: soft spotlight follows the cursor */
  const heroEl = document.getElementById('hero'), spot = document.getElementById('hero-spot');
  if (!reduce) heroEl.addEventListener('pointermove', e => { const r = heroEl.getBoundingClientRect(); spot.style.transform = `translate(${e.clientX - r.left}px,${e.clientY - r.top}px)`; });

  /* closing card spotlight */
  const cc = document.getElementById('close-card'), cs = document.getElementById('cspot');
  if (!reduce) cc.addEventListener('pointermove', e => { const r = cc.getBoundingClientRect(); cs.style.transform = `translate(${e.clientX - r.left}px,${e.clientY - r.top}px)`; });

  /* marquee: duplicate logos for a seamless loop */
  const track = document.getElementById('track');
  track.innerHTML += track.innerHTML.replace(/alt="[^"]*"/g, 'alt="" aria-hidden="true"');

  /* section 1: words light up as you scroll */
  const h2w = document.querySelector('[data-words]');
  h2w.innerHTML = h2w.textContent.trim().split(/\s+/).map(w => `<span class="hw">${w}</span>`).join(' ');
  const words = [...h2w.querySelectorAll('.hw')];
  const whySec = document.getElementById('why');

  /* technical partner: blocks assembling */
  const blocks = document.getElementById('blocks');
  blocks.innerHTML = '<i></i>'.repeat(32);
  const cells = [...blocks.children];
  const shape = [9,10,11,12,13,14,17,22,25,30,18,19,20,21,26,27,28,29];
  let bi = 0;
  // start assembling when the card comes into view, like capacity building, rather than mid-cycle
  if (!reduce) { const bo = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; bo.disconnect(); setInterval(() => {
    if (bi < shape.length) { const c = cells[shape[bi]]; c.classList.add('on'); if (bi % 5 === 3) c.classList.add('alt'); bi++; }
    else if (bi < shape.length + 6) bi++;
    else { cells.forEach(c => c.className = ''); bi = 0; }
  }, 160); }, { threshold: .4 }); bo.observe(blocks); }
  else shape.forEach(i => cells[i].classList.add('on'));

  /* capacity building: modules complete one by one, then the certificate lights up */
  (() => {
    const ui = document.getElementById('cb-ui'), items = [...ui.querySelectorAll('li')];
    const setP = (li, v) => { li.querySelector('i').style.width = v + '%'; li.querySelector('b').textContent = v + '%'; };
    if (reduce) { items.forEach(li => { li.classList.add('done'); setP(li, 100); }); return; }
    let timers = [];
    function play(){
      timers.forEach(clearTimeout); timers = [];
      items.forEach(li => { li.className = ''; setP(li, 0); });
      items.forEach((li, k) => {
        const t = 400 + k * 1100;
        timers.push(setTimeout(() => { li.classList.add('act'); setP(li, 64); }, t));
        timers.push(setTimeout(() => { setP(li, 100); li.classList.remove('act'); li.classList.add('done'); }, t + 700));
      });
            timers.push(setTimeout(play, 400 + items.length * 1100 + 3200));
    }
    let started = false;
    new IntersectionObserver(([e]) => { if (e.isIntersecting && !started) { started = true; play(); } }, { threshold: .4 }).observe(ui);
  })();

  /* sectors: expand on hover / focus / tap */
  const secs = [...document.querySelectorAll('.sector')];
  const openSec = s => secs.forEach(x => x.classList.toggle('is-open', x === s));
  secs.forEach(s => { s.addEventListener('mouseenter', () => openSec(s)); s.addEventListener('focus', () => openSec(s)); s.addEventListener('click', () => openSec(s)); });

  /* section 5: stepper auto-advances, click to jump, pauses on hover */
  const tabsEl = document.getElementById('tabs'), tabs = [...tabsEl.querySelectorAll('.tab')];
  const hpSwap = document.getElementById('hp-swap'), hpN = document.getElementById('hp-n'), hpT = document.getElementById('hp-t'), hpP = document.getElementById('hp-p'), hpIc = document.getElementById('hp-ic'), hpRing = document.getElementById('hp-ring');
  const seg = document.getElementById('hp-seg');
  seg.innerHTML = tabs.map((_, k) => { const a = (k / tabs.length) * Math.PI * 2 - Math.PI / 2; return `<i style="transform:translate(${Math.cos(a) * 50}cqw,0)"></i>`; }).join('');
  const segDots = [...seg.children];
  const placeDots = () => { const r = seg.clientHeight / 2 * .92; segDots.forEach((d, k) => { const a = (k / tabs.length) * Math.PI * 2 - Math.PI / 2; d.style.transform = `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px)`; }); };
  placeDots(); addEventListener('resize', placeDots);
  let curStep = -1;
  function showStep(i){
    if (i === curStep) return; curStep = i;
    tabs.forEach((t, k) => { t.classList.toggle('done', k < i); t.classList.toggle('on', k === i); t.setAttribute('aria-selected', String(k === i)); });
    segDots.forEach((d, k) => { d.classList.toggle('on', k < i); d.classList.toggle('cur', k === i); });
    hpRing.style.strokeDashoffset = 289 - 289 * (i + 1) / tabs.length;
    if (tabsEl.scrollWidth > tabsEl.clientWidth) { const li = tabs[i].parentElement; tabsEl.scrollTo({ left: li.offsetLeft - (tabsEl.clientWidth - li.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' }); }
    hpSwap.classList.add('out');
    setTimeout(() => { const t = tabs[curStep]; hpN.innerHTML = String(curStep + 1).padStart(2, '0') + '<small> / 07</small>'; hpT.textContent = t.dataset.t; hpP.textContent = t.dataset.p; hpIc.setAttribute('d', t.dataset.ic); hpSwap.classList.remove('out'); }, 200);
  }
  // scroll drives the steps while the section is pinned (desktop); tabs still clickable
  const howTrack = document.getElementById('how-track');
  const pinned = () => matchMedia('(min-height:640px)').matches;
  function howScroll(){
    if (!pinned()) { if (curStep < 0) showStep(0); tabs[curStep].style.setProperty('--f', '100%'); return; }
    const r = howTrack.getBoundingClientRect(), span = r.height - innerHeight;
    const pr = Math.min(.9999, Math.max(0, -r.top / span)) * tabs.length;
    const i = Math.floor(pr);
    showStep(i);
    tabs[i].style.setProperty('--f', ((pr - i) * 100).toFixed(1) + '%');
  }
  tabs.forEach((t, k) => t.addEventListener('click', () => {
    if (!pinned()) { showStep(k); tabs[k].style.setProperty('--f', '100%'); t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest', inline: 'center' }); return; }
    const top = howTrack.getBoundingClientRect().top + scrollY, span = howTrack.offsetHeight - innerHeight;
    scrollTo({ top: top + span * (k + .02) / tabs.length, behavior: reduce ? 'auto' : 'smooth' });
  }));
  addEventListener('scroll', howScroll, { passive: true }); addEventListener('resize', howScroll);
  howScroll();

  /* scroll-driven bits */
  const stageH = document.getElementById('stage-h');
  const para = [...document.querySelectorAll('[data-parallax]')];
  let ticking = false;
  function onScroll(){
    ticking = false;
    const vh = innerHeight;
    if (!reduce) { const sr = stageH.getBoundingClientRect(); stageH.style.setProperty('--s', Math.min(1, Math.max(0, (vh - sr.top) / (vh * .9) - .25)).toFixed(3)); }
    // words
    const r = whySec.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (vh * .85 - r.top) / (r.height * .7)));
    const lit = Math.round(p * words.length);
    words.forEach((w, k) => w.classList.toggle('on', k < lit));
    // parallax
    if (!reduce) para.forEach(img => { const b = img.parentElement.getBoundingClientRect(); const c = (b.top + b.height / 2 - vh / 2) / vh; img.style.transform = `translateY(${c * -6}%)`; });
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();
})();
}
