/* ─────────────────────────────────────────────────────────────
   arav-jivani.com — shared engine
   Smooth scroll, navigation, transitions, cursor, reveal
   primitives, SVG inlining, the drawing inspector, 3D viewer.
   Page scripts hook in through window.Site.
   ───────────────────────────────────────────────────────────── */
(function () {
  'use strict';

  var doc = document.documentElement;
  // Motion is the content here, so Reduce Motion only calms the smooth-scroll
  // inertia; every animation still plays.
  var CALM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var RM = false;
  var FINE = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var hasGSAP = !!(window.gsap && window.ScrollTrigger);
  var queue = [], booted = false;

  var Site = window.Site = {
    rm: RM, fine: FINE, lenis: null,
    ready: function (fn) { if (booted) { try { fn(Site); } catch (e) { console.error(e); } } else queue.push(fn); },
    gsap: window.gsap, ST: window.ScrollTrigger
  };

  if (hasGSAP) gsap.registerPlugin(ScrollTrigger);

  /* ── smooth scroll ─────────────────────────────────────────── */
  function initScroll() {
    if (CALM || !window.Lenis || !hasGSAP) return;
    var lenis = new Lenis({ duration: 1.05, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); }, smoothWheel: true });
    Site.lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="#"]');
      if (!a) return;
      var id = a.getAttribute('href');
      if (id.length < 2) return;
      var t = document.querySelector(id);
      if (!t) return;
      e.preventDefault();
      lenis.scrollTo(t, { offset: 0, duration: 1.6 });
    });
  }

  /* ── nav: solid after the hero, hides going down ─────────── */
  function initNav() {
    var nav = document.querySelector('.nav');
    if (!nav) return;
    var last = 0;
    function on() {
      var y = window.scrollY;
      nav.classList.toggle('is-solid', y > 40);
      if (!document.body.classList.contains('menu-open')) nav.classList.toggle('is-hidden', y > last && y > 400);
      last = y;
    }
    window.addEventListener('scroll', on, { passive: true }); on();

    var btn = nav.querySelector('.nav-toggle');
    var menu = document.querySelector('.menu');
    function setMenu(open, kb) {
      menu.classList.toggle('is-open', open);
      menu.setAttribute('aria-hidden', !open);
      document.body.classList.toggle('menu-open', open);
      btn.setAttribute('aria-expanded', open);
      btn.querySelector('.nt-l').textContent = open ? 'Close' : 'Index';
      if (Site.lenis) open ? Site.lenis.stop() : Site.lenis.start();
      if (open && kb) { var f = menu.querySelector('.menu-work a'); if (f) setTimeout(function () { f.focus({ preventScroll: true }); }, 400); }
      else if (!open && kb) btn.focus({ preventScroll: true });
    }
    if (btn && menu) {
      btn.addEventListener('click', function (e) { setMenu(!menu.classList.contains('is-open'), e.detail === 0); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('is-open')) setMenu(false, true); });
      // hover preview: each project wipes up over the last
      var list = menu.querySelector('.menu-work'), imgs = menu.querySelectorAll('.mp-frame img'), cap = menu.querySelector('.mp-cap'), cur = -1;
      function show(i, a) {
        if (i === cur) return;
        imgs.forEach(function (im, k) { im.classList.toggle('was-on', k === cur); im.classList.toggle('is-on', k === i); });
        cur = i; if (cap) cap.textContent = a ? a.querySelector('.mi-m').textContent : '';
      }
      menu.querySelectorAll('.menu-work a').forEach(function (a) {
        var i = +a.dataset.prev;
        a.addEventListener('pointerenter', function () { list.classList.add('is-hover'); show(i, a); });
        a.addEventListener('focus', function () { show(i, a); });
      });
      list.addEventListener('pointerleave', function () { list.classList.remove('is-hover'); });
      var here = menu.querySelector('.menu-work a[aria-current]') || menu.querySelector('.menu-work a');
      if (here) show(+here.dataset.prev, here);
      // local time in Savannah
      var clk = menu.querySelector('[data-clock]');
      if (clk) {
        var tick = function () {
          try { clk.textContent = 'Savannah, GA · ' + new Date().toLocaleTimeString('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' }); } catch (e) {}
        };
        tick(); setInterval(tick, 30000);
      }
    }

    // where am I: chapter label in the bar follows the reader
    var where = nav.querySelector('.nav-where'), wc = where && where.querySelector('.nw-c');
    if (where && 'IntersectionObserver' in window) {
      var marks = [];
      document.querySelectorAll('.rail a[data-ch]').forEach(function (a) {
        var el = document.getElementById(a.dataset.ch), sp = a.querySelector('span');
        if (el && sp) marks.push([el, sp.textContent.replace(/\s+/g, ' ').trim()]);
      });
      document.querySelectorAll('[data-where]').forEach(function (el) { marks.push([el, el.dataset.where]); });
      var shown = '';
      function setWhere(t) {
        if (t === shown) return; shown = t;
        var old = wc.querySelector('i:not(.out)'), n = document.createElement('i');
        n.textContent = t; n.className = 'in'; wc.appendChild(n);
        where.classList.toggle('has-c', !!t);
        requestAnimationFrame(function () { requestAnimationFrame(function () { n.className = ''; if (old) old.className = 'out'; }); });
        setTimeout(function () { if (old && old.parentNode) old.parentNode.removeChild(old); }, 800);
      }
      if (marks.length) {
        var pick = function () {
          var t = '', mid = innerHeight * .4;
          marks.forEach(function (m) { if (m[0].getBoundingClientRect().top < mid) t = m[1]; });
          setWhere(t);
        };
        addEventListener('scroll', pick, { passive: true }); pick();
      }
    }

    var bar = document.querySelector('.progress');
    if (bar) window.addEventListener('scroll', function () {
      var h = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = 'scaleX(' + (h > 0 ? scrollY / h : 0) + ')';
    }, { passive: true });
  }

  /* ── transitions ──────────────────────────────────────────── */
  function initTransitions() {
    requestAnimationFrame(function () { doc.classList.add('is-ready'); });
    window.addEventListener('pageshow', function (e) { if (e.persisted) doc.classList.remove('is-leaving'); });
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank' || a.hasAttribute('download')) return;
      var href = a.getAttribute('href');
      if (!href || href[0] === '#' || /^(mailto|tel|https?):/.test(href)) return;
      if (RM) return;
      e.preventDefault();
      doc.classList.add('is-leaving');
      setTimeout(function () { location.href = href; }, 360);
    });
  }

  /* ── cursor ───────────────────────────────────────────────── */
  function initCursor() {
    if (!FINE || RM) return;
    var c = document.createElement('div');
    c.className = 'cursor'; c.innerHTML = '<span></span>';
    document.body.appendChild(c);
    var label = c.firstChild, x = -100, y = -100, cx = x, cy = y;
    addEventListener('pointermove', function (e) { x = e.clientX; y = e.clientY; c.classList.add('is-on'); }, { passive: true });
    document.addEventListener('pointerleave', function () { c.classList.remove('is-on'); });
    (function loop() { cx += (x - cx) * .22; cy += (y - cy) * .22; c.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)'; requestAnimationFrame(loop); })();
    document.addEventListener('pointerover', function (e) {
      c.classList.toggle('is-off', !!e.target.closest('.model canvas'));
      var t = e.target.closest('[data-cursor]');
      if (t) { label.textContent = t.dataset.cursor; c.classList.add('is-big'); }
      else c.classList.remove('is-big');
    });
  }

  /* ── the mark: glint follows the pointer where asked ───────── */
  function initMarks() {
    document.querySelectorAll('.mark[data-track]').forEach(function (m) {
      if (!FINE || RM) return;
      var host = m.closest('[data-track-host]') || m;
      host.addEventListener('pointermove', function (e) {
        var r = m.getBoundingClientRect();
        var p = (e.clientX - r.left) / r.width;           // 0..1 across the word
        m.classList.add('is-tracking');
        m.style.setProperty('--glint-x', (130 - p * 160) + '%');
      });
      host.addEventListener('pointerleave', function () { m.classList.remove('is-tracking'); m.style.removeProperty('--glint-x'); });
    });
  }

  /* ── split headings into masked lines ─────────────────────── */
  function splitLines(el) {
    var src = el.dataset.src || el.innerHTML;
    el.dataset.src = src;
    el.innerHTML = src;
    // wrap words, keep inline markup by working on text nodes only
    var words = [];
    (function walk(n) {
      Array.prototype.slice.call(n.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var parts = c.textContent.split(/(\s+)/);
          var frag = document.createDocumentFragment();
          parts.forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
            var s = document.createElement('span'); s.className = 'w'; s.textContent = p; s.style.display = 'inline-block';
            frag.appendChild(s); words.push(s);
          });
          c.parentNode.replaceChild(frag, c);
        } else if (c.nodeType === 1 && c.tagName !== 'BR') { walk(c); }
      });
    })(el);
    var lines = [], top = null;
    words.forEach(function (w) {
      var t = w.offsetTop;
      if (top === null || Math.abs(t - top) > 4) { lines.push([]); top = t; }
      lines[lines.length - 1].push(w);
    });
    // rebuild: each line's words (with their wrappers' styling kept via outerHTML of closest inline parent)
    var html = lines.map(function (ws, i) {
      return '<span class="line-mask"><span style="--i:' + i + '">' + ws.map(function (w) {
        var h = w.outerHTML, p = w.parentNode;
        while (p && p !== el) { var cl = p.cloneNode(false); cl.innerHTML = h; h = cl.outerHTML; p = p.parentNode; }
        return h;
      }).join(' ') + '</span></span>';
    }).join('');
    el.innerHTML = html;
  }

  function initLines() {
    var els = document.querySelectorAll('[data-lines]');
    if (!els.length) return;
    var go = function () { els.forEach(splitLines); };
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () {
      go();
      var w = innerWidth, t;
      addEventListener('resize', function () {
        if (innerWidth === w) return; w = innerWidth;
        clearTimeout(t); t = setTimeout(function () { els.forEach(function (e) { var on = e.classList.contains('is-in'); splitLines(e); if (on) e.classList.add('is-in'); }); }, 200);
      });
    });
  }

  /* ── split a heading into masked letters ───────────────────── */
  function initLetters() {
    document.querySelectorAll('[data-letters]').forEach(function (el) {
      var i = 0;
      el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
      (function walk(n) {
        [].slice.call(n.childNodes).forEach(function (c) {
          if (c.nodeType === 3) {
            var f = document.createDocumentFragment();
            c.textContent.split(/(\s+)/).forEach(function (w) {
              if (!w) return;
              if (/^\s+$/.test(w)) { f.appendChild(document.createTextNode(' ')); return; }
              var ln = document.createElement('span'); ln.className = 'sx-w'; ln.setAttribute('aria-hidden', 'true');
              w.split('').forEach(function (ch) { var s = document.createElement('span'); s.className = 'sx-c'; s.style.setProperty('--i', i++); s.textContent = ch; ln.appendChild(s); });
              f.appendChild(ln);
            });
            c.parentNode.replaceChild(f, c);
          } else if (c.nodeType === 1) walk(c);
        });
      })(el);
    });
  }

  /* ── reveal: reversible, in both directions ──────────────── */
  function initReveal() {
    var els = document.querySelectorAll('[data-reveal],[data-lines],[data-letters]');
    if (!('IntersectionObserver' in window) || RM) { els.forEach(function (e) { e.classList.add('is-in'); }); return; }
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (e.isIntersecting) e.target.classList.add('is-in');
        else if (e.boundingClientRect.top > 0) e.target.classList.remove('is-in');   // left below: rewind
      });
    }, { threshold: 0, rootMargin: '0px 0px -12% 0px' });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ── scrubbed primitives ──────────────────────────────────── */
  function initScrub() {
    if (!hasGSAP || RM) return;
    document.querySelectorAll('[data-parallax]').forEach(function (el) {
      var a = parseFloat(el.dataset.parallax) || .15;
      gsap.fromTo(el, { yPercent: -a * 50 }, { yPercent: a * 50, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: 1 } });
    });
    document.querySelectorAll('[data-hero-zoom]').forEach(function (h) {
      var img = h.querySelector('img'), media = h.querySelector('.media');
      // arrives out of the dark, then shrinks into a frame as you leave
      gsap.fromTo(img, { scale: 1.28, filter: 'brightness(.3)' }, { scale: 1, filter: 'brightness(1)', duration: 2.8, ease: 'power3.out', clearProps: 'filter' });
      if (media) gsap.fromTo(media, { clipPath: 'inset(0% 0% 0% 0% round 0px)' }, { clipPath: 'inset(10% 6% 10% 6% round 28px)', ease: 'none', scrollTrigger: { trigger: h, start: 'top top', end: '75% top', scrub: true } });
      gsap.to(img, { yPercent: 12, ease: 'none', scrollTrigger: { trigger: h, start: 'top top', end: 'bottom top', scrub: true } });
      var copy = h.querySelector('[data-hero-copy]');
      if (copy) gsap.to(copy, { opacity: 0, y: -40, ease: 'none', scrollTrigger: { trigger: h, start: 'top top', end: '60% top', scrub: true } });
    });
  }

  /* ── counters ─────────────────────────────────────────────── */
  function initCounts() {
    var els = document.querySelectorAll('[data-count]');
    if (!els.length) return;
    var fmt = function (v, d) { return v.toFixed(d); };
    var run = function (el) {
      var to = parseFloat(el.dataset.count), d = (el.dataset.count.split('.')[1] || '').length;
      if (RM) { el.textContent = fmt(to, d); return; }
      var t0 = null, dur = 1600;
      (function step(t) { if (!t0) t0 = t; var p = Math.min(1, (t - t0) / dur); p = 1 - Math.pow(1 - p, 4); el.textContent = fmt(to * p, d); if (p < 1) requestAnimationFrame(step); })(performance.now());
    };
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } });
    }, { threshold: .6 });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ── inline SVG drawings ──────────────────────────────────── */
  var svgCache = {};
  Site.loadSVG = function (url) {
    if (!svgCache[url]) svgCache[url] = fetch(url).then(function (r) { if (!r.ok) throw 0; return r.text(); });
    return svgCache[url];
  };
  function initSVG() {
    var els = document.querySelectorAll('[data-svg]');
    var jobs = [];
    els.forEach(function (host) {
      jobs.push(Site.loadSVG(host.dataset.svg).then(function (txt) {
        var tmp = document.createElement('div'); tmp.innerHTML = txt;
        var svg = tmp.querySelector('svg');
        if (!svg) return;
        var alt = host.querySelector('img');
        svg.setAttribute('role', 'img');
        if (alt && alt.alt) svg.setAttribute('aria-label', alt.alt);
        svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
        if (alt) alt.replaceWith(svg); else host.appendChild(svg);
        host.classList.add('is-svg');
      }).catch(function () {}));
    });
    return Promise.all(jobs);
  }

  /* ── drawing inspector: pan + zoom any [data-inspect] ───── */
  function initInspector() {
    var v = document.createElement('div');
    v.className = 'viewer'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true'); v.setAttribute('aria-label', 'Drawing viewer');
    v.innerHTML = '<div class="viewer-stage"></div><div class="viewer-ui"><span class="vt"></span><span class="vz"><button type="button" data-z="-1">&minus;</button><button type="button" data-z="0">Fit</button><button type="button" data-z="1">+</button><button type="button" class="vx">Close &times;</button></span></div>';
    document.body.appendChild(v);
    var stage = v.firstChild, title = v.querySelector('.vt');
    var s = 1, tx = 0, ty = 0, w = 0, h = 0, fitS = 1, last = null;
    function apply() { stage.style.transform = 'translate3d(' + tx + 'px,' + ty + 'px,0) scale(' + s + ')'; }
    function fit() {
      fitS = Math.min(innerWidth * .94 / w, (innerHeight - 80) * .94 / h);
      s = fitS; tx = (innerWidth - w * s) / 2; ty = (innerHeight - 60 - h * s) / 2; apply();
    }
    function zoomAt(f, cx, cy) {
      var ns = Math.max(fitS * .6, Math.min(fitS * 14, s * f));
      tx = cx - (cx - tx) * (ns / s); ty = cy - (cy - ty) * (ns / s); s = ns; apply();
    }
    function open(src) {
      var node = src.querySelector('svg,img');
      if (!node) return;
      var r = node.getBoundingClientRect();
      var clone = node.cloneNode(true);
      clone.removeAttribute('style'); clone.removeAttribute('class');
      if (clone.tagName.toLowerCase() === 'svg') clone.setAttribute('class', node.getAttribute('class') || '');
      stage.innerHTML = ''; stage.appendChild(clone);
      w = 1600; h = w * (r.height / r.width);
      stage.style.width = w + 'px'; stage.style.height = h + 'px';
      title.textContent = src.dataset.inspect || '';
      var cs = getComputedStyle(src);
      v.style.setProperty('--v-bg', src.dataset.inspectBg || cs.getPropertyValue('--sheet-bg') || '#f2ede3');
      v.style.setProperty('--v-fg', src.dataset.inspectFg || '#1e1b18');
      v.classList.add('is-open'); fit();
      if (Site.lenis) Site.lenis.stop();
      document.body.style.overflow = 'hidden';
      v.querySelector('.vx').focus();
    }
    function close() { v.classList.remove('is-open'); stage.innerHTML = ''; if (Site.lenis) Site.lenis.start(); document.body.style.overflow = ''; if (last) last.focus(); }
    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-inspect]');
      if (t && !e.target.closest('button,a,[data-noinspect]')) { last = t; open(t); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && v.classList.contains('is-open')) close();
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[data-inspect]')) { e.preventDefault(); last = e.target; open(e.target); }
    });
    v.querySelector('.vx').addEventListener('click', close);
    v.querySelectorAll('[data-z]').forEach(function (b) {
      b.addEventListener('click', function () { var z = +b.dataset.z; if (!z) fit(); else zoomAt(z > 0 ? 1.5 : 1 / 1.5, innerWidth / 2, innerHeight / 2); });
    });
    v.addEventListener('wheel', function (e) { e.preventDefault(); zoomAt(Math.exp(-e.deltaY * .0016), e.clientX, e.clientY); }, { passive: false });
    var pts = {}, pd = 0;
    v.addEventListener('pointerdown', function (e) { if (e.target.closest('button')) return; v.setPointerCapture(e.pointerId); pts[e.pointerId] = { x: e.clientX, y: e.clientY }; v.classList.add('is-drag'); });
    v.addEventListener('pointermove', function (e) {
      var p = pts[e.pointerId]; if (!p) return;
      var ids = Object.keys(pts);
      if (ids.length === 2) {
        var o = pts[ids[0] == e.pointerId ? ids[1] : ids[0]];
        var d = Math.hypot(e.clientX - o.x, e.clientY - o.y);
        if (pd) zoomAt(d / pd, (e.clientX + o.x) / 2, (e.clientY + o.y) / 2);
        pd = d;
      } else { tx += e.clientX - p.x; ty += e.clientY - p.y; apply(); }
      p.x = e.clientX; p.y = e.clientY;
    });
    var up = function (e) { delete pts[e.pointerId]; pd = 0; if (!Object.keys(pts).length) v.classList.remove('is-drag'); };
    v.addEventListener('pointerup', up); v.addEventListener('pointercancel', up);
    addEventListener('resize', function () { if (v.classList.contains('is-open')) fit(); });
    document.querySelectorAll('[data-inspect]').forEach(function (el) {
      el.classList.add('inspect'); el.setAttribute('tabindex', '0');
      if (!el.dataset.cursor) el.dataset.cursor = 'Inspect';
    });
  }

  /* ── 3D viewer: opt-in, disposed when it leaves the screen ── */
  function initModel() {
    var host = document.querySelector('.model[data-model]');
    if (!host) return;
    var THREE_SRC = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
    var BASE = 'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/';
    var DRACO = BASE + 'libs/draco/gltf/';
    var DEPS = ['controls/OrbitControls.js', 'loaders/DRACOLoader.js', 'loaders/GLTFLoader.js'];
    function script(src) { return new Promise(function (res, rej) { var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = function () { rej(new Error(src)); }; document.head.appendChild(s); }); }
    var booted = null;
    function boot() { if (!booted) booted = script(THREE_SRC).then(function () { return DEPS.reduce(function (p, d) { return p.then(function () { return script(BASE + d); }); }, Promise.resolve()); }); return booted; }
    var btn = host.querySelector('.model-btn'), note = host.querySelector('.model-note'), canvas = host.querySelector('canvas'), state = null;
    var tint = host.dataset.tint || '#8d8d8a', clear = host.dataset.clear || '#151514';
    function teardown() {
      if (!state) return;
      cancelAnimationFrame(state.raf); state.controls.dispose();
      state.scene.traverse(function (o) { if ((o.isMesh || o.isLineSegments) && o.geometry) { o.geometry.dispose(); (Array.isArray(o.material) ? o.material : [o.material]).forEach(function (m) { m && m.dispose(); }); } });
      state.renderer.dispose(); state = null;
      canvas.style.display = 'none'; note.style.display = 'none'; btn.style.display = ''; btn.textContent = 'View 3D model';
      var vb = host.querySelector('.model-views'); if (vb) vb.style.display = 'none';
    }
    /* what each model is made of, where the sun stands, and the places to stand */
    var KITS = {
      garden: {
        sun: [.95, .62, .3],
        skin: function (n) {
          if (/glass/i.test(n)) return 'glass';
          if (/aluminum/i.test(n)) return [0x24211e, .45, .5];
          if (/roof/i.test(n)) return [0x8a6642, .8, 0];
          if (/floor/i.test(n)) return [0xb08a62, .7, 0];
          if (/leather|linen/i.test(n)) return [0xd8d0c2, .95, 0];
          if (/rattan/i.test(n)) return [0xb8986a, .9, 0];
          if (/birch/i.test(n)) return [0x5a4632, .9, 0];
          if (/cappuccino/i.test(n)) return [0x8d7158, .4, 0];
          if (/pewter|coffee|rubber|metal/i.test(n)) return [0x34302c, .45, .55];
          return [0xc49a68, .78, 0];                      // timber walls
        },
        views: [{ n: 'Exterior' }, { n: 'Interior', at: [-26.3, 5.3, -4.4], to: [-19.4, 4.2, -11.2], fov: 62 }]
      },
      meditation: {
        sun: [.28, .92, .22],
        skin: function (n) {
          if (/glass|glaz/i.test(n)) return 'glass';
          if (/pedastal|pedestal/i.test(n)) return [0x8a5a32, .7, 0];
          if (/stair|landing|stringer|run|tread/i.test(n)) return [0x6b4e36, .75, 0];
          if (/railing|handrail/i.test(n)) return [0x2b2927, .5, .4];
          if (/floor/i.test(n)) return [0x7b6a58, .8, 0];
          if (/sink/i.test(n)) return [0xcfcac0, .5, 0];
          if (/door/i.test(n)) return [0x3a3531, .6, .2];
          if (/roof/i.test(n)) return [0x3b3936, .9, 0];
          return [0x4a4641, .92, 0];                      // the black walls, lifted enough to read
        },
        lamp: [.62, .8, .6],
        views: [{ n: 'Exterior' }, { n: 'Interior', frac: [.62, .2, .26], look: [.62, .62, .85], fov: 68 }]
      },
      bay: {                                               // metres; carries its own materials from the Blender file
        sun: [.42, .8, .5], own: true, lift: 1.2, key: 1.75,
        views: [{ n: 'Exterior', at: [36, 21, 37], to: [2.5, 2.5, -2], fov: 40, outside: true },
          { n: 'Roof', at: [9.4, 8.05, .4], to: [-4, 3.4, -7], fov: 72 },
          { n: 'Lobby', at: [10.4, 1.62, 4.2], to: [-2, 2.3, -6], fov: 70 },
          { n: 'Theatre', at: [3.77, -1.83, 9.84], to: [2.71, -4.6, -6.53], fov: 72, lamp: [3.07, -1.9, -1.04], glow: 1.6 }]
      },
      o1: {
        sun: [.5, .8, .45],
        views: [{ n: 'From above' }, { n: 'Seated', at: [0, .3, 2.35], to: [0, .15, -2.6], fov: 62 }]
      }
    };

    /* O1 is small enough to build from its own dimensions (metres): no file to load */
    function buildO1() {
      var g = new THREE.Group(), M = function (c, r) { var m = new THREE.MeshStandardMaterial({ color: c, roughness: r == null ? .85 : r, metalness: 0 }); m.color.convertSRGBToLinear(); return m; };
      var FLOOR = -.952, SEAT = -.457, R1 = 2.008, R2 = 2.643, R3 = 2.854;
      function lathe(pts, mat) { var m = new THREE.Mesh(new THREE.LatheGeometry(pts.map(function (q) { return new THREE.Vector2(q[0], q[1]); }), 96), mat); m.material.side = THREE.DoubleSide; g.add(m); return m; }
      lathe([[0, FLOOR - .02], [R1, FLOOR - .02]], M(0x77736c, .95));                                   // the bed under the pebbles
      lathe([[R1, FLOOR - .02], [R1, SEAT], [R2, SEAT]], M(0xcfc8ba, .8));                             // seat
      lathe([[R2, SEAT], [R2, 0], [R3, 0]], M(0xb7b0a2, .85));                                         // block backrest
      lathe([[R3, 0], [R3 + .32, .03], [R3 + .34, 0]], M(0x9a5b3e, .8));                               // brick ring
      lathe([[R3 + .34, 0], [14, 0]], M(0x2f5220, 1));                                                  // lawn
      // pebbles
      var pg = new THREE.IcosahedronGeometry(.055, 0), pm = M(0x8b877f, .9), peb = new THREE.InstancedMesh(pg, pm, 900), d = new THREE.Object3D(), seed = 7;
      function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
      for (var i = 0; i < 900; i++) { var rr = Math.sqrt(rnd()) * (R1 - .06), th = rnd() * Math.PI * 2, sc = .6 + rnd() * .9; d.position.set(Math.cos(th) * rr, FLOOR + .01, Math.sin(th) * rr); d.scale.set(sc, sc * .55, sc); d.rotation.set(0, rnd() * 3, 0); d.updateMatrix(); peb.setMatrixAt(i, d.matrix); }
      g.add(peb);
      // steps on the south side, 2216 wide, 280 treads, cut through the seat and the backrest
      var sm = M(0xc3bcae, .85);
      for (var k = 1; k <= 5; k++) { var top = FLOOR + k * (-FLOOR / 5), z0 = R3 + .34 - (5 - k + 1) * .28, hgt = top - FLOOR + .02; var st = new THREE.Mesh(new THREE.BoxGeometry(2.216, hgt, .28 + (k === 5 ? .1 : 0)), sm); st.position.set(0, FLOOR - .02 + hgt / 2, z0 + .14); g.add(st); }
      // pavers on the approach: 915 with 610 gaps
      for (var q = 0; q < 3; q++) { var pv = new THREE.Mesh(new THREE.BoxGeometry(1.5, .05, .915), M(0xbdb7aa, .9)); pv.position.set(0, .01, R3 + .34 + .5 + .457 + q * 1.525); g.add(pv); }
      // one person on the seat, for scale
      var skin = M(0xe9e4dc, .9), body = new THREE.Group();
      var torso = new THREE.Mesh(new THREE.CylinderGeometry(.16, .19, .56, 16), skin); torso.position.y = .28; body.add(torso);
      var head = new THREE.Mesh(new THREE.SphereGeometry(.11, 20, 14), skin); head.position.y = .72; body.add(head);
      var legs = new THREE.Mesh(new THREE.BoxGeometry(.34, .14, .46), skin); legs.position.set(0, .05, .23); body.add(legs);
      var shin = new THREE.Mesh(new THREE.BoxGeometry(.34, .44, .13), skin); shin.position.set(0, -.2, .44); body.add(shin);
      body.position.set(-1.35, SEAT, -1.9); body.rotation.y = Math.atan2(1.35, 1.9); g.add(body);
      return g;
    }

    function start() {
      var w = host.clientWidth, h = host.clientHeight, kit = KITS[host.dataset.kit] || {};
      var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(w, h, false);
      renderer.setClearColor(new THREE.Color(clear), 1); renderer.outputEncoding = THREE.sRGBEncoding;
      renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
      renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      var scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(40, w / h, .01, 2000);
      var hemi = new THREE.HemisphereLight(0xffffff, 0x8a8478, .5); scene.add(hemi);
      var key = new THREE.DirectionalLight(0xfff1dc, 2.1); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0004; key.shadow.normalBias = .02; scene.add(key); scene.add(key.target);
      var fil = new THREE.DirectionalLight(0xdfe8ff, .25); fil.position.set(-9, 3, -5); scene.add(fil);
      var controls = new THREE.OrbitControls(camera, canvas); controls.enableDamping = true; controls.dampingFactor = .055; controls.screenSpacePanning = true;
      state = { renderer: renderer, scene: scene, camera: camera, controls: controls, raf: 0 };

      function stage(model) {
        if (!state) return;
        // never show modelling leftovers: default primitives the exporter kept
        var junk = [];
        model.traverse(function (c) { if (c !== model && /^(cube|sphere|icosphere|uv ?sphere|cylinder|plane|cone|torus|suzanne)(\.\d+)?$/i.test(c.name || '')) junk.push(c); });
        junk.forEach(function (c) { c.parent && c.parent.remove(c); });
        // materials by what each part is; glass stays see-through; hard edges drawn in lightly
        var edges = [], made = {};
        function mat(spec) {
          var k = String(spec); if (made[k]) return made[k];
          var m = spec === 'glass' ? new THREE.MeshStandardMaterial({ color: 0xbfd6dc, transparent: true, opacity: .22, depthWrite: false, roughness: .08, metalness: 0 })
            : new THREE.MeshStandardMaterial({ color: spec[0], roughness: spec[1], metalness: spec[2] });
          m.color.convertSRGBToLinear(); m.userData.glass = spec === 'glass'; return (made[k] = m);
        }
        model.traverse(function (c) {
          if (!c.isMesh) return;
          if (kit.skin) {
            var own = (c.name || '') + ' ' + ((c.parent && c.parent.name) || '');
            if (Array.isArray(c.material)) c.material = c.material.map(function (m) { return mat(kit.skin((m && m.name) || own)); });
            else c.material = mat(kit.skin(((c.material && c.material.name) && c.material.name !== 'Material' ? c.material.name : own)));
          }
          if (kit.own) (Array.isArray(c.material) ? c.material : [c.material]).forEach(function (m) {
            if (!m || m.userData.seen) return; m.userData.seen = true;
            if (m.transparent || m.opacity < 1) { m.userData.glass = true; m.depthWrite = false; m.opacity = .2; m.roughness = .08; }
            else if (kit.lift) { m.color.multiplyScalar(kit.lift); m.metalness = Math.min(m.metalness, .4); }
          });
          var glass = (Array.isArray(c.material) ? c.material : [c.material]).some(function (m) { return m && m.userData.glass; });
          c.castShadow = !glass; c.receiveShadow = !glass;
          if (!glass && c.geometry && !c.isInstancedMesh && kit.skin) edges.push(c);
        });
        var lineMat = new THREE.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: .16 });
        edges.forEach(function (c) { c.add(new THREE.LineSegments(new THREE.EdgesGeometry(c.geometry, 35), lineMat)); });
        scene.add(model);
        var box = new THREE.Box3().setFromObject(model), ctr = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3());
        var md = Math.max(size.x, size.y, size.z) || 1, dist = (md * .5) / Math.tan((camera.fov * Math.PI / 180) * .5) * 2;
        // ground to catch the shadow, where the model has none of its own
        if (kit.skin) { var gr = new THREE.Mesh(new THREE.CircleGeometry(md * 3, 64), new THREE.ShadowMaterial({ opacity: .28 })); gr.rotation.x = -Math.PI / 2; gr.position.set(ctr.x, box.min.y + md * .001, ctr.z); gr.receiveShadow = true; scene.add(gr); }
        if (kit.key) key.intensity = kit.key;
        var sd = new THREE.Vector3().fromArray(kit.sun || [.5, .8, .45]).normalize();
        key.position.copy(ctr).addScaledVector(sd, md * 2.2); key.target.position.copy(ctr);
        var sc = key.shadow.camera; sc.left = -md * .9; sc.right = md * .9; sc.top = md * .9; sc.bottom = -md * .9; sc.near = md * .2; sc.far = md * 5; sc.updateProjectionMatrix();
        camera.near = md / 400; camera.far = md * 100;
        var out = { at: [ctr.x + dist * .55, ctr.y + dist * .42, ctr.z + dist * .72], to: [ctr.x, ctr.y, ctr.z], fov: 40, outside: true };
        if (host.dataset.kit === 'o1') out = { at: [ctr.x + 6.4, 5.2, ctr.z + 8.2], to: [0, -.3, 0], fov: 40, outside: true };
        var views = (kit.views || [{ n: 'Exterior' }]).map(function (v) {
          if (v.frac) return { n: v.n, fov: v.fov, at: [box.min.x + size.x * v.frac[0], box.min.y + size.y * v.frac[1], box.min.z + size.z * v.frac[2]], to: [box.min.x + size.x * v.look[0], box.min.y + size.y * v.look[1], box.min.z + size.z * v.look[2]] };
          return v.at ? v : { n: v.n, at: out.at, to: out.to, fov: out.fov, outside: true };
        });
        var vlamp = null; if (views.some(function (v) { return v.lamp; })) { vlamp = new THREE.PointLight(0xffe2bd, 0, md * .9, 1.2); scene.add(vlamp); }
        var lamp = null; if (kit.lamp) { lamp = new THREE.PointLight(0xffd9a8, 0, md * 1.6, 1.4); lamp.position.set(box.min.x + size.x * kit.lamp[0], box.min.y + size.y * kit.lamp[1], box.min.z + size.z * kit.lamp[2]); scene.add(lamp); }
        state.box = box; state.views = views;
        var fly = 0;
        function go(v, instant) {
          var p0 = camera.position.clone(), t0 = controls.target.clone(), f0 = camera.fov, p1 = new THREE.Vector3().fromArray(v.at), t1 = new THREE.Vector3().fromArray(v.to);
          // inside, the pivot sits just ahead of the eye, so dragging looks around the room
          if (!v.outside) t1 = p1.clone().add(t1.sub(p1).normalize().multiplyScalar(md * .02));
          controls.minDistance = 0; controls.maxDistance = Infinity;
          var s0 = performance.now(), dur = instant ? 0 : 1100; cancelAnimationFrame(fly);
          (function tick(t) {
            var k = dur ? Math.min(1, (t - s0) / dur) : 1, e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
            camera.position.lerpVectors(p0, p1, e); controls.target.lerpVectors(t0, t1, e); camera.fov = f0 + ((v.fov || 40) - f0) * e; camera.updateProjectionMatrix();
            if (k < 1) fly = requestAnimationFrame(tick);
            else { controls.minDistance = v.outside ? md * .3 : md * .005; controls.maxDistance = v.outside ? md * 12 : md * .06; controls.enablePan = !!v.outside; hemi.intensity = v.outside ? .5 : .8; if (lamp) lamp.intensity = v.outside ? 0 : 2.2; if (vlamp) { vlamp.intensity = v.lamp ? v.glow || 1.5 : 0; if (v.lamp) vlamp.position.fromArray(v.lamp); } controls.maxPolarAngle = v.outside && kit.own ? Math.PI / 2 - .04 : Math.PI; }
          })(s0);
          if (bar) [].forEach.call(bar.children, function (b) { b.classList.toggle('on', b.textContent === v.n); });
        }
        var bar = host.querySelector('.model-views');
        if (views.length > 1) {
          if (!bar) { bar = document.createElement('div'); bar.className = 'model-views'; host.appendChild(bar); }
          bar.innerHTML = ''; bar.style.display = '';
          views.forEach(function (v) { var bt = document.createElement('button'); bt.type = 'button'; bt.textContent = v.n; bt.addEventListener('click', function () { go(v); }); bar.appendChild(bt); });
        }
        go(views[0], true); controls.update();
        btn.style.display = 'none'; canvas.style.display = 'block'; note.style.display = 'block';
        (function loop() { if (!state) return; state.raf = requestAnimationFrame(loop); controls.update(); renderer.render(scene, camera); })();
      }

      var src = host.dataset.model;
      if (src.indexOf('builtin:o1') === 0) { stage(buildO1()); return; }
      var draco = new THREE.DRACOLoader(); draco.setDecoderPath(DRACO);
      var loader = new THREE.GLTFLoader(); loader.setDRACOLoader(draco);
      loader.load(src, function (gltf) { stage(gltf.scene); }, null, function () { btn.disabled = true; btn.textContent = 'Model unavailable'; state = null; });
    }
    btn.addEventListener('click', function () { if (state) return; btn.textContent = 'Loading…'; boot().then(start).catch(function () { btn.disabled = true; btn.textContent = 'Model unavailable'; }); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { en.forEach(function (e) { if (!e.isIntersecting) teardown(); }); }, { threshold: 0 }).observe(host);
    addEventListener('resize', function () { if (!state) return; var w = host.clientWidth, h = host.clientHeight; state.renderer.setSize(w, h, false); state.camera.aspect = w / h; state.camera.updateProjectionMatrix(); });
  }

  /* ── boot ─────────────────────────────────────────────────── */
  function boot() {
    initTransitions();
    initScroll();
    initNav();
    initCursor();
    initMarks();
    initLetters();
    initLines();
    initReveal();
    initCounts();
    initModel();
    initSVG().then(function () {
      initInspector();
      initScrub();
      booted = true;
      queue.forEach(function (fn) { try { fn(Site); } catch (e) { console.error(e); } });
      if (hasGSAP) { ScrollTrigger.refresh(); }
      (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () { if (hasGSAP) ScrollTrigger.refresh(); });
    });
  }
  // page scripts load after this one (all deferred): boot once they have queued
  if (document.readyState === 'complete') boot(); else document.addEventListener('DOMContentLoaded', boot);
})();
