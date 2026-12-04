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
    document.querySelectorAll('[data-zoom]').forEach(function (m) {
      var img = m.querySelector('img,video');
      if (!img) return;
      var from = parseFloat(m.dataset.zoom) || 1.18;
      gsap.fromTo(img, { scale: from }, { scale: 1, ease: 'none', scrollTrigger: { trigger: m, start: 'top bottom', end: 'bottom top', scrub: 1 } });
    });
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
      state.scene.traverse(function (o) { if (o.isMesh || o.isLineSegments) { o.geometry.dispose(); (Array.isArray(o.material) ? o.material : [o.material]).forEach(function (m) { m && m.dispose(); }); } });
      state.renderer.dispose(); state = null;
      canvas.style.display = 'none'; note.style.display = 'none'; btn.style.display = ''; btn.textContent = 'View 3D model';
    }
    function start() {
      var w = host.clientWidth, h = host.clientHeight;
      var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(w, h, false);
      renderer.setClearColor(new THREE.Color(clear), 1); renderer.outputEncoding = THREE.sRGBEncoding;
      var scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(40, w / h, .01, 2000);
      scene.add(new THREE.HemisphereLight(0xffffff, new THREE.Color(clear).multiplyScalar(2.2), .55));
      var key = new THREE.DirectionalLight(0xfff4e6, .95); key.position.set(7, 11, 6); scene.add(key);
      var fil = new THREE.DirectionalLight(0xdfe8ff, .22); fil.position.set(-9, 3, -5); scene.add(fil);
      var controls = new THREE.OrbitControls(camera, canvas); controls.enableDamping = true; controls.dampingFactor = .055; controls.screenSpacePanning = true;
      state = { renderer: renderer, scene: scene, camera: camera, controls: controls, raf: 0 };
      var draco = new THREE.DRACOLoader(); draco.setDecoderPath(DRACO);
      var loader = new THREE.GLTFLoader(); loader.setDRACOLoader(draco);
      loader.load(host.dataset.model, function (gltf) {
        var model = gltf.scene;
        // never show modelling leftovers: default primitives the exporter kept
        var junk = [];
        model.traverse(function (c) { if (c !== model && /^(cube|sphere|icosphere|uv ?sphere|cylinder|plane|cone|torus|suzanne)(\.\d+)?$/i.test(c.name || '')) junk.push(c); });
        junk.forEach(function (c) { c.parent && c.parent.remove(c); });
        // a card model: one matte tint, glass kept see-through, hard edges drawn in
        var edges = [];
        model.traverse(function (c) {
          if (!c.isMesh) return;
          var glass = false;
          (Array.isArray(c.material) ? c.material : [c.material]).forEach(function (m) {
            if (!m) return;
            if (/glass|glaz/i.test(m.name || '')) { glass = true; m.color && m.color.set(clear).offsetHSL(0, 0, .18); m.transparent = true; m.opacity = .35; m.depthWrite = false; m.metalness = 0; m.roughness = .1; }
            else if (!m.map && m.color) { m.color.set(tint); m.roughness = .82; m.metalness = 0; }
            m.needsUpdate = true;
          });
          if (!glass && c.geometry) edges.push(c);
        });
        var lineMat = new THREE.LineBasicMaterial({ color: new THREE.Color(clear).multiplyScalar(.6), transparent: true, opacity: .55 });
        edges.forEach(function (c) { var l = new THREE.LineSegments(new THREE.EdgesGeometry(c.geometry, 35), lineMat); c.add(l); });
        scene.add(model);
        var box = new THREE.Box3().setFromObject(model), ctr = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3());
        var md = Math.max(size.x, size.y, size.z) || 1, dist = (md * .5) / Math.tan((camera.fov * Math.PI / 180) * .5) * 2;
        camera.position.set(ctr.x + dist * .55, ctr.y + dist * .42, ctr.z + dist * .72); camera.near = md / 200; camera.far = md * 100; camera.updateProjectionMatrix();
        controls.target.copy(ctr); controls.minDistance = md * .3; controls.maxDistance = md * 12; controls.update();
        btn.style.display = 'none'; canvas.style.display = 'block'; note.style.display = 'block';
        (function loop() { if (!state) return; state.raf = requestAnimationFrame(loop); controls.update(); renderer.render(scene, camera); })();
      }, null, function () { btn.disabled = true; btn.textContent = 'Model unavailable'; state = null; });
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
