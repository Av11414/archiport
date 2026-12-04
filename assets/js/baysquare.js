/* ─────────────────────────────────────────────────────────────
   Bay Square — the page's own beats.
   Every scrubbed beat is a pure function of scroll progress, so it
   runs backwards when you scroll back and holds when you stop.
   ───────────────────────────────────────────────────────────── */
(function () {
  'use strict';
  var BLUE = '#2c46bf', INK = '#1e1b18', TERRA = '#b04a33', GREEN = '#55704c';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }

  /* pinned scrub helper: calls fn(progress 0..1) */
  function scrub(trigger, fn, opts) {
    opts = opts || {};
    if (!window.ScrollTrigger || Site.rm) { fn(opts.rmAt == null ? 1 : opts.rmAt); return; }
    ScrollTrigger.create({ trigger: trigger, start: opts.start || 'top top', end: opts.end || 'bottom bottom', scrub: opts.scrub == null ? true : opts.scrub, onUpdate: function (s) { fn(s.progress); }, onRefresh: function (s) { fn(s.progress); } });
    fn(0);
  }
  function stepper(items, i) { items.forEach(function (n, k) { n.classList.toggle('is-on', k === i); }); }

  Site.ready(function () {
    hero(); rail(); river(); boat(); alone(); passing(); sun(); venn(); massing(); states(); rings(); levels(); axo(); plans(); sectionTools(); day(); walk();
  });

  /* ── hero: the render opens out of its corner ─────────────── */
  function hero() {
    var h = $('.bs-hero'); if (!h) return;
    var frame = $('.bs-frame', h), img = $('img', frame), copy = $('.bs-frame-copy', h), title = $('.bs-title-wrap', h), meta = $('.bs-hero-meta', h);
    var path = $('.thread-m', h), L = path.getTotalLength();
    path.style.strokeDasharray = L; path.style.strokeDashoffset = L;
    if (!Site.rm && window.gsap) gsap.to(path, { strokeDashoffset: 0, duration: 2.6, ease: 'power2.inOut', delay: .3 });
    else path.style.strokeDashoffset = 0;
    if (window.gsap && !Site.rm) gsap.from('.bs-title', { yPercent: 30, opacity: 0, duration: 1.6, ease: 'power4.out', delay: .15 });
    scrub(h, function (p) {
      var e = ease(clamp(p / .72, 0, 1));
      var S = innerWidth < 720 ? [11, 6, 73, 46] : [66, 5, 15, 64];
      var t = lerp(S[0], 0, e), r = lerp(S[1], 0, e), b = lerp(S[2], 0, e), l = lerp(S[3], 0, e);
      frame.style.clipPath = 'inset(' + t + '% ' + r + '% ' + b + '% ' + l + '% round ' + lerp(2, 0, e) + 'px)';
      img.style.transform = 'scale(' + lerp(1.35, 1.04, e) + ')';
      title.style.transform = 'translate3d(0,' + (-e * 12) + 'vh,0)';
      title.style.opacity = 1 - clamp((p - .35) / .3, 0, 1);
      meta.style.opacity = 1 - clamp(p / .25, 0, 1);
      var c = clamp((p - .74) / .16, 0, 1);
      copy.style.opacity = c; copy.style.transform = 'translate3d(0,' + (1 - c) * 30 + 'px,0)';
    }, { rmAt: 1 });
  }

  /* ── the thread rail ─────────────────────────────────────── */
  function rail() {
    var r = $('.rail'); if (!r) return;
    var fill = $('.rail-fill', r), links = $$('a', r), chs = links.map(function (a) { return document.getElementById(a.dataset.ch); });
    function place() {
      var H = document.documentElement.scrollHeight - innerHeight;
      links.forEach(function (a, i) { a.style.top = (clamp(chs[i].offsetTop / H, 0, 1) * 100) + '%'; });
    }
    function on() {
      var H = document.documentElement.scrollHeight - innerHeight, p = scrollY / H;
      fill.style.transform = 'scaleY(' + p + ')';
      r.classList.toggle('is-on', scrollY > innerHeight * 1.6);
      var cur = -1;
      chs.forEach(function (c, i) { if (c.getBoundingClientRect().top < innerHeight * .5) cur = i; });
      links.forEach(function (a, i) { a.classList.toggle('is-on', i === cur); });
    }
    place(); on();
    addEventListener('scroll', on, { passive: true });
    addEventListener('resize', place);
    if (window.ScrollTrigger) ScrollTrigger.addEventListener('refresh', place);
  }

  /* ── River Street: where people stayed, drawn live in plan ─────
     Scroll walks the three zones; each zone's people arrive as it is
     read. The water, the fountain and the passers-by keep moving. */
  function river() {
    var s = $('[data-river]'); if (!s) return;
    var steps = $$('.river-step', s), cv = $('.river-media canvas', s); if (!cv) return;
    var ctx = cv.getContext('2d'), P = pen(ctx), R = rng(1409), TAU = Math.PI * 2, UP = -Math.PI / 2;
    // average evening, 14–18 Sept after 5:30pm: 4.3 / 7.3 / 22.7 people staying
    var Z = [
      { n: 4, d: [0, 28], name: 'ZONE A · QUAY EDGE · 0–28 FT', act: ['W', 'C', 'X', 'W'] },
      { n: 7, d: [28, 45], name: 'ZONE B · MID PLAZA · 28–45 FT', act: ['T', 'W', 'P', 'C', 'T', 'W', 'P'] },
      { n: 23, d: [45, 71], name: 'ZONE C · TREE LINE · 45–71 FT', act: ['T/W', 'T', 'W', 'T/W', 'Z', 'T', 'G', 'W'] }
    ];
    var trees = [], benches = [], i, k;
    for (i = 0; i < 9; i++) trees.push(oak(R, (i + .3 + R() * .4) / 9));
    for (i = 0; i < 7; i++) benches.push((i + .5) / 7 + (R() - .5) * .04);
    var people = [];
    Z.forEach(function (z, zi) {
      for (k = 0; k < z.n; k++) {
        var o = { zone: zi, k: k, act: z.act[k % z.act.length], cam: zi === 0 && k === 1, j: R(), ph: R() * TAU };
        if (zi === 2) { var bn = benches[k % benches.length]; o.u = bn + (R() - .5) * .07; o.v = .32 + R() * .5; o.face = UP + (R() - .5) * 1.4; }
        else { o.u = .14 + R() * .8; o.v = zi === 0 ? .2 + R() * .45 : .15 + R() * .7; o.face = UP + (R() - .5) * (zi ? 2.4 : .7); }
        people.push(o);
      }
    });
    var passers = []; for (i = 0; i < 11; i++) passers.push({ u: R(), lane: i < 4 ? 0 : i < 8 ? 1 : 3, v: R(), sp: .5 + R() * .5, dir: R() < .5 ? -1 : 1, ph: R() * TAU });
    var W, H, dpr, prog = 0, hl = [1, 0, 0], live = false, t0 = performance.now();
    function size() { dpr = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; draw(); }
    function geo() {
      var top = 0, q = H * .2, c = H * .87, ft = (c - q) / 71;
      return { top: top, q: q, ft: ft, y: function (f) { return q + f * ft; }, c: c };
    }
    function reveal(zi) { var r = [[0, .22], [.36, .58], [.69, .92]][zi]; return clamp((prog - r[0]) / (r[1] - r[0]), 0, 1); }
    function label(txt, x, y, col, align) {
      ctx.textAlign = align || 'left'; ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(242,237,227,.92)'; ctx.lineWidth = 4; ctx.strokeText(txt, x, y);
      ctx.fillStyle = col; ctx.fillText(txt, x, y); ctx.textAlign = 'left';
    }
    function draw() {
      if (!W) return;
      var g = geo(), t = (performance.now() - t0) / 1000, sz = clamp(g.ft * 2.5, 6, 13), small = W < 560;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // paper, water, quay
      ctx.fillStyle = '#f2ede3'; ctx.fillRect(0, 0, W, H);
      var wg = ctx.createLinearGradient(0, 0, 0, g.q); wg.addColorStop(0, '#93a9b2'); wg.addColorStop(1, '#c4d2d6');
      ctx.fillStyle = wg; ctx.fillRect(0, 0, W, g.q);
      ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 1;
      for (k = 0; k < 6; k++) { var yy = 8 + k * (g.q - 16) / 5, off = (t * (14 + k * 3) + k * 61) % 120; ctx.beginPath(); for (var x = -120 + off; x < W; x += 120) { ctx.moveTo(x, yy); ctx.lineTo(x + 34, yy); } ctx.stroke(); }
      ctx.fillStyle = '#efe9dd'; ctx.fillRect(0, g.q, W, g.c - g.q);
      // the zone being read, lit
      Z.forEach(function (z, zi) { if (hl[zi] > .01) { ctx.fillStyle = 'rgba(44,70,191,' + (.085 * hl[zi]).toFixed(3) + ')'; ctx.fillRect(0, g.y(z.d[0]), W, (z.d[1] - z.d[0]) * g.ft); } });
      ctx.strokeStyle = 'rgba(30,27,24,.05)'; ctx.beginPath(); for (var py = g.q + g.ft * 4; py < g.c; py += g.ft * 4) { ctx.moveTo(0, py); ctx.lineTo(W, py); } ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(0, g.q); ctx.lineTo(W, g.q); ctx.stroke();
      ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(0, g.q + g.ft * 1.4); ctx.lineTo(W, g.q + g.ft * 1.4); ctx.stroke();
      ctx.fillStyle = INK; for (x = 24; x < W; x += g.ft * 18) { ctx.beginPath(); ctx.arc(x, g.q + g.ft * .7, Math.max(1.6, g.ft * .35), 0, TAU); ctx.fill(); }
      ctx.setLineDash([3, 5]); ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(30,27,24,.45)';
      [28, 45].forEach(function (f) { ctx.beginPath(); ctx.moveTo(0, g.y(f)); ctx.lineTo(W, g.y(f)); ctx.stroke(); });
      ctx.setLineDash([]);
      // shopfronts
      ctx.fillStyle = '#c9c1b1'; ctx.fillRect(0, g.c, W, H - g.c);
      ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(0, g.c); ctx.lineTo(W, g.c); ctx.stroke();
      ctx.strokeStyle = 'rgba(30,27,24,.25)'; ctx.lineWidth = 1; ctx.beginPath(); for (x = 0; x < W; x += g.ft * 22) { ctx.moveTo(x, g.c); ctx.lineTo(x, H); } ctx.stroke();
      // the fountain, still running
      var fx = W * .055 + g.ft * 5, fy = g.y(45), fr = g.ft * 4.6;
      ctx.fillStyle = '#b9cad0'; ctx.strokeStyle = INK; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(fx, fy, fr, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.lineWidth = .8; ctx.beginPath(); ctx.arc(fx, fy, fr * .8, 0, TAU); ctx.stroke();
      for (k = 0; k < 3; k++) { var rp = ((t * .45 + k / 3) % 1); ctx.strokeStyle = 'rgba(255,255,255,' + (.8 * (1 - rp)).toFixed(3) + ')'; ctx.beginPath(); ctx.arc(fx, fy, fr * .75 * rp + 1, 0, TAU); ctx.stroke(); }
      // where people stayed: a warm field builds under them
      var placed = [];
      people.forEach(function (o) {
        var r = reveal(o.zone) * Z[o.zone].n - o.k, a = clamp(r, 0, 1); if (a <= 0) return;
        var z = Z[o.zone], x = o.u * W, y = g.y(lerp(z.d[0] + (o.zone ? 2 : 3.5), z.d[1] - 2.5, o.v));
        if (o.zone === 2) y = g.y(lerp(52, 66, o.v));
        if (Math.hypot(x - fx, y - fy) < fr + sz * 1.4) x += fr * 2.4;
        placed.push({ o: o, x: x, y: y, a: a });
      });
      placed.forEach(function (q) {
        var rr = g.ft * (q.o.zone === 2 ? 9 : 7), hg = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, rr);
        hg.addColorStop(0, 'rgba(176,74,51,' + (.2 * q.a).toFixed(3) + ')'); hg.addColorStop(1, 'rgba(176,74,51,0)');
        ctx.fillStyle = hg; ctx.fillRect(q.x - rr, q.y - rr, rr * 2, rr * 2);
      });
      // benches under the trees
      ctx.fillStyle = '#8a7660'; ctx.strokeStyle = 'rgba(30,27,24,.6)'; ctx.lineWidth = .8;
      benches.forEach(function (b) { var bx = b * W, by = g.y(60); ctx.fillRect(bx - g.ft * 3, by - g.ft * .7, g.ft * 6, g.ft * 1.4); ctx.strokeRect(bx - g.ft * 3, by - g.ft * .7, g.ft * 6, g.ft * 1.4); });
      function who(q, alpha) {
        var e = 1 - Math.pow(1 - q.a, 3), look = q.o.face + Math.sin(t * .6 + q.o.ph) * .25;
        ctx.globalAlpha = alpha * e; P.person(q.x, q.y, look, sz * (.7 + .3 * e), BLUE, q.o.cam, 0); ctx.globalAlpha = 1;
        if (q.a < 1) { ctx.strokeStyle = 'rgba(44,70,191,' + (.7 * (1 - q.a)).toFixed(3) + ')'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(q.x, q.y, sz * (1 + q.a * 1.6), 0, TAU); ctx.stroke(); }
      }
      placed.forEach(function (q) { if (q.o.zone === 2) who(q, 1); });
      trees.forEach(function (tr) { P.tree(tr, tr.u * W, g.y(58 + tr.dy * 8), g.ft * 8.5 * tr.r); });
      placed.forEach(function (q) { if (q.o.zone === 2) who(q, .82); });
      // people passing through, never stopping
      passers.forEach(function (pp) {
        var y = pp.lane === 3 ? g.y(69) : g.y(pp.lane === 0 ? lerp(6, 24, pp.v) : lerp(31, 42, pp.v));
        var x = ((pp.u * W + pp.dir * t * pp.sp * g.ft * 3.2) % (W + 40) + W + 40) % (W + 40) - 20;
        P.person(x, y, pp.dir > 0 ? 0 : Math.PI, sz * .92, '#a39a8c', false, Math.sin(t * 5 * pp.sp + pp.ph));
      });
      placed.forEach(function (q) { if (q.o.zone < 2) who(q, 1); });
      // their activity, in the protocol's notation
      ctx.font = (small ? 8 : 9) + 'px Cousine, monospace';
      placed.forEach(function (q) { if (q.a > .6 && (!small || q.o.k % 2 === 0)) label(q.o.act, q.x + sz * 1.05, q.y - sz * .6, 'rgba(30,27,24,' + (.75 * (q.a - .6) / .4).toFixed(2) + ')'); });
      // zone names, the one being read in ink
      ctx.font = (small ? 8.5 : 10) + 'px Cousine, monospace';
      Z.forEach(function (z, zi) {
        var c = 'rgba(30,27,24,' + (.42 + .5 * hl[zi]).toFixed(2) + ')';
        label(small ? z.name.replace(/ · [A-Z ]+ · /, ' · ') : z.name, W - 12, g.y(z.d[0]) + (small ? 11 : 15), c, 'right');
      });
      ctx.font = (small ? 8.5 : 10) + 'px Cousine, monospace';
      label('SAVANNAH RIVER', 12, 18, 'rgba(30,27,24,.55)');
      label('SHOPS · RIVER ST', 12, g.c + (H - g.c) / 2 + 4, 'rgba(30,27,24,.6)');
    }
    function frame() {
      var cur = Math.min(2, Math.floor(prog * 3));
      for (var z = 0; z < 3; z++) hl[z] += ((z === cur ? 1 : 0) - hl[z]) * .12;
      draw();
      if (live) requestAnimationFrame(frame);
    }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { es.forEach(function (e) { var was = live; live = e.isIntersecting; if (live && !was) requestAnimationFrame(frame); }); }).observe(cv);
    else { live = true; requestAnimationFrame(frame); }
    size(); addEventListener('resize', size);
    if (document.fonts) document.fonts.ready.then(draw);
    scrub(s, function (p) { prog = p; stepper(steps, Math.min(2, Math.floor(p * 3))); if (!live) draw(); }, { rmAt: 1 });
  }

  /* ── plan figures shared by the River Street drawings ──────── */
  function oak(R, u) {
    var TAU = Math.PI * 2, lobes = 13 + Math.floor(R() * 6), pr = [], br = [], k;
    for (k = 0; k < lobes; k++) pr.push(.86 + R() * .14);
    for (k = 0; k < 6 + Math.floor(R() * 3); k++) br.push({ a: R() * TAU, l: .45 + R() * .3, f: (R() - .5) * .9 });
    return { u: u, r: .78 + R() * .34, dy: (R() - .5) * .25, rot: R() * TAU, pr: pr, br: br };
  }
  function pen(ctx) {
    var TAU = Math.PI * 2;
      // a person seen from above: shoulders, head, a phone held out when filming
      function person(x, y, ang, sz, fill, cam, walk) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(ang + Math.PI / 2);
        ctx.fillStyle = 'rgba(30,27,24,.14)'; ctx.beginPath(); ctx.ellipse(sz * .22, sz * .28, sz * .9, sz * .5, 0, 0, TAU); ctx.fill();
        if (walk) { ctx.fillStyle = 'rgba(30,27,24,.55)'; ctx.beginPath(); ctx.ellipse(-sz * .32, walk * sz * .38, sz * .16, sz * .26, 0, 0, TAU); ctx.ellipse(sz * .32, -walk * sz * .38, sz * .16, sz * .26, 0, 0, TAU); ctx.fill(); }
        ctx.fillStyle = fill; ctx.strokeStyle = 'rgba(30,27,24,.6)'; ctx.lineWidth = .8;
        ctx.beginPath(); ctx.ellipse(0, 0, sz * .9, sz * .46, 0, 0, TAU); ctx.fill(); ctx.stroke();
        if (cam) {
          ctx.strokeStyle = fill; ctx.lineWidth = sz * .2; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(-sz * .55, -sz * .1); ctx.lineTo(-sz * .18, -sz * .78); ctx.moveTo(sz * .55, -sz * .1); ctx.lineTo(sz * .18, -sz * .78); ctx.stroke();
          ctx.fillStyle = '#fbfaf6'; ctx.strokeStyle = INK; ctx.lineWidth = .7; ctx.fillRect(-sz * .26, -sz * 1.02, sz * .52, sz * .2); ctx.strokeRect(-sz * .26, -sz * 1.02, sz * .52, sz * .2);
        }
        // arms at the sides unless they are holding a phone
        if (!cam) { ctx.fillStyle = fill; ctx.strokeStyle = 'rgba(30,27,24,.6)'; ctx.lineWidth = .8; [-1, 1].forEach(function (sd) { ctx.beginPath(); ctx.ellipse(sd * sz * .9, sz * .04, sz * .17, sz * .3, 0, 0, TAU); ctx.fill(); ctx.stroke(); }); }
        ctx.fillStyle = '#4a3a2e'; ctx.strokeStyle = 'rgba(30,27,24,.9)'; ctx.lineWidth = .8;
        ctx.beginPath(); ctx.ellipse(0, -sz * .04, sz * .3, sz * .34, 0, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.beginPath(); ctx.arc(-sz * .08, -sz * .14, sz * .12, 0, TAU); ctx.fill();
        ctx.restore();
      }

      function tree(t, x, y, r) {
        var n = t.pr.length, i, a, pts = [];
        for (i = 0; i < n; i++) { a = t.rot + i / n * TAU; pts.push([Math.cos(a) * r * t.pr[i], Math.sin(a) * r * t.pr[i]]); }
        function canopy(ox, oy) {
          ctx.beginPath();
          for (i = 0; i < n; i++) {
            var p0 = pts[i], p1 = pts[(i + 1) % n], mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2, ml = Math.hypot(mx, my) || 1, bulge = 1.16;
            if (!i) ctx.moveTo(x + ox + p0[0], y + oy + p0[1]);
            ctx.quadraticCurveTo(x + ox + mx / ml * ml * bulge, y + oy + my / ml * ml * bulge, x + ox + p1[0], y + oy + p1[1]);
          }
          ctx.closePath();
        }
        ctx.fillStyle = 'rgba(52,62,40,.14)'; canopy(r * .16, r * .2); ctx.fill();
        var gr = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r * 1.1);
        gr.addColorStop(0, 'rgba(150,170,128,.62)'); gr.addColorStop(1, 'rgba(98,122,86,.62)');
        ctx.fillStyle = gr; ctx.strokeStyle = 'rgba(62,82,56,.7)'; ctx.lineWidth = 1; canopy(0, 0); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = 'rgba(58,72,48,.5)'; ctx.lineWidth = 1.1; ctx.lineCap = 'round';
        t.br.forEach(function (b) {
          var ex = x + Math.cos(b.a) * r * b.l, ey = y + Math.sin(b.a) * r * b.l;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(ex, ey);
          ctx.moveTo(x + (ex - x) * .55, y + (ey - y) * .55); ctx.lineTo(x + Math.cos(b.a + b.f) * r * (b.l + .12), y + Math.sin(b.a + b.f) * r * (b.l + .12));
          ctx.stroke();
        });
        ctx.fillStyle = '#5b4a3a'; ctx.beginPath(); ctx.arc(x, y, Math.max(2, r * .055), 0, TAU); ctx.fill();
      }

      return { person: person, tree: tree };
  }

  /* ── the boat at 6:22: River Street in plan, drawn from above ── */
  function boat() {
    var s = $('[data-boat]'); if (!s) return;
    var cv = $('canvas', s), ctx = cv.getContext('2d'), P = pen(ctx), person = P.person, tree = P.tree, clock = $('[data-clock]', s), edge = $('[data-edge]', s), caps = $$('.boat-cap p', s);
    var W, H, dpr, R = rng(622), TAU = Math.PI * 2, UP = -Math.PI / 2;
    // 37 people staying (the last count), spread by the zone shares 4.3 / 7.3 / 22.7
    var people = [];
    [[0, 4], [1, 7], [2, 26]].forEach(function (z) { for (var i = 0; i < z[1]; i++) people.push({ zone: z[0], u: R(), v: R(), j: R(), cam: R() < .7, delay: R(), face: UP + (R() - .5) * 2.6 }); });
    // live oaks along the shop side: a lobed canopy, its branches, its shadow
    var trees = []; for (var i = 0; i < 15; i++) trees.push(oak(R, (i + .25 + R() * .5) / 15));
    var passers = []; for (i = 0; i < 18; i++) passers.push({ u: R(), v: R(), sp: .35 + R() * .5, dir: R() < .5 ? -1 : 1, ph: R() * TAU });
    var deck = []; for (i = 0; i < 16; i++) deck.push(R());
    function size() { dpr = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; draw(last); }
    function geo() {
      var top = H * (W < 720 ? .32 : .27), waterH = H * .19, q = top + waterH, band = (H - q - H * .1);
      return { top: top, q: q, a: q + band * (28 / 71), b: q + band * (45 / 71), c: q + band, shops: q + band, ft: band / 71 };
    }
    var last = 0;

    // a Savannah paddlewheeler in plan, bow to the right
    function riverboat(cx, cy, L, Bm, m) {
      var x0 = cx - L / 2, x1 = cx + L / 2, hb = Bm / 2;
      // wake: two arms of a V and the churn behind the wheel
      ctx.save();
      var wk = ctx.createLinearGradient(x0 - L * 1.3, 0, x0, 0);
      wk.addColorStop(0, 'rgba(255,255,255,0)'); wk.addColorStop(1, 'rgba(255,255,255,.55)');
      ctx.strokeStyle = wk; ctx.lineWidth = 1.6;
      [-1, 1].forEach(function (sd) { ctx.beginPath(); ctx.moveTo(x0 + L * .1, cy + sd * hb); ctx.quadraticCurveTo(x0 - L * .5, cy + sd * hb * 1.7, x0 - L * 1.3, cy + sd * hb * 2.4); ctx.stroke(); });
      ctx.fillStyle = wk; ctx.beginPath(); ctx.moveTo(x0 - L * .06, cy - hb * .7); ctx.quadraticCurveTo(x0 - L * .6, cy - hb * 1.1, x0 - L * 1.1, cy - hb * .5); ctx.lineTo(x0 - L * 1.1, cy + hb * .5); ctx.quadraticCurveTo(x0 - L * .6, cy + hb * 1.1, x0 - L * .06, cy + hb * .7); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1;
      for (var k = 0; k < 10; k++) { var wx = x0 - L * .12 - ((k * 41 + m * 40) % (L * .9)), wy = cy + Math.sin(k * 2.1) * hb * .45; ctx.beginPath(); ctx.moveTo(wx - hb * .3, wy); ctx.quadraticCurveTo(wx, wy - hb * .12, wx + hb * .3, wy); ctx.stroke(); }
      ctx.restore();
      function hull(ox, oy, inset) {
        var a = x0 + inset + ox, b = x1 - inset + oy * 0 + ox, h = hb - inset;
        ctx.beginPath(); ctx.moveTo(a + h * .3, cy - h + oy); ctx.lineTo(b - L * .2, cy - h + oy);
        ctx.bezierCurveTo(b - L * .06, cy - h + oy, b, cy - h * .25 + oy, b, cy + oy);
        ctx.bezierCurveTo(b, cy + h * .25 + oy, b - L * .06, cy + h + oy, b - L * .2, cy + h + oy);
        ctx.lineTo(a + h * .3, cy + h + oy); ctx.quadraticCurveTo(a, cy + h + oy, a, cy + h * .7 + oy); ctx.lineTo(a, cy - h * .7 + oy); ctx.quadraticCurveTo(a, cy - h + oy, a + h * .3, cy - h + oy); ctx.closePath();
      }
      ctx.fillStyle = 'rgba(40,62,72,.22)'; hull(Bm * .18, Bm * .22, 0); ctx.fill();
      // stern wheel, red, with its paddles
      var ww = L * .09, wx0 = x0 - ww;
      ctx.fillStyle = '#a8432f'; ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.fillRect(wx0, cy - hb * .78, ww, hb * 1.56); ctx.strokeRect(wx0, cy - hb * .78, ww, hb * 1.56);
      ctx.strokeStyle = 'rgba(255,240,230,.55)'; ctx.lineWidth = 1; ctx.beginPath();
      var off = (m * 9) % (ww / 4); for (var px = wx0 + off; px < x0; px += ww / 4) { ctx.moveTo(px, cy - hb * .78); ctx.lineTo(px, cy + hb * .78); } ctx.stroke();
      // hull, main deck rail, cabins, stacks, pilot house
      ctx.fillStyle = '#f7f4ee'; ctx.strokeStyle = INK; ctx.lineWidth = 1.5; hull(0, 0, 0); ctx.fill(); ctx.stroke();
      ctx.setLineDash([2, 3]); ctx.lineWidth = .8; ctx.strokeStyle = 'rgba(30,27,24,.55)'; hull(0, 0, Bm * .09); ctx.stroke(); ctx.setLineDash([]);
      var c0 = x0 + L * .12, c1 = x0 + L * .74, ch = hb * .62;
      ctx.fillStyle = '#e8e1d4'; ctx.strokeStyle = INK; ctx.lineWidth = 1.1; ctx.fillRect(c0, cy - ch, c1 - c0, ch * 2); ctx.strokeRect(c0, cy - ch, c1 - c0, ch * 2);
      ctx.fillStyle = '#ddd4c4'; ctx.fillRect(c0 + L * .06, cy - ch * .7, (c1 - c0) - L * .14, ch * 1.4); ctx.strokeRect(c0 + L * .06, cy - ch * .7, (c1 - c0) - L * .14, ch * 1.4);
      ctx.strokeStyle = 'rgba(30,27,24,.25)'; ctx.lineWidth = .7; ctx.beginPath();
      for (var gx = c0 + L * .06 + 8; gx < c1 - L * .08; gx += 8) { ctx.moveTo(gx, cy - ch * .7); ctx.lineTo(gx, cy + ch * .7); } ctx.stroke();
      ctx.fillStyle = '#f3efe7'; ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.fillRect(c1 - L * .06, cy - ch * .42, L * .08, ch * .84); ctx.strokeRect(c1 - L * .06, cy - ch * .42, L * .08, ch * .84);
      ctx.fillStyle = INK; [-1, 1].forEach(function (sd) { ctx.beginPath(); ctx.arc(c1 - L * .13, cy + sd * ch * .38, Math.max(2.4, hb * .11), 0, TAU); ctx.fill(); });
      // passengers on the shore-side rail, looking back at the city
      deck.forEach(function (d, i) { var px = x0 + L * (.14 + i / deck.length * .58), py = cy + hb * .8; person(px, py, Math.PI / 2, Math.max(3, hb * .13), '#d9cfbd', false, 0); });
    }

    function draw(p) {
      last = p;
      var g = geo(), m = 6 * 60 + p * 45;               // 6:00pm → 6:45pm
      var mins = Math.floor(m - 360);
      clock.textContent = '6:' + (mins < 10 ? '0' : '') + mins;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      var lx = W > 900 ? Math.min(Math.max(W * .042, 20), 64) + 24 : 16, sz = clamp(g.ft * 2.3, 7, 14);
      // water
      var wg = ctx.createLinearGradient(0, g.top, 0, g.q);
      wg.addColorStop(0, '#9fb3bb'); wg.addColorStop(1, '#c4d2d6');
      ctx.fillStyle = '#f2ede3'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = wg; ctx.fillRect(0, g.top, W, g.q - g.top);
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1;
      for (var k = 0; k < 9; k++) { var yy = g.top + 10 + k * (g.q - g.top - 20) / 8, off = (m * 6 + k * 70) % 140; ctx.beginPath(); for (var x = -140 + off; x < W; x += 140) { ctx.moveTo(x, yy); ctx.lineTo(x + 40, yy); } ctx.stroke(); }
      // the quay: paving, zones, the edge with its bollards
      ctx.fillStyle = '#efe9dd'; ctx.fillRect(0, g.q, W, H - g.q);
      ctx.fillStyle = 'rgba(44,70,191,.05)'; ctx.fillRect(0, g.q, W, g.a - g.q);
      ctx.fillStyle = 'rgba(44,70,191,.025)'; ctx.fillRect(0, g.a, W, g.b - g.a);
      ctx.strokeStyle = 'rgba(30,27,24,.05)'; ctx.lineWidth = 1; ctx.beginPath();
      var pv = g.ft * 4; for (var py = g.q + pv; py < g.shops; py += pv) { ctx.moveTo(0, py); ctx.lineTo(W, py); } ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(0, g.q); ctx.lineTo(W, g.q); ctx.stroke();
      ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(0, g.q + g.ft * 1.4); ctx.lineTo(W, g.q + g.ft * 1.4); ctx.stroke();
      ctx.fillStyle = INK; for (x = 40; x < W; x += g.ft * 18) { ctx.beginPath(); ctx.arc(x, g.q + g.ft * .7, Math.max(1.8, g.ft * .35), 0, TAU); ctx.fill(); }
      ctx.setLineDash([3, 5]); ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(30,27,24,.45)';
      [g.a, g.b].forEach(function (y) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); });
      ctx.setLineDash([]);
      ctx.fillStyle = '#c9c1b1'; ctx.fillRect(0, g.shops, W, H - g.shops);
      ctx.strokeStyle = 'rgba(30,27,24,.25)'; ctx.beginPath(); for (x = 0; x < W; x += g.ft * 22) { ctx.moveTo(x, g.shops); ctx.lineTo(x, H); } ctx.stroke();
      ctx.font = '10px Cousine, monospace'; ctx.fillStyle = 'rgba(30,27,24,.55)';

      // the boat
      var bx = (m - 382.4) / 4.2;                    // centre crosses at 6:22.4
      var L = Math.max(240, W * .26), Bm = Math.min(L * .2, (g.q - g.top) * .42);
      var cx = W * .5 + bx * W * .5, by = lerp(g.top, g.q, .46);
      if (cx > -L * 2.4 && cx < W + L) { ctx.save(); ctx.beginPath(); ctx.rect(0, g.top, W, g.q - g.top); ctx.clip(); riverboat(cx, by, L, Bm, m); ctx.restore(); }
      // attraction to the edge: rises as the boat comes, holds, eases back
      var pull = Math.exp(-Math.pow((m - 382.4) / 3.2, 2));
      var atEdge = 0, placed = [];
      people.forEach(function (pp) {
        var y0 = pp.zone === 0 ? lerp(g.q + g.ft * 3, g.a - 6, pp.v) : pp.zone === 1 ? lerp(g.a + 6, g.b - 6, pp.v) : lerp(g.b + 8, g.c - 8, pp.v);
        var x0 = pp.u * W;
        var lag = clamp(pull * 1.25 - pp.delay * .25, 0, 1);
        var ty = g.q + g.ft * 2.6 + pp.j * g.ft * 2.2, tx = lerp(x0, cx + (pp.u - .5) * W * .5, .25);
        var x = lerp(x0, tx, lag * .6), y = lerp(y0, ty, lag);
        if (y < g.a) atEdge++;
        var look = UP + clamp((cx - x) / W, -.5, .5);   // toward the boat
        placed.push([x, y, lerp(pp.face, look, ease(clamp(lag * 1.6, 0, 1))), lag > .6 && pp.cam, pp.zone]);
      });
      // under the trees first, then the canopies, then everyone out in the open
      placed.forEach(function (q) { if (q[1] > g.b) person(q[0], q[1], q[2], sz, BLUE, q[3], 0); });
      trees.forEach(function (t) { tree(t, t.u * W, lerp(g.b, g.c, .5 + t.dy), (g.c - g.b) * .6 * t.r); });
      ctx.globalAlpha = .55; placed.forEach(function (q) { if (q[1] > g.b) person(q[0], q[1], q[2], sz, BLUE, q[3], 0); }); ctx.globalAlpha = 1;
      passers.forEach(function (pp) {
        var y = lerp(g.a + 6, g.b - 6, pp.v), t = (m - 360) * pp.sp * (1 - pull * .9);
        var x = ((pp.u * W + pp.dir * t * 22) % (W + 40) + W + 40) % (W + 40) - 20;
        var ang = lerp(pp.dir > 0 ? 0 : Math.PI, UP, pull * .8), stride = Math.sin(t * 3 + pp.ph) * (1 - pull);
        person(x, y, ang, sz * .95, '#a39a8c', false, stride);
      });
      placed.forEach(function (q) { if (q[1] <= g.b) person(q[0], q[1], q[2], sz, BLUE, q[3], 0); });
      // labels last, on a paper halo, so nothing covers them
      ctx.font = '10px Cousine, monospace'; ctx.lineJoin = 'round';
      [['ZONE A · 0–28 FT', W - 150, g.q + 24], ['ZONE B · 28–45 FT', W - 150, g.a + 16], ['ZONE C · 45–71 FT · TREE LINE', W - 220, g.b - 8], ['SAVANNAH RIVER', lx, g.top + 18, 1], ['SHOPS · RIVER ST', lx, g.shops + 18, 1]].forEach(function (l) {
        ctx.strokeStyle = l[3] ? 'rgba(0,0,0,0)' : 'rgba(242,237,227,.92)'; ctx.lineWidth = 4; ctx.strokeText(l[0], l[1], l[2]);
        ctx.fillStyle = 'rgba(30,27,24,.6)'; ctx.fillText(l[0], l[1], l[2]);
      });
      edge.textContent = atEdge;
      stepper(caps, m < 378 ? 0 : m < 388 ? 1 : 2);
    }
    function ease(t) { return 1 - Math.pow(1 - t, 3); }
    size(); addEventListener('resize', size);
    if (document.fonts) document.fonts.ready.then(function () { draw(last); });
    scrub(s, draw, { rmAt: .5 });
  }

  /* ── alone ────────────────────────────────────────────────── */
  function alone() {
    var d = $('[data-dots]');
    if (d) { var n = +d.dataset.dots, on = +d.dataset.on, h = ''; for (var i = 0; i < n; i++) h += '<i class="' + (i < on ? 'on' : '') + '" style="--i:' + i + '"></i>'; d.innerHTML = h; }
    var b = $('[data-benches]');
    if (b) { var k = +b.dataset.benches, hh = '', R = rng(41); for (i = 0; i < k; i++) { var s = Math.floor(R() * 3); hh += '<div class="bench">' + [0, 1, 2].map(function (j) { return '<i class="' + (j === s ? 'on' : '') + '"></i>'; }).join('') + '</div>'; } b.innerHTML = hh; }
  }

  /* ── who passes the site ──────────────────────────────────── */
  function passing() {
    var host = $('[data-pass]'); if (!host) return;
    var D = [['sun', '10:00 am', 2, 5, 2], ['', '11:30 am', 1, 2, 0], ['mon', '7:30 am', 6, 1, 0], ['', '10:40 am', 7, 0, 0], ['', '1:30 pm', 18, 0, 0], ['', '4:30 pm', 28, 4, 2], ['thu', '7:30 am', 8, 0, 0], ['', '2:00 pm', 20, 2, 0]];
    host.innerHTML = D.map(function (r, i) {
      var tot = r[2] + r[3] + r[4], u = 100 / 40;
      var seg = function (n, c) { return n ? '<span class="' + c + '" style="width:' + (n * u) + '%"></span>' : ''; };
      return '<div class="pass-row' + (tot === 34 ? ' peak' : '') + (r[0] && i ? ' gap' : '') + '" style="--i:' + i + '"><span class="d">' + r[0] + '</span><span>' + r[1] + '</span><span class="bar" title="' + r[2] + ' students, ' + r[3] + ' tourists, ' + r[4] + ' workers">' + seg(r[2], 'c-stu') + seg(r[3], 'c-tou') + seg(r[4], 'c-wor') + '<em class="num">' + tot + '</em></span></div>';
    }).join('');
  }

  /* ── sun over the corner, 1 October ───────────────────────── */
  function sun() {
    var s = $('[data-sun]'); if (!s) return;
    var dot = $('[data-sun-dot]', s), sh = $('[data-shadow]', s), tm = $('[data-sun-time]', s), ap = $('[data-sun-ap]', s), note = $('[data-sun-note]', s), range = $('#sunRange');
    var RISE = 438, SET = 1149, cx = 300, cy = 260, rx = 236, ry = 130;
    function pos(t) { var a = Math.PI * t; return { x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a), alt: Math.sin(a) }; }
    // place the 3pm marker exactly on the arc
    var hot = pos((900 - RISE) / (SET - RISE)); $('[data-sun-hot]', s).setAttribute('cx', hot.x); $('[data-sun-hot]', s).setAttribute('cy', hot.y);
    var noon = pos((794 - RISE) / (SET - RISE));
    function set(t) {
      var P = pos(t), m = Math.round(lerp(RISE, SET, t));
      dot.setAttribute('transform', 'translate(' + P.x + ',' + P.y + ')');
      var h = Math.floor(m / 60), mm = m % 60, h12 = ((h + 11) % 12) + 1;
      tm.textContent = h12 + ':' + (mm < 10 ? '0' : '') + mm; ap.textContent = h < 12 ? ' am' : ' pm';
      // shadow falls away from the sun, long when it is low
      var tree = { x: 372, y: 300 }, dx = tree.x - P.x, dy = tree.y - P.y, ang = Math.atan2(dy, dx) * 180 / Math.PI, len = 22 + 70 * (1 - P.alt);
      sh.setAttribute('cx', len * .55 * Math.cos(ang * Math.PI / 180)); sh.setAttribute('cy', len * .55 * Math.sin(ang * Math.PI / 180));
      sh.setAttribute('rx', len * .6); sh.setAttribute('transform', 'rotate(' + ang + ' ' + sh.getAttribute('cx') + ' ' + sh.getAttribute('cy') + ')');
      note.textContent = m < 470 ? 'Sunrise · east' : Math.abs(m - 794) < 25 ? 'Solar noon' : Math.abs(m - 900) < 30 ? '88°F · the hottest hour' : m > 1115 ? 'Sunset · west' : (m < 794 ? 'Morning' : 'Afternoon') + ' · direct sun on the corner';
      if (document.activeElement !== range) range.value = Math.round(t * 1000);
    }
    range.addEventListener('input', function () { set(range.value / 1000); });
    scrub(s, function (p) { set(clamp((p - .08) / .84, 0, 1)); }, { rmAt: .65 });
  }

  /* ── program venn: three programs converge ────────────────── */
  function venn() {
    var v = $('[data-venn]'); if (!v) return;
    var g = { s: $('[data-c="s"]', v), m: $('[data-c="m"]', v), p: $('[data-c="p"]', v) };
    var off = { s: [-70, -30], m: [70, -30], p: [0, 70] };
    var txt = $$('text', v), pills = $$('.venn-pills button');
    if (!Site.rm && window.ScrollTrigger) {
      ScrollTrigger.create({ trigger: v, start: 'top 85%', end: 'center 55%', scrub: 1, onUpdate: function (st) {
        var e = ease(st.progress);
        Object.keys(g).forEach(function (k) { g[k].setAttribute('transform', 'translate(' + off[k][0] * (1 - e) + ',' + off[k][1] * (1 - e) + ')'); });
        txt.forEach(function (t) { t.style.opacity = t.dataset.in.length > 1 ? clamp((st.progress - .55) / .4, 0, 1) : 1; });
      } });
    }
    function focus(k) {
      v.classList.toggle('is-focus', !!k);
      $$('circle', v).forEach(function (c) { c.classList.toggle('on', c.dataset.set === k); });
      txt.forEach(function (t) { t.classList.toggle('on', !!k && t.dataset.in.indexOf(k) > -1); if (k) t.style.opacity = ''; });
      pills.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.set === k); });
    }
    var cur = null;
    pills.forEach(function (b) { b.addEventListener('click', function () { cur = cur === b.dataset.set ? null : b.dataset.set; focus(cur); }); });
    $$('circle', v).forEach(function (c) {
      c.addEventListener('mouseenter', function () { if (!cur) focus(c.dataset.set); });
      c.addEventListener('mouseleave', function () { if (!cur) focus(null); });
    });
  }

  /* ── massing: A, B, C, final ──────────────────────────────── */
  function massing() {
    var s = $('[data-mass]'); if (!s) return;
    var figs = $$('.mass-stage figure', s), tabs = $$('.mass-tabs button', s), txt = $$('.mass-text p', s), st = null;
    function go(i) { stepper(figs, i); stepper(tabs, i); stepper(txt, i); }
    scrub(s, function (p) { go(Math.min(3, Math.floor(p * 4))); }, { rmAt: .99 });
    tabs.forEach(function (b, i) {
      b.addEventListener('click', function () {
        var trig = ScrollTrigger && ScrollTrigger.getAll().filter(function (t) { return t.trigger === s; })[0];
        if (trig && Site.lenis) Site.lenis.scrollTo(trig.start + (trig.end - trig.start) * (i + .5) / 4, { duration: 1.2 }); else go(i);
      });
    });
  }

  /* ── three states of mind ─────────────────────────────────── */
  function states() {
    var s = $('[data-states]'); if (!s) return;
    var svg = $('svg', s), txt = $$('.states-txt > div', s), lv = $$('.lv', svg);
    // people at true spacing: 1 ft = 6 units; roof 20', street 8', theatre 3'
    var FT = 6, roofY = function (x) { return 180 - (x - 122) * 72 / 678; };
    var sets = {
      roof: { xs: [250, 370, 490, 610], y: roofY, use: '#pp', gap: 20 },
      street: { xs: [360, 408, 456, 504], y: function () { return 300; }, use: '#pp', gap: 8 },
      below: { xs: [], y: function (x) { return 370 + (x - 150) * 92 / 410; }, use: '#ps', gap: 3 }
    };
    for (var x = 186; x <= 540; x += 3 * FT) sets.below.xs.push(x);
    Object.keys(sets).forEach(function (k) {
      var g = $('[data-people="' + k + '"]', svg), S = sets[k];
      S.nodes = S.xs.map(function (x, i) { var u = el('use', { href: S.use }, g); u.dataset.x = x; return u; });
      // dimension between the first two
      var d = $('[data-dim="' + k + '"]', svg), x1 = S.xs[0], x2 = S.xs[1], y = S.y(x1) - (k === 'below' ? 44 : 54);
      $('path', d).setAttribute('d', 'M' + x1 + ',' + y + ' L' + x2 + ',' + y + ' M' + x1 + ',' + (y - 5) + ' L' + x1 + ',' + (y + 5) + ' M' + x2 + ',' + (y - 5) + ' L' + x2 + ',' + (y + 5));
      var t = $('text', d); t.setAttribute('x', (x1 + x2) / 2); t.setAttribute('y', y - 8); t.textContent = S.gap + '′';
      S.dim = d;
    });
    var keys = ['roof', 'street', 'below'];
    function draw(p) {
      var i = Math.min(2, Math.floor(p * 3)), local = clamp(p * 3 - i, 0, 1);
      stepper(txt, i);
      lv.forEach(function (g) { var k = +g.dataset.lv; g.style.opacity = k === i ? 1 : .28; g.style.transition = 'opacity .6s'; });
      keys.forEach(function (k, j) {
        var S = sets[k], gather = j === i ? ease(clamp(local * 2.2, 0, 1)) : j < i ? 1 : 0;
        var mid = (S.xs[0] + S.xs[S.xs.length - 1]) / 2;
        S.nodes.forEach(function (u, n) {
          // people drift in from wide spacing to their true spacing
          var x = lerp(mid + (S.xs[n] - mid) * 1.8, S.xs[n], gather);
          u.setAttribute('transform', 'translate(' + x + ',' + S.y(x) + ')');
          u.style.opacity = j <= i ? 1 : .5;
        });
        S.dim.style.opacity = j === i ? clamp(local * 3 - .6, 0, 1) : 0;
      });
    }
    scrub(s, draw, { rmAt: .99 });
  }

  /* ── proxemic rings: measure yourself ─────────────────────── */
  function rings() {
    var r = $('[data-rings]'); if (!r) return;
    var svg = $('svg', r), probe = $('.probe', svg), line = $('path', probe), dot = $('circle', probe), read = $('[data-read]', r);
    var fills = $$('.f', svg), defs = $$('[data-def] li');
    var names = ['intimate', 'personal', 'social', 'public'];
    function zone(ft) { return ft < 1.5 ? 0 : ft < 4 ? 1 : ft < 12 ? 2 : 3; }
    function show(z) { fills.forEach(function (f) { f.classList.toggle('is-on', +f.dataset.f === z); }); defs.forEach(function (d) { d.classList.toggle('is-on', +d.dataset.z === z); }); }
    function fmt(ft) { var f = Math.floor(ft), i = Math.round((ft - f) * 12); if (i === 12) { f++; i = 0; } return f + '′' + (i ? i + '″' : ''); }
    r.addEventListener('pointermove', function (e) {
      var pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      var p = pt.matrixTransform(svg.getScreenCTM().inverse());
      var d = Math.hypot(p.x, p.y), ft = d / 10, z = zone(ft);
      line.setAttribute('d', 'M0,0 L' + p.x + ',' + p.y); dot.setAttribute('cx', p.x); dot.setAttribute('cy', p.y);
      probe.setAttribute('opacity', 1);
      read.innerHTML = 'you are <b>' + fmt(ft) + '</b> away &middot; <b>' + names[z] + '</b> distance';
      show(z);
    });
    r.addEventListener('pointerleave', function () { probe.setAttribute('opacity', 0); show(-1); read.innerHTML = 'to scale around one person &middot; move to measure'; });
    defs.forEach(function (d) { d.addEventListener('mouseenter', function () { show(+d.dataset.z); }); d.addEventListener('mouseleave', function () { show(-1); }); });
    // rings grow in from the person when they arrive
    if (!Site.rm && window.gsap) gsap.from($$('.r', svg), { attr: { r: 0 }, duration: 1.6, ease: 'power3.out', stagger: -.12, scrollTrigger: { trigger: r, start: 'top 75%', toggleActions: 'play none none reverse' } });
  }

  /* ── by level: the three proxemic charts ──────────────────── */
  function levels() {
    var host = $('[data-lvchart]'); if (!host) return;
    var D = {
      roof: { who: 'Anyone after a quiet moment, whether a student, a local or a tourist.', rows: [['Two lying head to head', 1.25], ['Passing on the stepping stones', 2.7], ['A picnic circle of four', 3.6], ['Arriving at the top of the stair', 6.1], ['Watching Bay St from the rail', 8.2], ['Looking down the big oculus', 8.6], ['Strangers spread across the lawn', 17.8], ['Reading alone by the small oculus', 18.5]] },
      square: { who: 'Tourists off River Street, locals on Bay Street and students between classes.', rows: [['Greeting under the entry canopy', 1.06], ['A couple sharing the ring', 1.3], ['Accessible arrival, side by side', 3.1], ['Friends at a plaza table', 3.3], ['A photo under the gold V', 6], ['Ordering across the counter', 6], ['A street musician draws a crowd', 15.2], ['Reading alone, facing the street', 18.5]] },
      theatre: { who: 'Students, locals and touring visitors who come for a show.', rows: [['A couple shares the armrest', 1.25], ['Strangers leave one seat between', 3.5], ['Performer to the front row', 6], ['Meeting before the show', 6], ['Usher at door B', 6.4], ['Warming up alone, backstage', 18.5], ['The last row, alone', 18.5]] }
    };
    var MAX = 25, pc = function (f) { return (f / MAX * 100) + '%'; };
    var fmt = function (ft) { var f = Math.floor(ft), i = Math.round((ft - f) * 12); if (i === 12) { f++; i = 0; } return (f ? f + '′' : '') + (i ? i + '″' : (f ? '' : '0')); };
    var rows = '', n = 8;
    for (var i = 0; i < n; i++) rows += '<div class="lv-row"><span class="n">' + (i + 1) + '</span><div class="lv-track"><div class="lv-stem"></div><span class="lv-lab"></span></div></div>';
    host.innerHTML = '<div class="lv-plot"><div class="lv-bands"><i style="left:0;width:' + pc(1.5) + '"></i><i style="left:' + pc(1.5) + ';width:' + pc(2.5) + '"></i><i style="left:' + pc(4) + ';width:' + pc(8) + '"></i><i style="left:' + pc(12) + ';width:' + pc(13) + ';border-right:0"></i></div>' + rows + '</div>' +
      '<div class="lv-axis"><span></span><div class="lv-ticks"><span style="left:0">0</span><span style="left:' + pc(1.5) + '">1&prime;6&Prime;</span><span style="left:' + pc(4) + '">4&prime;</span><span style="left:' + pc(12) + '">12&prime;</span><span style="left:100%">25&prime;</span></div></div>' +
      '<div class="lv-axis"><span></span><div class="lv-ticks"><span style="left:' + pc(.75) + '">INTIMATE</span><span style="left:' + pc(2.75) + '">PERSONAL</span><span style="left:' + pc(8) + '">SOCIAL</span><span style="left:' + pc(18.5) + '">PUBLIC</span></div></div>';
    var R = $$('.lv-row', host), who = $('[data-who]'), tabs = $$('.lv-tabs button');
    function show(k) {
      var d = D[k];
      R.forEach(function (row, i) {
        var r = d.rows[i], stem = $('.lv-stem', row), lab = $('.lv-lab', row);
        row.style.visibility = r ? '' : 'hidden';
        if (!r) return;
        row.style.setProperty('--w', pc(r[1]));
        lab.classList.toggle('flip', r[1] > 13);
        lab.innerHTML = r[0] + '<em>' + fmt(r[1]) + '</em>';
      });
      who.innerHTML = '<b>WHO IT&rsquo;S FOR</b>' + d.who;
      tabs.forEach(function (t) { t.classList.toggle('is-on', t.dataset.lv === k); t.setAttribute('aria-selected', t.dataset.lv === k); });
    }
    tabs.forEach(function (t) { t.addEventListener('click', function () { show(t.dataset.lv); }); });
    show('roof');
    // stems grow from zero the first time the chart is seen
    R.forEach(function (row) { row.dataset.w = row.style.getPropertyValue('--w'); row.style.setProperty('--w', '0%'); });
    var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { show('roof'); io.disconnect(); } }, { threshold: .4 });
    io.observe(host);
  }

  /* ── exploded axonometric: the levels come apart ──────────── */
  function axo() {
    var s = $('[data-axo]'); if (!s) return;
    var svg = $('svg', s); if (!svg) return;
    var roof = $$('.ly-roof', svg), theatre = $$('.ly-theatre', svg), link = $$('.ly-link', svg), lobby = $$('.ly-lobby', svg);
    scrub(s, function (p) {
      var e = ease(clamp((p - .1) / .7, 0, 1));
      roof.forEach(function (g) { g.setAttribute('transform', 'translate(0,' + (1 - e) * 62 + ')'); });
      theatre.forEach(function (g) { g.setAttribute('transform', 'translate(0,' + -(1 - e) * 84 + ')'); });
      link.forEach(function (g) { g.style.opacity = clamp((e - .55) / .45, 0, 1); });
      $$('.labels text', svg).forEach(function (t) { t.style.opacity = clamp((e - .7) / .3, 0, 1); });
    }, { rmAt: 1 });
  }

  /* ── plans, descending: roof → ground → theatre ───────────── */
  function plans() {
    var s = $('[data-plans]'); if (!s) return;
    var sheets = $$('.plans-stage .sheet', s), btn = $$('.plan-nav button', s), cp = $$('.plan-copy > div', s);
    function go(i) { stepper(sheets, i); stepper(btn, i); stepper(cp, i); }
    scrub(s, function (p) { go(Math.min(2, Math.floor(p * 3))); }, { rmAt: .5 });
    btn.forEach(function (b, i) {
      b.addEventListener('click', function () {
        var trig = window.ScrollTrigger && ScrollTrigger.getAll().filter(function (t) { return t.trigger === s; })[0];
        if (trig && Site.lenis) Site.lenis.scrollTo(trig.start + (trig.end - trig.start) * (i + .5) / 3, { duration: 1.2 }); else go(i);
      });
    });
  }

  /* ── section A layers ─────────────────────────────────────── */
  function sectionTools() {
    var t = $('[data-sectools]'); if (!t) return;
    var sheet = t.parentNode.querySelector('.sheet'), cur = null;
    $$('button', t).forEach(function (b) {
      b.addEventListener('click', function () {
        cur = cur === b.dataset.mode ? null : b.dataset.mode;
        sheet.className = sheet.className.replace(/\s?mode-\w+/g, '') + (cur ? ' mode-' + cur : '');
        $$('button', t).forEach(function (o) { o.setAttribute('aria-pressed', o.dataset.mode === cur); });
      });
    });
  }

  /* ── one day in the building ──────────────────────────────── */
  function day() {
    var s = $('[data-day]'); if (!s) return;
    var svg = $('[data-dsvg]', s), pin = $('.day-pin', s), clock = $('[data-dclock]', s), ap = $('[data-dap]', s), say = $('[data-dsay]', s), scale = $('[data-dscale]', s);
    // keyframes read off the board's five panels (+ the book's 1am): x, y in panel units
    var K = [
      { h: 8, d: [[17.6, 23.4], [11.3, 23.4], [67.9, 23.4], [42.2, 23.4]] },
      { h: 12, d: [[54.3, 6.6], [38, 3.4], [30, 1.9], [18.6, 23.4], [14.4, 23.4], [10.1, 23.4], [74.2, 23.4], [61.4, 23.4], [48.5, 23.4], [35.7, 23.4], [57.5, 39.7], [37, 36.8]] },
      { h: 16, d: [[55, 6.7], [48.5, 5.5], [35.5, 3], [29, 1.7], [19, 23.4], [15.9, 23.4], [12.6, 23.4], [9.5, 23.4], [75.4, 23.4], [65.1, 23.4], [54.9, 23.4], [44.6, 23.4], [34.3, 23.4], [88, 32.7], [63.6, 40.5], [55.4, 39.3], [47.2, 38.2], [39, 37.1], [30.8, 36]] },
      { h: 19, d: [[54.9, 6.7], [48.4, 5.5], [35.4, 3], [28.9, 1.7], [19.3, 23.4], [16.7, 23.4], [14.2, 23.4], [11.6, 23.4], [9, 23.4], [77.1, 23.4], [70.8, 23.4], [64.3, 23.4], [58, 23.4], [51.5, 23.4], [45.2, 23.4], [38.7, 23.4], [32.4, 23.4], [90.3, 26.2], [88.7, 30.5], [87, 34.8], [85.4, 39.1], [64.1, 40.6], [57.3, 39.7], [50.5, 38.7], [43.6, 37.8], [36.8, 36.8], [30, 35.9]] },
      { h: 21, d: [] },
      { h: 25, d: [[96, 23.4], [12, 23.4], [60, 23.4]] }
    ];
    // 9pm: the show is on — the theatre is full, the square is quieter
    (function () { var d = K[4].d; for (var x = 28; x <= 68; x += 2.5) d.push([x, 35.2 + (x - 26) * .2]); [[10, 23.4], [14, 23.4], [40, 23.4], [66, 23.4]].forEach(function (p) { d.push(p); }); })();
    var SAY = {
      8: 'In the morning it is a place to work.',
      12: 'Midday: sun through the apertures, people on the roof and in the square.',
      16: 'Afternoon: students between classes, the first visitors going down.',
      19: 'By 7pm it fills before the show.',
      21: 'The show is on. Everyone below, close together, facing the same stage.',
      25: 'After the show people come back up into a square that is still open.'
    };
    // build the base section (units = the board panel's points)
    var sky = el('rect', { x: -4, y: -6, width: 126, height: 30.2, fill: '#f2ede3' }, svg);
    var beams = el('g', { fill: '#fffdf6' }, svg);
    var b1 = el('polygon', { points: '41.5,6.8 46.5,7.4 49,24 44,24' }, beams), b2 = el('polygon', { points: '62,11 67,11.7 70,24 65,24' }, beams);
    var sunC = el('circle', { r: 1.9, fill: '#d89a38' }, svg);
    el('rect', { x: 23, y: 24.2, width: 70.3, height: 20, fill: '#ead8c2' }, svg);
    el('polygon', { points: '26.6,37.4 70,43.5 70,44.2 26.6,44.2', fill: '#4a443d' }, svg);
    el('rect', { x: 73.5, y: 41.5, width: 9.5, height: 2.7, fill: '#4a443d' }, svg);
    el('path', { d: 'M23,24.4 V44.2 H93.3 V24.4 M84.7,24.4 V44.2', fill: 'none', stroke: '#4a443d', 'stroke-width': .7 }, svg);
    el('path', { d: 'M92.4,26.1 L85.7,43', stroke: '#4a443d', 'stroke-width': .6, 'stroke-dasharray': '.8 .6' }, svg);
    el('path', { d: 'M26.5,3 V24.4 M84.7,15.5 V24.4', stroke: '#4a443d', 'stroke-width': .5 }, svg);
    [[25, 2.9, 41.3, 6.5], [46.9, 7.1, 61.9, 10.6], [67.5, 11, 84.8, 15.2]].forEach(function (r) {
      el('polygon', { points: [r[0], r[1], r[2], r[3], r[2], r[3] + 1.5, r[0], r[1] + 1.5].join(' '), fill: '#4a443d' }, svg);
      el('polygon', { points: [r[0] + .6, r[1] + .4, r[2] - .6, r[3] + .4, r[2] - .6, r[3] + .9, r[0] + .6, r[1] + .9].join(' '), fill: '#a7bba1' }, svg);
    });
    el('rect', { x: 100.3, y: 8, width: 1, height: 16.4, fill: '#7b9a72' }, svg);
    el('rect', { x: 7.6, y: 24, width: 104.6, height: .9, fill: INK }, svg);
    var lab = el('g', { 'font-family': 'Cousine', 'font-size': 1.7, fill: '#6f685e', 'letter-spacing': .2 }, svg);
    el('text', { x: 8, y: 27.4 }, lab).textContent = 'WEST · BAY ST';
    el('text', { x: 105, y: 27.4, 'text-anchor': 'end' }, lab).textContent = 'EAST';
    el('text', { x: 75, y: 40.6 }, lab).textContent = 'stage';
    // people (groups)
    var N = 30, dots = [];
    var dg = el('g', { fill: INK }, svg);
    for (var i = 0; i < N; i++) dots.push(el('circle', { r: .9 }, dg));
    function lvl(y) { return y < 15 ? 0 : y < 30 ? 1 : 2; }
    K.forEach(function (k) { k.d.sort(function (a, b) { return lvl(a[1]) - lvl(b[1]) || a[0] - b[0]; }); });
    function slot(k, i) { var d = K[k].d[i]; return d ? { x: d[0], y: d[1], o: 1 } : { x: 2, y: 23.4, o: 0 }; }
    // scale buttons
    K.forEach(function (k, i) { var b = document.createElement('button'); b.type = 'button'; b.textContent = fmtH(k.h); b.dataset.i = i; scale.appendChild(b); });
    var sb = $$('button', scale);
    function fmtH(h) { var hh = h % 24, a = hh < 12 ? 'am' : 'pm', h12 = ((hh + 11) % 12) + 1; return h12 + a; }
    function mixC(a, b, t) { var pa = [parseInt(a.substr(1, 2), 16), parseInt(a.substr(3, 2), 16), parseInt(a.substr(5, 2), 16)], pb = [parseInt(b.substr(1, 2), 16), parseInt(b.substr(3, 2), 16), parseInt(b.substr(5, 2), 16)]; return 'rgb(' + pa.map(function (v, j) { return Math.round(lerp(v, pb[j], t)); }).join(',') + ')'; }
    function skyAt(h) {
      var stops = [[8, '#f2ede3'], [12, '#f6f2e8'], [16, '#f2ece0'], [19, '#efdcc0'], [20.5, '#d9d3c8'], [22, '#bdb8b1'], [25, '#a9a59f']];
      for (var j = 0; j < stops.length - 1; j++) if (h <= stops[j + 1][0]) return mixC(stops[j][1], stops[j + 1][1], (h - stops[j][0]) / (stops[j + 1][0] - stops[j][0]));
      return stops[stops.length - 1][1];
    }
    function draw(p) {
      var H = lerp(8, 25, p), k = 0;
      while (k < K.length - 2 && H > K[k + 1].h) k++;
      var t = clamp((H - K[k].h) / (K[k + 1].h - K[k].h), 0, 1), e = ease(clamp((t - .15) / .7, 0, 1));
      dots.forEach(function (c, i) {
        var a = slot(k, i), b = slot(k + 1, i);
        c.setAttribute('cx', lerp(a.x, b.x, e)); c.setAttribute('cy', lerp(a.y, b.y, e)); c.setAttribute('opacity', lerp(a.o, b.o, e));
      });
      // sun: up at 7am in the west of the drawing, down by 7:30pm in the east
      var st = (H - 7) / 12.5, alt = Math.sin(Math.PI * clamp(st, 0, 1));
      sunC.setAttribute('cx', lerp(12, 110, clamp(st, 0, 1))); sunC.setAttribute('cy', 23 - alt * 25); sunC.setAttribute('opacity', st > 0 && st < 1 ? 1 : 0);
      beams.setAttribute('opacity', clamp((alt - .55) * 2.4, 0, 1));
      var col = skyAt(H); sky.setAttribute('fill', col); pin.style.backgroundColor = col;
      var hh = Math.floor(H) % 24, mm = Math.floor((H % 1) * 60 / 15) * 15, h12 = ((hh + 11) % 12) + 1;
      clock.textContent = h12 + ':' + (mm < 10 ? '0' : '') + mm; ap.textContent = hh < 12 ? ' am' : ' pm';
      var near = Math.round(t) ? k + 1 : k;
      say.textContent = SAY[K[near].h];
      sb.forEach(function (b, i) { b.classList.toggle('is-on', i === near); });
    }
    sb.forEach(function (b, i) {
      b.addEventListener('click', function () {
        var trig = window.ScrollTrigger && ScrollTrigger.getAll().filter(function (t) { return t.trigger === s; })[0];
        var p = (K[i].h - 8) / 17;
        if (trig && Site.lenis) Site.lenis.scrollTo(trig.start + (trig.end - trig.start) * p, { duration: 1.4 }); else draw(p);
      });
    });
    scrub(s, draw, { rmAt: 11 / 17 });
  }

  /* ── the promenade: outside → roof → lobby → theatre ──────── */
  function walk() {
    var s = $('[data-walk]'); if (!s || Site.rm || !window.gsap) return;
    var track = $('.walk-track', s), bars = $$('.walk-bar b', s), imgs = $$('.walk-panel img', s);
    var mm = gsap.matchMedia();
    mm.add('(min-width: 821px)', function () {
      var n = imgs.length;
      var st = ScrollTrigger.create({ trigger: s, start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: function (x) {
        var p = x.progress, tx = -p * (n - 1) * innerWidth;
        track.style.transform = 'translate3d(' + tx + 'px,0,0)';
        bars.forEach(function (b, i) { b.style.transform = 'scaleX(' + clamp(p * (n - 1) + 1 - i, 0, 1) + ')'; });
        imgs.forEach(function (im, i) { var d = p * (n - 1) - i; im.style.transform = 'translate3d(' + (d * 18) + 'vw,0,0) scale(1.12)'; });
      } });
      return function () { st.kill(); track.style.transform = ''; imgs.forEach(function (im) { im.style.transform = ''; }); };
    });
  }
})();
