/* ==========================================================
   刘佳琪 · PLAYER CARD v2.0 — 交互层
   ========================================================== */
(function () {
  'use strict';
  var D = window.PLAYER;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function fmt(n) { return n.toLocaleString('en-US'); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  /* ============ 音效（Web Audio 合成，默认关闭） ============ */
  var Snd = {
    on: false, ctx: null,
    init: function () { if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } },
    tone: function (f, dur, type, vol, delay) {
      if (!this.on) return; this.init(); if (!this.ctx) return;
      var c = this.ctx, t = c.currentTime + (delay || 0);
      var o = c.createOscillator(), g = c.createGain();
      o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol || 0.05, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + (dur || 0.12));
      o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + (dur || 0.12) + 0.03);
    },
    noise: function (dur, vol) {
      if (!this.on) return; this.init(); if (!this.ctx) return;
      var c = this.ctx, len = Math.floor(c.sampleRate * (dur || 0.2)), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.4);
      var s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter();
      f.type = 'bandpass'; f.frequency.value = 1600; s.buffer = buf;
      g.gain.value = vol || 0.05; s.connect(f); f.connect(g); g.connect(c.destination); s.start();
    },
    tick: function () { this.tone(1180, 0.05, 'triangle', 0.028); },
    click: function () { this.tone(660, 0.07, 'triangle', 0.035); },
    open: function () { this.tone(520, 0.09, 'sine', 0.04); this.tone(780, 0.1, 'sine', 0.03, 0.05); },
    draw: function () { this.noise(0.22, 0.04); this.tone(880, 0.14, 'sine', 0.035, 0.06); },
    flip: function () { this.tone(420, 0.08, 'square', 0.02); this.tone(1040, 0.12, 'sine', 0.03, 0.07); },
    unlock: function () { var s = this; [523, 659, 784, 1046].forEach(function (f, i) { s.tone(f, 0.22, 'sine', 0.045, i * 0.085); }); },
    area: function () { this.tone(880, 0.1, 'sine', 0.03); this.tone(1320, 0.12, 'sine', 0.022, 0.07); }
  };

  /* ============ toast / unlock 横幅 ============ */
  var toastT;
  function toast(msg) {
    var t = $('#toast'); if (!t) return;
    t.textContent = msg; t.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('on'); }, 2100);
  }
  var ulT, ulQ = [], ulBusy = false;
  function unlockBanner(icon, kicker, name) {
    ulQ.push([icon, kicker, name]); if (!ulBusy) drainUnlock();
  }
  function drainUnlock() {
    if (!ulQ.length) { ulBusy = false; return; }
    ulBusy = true;
    var it = ulQ.shift(), el = $('#unlock');
    if (!el || document.body.classList.contains('serious')) { setTimeout(drainUnlock, 40); return; }
    el.innerHTML = '<span class="unlock__i">' + it[0] + '</span><span><span class="unlock__t">' + esc(it[1]) + '</span><span class="unlock__n">' + esc(it[2]) + '</span></span>';
    el.classList.add('on'); Snd.unlock();
    clearTimeout(ulT);
    ulT = setTimeout(function () { el.classList.remove('on'); setTimeout(drainUnlock, 380); }, 1750);
  }

  /* ============ 弹窗 ============ */
  function modal(html, onOpen) {
    var m = $('#modal'); $('#modalBody').innerHTML = html;
    m.classList.add('on'); m.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden';
    Snd.open(); if (onOpen) onOpen();
  }
  function closeModal() {
    var m = $('#modal'); if (!m) return;
    m.classList.remove('on'); m.setAttribute('aria-hidden', 'true'); document.body.style.overflow = '';
  }

  /* ============ 开场 boot ============ */
  function boot(done) {
    var el = $('#boot'), log = $('#bootLog'), bar = $('#bootBar'), skip = $('#bootSkip');
    if (!el || reduce || store('jq-booted') === '1') { el && el.classList.add('off'); done(); return; }
    var lines = [
      '> BOOTING PLAYER DATA ...',
      '> 读取身份　　　新闻学 × AI 产品运营 ........ <b>OK</b>',
      '> 读取主线任务　4 段实习 + 1 个起点 ......... <b>OK</b>',
      '> 读取数据集　　2,029,818 次曝光样本 ......... <b>OK</b>',
      '> 读取作品　　　1 个已上线网站 ............... <b>OK</b>',
      '> 读取成就　　　9 / 12 已解锁 ............... <b>OK</b>',
      '> 读取人格　　　把复杂讲简单，把账算清楚 ..... <b>OK</b>',
      '> READY. 欢迎来到刘佳琪的档案。'
    ];
    var i = 0;
    (function next() {
      if (i >= lines.length) {
        bar.style.width = '100%';
        setTimeout(function () { el.classList.add('off'); store('jq-booted', '1'); done(); }, 480);
        return;
      }
      log.innerHTML += (i ? '\n' : '') + lines[i];
      bar.style.width = Math.round(((i + 1) / lines.length) * 100) + '%';
      Snd.tick(); i++;
      setTimeout(next, 190);
    })();
    skip.addEventListener('click', function () { el.classList.add('off'); store('jq-booted', '1'); done(); });
  }

  /* ============ 粒子背景 ============ */
  function particles() {
    var cv = $('#bg'); if (!cv || reduce) return;
    var ctx;
    try { ctx = cv.getContext('2d'); } catch (e) { return; }
    if (!ctx) return;
    var w = 0, h = 0, dpr = Math.min(2, window.devicePixelRatio || 1), pts = [], mouse = { x: -999, y: -999 };
    function size() {
      w = window.innerWidth; h = window.innerHeight;
      cv.style.width = w + 'px'; cv.style.height = h + 'px';
      cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.min(72, Math.round(w * h / 24000));
      pts = []; for (var i = 0; i < n; i++) pts.push({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .22, vy: (Math.random() - .5) * .22, r: Math.random() * 1.5 + .5 });
    }
    function draw() {
      if (document.body.classList.contains('serious')) { requestAnimationFrame(draw); return; }
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1; if (p.y < 0 || p.y > h) p.vy *= -1;
        var dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < 16000) { var dd = Math.sqrt(d2) || 1, f = (16000 - d2) / 16000 * .9; p.x += dx / dd * f; p.y += dy / dd * f; }
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283);
        ctx.fillStyle = 'rgba(200,255,90,.5)'; ctx.fill();
        for (var j = i + 1; j < pts.length; j++) {
          var q = pts[j], ddx = p.x - q.x, ddy = p.y - q.y, dd = ddx * ddx + ddy * ddy;
          if (dd < 15000) { ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.strokeStyle = 'rgba(150,200,255,' + (0.085 * (1 - dd / 15000)) + ')'; ctx.lineWidth = 1; ctx.stroke(); }
        }
      }
      requestAnimationFrame(draw);
    }
    window.addEventListener('resize', size, { passive: true });
    window.addEventListener('mousemove', function (e) { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
    size(); draw();
  }

  /* ============ 00 角色卡 ============ */
  function renderProfile() {
    var p = D.profile;
    $('#pName').textContent = p.name;
    $('#pCls').textContent = p.cls;
    $('#pIntro').textContent = p.intro;
    $('#pIntro2').textContent = p.intro2;
    $('#pMeta').innerHTML = [
      ['GUILD', p.guild], ['STATUS', p.status], ['REGION', p.region], ['CLASS', p.cls]
    ].map(function (m) { return '<div><dt>' + m[0] + '</dt><dd>' + esc(m[1]) + '</dd></div>'; }).join('');
    $('#pTags').innerHTML = p.tags.map(function (t) { return '<i>' + esc(t) + '</i>'; }).join('');
    var en = $('#pEn'); if (en && !reduce) scramble(en, p.en, 22);

    // 3D 倾斜 + 全息
    var card = $('#pcard');
    if (card && window.matchMedia('(pointer:fine)').matches && !reduce) {
      card.addEventListener('mousemove', function (e) {
        if (document.body.classList.contains('serious')) return;
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        card.style.transform = 'perspective(1200px) rotateY(' + (x * 7).toFixed(2) + 'deg) rotateX(' + (-y * 7).toFixed(2) + 'deg) translateZ(6px)';
      });
      card.addEventListener('mouseleave', function () { card.style.transform = ''; });
    }

    // 头像彩蛋：连点 5 次
    var ava = $('#pcardAva'), hits = 0, hitT;
    if (ava) ava.addEventListener('click', function () {
      hits++; Snd.tick(); clearTimeout(hitT); hitT = setTimeout(function () { hits = 0; }, 1400);
      if (hits >= 5) { hits = 0; showEaster(); }
      else if (hits === 2) toast('再点 3 次有东西看 👀');
    });
  }

  function scramble(el, final, total) {
    var pool = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&/<>[]', f = 0;
    var id = setInterval(function () {
      f++; var out = '';
      for (var i = 0; i < final.length; i++) {
        var ch = final[i];
        if (ch === ' ' || ch === '\u00a0') { out += ch; continue; }
        out += (f > total * (i / final.length) + 4) ? ch : pool[Math.floor(Math.random() * pool.length)];
      }
      el.textContent = out;
      if (f > total + 4) { clearInterval(id); el.textContent = final; }
    }, 34);
  }

  function showEaster() {
    var e = D.easter;
    modal('<p class="m__k">HIDDEN FILE · 输入 ' + esc(e.key) + ' 或连点头像 5 次解锁</p><h3 class="m__t" id="modalT">' + esc(e.title) + '</h3>' +
      '<div class="m__b">' + e.body.map(function (b) { return '<p>' + esc(b) + '</p>'; }).join('') + '</div>' +
      '<div class="m__ps">' + esc(e.ps) + '</div>' +
      '<div class="m__act"><a class="btn btn--pri" href="#contact" data-close>那就聊聊 →</a><button class="btn" data-close type="button">收起</button></div>');
    unlockBanner('⚿', 'HIDDEN FILE UNLOCKED', e.title);
  }

  /* ============ 六维雷达 ============ */
  function renderRadar() {
    var box = $('#radar'); if (!box) return;
    var R = D.radar, n = R.length, cx = 170, cy = 150, rad = 104, svg = '';
    svg += '<svg viewBox="0 0 340 300" role="img" aria-label="六维属性雷达图">';
    [0.25, 0.5, 0.75, 1].forEach(function (g) {
      var pts = [];
      for (var i = 0; i < n; i++) { var a = -Math.PI / 2 + i * 2 * Math.PI / n; pts.push((cx + Math.cos(a) * rad * g).toFixed(1) + ',' + (cy + Math.sin(a) * rad * g).toFixed(1)); }
      svg += '<polygon class="grid" points="' + pts.join(' ') + '"/>';
    });
    for (var i = 0; i < n; i++) {
      var a = -Math.PI / 2 + i * 2 * Math.PI / n;
      var x = cx + Math.cos(a) * rad, y = cy + Math.sin(a) * rad;
      svg += '<line class="axis" x1="' + cx + '" y1="' + cy + '" x2="' + x.toFixed(1) + '" y2="' + y.toFixed(1) + '"/>';
      var lx = cx + Math.cos(a) * (rad + 26), ly = cy + Math.sin(a) * (rad + 26);
      var anchor = Math.abs(Math.cos(a)) < .3 ? 'middle' : (Math.cos(a) > 0 ? 'start' : 'end');
      svg += '<text class="lbl" data-i="' + i + '" x="' + lx.toFixed(1) + '" y="' + (ly + 4).toFixed(1) + '" text-anchor="' + anchor + '">' + esc(R[i].k) + '</text>';
      svg += '<text class="val" x="' + lx.toFixed(1) + '" y="' + (ly + 17).toFixed(1) + '" text-anchor="' + anchor + '">' + R[i].v + '</text>';
    }
    var poly = [];
    for (var k = 0; k < n; k++) { var aa = -Math.PI / 2 + k * 2 * Math.PI / n, rr = rad * (R[k].v / 100); poly.push((cx + Math.cos(aa) * rr).toFixed(1) + ',' + (cy + Math.sin(aa) * rr).toFixed(1)); }
    svg += '<polygon class="poly" id="radarPoly" points="' + poly.map(function () { return cx + ',' + cy; }).join(' ') + '" data-p="' + poly.join(' ') + '"/>';
    for (var m = 0; m < n; m++) {
      var am = -Math.PI / 2 + m * 2 * Math.PI / n, rm = rad * (R[m].v / 100);
      svg += '<circle class="pt" data-i="' + m + '" cx="' + (cx + Math.cos(am) * rm).toFixed(1) + '" cy="' + (cy + Math.sin(am) * rm).toFixed(1) + '" r="4"/>';
    }
    svg += '</svg>';
    box.innerHTML = svg;

    function note(i) {
      var r = R[i];
      $('#radarNote').innerHTML = '<b style="color:var(--acid);font-family:var(--mono);letter-spacing:.08em">' + esc(r.k) + ' ' + r.v + '</b><br>' + esc(r.ev);
      $$('.radar .lbl').forEach(function (l) { l.classList.toggle('on', +l.dataset.i === i); });
      Snd.click();
    }
    $$('.radar .lbl, .radar .pt').forEach(function (el) { el.addEventListener('click', function () { note(+el.dataset.i); }); });
    note(0);

    // 展开动画
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var p = $('#radarPoly'); if (p) p.setAttribute('points', p.dataset.p);
        if (p) { p.style.transition = reduce ? 'none' : 'all .9s cubic-bezier(.2,.85,.2,1)'; }
        io.disconnect();
      });
    }, { threshold: .3 });
    io.observe(box);
  }

  /* ============ 视角过滤 ============ */
  var LENS_HINT = {
    all: '当前：完整档案。选一个方向，相关的主线任务、神器与案例会被提到最前并高亮，其余降低视觉权重。',
    content: '当前视角「内容 / 达人」→ 优先看选题判断、卖点提炼、作品与达人策划；数据部分作为支撑证据。',
    growth: '当前视角「用户增长 / 投放」→ 优先看漏斗拆解、渠道协同、招标执行；内容与作品是落地手段。',
    exp: '当前视角「产品体验 / 用户运营」→ 优先看用户问题、直播异常处理、第一手产品体验与沟通方式。'
  };
  function applyLens(lens) {
    $$('#questList .q, #artList .art').forEach(function (el) {
      var ls = (el.dataset.lens || '').split(' ');
      var match = lens === 'all' || ls.indexOf(lens) > -1;
      el.classList.toggle('is-match', lens !== 'all' && match);
      el.classList.toggle('is-dim', lens !== 'all' && !match);
      el.style.order = (lens !== 'all' && match) ? 0 : 1;
      var b = $('.lens-badge', el); if (b) b.hidden = !(lens !== 'all' && match);
    });
    // 抽卡：按视角调整卡池权重（相关卡更容易被抽到）
    Gacha.setLens(lens);
    $('#lensHint').textContent = LENS_HINT[lens] || LENS_HINT.all;
    $$('.lens__o').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.lens === lens ? 'true' : 'false'); });
    store('jq-lens', lens); Snd.click();
    setTimeout(function () { $$('.q.open').forEach(function (c) { syncBody(c, true); }); }, 80);
  }

  /* ============ 01 主线任务 ============ */
  function syncBody(card, open) {
    var body = $('.q__body', card) || $('.case__body', card);
    if (!body) return;
    var inner = body.firstElementChild, h = (inner ? inner.scrollHeight : 0) + 40;
    clearTimeout(body._t);
    if (open) {
      body.style.maxHeight = h + 'px';
      body._t = setTimeout(function () { if (card.classList.contains('open')) body.style.maxHeight = 'none'; }, reduce ? 0 : 560);
    } else {
      body.style.maxHeight = h + 'px'; void body.offsetHeight; body.style.maxHeight = '0px';
    }
  }

  function renderQuests() {
    var box = $('#questList');
    box.innerHTML = D.quests.map(function (q, i) {
      return '<article class="q reveal" data-lens="' + q.lens.join(' ') + '" style="--d:' + (i * 0.05) + 's">' +
        '<div class="q__head" role="button" tabindex="0" aria-expanded="false">' +
          '<span class="q__logo">' + esc(q.logo) + '</span>' +
          '<span class="q__t"><h3>' + esc(q.org) + ' <span>' + esc(q.role) + '</span></h3>' +
          '<span class="q__meta"><b class="q__type">' + esc(q.type) + '任务</b><span>' + esc(q.when) + '</span></span>' +
          '<span class="q__tags">' + q.tags.map(function (t) { return '<i class="tag tag--role">' + esc(t) + '</i>'; }).join('') +
          '<i class="tag tag--lens lens-badge" hidden>岗位相关</i></span></span>' +
          '<span class="q__tog">+</span>' +
        '</div>' +
        '<div class="q__body"><div class="q__bodyin">' +
          '<p class="q__reward"><b>QUEST REWARD</b>' + esc(q.reward) + '</p>' +
          '<ul class="bl">' + q.items.map(function (it) { return '<li>' + it + '</li>'; }).join('') + '</ul>' +
        '</div></div></article>';
    }).join('');
    $$('.q', box).forEach(function (c, i) {
      var head = $('.q__head', c);
      function tog() {
        var open = !c.classList.contains('open');
        c.classList.toggle('open', open); head.setAttribute('aria-expanded', open ? 'true' : 'false');
        syncBody(c, open); open ? Snd.open() : Snd.click();
      }
      head.addEventListener('click', tog);
      head.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tog(); } });
      if (i === 0) { c.classList.add('open'); head.setAttribute('aria-expanded', 'true'); setTimeout(function () { syncBody(c, true); }, 300); }
    });
  }

  /* ============ 02 漏斗 ============ */
  function renderFunnel() {
    var chart = $('#funnelChart'), panel = $('#funnelPanel');
    chart.innerHTML = D.funnel.map(function (f, i) {
      var prev = i > 0 ? D.funnel[i - 1] : null;
      var drop = prev ? '↓ 由 ' + prev.name + ' ' + fmt(prev.val) + ' 转化而来' : '样本起点 · 按消耗选出 Top10 素材';
      return '<button class="fs reveal" type="button" data-i="' + i + '" style="--d:' + (i * 0.06) + 's">' +
        '<span class="fs__bar" data-w="' + f.w + '"></span>' +
        '<span class="fs__in"><span class="fs__n">' + esc(f.name) + '</span><span class="fs__v">' + fmt(f.val) + '</span><span class="fs__r">' + esc(f.rate) + '</span></span>' +
        '<span class="fs__d">' + esc(drop) + '</span></button>';
    }).join('');
    function show(i) {
      var f = D.funnel[i];
      $$('.fs', chart).forEach(function (el, k) { el.classList.toggle('on', k === i); });
      panel.innerHTML = '<p class="k">' + esc(f.key) + '</p><h4>第 ' + (i + 1) + ' 层 · ' + esc(f.name) + '</h4>' +
        '<p class="sub">' + esc(f.sub) + '</p><p class="b">' + f.body + '</p>' +
        '<p class="ask"><b>我会怎么查：</b>' + f.ask + '</p>';
      Snd.click();
    }
    $$('.fs', chart).forEach(function (el) { el.addEventListener('click', function () { show(+el.dataset.i); }); });
    show(0);
  }

  /* ============ 03 技能树 ============ */
  function renderTree() {
    var box = $('#tree-box'), total = 0;
    box.innerHTML = D.skillTree.map(function (b) {
      total += b.nodes.length;
      return '<section class="br reveal" data-c="' + b.color + '">' +
        '<div class="br__h"><span class="br__i">' + b.icon + '</span><h3>' + esc(b.branch) + '</h3></div>' +
        '<p class="br__n">' + b.nodes.length + ' NODES · 点亮看证据</p>' +
        '<div class="nodes">' + b.nodes.map(function (nd, i) {
          var dots = [1, 2, 3].map(function (k) { return '<i class="' + (k <= nd.lv ? 'f' : '') + '"></i>'; }).join('');
          return '<button class="nd" type="button" data-i="' + i + '"><span class="nd__r"><span class="nd__n">' + esc(nd.n) + '</span>' +
            '<span class="nd__lv">' + dots + '</span></span><span class="nd__ev">' + esc(nd.ev) + '</span></button>';
        }).join('') + '</div></section>';
    }).join('');
    $('#treeCount').textContent = total;
    $$('.nd', box).forEach(function (nd) {
      nd.addEventListener('click', function () {
        nd.classList.add('lit'); nd.classList.toggle('open'); Snd.tick();
      });
    });
    // 进入视口时逐个点亮
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var nodes = $$('.nd', e.target);
        nodes.forEach(function (nd, i) { setTimeout(function () { nd.classList.add('lit'); if (i % 3 === 0) Snd.tick(); }, reduce ? 0 : i * 90); });
        io.unobserve(e.target);
      });
    }, { threshold: .25 });
    $$('.br', box).forEach(function (b) { io.observe(b); });
  }

  /* ============ 04 成就 ============ */
  function renderBadges() {
    var box = $('#badgeList'), got = D.badges.filter(function (b) { return b.got; }).length;
    $('#badgeCount').textContent = got;
    box.innerHTML = D.badges.map(function (b, i) {
      return '<article class="bdg reveal ' + (b.got ? '' : 'locked') + '" data-id="' + b.id + '" style="--d:' + (i * 0.04) + 's" role="button" tabindex="0">' +
        (b.got ? '' : '<span class="bdg__lk">🔒</span>') +
        '<div class="bdg__i">' + (b.got ? b.icon : '？') + '</div>' +
        '<h4>' + esc(b.name) + '</h4><p class="bdg__w">' + esc(b.got ? b.when : '未解锁') + '</p></article>';
    }).join('');
    $$('.bdg', box).forEach(function (el) {
      function open() {
        var b = D.badges.filter(function (x) { return x.id === el.dataset.id; })[0];
        modal('<p class="m__k">' + (b.got ? 'ACHIEVEMENT UNLOCKED' : 'LOCKED · 解锁条件') + '</p>' +
          '<h3 class="m__t" id="modalT">' + (b.got ? b.icon + ' ' : '🔒 ') + esc(b.name) + '</h3>' +
          '<div class="m__b"><p>' + esc(b.desc) + '</p>' + (b.cond ? '<p><b>解锁条件：</b>' + esc(b.cond) + '</p>' : '') +
          (b.got ? '<p style="font-family:var(--mono);font-size:11px;color:var(--txt3)">' + esc(b.when) + '</p>' : '') + '</div>' +
          '<div class="m__act"><button class="btn" data-close type="button">关闭</button></div>');
      }
      el.addEventListener('click', open);
      el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    });
    var fired = false;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting || fired) return; fired = true;
        $$('.bdg', box).forEach(function (b, i) { setTimeout(function () { b.classList.add('just'); }, reduce ? 0 : i * 70); });
        setTimeout(function () { unlockBanner('★', 'ACHIEVEMENTS', got + ' / ' + D.badges.length + ' 已解锁'); }, 320);
        io.disconnect();
      });
    }, { threshold: .2 });
    io.observe(box);
  }

  /* ============ 05 抽卡 ============ */
  var Gacha = {
    pool: [], drawn: [], lens: 'all',
    build: function () {
      var deck = $('#deck'); if (!deck) return;
      this.pool = D.cards.map(function (_, i) { return i; });
      this.drawn = [];
      for (var i = this.pool.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = this.pool[i]; this.pool[i] = this.pool[j]; this.pool[j] = t; }
      deck.innerHTML = this.pool.map(function (ci, k) {
        var rot = (k - (D.cards.length - 1) / 2) * 4.2, ty = Math.abs(k - (D.cards.length - 1) / 2) * 7;
        return '<div class="dk" data-ci="' + ci + '" style="transform:rotate(' + rot + 'deg) translateY(' + ty + 'px) translateX(' + (k * 7 - 21) + 'px);z-index:' + (10 - Math.abs(k - 2)) + '">' +
          '<div class="dk__in"><div class="dk__q">✦</div><p class="dk__t">CASE CARD</p></div></div>';
      }).join('');
      var self = this;
      $$('.dk', deck).forEach(function (c) { c.addEventListener('click', function () { self.draw(+c.dataset.ci, c); }); });
      this.count();
      var st = $('#stage'); if (st && !st.innerHTML) st.innerHTML = '<p class="stage__empty">— 点卡堆或「抽一张卡」 —</p>';
    },
    setLens: function (l) { this.lens = l; },
    count: function () {
      var el = $('#gachaCount'); if (el) el.textContent = this.drawn.length + ' / ' + D.cards.length + ' 已收集';
      var n = $('#gachaNote');
      if (n) n.textContent = this.drawn.length >= D.cards.length ? '卡包已集齐！六张都是我可以直接展开讲的真实案例。' : '卡片会翻转展示：情境 → 动作 → 结果。';
    },
    draw: function (ci, el) {
      if (this.drawn.indexOf(ci) > -1) { this.show(ci); return; }
      this.drawn.push(ci);
      var idx = this.pool.indexOf(ci); if (idx > -1) this.pool.splice(idx, 1);
      if (el) { el.classList.add('gone'); el.style.transform = 'translateY(-90px) rotate(14deg) scale(.86)'; }
      else { var d = $('.dk[data-ci="' + ci + '"]'); if (d) { d.classList.add('gone'); d.style.transform = 'translateY(-90px) rotate(14deg) scale(.86)'; } }
      Snd.draw();
      this.show(ci);
      this.count();
      if (this.drawn.length === D.cards.length) setTimeout(function () { unlockBanner('✦', 'CARD SET COMPLETE', '六张案例卡已全部收集'); }, 900);
    },
    show: function (ci) {
      var c = D.cards[ci], st = $('#stage');
      st.innerHTML = '<div class="flip" id="flip"><div class="flip__f"><div><p class="flip__rar">' + esc(c.rarity) + ' · ' + esc(c.n) + '</p>' +
        '<p class="flip__tt">' + esc(c.t) + '</p><div class="flip__bd">' + c.badges.map(function (b) { return '<i class="tag tag--' + b[1] + '">' + esc(b[0]) + '</i>'; }).join('') + '</div>' +
        '<p class="flip__hint">翻面中…</p></div></div>' +
        '<div class="flip__b">' + c.steps.map(function (s) { return '<div class="st"><p class="st__k">' + esc(s[0]) + '</p><p class="st__v">' + s[1] + '</p></div>'; }).join('') + '</div></div>';
      var f = $('#flip');
      setTimeout(function () { f.classList.add('on'); Snd.flip(); }, 260);
    },
    next: function () {
      var pool = this.pool.slice();
      if (!pool.length) { toast('卡包抽空了，点「重新洗牌」再来一轮'); return; }
      if (this.lens !== 'all') {
        var fit = pool.filter(function (ci) { return D.cards[ci].lens.indexOf(this.lens) > -1; }.bind(this));
        if (fit.length) pool = fit;
      }
      var ci = pool[Math.floor(Math.random() * pool.length)];
      this.draw(ci, $('.dk[data-ci="' + ci + '"]'));
    }
  };

  /* ============ 06 装备栏 ============ */
  function renderGear() {
    var box = $('#gearList'), det = $('#gearDetail');
    box.innerHTML = D.gear.map(function (g, i) {
      return '<div class="slot reveal" data-i="' + i + '" role="button" tabindex="0" style="--d:' + (i * 0.03) + 's">' +
        '<span class="slot__s">' + String(i + 1).padStart(2, '0') + '</span>' +
        '<span class="slot__i">' + g.icon + '</span><span class="slot__n">' + esc(g.n) + '</span></div>';
    }).join('');
    function sel(i) {
      var g = D.gear[i];
      $$('.slot', box).forEach(function (s, k) { s.classList.toggle('eq', k === i); });
      det.innerHTML = '<h4>' + g.icon + ' ' + esc(g.n) + ' <span class="buff">' + esc(g.buff) + '</span></h4>' +
        '<p>' + esc(g.d) + '</p><p class="slotk">SLOT · ' + esc(g.slot.toUpperCase()) + '</p>';
      Snd.click();
    }
    $$('.slot', box).forEach(function (s) {
      s.addEventListener('click', function () { sel(+s.dataset.i); });
      s.addEventListener('mouseenter', function () { if (window.matchMedia('(pointer:fine)').matches) sel(+s.dataset.i); });
      s.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sel(+s.dataset.i); } });
    });
    sel(0);
  }

  /* ============ 07 神器 ============ */
  function renderArts() {
    var box = $('#artList');
    box.innerHTML = D.artifacts.map(function (a, i) {
      var inner = '<span class="art__i">' + a.icon + '</span>' +
        '<div class="art__top"><span class="tag ' + (a.todo ? 'tag--todo' : 'tag--role') + '">' + esc(a.status) + '</span>' +
        (a.hero ? '<span class="tag tag--live">线上可体验</span>' : '') + '<i class="tag tag--lens lens-badge" hidden>岗位相关</i></div>' +
        '<h3>' + esc(a.n) + (a.link ? ' <span class="arrow">↗</span>' : '') + '</h3><p>' + esc(a.d) + '</p>' +
        (a.link ? '<p class="art__link">' + esc(a.linkText) + '</p>' : '');
      var attrs = ' class="art reveal' + (a.hero ? ' art--hero' : '') + '" data-lens="' + a.lens.join(' ') + '" style="--d:' + (i * 0.06) + 's"';
      return a.link ? '<a' + attrs + ' href="' + a.link + '" target="_blank" rel="noopener">' + inner + '</a>' : '<article' + attrs + '>' + inner + '</article>';
    }).join('');
  }

  /* ============ 08 玩家之外 ============ */
  function renderLife() {
    var m = D.manual;
    $('#lifeManual').innerHTML = '<div class="lp brk reveal"><div class="lp__h"><h3>' + esc(m.title) + '</h3><span>MANUAL</span></div><p class="lp__s">' + esc(m.sub) + '</p>' +
      m.items.map(function (it) {
        return '<div class="li' + (it.todo ? ' todo' : '') + '"><p class="li__k">' + esc(it.k) + '</p><p class="li__v">' + esc(it.v) + '</p></div>';
      }).join('') + '</div>';

    var o = D.offduty;
    $('#lifeOff').innerHTML = '<div class="lp reveal" style="--d:.06s"><div class="lp__h"><h3>' + esc(o.title) + '</h3><span>OFF-DUTY</span></div><p class="lp__s">' + esc(o.sub) + '</p>' +
      o.items.map(function (it) {
        return '<div class="li' + (it.todo ? ' todo' : '') + '"><p class="li__k"><i>' + it.icon + '</i>' + esc(it.k) + '</p><p class="li__v">' + esc(it.v) + '</p></div>';
      }).join('') + '</div>';

    var t = D.thoughts;
    $('#lifeThoughts').innerHTML = '<div class="lp reveal" style="--d:.12s"><div class="lp__h"><h3>' + esc(t.title) + '</h3><span>OPINIONS</span></div><p class="lp__s">' + esc(t.sub) + '</p>' +
      t.items.map(function (it, i) { return '<div class="th"><h4>0' + (i + 1) + ' · ' + esc(it.t) + '</h4><p>' + esc(it.v) + '</p></div>'; }).join('') + '</div>';

    var f = D.footprint;
    $('#lifeFoot').innerHTML = '<div class="lp reveal" style="--d:.18s' + (f.todo ? '' : '') + '"><div class="lp__h"><h3>' + esc(f.title) + '</h3><span>MAP</span></div><p class="lp__s">' + esc(f.sub) + '</p>' +
      '<div class="fp">' + f.items.map(function (it) { return '<div class="fp__i' + (it.now ? ' now' : '') + '"><h5>' + esc(it.place) + (it.now ? ' <em>NOW</em>' : '') + '</h5><p>' + esc(it.what) + '</p></div>'; }).join('') + '</div>' +
      (f.todo ? '<p class="panel__n" style="color:var(--coral)">✎ 这一格等我补：家乡、拍摄地、想去的地方。</p>' : '') + '</div>';

    var r = D.reflection;
    $('#lifeReflect').innerHTML = '<div class="lp reveal" style="--d:.24s"><div class="lp__h"><h3>' + esc(r.title) + '</h3><span>LESSON</span></div><p class="lp__s">' + esc(r.sub) + '</p>' +
      '<div class="li todo"><p class="li__v">' + esc(r.body) + '</p></div></div>';

    var q = D.quotes;
    $('#lifeQuotes').innerHTML = '<div class="lp reveal" style="--d:.3s"><div class="lp__h"><h3>' + esc(q.title) + '</h3><span>REVIEWS</span></div><p class="lp__s">' + esc(q.sub) + '</p>' +
      q.items.map(function (it) { return '<div class="qt"><p>' + esc(it.what) + '</p><span>— ' + esc(it.who) + '</span></div>'; }).join('') +
      '<p class="panel__n">✎ 我不想编好评。这一格留给真实说过这些话的人。</p></div>';
  }

  /* ============ HUD / 导航 / 区域解锁 ============ */
  function renderNav() {
    var nav = $('#questnav');
    nav.innerHTML = $$('.area').map(function (a) {
      return '<a href="#' + a.id + '" data-id="' + a.id + '"><span>' + a.dataset.area + ' ' + esc(a.dataset.name) + '</span><i></i></a>';
    }).join('');
    var seen = {};
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var a = e.target, id = a.id;
        $('#hudArea').textContent = 'AREA ' + a.dataset.area + ' · ' + a.dataset.name;
        $$('#questnav a').forEach(function (l) { l.classList.toggle('on', l.dataset.id === id); });
        if (!seen[id] && id !== 'card') {
          seen[id] = 1;
          // 快速滚动时只保留最新一条区域提示，避免横幅排队刷屏
          ulQ.length = 0;
          unlockBanner('◈', 'AREA ' + a.dataset.area + ' UNLOCKED', a.dataset.name);
        }
      });
    }, { threshold: .01, rootMargin: '-42% 0px -50% 0px' });
    $$('.area').forEach(function (a) { io.observe(a); });
  }

  function scrollProgress() {
    var bar = $('#hudBar');
    function up() {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (h > 0 ? (window.scrollY / h) * 100 : 0) + '%';
    }
    window.addEventListener('scroll', up, { passive: true }); up();
  }

  /* ============ 编辑模式 ============ */
  var EDITABLE = ['.pcard__name', '.pcard__cls', '.pcard__intro', '.pcard__intro2', '.ahead h2', '.ahead__s',
    '.q__t h3', '.bl li', '.q__reward', '.li__k', '.li__v', '.th h4', '.th p', '.bdg h4', '.art h3', '.art p',
    '.fp__i h5', '.fp__i p', '.qt p', '.qt span', '.cc__v', '.panel__n', '.m__b p'];
  function pathOf(el) {
    var parts = [], n = el;
    while (n && n !== document.body) {
      var p = n.parentElement; if (!p) break;
      parts.unshift(n.tagName.toLowerCase() + Array.prototype.indexOf.call(p.children, n));
      n = p;
    }
    return parts.join('/');
  }
  var Editor = {
    on: false, saved: {},
    load: function () { try { this.saved = JSON.parse(store('jq-edits-v2') || '{}'); } catch (e) { this.saved = {}; } },
    apply: function () {
      var self = this, n = 0;
      EDITABLE.forEach(function (sel) {
        $$(sel).forEach(function (el) {
          var p = pathOf(el); el.setAttribute('data-edit', p);
          if (self.saved[p] !== undefined && self.saved[p] !== el.innerHTML) { el.innerHTML = self.saved[p]; n++; }
        });
      });
      return n;
    },
    bind: function () {
      var self = this, t;
      document.addEventListener('input', function (e) {
        if (!self.on) return;
        var el = e.target.closest ? e.target.closest('[data-edit]') : null; if (!el) return;
        clearTimeout(t); t = setTimeout(function () {
          self.saved[el.getAttribute('data-edit')] = el.innerHTML;
          store('jq-edits-v2', JSON.stringify(self.saved));
        }, 420);
      });
    },
    toggle: function () {
      this.on = !this.on;
      document.body.classList.toggle('editing', this.on);
      $$('[data-edit]').forEach(function (el) { el.contentEditable = this.on ? 'true' : 'false'; }.bind(this));
      $('#btnEdit').classList.toggle('on', this.on);
      $('#btnEdit').textContent = this.on ? '✎ 编辑中（自动存本机）' : '✎ 改文字';
      toast(this.on ? '编辑模式开启：点任意文字直接改，自动存在这台电脑上' : '编辑模式关闭，改动已保存');
      Snd.click();
    },
    export: function () {
      var blob = new Blob([JSON.stringify(this.saved, null, 2)], { type: 'application/json' });
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob);
      a.download = 'liujiaqi-site-edits.json'; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 400);
      toast('已导出 ' + Object.keys(this.saved).length + ' 处修改（发我我可以直接写进代码）');
    },
    restore: function () {
      if (!Object.keys(this.saved).length) { toast('没有需要还原的修改'); return; }
      store('jq-edits-v2', '{}'); this.saved = {}; location.reload();
    }
  };

  /* ============ 面试官模式 ============ */
  function seriousMode(on) {
    document.body.classList.toggle('serious', on);
    var b = $('#btnSerious'); b.textContent = on ? '返回玩家档案' : '面试官模式'; b.classList.toggle('on', on);
    store('jq-serious', on ? '1' : '0');
    var st = $('#stage');
    if (on) {
      st.innerHTML = D.cards.map(function (c) {
        return '<div class="lp" style="margin-bottom:10px;text-align:left"><div class="lp__h"><h3>' + esc(c.t) + '</h3><span>' + esc(c.n) + '</span></div>' +
          c.steps.map(function (s) { return '<div class="st"><p class="st__k">' + esc(s[0]) + '</p><p class="st__v">' + s[1] + '</p></div>'; }).join('') + '</div>';
      }).join('');
      $$('.q').forEach(function (q) { if (!q.classList.contains('open')) { q.classList.add('open'); syncBody(q, true); } });
    } else {
      if (Gacha.drawn.length) Gacha.show(Gacha.drawn[Gacha.drawn.length - 1]);
      else st.innerHTML = '<p class="stage__empty">— 点卡堆或「抽一张卡」 —</p>';
    }
    toast(on ? '面试官模式：浅色纸感排版、全部展开、去掉动效与游戏化装饰' : '已切回玩家档案');
    Snd.click();
  }

  /* ============ 速览 ============ */
  function tldr() {
    modal('<p class="m__k">30 秒速览 · 给时间紧的面试官</p><h3 class="m__t" id="modalT">刘佳琪 / AI 产品运营（内容与用户增长）</h3>' +
      '<ul class="m__list">' + D.tldr.map(function (t) { return '<li><b>' + esc(t[0]) + '</b>' + esc(t[1]) + '</li>'; }).join('') + '</ul>' +
      '<div class="m__act"><a class="btn btn--pri" href="#lab" data-close>看漏斗拆解</a><a class="btn" href="#gacha" data-close>抽一张案例卡</a><a class="btn btn--quiet" href="#contact" data-close>联系我</a></div>');
  }

  /* ============ 启动 ============ */
  document.addEventListener('DOMContentLoaded', function () {
    renderProfile(); renderRadar(); renderQuests(); renderFunnel(); renderTree();
    renderBadges(); Gacha.build(); renderGear(); renderArts(); renderLife(); renderNav(); scrollProgress();

    Editor.load(); var n = Editor.apply(); Editor.bind();
    if (n) console.log('[editor] 已应用 ' + n + ' 处本地修改');

    /* reveal + 条形 */
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        $$('.fs__bar', e.target).forEach(function (b) { b.style.width = b.dataset.w + '%'; });
        io.unobserve(e.target);
      });
    }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    $$('.reveal, .q, .fs, .bdg, .art, .slot, .lp, .br, .cc, .panel').forEach(function (el) { el.classList.add('reveal'); io.observe(el); });
    $$('.fs__bar').forEach(function (b) { if (b.closest('.reveal.in')) b.style.width = b.dataset.w + '%'; });

    /* 视角 */
    $$('.lens__o').forEach(function (b) { b.addEventListener('click', function () { applyLens(b.dataset.lens); }); });
    applyLens(store('jq-lens') || 'all');

    /* 抽卡按钮 */
    $('#btnDraw').addEventListener('click', function () { Gacha.next(); });
    $('#btnReset').addEventListener('click', function () {
      Gacha.build(); $('#stage').innerHTML = '<p class="stage__empty">— 重新洗牌完毕，抽一张 —</p>';
      toast('卡包已重新洗牌'); Snd.draw();
    });

    /* HUD 按钮 */
    $('#btnTldr').addEventListener('click', tldr);
    $('#btnSerious').addEventListener('click', function () { seriousMode(!document.body.classList.contains('serious')); });
    $('#btnSound').addEventListener('click', function () {
      Snd.on = !Snd.on; Snd.init();
      if (Snd.ctx && Snd.ctx.state === 'suspended') Snd.ctx.resume();
      this.textContent = Snd.on ? '♪ 开' : '♪ 关'; this.classList.toggle('on', Snd.on);
      if (Snd.on) { Snd.unlock(); toast('音效已开启：抽卡、解锁、切换都会有声音'); } else toast('音效已关闭');
    });
    $('#btnPrint').addEventListener('click', function () {
      $$('.q').forEach(function (q) { if (!q.classList.contains('open')) { q.classList.add('open'); syncBody(q, true); } });
      $$('.nd').forEach(function (nd) { nd.classList.add('lit', 'open'); });
      var tv = $('#telVal'); if (tv && tv.dataset.tel) { tv.textContent = tv.dataset.tel; tv.classList.remove('cc__v--hide'); }
      var st = $('#stage');
      st.innerHTML = D.cards.map(function (c) {
        return '<div class="lp"><div class="lp__h"><h3>' + esc(c.t) + '</h3><span>' + esc(c.n) + '</span></div>' +
          c.steps.map(function (s) { return '<div class="st"><p class="st__k">' + esc(s[0]) + '</p><p class="st__v">' + s[1] + '</p></div>'; }).join('') + '</div>';
      }).join('');
      toast('已展开全部内容，正在生成打印视图…');
      setTimeout(function () { window.print(); }, 480);
    });

    /* 编辑器按钮 */
    $('#btnEdit').addEventListener('click', function () { Editor.toggle(); });
    $('#btnExport').addEventListener('click', function () { Editor.export(); });
    $('#btnRestore').addEventListener('click', function () { Editor.restore(); });

    /* 联系 */
    $('#btnCopyMail').addEventListener('click', function () {
      var mail = D.contact.mail;
      function fb() {
        var ta = document.createElement('textarea'); ta.value = mail; ta.style.cssText = 'position:fixed;opacity:0';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); toast('邮箱已复制：' + mail); } catch (e) { toast('复制失败，请手动选取：' + mail); }
        ta.remove();
      }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(mail).then(function () { toast('邮箱已复制：' + mail); Snd.click(); }, fb);
      else fb();
    });
    var telBtn = $('#btnTel'), telVal = $('#telVal');
    telVal.dataset.tel = D.contact.tel;
    telBtn.addEventListener('click', function () {
      if (telVal.dataset.shown === '1') {
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(D.contact.tel).then(function () { toast('手机号已复制'); }, function () { toast(D.contact.tel); });
        return;
      }
      telVal.textContent = D.contact.tel; telVal.classList.remove('cc__v--hide');
      telVal.dataset.shown = '1'; telBtn.textContent = '复制手机号';
      toast('已显示 · 欢迎随时联系'); Snd.click();
    });
    $('#availVal').textContent = D.contact.avail.replace(/^每周 5 天 ·?\s*/, '');
    $('#mailVal').textContent = D.contact.mail;

    /* 弹窗关闭 */
    $('#modalX').addEventListener('click', closeModal);
    $('#modal').addEventListener('click', function (e) { if (e.target === this || e.target.hasAttribute('data-close')) closeModal(); });

    /* 键盘：Esc 关闭 / T 速览 / 输入 TRIPO 彩蛋 */
    var buf = '';
    document.addEventListener('keydown', function (e) {
      if (document.body.classList.contains('editing')) return;
      if (e.key === 'Escape') closeModal();
      if ((e.key === 't' || e.key === 'T') && document.activeElement === document.body && !$('#modal').classList.contains('on')) { tldr(); }
      if (e.key.length === 1) {
        buf = (buf + e.key.toUpperCase()).slice(-8);
        if (buf.indexOf(D.easter.key) > -1) { buf = ''; showEaster(); }
      }
    });

    /* 鼠标光斑 */
    var sp = $('#spotlight');
    if (sp && window.matchMedia('(pointer:fine)').matches) {
      window.addEventListener('mousemove', function (e) {
        document.body.classList.add('has-mouse');
        sp.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)';
      }, { passive: true });
    }

    /* 锚点平滑滚动（补偿 sticky HUD） */
    $$('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href'); if (!id || id === '#') return;
        var t = document.querySelector(id); if (!t) return;
        e.preventDefault();
        window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - 58, behavior: reduce ? 'auto' : 'smooth' });
        history.replaceState(null, '', id);
      });
    });

    /* 窗口尺寸变化：重算已展开高度 */
    var rt; window.addEventListener('resize', function () {
      clearTimeout(rt); rt = setTimeout(function () { $$('.q.open').forEach(function (c) { syncBody(c, true); }); }, 180);
    });

    /* 恢复面试官模式偏好 */
    if (store('jq-serious') === '1') seriousMode(true);

    // boot 必须最先跑：任何后续装饰性模块出错都不能挡住开场
    boot(function () {});
    try { particles(); } catch (e) { console.warn('[bg] 粒子背景不可用：', e && e.message); }
  });
})();
