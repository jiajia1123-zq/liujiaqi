/* ==========================================================
   刘佳琪 · 小岛地图配置 v3.0
   世界坐标 viewBox 0 0 1600 1000；岛屿中心 (800,520)，沙岸半径 (560,340)
   hw = 建筑视觉半宽（size=1 时），hh = 建筑视觉高度（size=1 时）
   坐标经过碰撞校验：任意两栋建筑的外框不重叠，且全部落在岛内
   ========================================================== */
window.ISLAND = {
  world: { w: 1600, h: 1000, cx: 800, cy: 520, rx: 620, ry: 375 },

  zones: [
    {
      id: 'dock', name: '登陆码头', en: 'DOCK', kind: 'dock', size: 1, hw: 92, hh: 100,
      x: 450, y: 760, start: true, panel: 'profile',
      sign: '我是谁', hint: '你刚上岸。这里有一张我的角色卡。',
      tab: '角色卡 · 六维属性 · 视角切换 · 联系方式'
    },
    {
      id: 'keep', name: '主堡 · 工作台', en: 'THE KEEP', kind: 'keep', size: 1.35, hw: 128, hh: 236,
      x: 780, y: 570, main: true, panel: 'quests', priority: 1, beacon: true,
      sign: '主线：4 段实习', hint: '岛的中心。我最近两年做的事都在这里。',
      tab: '关键数字 · 全部经历 · 可展开'
    },
    {
      id: 'lighthouse', name: '灯塔 · 数据瞭望', en: 'LIGHTHOUSE', kind: 'lighthouse', size: 1.25, hw: 62, hh: 250,
      x: 1350, y: 470, panel: 'funnel', priority: 2,
      sign: '看得远：投放漏斗', hint: '灯塔是用来望远的——这里放我拆数据的台子。',
      tab: '曝光 → 点击 → 激活 → 注册 → 首次付费'
    },
    {
      id: 'tavern', name: '故事酒馆', en: 'TAVERN', kind: 'tavern', size: 1.05, hw: 96, hh: 154,
      x: 390, y: 580, panel: 'gacha', priority: 3,
      sign: '抽一张案例卡', hint: '酒馆里听故事：六个 STAR 案例做成卡包。',
      tab: '案例抽卡 · STAR 结构'
    },
    {
      id: 'hall', name: '议事厅', en: 'GREAT HALL', kind: 'hall', size: 1.05, hw: 96, hh: 150,
      x: 930, y: 820, panel: 'badges', priority: 4,
      sign: '招标 · 商务 · 成就', hint: '招标会、评分表、合同交接都发生在这种地方。',
      tab: '招标与商务案例 · 成就墙 9/12'
    },
    {
      id: 'studio', name: '直播棚', en: 'LIVE STUDIO', kind: 'studio', size: 1.05, hw: 88, hh: 124,
      x: 470, y: 330, panel: 'live', priority: 5,
      sign: '直播运营', hint: '总台亚运会、作业帮直播间、抖音直播商业化筹备。',
      tab: '直播三段经历 · 商业化筹备'
    },
    {
      id: 'workshop', name: '工坊', en: 'WORKSHOP', kind: 'workshop', size: 1.05, hw: 96, hh: 110,
      x: 680, y: 800, panel: 'works', priority: 6,
      sign: '作品 · 工具 · 技能树', hint: '我自己做出来的东西和我干活的工具，都摆在工坊里。',
      tab: '神器（作品）· 装备栏 · 技能树'
    },
    {
      id: 'observatory', name: '观星台', en: 'OBSERVATORY', kind: 'observatory', size: 1, hw: 118, hh: 130,
      x: 1120, y: 300, panel: 'thoughts', priority: 7,
      sign: '我在想什么 · 还缺什么', hint: '三个我坚信的判断，和三枚还没解锁的成就。',
      tab: '观点 · 未解锁目标'
    },
    {
      id: 'camp', name: '营地', en: 'CAMP', kind: 'camp', size: 1, hw: 108, hh: 90,
      x: 1180, y: 700, panel: 'life', priority: 8,
      sign: '玩家之外', hint: '不上班的时候我在做什么。这一区有几格我故意留空没编。',
      tab: '使用说明书 · 离线状态 · 足迹 · 踩坑反思'
    }
  ],

  /* 隐藏点：走完九栋建筑才出现 */
  secret: {
    id: 'secret', name: '海边小屋', en: 'HIDDEN HUT', kind: 'hut', size: 1, hw: 56, hh: 100,
    x: 660, y: 195, panel: 'easter', hidden: true,
    sign: '？', hint: '你把整座岛走完了。这里有一句话想单独说给你听。',
    tab: '隐藏文件'
  },

  /* 路上的小惊喜（点击即可，不计入探索） */
  props: [
    { id: 'bottle', kind: 'bottle', x: 288, y: 742, label: '漂流瓶',
      lines: [
        '「高消耗不等于好效果。」——我在抖音 Top10 素材里学到的第一件事。',
        '「用户不是不想买，是卡在某一步没听懂。」——作业帮直播间教的。',
        '「先找不一致，再谈换素材。」——拆漏斗拆出来的习惯。',
        '「已完成的、我提的建议、没验证的思路，我会分开讲。」——这是我的说话方式。',
        '「兴趣对我不是消遣，是我会去做完的东西。」——所以我真的把命理网站做上线了。'
      ] },
    { id: 'signpost', kind: 'signpost', x: 566, y: 660, label: '路牌',
      lines: ['主堡（主线）在中心 · 灯塔（数据）在东岸 · 酒馆（案例）在西 · 工坊（作品）在西南 · 营地（生活）在东南'] },
    { id: 'gull', kind: 'gull', x: 1180, y: 108, label: '海鸥',
      lines: ['呱。（它看起来不太关心你的转化率。）'] }
  ],

  copy: {
    intro: [
      '这是一座小岛，不是一份简历。',
      '岛上有 9 栋建筑，每栋是一个维度的我。中心那座亮着光柱的是主堡——我的工作主线，也是您最该先看的地方。',
      '点建筑走过去，或用 WASD / 方向键自己漫游，走到门口按 E 进入。不想玩的话，右上角有「文档版」。'
    ],
    docBtn: '文档版',
    islandBtn: '回到小岛'
  }
};
