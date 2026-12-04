/* Home: the name comes into focus, then each building opens over the last. */
(function () {
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var ease = function (t) { return 1 - Math.pow(1 - t, 3); };
  var eio = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var lerp = function (a, b, t) { return a + (b - a) * t; };

  // split a title into masked words of letters
  function letters(el) {
    var i = 0, out = [];
    el.textContent.trim().split(/\s+/).forEach(function (w, wi, all) {
      var ln = document.createElement('span'); ln.className = 'sx-w';
      w.split('').forEach(function (c) { var s = document.createElement('span'); s.className = 'sx-c'; s.style.setProperty('--i', i++); s.textContent = c; ln.appendChild(s); });
      out.push(ln); if (wi < all.length - 1) out.push(document.createTextNode(' '));
    });
    el.setAttribute('aria-label', el.textContent.trim());
    el.textContent = ''; out.forEach(function (n) { el.appendChild(n); });
  }

  Site.ready(function (S) {
    var stage = document.querySelector('[data-stage]');
    if (!stage) return;
    var name = stage.querySelector('.st-name'), ui = stage.querySelector('.st-ui');
    var pns = [].slice.call(stage.querySelectorAll('.pn')).map(function (el) {
      var shade = document.createElement('div'); shade.className = 'pn-shade'; el.querySelector('.pn-media').appendChild(shade);
      letters(el.querySelector('.pn-t'));
      return { el: el, img: el.querySelector('img'), shade: shade };
    });
    var bars = [].slice.call(stage.querySelectorAll('.st-bars b')), roll = [].slice.call(stage.querySelectorAll('.sc-roll b'));
    setTimeout(function () { stage.classList.add('is-lit'); }, 350);

    // the timeline, in screen-heights of scroll
    var GROW = [.3, 1.35], HOLD = .6, WIPE = .95, STEP = WIPE + .55;
    var starts = [GROW[0]]; for (var i = 1; i < pns.length; i++) starts.push(GROW[1] + HOLD + (i - 1) * STEP);

    var mono = document.querySelector('[data-mono]'), word = mono && mono.querySelector('.mono-word'), phone = mono && mono.querySelector('.mono-phone');
    var say = document.querySelector('[data-say]'), words = [];
    if (say) {
      var t = say.querySelector('.say-t');
      t.innerHTML = t.textContent.trim().split(/\s+/).map(function (w) { return '<span class="w">' + w + '</span>'; }).join(' ');
      words = [].slice.call(t.querySelectorAll('.w'));
    }

    var last = -1, cur = -1, lastW = 0;
    function frame() {
      var vh = innerHeight, y = scrollY;
      if (y === last && innerWidth === lastW) return; last = y; lastW = innerWidth;

      /* stage */
      var r = stage.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) {
        var u = -r.top / vh, end = (r.height - vh) / vh;
        // the name recedes
        var n = clamp(u / .9, 0, 1), ne = ease(n);
        name.style.transform = 'translate3d(0,' + (-ne * 7) + 'vh,0) scale(' + (1 - ne * .2) + ')';
        name.style.opacity = 1 - clamp((u - .08) / .6, 0, 1);
        name.style.filter = 'blur(' + (ne * 12).toFixed(2) + 'px)';
        ui.classList.toggle('is-gone', u > .04);
        // the first building grows from a frame to the whole screen
        // it rises from below as a small frame, over the fading name, then opens out
        var rise = ease(clamp((u - .02) / .5, 0, 1));
        var g = eio(clamp((u - GROW[0]) / (GROW[1] - GROW[0]), 0, 1));
        var tall = innerHeight > innerWidth, p0 = pns[0], iy = (1 - g) * (tall ? 30 : 27), ix = (1 - g) * (tall ? 12 : 33), rad = (1 - g) * 20;
        var off = (1 - rise) * 80, top = Math.min(100, iy + off), bot = iy - off;
        p0.el.style.clipPath = 'inset(' + top + '% ' + ix + '% ' + bot + '% ' + ix + '% round ' + rad + 'px)';
        p0.el.style.visibility = rise > 0 ? '' : 'hidden';
        var drift = clamp((u - GROW[1]) / (HOLD + STEP), 0, 1);
        p0.img.style.transform = 'translate3d(0,' + off + '%,0) scale(' + (lerp(1.45, 1.06, g) - drift * .04) + ')';
        ui.classList.toggle('is-on', g > .7);
        var on = g > .9 ? 0 : -1;
        // each next building wipes up over the last
        for (var i = 1; i < pns.length; i++) {
          var p = pns[i], prev = pns[i - 1];
          var w = clamp((u - starts[i]) / WIPE, 0, 1), e = eio(w);
          p.el.style.clipPath = 'inset(' + ((1 - e) * 100) + '% 0 0 0)';
          var d = clamp((u - starts[i] - WIPE) / STEP, 0, 1);
          p.img.style.transform = 'translate3d(0,' + ((1 - e) * 22) + '%,0) scale(' + (1.2 - e * .14 - d * .04) + ')';
          if (w > 0) { prev.shade.style.opacity = (e * .7).toFixed(3); prev.img.style.transform = 'translate3d(0,' + (-e * 14) + '%,0) scale(' + (1.02 + e * .06) + ')'; }
          else prev.shade.style.opacity = 0;
          if (w > .55) on = i;
        }
        if (on !== cur) {
          cur = on;
          pns.forEach(function (p, k) { p.el.classList.toggle('is-on', k === on); p.el.classList.toggle('is-hit', k === on); });
          roll.forEach(function (b) { b.style.setProperty('--k', Math.max(on, 0)); });
        }
        bars.forEach(function (b, k) {
          var a = starts[k] + (k ? WIPE * .55 : (GROW[1] - GROW[0]) * .8), z = k + 1 < starts.length ? starts[k + 1] + WIPE * .55 : end;
          b.style.transform = 'scaleY(' + clamp((u - a) / (z - a), 0, 1).toFixed(3) + ')';
        });
      }

      /* monolith: the word slides behind the reel */
      if (mono) {
        var m = mono.getBoundingClientRect();
        if (m.bottom > 0 && m.top < vh) {
          var a = clamp((vh - m.top) / (m.height + vh), 0, 1), inn = ease(clamp((vh - m.top) / vh, 0, 1));
          word.style.transform = 'translate(calc(-50% + ' + lerp(34, -34, a) + 'vw), -50%)';
          phone.style.transform = 'translate3d(0,' + ((1 - inn) * 36) + 'vh,0) scale(' + lerp(.82, 1, inn) + ') rotate(' + ((1 - inn) * -4) + 'deg)';
          mono.classList.toggle('is-on', inn > .9);
        }
      }

      /* statement: word by word */
      if (say) {
        var s = say.getBoundingClientRect();
        if (s.bottom > 0 && s.top < vh) {
          var q = clamp((-s.top + vh * .35) / (s.height - vh * .5), 0, 1), lit = Math.round(q * 1.25 * words.length);
          words.forEach(function (w, k) { w.classList.toggle('on', k < lit); });
          say.classList.toggle('is-done', lit >= words.length);
        }
      }
    }
    (function loop() { frame(); requestAnimationFrame(loop); })();
    addEventListener('resize', function () { last = -1; });

    /* the email arrives */
    var hello = document.querySelector('.hello');
    if (hello && 'IntersectionObserver' in window) new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) hello.classList.add('is-in'); }); }, { threshold: .25 }).observe(hello);
    else if (hello) hello.classList.add('is-in');

    /* the reel plays only while it is on screen */
    document.querySelectorAll('video[data-autoplay]').forEach(function (v) {
      if (!('IntersectionObserver' in window)) return;
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) { v.preload = 'auto'; var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); } else v.pause();
        });
      }, { threshold: .3 }).observe(v);
    });

    /* copy the address */
    document.querySelectorAll('[data-copy]').forEach(function (b) {
      var toast = document.querySelector('.hello-toast');
      b.addEventListener('click', function () {
        var done = function () { if (toast) { toast.textContent = 'Copied to clipboard'; clearTimeout(b._t); b._t = setTimeout(function () { toast.textContent = ''; }, 2400); } };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(b.dataset.copy).then(done, function () { location.href = 'mailto:' + b.dataset.copy; });
        else location.href = 'mailto:' + b.dataset.copy;
      });
    });
  });
})();
