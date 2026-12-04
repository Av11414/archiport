/* Home: steel name, colour that follows the work, media that opens as it arrives. */
(function () {
  var THEMES = {
    home:   { bg: '#08080a', bg2: '#111113', fg: '#ecebe7', muted: '#807f7b', line: 'rgba(236,235,231,.12)', accent: '#c9ccd1' },
    bay:    { bg: '#f2ede3', bg2: '#e8e1d3', fg: '#1e1b18', muted: '#6f685e', line: 'rgba(30,27,24,.14)', accent: '#2c46bf', light: 1 },
    med:    { bg: '#0d0c0b', bg2: '#171512', fg: '#efe7da', muted: '#8d8274', line: 'rgba(239,231,218,.12)', accent: '#e7b877' },
    o1:     { bg: '#0c1220', bg2: '#131b2d', fg: '#e9e4dc', muted: '#8a8f9c', line: 'rgba(233,228,220,.12)', accent: '#c66a33' },
    garden: { bg: '#14201a', bg2: '#1b2a22', fg: '#e8e6dc', muted: '#8e9a8f', line: 'rgba(232,230,220,.12)', accent: '#c8925a' },
    mono:   { bg: '#000000', bg2: '#0b0b0b', fg: '#e6e6e6', muted: '#7a7a7a', line: 'rgba(230,230,230,.12)', accent: '#c9ccd1' }
  };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var ease = function (t) { return 1 - Math.pow(1 - t, 3); };

  Site.ready(function (S) {
    var root = document.documentElement, body = document.body;

    /* the name rises */
    var hx = document.querySelector('.hx');
    requestAnimationFrame(function () { setTimeout(function () { hx && hx.classList.add('is-on'); }, 250); });

    /* theme follows the work */
    var cur = 'home';
    function apply(k) {
      if (k === cur) return; cur = k;
      var t = THEMES[k] || THEMES.home;
      var b = body.style; b.setProperty('--bg', t.bg); b.setProperty('--bg-2', t.bg2); b.setProperty('--fg', t.fg);
      b.setProperty('--muted', t.muted); b.setProperty('--line', t.line); b.setProperty('--accent', t.accent);
      body.classList.toggle('on-light', !!t.light);
      var mc = document.querySelector('meta[name="theme-color"]'); if (mc) mc.setAttribute('content', t.bg);
    }
    var wks = [].slice.call(document.querySelectorAll('[data-theme]'));

    /* media that opens as it arrives */
    var media = [].slice.call(document.querySelectorAll('[data-wk-media]')).map(function (m) { return { el: m, img: m.querySelector('img'), feat: !!m.closest('.wk-feature') }; });

    /* hero exit */
    var pin = hx && hx.querySelector('.hx-pin'), name = hx && hx.querySelector('.hx-name'), line = hx && hx.querySelector('.hx-line'), floor = hx && hx.querySelector('.hx-floor'), light = hx && hx.querySelector('.hx-light');

    function frame() {
      var vh = innerHeight;
      // theme: whichever section holds the middle of the screen
      var k = 'home';
      for (var i = 0; i < wks.length; i++) {
        var r = wks[i].getBoundingClientRect();
        if (r.top < vh * .55 && r.bottom > vh * .45) { k = wks[i].dataset.theme; break; }
      }
      apply(k);
      if (S.rm) return;
      // hero
      if (hx) {
        var hr = hx.getBoundingClientRect(), p = clamp(-hr.top / (hr.height - vh), 0, 1);
        if (hr.bottom > 0) {
          var e = ease(p);
          name.style.transform = 'translate3d(0,' + (-e * 6) + 'vh,0) scale(' + (1 - e * .16) + ')';
          name.style.opacity = 1 - clamp((p - .45) / .45, 0, 1);
          line.style.opacity = hx.classList.contains('is-on') ? 1 - clamp(p / .35, 0, 1) : '';
          floor.style.transform = 'perspective(600px) rotateX(' + (e * 18) + 'deg)';
          light.style.opacity = 1 - e * .7;
        }
      }
      // media
      media.forEach(function (m) {
        var r = m.el.getBoundingClientRect();
        if (r.bottom < -vh || r.top > vh * 2) return;
        var a = clamp((vh - r.top) / (vh * (m.feat ? .95 : .8)), 0, 1), e = ease(a);
        var iy = m.feat ? 12 : 12, ix = m.feat ? 8 : 8;
        m.el.style.clipPath = 'inset(' + ((1 - e) * iy) + '% ' + ((1 - e) * ix) + '% ' + ((1 - e) * iy) + '% ' + ((1 - e) * ix) + '%)';
        var c = clamp((vh - r.top) / (vh + r.height), 0, 1);
        m.img.style.transform = 'translate3d(0,' + ((c - .5) * -7) + '%,0) scale(' + (1.14 - e * .06) + ')';
      });
    }
    var queued = false;
    function onScroll() { if (!queued) { queued = true; requestAnimationFrame(function () { queued = false; frame(); }); } }
    addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); frame();

    /* the reel plays only while it is on screen */
    document.querySelectorAll('video[data-autoplay]').forEach(function (v) {
      if (S.rm || !('IntersectionObserver' in window)) return;
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) { v.preload = 'auto'; var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); } else v.pause();
        });
      }, { threshold: .35 }).observe(v);
    });

    /* copy the address */
    document.querySelectorAll('[data-copy]').forEach(function (b) {
      var toast = b.parentNode.querySelector('.end-toast');
      b.addEventListener('click', function () {
        var done = function () { if (toast) { toast.textContent = 'Copied to clipboard'; clearTimeout(b._t); b._t = setTimeout(function () { toast.textContent = ''; }, 2400); } };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(b.dataset.copy).then(done, function () { location.href = 'mailto:' + b.dataset.copy; });
        else location.href = 'mailto:' + b.dataset.copy;
      });
    });
  });
})();
