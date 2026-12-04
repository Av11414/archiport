/* Monolith reel and its clips, work-index preview. */
(function () {
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  Site.ready(function (S) {
    /* reel: sound toggle and running time */
    $$('[data-reel]').forEach(function (v) {
      var fig = v.closest('figure'), btn = fig && fig.querySelector('[data-sound]'), tm = fig && fig.querySelector('[data-reel-time]');
      if (S.rm) { v.removeAttribute('autoplay'); v.pause(); v.controls = true; }
      if (btn) btn.addEventListener('click', function () {
        v.muted = !v.muted; btn.setAttribute('aria-pressed', !v.muted);
        btn.querySelector('.ms-l').textContent = v.muted ? 'Sound off' : 'Sound on';
        if (v.paused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      });
      if (tm) v.addEventListener('timeupdate', function () { var t = Math.floor(v.currentTime); tm.textContent = '00:' + (t < 10 ? '0' : '') + t; });
      if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { if (!S.rm) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } } else v.pause(); }); }, { threshold: .2 }).observe(v);
    });
    /* clips from the reel: play while on screen, rest when not */
    $$('video[data-inview]').forEach(function (v) {
      if (!('IntersectionObserver' in window)) { v.preload = 'auto'; v.autoplay = true; return; }
      new IntersectionObserver(function (es) { es.forEach(function (e) {
        if (e.isIntersecting) { v.preload = 'auto'; var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause();
      }); }, { threshold: .15, rootMargin: '200px 0px' }).observe(v);
    });
    /* work index: a picture that follows the pointer */
    var fl = document.querySelector('.ix-float');
    if (fl && S.fine && !S.rm) {
      var imgs = $$('img', fl), x = 0, y = 0, cx = 0, cy = 0, on = false;
      $$('.ix-row').forEach(function (r, k) {
        r.addEventListener('pointerenter', function () { on = true; fl.classList.add('is-on'); imgs.forEach(function (im, j) { im.classList.toggle('is-on', j === k); }); });
        r.addEventListener('pointerleave', function () { on = false; fl.classList.remove('is-on'); });
      });
      addEventListener('pointermove', function (e) { x = e.clientX; y = e.clientY; }, { passive: true });
      (function loop() { cx += (x - cx) * .14; cy += (y - cy) * .14; fl.style.left = cx + 'px'; fl.style.top = cy + 'px'; requestAnimationFrame(loop); })();
    }
  });
})();
