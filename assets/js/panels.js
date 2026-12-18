/* ==========================================================
   刘佳琪 · 小岛 v3.0 — 内容面板层
   每个建筑内部的内容都在这里渲染；文档版复用同一批渲染器。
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

  /* ---------- 音效 ---------- */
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
      o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + (dur || 0.12) + 0.04);
    },
    noise: function (dur, vol, freq) {
      if (!this.on) return; this.init(); if (!this.ctx) return;
      var c = this.ctx, len = Math.floor(c.sampleRate * (dur || 0.2)), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.2);
      var s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter();
      f.type = 'bandpass'; f.frequency.value = freq || 1500; s.buffer = buf; g.gain.value = vol || 0.045;
      s.connect(f); f.connect(g); g.connect(c.destination); s.start();
    },
    tick: function () { this.tone(1180, 0.05, 'triangle', 0.024); },
    click: function () { this.tone(660, 0.07, 'triangle', 0.032); },
    step: function () { this.noise(0.05, 0.018, 700); },
    open: function () { this.tone(420, 0.1, 'sine', 0.04); this.tone(660, 0.12, 'sine', 0.03, 0.06); },
    close: function () { this.tone(360, 0.09, 'sine', 0.03); },
    draw: function () { this.noise(0.22, 0.04); this.tone(880, 0.14, 'sine', 0.032, 0.06); },
    flip: function () { this.tone(420, 0.08, 'square', 0.018); this.tone(1040, 0.12, 'sine', 0.028, 0.07); },
    unlock: function () { var s = this; [523, 659, 784, 1046].forEach(function (f, i) { s.tone(f, 0.24, 'sine', 0.042, i * 0.09); }); },
    wave: function () { this.noise(0.7, 0.02, 420); }
  };

  /* ---------- toast / 解锁横幅 / 弹窗 ---------- */
  var toastT;
  function toast(msg) {
    var t = $('#toast'); if (!t) return;
    t.textContent = msg; t.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('on'); }, 2300);
  }
  var ulQ = [], ulBusy = false, ulT;
  function unlockBanner(icon, kicker, name) {
    ulQ.push([icon, kicker, name]); if (!ulBusy) drain();
  }
  function drain() {
    if (!ulQ.length) { ulBusy = false; return; }
    ulBusy = true;
    var it = ulQ.shift(), el = $('#unlock');
    if (!el) { setTimeout(drain, 60); return; }
    el.innerHTML = '<span class="unlock__i">' + it[0] + '</span><span><span class="unlock__t">' + esc(it[1]) + '</span><span class="unlock__n">' + esc(it[2]) + '</span></span>';
    el.classList.add('on'); Snd.unlock();
    clearTimeout(ulT);
    ulT = setTimeout(function () { el.classList.remove('on'); setTimeout(drain, 400); }, 1900);
  }
  function modal(html) {
    var m = $('#modal'); if (!m) return;
    $('#modalBody').innerHTML = html;
    m.classList.add('on'); m.setAttribute('aria-hidden', 'false');
    Snd.open();
  }
  function closeModal() {
    var m = $('#modal'); if (!m) return;
    m.classList.remove('on'); m.setAttribute('aria-hidden', 'true');
  }

  function syncBody(card, open) {
    var body = $('.q__body', card);
    if (!body) return;
    var inner = body.firstElementChild, h = (inner ? inner.scrollHeight : 0) + 40;
    clearTimeout(body._t);
    if (open) {
      body.style.maxHeight = h + 'px';
      body._t = setTimeout(function () { if (card.classList.contains('open')) body.style.maxHeight = 'none'; }, reduce ? 0 : 560);
    } else { body.style.maxHeight = h + 'px'; void body.offsetHeight; body.style.maxHeight = '0px'; }
  }

  /* ---------- 视角过滤 ---------- */
  var LENS_HINT = {
    all: '当前：完整视角。选一个方向，相关的主线任务与作品会被提到最前并高亮。',
    content: '当前视角「内容 / 达人」→ 优先看选题判断、卖点提炼、作品与达人策划。',
    growth: '当前视角「用户增长 / 投放」→ 优先看漏斗拆解、渠道协同、招标执行。',
    exp: '当前视角「产品体验 / 用户运营」→ 优先看用户问题、直播异常处理、第一手产品体验。'
  };
  var lensNow = 'all';
  function applyLens(lens) {
    lensNow = lens;
    $$('.q[data-lens], .art[data-lens]').forEach(function (el) {
      var ls = (el.dataset.lens || '').split(' ');
      var match = lens === 'all' || ls.indexOf(lens) > -1;
      el.classList.toggle('is-match', lens !== 'all' && match);
      el.classList.toggle('is-dim', lens !== 'all' && !match);
      el.style.order = (lens !== 'all' && match) ? 0 : 1;
      var b = $('.lens-badge', el); if (b) b.hidden = !(lens !== 'all' && match);
    });
    $$('.lens__o').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.lens === lens ? 'true' : 'false'); });
    $$('.lensHint').forEach(function (h) { h.textContent = LENS_HINT[lens] || LENS_HINT.all; });
    Gacha.lens = lens;
    store('jq-lens', lens); Snd.click();
    setTimeout(function () { $$('.q.open').forEach(function (c) { syncBody(c, true); }); }, 80);
  }

  /* ============ 面板：角色卡（码头） ============ */
  function profileHTML() {
    var p = D.profile;
    return '<div class="pcard pcard--mini" id="pcard">' +
      '<div class="pcard__holo"></div>' +
      '<div class="pcard__top">' +
        '<div class="pcard__ava" id="pcardAva" title="连点 5 次试试"><span class="pcard__avain">JQ</span><span class="pcard__ring"></span></div>' +
        '<div class="pcard__id"><p class="pcard__kicker">PLAYER FILE · 001</p>' +
        '<h2 class="pcard__name" id="pName">' + esc(p.name) + '</h2>' +
        '<p class="pcard__en" id="pEn">' + esc(p.en) + '</p>' +
        '<p class="pcard__cls">' + esc(p.cls) + '</p></div>' +
      '</div>' +
      '<dl class="pcard__meta">' + [['GUILD', p.guild], ['STATUS', p.status], ['REGION', p.region]].map(function (m) {
        return '<div><dt>' + m[0] + '</dt><dd>' + esc(m[1]) + '</dd></div>'; }).join('') + '</dl>' +
      '<div class="pcard__tags">' + p.tags.map(function (t) { return '<i>' + esc(t) + '</i>'; }).join('') + '</div>' +
      '<p class="pcard__intro">' + esc(p.intro) + '</p>' +
      '<p class="pcard__intro2">' + esc(p.intro2) + '</p>' +
    '</div>' +
    '<div class="panel" style="margin-top:12px"><p class="panel__k">ATTRIBUTES · 六维属性</p><div class="radar" id="radar"></div>' +
      '<p class="panel__n" id="radarNote"></p></div>' +
    '<div class="panel" style="margin-top:12px"><p class="panel__k">FILTER · 您在看哪个方向？</p>' +
      '<div class="lens" id="lens">' + [['all', '全部'], ['content', '内容 / 达人'], ['growth', '增长 / 投放'], ['exp', '体验 / 用户运营']].map(function (o) {
        return '<button class="lens__o" type="button" data-lens="' + o[0] + '" aria-pressed="' + (o[0] === lensNow) + '">' + o[1] + '</button>'; }).join('') + '</div>' +
      '<p class="panel__n lensHint"></p></div>' +
    contactHTML();
  }
  function profileMount(root) {
    renderRadar(root);
    $$('.lens__o', root).forEach(function (b) { b.addEventListener('click', function () { applyLens(b.dataset.lens); }); });
    $$('.lensHint', root).forEach(function (h) { h.textContent = LENS_HINT[lensNow]; });
    mountContact(root);
    var en = $('#pEn', root); if (en && !reduce) scramble(en, D.profile.en, 20);
    var ava = $('#pcardAva', root), hits = 0, ht;
    if (ava) ava.addEventListener('click', function () {
      hits++; Snd.tick(); clearTimeout(ht); ht = setTimeout(function () { hits = 0; }, 1400);
      if (hits >= 5) { hits = 0; UI.easter(); } else if (hits === 2) toast('再点 3 次有东西看 👀');
    });
    var card = $('#pcard', root);
    if (card && window.matchMedia('(pointer:fine)').matches && !reduce) {
      card.addEventListener('mousemove', function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        card.style.transform = 'perspective(1100px) rotateY(' + (x * 5).toFixed(2) + 'deg) rotateX(' + (-y * 5).toFixed(2) + 'deg)';
      });
      card.addEventListener('mouseleave', function () { card.style.transform = ''; });
    }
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

  function renderRadar(root) {
    var box = $('#radar', root); if (!box) return;
    var R = D.radar, n = R.length, cx = 170, cy = 150, rad = 104, s = '';
    s += '<svg viewBox="0 0 340 300" role="img" aria-label="六维属性雷达图">';
    [0.25, 0.5, 0.75, 1].forEach(function (g) {
      var pts = [];
      for (var i = 0; i < n; i++) { var a = -Math.PI / 2 + i * 2 * Math.PI / n; pts.push((cx + Math.cos(a) * rad * g).toFixed(1) + ',' + (cy + Math.sin(a) * rad * g).toFixed(1)); }
      s += '<polygon class="grid" points="' + pts.join(' ') + '"/>';
    });
    for (var i = 0; i < n; i++) {
      var a = -Math.PI / 2 + i * 2 * Math.PI / n, x = cx + Math.cos(a) * rad, y = cy + Math.sin(a) * rad;
      s += '<line class="axis" x1="' + cx + '" y1="' + cy + '" x2="' + x.toFixed(1) + '" y2="' + y.toFixed(1) + '"/>';
      var lx = cx + Math.cos(a) * (rad + 26), ly = cy + Math.sin(a) * (rad + 26);
      var anchor = Math.abs(Math.cos(a)) < .3 ? 'middle' : (Math.cos(a) > 0 ? 'start' : 'end');
      s += '<text class="lbl" data-i="' + i + '" x="' + lx.toFixed(1) + '" y="' + (ly + 4).toFixed(1) + '" text-anchor="' + anchor + '">' + esc(R[i].k) + '</text>';
      s += '<text class="val" x="' + lx.toFixed(1) + '" y="' + (ly + 17).toFixed(1) + '" text-anchor="' + anchor + '">' + R[i].v + '</text>';
    }
    var poly = [];
    for (var k = 0; k < n; k++) { var aa = -Math.PI / 2 + k * 2 * Math.PI / n, rr = rad * (R[k].v / 100); poly.push((cx + Math.cos(aa) * rr).toFixed(1) + ',' + (cy + Math.sin(aa) * rr).toFixed(1)); }
    s += '<polygon class="poly" id="radarPoly" points="' + poly.map(function () { return cx + ',' + cy; }).join(' ') + '" data-p="' + poly.join(' ') + '"/>';
    for (var m = 0; m < n; m++) {
      var am = -Math.PI / 2 + m * 2 * Math.PI / n, rm = rad * (R[m].v / 100);
      s += '<circle class="pt" data-i="' + m + '" cx="' + (cx + Math.cos(am) * rm).toFixed(1) + '" cy="' + (cy + Math.sin(am) * rm).toFixed(1) + '" r="4"/>';
    }
    box.innerHTML = s + '</svg>';
    var note = $('#radarNote', root);
    function pick(i) {
      var r = R[i];
      if (note) note.innerHTML = '<b style="color:var(--acid);font-family:var(--mono);letter-spacing:.08em">' + esc(r.k) + ' ' + r.v + '</b><br>' + esc(r.ev);
      $$('.radar .lbl', root).forEach(function (l) { l.classList.toggle('on', +l.dataset.i === i); });
      Snd.click();
    }
    $$('.radar .lbl, .radar .pt', root).forEach(function (el) { el.addEventListener('click', function () { pick(+el.dataset.i); }); });
    pick(0);
    setTimeout(function () { var p = $('#radarPoly', root); if (p) { p.style.transition = reduce ? 'none' : 'all .9s cubic-bezier(.2,.85,.2,1)'; p.setAttribute('points', p.dataset.p); } }, 120);
  }

  function contactHTML() {
    return '<div class="contact" style="margin-top:12px">' +
      '<div class="cc"><p class="cc__k">MAIL</p><p class="cc__v" id="mailVal">' + esc(D.contact.mail) + '</p><button class="btn" id="btnCopyMail" type="button">复制邮箱</button></div>' +
      '<div class="cc"><p class="cc__k">TEL</p><p class="cc__v cc__v--hide" id="telVal">点击显示手机号</p><button class="btn" id="btnTel" type="button">显示手机号</button></div>' +
      '<div class="cc"><p class="cc__k">AVAILABILITY</p><p class="cc__v">每周 5 天<span class="cc__s">' + esc(D.contact.avail.replace(/^每周 5 天 ·?\s*/, '')) + '</span></p></div>' +
    '</div>';
  }
  function mountContact(root) {
    var cm = $('#btnCopyMail', root);
    if (cm) cm.addEventListener('click', function () {
      var mail = D.contact.mail;
      function fb() {
        var ta = document.createElement('textarea'); ta.value = mail; ta.style.cssText = 'position:fixed;opacity:0';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); toast('邮箱已复制：' + mail); } catch (e) { toast('复制失败，请手动选取：' + mail); }
        ta.remove();
      }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(mail).then(function () { toast('邮箱已复制：' + mail); Snd.click(); }, fb); else fb();
    });
    var tb = $('#btnTel', root), tv = $('#telVal', root);
    if (tb && tv) tb.addEventListener('click', function () {
      if (tv.dataset.shown === '1') {
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(D.contact.tel).then(function () { toast('手机号已复制'); }, function () { toast(D.contact.tel); });
        return;
      }
      tv.textContent = D.contact.tel; tv.classList.remove('cc__v--hide'); tv.dataset.shown = '1';
      tb.textContent = '复制手机号'; toast('已显示 · 欢迎随时联系'); Snd.click();
    });
  }

  /* ============ 面板：主线任务（主堡） ============ */
  var KPIS = [
    { n: '203万+', t: '样本曝光量', d: '抖音 12.05–12.14 消耗 Top10 素材（2,029,818 次），我做的分析样本。' },
    { n: '7 个', t: '投放渠道对接', d: '抖音 / 小红书 / 百度 / 华为 / OPPO / vivo / 荣耀，按广告位整理规格并跟改稿。' },
    { n: '5 维', t: '招标评分表', d: '市场调研 / 投放方案 / 样片质量 / AI 行业案例 / 商务政策，我设计并组织评审。' },
    { n: '50万+', t: '快闪话题曝光', d: '匹克市场部：我产出图文与短视频，配合线下快闪做线上传播。' },
    { n: '3+6', t: '会员与订阅商品', d: '抖音直播 3 档会员、6 款订阅商品的权益、兑换与售后规则梳理。' }
  ];
  function questsHTML() {
    return '<div class="kpis">' + KPIS.map(function (k, i) {
        return '<div class="kpi" style="--d:' + (i * 0.05) + 's"><p class="kpi__n">' + k.n + '</p><h4>' + esc(k.t) + '</h4><p class="kpi__d">' + esc(k.d) + '</p></div>';
      }).join('') + '</div>' +
      '<div class="minihead"><h3>主线任务 · 全部经历</h3><span>点开任意一段看我具体做了什么</span></div>' +
      '<div class="quests">' + D.quests.map(function (q, i) {
        return '<article class="q" data-lens="' + q.lens.join(' ') + '" style="--d:' + (i * 0.04) + 's">' +
          '<div class="q__head" role="button" tabindex="0" aria-expanded="false">' +
            '<span class="q__logo">' + esc(q.logo) + '</span>' +
            '<span class="q__t"><h3>' + esc(q.org) + ' <span>' + esc(q.role) + '</span></h3>' +
            '<span class="q__meta"><b class="q__type">' + esc(q.type) + '任务</b><span>' + esc(q.when) + '</span></span>' +
            '<span class="q__tags">' + q.tags.map(function (t) { return '<i class="tag tag--role">' + esc(t) + '</i>'; }).join('') +
            '<i class="tag tag--lens lens-badge" hidden>岗位相关</i></span></span>' +
            '<span class="q__tog">+</span></div>' +
          '<div class="q__body"><div class="q__bodyin">' +
            '<p class="q__reward"><b>QUEST REWARD</b>' + esc(q.reward) + '</p>' +
            '<ul class="bl">' + q.items.map(function (it) { return '<li>' + it + '</li>'; }).join('') + '</ul>' +
          '</div></div></article>';
      }).join('') + '</div>' +
      '<p class="note" style="margin-top:12px">数据均为可公开口径；涉及公司内部文档、代理商名称、报价与合同条款的内容不展示。</p>';
  }
  function questsMount(root) {
    $$('.q', root).forEach(function (c, i) {
      var head = $('.q__head', c);
      function tog() {
        var open = !c.classList.contains('open');
        c.classList.toggle('open', open); head.setAttribute('aria-expanded', open ? 'true' : 'false');
        syncBody(c, open); open ? Snd.open() : Snd.close();
      }
      head.addEventListener('click', tog);
      head.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tog(); } });
      if (i === 0) { c.classList.add('open'); head.setAttribute('aria-expanded', 'true'); setTimeout(function () { syncBody(c, true); }, 260); }
    });
    applyLensSilent(root);
  }
  function applyLensSilent(root) {
    $$('.q[data-lens], .art[data-lens]', root).forEach(function (el) {
      var ls = (el.dataset.lens || '').split(' ');
      var match = lensNow === 'all' || ls.indexOf(lensNow) > -1;
      el.classList.toggle('is-match', lensNow !== 'all' && match);
      el.classList.toggle('is-dim', lensNow !== 'all' && !match);
      el.style.order = (lensNow !== 'all' && match) ? 0 : 1;
      var b = $('.lens-badge', el); if (b) b.hidden = !(lensNow !== 'all' && match);
    });
  }

  /* ============ 面板：漏斗（灯塔） ============ */
  function funnelHTML() {
    return '<div class="minihead"><h3>投放漏斗拆解</h3><span>抖音 · 2026.12.05–12.14 · 消耗 Top10 素材</span></div>' +
      '<div class="lab"><div class="lab__chart" id="funnelChart">' + D.funnel.map(function (f, i) {
        var prev = i > 0 ? D.funnel[i - 1] : null;
        var drop = prev ? '↓ 由 ' + prev.name + ' ' + fmt(prev.val) + ' 转化而来' : '样本起点 · 按消耗选出 Top10 素材';
        return '<button class="fs" type="button" data-i="' + i + '">' +
          '<span class="fs__bar" data-w="' + f.w + '" style="width:' + f.w + '%"></span>' +
          '<span class="fs__in"><span class="fs__n">' + esc(f.name) + '</span><span class="fs__v">' + fmt(f.val) + '</span><span class="fs__r">' + esc(f.rate) + '</span></span>' +
          '<span class="fs__d">' + esc(drop) + '</span></button>';
      }).join('') + '</div><div class="lab__panel" id="funnelPanel"></div></div>' +
      '<div class="lab__rule"><p><b>我的判断口径：</b>每 1,000 次点击 ≈ 208 次激活 / 138 次注册 / 5 名首次付费用户。决定「这条素材值不值得再投」，要逐条比较投放条件相近素材的<em>单次激活成本</em>与<em>首付费获客成本</em>，而不是看谁消耗高。</p>' +
      '<p class="note">数据说明：以上为汇总分析样本（曝光 2,029,818 / 点击 23,423 / 激活 4,872 / 注册 3,223 / 首次付费 117），描述样本表现，不代表我个人新增的用户；条形宽度为对数示意。页面不含任何内部文档与原始报表。</p></div>' +
      cardBlock(1);
  }
  function funnelMount(root) {
    var chart = $('#funnelChart', root), panel = $('#funnelPanel', root);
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
    mountCards(root, [1]);
  }

  /* ============ 面板：抽卡（酒馆） ============ */
  var Gacha = {
    lens: 'all', pool: [], drawn: [],
    build: function (root) {
      var deck = $('#deck', root); if (!deck) return;
      var self = this;
      this.pool = D.cards.map(function (_, i) { return i; }); this.drawn = [];
      for (var i = this.pool.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = this.pool[i]; this.pool[i] = this.pool[j]; this.pool[j] = t; }
      deck.innerHTML = this.pool.map(function (ci, k) {
        var mid = (D.cards.length - 1) / 2, rot = (k - mid) * 4.4, ty = Math.abs(k - mid) * 7;
        return '<div class="dk" data-ci="' + ci + '" style="transform:rotate(' + rot + 'deg) translateY(' + ty + 'px) translateX(' + ((k - mid) * 9) + 'px);z-index:' + (10 - Math.abs(k - 2)) + '">' +
          '<div class="dk__in"><div class="dk__q">✦</div><p class="dk__t">CASE CARD</p></div></div>';
      }).join('');
      $$('.dk', deck).forEach(function (c) { c.addEventListener('click', function () { self.draw(root, +c.dataset.ci, c); }); });
      this.count(root);
      var st = $('#stage', root); if (st) st.innerHTML = '<p class="stage__empty">— 点卡堆，或按「抽一张卡」 —</p>';
    },
    count: function (root) {
      var el = $('#gachaCount', root); if (el) el.textContent = this.drawn.length + ' / ' + D.cards.length + ' 已收集';
      var n = $('#gachaNote', root);
      if (n) n.textContent = this.drawn.length >= D.cards.length ? '卡包已集齐！六张都是我可以直接展开讲的真实案例。' : '卡片会翻转展示：情境 → 动作 → 结果。';
    },
    draw: function (root, ci, el) {
      if (this.drawn.indexOf(ci) > -1) { this.show(root, ci); return; }
      this.drawn.push(ci);
      var idx = this.pool.indexOf(ci); if (idx > -1) this.pool.splice(idx, 1);
      var d = el || $('.dk[data-ci="' + ci + '"]', root);
      if (d) { d.classList.add('gone'); d.style.transform = 'translateY(-96px) rotate(15deg) scale(.85)'; }
      Snd.draw(); this.show(root, ci); this.count(root);
      if (this.drawn.length === D.cards.length) setTimeout(function () { unlockBanner('✦', 'CARD SET COMPLETE', '六张案例卡已全部收集'); }, 900);
    },
    show: function (root, ci) {
      var c = D.cards[ci], st = $('#stage', root); if (!st) return;
      st.innerHTML = '<div class="flip" id="flip"><div class="flip__f"><div><p class="flip__rar">' + esc(c.rarity) + ' · ' + esc(c.n) + '</p>' +
        '<p class="flip__tt">' + esc(c.t) + '</p><div class="flip__bd">' + c.badges.map(function (b) { return '<i class="tag tag--' + b[1] + '">' + esc(b[0]) + '</i>'; }).join('') + '</div>' +
        '<p class="flip__hint">翻面中…</p></div></div><div class="flip__b">' +
        c.steps.map(function (s) { return '<div class="st"><p class="st__k">' + esc(s[0]) + '</p><p class="st__v">' + s[1] + '</p></div>'; }).join('') + '</div></div>';
      setTimeout(function () { var f = $('#flip', root); if (f) { f.classList.add('on'); Snd.flip(); } }, 260);
    },
    next: function (root) {
      var pool = this.pool.slice(), self = this;
      if (!pool.length) { toast('卡包抽空了，点「重新洗牌」再来一轮'); return; }
      if (this.lens !== 'all') {
        var fit = pool.filter(function (ci) { return D.cards[ci].lens.indexOf(self.lens) > -1; });
        if (fit.length) pool = fit;
      }
      var ci = pool[Math.floor(Math.random() * pool.length)];
      this.draw(root, ci, $('.dk[data-ci="' + ci + '"]', root));
    }
  };
  function gachaHTML() {
    return '<div class="gacha"><div class="deck" id="deck"></div>' +
      '<div class="gacha__act"><p class="gcount">COLLECTION <b id="gachaCount">0 / ' + D.cards.length + ' 已收集</b></p>' +
      '<button class="btn btn--pri btn--lg" id="btnDraw" type="button">抽一张卡</button>' +
      '<button class="btn" id="btnReset" type="button">重新洗牌</button>' +
      '<p class="gacha__n" id="gachaNote"></p></div>' +
      '<div class="stage" id="stage"></div></div>' +
      '<div class="minihead" style="margin-top:16px"><h3>六张卡都在这里</h3><span>不想抽？直接往下看</span></div>' +
      D.cards.map(function (c) {
        return '<div class="lp" style="margin-bottom:10px"><div class="lp__h"><h3>' + esc(c.t) + '</h3><span>' + esc(c.rarity) + ' · ' + esc(c.n) + '</span></div>' +
          '<div class="flip__bd" style="justify-content:flex-start;margin:6px 0 4px">' + c.badges.map(function (b) { return '<i class="tag tag--' + b[1] + '">' + esc(b[0]) + '</i>'; }).join('') + '</div>' +
          c.steps.map(function (s) { return '<div class="st"><p class="st__k">' + esc(s[0]) + '</p><p class="st__v">' + s[1] + '</p></div>'; }).join('') + '</div>';
      }).join('');
  }
  function gachaMount(root) {
    Gacha.build(root);
    var bd = $('#btnDraw', root), br = $('#btnReset', root);
    if (bd) bd.addEventListener('click', function () { Gacha.next(root); });
    if (br) br.addEventListener('click', function () { Gacha.build(root); toast('卡包已重新洗牌'); Snd.draw(); });
  }
  function cardBlock(idx) {
    var c = D.cards[idx]; if (!c) return '';
    return '<div class="lp" style="margin-top:14px"><div class="lp__h"><h3>' + esc(c.t) + '</h3><span>' + esc(c.n) + '</span></div>' +
      c.steps.map(function (s) { return '<div class="st"><p class="st__k">' + esc(s[0]) + '</p><p class="st__v">' + s[1] + '</p></div>'; }).join('') + '</div>';
  }
  function mountCards(root, idxs) { /* 静态案例块无需交互 */ }

  /* ============ 面板：议事厅（招标 + 成就） ============ */
  function hallHTML() {
    var got = D.badges.filter(function (b) { return b.got; });
    return '<div class="minihead"><h3>招标与商务：把主观题变成流程题</h3><span>VAST · Tripo App 代理商招标</span></div>' +
      cardBlock(0) +
      '<div class="minihead" style="margin-top:18px"><h3>渠道与结算</h3><span>7 个投放渠道 · 按月核对</span></div>' +
      '<div class="lp"><div class="li"><p class="li__k"><i>⌘</i>7 个投放渠道协同</p><p class="li__v">抖音、小红书、百度、华为、OPPO、vivo、荣耀：按广告位整理素材规格，借助知识库与 AI Agent 核对功能描述，跟进代理商改稿。</p></div>' +
      '<div class="li"><p class="li__k"><i>◫</i>月度账单核对</p><p class="li__v">按月核对广告消耗与结算账单，确保投放口径与财务口径对得上。</p></div>' +
      '<div class="li"><p class="li__k"><i>⚖</i>合同交接跟进</p><p class="li__v">代理商选定后对接入选方，跟进合同交接与内部流程（具体条款不对外展示）。</p></div></div>' +
      '<div class="minihead" style="margin-top:18px"><h3>成就墙 · ' + got.length + ' / ' + D.badges.length + ' 已解锁</h3><span>点徽章看来历；灰色的是我还没解锁的</span></div>' +
      '<div class="badges" id="badgeList">' + D.badges.map(function (b, i) {
        return '<article class="bdg ' + (b.got ? '' : 'locked') + '" data-id="' + b.id + '" style="--d:' + (i * 0.03) + 's" role="button" tabindex="0">' +
          (b.got ? '' : '<span class="bdg__lk">🔒</span>') +
          '<div class="bdg__i">' + (b.got ? b.icon : '？') + '</div>' +
          '<h4>' + esc(b.name) + '</h4><p class="bdg__w">' + esc(b.got ? b.when : '未解锁') + '</p></article>';
      }).join('') + '</div>';
  }
  function hallMount(root) {
    $$('.bdg', root).forEach(function (el) {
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
  }

  /* ============ 面板：直播棚 ============ */
  function liveHTML() {
    var ids = ['中央广播电视总台', '作业帮'];
    var qs = D.quests.filter(function (q) { return ids.indexOf(q.org) > -1; });
    return '<div class="minihead"><h3>直播运营：三段现场经验</h3><span>国家级赛事直播 → 电商直播 → AI 产品直播商业化</span></div>' +
      '<div class="quests">' + qs.map(function (q) {
        return '<article class="q open"><div class="q__head" role="button" tabindex="0" aria-expanded="true">' +
          '<span class="q__logo">' + esc(q.logo) + '</span><span class="q__t"><h3>' + esc(q.org) + ' <span>' + esc(q.role) + '</span></h3>' +
          '<span class="q__meta"><b class="q__type">' + esc(q.type) + '任务</b><span>' + esc(q.when) + '</span></span></span>' +
          '<span class="q__tog">+</span></div>' +
          '<div class="q__body" style="max-height:none"><div class="q__bodyin"><p class="q__reward"><b>QUEST REWARD</b>' + esc(q.reward) + '</p>' +
          '<ul class="bl">' + q.items.map(function (it) { return '<li>' + it + '</li>'; }).join('') + '</ul></div></div></article>';
      }).join('') + '</div>' +
      '<div class="minihead" style="margin-top:18px"><h3>现在这一段：直播商业化筹备</h3><span>VAST · 抖音直播</span></div>' +
      '<div class="lp"><div class="li"><p class="li__k"><i>◈</i>权益与规则梳理</p><p class="li__v">梳理抖音直播 3 档会员、6 款订阅商品的权益、兑换与售后规则，让主播和客服口径一致。</p></div>' +
      '<div class="li"><p class="li__k"><i>✎</i>主播讲义</p><p class="li__v">协助编写主播讲义，把商品权益翻译成直播间里说得出口的话。</p></div></div>' +
      '<div class="minihead" style="margin-top:18px"><h3>直播相关的两个案例</h3><span>可以直接追问</span></div>' +
      cardBlock(4) + cardBlock(5);
  }
  function liveMount(root) {
    $$('.q', root).forEach(function (c) {
      var head = $('.q__head', c);
      head.addEventListener('click', function () {
        var open = !c.classList.contains('open');
        c.classList.toggle('open', open); head.setAttribute('aria-expanded', open ? 'true' : 'false');
        var b = $('.q__body', c); b.style.maxHeight = open ? 'none' : '0px';
        open ? Snd.open() : Snd.close();
      });
    });
  }

  /* ============ 面板：工坊（作品 + 装备 + 技能树） ============ */
  function worksHTML() {
    return '<div class="minihead"><h3>神器 · 我自己做出来的东西</h3><span>第一件可以直接点开体验</span></div>' +
      '<div class="arts" id="artList">' + D.artifacts.map(function (a, i) {
        var inner = '<span class="art__i">' + a.icon + '</span>' +
          '<div class="art__top"><span class="tag ' + (a.todo ? 'tag--todo' : 'tag--role') + '">' + esc(a.status) + '</span>' +
          (a.hero ? '<span class="tag tag--live">线上可体验</span>' : '') + '<i class="tag tag--lens lens-badge" hidden>岗位相关</i></div>' +
          '<h3>' + esc(a.n) + (a.link ? ' <span class="arrow">↗</span>' : '') + '</h3><p>' + esc(a.d) + '</p>' +
          (a.link ? '<p class="art__link">' + esc(a.linkText) + '</p>' : '');
        var attrs = ' class="art' + (a.hero ? ' art--hero' : '') + '" data-lens="' + a.lens.join(' ') + '" style="--d:' + (i * 0.05) + 's"';
        return a.link ? '<a' + attrs + ' href="' + a.link + '" target="_blank" rel="noopener">' + inner + '</a>' : '<article' + attrs + '>' + inner + '</article>';
      }).join('') + '</div>' +
      '<div class="minihead" style="margin-top:18px"><h3>装备栏 · 我靠这些干活</h3><span>点格子看属性</span></div>' +
      '<div class="gear" id="gearList">' + D.gear.map(function (g, i) {
        return '<div class="slot" data-i="' + i + '" role="button" tabindex="0"><span class="slot__s">' + String(i + 1).padStart(2, '0') + '</span>' +
          '<span class="slot__i">' + g.icon + '</span><span class="slot__n">' + esc(g.n) + '</span></div>';
      }).join('') + '</div><div class="gear__detail" id="gearDetail"></div>' +
      '<div class="minihead" style="margin-top:18px"><h3>技能树 · 16 个节点</h3><span>●●● 能独立担事 / ●●○ 能在指导下完成 / ●○○ 正在补</span></div>' +
      '<div class="tree" id="tree-box">' + D.skillTree.map(function (b) {
        return '<section class="br" data-c="' + b.color + '"><div class="br__h"><span class="br__i">' + b.icon + '</span><h3>' + esc(b.branch) + '</h3></div>' +
          '<p class="br__n">' + b.nodes.length + ' NODES · 点亮看证据</p><div class="nodes">' +
          b.nodes.map(function (nd, i) {
            var dots = [1, 2, 3].map(function (k) { return '<i class="' + (k <= nd.lv ? 'f' : '') + '"></i>'; }).join('');
            return '<button class="nd lit" type="button" data-i="' + i + '"><span class="nd__r"><span class="nd__n">' + esc(nd.n) + '</span><span class="nd__lv">' + dots + '</span></span>' +
              '<span class="nd__ev">' + esc(nd.ev) + '</span></button>';
          }).join('') + '</div></section>';
      }).join('') + '</div>';
  }
  function worksMount(root) {
    applyLensSilent(root);
    var det = $('#gearDetail', root);
    function sel(i) {
      var g = D.gear[i];
      $$('.slot', root).forEach(function (s, k) { s.classList.toggle('eq', k === i); });
      det.innerHTML = '<h4>' + g.icon + ' ' + esc(g.n) + ' <span class="buff">' + esc(g.buff) + '</span></h4><p>' + esc(g.d) + '</p>' +
        '<p class="slotk">SLOT · ' + esc(g.slot.toUpperCase()) + '</p>';
      Snd.click();
    }
    $$('.slot', root).forEach(function (s) {
      s.addEventListener('click', function () { sel(+s.dataset.i); });
      s.addEventListener('mouseenter', function () { if (window.matchMedia('(pointer:fine)').matches) sel(+s.dataset.i); });
      s.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sel(+s.dataset.i); } });
    });
    sel(0);
    $$('.nd', root).forEach(function (nd) { nd.addEventListener('click', function () { nd.classList.toggle('open'); Snd.tick(); }); });
  }

  /* ============ 面板：观星台（观点 + 目标） ============ */
  function thoughtsHTML() {
    var t = D.thoughts, locked = D.badges.filter(function (b) { return !b.got; });
    return '<div class="minihead"><h3>' + esc(t.title) + '</h3><span>' + esc(t.sub) + '</span></div>' +
      '<div class="lp">' + t.items.map(function (it, i) { return '<div class="th"><h4>0' + (i + 1) + ' · ' + esc(it.t) + '</h4><p>' + esc(it.v) + '</p></div>'; }).join('') + '</div>' +
      '<div class="minihead" style="margin-top:18px"><h3>还没解锁的成就</h3><span>我知道自己缺什么，也知道怎么补</span></div>' +
      '<div class="lp">' + locked.map(function (b) {
        return '<div class="li"><p class="li__k"><i>🔒</i>' + esc(b.name) + '</p><p class="li__v"><b style="color:var(--txt)">解锁条件：</b>' + esc(b.cond) + '<br>' + esc(b.desc) + '</p></div>';
      }).join('') + '</div>' +
      '<div class="minihead" style="margin-top:18px"><h3>下一段实习，我想做的事</h3><span>目标</span></div>' +
      '<div class="lp"><div class="li"><p class="li__v">把「内容策划 → 投放 → 数据复盘 → 迭代」这条链路完整地跟一遍，哪怕只负责其中一段，也要看见它前后两端发生了什么。</p></div>' +
      '<div class="li"><p class="li__v">继续做 AI 产品的内容与增长：这类产品的难点不是功能不够强，而是用户不知道能拿它做什么——这正是我这一年一直在练的事。</p></div></div>';
  }

  /* ============ 面板：营地（玩家之外） ============ */
  function lifeHTML() {
    var m = D.manual, o = D.offduty, f = D.footprint, r = D.reflection, q = D.quotes;
    return '<div class="lp"><div class="lp__h"><h3>' + esc(m.title) + '</h3><span>MANUAL</span></div><p class="lp__s">' + esc(m.sub) + '</p>' +
      m.items.map(function (it) { return '<div class="li' + (it.todo ? ' todo' : '') + '"><p class="li__k">' + esc(it.k) + '</p><p class="li__v">' + esc(it.v) + '</p></div>'; }).join('') + '</div>' +
      '<div class="lp" style="margin-top:12px"><div class="lp__h"><h3>' + esc(o.title) + '</h3><span>OFF-DUTY</span></div><p class="lp__s">' + esc(o.sub) + '</p>' +
      o.items.map(function (it) { return '<div class="li' + (it.todo ? ' todo' : '') + '"><p class="li__k"><i>' + it.icon + '</i>' + esc(it.k) + '</p><p class="li__v">' + esc(it.v) + '</p></div>'; }).join('') + '</div>' +
      '<div class="lp" style="margin-top:12px"><div class="lp__h"><h3>' + esc(f.title) + '</h3><span>MAP</span></div><p class="lp__s">' + esc(f.sub) + '</p>' +
      '<div class="fp">' + f.items.map(function (it) { return '<div class="fp__i' + (it.now ? ' now' : '') + '"><h5>' + esc(it.place) + (it.now ? ' <em>NOW</em>' : '') + '</h5><p>' + esc(it.what) + '</p></div>'; }).join('') + '</div></div>' +
      '<div class="lp" style="margin-top:12px"><div class="lp__h"><h3>' + esc(r.title) + '</h3><span>LESSON</span></div><p class="lp__s">' + esc(r.sub) + '</p>' +
      '<div class="li todo"><p class="li__v">' + esc(r.body) + '</p></div></div>' +
      '<div class="lp" style="margin-top:12px"><div class="lp__h"><h3>' + esc(q.title) + '</h3><span>REVIEWS</span></div><p class="lp__s">' + esc(q.sub) + '</p>' +
      q.items.map(function (it) { return '<div class="qt"><p>' + esc(it.what) + '</p><span>— ' + esc(it.who) + '</span></div>'; }).join('') +
      '<p class="panel__n">✎ 我不想编好评。这一格留给真实说过这些话的人。</p></div>';
  }

  /* ============ 面板：隐藏彩蛋 ============ */
  function easterHTML() {
    var e = D.easter;
    return '<div class="lp"><div class="lp__h"><h3>' + esc(e.title) + '</h3><span>HIDDEN FILE</span></div>' +
      e.body.map(function (b) { return '<div class="th"><p>' + esc(b) + '</p></div>'; }).join('') +
      '<div class="m__ps" style="margin-top:14px">' + esc(e.ps) + '</div></div>' +
      contactHTML();
  }

  /* ============ 速览 ============ */
  function tldr() {
    modal('<p class="m__k">30 秒速览 · 给时间紧的面试官</p><h3 class="m__t" id="modalT">刘佳琪 / AI 产品运营（内容与用户增长）</h3>' +
      '<ul class="m__list">' + D.tldr.map(function (t) { return '<li><b>' + esc(t[0]) + '</b>' + esc(t[1]) + '</li>'; }).join('') + '</ul>' +
      '<div class="m__act"><button class="btn btn--pri" data-close type="button">知道了</button></div>');
  }
  function easter() {
    var e = D.easter;
    modal('<p class="m__k">HIDDEN FILE · 暗号 ' + esc(e.key) + ' / 连点头像 5 次</p><h3 class="m__t" id="modalT">' + esc(e.title) + '</h3>' +
      '<div class="m__b">' + e.body.map(function (b) { return '<p>' + esc(b) + '</p>'; }).join('') + '</div>' +
      '<div class="m__ps">' + esc(e.ps) + '</div>' +
      '<div class="m__act"><button class="btn btn--pri" data-close type="button">那就聊聊 →</button></div>');
    unlockBanner('⚿', 'HIDDEN FILE UNLOCKED', e.title);
  }

  /* ============ 面板注册表 ============ */
  var REG = {
    profile: { html: profileHTML, mount: profileMount },
    quests: { html: questsHTML, mount: questsMount },
    funnel: { html: funnelHTML, mount: funnelMount },
    gacha: { html: gachaHTML, mount: gachaMount },
    badges: { html: hallHTML, mount: hallMount },
    live: { html: liveHTML, mount: liveMount },
    works: { html: worksHTML, mount: worksMount },
    thoughts: { html: thoughtsHTML, mount: null },
    life: { html: lifeHTML, mount: null },
    easter: { html: easterHTML, mount: function (root) { mountContact(root); } }
  };

  function render(key, container) {
    var r = REG[key]; if (!r) { container.innerHTML = '<p>这一区还在建。</p>'; return; }
    container.innerHTML = r.html();
    if (r.mount) r.mount(container);
  }

  /* ---------- 文档版 ---------- */
  function renderDoc(container) {
    var order = ['quests', 'funnel', 'badges', 'live', 'works', 'thoughts', 'life', 'profile'];
    var titles = {
      quests: ['01', '主线任务：四段实习与一个起点', '最近两年我做的事，以及每段里我真正拿到了什么。'],
      funnel: ['02', '数据实验台：高消耗 ≠ 好效果', '逐层点开，看我在每一层会问什么、查什么。'],
      badges: ['03', '招标 · 商务 · 成就墙', '把主观题变成流程题的能力，和可以追问我的具体事。'],
      live: ['04', '直播运营', '国家级赛事直播 → 电商直播 → AI 产品直播商业化。'],
      works: ['05', '作品 · 工具 · 技能树', '我自己做出来的东西，和我每天真的在用的工具。'],
      thoughts: ['06', '我在想什么 · 还缺什么', '三个我坚信的判断，和三枚还没解锁的成就。'],
      life: ['07', '玩家之外', '工作不是我的全部维度；虚线格是我留给自己的空，不想编。'],
      profile: ['08', '角色卡与联系方式', '六维属性、岗位视角与联系方式。']
    };
    var nav = '<div class="docnav">' + order.map(function (k) {
        return '<a href="#doc-' + k + '">' + titles[k][0] + ' ' + esc(titles[k][1].split('：')[0]) + '</a>';
      }).join('') + '<span class="dnact"><button class="dnbtn dnbtn--ghost" id="btnBackIsland" type="button">← 回到小岛</button>' +
      '<button class="dnbtn" id="btnPrint" type="button">⎙ 打印 / 存 PDF</button></span></div>';
    container.innerHTML = nav + order.map(function (k) {
      var t = titles[k];
      return '<section class="area" id="doc-' + k + '"><div class="ahead"><p class="ahead__n">SECTION ' + t[0] + '</p>' +
        '<h2>' + esc(t[1]) + '</h2><p class="ahead__s">' + esc(t[2]) + '</p></div>' +
        '<div class="docbody" data-doc="' + k + '"></div></section>';
    }).join('') + '<footer class="foot"><p>刘佳琪 · 小岛 v3.0 文档版 · 纯静态站点，无第三方脚本与追踪 · <a href="v2/">v2.0 玩家档案</a> · <a href="v1/">v1.0 经典版</a></p>' +
      '<p class="foot__n">内容与数据均来自本人实习经历与可公开口径；涉及公司内部文档、代理商名称、报价与合同条款的内容一律不展示。</p></footer>';
    order.forEach(function (k) {
      var box = $('[data-doc="' + k + '"]', container);
      if (k === 'profile') {
        box.innerHTML = profileHTML();
        renderRadar(box); mountContact(box);
        $$('.lens__o', box).forEach(function (b) { b.addEventListener('click', function () { applyLens(b.dataset.lens); }); });
        $$('.lensHint', box).forEach(function (h) { h.textContent = LENS_HINT[lensNow]; });
      } else render(k, box);
      if (k === 'gacha') gachaMount(box);
    });
    // 文档版里所有任务默认展开
    $$('.q', container).forEach(function (c) { c.classList.add('open'); var b = $('.q__body', c); if (b) b.style.maxHeight = 'none'; var h = $('.q__head', c); if (h) h.setAttribute('aria-expanded', 'true'); });
  }

  /* ---------- 打印前的准备 ---------- */
  function preparePrint(root) {
    $$('.q', root || document).forEach(function (c) {
      c.classList.add('open');
      var b = $('.q__body', c); if (b) b.style.maxHeight = 'none';
      var h = $('.q__head', c); if (h) h.setAttribute('aria-expanded', 'true');
    });
    $$('.nd', root || document).forEach(function (nd) { nd.classList.add('lit', 'open'); });
    var tv = $('#telVal');
    if (tv && tv.dataset && tv.textContent.indexOf('点击') > -1) { tv.textContent = D.contact.tel; tv.classList.remove('cc__v--hide'); }
    /* 文档版没有抽卡舞台，把六个案例平铺出来，保证打印时案例不丢 */
    if (!root || !$('.st', root)) return;
  }

  /* ---------- 编辑器 ---------- */
  var EDITABLE = ['.pcard__name', '.pcard__cls', '.pcard__intro', '.pcard__intro2', '.ahead h2', '.ahead__s',
    '.q__t h3', '.bl li', '.q__reward', '.li__k', '.li__v', '.th h4', '.th p', '.bdg h4', '.art h3', '.art p',
    '.fp__i h5', '.fp__i p', '.qt p', '.qt span', '.cc__v', '.kpi__d', '.st__v', '.minihead h3'];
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
    load: function () { try { this.saved = JSON.parse(store('jq-edits-v3') || '{}'); } catch (e) { this.saved = {}; } },
    tag: function (root) {
      var self = this, n = 0;
      EDITABLE.forEach(function (sel) {
        $$(sel, root || document).forEach(function (el) {
          if (el.hasAttribute('data-edit')) return;
          var p = pathOf(el); el.setAttribute('data-edit', p);
          el.contentEditable = self.on ? 'true' : 'false';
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
          store('jq-edits-v3', JSON.stringify(self.saved));
        }, 420);
      });
    },
    toggle: function () {
      this.on = !this.on;
      document.body.classList.toggle('editing', this.on);
      $$('[data-edit]').forEach(function (el) { el.contentEditable = this.on ? 'true' : 'false'; }.bind(this));
      var b = $('#btnEdit'); if (b) { b.classList.toggle('on', this.on); b.textContent = this.on ? '✎ 编辑中（自动存本机）' : '✎ 改文字'; }
      toast(this.on ? '编辑模式开启：点任意文字直接改，自动存在这台电脑上' : '编辑模式关闭，改动已保存');
      Snd.click();
    },
    export: function () {
      var blob = new Blob([JSON.stringify(this.saved, null, 2)], { type: 'application/json' });
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob);
      a.download = 'liujiaqi-island-edits.json'; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 400);
      toast('已导出 ' + Object.keys(this.saved).length + ' 处修改（发我我可以直接写进代码）');
    },
    restore: function () {
      if (!Object.keys(this.saved).length) { toast('没有需要还原的修改'); return; }
      store('jq-edits-v3', '{}'); this.saved = {}; location.reload();
    }
  };

  /* ---------- 导出 ---------- */
  window.UI = {
    $: $, $$: $$, fmt: fmt, esc: esc, store: store, reduce: reduce,
    Snd: Snd, toast: toast, unlockBanner: unlockBanner, modal: modal, closeModal: closeModal,
    render: render, renderDoc: renderDoc, tldr: tldr, easter: easter, preparePrint: preparePrint,
    applyLens: applyLens, Editor: Editor, Gacha: Gacha, syncBody: syncBody, cardBlock: cardBlock,
    D: D
  };
})();
