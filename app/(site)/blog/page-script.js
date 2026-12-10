// The page's own behaviour, ported as-is from the static site. Runs once in the browser.
import { postForm } from '@/components/forms/post-form';
export default function run() {
(() => {
  document.documentElement.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;


  const q = document.getElementById('q');

  q.addEventListener('keydown', e => { if (e.key === 'Enter') document.getElementById('articles').scrollIntoView(); });
  document.addEventListener('keydown', e => { if (e.key === '/' && document.activeElement !== q && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); q.focus(); } });
  /* delegated: the no-match block is added by the server after a search, with no reload */
  document.addEventListener('click', e => { if (e.target.closest('#focus-search')) { q.focus(); window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); } });

  /* newsletter */
  const nf = document.getElementById('nl-form'), ne = document.getElementById('nl-email'), nn = document.getElementById('nl-note');
  nf.addEventListener('submit', async e => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(ne.value)) { nn.textContent = 'Please enter a valid work email.'; nn.className = 'err'; ne.focus(); return; }
    const btn = nf.querySelector('button[type=submit]');
    btn.disabled = true;
    const res = await postForm(nf, '/forms/newsletter');
    if (res.ok) { nf.hidden = true; document.getElementById('nl-done').hidden = false; return; }
    nn.textContent = 'Something went wrong. Please try again.'; nn.className = 'err'; btn.disabled = false;
  });

  /* scroll reveal (the search swaps the page body without a reload, so watch for new blocks too) */
  const reveal = el => el.classList.add('in');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px' });
    const watch = root => root.querySelectorAll('.rv:not(.in)').forEach(el => io.observe(el));
    watch(document);
    new MutationObserver(() => watch(document)).observe(document.querySelector('main'), { childList: true, subtree: true });
  } else {
    document.querySelectorAll('.rv').forEach(reveal);
    new MutationObserver(() => document.querySelectorAll('.rv').forEach(reveal)).observe(document.querySelector('main'), { childList: true, subtree: true });
  }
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
}
