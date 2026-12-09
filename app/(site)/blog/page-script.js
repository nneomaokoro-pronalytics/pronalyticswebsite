// The page's own behaviour, ported as-is from the static site. Runs once in the browser.
export default function run() {
(() => {
  document.documentElement.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;


  /* categories (from the brief) */
  const CATS = [
    ['All','Everything, newest first'],
    ['E-Invoicing','Mandates, deadlines, platform changes and what compliance requires'],
    ['VAT & Tax','VAT, withholding tax, corporate income tax and filing obligations'],
    ['AML & KYC','Financial crime compliance, customer due diligence and supervisory expectations', true],
    ['Payroll & HR','Payroll tax, PAYE and employer obligations'],
    ['Audit & Compliance','Preparing for examinations, responding to them, and the evidence that holds up'],
    ['ERP & Integration','Connecting finance systems to regulator platforms'],
    ['African Markets','How compliance works across African jurisdictions, and what changes at a border', true],
    ['Industry News','What is happening across the sectors we serve'],
    ['NRS Updates','Announcements, circulars and changes from the Nigeria Revenue Service'],
    ['Editorial','Our own view on where compliance is going'],
  ];

  /* cover art per category: theme + line icon */
  const ART = {
    'E-Invoicing':       ['c-navy', 'M7 2.5h7l5 5v14H7z M14 2.5v5h5 M10 12h6 M10 15.5h6 M10 19h3'],
    'VAT & Tax':         ['c-sky',  'M19 5 5 19 M7.5 9.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4z M16.5 18.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4z'],
    'AML & KYC':         ['c-navy', 'M12 2.5 4.5 5.5v6c0 4.6 3.2 8.6 7.5 10 4.3-1.4 7.5-5.4 7.5-10v-6z M8.5 12l2.5 2.5 4.5-4.5'],
    'Payroll & HR':      ['c-gold', 'M3 6.5h18v12H3z M3 10.5h18 M7 14.5h4 M15 14.5h2'],
    'Audit & Compliance':['c-sky',  'M10.5 17.5a7 7 0 1 0 0-14 7 7 0 0 0 0 14z M21 21l-5.5-5.5 M7.5 10.5l2 2 4-4'],
    'ERP & Integration': ['c-navy', 'M4 4h5v5H4z M15 4h5v5h-5z M15 15h5v5h-5z M9 6.5h6 M17.5 9v6 M6.5 9v8.5h8.5'],
    'African Markets':   ['c-gold', 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M3 12h18 M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9 M12 3c-2.5 2.6-3.8 5.6-3.8 9s1.3 6.4 3.8 9'],
    'Industry News':     ['c-stone','M3 21V9l6-4v16 M9 21V11l12 4v6 M1.5 21h21 M13 17h1 M17 17h1'],
    'NRS Updates':       ['c-navy', 'M3 10v4l12 5V5z M15 8.5a3.5 3.5 0 0 1 0 7 M6 15l1.2 5h3l-1-4.2'],
    'Editorial':         ['c-gold', 'M4 20h4L19.5 8.5l-4-4L4 16z M13.5 6.5l4 4'],
  };

  /* sample articles (illustrative, replace with CMS data) */
  const PHOTOS = ['hero-desk.jpg','hero-professional.jpg','team-lagos.jpg','hero-laptop.jpg','hero-support.jpg','hero-blazer.jpg','hero-man-desk.jpg'];
  const POSTS = [
    ['NRS Updates','Reading an NRS circular: what to act on now and what to file away','Circulars mix binding changes with guidance and reminders. A quick way to sort them, and who in your team should own each kind.','25 Nov 2026',5],
    ['VAT & Tax','Input VAT you are probably not claiming, and how to evidence it','Most finance teams leave recoverable VAT on the table because the supporting documents do not survive review. Here is what does.','21 Nov 2026',7],
    ['Audit & Compliance','When the examiners arrive: the records that actually hold up','What reviewers ask for first, how to assemble an evidence pack in days rather than weeks, and the gaps that turn a review into an assessment.','18 Nov 2026',9],
    ['ERP & Integration','Connecting SAP, Oracle and Sage to the NRS platform without rebuilding your ledger','A practical look at integration patterns, where tax code mapping goes wrong, and how to test before you transmit live invoices.','14 Nov 2026',10],
    ['Payroll & HR','PAYE reconciliations: a year-end checklist for HR and finance','The mismatches that show up between payroll, remittance and annual returns, and the order to fix them in before filing season.','11 Nov 2026',6],
    ['E-Invoicing','IRNs, QR codes and cryptographic stamps, explained without the jargon','What each element of a validated e-invoice does, why buyers will start checking them, and what happens when one fails.','7 Nov 2026',6],
    ['Industry News','How banks, telcos and FMCG companies are approaching real-time invoicing','Volume, buyer mix and legacy systems shape very different rollout plans. What we are seeing across the sectors we serve.','4 Nov 2026',5],
    ['Editorial','Compliance is becoming an engineering problem. Finance teams should plan for it.','Real-time reporting moves tax from a periodic filing exercise into live systems. That changes who owns it and how it is resourced.','31 Oct 2026',4],
    ['VAT & Tax','Withholding tax on services: the classification errors that trigger assessments','Getting the transaction type wrong is the most common reason for WHT exposure. How to classify consistently and document your reasoning.','28 Oct 2026',7],
  ];

  const grid = document.getElementById('grid'), empty = document.getElementById('empty'), emptyText = document.getElementById('empty-text');
  const chipsEl = document.getElementById('chips'), pager = document.getElementById('pager');
  const q = document.getElementById('q');
  let active = 'All';

  const esc = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
  const count = c => c === 'All' ? POSTS.length : POSTS.filter(p => p[0] === c).length;



  CATS.forEach(([name]) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'chip'; b.dataset.cat = name; b.textContent = name;
    b.setAttribute('aria-pressed', String(name === active));
    b.addEventListener('click', () => { active = name; render(); });
    chipsEl.appendChild(b);
  });

  function card(p, i){
    const [cat, title, ex, date, mins] = p; const img = PHOTOS[POSTS.indexOf(p) % PHOTOS.length];
    return `<a class="card${reduce ? '' : ' enter'}" href="#" style="animation-delay:${i*45}ms">
      <div class="cover photo"><img src="/assets/${img}" alt="" loading="lazy"><span class="tag">${esc(cat)}</span><span class="go" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M9 7h8v8"/></svg></span></div>
      <h3><span>${esc(title)}</span></h3>
      <p class="ex">${esc(ex)}</p>
      <div class="meta"><span>${date}</span><i></i><span>${mins} min read</span></div>
    </a>`;
  }

  function render(animate){
    chipsEl.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', String(c.dataset.cat === active)));
    const term = q.value.trim().toLowerCase();
    const list = POSTS.filter(p => (active === 'All' || p[0] === active) && (!term || (p[0]+' '+p[1]+' '+p[2]).toLowerCase().includes(term)));
    grid.innerHTML = list.map(card).join('');
    const none = list.length === 0;
    empty.hidden = !none;
    emptyText.textContent = 'Nothing published in this category yet. Browse the latest across all topics, or search for what you need.';
    pager.hidden = none || active !== 'All' || !!term;
    document.getElementById('featured-sec').hidden = active !== 'All' || !!term;
  }
  render();

  q.addEventListener('input', () => { render(); });
  q.addEventListener('keydown', e => { if (e.key === 'Enter') document.getElementById('articles').scrollIntoView(); });
  document.addEventListener('keydown', e => { if (e.key === '/' && document.activeElement !== q && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); q.focus(); } });
  document.getElementById('show-all').addEventListener('click', () => { active = 'All'; q.value = ''; render(); });
  document.getElementById('focus-search').addEventListener('click', () => { q.focus(); window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });

  /* newsletter (TODO: connect to the email provider) */
  const nf = document.getElementById('nl-form'), ne = document.getElementById('nl-email'), nn = document.getElementById('nl-note');
  nf.addEventListener('submit', e => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(ne.value)) { nn.textContent = 'Please enter a valid work email.'; nn.className = 'err'; ne.focus(); return; }
    nf.hidden = true; document.getElementById('nl-done').hidden = false;
  });

  /* scroll reveal */
  const els = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px' });
    els.forEach(el => io.observe(el));
  } else els.forEach(el => el.classList.add('in'));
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
