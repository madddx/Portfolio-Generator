/* Prism — makes the scene follow the cursor and tilts cards. Plain DOM + CSS variables, nothing is stored or sent anywhere.
   On touch screens and when the pointer is idle the scene drifts slowly on its own. Stops completely for "reduce motion". */
PFThemes.register('prism', function (ctx) {
  if (ctx.reduceMotion) return null;
  var root = ctx.root, tx = 0, ty = 0, x = 0, y = 0, lastMove = 0, raf = 0, hovered = null, magnet = null;
  var TILT = '.proj-card, .edu-item, .cert-card, .award, .link-card, .pub, .tl-item', MAG = '.btn, .social';
  function set(el, k, v) { el.style.setProperty(k, v); }
  function resetCard(el) { if (!el) return; set(el, '--rx', '0deg'); set(el, '--ry', '0deg'); set(el, '--glare', '0'); }
  function onMove(e) {
    lastMove = performance.now(); tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1;
    set(root, '--cx', e.clientX + 'px'); set(root, '--cy', e.clientY + 'px');
    var el = e.target.closest ? e.target.closest(TILT) : null;
    if (el !== hovered) { resetCard(hovered); hovered = el; }
    if (el) { var r = el.getBoundingClientRect(), u = (e.clientX - r.left) / r.width, v = (e.clientY - r.top) / r.height;
      set(el, '--rx', ((.5 - v) * 9).toFixed(2) + 'deg'); set(el, '--ry', ((u - .5) * 11).toFixed(2) + 'deg'); set(el, '--gx', (u * 100).toFixed(1) + '%'); set(el, '--gy', (v * 100).toFixed(1) + '%'); set(el, '--glare', '1'); }
    var m = e.target.closest ? e.target.closest(MAG) : null;
    if (m !== magnet) { if (magnet) { set(magnet, '--bx', '0px'); set(magnet, '--by', '0px'); } magnet = m; }
    if (m) { var b = m.getBoundingClientRect(); set(m, '--bx', ((e.clientX - b.left - b.width / 2) * .18).toFixed(1) + 'px'); set(m, '--by', ((e.clientY - b.top - b.height / 2) * .28).toFixed(1) + 'px'); }
  }
  function onLeave() { resetCard(hovered); hovered = null; if (magnet) { set(magnet, '--bx', '0px'); set(magnet, '--by', '0px'); magnet = null; } }
  function frame(t) {
    if (!document.hidden) {
      if (t - lastMove > 2600) { tx = Math.sin(t / 3400) * .55; ty = Math.cos(t / 4300) * .4; }   // idle drift
      x += (tx - x) * .07; y += (ty - y) * .07; set(root, '--px', x.toFixed(4)); set(root, '--py', y.toFixed(4));
    }
    raf = requestAnimationFrame(frame);
  }
  document.addEventListener('pointermove', onMove, { passive: true }); document.addEventListener('pointerleave', onLeave);
  raf = requestAnimationFrame(frame);
  return function stop() {
    cancelAnimationFrame(raf); document.removeEventListener('pointermove', onMove); document.removeEventListener('pointerleave', onLeave);
    ['--px', '--py', '--cx', '--cy'].forEach(function (k) { root.style.removeProperty(k); });
  };
});
