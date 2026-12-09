/* Pronalytics planet horizon hero: dotted Africa, gold Nigeria, arcs to London and Dublin. Needs topojson-client + countries-110m. */
  // hero: glowing planet horizon. Africa in dots, Nigeria in gold, arcs to London and Dublin
window.pxPlanet = function (cv, hero) {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = cv.getContext('2d');
    let W, H, dpr, R, cx, cy, t0 = performance.now(), mx = 0, tmx = 0, sp = 0, run = true;
    const RAD = Math.PI / 180;
    const AFRICA = new Set('012 024 072 108 120 132 140 148 174 178 180 204 226 231 232 262 266 270 288 324 384 404 426 430 434 450 454 466 478 480 504 508 516 562 566 624 646 678 686 690 694 706 710 716 728 729 732 748 768 788 800 818 834 854 894'.split(' '));
    let land = [], stars = [], SEA = [];
    for (let la = -80; la <= 80; la += 2.2) for (let lo = -180; lo < 180; lo += 2.2 / Math.max(.2, Math.cos(la * Math.PI / 180))) SEA.push([la, lo]);
    try {
      const geo = topojson.feature(window.PX_WORLD, window.PX_WORLD.objects.countries);
      const MW = 1080, MH = 540, k = MW / 360, m = document.createElement('canvas'); m.width = MW; m.height = MH;
      const g = m.getContext('2d', { willReadFrequently: true });
      geo.features.forEach(f => {
        const id = String(f.id).padStart(3, '0');
        g.fillStyle = id === '566' ? 'rgb(250,0,0)' : AFRICA.has(id) ? 'rgb(150,0,0)' : 'rgb(60,0,0)';
        const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
        g.beginPath(); polys.forEach(p => p.forEach(ring => ring.forEach(([lo, la], i) => { const x = (lo + 180) * k, y = (90 - la) * k; i ? g.lineTo(x, y) : g.moveTo(x, y); }))); g.fill('evenodd');
      });
      const px = g.getImageData(0, 0, MW, MH).data;
      for (let la = -58; la <= 80; la += 1.1) for (let lo = -180; lo < 180; lo += 1.1 / Math.max(.25, Math.cos(la * RAD))) {
        const v = px[(Math.round((90 - la) * k) * MW + Math.round((lo + 180) * k)) * 4];
        if (v > 30) land.push([la, lo, v > 200 ? 2 : v > 100 ? 1 : 0]);
      }
    } catch (e) {}
    const size = () => {
      dpr = Math.min(devicePixelRatio || 1, 2); W = hero.clientWidth; H = hero.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      R = Math.max(W * .62, 560); cx = W / 2; cy = H + R * (parseFloat(hero.dataset.horizon) || .48);
      stars = Array.from({ length: Math.round(W / 9) }, () => [Math.random() * W, Math.random() * H * .7, Math.random()]);
    };
    const proj = (lat, lon, rot, tilt) => {
      const la = lat * RAD, lo = lon * RAD + rot;
      const x = Math.cos(la) * Math.sin(lo), y = Math.sin(la), z = Math.cos(la) * Math.cos(lo);
      const ct = Math.cos(tilt), st = Math.sin(tilt);
      return [cx + x * R, cy - (y * ct - z * st) * R, y * st + z * ct];
    };
    const vec = (la, lo) => [Math.cos(la * RAD) * Math.sin(lo * RAD), Math.sin(la * RAD), Math.cos(la * RAD) * Math.cos(lo * RAD)];
    const arcPts = (a, b) => { const A = vec(...a), B = vec(...b), om = Math.acos(A[0] * B[0] + A[1] * B[1] + A[2] * B[2]), so = Math.sin(om), out = [];
      for (let i = 0; i <= 60; i++) { const t = i / 60, s1 = Math.sin((1 - t) * om) / so, s2 = Math.sin(t * om) / so, h = 1 + Math.sin(Math.PI * t) * .07; const v = [(A[0] * s1 + B[0] * s2) * h, (A[1] * s1 + B[1] * s2) * h, (A[2] * s1 + B[2] * s2) * h]; out.push([Math.asin(v[1] / h) / RAD, Math.atan2(v[0], v[2]) / RAD, h]); }
      return out; };
    const CITIES = [[6.45,3.39,'Lagos'],[9.06,7.49,'Abuja'],[12.0,8.52,'Kano'],[4.82,7.03,'Port Harcourt'],[5.6,-.19,'Accra'],[6.37,2.43,'Cotonou'],[13.51,2.11,'Niamey'],[12.37,-1.52,'Ouagadougou'],[5.36,-4.0,'Abidjan'],[14.7,-17.4,'Dakar'],[-1.29,36.8,'Nairobi'],[-1.95,30.06,'Kigali'],[-26.2,28.0,'Johannesburg'],[30.0,31.2,'Cairo'],[33.6,-7.6,'Casablanca'],[-4.3,15.3,'Kinshasa'],[9.0,38.7,'Addis Ababa'],[-6.8,39.3,'Dar es Salaam'],[0.35,32.6,'Kampala'],[3.85,11.5,'Yaoundé']];
    let events = [], lastSpawn = -1;
    const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); };
    const LAG = [6.45, 3.39], LON = [51.5, -.13], DUB = [53.35, -6.26];
    const arcs = [arcPts(LAG, LON), arcPts(LAG, DUB)];
    const projH = (la, lo, h, rot, tilt) => { const p = proj(la, lo, rot, tilt); return [cx + (p[0] - cx) * h, cy + (p[1] - cy) * h, p[2]]; };
    function draw(now){
      if (!run) return;
      const t = Math.max(0, (now - t0) / 1000); mx += (tmx - mx) * .04;
      const rot = (reduce ? 0 : Math.sin(t * .08) * .12) - .36 + mx * .2 + sp * .25, tilt = -.95 - sp * .1;
      ctx.clearRect(0, 0, W, H);
      // stars
      stars.forEach(([x, y, r]) => { ctx.globalAlpha = .15 + r * .35 * (reduce ? 1 : .6 + .4 * Math.sin(t * 1.5 + r * 10)); ctx.fillStyle = '#CFE4FA'; ctx.fillRect(x, y, 1.2, 1.2); });
      ctx.globalAlpha = 1;
      // atmosphere
      const g = ctx.createRadialGradient(cx, cy, R * .94, cx, cy, R * 1.16);
      g.addColorStop(0, 'rgba(120,170,230,.28)'); g.addColorStop(.25, 'rgba(80,140,210,.12)'); g.addColorStop(1, 'rgba(64,130,210,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 1.16, 0, 7); ctx.fill();
      // body with light from above
      const body = ctx.createLinearGradient(0, cy - R, 0, cy - R * .4);
      body.addColorStop(0, '#0A243F'); body.addColorStop(1, '#041322');
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fillStyle = body; ctx.fill();
      const sh = ctx.createRadialGradient(cx - R * .25, cy - R * .85, 0, cx - R * .25, cy - R * .85, R * .9);
      sh.addColorStop(0, 'rgba(120,170,230,.1)'); sh.addColorStop(1, 'rgba(120,175,240,0)');
      ctx.fillStyle = sh; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
      // parallels
      ctx.fillStyle = '#A9D0F7';
      for (let la = -60; la <= 75; la += 15) for (let lo = -180; lo < 180; lo += 1.2) { const p = proj(la, lo, rot, tilt); if (p[2] > 0) { ctx.globalAlpha = p[2] * .22; ctx.fillRect(p[0] - .5, p[1] - .5, 1, 1); } }
      ctx.fillStyle = '#7FA9D6';
      for (const [la, lo] of SEA) { const p = proj(la, lo, rot, tilt); if (p[2] > 0) { ctx.globalAlpha = .05 + p[2] * .12; ctx.fillRect(p[0] - .7, p[1] - .7, 1.4, 1.4); } }
      // faint graticule
      ctx.fillStyle = '#A9D0F7';
      for (let lo = -180; lo < 180; lo += 15) for (let la = -80; la <= 80; la += 1.5) { const p = proj(la, lo, rot, tilt); if (p[2] > 0) { ctx.globalAlpha = p[2] * .3; ctx.fillRect(p[0] - .6, p[1] - .6, 1.2, 1.2); } }
      // land
      land.forEach(([la, lo, ty]) => {
        const p = proj(la, lo, rot, tilt); if (p[2] <= 0) return;
        const z = p[2];
        if (ty === 2) { ctx.fillStyle = '#FFC637'; ctx.globalAlpha = .6 + z * .4; }
        else if (ty === 1) { ctx.fillStyle = '#CFE6FC'; ctx.globalAlpha = .45 + z * .55; }
        else { ctx.fillStyle = '#A9D0F7'; ctx.globalAlpha = .22 + z * .38; }
        const s = (ty ? 2.2 : 1.6) * (.6 + z * .4); ctx.fillRect(p[0] - s / 2, p[1] - s / 2, s, s);
      });
      ctx.globalAlpha = 1;
      // rim highlight
      ctx.strokeStyle = 'rgba(190,220,250,.45)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, R, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
      // live activity: businesses across the continent submitting and validating invoices
      for (let tries = 0; tries < 6 && (events.length < 3 || (t - lastSpawn > .7 && events.length < 5 && tries === 0)); tries++) {
        lastSpawn = t;
        const c = CITIES[Math.floor(Math.random() * CITIES.length)], p = proj(c[0], c[1], rot, tilt);
        if (reduce && events.length >= 3) break;
        if (p[2] > .3 && p[0] > 100 && p[0] < W - 100 && p[1] > H * (parseFloat(hero.dataset.cardsFrom) || .5) && p[1] < H - 180 && !events.some(e => { const q = proj(e.c[0], e.c[1], rot, tilt); return Math.abs(q[0] - p[0]) < 185 && Math.abs(q[1] - p[1]) < 70; }))
          events.push({ c, t0: t - (events.length < 3 && t < .5 ? events.length * 1.3 : 0), inv: 'INV-2026-' + (4100 + Math.floor(Math.random() * 900)), amt: '₦' + (Math.round(Math.random() * 8e6 + 3e5)).toLocaleString('en-NG') });
      }
      events = events.filter(e => reduce || t - e.t0 < 5.2);
      events.forEach(e => {
        const age = t - e.t0, p = proj(e.c[0], e.c[1], rot, tilt); if (p[2] <= .05) return;
        const a = reduce ? 1 : Math.min(1, age / .35) * Math.min(1, (5.2 - age) / .5);
        // city pulse + beam
        ctx.globalAlpha = a; ctx.fillStyle = '#A9D0F7'; ctx.beginPath(); ctx.arc(p[0], p[1], 2.6, 0, 7); ctx.fill();
        const ph = (age % 1.2) / 1.2; ctx.globalAlpha = a * (1 - ph) * .7; ctx.strokeStyle = '#A9D0F7'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(p[0], p[1], 3 + ph * 16, 0, 7); ctx.stroke();
        const lift = 40 + Math.min(1, age / .5) * 6, cw = 168, ch = 46, x = p[0] - cw / 2, y = p[1] - lift - ch;
        const bg = ctx.createLinearGradient(0, y, 0, y + lift + ch); bg.addColorStop(0, 'rgba(169,208,247,0)'); bg.addColorStop(1, 'rgba(169,208,247,.45)');
        ctx.globalAlpha = a; ctx.strokeStyle = bg; ctx.beginPath(); ctx.moveTo(p[0], p[1] - 3); ctx.lineTo(p[0], y + ch); ctx.stroke();
        // card
        ctx.globalAlpha = a * .92; ctx.fillStyle = 'rgba(10,32,58,.85)'; rr(x, y, cw, ch, 12); ctx.fill();
        ctx.globalAlpha = a; ctx.strokeStyle = 'rgba(169,208,247,.28)'; rr(x, y, cw, ch, 12); ctx.stroke();
        ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '600 11px Inter, sans-serif'; ctx.fillText(e.inv, x + 12, y + 19);
        ctx.fillStyle = 'rgba(214,226,240,.7)'; ctx.font = '500 10px Inter, sans-serif'; ctx.fillText(e.c[2] + ' · ' + e.amt, x + 12, y + 34);
        const st = reduce ? 2 : age < 1.3 ? 0 : age < 2.5 ? 1 : 2, lab = ['submitting', 'validated', 'submitted'][st];
        const pc = [['rgba(169,208,247,.16)', '#CFE4FA'], ['rgba(169,208,247,.22)', '#EAF4FF'], ['rgba(58,190,120,.2)', '#7FE0AE']][st];
        ctx.font = '600 9px Inter, sans-serif'; const tw = ctx.measureText(lab).width + 14, px = x + cw - tw - 10, py = y + 9;
        ctx.fillStyle = pc[0]; rr(px, py, tw, 18, 9); ctx.fill(); ctx.fillStyle = pc[1]; ctx.fillText(lab, px + 7, py + 12.5);
        if (!reduce && st === 2 && age >= 2.5 && age < 2.9) { const k = (age - 2.5) / .4; ctx.globalAlpha = a * (1 - k); ctx.strokeStyle = '#7FE0AE'; ctx.lineWidth = 1.4; rr(x - k * 6, y - k * 6, cw + k * 12, ch + k * 12, 12 + k * 6); ctx.stroke(); }
        ctx.globalAlpha = 1; ctx.lineWidth = 1;
      });
      if (!reduce) requestAnimationFrame(draw);
    }
    size();
    const redraw = () => { size(); if (reduce) draw(performance.now()); };
    addEventListener('resize', redraw); new ResizeObserver(redraw).observe(hero);
    hero.addEventListener('pointermove', e => { tmx = e.clientX / innerWidth - .5; });
    addEventListener('scroll', () => { sp = Math.min(1, scrollY / (innerHeight * .8)); }, { passive: true });
    new IntersectionObserver(([e]) => { const w = run; run = e.isIntersecting; if (run && !w && !reduce) requestAnimationFrame(draw); }).observe(hero);
    requestAnimationFrame(draw);
};
