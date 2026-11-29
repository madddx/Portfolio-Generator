/* Orbit — (1) the hero photo and its rings tilt toward the cursor, (2) projects become a 3D carousel: cards turn away from the centre,
   you can scroll, drag (mouse), click a side card, or use the arrow keys. Plain DOM; nothing is stored or sent. Stops for "reduce motion". */
PFThemes.register('orbit', function (ctx) {
  if (ctx.reduceMotion) return null;
  var root = ctx.root, raf = 0, tx = 0, ty = 0, x = 0, y = 0, lastMove = 0, tracks = [], poll = 0;
  function set(k, v) { root.style.setProperty(k, v); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // ── carousel ──
  function layout(track) {
    var half = track.clientWidth / 2, cards = track.children;
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i], w = c.offsetWidth || 1, d = (c.offsetLeft + w / 2 - track.scrollLeft - half) / (w + 24), a = Math.abs(d);
      c.style.transform = 'perspective(1100px) translateZ(' + (-a * 150).toFixed(1) + 'px) rotateY(' + clamp(-d * 34, -58, 58).toFixed(2) + 'deg) scale(' + (1 - Math.min(a, 2) * .05).toFixed(3) + ')';
      c.style.opacity = (1 - Math.min(a, 2.4) * .22).toFixed(3); c.style.zIndex = String(10 - Math.round(a * 3));
    }
  }
  function bind(track) {
    if (track.__orbit) return; track.__orbit = true; tracks.push(track);
    var ticking = false, down = false, sx = 0, sl = 0, moved = 0;
    function req() { if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; layout(track); }); } }
    track.setAttribute('tabindex', '0'); track.setAttribute('role', 'region'); track.setAttribute('aria-label', 'Projects. Use the left and right arrow keys to browse.');
    track.addEventListener('scroll', req, { passive: true });
    track.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { var c = track.children[0]; track.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * ((c ? c.offsetWidth : 300) + 24), behavior: 'smooth' }); e.preventDefault(); } });
    track.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button) return; down = true; moved = 0; sx = e.clientX; sl = track.scrollLeft; });
    addEventListener('pointermove', onDrag, { passive: true }); addEventListener('pointerup', onUp);
    function onDrag(e) { if (!down) return; var dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx)); if (moved > 4) { track.classList.add('is-dragging'); track.scrollLeft = sl - dx; } }
    function onUp() { if (!down) return; down = false; track.classList.remove('is-dragging'); }
    track.addEventListener('click', function (e) {   // click a side card to bring it to the middle; ignore the click that ends a drag
      if (moved > 4) { e.preventDefault(); e.stopPropagation(); moved = 0; return; }
      var c = e.target.closest ? e.target.closest('.proj-card') : null; if (!c || e.target.closest('a')) return;
      var d = c.offsetLeft + c.offsetWidth / 2 - track.scrollLeft - track.clientWidth / 2; if (Math.abs(d) > 30) track.scrollBy({ left: d, behavior: 'smooth' });
    }, true);
    track.__orbitOff = function () { removeEventListener('pointermove', onDrag); removeEventListener('pointerup', onUp); };
    layout(track);
  }
  function scan() { [].forEach.call(document.querySelectorAll('.section--projects .proj-grid'), bind); tracks = tracks.filter(function (t) { if (document.contains(t)) return true; t.__orbitOff && t.__orbitOff(); return false; }); tracks.forEach(layout); }

  // ── cursor tilt (and a slow drift when nobody is moving) ──
  function onMove(e) { lastMove = performance.now(); tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; }
  function frame(t) {
    if (!document.hidden) {
      if (t - lastMove > 2600) { tx = Math.sin(t / 3600) * .5; ty = Math.cos(t / 4700) * .35; }
      x += (tx - x) * .07; y += (ty - y) * .07; set('--tx', x.toFixed(4)); set('--ty', y.toFixed(4)); set('--px', x.toFixed(4)); set('--py', y.toFixed(4));
    }
    raf = requestAnimationFrame(frame);
  }
  document.addEventListener('pointermove', onMove, { passive: true }); addEventListener('resize', scan);
  poll = setInterval(scan, 500); scan(); raf = requestAnimationFrame(frame);
  return function stop() {
    cancelAnimationFrame(raf); clearInterval(poll); document.removeEventListener('pointermove', onMove); removeEventListener('resize', scan);
    tracks.forEach(function (t) { t.__orbitOff && t.__orbitOff(); t.__orbit = false; [].forEach.call(t.children, function (c) { c.style.transform = c.style.opacity = c.style.zIndex = ''; }); }); tracks = [];
    ['--tx', '--ty', '--px', '--py'].forEach(function (k) { root.style.removeProperty(k); });
  };
});
