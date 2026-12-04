/* River Street, 14–18 Sept after 5:30pm: the observation heat map, drawn as
   vector in the original board's own coordinates (2550 × 1169), so every
   letter, route and zone line sits where it was drawn. Built once into
   [data-river-map]; baysquare.js drives it with scroll. */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var W = 2550, H = 1169;

  // the plan's own lines
  var RAIL = [110, 105, 2240, 810];                         // quay rail, bollards on it
  var Z1 = function (x) { return .340 * x + 178; };         // 28 ft, dotted
  var Z2 = function (x) { return .344 * x + 286; };         // 45 ft, dotted
  var BACK = function (x) { return .333 * x + 500; };       // back of the plaza, River St kerb
  var SHOP = function (x) { return .333 * x + 633; };       // shopfronts

  // activity, as recorded: [code, x, y, zone]
  var ACT = [
    ['M',463,286,0],['P',566,272,0],['X',507,307,0],['X',545,307,0],['M',572,309,0],['X',597,316,0],['X',445,328,0],['X',474,323,0],
    ['M',490,354,0],['M',530,342,0],['M',562,348,0],['M',602,352,0],['M',635,352,0],['X',665,340,0],['X',518,377,0],['M',573,380,0],
    ['M',652,386,0],['M',706,365,0],['X',748,377,0],['X',710,404,0],['M',768,414,0],['X',857,405,0],['M',900,442,0],['X',957,410,0],
    ['X',988,426,0],['M',1023,486,0],['M',1157,530,0],['M',1290,576,0],['C',1320,566,0],['C',1420,585,0],['M',1445,627,0],['C',1527,635,0],
    ['T',555,446,1],['T',647,478,1],['T',737,509,1],['W',833,543,1],['W',926,577,1],['W',1015,610,1],
    ['T/W',1360,732,2],['T/W',1450,763,2],['T/W',1545,795,2],['T/W',1638,827,2],['T/W',1730,862,2],['G',1990,913,2],['Z',1993,1025,2],
    ['S',357,812,3],['S',405,830,3],['S',475,848,3],['S',512,860,3],['S',550,868,3],['S',1037,1020,3]
  ];
  var NAME = { T: 'talking', W: 'watching the river', 'T/W': 'talking and watching', X: 'exercising', M: 'moving through', P: 'on the phone', C: 'taking photos', G: 'playing', S: 'shopping', Z: 'waiting' };
  var CROSS = [[760,390],[1008,478],[1272,552],[1575,660],[1848,757],[2160,873]];          // × obstruction
  var STOPS = [[957,388],[1105,447],[1168,522],[1607,598],[1623,627],[1678,645],[1925,703],[1952,726],[735,744],[763,760],[793,763],[817,774],[842,784]];

  // walking routes, in the direction walked
  var ROUTES = [
    'M235 330C268 286 330 262 380 290C421 314 424 366 402 392',
    'M300 318C330 296 368 302 384 330C396 352 390 372 378 384',
    'M265 592C246 522 276 462 338 432',
    'M292 590C302 502 362 442 432 404C502 366 560 352 604 346',
    'M326 586C342 520 402 462 482 424C562 388 642 362 772 346',
    'M366 586C382 522 442 472 522 442C622 404 722 398 862 386C930 382 975 392 1010 404',
    'M402 582C432 522 522 474 642 454C762 436 884 470 990 506',
    'M640 358C712 350 762 346 796 346',
    'M1000 406C1062 420 1132 438 1196 456C1250 472 1300 488 1352 500',
    'M1500 548C1420 534 1330 522 1240 515',
    'M1840 702C1770 680 1700 656 1640 640',
    'M1080 508C1066 512 1052 518 1040 524', 'M1180 512C1184 528 1188 544 1190 558', 'M1206 590C1176 592 1146 594 1120 596',
    'M1185 668C1222 668 1262 667 1300 665', 'M1230 680C1265 680 1300 680 1332 681', 'M1255 690C1285 691 1315 691 1342 692',
    'M1086 655C1080 718 1074 776 1070 830', 'M1160 650C1150 720 1138 782 1130 836', 'M1220 660C1208 740 1194 806 1186 860',
    'M1242 672C1236 732 1228 794 1222 846', 'M1262 676C1286 762 1300 852 1302 930',
    'M585 686C640 700 690 720 735 744C770 762 810 778 842 784C860 788 875 782 885 772',
    'M905 750C910 800 910 850 905 870', 'M1000 745C990 780 978 810 970 830', 'M1000 745C1015 780 1025 805 1030 830', 'M1000 745C1040 780 1070 820 1085 855',
    'M500 795C525 805 552 816 578 826',
    'M1500 955C1550 978 1600 1002 1655 1025', 'M2020 1160C2024 1135 2028 1115 2035 1095'
  ];
  // the water: tracks of boats past the quay
  var TRACKS = [
    ['#6fb3d6', 'M240 155C330 165 430 170 560 178C640 182 700 190 820 196C900 200 960 204 1000 206'],
    ['#a887d0', 'M400 152C520 170 640 200 690 214C706 230 720 246 790 264'],
    ['#e0904a', 'M300 150C340 160 380 176 410 194'],
    ['#6fb3d6', 'M2000 0C2060 40 2110 70 2150 92C2190 112 2190 142 2150 150C2080 162 2000 170 1950 180C1880 192 1800 196 1700 188'],
    ['#a887d0', 'M1700 575C1780 578 1860 586 1905 612C1950 640 2020 652 2080 664C2160 682 2220 720 2290 786C2340 830 2420 870 2550 930'],
    ['#e0904a', 'M2020 640C2070 690 2110 736 2150 760C2210 794 2270 822 2330 842C2400 866 2480 910 2550 960']
  ];
  // live oaks: [x, y, r]
  var TREES = [[132,392,74],[212,466,62],[104,516,58],[262,548,46],[428,508,40],[178,560,44],
    [1078,562,56],[1386,712,58],[1532,762,62],[1662,800,56],[1762,842,58],[1892,882,52],[2000,850,44],[2122,946,66],[2212,994,48],[2268,940,40]];
  var BENCHES = [[525,488],[612,515],[702,545],[838,595],[935,627],[1440,790],[1530,817],[1622,848],[1715,880],[1800,908]];
  var ROOF = [80, 265, 610, 770, 1110, 1620];                // party walls along the shopfront

  function el(tag, a, p) { var e = document.createElementNS(NS, tag); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function pts(a) { return a.map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' '); }
  function band(f0, f1, x0, x1) { return pts([[x0, f0(x0)], [x1, f0(x1)], [x1, f1(x1)], [x0, f1(x0)]]); }
  function line(f, x0, x1) { return 'M' + x0 + ' ' + f(x0).toFixed(1) + 'L' + x1 + ' ' + f(x1).toFixed(1); }
  var ANG = Math.atan(.336) * 180 / Math.PI;

  function build(host) {
    var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'rm', role: 'img', 'aria-label': 'River Street from above, 14 to 18 September after 5:30pm. The river runs along the top. Heat shows where people stayed: a cool purple band at the quay edge, and two hot red patches under the trees at the back, in Zone C. Letters mark what people were doing; dark lines are the routes they walked.' });
    var defs = el('defs', {}, svg);
    // watercolour: a ragged edge for canopies and a mottled wash for the water
    var f = el('filter', { id: 'rm-rag', x: '-20%', y: '-20%', width: '140%', height: '140%' }, defs);
    el('feTurbulence', { type: 'fractalNoise', baseFrequency: '.035', numOctaves: '2', seed: '3', result: 'n' }, f);
    el('feDisplacementMap', { in: 'SourceGraphic', in2: 'n', scale: '16' }, f);
    f = el('filter', { id: 'rm-wash', x: '0', y: '0', width: '100%', height: '100%' }, defs);
    el('feTurbulence', { type: 'fractalNoise', baseFrequency: '.006 .011', numOctaves: '3', seed: '11' }, f);
    el('feColorMatrix', { values: '0 0 0 0 .55  0 0 0 0 .78  0 0 0 0 .86  1.4 0 0 0 -.62' }, f);
    f = el('filter', { id: 'rm-heat', x: '-10%', y: '-10%', width: '120%', height: '120%' }, defs);
    el('feGaussianBlur', { stdDeviation: '26' }, f);
    var pat = el('pattern', { id: 'rm-pave', width: '62', height: '62', patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(' + ANG + ')' }, defs);
    el('path', { d: 'M0 0H62M0 0V62', stroke: 'rgba(120,98,70,.28)', 'stroke-width': '2', fill: 'none' }, pat);
    var land = [[0, 62], [110, 105], [790, 330], [2240, 810], [2300, 846], [2550, 958], [2550, H], [0, H]];
    var cp = el('clipPath', { id: 'rm-land' }, defs); el('polygon', { points: pts(land) }, cp);
    var lc = el('clipPath', { id: 'rm-loc' }, defs); el('circle', { cx: 2265, cy: 285, r: 234 }, lc);
    var mk = el('marker', { id: 'rm-arrow', viewBox: '0 0 10 10', refX: '7', refY: '5', markerWidth: '5', markerHeight: '5', orient: 'auto-start-reverse' }, defs);
    el('path', { d: 'M0 1L9 5L0 9', fill: 'none', stroke: '#1f4752', 'stroke-width': '1.8', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, mk);
    var vg = el('linearGradient', { id: 'rm-fadeL', x1: '0', x2: '1' }, defs);
    el('stop', { offset: '0', 'stop-color': '#f2ede3', 'stop-opacity': '1' }, vg); el('stop', { offset: '1', 'stop-color': '#f2ede3', 'stop-opacity': '0' }, vg);
    var vr = el('linearGradient', { id: 'rm-fadeR', x1: '1', x2: '0' }, defs);
    el('stop', { offset: '0', 'stop-color': '#f2ede3', 'stop-opacity': '1' }, vr); el('stop', { offset: '1', 'stop-color': '#f2ede3', 'stop-opacity': '0' }, vr);

    // ── water
    el('rect', { width: W, height: H, fill: '#245468' }, svg);
    el('rect', { width: W, height: H, filter: 'url(#rm-wash)', opacity: '.26' }, svg);
    TRACKS.forEach(function (t) { el('path', { d: t[1], fill: 'none', stroke: t[0], 'stroke-width': '3', opacity: '.8' }, svg); });

    // ── ground: paving, the pier, the dock, the street, the roofs
    var g = el('g', { 'clip-path': 'url(#rm-land)' }, svg);
    el('rect', { width: W, height: H, fill: '#dccfb6' }, g);
    el('rect', { width: W, height: H, fill: 'url(#rm-pave)' }, g);
    el('polygon', { points: pts([[0, BACK(0)], [W, BACK(W)], [W, SHOP(W)], [0, SHOP(0)]]), fill: '#5d7189' }, g);
    el('path', { d: line(BACK, 0, W), stroke: '#3c4a5c', 'stroke-width': '3', fill: 'none' }, g);
    el('path', { d: line(function (x) { return BACK(x) + 66; }, 0, W), stroke: 'rgba(255,255,255,.35)', 'stroke-width': '3', 'stroke-dasharray': '30 26', fill: 'none' }, g);
    var nx = -.316, ny = .949;
    for (var i = 0; i < ROOF.length - 1; i++) {
      var a = ROOF[i] + 12, b = ROOF[i + 1] - 12, D = 700;
      var q = [[a, SHOP(a)], [b, SHOP(b)], [b + nx * D, SHOP(b) + ny * D], [a + nx * D, SHOP(a) + ny * D]];
      el('polygon', { points: pts(q.map(function (p) { return [p[0] + 14, p[1] + 16]; })), fill: 'rgba(70,92,124,.55)' }, g);
      el('polygon', { points: pts(q), fill: '#f1e9dc', stroke: '#2c2a28', 'stroke-width': '5', 'stroke-linejoin': 'round' }, g);
      var ins = 16; el('polygon', { points: pts([[a + ins, SHOP(a + ins) + ins], [b - ins, SHOP(b - ins) + ins], [b - ins + nx * D, SHOP(b - ins) + ins + ny * D], [a + ins + nx * D, SHOP(a + ins) + ins + ny * D]]), fill: 'none', stroke: 'rgba(44,42,40,.35)', 'stroke-width': '2' }, g);
      for (var k = 0; k < 3; k++) {                       // plant on the roof: boxes and fans
        var u = a + (b - a) * (.25 + k * .25), d = 140 + ((i * 97 + k * 53) % 220), cx = u + nx * d, cy = SHOP(u) + ny * d;
        if ((i + k) % 2) el('rect', { x: cx - 22, y: cy - 16, width: 44, height: 32, fill: '#e2dacd', stroke: '#2c2a28', 'stroke-width': '2.5', transform: 'rotate(' + ANG + ' ' + cx + ' ' + cy + ')' }, g);
        else { el('circle', { cx: cx, cy: cy, r: 13, fill: '#d6cec2', stroke: '#2c2a28', 'stroke-width': '2.5' }, g); el('circle', { cx: cx + 30, cy: cy + 10, r: 13, fill: '#d6cec2', stroke: '#2c2a28', 'stroke-width': '2.5' }, g); }
      }
    }
    // the pier at the top left, and the dock along the rail
    el('polygon', { points: pts([[118, 0], [282, 0], [372, 128], [356, 152], [112, 104]]), fill: '#e8d9bf', stroke: '#2c2a28', 'stroke-width': '4' }, svg);
    el('polygon', { points: pts([[790, 262], [2232, 736], [2296, 830], [2240, 810], [790, 330]]), fill: '#e2d4bb', stroke: '#2c2a28', 'stroke-width': '4', 'stroke-linejoin': 'round' }, svg);

    // ── the plaza itself: benches, the planter, the fountain, then the trees
    BENCHES.forEach(function (bn) { var b = el('g', { transform: 'translate(' + bn[0] + ' ' + bn[1] + ') rotate(' + ANG + ')' }, svg); el('rect', { x: -32, y: -8, width: 64, height: 16, fill: '#3a3530' }, b); el('path', { d: 'M-30 -2.5H30M-30 2.5H30', stroke: '#8d8174', 'stroke-width': '1.6' }, b); });
    el('rect', { x: 2012, y: 924, width: 76, height: 76, fill: '#8fae8c', stroke: '#e9e2d4', 'stroke-width': '6', transform: 'rotate(' + ANG + ' 2050 962)' }, svg);
    el('circle', { cx: 333, cy: 405, r: 50, fill: '#5e3a33' }, svg);
    el('circle', { cx: 333, cy: 405, r: 41, fill: '#3e7fa8' }, svg);
    el('circle', { cx: 333, cy: 405, r: 26, fill: 'none', stroke: 'rgba(255,255,255,.5)', 'stroke-width': '3', class: 'rm-ripple' }, svg);
    var tg = el('g', { filter: 'url(#rm-rag)' }, svg);
    TREES.forEach(function (t) { el('circle', { cx: t[0] + t[2] * .18, cy: t[1] + t[2] * .22, r: t[2], fill: 'rgba(38,54,34,.35)' }, tg); });
    TREES.forEach(function (t) { el('circle', { cx: t[0], cy: t[1], r: t[2], fill: '#5f8a4a' }, tg); el('circle', { cx: t[0] - t[2] * .25, cy: t[1] - t[2] * .28, r: t[2] * .62, fill: '#86ad62', opacity: '.8' }, tg); });

    // ── the rail and its bollards
    el('line', { x1: RAIL[0], y1: RAIL[1], x2: RAIL[2], y2: RAIL[3], stroke: '#2a2a2a', 'stroke-width': '9', 'stroke-linecap': 'round' }, svg);
    var L = Math.hypot(RAIL[2] - RAIL[0], RAIL[3] - RAIL[1]);
    for (var s = 8; s < L; s += 97) { var bx = RAIL[0] + (RAIL[2] - RAIL[0]) * s / L, by = RAIL[1] + (RAIL[3] - RAIL[1]) * s / L; el('circle', { cx: bx, cy: by - 9, r: 7.5, fill: '#e8e2d6', stroke: '#2a2a2a', 'stroke-width': '3' }, svg); }

    // ── heat, one layer per zone, so it can build as the zones are read
    var heat = el('g', { class: 'rm-heat', 'clip-path': 'url(#rm-land)' }, svg);
    var hz = [0, 1, 2].map(function (z) { return el('g', { class: 'rm-z', 'data-z': z, filter: 'url(#rm-heat)' }, heat); });
    el('polygon', { points: band(function (x) { return .331 * x + 62; }, Z1, 0, 2300), fill: '#6a2fe0' }, hz[0]);
    el('ellipse', { cx: 330, cy: 215, rx: 118, ry: 40, fill: '#f2861c', transform: 'rotate(' + ANG + ' 330 215)' }, hz[0]);
    el('polygon', { points: band(Z1, Z2, 0, W), fill: '#79c043' }, hz[1]);
    el('polygon', { points: band(Z2, function (x) { return BACK(x) + 40; }, 0, W), fill: '#79c043' }, hz[2]);
    [['#f6d63a', 330, 405, 125, 100], ['#f6d63a', 905, 625, 280, 88], ['#f6d63a', 1960, 1000, 340, 115], ['#f6d63a', 1150, 690, 170, 62],
     ['#f2861c', 930, 650, 210, 58], ['#f2861c', 1990, 1010, 270, 78], ['#f2861c', 1125, 700, 95, 36],
     ['#d82d18', 930, 656, 135, 36], ['#d82d18', 1990, 1016, 175, 48]].forEach(function (e) {
      el('ellipse', { cx: e[1], cy: e[2], rx: e[3], ry: e[4], fill: e[0], transform: 'rotate(' + ANG + ' ' + e[1] + ' ' + e[2] + ')' }, hz[2]);
    });

    var thru = el('g', { class: 'rm-thru', 'clip-path': 'url(#rm-land)' }, svg);
    var tg2 = el('g', { filter: 'url(#rm-rag)' }, thru);
    TREES.forEach(function (t) { el('circle', { cx: t[0], cy: t[1], r: t[2], fill: '#3f6a33' }, tg2); el('circle', { cx: t[0] - t[2] * .25, cy: t[1] - t[2] * .28, r: t[2] * .55, fill: '#6f9a4f' }, tg2); });
    BENCHES.forEach(function (bn) { el('rect', { x: -32, y: -8, width: 64, height: 16, fill: '#2a2622', transform: 'translate(' + bn[0] + ' ' + bn[1] + ') rotate(' + ANG + ')' }, thru); });
    el('path', { class: 'rv-dim', 'fill-rule': 'evenodd', d: '', 'clip-path': 'url(#rm-land)' }, svg);   // the light, under the linework
    // ── zone lines and their names, as drawn
    var zl = el('g', { class: 'rm-zl' }, svg);
    [Z1, Z2].forEach(function (fz) { el('path', { d: line(fz, 0, W), stroke: '#111', 'stroke-width': '10', 'stroke-dasharray': '14 12', fill: 'none' }, zl); });
    [['ZONE A', "0′–28′ from water", 40, 140], ['ZONE B', "28′–45′ from water", 24, 246], ['ZONE C', "45′–71′ from water", 8, 336]].forEach(function (z) {
      var t = el('g', { transform: 'translate(' + z[2] + ' ' + z[3] + ') rotate(' + ANG + ')' }, zl);
      el('text', { class: 'rm-zn', x: 0, y: 0 }, t).textContent = z[0];
      el('text', { class: 'rm-zs', x: 0, y: 30 }, t).textContent = z[1];
    });

    // ── movement: routes, stops, obstructions
    var mov = el('g', { class: 'rm-mov' }, svg);
    ROUTES.forEach(function (d) { el('path', { d: d, class: 'rm-route', 'marker-end': 'url(#rm-arrow)' }, mov); });
    STOPS.forEach(function (p) { el('circle', { cx: p[0], cy: p[1], r: 7, fill: '#1f4752' }, mov); });
    CROSS.forEach(function (p) { el('path', { d: 'M' + (p[0] - 9) + ' ' + (p[1] - 9) + 'l18 18m0 -18l-18 18', stroke: '#1f4752', 'stroke-width': '3.5', 'stroke-linecap': 'round' }, mov); });

    // ── activity
    var act = el('g', { class: 'rm-act' }, svg), az = [0, 1, 2, 3].map(function (z) { return el('g', { class: 'rm-z', 'data-z': Math.min(z, 2) }, act); });
    ACT.forEach(function (a) {
      var t = el('text', { x: a[1], y: a[2], class: 'rm-a', 'data-act': a[0], 'text-anchor': 'middle' }, az[a[3]]);
      t.textContent = a[0];
    });

    // ── where this is: the locator
    el('line', { x1: 1395, y1: 550, x2: 2036, y2: 362, stroke: '#c4664a', 'stroke-width': '11', 'stroke-linecap': 'round' }, svg);
    var loc = el('g', { 'clip-path': 'url(#rm-loc)' }, svg);
    el('rect', { x: 2020, y: 40, width: 500, height: 500, fill: '#efe7d9' }, loc);
    el('polygon', { points: pts([[2020, 40], [2520, 40], [2520, 300], [2020, 196]]), fill: '#24505f' }, loc);
    el('path', { d: 'M2230 140C2300 150 2400 168 2510 196', stroke: 'rgba(255,255,255,.7)', 'stroke-width': '3', 'stroke-dasharray': '12 10', fill: 'none' }, loc);
    el('rect', { x: 2196, y: 158, width: 70, height: 24, rx: 5, fill: '#f4f1ea', stroke: '#2a2a2a', 'stroke-width': '2.5', transform: 'rotate(12 2231 170)' }, loc);
    [[2020, 238, 2520, 340], [2020, 346, 2520, 448]].forEach(function (r) { el('line', { x1: r[0], y1: r[1], x2: r[2], y2: r[3], stroke: '#fff', 'stroke-width': '22' }, loc); });
    [[2090, 210, 2050, 520], [2250, 240, 2215, 540], [2410, 276, 2380, 540]].forEach(function (r) { el('line', { x1: r[0], y1: r[1], x2: r[2], y2: r[3], stroke: '#fff', 'stroke-width': '16' }, loc); });
    for (var bxi = 0; bxi < 4; bxi++) for (var byi = 0; byi < 3; byi++) {
      var X = 2108 + bxi * 160 - byi * 34, Y = 262 + byi * 104 + bxi * 32;
      el('rect', { x: X, y: Y, width: 120, height: 66, fill: '#d9d2c6', stroke: '#b9b1a4', 'stroke-width': '2', transform: 'rotate(11.5 ' + X + ' ' + Y + ')' }, loc);
      el('circle', { cx: X + 22, cy: Y + 82, r: 14, fill: '#6f9658' }, loc); el('circle', { cx: X + 96, cy: Y + 90, r: 12, fill: '#6f9658' }, loc);
    }
    el('polygon', { points: pts([[2300, 212], [2452, 244], [2446, 284], [2294, 252]]), fill: 'rgba(214,66,52,.25)', stroke: '#d64234', 'stroke-width': '5' }, loc);
    el('circle', { cx: 2318, cy: 216, r: 12, fill: '#3b82f6', stroke: '#fff', 'stroke-width': '5' }, loc);
    [['Savannah Belles Ferry', 2330, 158, 10], ['Rousakis Riverfront Plaza', 2128, 222, 11.5], ['East River St', 2240, 284, 11.5], ['Yamacraw Bluff', 2400, 300, 0], ['E Bay St', 2140, 372, 11.5], ['Bull St', 2058, 392, -76]].forEach(function (l) {
      el('text', { x: l[1], y: l[2], class: 'rm-loc-t' + (l[2] < 200 ? ' on-water' : ''), transform: 'rotate(' + l[3] + ' ' + l[1] + ' ' + l[2] + ')' }, loc).textContent = l[0];
    });
    el('circle', { cx: 2265, cy: 285, r: 245, fill: 'none', stroke: '#c4664a', 'stroke-width': '22' }, svg);

    // the board's paper edge
    el('rect', { x: 0, y: 0, width: 70, height: H, fill: 'url(#rm-fadeL)' }, svg);
    el('rect', { x: W - 160, y: 820, width: 160, height: H - 820, fill: 'url(#rm-fadeR)' }, svg);

    // spotlight: dims the zones not being read
    el('line', { class: 'rv-edge', 'data-e': '0' }, svg); el('line', { class: 'rv-edge', 'data-e': '1' }, svg);
    var dn = el('g', { class: 'rv-dimn' }, svg);
    el('line', { class: 'rv-dl' }, dn); el('line', { class: 'rv-dt', 'data-t': '0' }, dn); el('line', { class: 'rv-dt', 'data-t': '1' }, dn); el('text', { class: 'rv-dx' }, dn);

    host.insertBefore(svg, host.firstChild);
    // a reading of each letter, on hover
    var tip = document.createElement('div'); tip.className = 'rm-tip'; host.appendChild(tip);
    svg.addEventListener('pointerover', function (e) {
      var t = e.target.closest && e.target.closest('[data-act]'); if (!t) { tip.classList.remove('on'); return; }
      var r = host.getBoundingClientRect(), b = t.getBoundingClientRect();
      tip.innerHTML = '<b>' + t.dataset.act + '</b>' + NAME[t.dataset.act];
      tip.style.left = (b.left - r.left + b.width / 2) + 'px'; tip.style.top = (b.top - r.top) + 'px'; tip.classList.add('on');
    });
    svg.addEventListener('pointerleave', function () { tip.classList.remove('on'); });
    return svg;
  }

  window.RiverMap = { build: build, W: W, H: H };
})();
