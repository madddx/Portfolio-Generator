/* Deck — scroll-driven 3D. As a sheet's bottom edge nears the top of the screen it folds back (tilt, shrink, dim);
   as a sheet's top edge enters from below it tilts up into place. Also: a reading-progress line, a slower hero (parallax),
   and the hero photo turns toward the cursor. Stops completely for "reduce motion". */
PFThemes.register('deck', function (ctx) {
  if (ctx.reduceMotion) return null;
  var root = ctx.root, raf = 0, ticking = false, last = '', tx = 0, ty = 0;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function update() {
    ticking = false;
    var vh = innerHeight, sheets = document.querySelectorAll('main > .hero, main > .section'), key = [];
    for (var i = 0; i < sheets.length; i++) {
      var el = sheets[i], r = el.getBoundingClientRect(), t = 0, u = 0;
      if (r.bottom > -vh && r.top < vh * 2) {
        t = clamp((vh * .42 - r.bottom) / (vh * .55), 0, 1);      // leaving through the top
        u = clamp((r.top - vh * .62) / (vh * .4), 0, 1);          // arriving from the bottom
      }
      var s = 1 - t * .09 - u * .03, rx = t * 11 - u * 9, tz = -t * 140, ty2 = u * 46, op = 1 - t * .55 - u * .5, br = 1 - t * .35;
      var v = 'translate3d(0,' + ty2.toFixed(1) + 'px,' + tz.toFixed(1) + 'px) rotateX(' + rx.toFixed(2) + 'deg) scale(' + s.toFixed(4) + ')';
      el.style.transformOrigin = t > 0 ? '50% 100%' : '50% 0%';
      el.style.transform = t || u ? v : '';
      el.style.opacity = t || u ? op.toFixed(3) : '';
      el.style.filter = t ? 'brightness(' + br.toFixed(3) + ')' : '';
      key.push(v);
    }
    var max = document.documentElement.scrollHeight - vh; root.style.setProperty('--prog', max > 0 ? clamp(scrollY / max, 0, 1).toFixed(4) : 0);
    root.style.setProperty('--hy', clamp(scrollY * .22, 0, 260).toFixed(1) + 'px');
  }
  function request() { if (!ticking) { ticking = true; raf = requestAnimationFrame(update); } }
  function onMove(e) { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; root.style.setProperty('--tx', tx.toFixed(3)); root.style.setProperty('--ty', ty.toFixed(3)); }
  addEventListener('scroll', request, { passive: true }); addEventListener('resize', request); document.addEventListener('pointermove', onMove, { passive: true });
  var poll = setInterval(request, 600);   // content can change height after fonts and images load
  request();
  return function stop() {
    cancelAnimationFrame(raf); clearInterval(poll); removeEventListener('scroll', request); removeEventListener('resize', request); document.removeEventListener('pointermove', onMove);
    ['--prog', '--hy', '--tx', '--ty'].forEach(function (k) { root.style.removeProperty(k); });
    [].forEach.call(document.querySelectorAll('main > .hero, main > .section'), function (el) { el.style.transform = el.style.opacity = el.style.filter = el.style.transformOrigin = ''; });
  };
});
