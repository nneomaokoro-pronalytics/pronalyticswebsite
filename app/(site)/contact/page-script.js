// The page's own behaviour, ported as-is from the static site. Runs once in the browser.
import { postForm } from '@/components/forms/post-form';

export default function run() {
// Shared behaviour for contact page variants: mobile menu + form handling.
(() => {
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  const menuBtn = document.querySelector('.menu-btn');
  const mobileNav = document.getElementById('mobile-nav');
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener('click', () => {
      const open = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', String(!open));
      mobileNav.hidden = open;
    });
    mobileNav.addEventListener('click', e => {
      if (e.target.closest('a')) { mobileNav.hidden = true; menuBtn.setAttribute('aria-expanded', 'false'); }
    });
  }

  const form = document.getElementById('contact-form');
  if (!form) return;
  const err = form.querySelector('.form-error');
  const errText = err.textContent;
  const done = document.querySelector('.form-done');

  form.addEventListener('submit', async e => {
    e.preventDefault();
    let ok = true;
    form.querySelectorAll('[required]').forEach(el => {
      const bad = !el.value.trim() || (el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value));
      el.closest('.field').classList.toggle('invalid', bad);
      if (bad) ok = false;
    });
    err.textContent = errText;
    err.hidden = ok;
    if (!ok) { form.querySelector('.invalid input, .invalid select').focus(); return; }

    const btn = form.querySelector('button[type=submit]');
    const label = btn.textContent;
    btn.disabled = true; btn.textContent = 'Sending...';
    const res = await postForm(form, '/forms/contact');
    if (res.ok) {
      form.hidden = true;
      done.hidden = false;
      return;
    }
    btn.disabled = false; btn.textContent = label;
    if (res.errors) {
      // An error key may have no input of its own (the joined name comes back as `name`): the message still shows.
      const fields = Object.keys(res.errors).map(k => form.querySelector(`[name="${CSS.escape(k)}"]`)?.closest('.field')).filter(Boolean);
      fields.forEach(f => f.classList.add('invalid'));
      form.querySelector('.invalid input, .invalid select, .invalid textarea')?.focus();
    } else {
      err.textContent = 'Something went wrong. Please try again or email info@pronalytics.ng.';
    }
    err.hidden = false;
  });
  form.addEventListener('input', e => e.target.closest('.field')?.classList.remove('invalid'));
})();


(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');

  /* hero entrance: split h1 into lines */
  const hero = document.querySelector('.hero');
  const h1 = hero.querySelector('h1');
  const parts = h1.innerHTML.split(/<em>|<\/em>/);
  // "Book a compliance " + "strategy session"
  const words = parts[0].trim().split(/\s+/);
  h1.innerHTML = `<span class="ln"><span>${words.slice(0,2).join(' ')}</span></span><span class="ln"><span>${words.slice(2).join(' ')}</span></span><span class="ln"><span><em>${parts[1]||''}</em></span></span>`;
  h1.querySelectorAll('.ln>span').forEach((el,i)=>el.style.transitionDelay=(i*0.12)+'s');
  requestAnimationFrame(()=>requestAnimationFrame(()=>hero.classList.add('go')));

  /* scroll reveal */
  const targets = ['.covers-wrap','.get','.msg','.wa','.hours','.emergency-grid>div','.hotline','.offices-sec .head','.office','.partner'];
  const els = document.querySelectorAll(targets.join(','));
  els.forEach(el => el.classList.add('rv'));
  document.querySelectorAll('.office').forEach((el,i)=>el.style.transitionDelay=(i*0.12)+'s');
  document.querySelector('.hours') && (document.querySelector('.hours').style.transitionDelay='.12s');
  document.querySelector('.hotline') && (document.querySelector('.hotline').style.transitionDelay='.15s');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
    els.forEach(el => io.observe(el));
  } else els.forEach(el => el.classList.add('in'));

  /* live office status, WhatsApp status, local clocks */
  function lagosNow(){
    const parts = new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Lagos',weekday:'short',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date());
    const g = t => parts.find(p=>p.type===t).value;
    return { day: g('weekday'), mins: (+g('hour'))*60 + (+g('minute')) };
  }
  const fmt = m => { const h=Math.floor(m/60), am=h<12; return ((h%12)||12)+':'+String(m%60).padStart(2,'0')+(am?' AM':' PM'); };
  function status(el, sched, openLabel){
    if (!el) return;
    const {day, mins} = lagosNow(); const today = sched[day];
    if (today && mins >= today[0] && mins < today[1]) { el.className='status open'; el.textContent = `${openLabel}, until ${fmt(today[1])} WAT`; return; }
    const order=['Mon','Tue','Wed','Thu','Fri','Sat','Sun']; let i=order.indexOf(day);
    if (today && mins < today[0]) { el.className='status closed'; el.textContent=`Opens at ${fmt(today[0])} WAT`; return; }
    for (let k=1;k<=7;k++){ const d=order[(i+k)%7]; if (sched[d]) { el.className='status closed'; el.textContent=`Opens ${k===1?'tomorrow':d} at ${fmt(sched[d][0])} WAT`; return; } }
  }
  const office = {Mon:[480,1080],Tue:[480,1080],Wed:[480,1080],Thu:[480,1080],Fri:[480,1080],Sat:[540,840]};
  const wa = {Mon:[480,1260],Tue:[480,1260],Wed:[480,1260],Thu:[480,1260],Fri:[480,1260],Sat:[480,1260]};
  function tick(){
    status(document.getElementById('office-status'), office, 'Open now');
    status(document.getElementById('wa-status'), wa, 'Online now');
    document.querySelectorAll('.clock').forEach(c => {
      c.textContent = new Intl.DateTimeFormat('en-GB',{timeZone:c.dataset.tz,hour:'numeric',minute:'2-digit',hour12:true}).format(new Date()).toUpperCase() + ' local';
    });
  }
  tick(); setInterval(tick, 30000);
})();

(() => {
  document.querySelectorAll('.dd').forEach(dd => {
    const btn = dd.querySelector('.dd-btn'); let t;
    const set = o => btn.setAttribute('aria-expanded', String(o));
    btn.addEventListener('click', e => { e.stopPropagation(); set(btn.getAttribute('aria-expanded') !== 'true'); });
    dd.addEventListener('mouseenter', () => { clearTimeout(t); set(true); });
    dd.addEventListener('mouseleave', () => { t = setTimeout(() => set(false), 120); });
    dd.addEventListener('focusout', e => { if (!dd.contains(e.relatedTarget)) set(false); });
    document.addEventListener('click', e => { if (!dd.contains(e.target)) set(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { set(false); btn.focus(); } });
  });
})();

(()=>{const m=matchMedia('(max-width:680px)');const offs=[...document.querySelectorAll('.office')];
offs.forEach((o,i)=>{if(i===0)o.classList.add('open');o.addEventListener('click',e=>{if(!m.matches||e.target.closest('a'))return;o.classList.toggle('open');});});})();
}
