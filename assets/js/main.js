/* ==========================================================
   刘佳琪 · GROWTH DESK v1.0 — 无依赖原生 JS
   ========================================================== */
(function () {
  'use strict';

  /* ---------------- 数据 ---------------- */
  var LENS_HINT = {
    all: '当前：完整视角。选择方向后，最相关的经历与案例会被提到最前面并高亮。',
    content: '当前视角「内容 / 达人」→ 优先看选题判断、作品与达人策划；数据部分作为支撑证据。',
    growth: '当前视角「用户增长 / 投放」→ 优先看漏斗拆解、渠道协同与招标执行；内容与作品是落地手段。',
    exp: '当前视角「产品体验 / 用户运营」→ 优先看用户问题、直播异常处理与第一手产品体验。'
  };

  var EXP = [
    {
      logo: '3D', org: 'VAST（Tripo AI）', role: '运营实习生 · App 用户增长与直播筹备',
      when: '2026.11 — 至今', lens: ['growth', 'content'],
      tags: ['招标 Brief', '达人策划', '投放复盘', '7 渠道协同', '直播商业化'],
      items: [
        '<b>产品营销</b>：独立撰写 Tripo App 代理商招标 Brief 并制作 PPT，<em>用于正式招标会</em>。围绕「将照片做成 3D 打印摆件」「游戏角色」等场景，要求代理商明确目标人群、设计脚本并提交样片。',
        '<b>达人策划</b>：亲自体验从生成 3D 模型到打印实物的完整过程，提炼产品卖点；参与国内达人合作 Brief 的模型联动专题策划，评估达人选题与受众需求的匹配度，提出圣诞节主题视频建议。',
        '<b>招标执行</b>：联系候选代理商、介绍产品、了解合作政策并组织招标会；设计涵盖市场调研、投放方案、样片质量、AI 行业案例、商务政策 <em>5 个维度的评分表</em>，汇总评审反馈、参与筛选，并跟进入选代理商的合同交接与内部流程。',
        '<b>渠道协同</b>：对接抖音、小红书、百度、华为、OPPO、vivo、荣耀 <em>7 个投放渠道</em>，按广告位整理素材规格；借助知识库和 AI Agent 核对功能描述，跟进代理商改稿，按月核对广告消耗与结算账单。',
        '<b>投放分析</b>：复盘 2026.12.05–12.14 抖音广告消耗最高的 10 条素材（样本曝光近 203 万次），按曝光、点击、激活、注册、首次付费拆解转化漏斗，计算各环节转化率与单次激活成本。→ 见上方「漏斗」章节',
        '<b>商业化筹备</b>：梳理抖音直播 3 档会员、6 款订阅商品的权益、兑换与售后规则，协助编写主播讲义。'
      ]
    },
    {
      logo: '央', org: '中央广播电视总台', role: '直播运营实习生 · 亚运会项目',
      when: '2026.09 — 2026.11', lens: ['exp', 'content'],
      tags: ['直播监看', '跨团队协作', '赛事日报', '素材库'],
      items: [
        '<b>赛事直播</b>：实时监看直播流，跟随赛事进程更新专题页与资讯；涉及版面调整或播出异常时，对接导播、编辑与技术团队并跟进处理进度。',
        '<b>数据与素材</b>：每日汇总流量、收视与互动数据，制作赛事直播日报供团队复盘；分类归档赛事内容，建立便于编辑查找、调用的素材库。',
        '<b>这段经历给我的</b>：在国家级播出标准下，「信息核对 → 找对人 → 跟进到闭环」比单纯求快更重要。'
      ]
    },
    {
      logo: '帮', org: '作业帮', role: '直播运营',
      when: '2026.06 — 2026.09', lens: ['exp', 'growth'],
      tags: ['直播执行', '用户引导', '千川 / 百应', '场次复盘'],
      items: [
        '<b>直播执行</b>：负责每日开播准备，配合主播讲解下单步骤、引导观众互动，协助把控直播节奏。',
        '<b>数据跟踪</b>：通过巨量千川和百应跟踪直播间曝光、互动与转化数据，按日汇总并参与场次复盘。',
        '<b>这段经历给我的</b>：用户往往不是「不想买」，而是卡在某一步没听懂——后来做产品内容时，我习惯先找到那一步。'
      ]
    },
    {
      logo: 'PEAK', org: '匹克有限公司（市场部）', role: '新媒体与活动运营实习生',
      when: '2025.08 — 2025.09', lens: ['content'],
      tags: ['品牌内容', '短视频', '快闪活动', '50 万+ 曝光'],
      items: [
        '<b>品牌内容</b>：提炼产品卖点，制作社交媒体图文与短视频，配合线下快闪开展线上传播，<em>活动相关话题全网累计曝光超 50 万次</em>。',
        '<b>活动执行与复盘</b>：参与快闪活动策划与执行，协调现场人员分工、物料与流程；活动后汇总传播数据与用户反馈，撰写效果复盘报告并提出后续改进建议。'
      ]
    },
    {
      logo: '教', org: '教育与用户沟通实践', role: '懿数思维 小班教学 / 中小学兼职辅导',
      when: '2024.06 — 2024.08 · 2025.09 — 2026.06', lens: ['exp'],
      tags: ['需求诊断', '用户沟通', '学情可视化'],
      items: [
        '<b>懿数思维</b>：承担小班教学，诊断学生薄弱点并安排专项训练；协助制作课件、整理教学资料、编排课表并与家长沟通课程安排。',
        '<b>兼职辅导</b>：为 5 名中小学生制定个人学习计划并跟踪进度，用<em>可视化学情报告</em>向家长解释进展与后续安排，多名学生续课。',
        '<b>这段经历给我的</b>：这是我最早的用户运营练习——先诊断真实需求，再用对方看得懂的方式呈现进展。'
      ]
    },
    {
      logo: '北体', org: '北京体育大学', role: '新闻学 · 本科（2028 届）',
      when: '2024.08 — 2028.06', lens: ['content', 'growth'],
      tags: ['校园公众号', '外联部部长', '独立作品'],
      items: [
        '<b>校园公众号</b>：独立负责选题、撰稿、排版与发布，使用秀米和可画制作图文、统一版式。',
        '<b>校运会外联部部长</b>：独立对接赞助商，撰写合作方案、洽谈赞助权益并跟进落地。',
        '<b>个人作品</b>：独立制作贵州主题宣传片；独立搭建并公开上线一个命理主题网站（见「作品」章节，可直接点开体验）。'
      ]
    }
  ];

  var CASES = [
    {
      n: 'CASE 01', t: '没有现成模板，怎么把招标需求讲清楚？',
      lens: ['growth', 'content'], badges: [['已完成', 'done'], ['2026.11 至今', 'role'], ['VAST · Tripo', 'role']],
      steps: [
        ['情境', '带教老师让我自己写一份招标 Brief，<b>没有指定模板、参考资料或工具</b>。候选代理商的联系方式由老师提供，后续联络与招标会组织由我负责。'],
        ['找结构', '先查企业知识库弄清产品能做什么，再找来以往同类文档请 AI 拆解结构，把本次招标需求与写作要求交给 <b>Codex</b> 辅助整理——Brief 与演示文稿由我自己完成。'],
        ['定要求', '在 Brief 里列出打印摆件、游戏角色等场景，要求代理商<em>至少选择两项</em>，说明拍给谁看、脚本怎么写、打算怎么呈现，并提交样片。比如展示打印摆件时，可以从一张照片讲到最后的实物。'],
        ['组织评审', '逐一联系候选代理商、介绍产品、了解合作政策；从市场调研、投放方案、样片质量、AI 行业案例、商务政策五个维度设计评分表，组织招标会，汇总反馈并参与筛选。'],
        ['结果', '根据 Brief 制作的 PPT <b>用在了正式招标会上</b>；代理商选定后，我继续对接入选方，跟进合同交接与内部流程。'],
        ['可追问', '我可以具体讲一处 AI 给出的初稿、以及我为什么改掉它。（代理商名称、价格与合同条款不涉及。）']
      ]
    },
    {
      n: 'CASE 02', t: '高消耗是否代表好效果？',
      lens: ['growth'], badges: [['已完成', 'done'], ['数据口径已标注', 'role'], ['抖音样本 12.05–12.14', 'role']],
      steps: [
        ['情境', '复盘抖音 2026.12.05–12.14 <b>消耗最高的前 10 条素材</b>，判断哪条值得继续加量。'],
        ['样本', '合计 2,029,818 次曝光、23,423 次点击、4,872 次激活、3,223 次注册和 117 名首次付费用户。<em>这些数字描述分析样本，不代表个人新增用户。</em>'],
        ['判断', '整体点击率 1.15%，点击→激活 20.80%，激活→注册 66.15%，注册→首次付费 3.63%。要判断哪条值得再投，还要逐条比较相近条件下的激活成本与首次付费获客成本。'],
        ['举例', '这批素材每 1,000 次点击约对应 208 次激活、138 次注册和 5 名首次付费用户。如果一条视频吸引了大量点击但激活比例偏低，我会<b>先核对视频中的承诺与下载页展示的功能是否一致</b>，再排查渠道和人群差异。'],
        ['可追问', '上方「漏斗」章节可以逐层点开，看我在每一层会问什么、查什么。']
      ]
    },
    {
      n: 'CASE 03', t: '达人合作中，我具体做了什么？',
      lens: ['content'], badges: [['已完成', 'done'], ['建议与结果分开讲', 'idea'], ['VAST · Tripo', 'role']],
      steps: [
        ['团队方案', '我参与国内达人合作 Brief 中的<b>模型联动专题</b>。团队从两种角度构思内容：比较模型生成效果，或演示如何用大模型构思角色、再用 Tripo 制作 3D 模型。'],
        ['个人贡献', '自己研究产品卖点，评估达人选题是否贴近受众需求；最近提出<b>结合圣诞节策划视频</b>的建议。'],
        ['第一手体感', '我实际做过模型和实物打印，从第一次尝试到做出满意的东西仍有门槛——这是我判断内容该从哪一步讲起的依据。'],
        ['诚实边界', '圣诞选题是<em>我提出的建议</em>；是否被采纳、拍摄或发布，我会与实际结果分开说明。']
      ]
    },
    {
      n: 'CASE 04', t: '同一个功能，三类观众想看到什么？',
      lens: ['content', 'exp'], badges: [['备选思路 · 尚未验证', 'idea'], ['用户分层', 'role']],
      steps: [
        ['想送礼的人', '「能不能把朋友最喜欢的那张宠物照，做成圣诞礼物？」先让观众看到原图和成品，再呈现建模、必要的修改和打印。<b>观众想知道礼物像不像那只宠物。</b>'],
        ['有打印机的玩家', '「我想打印的造型，网上找不到现成模型怎么办？」展示如何从自己的参考图获得模型初稿，再说明打印前检查或修改了哪里。<b>观众关心自己能不能照着做。</b>'],
        ['画原创角色的人', '「我的角色转到背面会是什么样？」把原稿和旋转的模型并排展示，指出一个保留得好的特征和一处还要调整的细节，<b>让创作者判断这一步能否帮自己检查造型。</b>'],
        ['验证思路', '节日只提供时间点。可以先选一位受众明确的达人，比较「从功能开始讲」和「先看成品再讲做法」两版开头；若能拿到数据，再看点击之后是否有更多人激活。']
      ]
    },
    {
      n: 'CASE 05', t: '直播出了异常，我是怎么处理的？',
      lens: ['exp'], badges: [['已完成', 'done'], ['总台 · 亚运会', 'role'], ['跨团队协作', 'role']],
      steps: [
        ['情境', '亚运会赛事直播期间实时监看直播流，页面与播出状态需要跟随赛事进程变化。'],
        ['动作', '跟随进程更新赛事专题页与资讯；遇到版面调整或播出异常，<b>先确认信息、再对接导播、编辑与技术团队</b>，并跟进处理进度直到问题关闭。'],
        ['日常沉淀', '每日汇总流量、收视与互动数据制作赛事直播日报；分类归档直播素材建立素材库，让编辑能快速查找、调用。'],
        ['可追问', '我可以具体讲一次亲历的页面更新或异常处理：我先看到什么、如何确认信息、谁处理了哪一步、我怎么知道问题已经解决。']
      ]
    },
    {
      n: 'CASE 06', t: '怎么把复杂步骤讲给普通用户？',
      lens: ['exp', 'content'], badges: [['已完成', 'done'], ['作业帮 + 教育实践', 'role']],
      steps: [
        ['直播现场', '负责开播前准备与现场支持，配合主播演示下单步骤，根据讲解进度引导观众互动、协助把控直播节奏。'],
        ['数据侧', '从巨量千川和百应收集直播间曝光、互动与转化数据，跟踪开播期间各项指标变化，按日汇总后与团队复盘场次表现。'],
        ['更早的练习', '为 5 名中小学生制定个人学习计划，用<em>可视化学情报告</em>向家长解释进展与后续安排，多名学生续课——把复杂进展翻译成对方看得懂的语言，我一直在做。'],
        ['可追问', '观众最容易卡在哪个下单步骤？我可以回忆一次具体提问和我的解释方式。']
      ]
    }
  ];

  var FUNNEL = [
    { name: '曝光', key: 'IMPRESSIONS', val: 2029818, w: 100, rate: '样本口径', rateNote: 'Top10 高消耗素材',
      title: '第 1 层 · 曝光', sub: '2,029,818 次 · 2026.12.05–12.14 · 抖音',
      body: '样本按消耗选出前 10 条素材，合计 2,029,818 次曝光。<b>消耗高只说明系统给了量，不说明给对了人。</b>',
      ask: '这一层我先确认口径：时间窗、素材范围、渠道，避免把投放条件不同的数据混在一起比较。' },
    { name: '点击', key: 'CLICKS', val: 23423, w: 78, rate: 'CTR 1.15%', rateNote: '曝光 → 点击',
      title: '第 2 层 · 点击', sub: '23,423 次 · 整体点击率 1.15%',
      body: '点击率主要由前 3 秒的钩子和封面承诺决定。同一批素材里，点击率差异往往来自<b>开头结构</b>：先给成品，还是先讲功能。',
      ask: '如果某条点击率明显偏低，我会拿它与同人群下表现好的素材逐帧比对开头 3 秒，而不是直接判定「素材不行」。' },
    { name: '激活', key: 'ACTIVATIONS', val: 4872, w: 58, rate: '20.80%', rateNote: '点击 → 激活',
      title: '第 3 层 · 激活', sub: '4,872 次 · 掉量最明显的一层',
      body: '这一层损耗最大，常见原因有三类：<b>素材承诺与下载页/首次打开体验不一致</b>、包体或加载问题、渠道人群偏差。',
      ask: '我会先核对视频里承诺的功能与商店页、首屏展示是否一致，再排查渠道与人群差异——先找不一致，再谈换素材。' },
    { name: '注册', key: 'SIGNUPS', val: 3223, w: 46, rate: '66.15%', rateNote: '激活 → 注册',
      title: '第 4 层 · 注册', sub: '3,223 次 · 转化 66.15%，相对健康',
      body: '注册转化相对健康，说明用户第一次打开产品后<b>能感知到价值</b>，愿意留下身份。',
      ask: '接下来要看注册路径的步数与登录方式：多一步就多一种失败可能，也会拉低后续付费转化的分母质量。' },
    { name: '首次付费', key: 'FIRST PURCHASE', val: 117, w: 28, rate: '3.63%', rateNote: '注册 → 首付费',
      title: '第 5 层 · 首次付费', sub: '117 人 · 转化 3.63%',
      body: '这是最贵、也最能说明投放值不值的一层。按样本折算，<b>每 1,000 次点击约带来 5 名首次付费用户</b>。',
      ask: '我会比较首付费获客成本与单次激活成本：一条激活便宜的素材，如果付费转化差，加量只会放大浪费。' }
  ];

  var SKILLS = [
    { n: 'AI 工具应用', v: 90, d: 'Codex / Cursor / Claude / Kimi：把资料拆解、结构整理与数据核对交给 AI，判断和结论我自己出。' },
    { n: '内容与达人策划', v: 88, d: '招标 Brief、达人选题评估、脚本与卖点提炼；图文到短视频都自己写过、做过。' },
    { n: '直播运营与执行', v: 85, d: '总台赛事直播监看与异常协同、作业帮直播现场支持与节奏把控，熟悉开播前检查清单。' },
    { n: '投放数据与漏斗分析', v: 80, d: '曝光→点击→激活→注册→首付费全链路拆解，会算转化率与单次激活成本，也会主动标注口径。' },
    { n: '商务与流程协同', v: 78, d: '代理商联络、招标会组织、评分表设计、合同交接跟进；校运会外联谈判是最早的练习。' },
    { n: '表格与数据工具', v: 76, d: 'Excel 透视表 / VLOOKUP / 飞书表格，了解 SQL 基础查询逻辑，按月核对广告消耗与结算账单。' }
  ];

  var SECTIONS = [
    { id: 'hero', label: 'TOP' }, { id: 'numbers', label: '概览' }, { id: 'funnel', label: '漏斗' },
    { id: 'experience', label: '经历' }, { id: 'cases', label: '案例库' }, { id: 'works', label: '作品' },
    { id: 'skills', label: '能力' }, { id: 'contact', label: '联系' }
  ];

  /* ---------------- 工具 ---------------- */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function fmt(n) { return n.toLocaleString('en-US'); }
  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }

  function toast(msg) {
    var t = $('#toast'); if (!t) return;
    t.textContent = msg; t.classList.add('on');
    clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove('on'); }, 2000);
  }

  /* ---------------- 渲染：经历 ---------------- */
  function renderExp() {
    var box = $('#timeline'); if (!box) return;
    box.innerHTML = EXP.map(function (e, i) {
      return '<details class="exp reveal" data-lens="' + e.lens.join(' ') + '" style="--d:' + (i * 0.05) + 's">' +
        '<summary class="exp__head">' +
          '<span class="exp__logo">' + esc(e.logo) + '</span>' +
          '<span class="exp__t"><h3>' + esc(e.org) + ' <span>' + esc(e.role) + '</span></h3>' +
          '<p class="exp__meta">' + esc(e.when) + '</p>' +
          '<span class="exp__tags">' + e.tags.map(function (t) { return '<i class="tag tag--role">' + esc(t) + '</i>'; }).join('') +
          '<i class="tag tag--lens lens-badge" hidden>岗位相关</i></span></span>' +
          '<span class="exp__tog">+</span>' +
        '</summary>' +
        '<div class="exp__body"><div class="exp__bodyin"><ul class="bl">' +
          e.items.map(function (it) { return '<li>' + it + '</li>'; }).join('') +
        '</ul></div></div></details>';
    }).join('');

    $$('.exp', box).forEach(function (d) {
      var sum = $('summary', d);
      d.addEventListener('toggle', function () { d.classList.toggle('open', d.open); syncBody(d, d.open); });
      sum.addEventListener('click', function (ev) {
        if (d.open) {
          // 收起：先播动画，再真正关闭 details
          ev.preventDefault();
          d.classList.remove('open');
          syncBody(d, false);
          setTimeout(function () { d.open = false; }, reduce ? 0 : 320);
        } else {
          d.classList.add('open');
          setTimeout(function () { syncBody(d, true); }, 0);
        }
      });
    });
    // 默认展开第一段
    var first = $('.exp', box);
    if (first) { first.open = true; first.classList.add('open'); syncBody(first, true); }
  }

  function isOpen(card) { return card.classList.contains('open') || card.open === true; }

  function syncBody(card, open) {
    var body = $('.exp__body', card) || $('.case__body', card);
    if (!body) return;
    var inner = body.firstElementChild;
    var h = (inner ? inner.scrollHeight : 0) + 40;
    clearTimeout(body._t);
    if (open) {
      body.style.maxHeight = h + 'px';
      // 动画结束后放开高度限制，内容重排也不会被裁切
      body._t = setTimeout(function () { if (isOpen(card)) body.style.maxHeight = 'none'; }, reduce ? 0 : 560);
    } else {
      body.style.maxHeight = h + 'px';
      void body.offsetHeight; // 强制回流，让过渡生效
      body.style.maxHeight = '0px';
    }
  }

  /* ---------------- 渲染：案例 ---------------- */
  function renderCases() {
    var box = $('#cases-list'); if (!box) return;
    box.innerHTML = CASES.map(function (c, i) {
      return '<article class="case reveal" data-lens="' + c.lens.join(' ') + '" style="--d:' + (i * 0.05) + 's">' +
        '<div class="case__head" role="button" tabindex="0" aria-expanded="false">' +
          '<span class="case__n">' + esc(c.n) + '</span>' +
          '<span class="case__t"><h3>' + esc(c.t) + '</h3>' +
            '<span class="case__badges">' + c.badges.map(function (b) { return '<i class="tag tag--' + b[1] + '">' + esc(b[0]) + '</i>'; }).join('') +
            '<i class="tag tag--lens lens-badge" hidden>岗位相关</i></span></span>' +
          '<span class="case__plus">+</span>' +
        '</div>' +
        '<div class="case__body"><div class="case__bodyin">' +
          c.steps.map(function (s) { return '<div class="step"><p class="step__k">' + esc(s[0]) + '</p><p class="step__v">' + s[1] + '</p></div>'; }).join('') +
        '</div></div></article>';
    }).join('');

    $$('.case', box).forEach(function (c, idx) {
      var head = $('.case__head', c);
      function toggle() {
        var open = !c.classList.contains('open');
        c.classList.toggle('open', open);
        head.setAttribute('aria-expanded', open ? 'true' : 'false');
        syncBody(c, open);
      }
      head.addEventListener('click', toggle);
      head.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); toggle(); }
      });
      if (idx < 2) { c.classList.add('open'); head.setAttribute('aria-expanded', 'true'); syncBody(c, true); }
      // 排版/字号加载完成后补算一次高度
      setTimeout(function () { if (isOpen(c)) syncBody(c, true); }, 700);
    });
  }

  /* ---------------- 渲染：漏斗 ---------------- */
  function renderFunnel() {
    var chart = $('#funnelChart'), panel = $('#funnelPanel');
    if (!chart || !panel) return;
    chart.innerHTML = FUNNEL.map(function (f, i) {
      var prev = i > 0 ? FUNNEL[i - 1] : null;
      var drop = prev ? '↓ 由 ' + prev.name + ' ' + fmt(prev.val) + ' 转化而来' : '样本起点 · 按消耗选出 Top10 素材';
      return '<button class="fstage reveal" type="button" role="tab" data-i="' + i + '" aria-selected="' + (i === 0) + '" style="--d:' + (i * 0.06) + 's">' +
        '<span class="fstage__bar" data-w="' + f.w + '"></span>' +
        '<span class="fstage__in">' +
          '<span class="fstage__name">' + esc(f.name) + '</span>' +
          '<span class="fstage__val">' + fmt(f.val) + '</span>' +
          '<span class="fstage__rate">' + esc(f.rate) + '</span>' +
        '</span>' +
        '<span class="fstage__drop">' + esc(drop) + '</span>' +
      '</button>';
    }).join('');

    function show(i) {
      var f = FUNNEL[i];
      $$('.fstage', chart).forEach(function (el, k) { el.classList.toggle('on', k === i); el.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
      panel.innerHTML = '<p class="k">' + esc(f.key) + '</p><h4>' + esc(f.title) + '</h4>' +
        '<p style="color:var(--txt-3);font-family:var(--mono);font-size:11.5px;letter-spacing:.04em">' + esc(f.sub) + '</p>' +
        '<p>' + f.body + '</p>' +
        '<p class="ask"><b>我会怎么查：</b>' + f.ask + '</p>' +
        (i === FUNNEL.length - 1 ? '<p class="note">条形宽度为对数示意，非等比例；数据为汇总口径的面试演练样本。</p>' : '');
    }
    $$('.fstage', chart).forEach(function (el) {
      el.addEventListener('click', function () { show(+el.dataset.i); });
    });
    show(0);
    chart._show = show;
  }

  /* ---------------- 渲染：能力 ---------------- */
  function renderSkills() {
    var box = $('#skills-list'); if (!box) return;
    box.innerHTML = SKILLS.map(function (s, i) {
      return '<div class="skill reveal" style="--d:' + (i * 0.05) + 's">' +
        '<div class="skill__t"><h4>' + esc(s.n) + '</h4><span>' + s.v + ' / 100</span></div>' +
        '<div class="skill__bar"><i data-v="' + s.v + '"></i></div>' +
        '<p>' + esc(s.d) + '</p></div>';
    }).join('');
  }

  /* ---------------- 渲染：minimap ---------------- */
  function renderMinimap() {
    var m = $('#minimap'); if (!m) return;
    m.innerHTML = SECTIONS.map(function (s) {
      return '<a href="#' + s.id + '" data-id="' + s.id + '"><span>' + esc(s.label) + '</span><i></i></a>';
    }).join('');
  }

  /* ---------------- 视角切换 ---------------- */
  function applyLens(lens) {
    var groups = [$('#timeline'), $('#cases-list'), $('.works')];
    groups.forEach(function (g) {
      if (!g) return;
      var kids = $$('[data-lens]', g);
      kids.forEach(function (el) {
        var ls = (el.dataset.lens || '').split(' ');
        var match = lens === 'all' || ls.indexOf(lens) > -1;
        el.classList.toggle('is-match', lens !== 'all' && match);
        el.classList.toggle('is-dim', lens !== 'all' && !match);
        el.style.order = (lens !== 'all' && match) ? 0 : 1;
        var badge = $('.lens-badge', el);
        if (badge) badge.hidden = !(lens !== 'all' && match);
      });
    });
    var hint = $('#lensHint'); if (hint) hint.textContent = LENS_HINT[lens] || LENS_HINT.all;
    $$('.lens__opt').forEach(function (b) { b.setAttribute('aria-selected', b.dataset.lens === lens ? 'true' : 'false'); });
    try { localStorage.setItem('jq-lens', lens); } catch (e) {}
    // 重新计算已展开卡片高度（排序变化后）
    setTimeout(function () {
      $$('.exp.open, .case.open').forEach(function (c) { syncBody(c, true); });
    }, 60);
  }

  /* ---------------- 数字滚动 ---------------- */
  function countUp(el) {
    var target = parseFloat(el.dataset.count), suffix = el.dataset.suffix || '';
    if (reduce) { el.textContent = target + suffix; return; }
    var t0 = null, dur = 1300;
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * e) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---------------- 标题解码动画 ---------------- */
  function scramble(el, finalText, dur) {
    if (reduce) { el.textContent = finalText; return; }
    var pool = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&/<>[]';
    var frame = 0, total = dur || 26;
    var id = setInterval(function () {
      frame++;
      var out = '';
      for (var i = 0; i < finalText.length; i++) {
        var ch = finalText[i];
        if (ch === ' ' || ch === '\u00a0') { out += ch; continue; }
        if (frame > total * (i / finalText.length) + 4) out += ch;
        else out += pool[Math.floor(Math.random() * pool.length)];
      }
      el.textContent = out;
      if (frame > total + 4) { clearInterval(id); el.textContent = finalText; }
    }, 34);
  }

  /* ---------------- 初始化 ---------------- */
  document.addEventListener('DOMContentLoaded', function () {
    renderExp(); renderCases(); renderFunnel(); renderSkills(); renderMinimap();

    var en = $('#enName');
    if (en) setTimeout(function () { scramble(en, 'LIU\u00a0JIAQI', 24); }, 260);
    $$('.brand__mark').forEach(function (b) {
      b.addEventListener('mouseenter', function () { scramble(b, 'JQ', 12); });
    });

    /* reveal + 数字 + 条形 */
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en2) {
        if (!en2.isIntersecting) return;
        var el = en2.target;
        el.classList.add('in');
        $$('[data-count]', el).forEach(function (c) { if (!c._done) { c._done = 1; countUp(c); } });
        if (el.matches && el.matches('[data-count]') && !el._done) { el._done = 1; countUp(el); }
        $$('.skill__bar i', el).forEach(function (b) { b.style.width = b.dataset.v + '%'; });
        $$('.fstage__bar', el).forEach(function (b) { b.style.width = b.dataset.w + '%'; });
        io.unobserve(el);
      });
    }, { threshold: 0.16, rootMargin: '0px 0px -8% 0px' });
    $$('.reveal, .stat, .fstage, .skill, .work, .exp, .case, .contact__card, .toolbox').forEach(function (el) {
      el.classList.add('reveal'); io.observe(el);
    });

    /* 当前章节高亮 */
    var nav = $$('.nav a'), mini = $$('.minimap a');
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var id = e.target.id;
        nav.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + id); });
        mini.forEach(function (a) { a.classList.toggle('on', a.dataset.id === id); });
      });
    }, { threshold: 0.01, rootMargin: '-45% 0px -50% 0px' });
    SECTIONS.forEach(function (s) { var el = document.getElementById(s.id); if (el) spy.observe(el); });

    /* 滚动进度 */
    var bar = $('#scrollbar i');
    function onScroll() {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      var p = h > 0 ? (window.scrollY / h) * 100 : 0;
      if (bar) bar.style.width = p + '%';
    }
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

    /* 视角 */
    var saved = 'all';
    try { saved = localStorage.getItem('jq-lens') || 'all'; } catch (e) {}
    $$('.lens__opt').forEach(function (b) {
      b.addEventListener('click', function () { applyLens(b.dataset.lens); });
    });
    applyLens(saved);

    /* 鼠标光斑 */
    var sp = $('#spotlight');
    if (sp && window.matchMedia('(pointer:fine)').matches) {
      window.addEventListener('mousemove', function (e) {
        document.body.classList.add('has-mouse');
        sp.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)';
      }, { passive: true });
    }

    /* 弹窗 */
    var modal = $('#modal');
    function openModal() { if (modal) { modal.classList.add('on'); modal.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden'; } }
    function closeModal() { if (modal) { modal.classList.remove('on'); modal.setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; } }
    var bt = $('#btnTldr'); if (bt) bt.addEventListener('click', openModal);
    var mx = $('#modalX'); if (mx) mx.addEventListener('click', closeModal);
    if (modal) modal.addEventListener('click', function (e) { if (e.target === modal || e.target.hasAttribute('data-close')) closeModal(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeModal();
      if (e.key === 't' || e.key === 'T') { if (!modal.classList.contains('on') && document.activeElement === document.body) openModal(); }
    });

    /* 打印一页纸 */
    var bp = $('#btnPrint');
    if (bp) bp.addEventListener('click', function () {
      $$('.exp, .case').forEach(function (c) { if (!c.classList.contains('open')) { c.classList.add('open'); if (c.tagName === 'DETAILS') c.open = true; syncBody(c, true); } });
      var tel = $('#telVal'); if (tel && tel.dataset.tel) { tel.textContent = tel.dataset.tel; tel.classList.remove('contact__v--hidden'); }
      toast('已展开全部内容，正在生成打印视图…');
      setTimeout(function () { window.print(); }, 420);
    });

    /* 邮箱复制 */
    var bc = $('#btnCopyMail');
    if (bc) bc.addEventListener('click', function () {
      var mail = ($('#mailVal') || {}).textContent || '';
      function fallback() {
        var ta = document.createElement('textarea'); ta.value = mail; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); toast('邮箱已复制：' + mail); } catch (e) { toast('复制失败，请手动选取邮箱'); }
        document.body.removeChild(ta);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(mail).then(function () { toast('邮箱已复制：' + mail); }, fallback);
      } else fallback();
    });

    /* 手机号显示 */
    var telBtn = $('#btnTel'), telVal = $('#telVal');
    var TEL = '18166921228';
    if (telBtn && telVal) {
      telVal.dataset.tel = TEL;
      telBtn.addEventListener('click', function () {
        telVal.textContent = TEL; telVal.classList.remove('contact__v--hidden');
        telBtn.textContent = '复制手机号';
        telBtn.onclick = function () {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(TEL).then(function () { toast('手机号已复制'); }, function () { toast(TEL); });
          } else toast(TEL);
        };
        toast('已显示 · 欢迎随时联系');
      });
    }

    /* 窗口尺寸变化时重算展开高度 */
    var rt; window.addEventListener('resize', function () {
      clearTimeout(rt); rt = setTimeout(function () {
        $$('.exp.open, .case.open').forEach(function (c) { syncBody(c, true); });
      }, 160);
    });

    /* 锚点平滑滚动补偿（sticky 顶栏） */
    $$('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href'); if (!id || id === '#') return;
        var t = document.querySelector(id); if (!t) return;
        e.preventDefault();
        var y = t.getBoundingClientRect().top + window.scrollY - 62;
        window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
        history.replaceState(null, '', id);
      });
    });
  });
})();
