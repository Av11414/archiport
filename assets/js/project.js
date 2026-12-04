/* Project pages: pinned simulations, drawing sets, hero. */
(function () {
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var D2R = Math.PI / 180;
  var NS = 'http://www.w3.org/2000/svg';
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }

  /* sun position: latitude, declination (deg), solar time (h) → altitude, azimuth (deg, from north, clockwise) */
  function sun(lat, dec, t) {
    var H = 15 * (t - 12) * D2R, f = lat * D2R, d = dec * D2R;
    var alt = Math.asin(Math.sin(f) * Math.sin(d) + Math.cos(f) * Math.cos(d) * Math.cos(H));
    var az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(f) - Math.tan(d) * Math.cos(f)) + Math.PI;
    return { alt: alt / D2R, az: az / D2R };
  }
  function clock(t) {
    var h = Math.floor(t), m = Math.round((t - h) * 60); if (m === 60) { h++; m = 0; }
    var ap = h >= 12 ? 'pm' : 'am', hh = h % 12 || 12;
    return { t: hh + ':' + (m < 10 ? '0' : '') + m, ap: ap };
  }
  function compass(a) { return ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'][Math.round(a / 22.5) % 16]; }

  /* progress through a pinned block, 0..1 */
  function pinned(el, fn) {
    var q = false;
    function run() {
      q = false;
      var r = el.getBoundingClientRect(), span = r.height - innerHeight;
      if (r.bottom < -innerHeight || r.top > innerHeight * 2) return;
      fn(span > 0 ? clamp(-r.top / span, 0, 1) : 0);
    }
    function on() { if (!q) { q = true; requestAnimationFrame(run); } }
    addEventListener('scroll', on, { passive: true }); addEventListener('resize', on); run();
    return run;
  }
  function say(host, i) { $$('p', host).forEach(function (p, k) { p.classList.toggle('is-on', k === i); }); }

  /* ── the house of meditation: a day of light through the roof ── */
  function meditation(S) {
    var sim = $('.sim-med'); if (!sim) return;
    var plan = $('.sim-plan svg', sim), sec = $('.sim-sec svg', sim);
    if (!plan || !sec) return;
    var patch = $('.m-patch', plan), beam = $('.m-beam', sec);
    var ck = $('.sim-clock', sim), alt = $('[data-r=alt]', sim), dir = $('[data-r=dir]', sim), flo = $('[data-r=floor]', sim), bar = $('.sim-track i', sim), sayH = $('.sim-say', sim);
    // plan geometry (plate px): chamber, aperture, 15'-0" clear at 32.7 px/ft
    var CH = { x0: 560, y0: 133, x1: 1172, y1: 778 }, AP = { x: 828, y: 562, r: 160 }, Hp = 15 * 32.7, Hs = 15 * 41.9;
    var T0 = 4.4, T1 = 19.6, LAT = 35.68, DEC = 23.44;
    // sample points in the disc, for how much of it lies on the floor
    var pts = []; for (var i = 0; i < 260; i++) { var a = i * 2.39996, rr = Math.sqrt((i + .5) / 260); pts.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
    function frame(p) {
      var t = lerp(T0, T1, p), s = sun(LAT, DEC, t), c = clock(t);
      ck.innerHTML = c.t + '<small>' + c.ap + ' &middot; solar</small>';
      bar.style.width = (p * 100) + '%';
      if (s.alt <= 0.5) {
        patch.style.opacity = 0; beam.style.opacity = 0;
        alt.textContent = '—'; dir.textContent = '—'; flo.textContent = '0%';
        say(sayH, 0); return;
      }
      var k = 1 / Math.tan(s.alt * D2R), sa = Math.sin(s.az * D2R), ca = Math.cos(s.az * D2R);
      var dx = -Hp * k * sa, dy = Hp * k * ca;
      patch.setAttribute('cx', AP.x + dx); patch.setAttribute('cy', AP.y + dy);
      var on = 0; pts.forEach(function (q) {
        var x = AP.x + dx + q[0] * AP.r, y = AP.y + dy + q[1] * AP.r;
        if (x > CH.x0 && x < CH.x1 && y > CH.y0 && y < CH.y1) on++;
      });
      var frac = on / pts.length;
      var glow = clamp((s.alt - .5) / 6, 0, 1);
      patch.style.opacity = (.25 + .75 * frac) * glow;
      var sx = -Hs * k * sa;
      beam.setAttribute('d', 'M882 230L1293 230L' + (1293 + sx) + ' 858L' + (882 + sx) + ' 858Z');
      beam.style.opacity = glow * .9;
      alt.textContent = Math.round(s.alt) + '°';
      dir.textContent = compass(s.az) + ' ' + Math.round(s.az) + '°';
      flo.textContent = Math.round(frac * 100) + '%';
      say(sayH, t < 7.4 ? 1 : t < 10.6 ? 2 : t < 13.4 ? 3 : t < 16.6 ? 4 : 5);
    }
    if (S.rm) { frame(.5); return; }
    pinned(sim.closest('.pj-sim'), frame);
  }

  /* ── O1: standing or seated, where the lawn meets the eye ── */
  function o1(S) {
    var sim = $('.sim-o1'); if (!sim) return;
    var svg = $('.sim-sec svg', sim); if (!svg) return;
    var stand = $('.o-stand', svg), sit = $('.o-sit', svg), cone = $('.o-cone', svg), eye = $('.o-eye', svg);
    var btns = $$('.o1-toggle button', sim), sayH = $('.sim-say', sim);
    var rH = $('[data-r=eye]', sim), rA = $('[data-r=angle]', sim), rS = $('[data-r=sees]', sim);
    var POSE = {
      stand: { x: 0, y: -647, h: '+2′-1½″', note: 'over the lawn' },
      sit: { x: -2380, y: -340, h: '≈ +1′-1″', note: 'into the lawn' }
    };
    var mode = '';
    function set(m) {
      if (m === mode) return; mode = m;
      var P = POSE[m], rx = 2835, X = 5400;
      var slope = (0 - P.y) / (rx - P.x), yX = P.y + slope * (X - P.x);
      cone.setAttribute('d', 'M' + P.x + ' ' + P.y + 'L' + X + ' ' + yX + 'L' + X + ' ' + P.y + 'Z');
      eye.setAttribute('d', 'M' + P.x + ' ' + P.y + 'H' + X + 'M' + (P.x - 60) + ' ' + P.y + 'a60 60 0 1 0 120 0a60 60 0 1 0 -120 0');
      stand.style.opacity = m === 'stand' ? 1 : .14; sit.style.opacity = m === 'sit' ? 1 : 0;
      btns.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.pose === m); });
      rH.textContent = P.h; rA.textContent = (Math.atan(slope) / D2R).toFixed(1) + '°'; rS.textContent = P.note;
      say(sayH, m === 'stand' ? 0 : 1);
    }
    set('stand');
    var host = sim.closest('.pj-sim');
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        var r = host.getBoundingClientRect(), span = r.height - innerHeight, y = scrollY + r.top + span * (b.dataset.pose === 'sit' ? .78 : .18);
        if (S.lenis && !S.rm) S.lenis.scrollTo(y, { duration: 1.2 }); else set(b.dataset.pose);
      });
    });
    if (S.rm) return;
    pinned(host, function (p) { set(p < .5 ? 'stand' : 'sit'); });
  }
  function o1Plan() {
    var host = $('.o1-plan'); if (!host) return;
    var svg = $('svg', host); if (!svg) return;
    var rings = $$('.o-ring', svg), keys = $$('[data-k-key]', host.parentNode);
    function hot(k) {
      host.classList.toggle('o1-hover', !!k);
      rings.forEach(function (r) { r.classList.toggle('is-hot', r.dataset.k === k); });
      keys.forEach(function (x) { x.classList.toggle('is-hot', x.dataset.kKey === k); });
    }
    rings.forEach(function (r) { r.addEventListener('pointerenter', function () { hot(r.dataset.k); }); r.addEventListener('pointerleave', function () { hot(''); }); });
    keys.forEach(function (x) { x.addEventListener('pointerenter', function () { hot(x.dataset.kKey); }); x.addEventListener('pointerleave', function () { hot(''); }); x.addEventListener('focus', function () { hot(x.dataset.kKey); }); x.addEventListener('blur', function () { hot(''); }); });
  }

  /* ── Garden: morning light through four slots ── */
  function garden(S) {
    var sim = $('.sim-garden'); if (!sim) return;
    var plan = $('.sim-plan svg', sim), el = $('.sim-el svg', sim); if (!plan || !el) return;
    var g = $('.g-sun', plan), ck = $('.sim-clock', sim), bar = $('.sim-track i', sim), sayH = $('.sim-say', sim);
    var rAlt = $('[data-r=alt]', sim), rReach = $('[data-r=reach]', sim);
    var P = function (x) { return 40 + x * 40; };
    var W = 11.6, t = .65, IN = .67, SILL = .5, HEAD = 7.5;
    var slots = [[.95, 2.07], [3.63, 4.71], [6.53, 7.61], [9.51, 10.6]];
    var bars = slots.map(function () { var r = document.createElementNS(NS, 'polygon'); r.setAttribute('class', 'lt'); g.appendChild(r); return r; });
    // elevation: a sun that climbs out of the east, rays onto the east wall
    var X = function (f) { return 120 + f * 40; }, Y = function (f) { return 520 - f * 40; };
    var sunG = document.createElementNS(NS, 'g'); sunG.setAttribute('class', 'g-sunel');
    sunG.innerHTML = '<path class="lt g-rays" d=""/><circle class="accf g-disc" r="11"/><circle class="acc g-halo" r="22" style="opacity:.4"/>';
    el.appendChild(sunG);
    var rays = $('.g-rays', sunG), disc = $('.g-disc', sunG), halo = $('.g-halo', sunG);
    g.style.opacity = 1;
    function frame(p) {
      var tt = lerp(6.1, 11.9, p), c = clock(tt);
      var alt = Math.max(0, 90 - Math.abs(12 - tt) * 15); // equinox on the equator: due east, 15° an hour
      ck.innerHTML = c.t + '<small>' + c.ap + ' &middot; solar</small>';
      bar.style.width = (p * 100) + '%';
      var k = alt > .3 ? 1 / Math.tan(alt * D2R) : 99;
      var xw = W - t, reach = 0;
      bars.forEach(function (b, i) {
        var y0 = slots[i][0], y1 = slots[i][1];
        var a = Math.max(IN, xw - SILL * k), z = Math.max(IN, xw - HEAD * k);
        reach = Math.max(reach, xw - z);
        b.setAttribute('points', [P(xw), P(y0), P(z), P(y0), P(z), P(y1), P(xw), P(y1)].join(' '));
        b.style.opacity = alt > .3 ? clamp(alt / 8, 0, 1) * (z > IN + .01 || a > IN ? 1 : .7) : 0;
      });
      // sun in the elevation (east is to the right)
      var R = 230, cx = X(W) + 30 + R * Math.cos(alt * D2R) * .55, cy = Y(.6) - R * Math.sin(alt * D2R) * 1.2;
      disc.setAttribute('cx', cx); disc.setAttribute('cy', cy); halo.setAttribute('cx', cx); halo.setAttribute('cy', cy);
      var hy0 = Y(8), hy1 = Y(1);
      var dxr = (cx - X(W)), m = Math.tan(alt * D2R);
      rays.setAttribute('d', 'M' + cx + ' ' + (cy - 8) + 'L' + X(W) + ' ' + hy0 + 'L' + X(W) + ' ' + hy1 + 'L' + cx + ' ' + (cy + 8) + 'Z');
      rays.style.opacity = alt > 1 ? .5 : 0;
      rAlt.textContent = Math.round(alt) + '°';
      rReach.textContent = reach >= W - 1.3 ? 'across the room' : (Math.round(reach * 10) / 10).toFixed(1).replace('.0', '') + ' ft';
      say(sayH, tt < 7.5 ? 0 : tt < 9.5 ? 1 : 2);
    }
    if (S.rm) { frame(.3); return; }
    pinned(sim.closest('.pj-sim'), frame);
  }

  /* ── drawing sets: tabs ── */
  function sets() {
    $$('[data-set]').forEach(function (set) {
      var btns = $$('.pj-set-nav button', set), items = $$('.pj-set-stage > *', set);
      btns.forEach(function (b, i) {
        b.addEventListener('click', function () {
          btns.forEach(function (x, k) { x.setAttribute('aria-selected', k === i); });
          items.forEach(function (x, k) { x.classList.toggle('is-on', k === i); });
        });
      });
    });
  }

  Site.ready(function (S) { meditation(S); o1(S); o1Plan(); garden(S); sets(); });
})();
