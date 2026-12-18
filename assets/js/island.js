/* ==========================================================
   刘佳琪 · 小岛 v3.0 — 场景 / 角色 / 相机 / 探索
   ========================================================== */
(function () {
  'use strict';
  var UI = window.UI, CFG = window.ISLAND, D = UI.D;
  var $ = UI.$, $$ = UI.$$, Snd = UI.Snd, reduce = UI.reduce, store = UI.store, toast = UI.toast;
  var W = CFG.world, ZONES = CFG.zones, SECRET = CFG.secret;
  var svg = $('#scene');

  /* ---------- 小工具 ---------- */
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var R = rng(20261218);
  function n1(x) { return Math.round(x * 10) / 10; }
  function dist(ax, ay, bx, by) { return Math.sqrt((ax - bx) * (ax - bx) + (ay - by) * (ay - by)); }

  /* 有机海岸线：用谐波扰动 + Catmull-Rom 转贝塞尔 */
  function blobPath(cx, cy, rx, ry, seedAmp, steps) {
    steps = steps || 26;
    var pts = [];
    for (var i = 0; i < steps; i++) {
      var a = i / steps * Math.PI * 2;
      var k = 1 + Math.sin(a * 3 + 0.6) * seedAmp * 0.5 + Math.cos(a * 5 + 2.1) * seedAmp * 0.3 + Math.sin(a * 2 - 1.2) * seedAmp * 0.35;
      pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
    }
    var d = 'M' + n1(pts[0][0]) + ',' + n1(pts[0][1]);
    for (var j = 0; j < pts.length; j++) {
      var p0 = pts[(j - 1 + pts.length) % pts.length], p1 = pts[j], p2 = pts[(j + 1) % pts.length], p3 = pts[(j + 2) % pts.length];
      var c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
      var c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += ' C' + n1(c1x) + ',' + n1(c1y) + ' ' + n1(c2x) + ',' + n1(c2y) + ' ' + n1(p2[0]) + ',' + n1(p2[1]);
    }
    return d + ' Z';
  }

  var PALMS = [[268, 664], [560, 862], [1385, 600], [1120, 822], [790, 890], [238, 548], [902, 182]];

  /* ---------- 装饰 ---------- */
  function tree(x, y, s, tone) {
    return '<g class="deco tree' + (tone ? ' t' + tone : '') + '" transform="translate(' + n1(x) + ',' + n1(y) + ') scale(' + n1(s) + ')">' +
      '<ellipse class="dshadow" cx="0" cy="2" rx="17" ry="6"/>' +
      '<rect class="trunk" x="-3.4" y="-20" width="6.8" height="22" rx="2.6"/>' +
      '<circle class="leaf" cx="0" cy="-33" r="17"/>' +
      '<circle class="leaf leaf--b" cx="-12" cy="-24" r="12"/>' +
      '<circle class="leaf leaf--b" cx="12" cy="-25" r="11"/>' +
      '<circle class="leaf leaf--c" cx="4" cy="-42" r="10"/></g>';
  }
  function palm(x, y, s) {
    return '<g class="deco palm" transform="translate(' + n1(x) + ',' + n1(y) + ') scale(' + n1(s) + ')">' +
      '<ellipse class="dshadow" cx="0" cy="2" rx="15" ry="5"/>' +
      '<path class="trunk" d="M-3,0 C-1,-16 3,-26 9,-34 L13,-31 C6,-23 3,-13 3,0 Z"/>' +
      '<g transform="translate(11,-33)">' +
      '<path class="frond" d="M0,0 C-14,-8 -26,-4 -32,4 C-22,-2 -10,-2 0,0 Z"/>' +
      '<path class="frond" d="M0,0 C14,-10 27,-7 33,2 C22,-4 10,-3 0,0 Z"/>' +
      '<path class="frond" d="M0,0 C-6,-14 -2,-25 6,-31 C0,-20 1,-9 0,0 Z"/>' +
      '<path class="frond frond--b" d="M0,0 C10,-12 22,-15 30,-11 C19,-11 8,-6 0,0 Z"/></g>' +
      '<circle class="coco" cx="7" cy="-29" r="3"/><circle class="coco" cx="13" cy="-27" r="2.6"/></g>';
  }
  function rock(x, y, s) {
    return '<g class="deco rock" transform="translate(' + n1(x) + ',' + n1(y) + ') scale(' + n1(s) + ')">' +
      '<ellipse class="dshadow" cx="0" cy="2" rx="16" ry="5"/>' +
      '<path class="rk" d="M-16,0 L-9,-13 L2,-17 L13,-9 L16,0 Z"/>' +
      '<path class="rk rk--l" d="M-9,-13 L2,-17 L1,-6 Z"/></g>';
  }
  function bush(x, y, s) {
    return '<g class="deco bush" transform="translate(' + n1(x) + ',' + n1(y) + ') scale(' + n1(s) + ')">' +
      '<ellipse class="dshadow" cx="0" cy="2" rx="13" ry="4"/>' +
      '<circle class="leaf leaf--b" cx="-6" cy="-6" r="8"/><circle class="leaf" cx="5" cy="-8" r="9"/>' +
      '<circle class="flw" cx="8" cy="-12" r="1.8"/><circle class="flw" cx="-7" cy="-10" r="1.6"/></g>';
  }
  function tuft(x, y, s) {
    return '<g class="deco tuft" transform="translate(' + n1(x) + ',' + n1(y) + ') scale(' + n1(s) + ')">' +
      '<path class="grass" d="M0,0 C-2,-6 -5,-9 -8,-11 M0,0 C0,-7 1,-11 2,-14 M0,0 C3,-6 6,-8 9,-10"/></g>';
  }

  /* ---------- 建筑 ---------- */
  function bld(z, inner, hot) {
    var s = z.size || 1;
    hot = z.hw || hot || 80;
    return '<g class="bld" data-zone="' + z.id + '" tabindex="0" role="button" aria-label="' + UI.esc(z.name + '：' + z.sign) + '" transform="translate(' + z.x + ',' + z.y + ')">' +
      '<title>' + UI.esc(z.name + ' — ' + z.tab) + '</title>' +
      '<g class="bld__s" transform="scale(' + s + ')"><g class="bld__lift">' +
        '<ellipse class="bshadow" cx="0" cy="4" rx="' + (hot || 80) + '" ry="' + ((hot || 80) * 0.26) + '"/>' +
        inner +
        '<rect class="hot" x="-' + (hot || 80) + '" y="-' + ((hot || 80) * 2.1) + '" width="' + (hot || 80) * 2 + '" height="' + ((hot || 80) * 2.2) + '"/>' +
      '</g></g>' +
      '<g class="plate" transform="translate(0,' + (26 * s) + ')"><g class="plate__in">' +
        '<rect class="plate__bg" x="-' + (z.name.length * 8 + 26) + '" y="-15" width="' + (z.name.length * 16 + 52) + '" height="30" rx="9"/>' +
        '<text class="plate__n" x="0" y="-1" text-anchor="middle">' + UI.esc(z.name) + '</text>' +
        '<text class="plate__s" x="0" y="11" text-anchor="middle">' + UI.esc(z.sign) + '</text>' +
      '</g></g></g>';
  }

  function keepSVG(z) {
    return bld(z, '' +
      '<g class="keep">' +
        (z.beacon ? '<path class="beacon" d="M-14,-150 L14,-150 L44,-330 L-44,-330 Z"/>' : '') +
        '<rect class="wall" x="-92" y="-116" width="184" height="116" rx="4"/>' +
        '<g class="crenel">' + [-92, -66, -40, -14, 12, 38, 64].map(function (x) { return '<rect class="wall" x="' + x + '" y="-130" width="18" height="18" rx="2"/>'; }).join('') + '</g>' +
        '<rect class="wall wall--s" x="-92" y="-116" width="184" height="10" />' +
        '<rect class="tower" x="-124" y="-176" width="52" height="176" rx="4"/>' +
        '<path class="roof" d="M-132,-176 L-98,-232 L-64,-176 Z"/>' +
        '<rect class="tower" x="72" y="-176" width="52" height="176" rx="4"/>' +
        '<path class="roof" d="M64,-176 L98,-232 L132,-176 Z"/>' +
        '<rect class="glass" x="-112" y="-150" width="16" height="22" rx="8"/>' +
        '<rect class="glass" x="92" y="-150" width="16" height="22" rx="8"/>' +
        '<rect class="glass" x="-58" y="-96" width="18" height="24" rx="9"/>' +
        '<rect class="glass" x="40" y="-96" width="18" height="24" rx="9"/>' +
        '<path class="gate" d="M-24,0 L-24,-46 A24,24 0 0 1 24,-46 L24,0 Z"/>' +
        '<path class="gate gate--i" d="M-16,0 L-16,-42 A16,16 0 0 1 16,-42 L16,0 Z"/>' +
        '<rect class="metal" x="-30" y="-58" width="60" height="7" rx="3"/>' +
        '<line class="pole" x1="0" y1="-130" x2="0" y2="-196"/>' +
        '<path class="flag" d="M0,-196 L44,-186 L0,-172 Z"/>' +
        '<text class="signword" x="0" y="-146" text-anchor="middle">主线</text>' +
      '</g>', 120);
  }
  function lighthouseSVG(z) {
    return bld(z, '' +
      '<g class="lh">' +
        '<path class="rockbase" d="M-56,4 L-38,-16 L34,-18 L56,4 Z"/>' +
        '<path class="wall" d="M-30,-14 L-19,-176 L19,-176 L30,-14 Z"/>' +
        '<g class="stripe">' +
          '<path class="roof" d="M-25.5,-58 L25.5,-58 L23.5,-84 L-23.5,-84 Z"/>' +
          '<path class="roof" d="M-21.5,-128 L21.5,-128 L19.5,-154 L-19.5,-154 Z"/>' +
        '</g>' +
        '<rect class="metal" x="-27" y="-190" width="54" height="14" rx="4"/>' +
        '<rect class="glass lamp" x="-15" y="-222" width="30" height="32" rx="6"/>' +
        '<path class="roof" d="M-22,-222 L0,-246 L22,-222 Z"/>' +
        '<g class="lbeamwrap"><path class="lbeam" d="M0,-206 L430,-272 L430,-140 Z"/>' +
          '<animateTransform attributeName="transform" type="rotate" values="-9 0 -206;16 0 -206;-9 0 -206" dur="9s" repeatCount="indefinite"/></g>' +
        '<circle class="blink" cx="0" cy="-206" r="7"/>' +
      '</g>', 62);
  }
  function tavernSVG(z) {
    return bld(z, '' +
      '<g class="tav">' +
        '<rect class="wood" x="-76" y="-82" width="152" height="82" rx="4"/>' +
        '<path class="roof" d="M-92,-82 L0,-140 L92,-82 Z"/>' +
        '<path class="roof roof--l" d="M-92,-82 L0,-140 L0,-132 L-80,-80 Z"/>' +
        '<rect class="chimney" x="40" y="-152" width="18" height="40" rx="3"/>' +
        '<g class="smoke"><circle cx="49" cy="-160" r="6"/><circle cx="55" cy="-176" r="8"/><circle cx="47" cy="-194" r="10"/></g>' +
        '<rect class="glass" x="-58" y="-62" width="26" height="26" rx="5"/>' +
        '<rect class="glass" x="32" y="-62" width="26" height="26" rx="5"/>' +
        '<rect class="door" x="-14" y="-52" width="28" height="52" rx="4"/>' +
        '<circle class="knob" cx="9" cy="-26" r="2.4"/>' +
        '<g class="hangsign"><line class="pole" x1="-76" y1="-70" x2="-104" y2="-70"/>' +
        '<rect class="signbd" x="-124" y="-68" width="34" height="26" rx="5"/>' +
        '<text class="signtx" x="-107" y="-50" text-anchor="middle">酒</text></g>' +
        '<rect class="lantern" x="-92" y="-96" width="10" height="14" rx="3"/>' +
      '</g>', 84);
  }
  function hallSVG(z) {
    return bld(z, '' +
      '<g class="hall">' +
        '<path class="step" d="M-96,0 L96,0 L88,-12 L-88,-12 Z"/>' +
        '<path class="step" d="M-88,-12 L88,-12 L82,-22 L-82,-22 Z"/>' +
        '<rect class="wall" x="-78" y="-96" width="156" height="74" rx="3"/>' +
        [-64, -26, 12, 50].map(function (x) { return '<rect class="col" x="' + x + '" y="-92" width="14" height="70" rx="4"/>'; }).join('') +
        '<path class="roof" d="M-92,-96 L0,-146 L92,-96 Z"/>' +
        '<path class="pedi" d="M-70,-100 L0,-138 L70,-100 Z"/>' +
        '<circle class="emblem" cx="0" cy="-114" r="9"/>' +
        '<rect class="banner" x="-70" y="-92" width="12" height="40" rx="3"/>' +
        '<rect class="banner banner--b" x="58" y="-92" width="12" height="40" rx="3"/>' +
      '</g>', 92);
  }
  function studioSVG(z) {
    return bld(z, '' +
      '<g class="studio">' +
        '<rect class="metal" x="-84" y="-78" width="168" height="78" rx="6"/>' +
        '<rect class="wall" x="-84" y="-78" width="168" height="14" rx="6"/>' +
        '<rect class="glasswide" x="-64" y="-56" width="82" height="38" rx="5"/>' +
        '<rect class="door" x="34" y="-56" width="30" height="56" rx="4"/>' +
        '<g class="dish"><line class="pole" x1="58" y1="-78" x2="58" y2="-116"/>' +
        '<path class="metal" d="M40,-124 A22,22 0 0 1 76,-124 L58,-112 Z"/></g>' +
        '<g class="onair"><rect class="onair__bd" x="-64" y="-104" width="62" height="22" rx="6"/>' +
        '<text class="onair__tx" x="-33" y="-88" text-anchor="middle">ON AIR</text></g>' +
        '<circle class="blink blink--b" cx="76" cy="-93" r="4"/>' +
      '</g>', 88);
  }
  function workshopSVG(z) {
    return bld(z, '' +
      '<g class="ws">' +
        '<rect class="wood" x="-80" y="-72" width="160" height="72" rx="4"/>' +
        '<path class="roof" d="M-92,-72 L-46,-104 L-46,-72 Z"/>' +
        '<path class="roof" d="M-46,-104 L0,-72 L-46,-72 Z" opacity=".82"/>' +
        '<path class="roof" d="M0,-104 L46,-72 L0,-72 Z"/>' +
        '<path class="roof" d="M46,-104 L92,-72 L46,-72 Z" opacity=".82"/>' +
        '<rect class="glass" x="-62" y="-52" width="30" height="24" rx="4"/>' +
        '<rect class="door" x="20" y="-50" width="34" height="50" rx="4"/>' +
        '<g transform="translate(-16,-88)"><g class="gearico">' +
          '<circle class="metal" cx="0" cy="0" r="15"/>' +
          [0, 45, 90, 135, 180, 225, 270, 315].map(function (a) {
            return '<rect class="metal" x="-4" y="-21" width="8" height="9" rx="2" transform="rotate(' + a + ')"/>';
          }).join('') +
          '<circle class="gearhole" cx="0" cy="0" r="5.5"/></g></g>' +
        '<rect class="bench" x="-80" y="-14" width="52" height="14" rx="3"/>' +
      '</g>', 88);
  }
  function observatorySVG(z) {
    return bld(z, '' +
      '<g class="obs">' +
        '<path class="hill" d="M-118,4 C-70,-26 70,-26 118,4 Z"/>' +
        '<rect class="wall" x="-46" y="-74" width="92" height="66" rx="4"/>' +
        '<rect class="stone" x="-52" y="-16" width="104" height="14" rx="4"/>' +
        '<path class="dome" d="M-48,-74 A48,48 0 0 1 48,-74 Z"/>' +
        '<path class="slit" d="M-6,-120 L6,-120 L10,-74 L-10,-74 Z"/>' +
        '<rect class="scope" x="-4" y="-128" width="30" height="10" rx="5" transform="rotate(-24 0 -100)"/>' +
        '<circle class="glass star" cx="-24" cy="-96" r="5"/>' +
        '<line class="railing" x1="-52" y1="-16" x2="52" y2="-16"/>' +
      '</g>', 86);
  }
  function campSVG(z) {
    return bld(z, '' +
      '<g class="camp">' +
        '<path class="tent" d="M-84,0 L-42,-72 L0,0 Z"/>' +
        '<path class="tent tent--b" d="M-52,0 L-42,-72 L-32,0 Z"/>' +
        '<path class="tentdoor" d="M-48,0 L-42,-30 L-36,0 Z"/>' +
        '<path class="tent" d="M28,0 L62,-56 L96,0 Z"/>' +
        '<path class="tent tent--b" d="M52,0 L62,-56 L72,0 Z"/>' +
        '<g class="fire" transform="translate(-4,0)">' +
          '<rect class="log" x="-20" y="-8" width="40" height="8" rx="4"/>' +
          '<rect class="log" x="-16" y="-14" width="34" height="7" rx="3.5" transform="rotate(-12)"/>' +
          '<path class="flame" d="M0,-42 C12,-30 14,-18 0,-10 C-14,-18 -12,-30 0,-42 Z"/>' +
          '<path class="flame flame--in" d="M0,-32 C6,-25 7,-17 0,-12 C-7,-17 -6,-25 0,-32 Z"/>' +
          '<circle class="ember" cx="-9" cy="-52" r="2.2"/><circle class="ember" cx="8" cy="-60" r="1.8"/></g>' +
        '<rect class="log log--seat" x="-56" y="-14" width="26" height="12" rx="5"/>' +
        '<rect class="log log--seat" x="30" y="-14" width="26" height="12" rx="5"/>' +
        '<g class="mailbox" transform="translate(-104,0)"><rect class="pole" x="-3" y="-40" width="6" height="40"/>' +
        '<rect class="box" x="-16" y="-58" width="32" height="22" rx="6"/><rect class="boxslot" x="-9" y="-50" width="18" height="4" rx="2"/></g>' +
      '</g>', 96);
  }
  function dockSVG(z) {
    var planks = '';
    for (var i = 0; i < 7; i++) planks += '<line class="plankline" x1="-38" y1="' + (12 + i * 15) + '" x2="38" y2="' + (12 + i * 15) + '"/>';
    return bld(z, '' +
      '<g class="dock">' +
        '<g transform="rotate(26)"><g class="pier">' +
          '<rect class="pierdeck" x="-40" y="-6" width="80" height="118" rx="5"/>' + planks +
          '<rect class="pierpost" x="-48" y="26" width="9" height="46" rx="3"/>' +
          '<rect class="pierpost" x="39" y="52" width="9" height="46" rx="3"/>' +
          '<rect class="pierpost" x="-48" y="80" width="9" height="40" rx="3"/>' +
        '</g></g>' +
        '<g transform="translate(-92,96)"><g class="boat">' +
          '<path class="hull" d="M-40,0 L40,0 L28,19 L-28,19 Z"/>' +
          '<line class="mast" x1="0" y1="0" x2="0" y2="-44"/>' +
          '<path class="sail" d="M2,-42 L28,-6 L2,-6 Z"/>' +
          '<path class="sail sail--b" d="M-2,-36 L-22,-6 L-2,-6 Z"/></g></g>' +
        '<path class="rope" d="M-58,-16 C-76,4 -84,40 -86,74"/>' +
        '<rect class="post" x="-66" y="-62" width="11" height="62" rx="3"/>' +
        '<rect class="post" x="55" y="-62" width="11" height="62" rx="3"/>' +
        '<path class="arch" d="M-60,-56 A62,50 0 0 1 60,-56" />' +
        '<rect class="signbd2" x="-48" y="-100" width="96" height="31" rx="8"/>' +
        '<text class="signtx2" x="0" y="-79" text-anchor="middle">欢迎登陆</text>' +
        '<rect class="lantern" x="-72" y="-78" width="11" height="15" rx="3"/>' +
      '</g>', 90);
  }
  function hutSVG(z) {
    return bld(z, '' +
      '<g class="hut">' +
        '<rect class="wood" x="-40" y="-46" width="80" height="46" rx="4"/>' +
        '<path class="roof" d="M-52,-46 L0,-84 L52,-46 Z"/>' +
        '<rect class="door" x="-12" y="-32" width="24" height="32" rx="4"/>' +
        '<rect class="glass" x="18" y="-36" width="16" height="16" rx="3"/>' +
        '<text class="starword" x="0" y="-96" text-anchor="middle">✦</text>' +
      '</g>', 56);
  }
  var SHAPES = { keep: keepSVG, lighthouse: lighthouseSVG, tavern: tavernSVG, hall: hallSVG, studio: studioSVG, workshop: workshopSVG, observatory: observatorySVG, camp: campSVG, dock: dockSVG, hut: hutSVG };

  /* ---------- 场景组装 ---------- */
  function buildScene() {
    var s = '';
    s += '<defs>' +
      '<linearGradient id="gSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="seaA"/><stop offset="1" class="seaB"/></linearGradient>' +
      '<linearGradient id="gSand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="sandA"/><stop offset="1" class="sandB"/></linearGradient>' +
      '<linearGradient id="gGrass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="grassA"/><stop offset="1" class="grassB"/></linearGradient>' +
      '<radialGradient id="gGlow"><stop offset="0" class="glowA"/><stop offset="1" class="glowB"/></radialGradient>' +
      '<filter id="soft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="9"/></filter>' +
      '</defs>';

    /* 海 */
    s += '<rect class="sea" x="-400" y="-400" width="2400" height="1800" fill="url(#gSea)"/>';
    s += '<g class="waves">';
    for (var wi = 0; wi < 16; wi++) {
      var wy = 60 + wi * 62 + (wi % 2 ? 18 : 0), wx = -200 + (wi % 3) * 120;
      s += '<path class="wave w' + (wi % 3) + '" d="M' + wx + ',' + wy + ' q60,-13 120,0 t120,0 t120,0 t120,0 t120,0 t120,0 t120,0"/>';
    }
    s += '</g>';

    /* 岛 */
    s += '<g class="island">';
    s += '<path class="shallow" d="' + blobPath(W.cx, W.cy, W.rx * 1.14, W.ry * 1.16, 0.075) + '"/>';
    s += '<path class="foam" d="' + blobPath(W.cx, W.cy, W.rx * 1.06, W.ry * 1.08, 0.075) + '"/>';
    s += '<path class="sand" fill="url(#gSand)" d="' + blobPath(W.cx, W.cy, W.rx, W.ry, 0.075) + '"/>';
    s += '<path class="grassland" fill="url(#gGrass)" d="' + blobPath(W.cx, W.cy - 12, W.rx * 0.88, W.ry * 0.84, 0.09) + '"/>';
    s += '<path class="grasspatch" d="' + blobPath(620, 700, 215, 120, 0.14) + '"/>';
    s += '<path class="grasspatch" d="' + blobPath(1100, 440, 235, 140, 0.12) + '"/>';
    s += '<path class="grasspatch" d="' + blobPath(460, 470, 175, 110, 0.15) + '"/>';
    s += '<ellipse class="pond" cx="1038" cy="588" rx="64" ry="33"/>';
    s += '<ellipse class="pond pond--l" cx="1026" cy="582" rx="34" ry="16"/>';
    /* 北部山脉 */
    s += '<g class="mtn" transform="translate(0,130) scale(1,0.78)">' +
      '<path class="m1" d="M830,300 L930,120 L1010,300 Z"/><path class="m1s" d="M905,164 L930,120 L958,172 L936,160 L920,176 Z"/>' +
      '<path class="m2" d="M960,306 L1080,86 L1190,306 Z"/><path class="m2s" d="M1046,148 L1080,86 L1116,152 L1090,138 L1066,158 Z"/>' +
      '<path class="m3" d="M700,318 L786,182 L878,318 Z"/><path class="m3s" d="M762,222 L786,182 L812,224 L790,214 Z"/>' +
      '</g>';
    s += '</g>';

    /* 小路 */
    var keep = ZONES.filter(function (z) { return z.id === 'keep'; })[0];
    s += '<g class="trails">';
    ZONES.forEach(function (z) {
      if (z.id === 'keep') return;
      var mx = (z.x + keep.x) / 2 + (z.y > keep.y ? 46 : -46), my = (z.y + keep.y) / 2 + (z.x > keep.x ? -30 : 30);
      s += '<path class="trail" d="M' + keep.x + ',' + (keep.y + 40) + ' Q' + mx + ',' + my + ' ' + z.x + ',' + (z.y + 18) + '"/>';
    });
    s += '<path class="trail trail--main" d="M' + (ZONES[0].x + 40) + ',' + (ZONES[0].y + 20) + ' Q' + 560 + ',' + 640 + ' ' + keep.x + ',' + (keep.y + 46) + '"/>';
    s += '</g>';

    /* 装饰（避开建筑） */
    function clear(x, y, r) {
      return ZONES.concat([SECRET]).every(function (z) { return dist(x, y, z.x, z.y) > (r + (z.hw || 80) * (z.size || 1)); });
    }
    function inside(x, y, k) {
      var dx = (x - W.cx) / (W.rx * (k || 0.86)), dy = (y - W.cy) / (W.ry * (k || 0.84));
      return dx * dx + dy * dy < 1;
    }
    s += '<g class="decor">';
    var placed = 0, guard = 0;
    while (placed < 46 && guard < 900) {
      guard++;
      var x = 180 + R() * 1240, y = 200 + R() * 640;
      if (!inside(x, y, 0.9)) continue;
      if (!clear(x, y, 30)) continue;
      var t = R();
      if (t < 0.42) s += tree(x, y, 0.7 + R() * 0.7, R() < 0.3 ? 2 : (R() < 0.5 ? 3 : 0));
      else if (t < 0.6) s += bush(x, y, 0.7 + R() * 0.7);
      else if (t < 0.74) s += rock(x, y, 0.6 + R() * 0.8);
      else s += tuft(x, y, 0.8 + R() * 0.9);
      placed++;
    }
    /* 沙滩椰树 */
    PALMS.forEach(function (p, i) { s += palm(p[0], p[1], 0.9 + (i % 3) * 0.16); });
    s += '</g>';

    /* 建筑 */
    s += '<g class="buildings">';
    ZONES.forEach(function (z) { s += (SHAPES[z.kind] || hutSVG)(z); });
    s += '</g>';

    /* 隐藏小屋（默认不渲染） */
    s += '<g id="secretWrap" class="secret hidden"></g>';

    /* 道具 */
    s += '<g class="props">' + CFG.props.map(function (p) {
      if (p.kind === 'bottle') return '<g class="prop" data-prop="' + p.id + '" transform="translate(' + p.x + ',' + p.y + ')"><ellipse class="dshadow" cx="0" cy="3" rx="13" ry="4"/><path class="bottle" d="M-6,-16 L6,-16 L8,2 L-8,2 Z"/><rect class="cork" x="-3" y="-21" width="6" height="6" rx="2"/><path class="msg" d="M-4,-9 L4,-9 M-4,-4 L2,-4"/></g>';
      if (p.kind === 'signpost') return '<g class="prop" data-prop="' + p.id + '" transform="translate(' + p.x + ',' + p.y + ')"><rect class="post" x="-3" y="-52" width="6" height="52" rx="2"/><rect class="sboard" x="-44" y="-50" width="52" height="15" rx="4"/><rect class="sboard sboard--b" x="-8" y="-33" width="52" height="15" rx="4"/></g>';
      return '<g class="prop gull" data-prop="' + p.id + '" transform="translate(' + p.x + ',' + p.y + ')"><path class="gullw" d="M-16,0 C-8,-9 -3,-4 0,0 C3,-4 8,-9 16,0"/></g>';
    }).join('') + '</g>';

    /* 星星（夜间） */
    s += '<g class="stars">';
    for (var si = 0; si < 70; si++) {
      var sx = R() * 1600, sy = R() * 560;
      s += '<circle class="star" cx="' + n1(sx) + '" cy="' + n1(sy) + '" r="' + n1(0.9 + R() * 1.7) + '" style="animation-delay:' + n1(R() * 4) + 's"/>';
    }
    s += '</g>';

    /* 飞鸟 */
    s += '<g class="birds"><g class="bird b1"><path d="M-11,0 C-5,-7 -2,-3 0,0 C2,-3 5,-7 11,0"/></g>' +
      '<g class="bird b2"><path d="M-9,0 C-4,-6 -2,-3 0,0 C2,-3 4,-6 9,0"/></g></g>';

    /* 角色 */
    s += '<g id="me" class="me"><ellipse class="mshadow" cx="0" cy="2" rx="13" ry="4.6"/>' +
      '<g class="mbody">' +
        '<rect class="mleg mleg--l" x="-6" y="-15" width="5" height="16" rx="2.4"/>' +
        '<rect class="mleg mleg--r" x="1" y="-15" width="5" height="16" rx="2.4"/>' +
        '<rect class="mtorso" x="-8" y="-33" width="16" height="20" rx="6"/>' +
        '<rect class="mbag" x="-13" y="-31" width="7" height="14" rx="3"/>' +
        '<circle class="mhead" cx="0" cy="-41" r="8.4"/>' +
        '<path class="mhair" d="M-8.6,-43 A8.6,8.6 0 0 1 8.6,-43 L8.6,-46 C4,-52 -4,-52 -8.6,-46 Z"/>' +
        '<circle class="meye" cx="3" cy="-41" r="1.2"/>' +
      '</g></g>';

    /* 提示气泡（SVG 内） */
    s += '<g id="bubble" class="bubble" opacity="0"><rect class="bubble__bg" x="-70" y="-34" width="140" height="26" rx="13"/>' +
      '<path class="bubble__tg" d="M-6,-8 L6,-8 L0,0 Z"/><text class="bubble__tx" id="bubbleTx" x="0" y="-16" text-anchor="middle">…</text></g>';

    svg.innerHTML = s;
  }

  /* ---------- 相机 ---------- */
  var view = { x: 0, y: 0, w: W.w, h: W.h };
  var vTarget = { x: 0, y: 0, w: W.w, h: W.h };
  function applyView() { svg.setAttribute('viewBox', n1(view.x) + ' ' + n1(view.y) + ' ' + n1(view.w) + ' ' + n1(view.h)); }
  function clampView(v) {
    v.w = Math.max(360, Math.min(W.w * 1.5, v.w));
    v.h = v.w * (W.h / W.w);
    v.x = Math.max(-500, Math.min(W.w - v.w + 500, v.x));
    v.y = Math.max(-420, Math.min(W.h - v.h + 420, v.y));
    return v;
  }
  function gotoView(v) { vTarget = clampView({ x: v.x, y: v.y, w: v.w, h: v.w * (W.h / W.w) }); }
  function fitAll() { gotoView({ x: 0, y: 0, w: W.w }); }
  function zoomOn(x, y, w, ax, ay) {
    ax = ax == null ? 0.5 : ax; ay = ay == null ? 0.46 : ay;
    var h = w * (W.h / W.w);
    gotoView({ x: x - w * ax, y: y - h * ay, w: w });
  }
  function toWorld(cx, cy) {
    var r = svg.getBoundingClientRect();
    if (!r.width || !r.height) return { x: cx, y: cy };
    var s = Math.min(r.width / view.w, r.height / view.h);
    var ox = (r.width - view.w * s) / 2, oy = (r.height - view.h * s) / 2;
    return { x: view.x + (cx - r.left - ox) / s, y: view.y + (cy - r.top - oy) / s };
  }
  function toScreen(wx, wy) {
    var r = svg.getBoundingClientRect();
    var s = Math.min(r.width / view.w, r.height / view.h);
    var ox = (r.width - view.w * s) / 2, oy = (r.height - view.h * s) / 2;
    return { x: (wx - view.x) * s + ox, y: (wy - view.y) * s + oy };
  }

  /* ---------- 角色 ---------- */
  var me = { x: ZONES[0].x + 70, y: ZONES[0].y + 26, tx: null, ty: null, vx: 0, vy: 0, dir: 1, walking: false, stepT: 0 };
  var SPEED = 250; // 世界单位 / 秒
  function insideIsland(x, y, k) {
    var dx = (x - W.cx) / (W.rx * (k || 0.9)), dy = (y - W.cy) / (W.ry * (k || 0.88));
    return dx * dx + dy * dy <= 1;
  }
  function clampToIsland(x, y) {
    if (insideIsland(x, y)) return { x: x, y: y };
    var dx = x - W.cx, dy = y - W.cy, rx = W.rx * 0.9, ry = W.ry * 0.88;
    var a = Math.atan2(dy / ry, dx / rx);
    return { x: W.cx + Math.cos(a) * rx * 0.985, y: W.cy + Math.sin(a) * ry * 0.985 };
  }
  function drawMe(dt) {
    var el = $('#me'); if (!el) return;
    var moving = false;
    if (me.tx !== null) {
      var dx = me.tx - me.x, dy = me.ty - me.y, d = Math.sqrt(dx * dx + dy * dy);
      if (d < 6) { me.tx = null; me.ty = null; if (arriveCb) { var cb = arriveCb; arriveCb = null; cb(); } }
      else { me.x += dx / d * SPEED * dt * 1.5; me.y += dy / d * SPEED * dt * 1.5; moving = true; if (Math.abs(dx) > 2) me.dir = dx > 0 ? 1 : -1; }
    } else if (me.vx || me.vy) {
      var nx = me.x + me.vx * SPEED * dt, ny = me.y + me.vy * SPEED * dt;
      var c = clampToIsland(nx, ny);
      me.x = c.x; me.y = c.y; moving = true;
      if (Math.abs(me.vx) > 0.05) me.dir = me.vx > 0 ? 1 : -1;
    }
    me.walking = moving;
    el.classList.toggle('walking', moving);
    el.setAttribute('transform', 'translate(' + n1(me.x) + ',' + n1(me.y) + ') scale(' + me.dir + ',1)');
    if (moving) {
      me.stepT += dt;
      if (me.stepT > 0.3) { me.stepT = 0; Snd.step(); }
    }
    /* 靠近建筑提示 */
    var near = nearest();
    var pr = $('#prompt');
    if (near && !sheetOpen) {
      var sp = toScreen(near.z.x, near.z.y - 60 * (near.z.size || 1));
      pr.hidden = false; pr.style.left = sp.x + 'px'; pr.style.top = sp.y + 'px';
      $('#promptTxt').textContent = '进入 ' + near.z.name;
      pr.classList.toggle('wide', near.d < 130);
    } else pr.hidden = true;
  }
  function nearest() {
    var best = null;
    allZones().forEach(function (z) {
      var d = dist(me.x, me.y, z.x, z.y + 10);
      if (d < 150 && (!best || d < best.d)) best = { z: z, d: d };
    });
    return best;
  }

  /* ---------- 探索进度 ---------- */
  var visited = {};
  try { visited = JSON.parse(store('jq-visited') || '{}'); } catch (e) { visited = {}; }
  function allZones() { return secretShown ? ZONES.concat([SECRET]) : ZONES.slice(); }
  var total = ZONES.length; // 9 栋建筑；隐藏小屋是彩蛋，不计入进度
  var secretShown = false;
  function zoneById(id) { return allZones().filter(function (z) { return z.id === id; })[0]; }
  function markVisited(z) {
    if (visited[z.id]) return false;
    visited[z.id] = 1; store('jq-visited', JSON.stringify(visited));
    updateHud();
    UI.unlockBanner('◈', 'AREA UNLOCKED', z.name);
    var got = Object.keys(visited).length;
    if (got >= ZONES.length && !secretShown) setTimeout(showSecret, 1400);
    return true;
  }
  function updateHud() {
    var got = Object.keys(visited).length;
    $('#hudCount').textContent = '已探索 ' + Math.min(got, total) + ' / ' + total;
    $('#hudBar').style.width = Math.min(100, got / total * 100) + '%';
    drawMinimap();
  }
  function showSecret() {
    secretShown = true;
    var wrap = $('#secretWrap');
    wrap.innerHTML = SHAPES.hut(SECRET);
    wrap.classList.remove('hidden');
    wrap.classList.add('appear');
    Snd.unlock();
    UI.toast('海边走完了整座岛 → 东岸出现了一间小屋 ✦');
    setTimeout(function () { UI.unlockBanner('✦', 'SECRET FOUND', '海边小屋'); }, 700);
  }

  /* ---------- 小地图 ---------- */
  function drawMinimap() {
    var mm = $('#minimap'); if (!mm) return;
    var sx = 168 / W.w, sy = 106 / W.h;
    mm.innerHTML = '<svg viewBox="0 0 168 106" width="168" height="106">' +
      '<path class="mmi" d="' + blobPath(84, 55, 66, 40, 0.075, 18) + '" transform="scale(1)"/>' +
      allZones().map(function (z) {
        var v = visited[z.id];
        return '<circle class="mmz' + (v ? ' on' : '') + (z.main ? ' main' : '') + '" cx="' + n1(z.x * sx) + '" cy="' + n1(z.y * sy) + '" r="' + (z.main ? 4.4 : 3.1) + '" data-z="' + z.id + '"/>';
      }).join('') +
      '<circle class="mmp" id="mmMe" cx="' + n1(me.x * sx) + '" cy="' + n1(me.y * sy) + '" r="3"/></svg>';
    $$('.mmz', mm).forEach(function (c) {
      c.addEventListener('click', function () { var z = zoneById(c.dataset.z); if (z) travel(z, true); });
    });
  }
  var mmT = 0;
  function updateMinimapMe(t) {
    if (t - mmT < 90) return; mmT = t;
    var el = $('#mmMe'); if (!el) return;
    el.setAttribute('cx', n1(me.x * 168 / W.w)); el.setAttribute('cy', n1(me.y * 106 / W.h));
  }

  /* ---------- 面板 ---------- */
  var sheetOpen = false, curZone = null;
  function openSheet(z) {
    curZone = z;
    var sh = $('#sheet');
    $('#sheetIcon').textContent = z.kind === 'keep' ? '♜' : (z.kind === 'lighthouse' ? '☀' : (z.kind === 'tavern' ? '♞' : (z.kind === 'hall' ? '⚖' : (z.kind === 'studio' ? '▶' : (z.kind === 'workshop' ? '⚒' : (z.kind === 'observatory' ? '✦' : (z.kind === 'camp' ? '⛺' : (z.kind === 'dock' ? '⚓' : '✦'))))))));
    $('#sheetName').textContent = z.name;
    $('#sheetEn').textContent = z.en;
    $('#sheetTab').textContent = z.tab || '';
    var body = $('#sheetBody');
    body.scrollTop = 0;
    UI.render(z.panel, body);
    if (z.hint) body.insertAdjacentHTML('afterbegin', '<p class="zonehint"><b>' + UI.esc(z.name) + '：</b>' + UI.esc(z.hint) + '</p>');
    UI.Editor.tag(body);
    sh.classList.add('on'); sh.setAttribute('aria-hidden', 'false');
    sheetOpen = true;
    $('#hudZone').textContent = 'AREA · ' + z.name;
    document.body.classList.add('sheet-open');
    var first = markVisited(z);
    if (!first) Snd.open();
    /* 上一站 / 下一站 */
    var list = allZones(), i = list.indexOf(z);
    $('#sheetPrev').dataset.z = list[(i - 1 + list.length) % list.length].id;
    $('#sheetNext').dataset.z = list[(i + 1) % list.length].id;
  }
  function closeSheet() {
    var sh = $('#sheet');
    sh.classList.remove('on'); sh.setAttribute('aria-hidden', 'true');
    sheetOpen = false; document.body.classList.remove('sheet-open');
    Snd.close();
    $('#hudZone').textContent = 'AREA · 岛上漫游';
  }
  function travel(z, instant) {
    if (!z) return;
    var s = z.size || 1;
    var tgt = clampToIsland(z.x, z.y + 56 * s);
    if (instant) { me.x = tgt.x; me.y = tgt.y; }
    else { me.tx = tgt.x; me.ty = tgt.y; }
    var wide = window.innerWidth > 900;
    var w = (z.main ? 780 : 660) * (wide ? 1 : 1.28);
    zoomOn(z.x, z.y - 6 * s, w, wide ? 0.30 : 0.5, wide ? 0.46 : 0.19);
    arriveCb = function () { openSheet(z); };
    if (instant) openSheet(z);
    $('#hudZone').textContent = 'GOING TO · ' + z.name;
  }
  var arriveCb = null;

  /* ---------- 道具 ---------- */
  function propHit(id) {
    var p = CFG.props.filter(function (x) { return x.id === id; })[0];
    if (!p) return;
    var line = p.lines[Math.floor(Math.random() * p.lines.length)];
    var bub = $('#bubble'), tx = $('#bubbleTx');
    tx.textContent = p.label;
    bub.setAttribute('transform', 'translate(' + p.x + ',' + (p.y - 46) + ')');
    bub.setAttribute('opacity', '1');
    Snd.tick();
    UI.modal('<p class="m__k">' + UI.esc(p.label.toUpperCase()) + ' · 岛上捡到的小东西</p><h3 class="m__t" id="modalT">' + UI.esc(p.label) + '</h3>' +
      '<div class="m__b"><p style="font-size:15px;color:var(--txt)">' + UI.esc(line) + '</p></div>' +
      '<div class="m__act"><button class="btn" data-close type="button">收下</button></div>');
    setTimeout(function () { bub.setAttribute('opacity', '0'); }, 2200);
  }

  /* ---------- 输入 ---------- */
  var keys = {};
  function bindInput() {
    /* 点击建筑 */
    svg.addEventListener('click', function (e) {
      if (dragMoved) { dragMoved = false; return; }
      var g = e.target.closest ? e.target.closest('[data-zone]') : null;
      if (g) { var z = zoneById(g.getAttribute('data-zone')); if (z) { travel(z); Snd.click(); return; } }
      var pr = e.target.closest ? e.target.closest('[data-prop]') : null;
      if (pr) { propHit(pr.getAttribute('data-prop')); return; }
    });
    /* 拖拽平移 */
    var dragging = false, last = null, dragMoved = false;
    svg.addEventListener('pointerdown', function (e) {
      if (e.target.closest && (e.target.closest('[data-zone]') || e.target.closest('[data-prop]'))) return;
      dragging = true; dragMoved = false; last = { x: e.clientX, y: e.clientY };
      svg.classList.add('dragging');
      if (svg.setPointerCapture) { try { svg.setPointerCapture(e.pointerId); } catch (err) {} }
    });
    window.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var r = svg.getBoundingClientRect(), s = Math.min(r.width / view.w, r.height / view.h);
      var dx = (e.clientX - last.x) / s, dy = (e.clientY - last.y) / s;
      if (Math.abs(e.clientX - last.x) + Math.abs(e.clientY - last.y) > 4) dragMoved = true;
      view.x -= dx; view.y -= dy; clampView(view); vTarget = { x: view.x, y: view.y, w: view.w, h: view.h };
      last = { x: e.clientX, y: e.clientY };
      applyView();
    });
    window.addEventListener('pointerup', function () { dragging = false; svg.classList.remove('dragging'); setTimeout(function () { dragMoved = false; }, 30); });
    /* 滚轮缩放 */
    svg.addEventListener('wheel', function (e) {
      e.preventDefault();
      var p = toWorld(e.clientX, e.clientY);
      var k = e.deltaY > 0 ? 1.14 : 0.88;
      var nw = Math.max(360, Math.min(W.w * 1.5, view.w * k));
      var ratio = nw / view.w;
      gotoView({ x: p.x - (p.x - view.x) * ratio, y: p.y - (p.y - view.y) * ratio, w: nw });
    }, { passive: false });
    /* 触摸双指缩放 */
    var pinch = null;
    svg.addEventListener('touchstart', function (e) { if (e.touches.length === 2) pinch = touchDist(e); }, { passive: true });
    svg.addEventListener('touchmove', function (e) {
      if (e.touches.length === 2 && pinch) {
        var d = touchDist(e), k = pinch / d;
        var nw = Math.max(360, Math.min(W.w * 1.5, view.w * k));
        gotoView({ x: view.x + (view.w - nw) / 2, y: view.y + (view.h - nw * (W.h / W.w)) / 2, w: nw });
        pinch = d;
      }
    }, { passive: true });
    svg.addEventListener('touchend', function () { pinch = null; }, { passive: true });
    function touchDist(e) { var a = e.touches[0], b = e.touches[1]; return Math.sqrt(Math.pow(a.clientX - b.clientX, 2) + Math.pow(a.clientY - b.clientY, 2)); }

    /* 建筑可用键盘 Tab 聚焦后回车进入 */
    svg.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var g = e.target.closest ? e.target.closest('[data-zone]') : null;
      if (!g) return;
      e.preventDefault();
      var z = zoneById(g.getAttribute('data-zone'));
      if (z) { travel(z); Snd.click(); }
    });

    /* 键盘 */
    window.addEventListener('keydown', function (e) {
      if (document.body.classList.contains('editing')) return;
      var k = e.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].indexOf(k) > -1) {
        keys[k] = true; e.preventDefault();
        if (sheetOpen) closeSheet();
      }
      if (k === 'e' || k === 'enter') {
        if (sheetOpen) return;
        var nr = nearest();
        if (nr) { travel(nr.z); e.preventDefault(); }
      }
      if (k === 'escape') { if ($('#modal').classList.contains('on')) UI.closeModal(); else if (sheetOpen) closeSheet(); }
      if (k === 't' && !$('#modal').classList.contains('on') && !sheetOpen) UI.tldr();
      if (k === 'n') toggleNight();
      if (k.length === 1) {
        buf = (buf + e.key.toUpperCase()).slice(-8);
        if (buf.indexOf(D.easter.key) > -1) { buf = ''; UI.easter(); }
      }
    });
    window.addEventListener('keyup', function (e) { keys[e.key.toLowerCase()] = false; });
    window.addEventListener('blur', function () { keys = {}; });

    /* 控件 */
    $('#btnZoomIn').addEventListener('click', function () { gotoView({ x: view.x + view.w * 0.14, y: view.y + view.h * 0.14, w: view.w * 0.72 }); });
    $('#btnZoomOut').addEventListener('click', function () { gotoView({ x: view.x - view.w * 0.19, y: view.y - view.h * 0.19, w: view.w * 1.38 }); });
    $('#btnFit').addEventListener('click', function () { fitAll(); if (sheetOpen) closeSheet(); });
    $('#btnHome').addEventListener('click', function (e) { e.preventDefault(); fitAll(); if (sheetOpen) closeSheet(); });
    $('#sheetX').addEventListener('click', closeSheet);
    $('#sheetPrev').addEventListener('click', function () { travel(zoneById(this.dataset.z)); });
    $('#sheetNext').addEventListener('click', function () { travel(zoneById(this.dataset.z)); });
    $('#btnMain').addEventListener('click', function () { travel(zoneById('keep')); });
    $('#btnTldr').addEventListener('click', function () { UI.tldr(); });
    $('#btnSound').addEventListener('click', function () {
      Snd.on = !Snd.on; Snd.init();
      if (Snd.ctx && Snd.ctx.state === 'suspended') Snd.ctx.resume();
      this.classList.toggle('on', Snd.on); this.title = Snd.on ? '音效：开（点击关闭）' : '音效：关（点击开启）';
      if (Snd.on) { Snd.unlock(); UI.toast('音效已开启：脚步、开门、抽卡、解锁都有声音'); } else UI.toast('音效已关闭');
    });
    $('#btnNight').addEventListener('click', toggleNight);
    $('#btnDoc').addEventListener('click', function () { setDoc(!document.body.classList.contains('mode-doc')); });
    $('#btnDoc2').addEventListener('click', function () { setDoc(true); });
    $('#btnEdit').addEventListener('click', function () { UI.Editor.toggle(); });
    $('#btnExport').addEventListener('click', function () { UI.Editor.export(); });
    $('#btnRestore').addEventListener('click', function () { UI.Editor.restore(); });
    /* 文档版工具条（内容是后渲染的，用事件委托） */
    document.addEventListener('click', function (e) {
      var back = e.target.closest ? e.target.closest('#btnBackIsland') : null;
      if (back) { setDoc(false); window.scrollTo(0, 0); return; }
      var b = e.target.closest ? e.target.closest('#btnPrint') : null;
      if (!b) return;
      UI.preparePrint(document);
      UI.toast('正在生成打印视图…可以直接「存为 PDF」');
      setTimeout(function () { window.print(); }, 460);
    });
    $('#modalX').addEventListener('click', UI.closeModal);
    $('#modal').addEventListener('click', function (e) { if (e.target === this || e.target.hasAttribute('data-close')) UI.closeModal(); });

    /* 开场 */
    $('#btnLand').addEventListener('click', function () { land(); });
    $('#btnDirect').addEventListener('click', function () { land(); setTimeout(function () { travel(zoneById('keep')); }, 500); });
  }
  var buf = '';

  function toggleNight() {
    var on = !document.body.classList.contains('night');
    document.body.classList.toggle('night', on);
    $('#btnNight').classList.toggle('on', on);
    store('jq-night', on ? '1' : '0');
    UI.toast(on ? '夜幕降临 · 灯塔和窗户都亮了' : '天亮了');
    Snd.click();
  }

  /* ---------- 文档版 ---------- */
  var docBuilt = false;
  function setDoc(on) {
    document.body.classList.toggle('mode-doc', on);
    document.body.classList.toggle('serious', on);
    $('#btnDoc').textContent = on ? '回到小岛' : '文档版';
    if (on) {
      if (!docBuilt) { UI.renderDoc($('#doc')); docBuilt = true; UI.Editor.tag($('#doc')); }
      window.scrollTo(0, 0);
      UI.toast('文档版：按「工作优先」排好顺序，可以直接打印成 PDF');
    } else {
      UI.toast('欢迎回到岛上');
    }
    store('jq-doc', on ? '1' : '0');
    Snd.click();
  }

  /* ---------- 主循环 ---------- */
  var lastT = 0;
  function loop(t) {
    requestAnimationFrame(loop);
    if (document.hidden) { lastT = t; return; }
    var dt = Math.min(0.05, (t - lastT) / 1000 || 0.016); lastT = t;
    /* 键盘漫游 */
    var vx = 0, vy = 0;
    if (!sheetOpen && !$('#modal').classList.contains('on') && !document.body.classList.contains('mode-doc')) {
      if (keys['a'] || keys['arrowleft']) vx -= 1;
      if (keys['d'] || keys['arrowright']) vx += 1;
      if (keys['w'] || keys['arrowup']) vy -= 1;
      if (keys['s'] || keys['arrowdown']) vy += 1;
      if (vx || vy) { var l = Math.sqrt(vx * vx + vy * vy); me.vx = vx / l; me.vy = vy / l; me.tx = null; me.ty = null; }
      else { me.vx = 0; me.vy = 0; }
    } else { me.vx = 0; me.vy = 0; }
    drawMe(dt);
    /* 相机缓动 */
    var k = reduce ? 1 : 0.12;
    view.x += (vTarget.x - view.x) * k; view.y += (vTarget.y - view.y) * k;
    view.w += (vTarget.w - view.w) * k; view.h += (vTarget.h - view.h) * k;
    applyView();
    updateMinimapMe(t);
  }

  /* ---------- 启动 ---------- */
  function land() {
    $('#intro').classList.add('off');
    Snd.wave(); Snd.open();
    var wide0 = window.innerWidth > 900;
    setTimeout(function () { zoomOn(ZONES[0].x + 110, ZONES[0].y - 30, wide0 ? 760 : 900, wide0 ? 0.34 : 0.5, wide0 ? 0.46 : 0.26); }, 260);
    setTimeout(function () { UI.toast('点建筑走过去，或用 WASD 漫游 · 走到门口按 E'); }, 1500);
    setTimeout(function () {
      if (!sheetOpen) {
        var bub = $('#bubble'), tx = $('#bubbleTx');
        tx.textContent = '先去主堡看主线 →';
        bub.setAttribute('transform', 'translate(' + me.x + ',' + (me.y - 60) + ')');
        bub.setAttribute('opacity', '1');
        setTimeout(function () { bub.setAttribute('opacity', '0'); }, 4200);
      }
    }, 3600);
    store('jq-landed', '1');
  }

  document.addEventListener('DOMContentLoaded', function () {
    buildScene();
    drawMinimap();
    bindInput();
    UI.Editor.load(); UI.Editor.bind();
    // 主循环尽早启动：后面任何偏好恢复出错都不能让岛"死掉"
    requestAnimationFrame(loop);

    /* 移动端初始视角：靠近码头 */
    var mobile = window.innerWidth < 900;
    if (mobile) { view = { x: 0, y: 0, w: 980, h: 980 * (W.h / W.w) }; view.x = ZONES[0].x - view.w * 0.46; view.y = ZONES[0].y - view.h * 0.58; }
    clampView(view); vTarget = { x: view.x, y: view.y, w: view.w, h: view.h };
    applyView();

    /* 恢复偏好 */
    if (store('jq-night') === '1') { document.body.classList.add('night'); $('#btnNight').classList.add('on'); }
    try {
      var got = Object.keys(visited).length;
      if (got >= ZONES.length && !secretShown) showSecret();
      updateHud();
      /* 开场文案 */
      $('#introLines').innerHTML = CFG.copy.intro.map(function (l) { return '<span>' + UI.esc(l) + '</span>'; }).join('');
      if (store('jq-landed') === '1') $('#intro').classList.add('off');
      if (store('jq-doc') === '1') { docBuilt = false; setDoc(true); }
    } catch (e) {
      if (window.console) console.warn('[island] 偏好恢复失败（不影响使用）：', e && e.message);
      $('#intro').classList.add('off');
    }
  });

  window.Island = { travel: travel, setDoc: setDoc, toggleNight: toggleNight, me: me, view: view, openSheet: openSheet };
})();
