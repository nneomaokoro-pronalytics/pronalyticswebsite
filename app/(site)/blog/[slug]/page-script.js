// The article's behaviour, in the blog page's ported style. Runs once in the browser.
export default function run() {
(() => {
  document.documentElement.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* newsletter (TODO: connect to the email provider) */
  const nf = document.getElementById('nl-form'), ne = document.getElementById('nl-email'), nn = document.getElementById('nl-note');
  nf.addEventListener('submit', e => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(ne.value)) { nn.textContent = 'Please enter a valid work email.'; nn.className = 'err'; ne.focus(); return; }
    nf.hidden = true; document.getElementById('nl-done').hidden = false;
  });

  /* scroll reveal */
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.rv').forEach(el => io.observe(el));
  } else {
    document.querySelectorAll('.rv').forEach(el => el.classList.add('in'));
  }
})();
}
