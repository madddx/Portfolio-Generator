/* Flux — kinetic motion. Letters lift near the cursor, panes built from your own content drift over the hero, ticker bands
   speed up with scrolling, sections slide in, cards tilt. Plain DOM + CSS variables; nothing is stored or sent anywhere.
   Everything it adds is removed by stop(). Does nothing at all for "reduce motion". */
PFThemes.register('flux', function (ctx) {
  if (ctx.reduceMotion) return null;
  var doc = document, root = ctx.root, raf = 0, added = [], io = null, restore = [];
  var fine = window.matchMedia && matchMedia('(pointer: fine)').matches;
  var narrow = innerWidth < 860;
  var mx = innerWidth / 2, my = innerHeight / 2, nx = 0, ny = 0, sx = 0, sy = 0, lastY = scrollY, vel = 0, cx = mx, cy = my;
  function el(tag, cls, text, parent) { var n = doc.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; if (parent) parent.appendChild(n); return n; }
  function all(sel, from) { return Array.prototype.slice.call((from || doc).querySelectorAll(sel)); }
  function texts(sel, max) { var seen = {}, out = []; all(sel).forEach(function (n) { var t = (n.textContent || '').trim(); if (t && t.length < 40 && !seen[t]) { seen[t] = 1; out.push(t); } }); return out.slice(0, max); }

  var hero = doc.querySelector('.hero'), name = doc.querySelector('.hero-name'), chars = [], panes = [], bands = [], tilts = [], parallax = [], titles = [];

  /* 1 ─ Split the name into letters (the label keeps it readable for screen readers) */
  if (name && !name.querySelector('.fx-ch')) {
    var full = name.textContent, had = name.getAttribute('aria-label');
    name.setAttribute('aria-label', full);
    name.textContent = '';
    full.split(/(\s+)/).forEach(function (w) {
      if (/^\s+$/.test(w)) { name.appendChild(doc.createTextNode(' ')); return; }
      var word = el('span', null, null, name); word.style.display = 'inline-block'; word.setAttribute('aria-hidden', 'true');
      w.split('').forEach(function (c, i) { var s = el('span', 'fx-ch fx-rise', c, word); s.style.setProperty('--i', chars.length); chars.push(s); });
    });
    restore.push(function () { name.textContent = full; if (had == null) name.removeAttribute('aria-label'); else name.setAttribute('aria-label', had); });
  }

  /* 2 ─ Floating panes from real content */
  if (hero) {
    var layer = el('div', 'fx-panes', null, hero); layer.setAttribute('aria-hidden', 'true'); added.push(layer);
    var stats = all('.hero-stats > div').map(function (d) { var b = d.querySelector('dd'), l = d.querySelector('dt'); return b && l ? [b.textContent.trim(), l.textContent.trim()] : null; }).filter(Boolean);
    var skills = texts('.section--skills .chip, .section--skills .tags li', 6);
    var projs = all('.section--projects .proj-card').slice(0, 3).map(function (c) { var h = c.querySelector('h3'), i = c.querySelector('.proj-img img'); return { t: h ? h.textContent.trim() : '', src: i ? i.getAttribute('src') : '' }; });
    var role = doc.querySelector('.hero-role'); role = role ? role.textContent.trim() : '';
    var specs = [];
    stats.slice(0, 2).forEach(function (s, i) { specs.push({ c: i ? 'fx-blue' : 'fx-pink', b: s[0], t: s[1] }); });
    if (role) specs.push({ c: 'fx-white', t: role });
    projs.forEach(function (p, i) { if (p.src && /^(data:image|[\w./-]+$)/.test(p.src)) specs.push({ c: 'fx-ghost', t: p.t, img: p.src }); else if (p.t) specs.push({ c: i % 2 ? 'fx-pink' : 'fx-blue', t: p.t }); });
    skills.slice(0, 3).forEach(function (s, i) { specs.push({ c: ['fx-ghost', 'fx-white', 'fx-pink'][i], t: s }); });
    var slots = [[58, 5], [82, 27], [70, 47], [86, 62], [58, 68], [74, 82], [90, 6], [50, 86], [52, 28]];
    specs.slice(0, narrow ? 4 : 9).forEach(function (sp, i) {
      var p = el('div', 'fx-pane ' + sp.c, null, layer);
      if (sp.img) { var im = el('img', null, null, p); im.src = sp.img; im.alt = ''; }
      if (sp.b) el('b', null, sp.b, p);
      el('span', null, sp.t, p);
      p.style.setProperty('--l', slots[i][0] + '%'); p.style.setProperty('--t', slots[i][1] + '%'); p.style.setProperty('--r', ((i * 37) % 17 - 8) + 'deg');
      if (!sp.img) p.style.setProperty('--w', (110 + (i * 23) % 60) + 'px');
      panes.push({ n: p, d: 18 + (i * 7) % 22, ph: i * 1.7, k: .25 + (i % 4) * .22 });
    });
  }

  /* 3 ─ Ticker bands */
  var firstSection = doc.querySelector('main > .section');
  if (firstSection) {
    var wrap = el('div', 'fx-marquee'); wrap.setAttribute('aria-hidden', 'true');
    firstSection.parentNode.insertBefore(wrap, firstSection); added.push(wrap);
    var A = (texts('.section--skills .chip, .section--skills .tags li', 12)), B = texts('.section--projects .proj-card h3', 8);
    var nm = name ? (name.getAttribute('aria-label') || name.textContent) : '';
    if (!A.length) A = [role || nm || 'Portfolio']; if (!B.length) B = [nm || 'Portfolio', role || 'Open to work'];
    [[A, 'a', -1], [B, 'b', 1]].forEach(function (cfg) {
      var band = el('div', 'fx-band fx-band--' + cfg[1], null, wrap), track = el('div', 'fx-track', null, band);
      for (var r = 0; r < 12; r++) cfg[0].forEach(function (t) { el('span', null, t, track); });
      bands.push({ track: track, dir: cfg[2], x: 0, unit: 0, n: cfg[0].length });
    });
  }

  /* 4 ─ Reveals + counters */
  var revealSel = '.sec-title, .proj-card, .tl-item, .edu-item, .cert-card, .award, .link-card, .pub, .skill-group, .facts, .contact-form';
  function show(t) { if (!t.classList.contains('fx-pre')) return; io.unobserve(t); t.classList.remove('fx-pre'); void t.offsetWidth; t.classList.add('fx-in'); }
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) show(e.target); });
    }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    all(revealSel).forEach(function (n, i) {
      var sib = n.parentNode ? Array.prototype.indexOf.call(n.parentNode.children, n) : 0;
      n.style.setProperty('--d', Math.min(sib, 5) * 90 + 'ms'); n.style.setProperty('--fx-dir', (sib % 2 ? -1 : 1));
      var r = n.getBoundingClientRect(); if (r.top > innerHeight * .92) { n.classList.add('fx-pre'); io.observe(n); }
    });
  }
  all('.hero-stats dd').forEach(function (d) {
    var m = /^(\D*)(\d+(?:\.\d+)?)(.*)$/.exec(d.textContent.trim()); if (!m) return;
    var end = parseFloat(m[2]), dec = (m[2].split('.')[1] || '').length, t0 = performance.now(), orig = d.textContent;
    d.textContent = m[1] + (0).toFixed(dec) + m[3];
    (function tick(t) { var k = Math.min(1, (t - t0 - 500) / 1300); if (k < 0) k = 0; d.textContent = m[1] + (end * (1 - Math.pow(1 - k, 3))).toFixed(dec) + m[3]; if (k < 1 && raf !== -1) requestAnimationFrame(tick); else d.textContent = orig; })(t0);
    restore.push(function () { d.textContent = orig; });
  });

  /* 5 ─ Per-frame parallax, tickers, letters */
  titles = all('.sec-title'); parallax = all('.proj-card, .tl-item, .cert-card, .edu-item');
  function onMove(e) {
    mx = e.clientX; my = e.clientY; nx = mx / innerWidth * 2 - 1; ny = my / innerHeight * 2 - 1;
    var t = e.target.closest ? e.target.closest('.proj-card, .edu-item, .cert-card, .award, .link-card, .pub') : null;
    if (t !== tilts[0]) { if (tilts[0]) { tilts[0].style.setProperty('--rx', '0deg'); tilts[0].style.setProperty('--ry', '0deg'); } tilts[0] = t; }
    if (t) { var r = t.getBoundingClientRect(); t.style.setProperty('--rx', ((.5 - (my - r.top) / r.height) * 6).toFixed(2) + 'deg'); t.style.setProperty('--ry', (((mx - r.left) / r.width - .5) * 8).toFixed(2) + 'deg'); }
    if (cur) cur.classList.toggle('fx-big', !!(e.target.closest && e.target.closest('a, button, .proj-card')));
  }
  var cur = null, dot = null;
  if (fine) { cur = el('div', 'fx-cursor', null, doc.body); dot = el('div', 'fx-dot', null, doc.body); added.push(cur, dot); }
  doc.addEventListener('pointermove', onMove, { passive: true });

  function frame(t) {
    raf = requestAnimationFrame(frame);
    if (doc.hidden) return;
    var y = scrollY, dy = y - lastY; lastY = y; vel += (dy - vel) * .12;
    sx += (nx - sx) * .06; sy += (ny - sy) * .06;
    var vh = innerHeight; if (io) all('.fx-pre').forEach(function (n) { if (n.getBoundingClientRect().top < vh * .9) show(n); });
    var heroOn = hero && hero.getBoundingClientRect().bottom > 0;
    if (heroOn) {
      panes.forEach(function (p) {
        var px = Math.sin(t / 1900 + p.ph) * p.d - sx * 40 * p.k, py = Math.cos(t / 2300 + p.ph) * p.d - sy * 30 * p.k - y * .12 * (p.k + .3);
        p.n.style.setProperty('--fx-px', px.toFixed(1) + 'px'); p.n.style.setProperty('--fx-py', py.toFixed(1) + 'px');
      });
      for (var i = 0; i < chars.length; i++) {
        var r = chars[i].getBoundingClientRect(), d = Math.hypot(r.left + r.width / 2 - cx, r.top + r.height / 2 - cy), v = Math.max(0, 1 - d / 190);
        chars[i].style.setProperty('--lift', v.toFixed(3));
      }
    }
    var skew = Math.max(-10, Math.min(10, vel * -.5)); 
    bands.forEach(function (b) {
      if (!b.unit) { var kids = b.track.children; if (kids.length > b.n) b.unit = kids[b.n].offsetLeft - kids[0].offsetLeft; if (!b.unit) return; }
      b.x += b.dir * (.9 + Math.abs(vel) * .6) * (vel < 0 ? -1 : 1);
      var w = b.unit; b.x = ((b.x % w) + w) % w; b.track.style.transform = 'translateX(' + (-b.x).toFixed(1) + 'px)';
    });
    if (bands.length) bands[0].track.parentNode.parentNode.style.setProperty('--fx-skew', skew.toFixed(2) + 'deg');
    titles.forEach(function (n) { var r = n.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return; n.style.setProperty('--fx-x', (((r.top + r.height / 2) / vh - .5) * 90).toFixed(1) + 'px'); });
    parallax.forEach(function (n, i) { var r = n.getBoundingClientRect(); if (r.bottom < -50 || r.top > vh + 50) return; n.style.setProperty('--fx-y', ((((r.top + r.height / 2) / vh) - .5) * (i % 2 ? -26 : 26)).toFixed(1) + 'px'); });
    cx += (mx - cx) * .14; cy += (my - cy) * .14;
    if (cur) { cur.style.transform = 'translate(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px)'; dot.style.transform = 'translate(' + mx + 'px,' + my + 'px)'; }
  }
  raf = requestAnimationFrame(frame);

  return function stop() {
    cancelAnimationFrame(raf); raf = -1; doc.removeEventListener('pointermove', onMove);
    if (io) io.disconnect();
    added.forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
    restore.forEach(function (f) { f(); });
    all('.fx-pre, .fx-in').forEach(function (n) { n.classList.remove('fx-pre', 'fx-in'); });
    ['--fx-y', '--fx-x', '--fx-skew', '--rx', '--ry', '--d', '--fx-dir'].forEach(function (k) { all('*[style*="' + k + '"]').forEach(function (n) { n.style.removeProperty(k); }); });
  };
});
