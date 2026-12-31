(async function () {
  'use strict';

  var SAVE_KEY = 'gzk.wuhanrich.v1';
  var LOCAL_BAK_KEY = 'gzk.wuhanrich.v1.bak';
  var BOARD_ID = 'gzk-wuhan-rich-v1';

  var TIERS = {
    easy: {
      id: 'easy',
      name: '简单 · 汉口入门圈',
      shortName: '简单',
      gridN: 5,
      sideMax: '580px',
      jamId: 4,
      startCash: 6500,
      passBonus: 1200,
      bailCost: 400,
      fastRounds: 12,
      stdRounds: 20,
      maxLv: 3,
      diceCount: 1,
      weatherEnabled: false,
      cityEventEvery: 0,
      aiGreedyDelta: -0.16,
      cardPool: ['remote', 'free_toll', 'double_rent'],
      hint: '简单阶（16格 · 10处地标）：规则轻松、单骰慢节奏；单人模式夺冠 1 次即可解锁「中等」！'
    },
    medium: {
      id: 'medium',
      name: '中等 · 三镇风华局',
      shortName: '中等',
      gridN: 7,
      sideMax: '660px',
      jamId: 6,
      startCash: 8000,
      passBonus: 1500,
      bailCost: 500,
      fastRounds: 15,
      stdRounds: 25,
      maxLv: 3,
      diceCount: 1,
      weatherEnabled: true,
      cityEventEvery: 4,
      aiGreedyDelta: 0,
      cardPool: ['remote', 'free_toll', 'double_rent', 'metro2', 'discount_buy'],
      unlockReq: 'easy',
      unlockText: '需先在「简单」单人模式夺冠 1 次即可解锁！',
      hint: '中等阶（24格 · 15处地标）：开启江城气象、5种策略卡与全城随机头条；单人夺冠 1 次解锁「复杂」！'
    },
    hard: {
      id: 'hard',
      name: '复杂 · 大武汉全图',
      shortName: '复杂',
      gridN: 11,
      sideMax: '780px',
      jamId: 10,
      startCash: 10000,
      passBonus: 1800,
      bailCost: 600,
      fastRounds: 18,
      stdRounds: 30,
      maxLv: 4,
      diceCount: 2,
      weatherEnabled: true,
      cityEventEvery: 3,
      aiGreedyDelta: 0.12,
      cardPool: ['remote', 'free_toll', 'double_rent', 'metro2', 'discount_buy', 'jam_hex'],
      unlockReq: 'medium',
      unlockText: '需先在「中等」单人模式夺冠 1 次即可解锁！',
      hint: '复杂阶（40格 · 28处地标）：双骰急行(豹子红利)、集齐片区升Lv4封面、6种手牌、全城头条事件与高智商AI！'
    }
  };

  var TIER_BOARDS = {
    easy: {
      groups: {
        hanyang:  { name: '汉阳古韵', color: '#c97b4b', ids: [1, 3] },
        hankou:   { name: '汉口烟火', color: '#e26d88', ids: [5, 7] },
        wuchang:  { name: '武昌名胜', color: '#5c7bd9', ids: [10, 11] },
        eastlake: { name: '东湖光谷', color: '#47a46b', ids: [14, 15] },
        transit:  { name: '江城交通', color: '#4b89c8', ids: [6, 13] }
      },
      tiles: [
        { id: 0,  r: 4, c: 4, type: 'start',     name: '汉口站',   sub: '起点+1200', flavor: '九省通衢大门户！路过领 ¥1,200 过早补贴，刚好停下再加 ¥500。' },
        { id: 1,  r: 4, c: 3, type: 'prop',      name: '晴川阁',   group: 'hanyang', price: 900,  rents: [150, 350, 760, 1380], flavor: '楚天第一名楼，与黄鹤楼隔江相望，入门高性价比地标。' },
        { id: 2,  r: 4, c: 2, type: 'breakfast', name: '过早摊',   sub: '吃热干面', flavor: '花 ¥120 吃碗热干面配蛋酒，领饱腹护盾或随机策略卡！' },
        { id: 3,  r: 4, c: 1, type: 'prop',      name: '归元寺',   group: 'hanyang', price: 1100, rents: [180, 420, 900, 1620], flavor: '数罗汉祈福的好去处，凑齐汉阳两块地过路费立刻×1.6。' },
        { id: 4,  r: 4, c: 0, type: 'jam',       name: '光谷转盘', sub: '堵车休息', flavor: '大转盘路口！路过无事；被晚高峰送到这里需歇 1 回合或坐地铁脱困。' },

        { id: 5,  r: 3, c: 0, type: 'prop',      name: '吉庆街',   group: 'hankou', price: 1300, rents: [220, 500, 1050, 1900], flavor: '夜宵江湖天花板！越夜越热闹。' },
        { id: 6,  r: 2, c: 0, type: 'transit',   name: '长江大桥', group: 'transit', price: 1400, flavor: '万里长江第一桥！拥有两座交通枢纽时过路费翻倍起飞。' },
        { id: 7,  r: 1, c: 0, type: 'prop',      name: '江汉路',   group: 'hankou', price: 1600, rents: [280, 640, 1320, 2380], flavor: '百年商业老街，烟火与霓虹并存。' },
        { id: 8,  r: 0, c: 0, type: 'park',      name: '东湖樱园', sub: '赏樱红利', flavor: '停下赏樱花即可领 ¥400 春日红利，还有机会抽策略卡！' },

        { id: 9,  r: 0, c: 1, type: 'chance',    name: '社区热帖', sub: '江城奇遇', flavor: '翻翻社区热榜，看看武汉街头今天发生了什么好玩的事！' },
        { id: 10, r: 0, c: 2, type: 'prop',      name: '昙华林',   group: 'wuchang', price: 1800, rents: [330, 750, 1520, 2720], flavor: '百年老巷里藏着文艺慢时光。' },
        { id: 11, r: 0, c: 3, type: 'prop',      name: '黄鹤楼',   group: 'wuchang', price: 2100, rents: [400, 900, 1820, 3250], flavor: '天下江山第一楼，稳居武昌高收益名胜。' },
        { id: 12, r: 0, c: 4, type: 'gotojam',   name: '晚高峰',   sub: '绕行转盘', flavor: '晚高峰堵车！立刻移步「光谷转盘」歇 1 回合。' },

        { id: 13, r: 1, c: 4, type: 'transit',   name: '光谷空轨', group: 'transit', price: 1600, flavor: '空中倒挂光子号列车，串起光谷生态大走廊。' },
        { id: 14, r: 2, c: 4, type: 'prop',      name: '东湖绿道', group: 'eastlake', price: 2300, rents: [460, 1040, 2100, 3750], flavor: '百公里湖山绿道，逛完湖风数钱更惬意。' },
        { id: 15, r: 3, c: 4, type: 'prop',      name: '万象天地', fullName: '光谷万象天地', group: 'eastlake', price: 2600, rents: [540, 1220, 2450, 4350], flavor: '金融港新晋潮玩高街地标！集齐东湖光谷两盘租金直接起飞。' }
      ]
    },

    medium: {
      groups: {
        hanyang:  { name: '汉阳古韵', color: '#c97b4b', ids: [1, 3] },
        hankou:   { name: '汉口烟火', color: '#e26d88', ids: [7, 8, 10] },
        wuchang:  { name: '武昌名胜', color: '#5c7bd9', ids: [13, 14, 16] },
        eastlake: { name: '东湖光谷', color: '#47a46b', ids: [19, 20] },
        gold:     { name: '黄金商圈', color: '#d99a26', ids: [22, 23] },
        transit:  { name: '江城交通', color: '#4b89c8', ids: [4, 9, 17] }
      },
      tiles: [
        { id: 0,  r: 6, c: 6, type: 'start',     name: '汉口站',   sub: '起点+1500', flavor: '九省通衢大门户！每次路过领 ¥1500 过早补贴，刚好停下再加 ¥500。' },
        { id: 1,  r: 6, c: 5, type: 'prop',      name: '晴川阁',   group: 'hanyang', price: 1000, rents: [160, 380, 820, 1500], flavor: '楚天第一名楼，与黄鹤楼隔江相望，晴川历历汉阳树。' },
        { id: 2,  r: 6, c: 4, type: 'breakfast', name: '过早摊',   sub: '吃热干面', flavor: '热干面配蛋酒糊汤粉！花 ¥120 吃顿过早，可获饱腹护盾或随机策略卡。' },
        { id: 3,  r: 6, c: 3, type: 'prop',      name: '归元寺',   group: 'hanyang', price: 1200, rents: [200, 460, 960, 1750], flavor: '数罗汉祈福的好去处，香火缭绕，求个顺风顺水。' },
        { id: 4,  r: 6, c: 2, type: 'transit',   name: '长江大桥', group: 'transit', price: 1600, flavor: '万里长江第一桥，一桥飞架南北，天堑变通途！交通站越多车费越翻倍。' },
        { id: 5,  r: 6, c: 1, type: 'chance',    name: '社区热帖', sub: '江城奇遇', flavor: '翻翻本地热帖，看看武汉街头今天又发生了什么新鲜事。' },
        { id: 6,  r: 6, c: 0, type: 'jam',       name: '光谷转盘', sub: '堵车休息', flavor: '世界级大转盘！路过没事；若被堵在这里需停 1 回合，也可花 ¥500 坐地铁脱困。' },

        { id: 7,  r: 5, c: 0, type: 'prop',      name: '吉庆街',   group: 'hankou', price: 1400, rents: [240, 540, 1100, 2000], flavor: '夜宵江湖天花板！鸭脖小龙虾配汉剧大鼓书，越夜越热闹。' },
        { id: 8,  r: 4, c: 0, type: 'prop',      name: '黎黄陂路', group: 'hankou', price: 1600, rents: [280, 620, 1280, 2300], flavor: '老汉口街头博物馆，梧桐影下喝杯咖啡慢悠悠。' },
        { id: 9,  r: 3, c: 0, type: 'transit',   name: '轮渡码头', group: 'transit', price: 1600, flavor: '一块五的江风浪漫，看长江橘子海日落的绝佳机位。' },
        { id: 10, r: 2, c: 0, type: 'prop',      name: '江汉路',   group: 'hankou', price: 1800, rents: [320, 720, 1480, 2650], flavor: '百年商业老街，从江汉关钟声走到烟火霓虹。' },
        { id: 11, r: 1, c: 0, type: 'weather',   name: '江城气象', sub: '变换天气', flavor: '武汉天气说变就变！切换全城微气候，影响租金与过路补贴。' },

        { id: 12, r: 0, c: 0, type: 'park',      name: '东湖樱园', sub: '赏樱红利', flavor: '磨山脚下樱花如雪，停下歇口气还能领一份春日赏花补贴！' },
        { id: 13, r: 0, c: 1, type: 'prop',      name: '昙华林',   group: 'wuchang', price: 2000, rents: [360, 800, 1650, 2950], flavor: '文青最爱的百年老巷，石板路与老砖墙里藏着慢时光。' },
        { id: 14, r: 0, c: 2, type: 'prop',      name: '户部巷',   group: 'wuchang', price: 2200, rents: [400, 900, 1820, 3250], flavor: '汉味小吃第一巷，从清晨豆皮吃到入夜糊米酒。' },
        { id: 15, r: 0, c: 3, type: 'chance',    name: '社区热帖', sub: '江城奇遇', flavor: '打开社区热榜，抽一张随机惊喜或街坊考验！' },
        { id: 16, r: 0, c: 4, type: 'prop',      name: '黄鹤楼',   group: 'wuchang', price: 2400, rents: [450, 1020, 2050, 3650], flavor: '天下江山第一楼，登楼远眺三镇风光，租金也相当硬气。' },
        { id: 17, r: 0, c: 5, type: 'transit',   name: '光谷空轨', group: 'transit', price: 1800, flavor: '倒挂在空中的光子号列车，科幻感拉满穿梭光谷生态廊道。' },
        { id: 18, r: 0, c: 6, type: 'gotojam',   name: '晚高峰',   sub: '绕行转盘', flavor: '晚高峰车流暴涨！直接挪到「光谷转盘」停 1 回合。' },

        { id: 19, r: 1, c: 6, type: 'prop',      name: '东湖绿道', group: 'eastlake', price: 2600, rents: [500, 1150, 2300, 4100], flavor: '百公里湖山绿道骑行，吹着东湖风数钱真自在。' },
        { id: 20, r: 2, c: 6, type: 'prop',      name: '万象天地', fullName: '光谷万象天地', group: 'eastlake', price: 2800, rents: [560, 1280, 2550, 4500], flavor: '2026 年底光谷金融港新开业的开放式商业新地标！2 号线金融港北直达，MALL+高街+公园潮玩不断。' },
        { id: 21, r: 3, c: 6, type: 'tax',       name: '物业修缮', sub: '每产¥180', flavor: '城市维护人人有责：按名下每处地产缴 ¥180；零地产街坊可领 ¥300 补贴。' },
        { id: 22, r: 4, c: 6, type: 'prop',      name: '楚河汉街', group: 'gold', price: 3200, rents: [680, 1550, 3100, 5400], flavor: '现代版清明上河图，滨水商业长廊，客流源源不断。' },
        { id: 23, r: 5, c: 6, type: 'prop',      name: '武汉天地', group: 'gold', price: 3600, rents: [780, 1780, 3550, 6200], flavor: '汉口滨江顶级地标！一旦升到 3 级地标塔，过路费直接起飞。' }
      ]
    },

    hard: {
      groups: {
        hanyang:    { name: '汉阳古韵', color: '#c97b4b', ids: [1, 2, 4] },
        hankou_old: { name: '汉口老街', color: '#e26d88', ids: [6, 8, 9] },
        hankou_biz: { name: '汉口商埠', color: '#c84b7a', ids: [11, 12, 14] },
        wuchang:    { name: '武昌名胜', color: '#5c7bd9', ids: [16, 18, 19] },
        eastlake:   { name: '东湖人文', color: '#47a46b', ids: [21, 22, 24] },
        optics:     { name: '光谷科创', color: '#2b9987', ids: [26, 28, 29] },
        newcity:    { name: '三镇新城', color: '#7a68c9', ids: [31, 32, 34] },
        gold:       { name: '顶级商圈', color: '#d99a26', ids: [37, 38, 39] },
        transit:    { name: '四镇枢纽', color: '#4b89c8', ids: [5, 15, 25, 35] }
      },
      tiles: [
        { id: 0,  r: 10, c: 10, type: 'start',     name: '汉口站',   sub: '起点+1800', flavor: '九省通衢超级枢纽！双骰经过领 ¥1,800，正好停下加 ¥500。' },
        { id: 1,  r: 10, c: 9,  type: 'prop',      name: '晴川阁',   group: 'hanyang',    price: 1000, rents: [150, 360, 780, 1420, 2450], flavor: '楚天第一名楼，与黄鹤楼隔江守望。' },
        { id: 2,  r: 10, c: 8,  type: 'prop',      name: '古琴台',   group: 'hanyang',    price: 1100, rents: [170, 400, 860, 1560, 2680], flavor: '高山流水遇知音之地，月湖畔的雅致风景。' },
        { id: 3,  r: 10, c: 7,  type: 'breakfast', name: '过早摊',   sub: '吃热干面', flavor: '清晨一碗热干面加蛋酒！获饱腹护盾或策略手牌。' },
        { id: 4,  r: 10, c: 6,  type: 'prop',      name: '归元寺',   group: 'hanyang',    price: 1200, rents: [190, 440, 940, 1700, 2920], flavor: '数罗汉求顺风顺水，汉阳古韵核心地标。' },
        { id: 5,  r: 10, c: 5,  type: 'transit',   name: '长江大桥', group: 'transit',    price: 1600, flavor: '万里长江第一桥！四镇枢纽最多连集 4 座，过路费可达 ¥2,400！' },
        { id: 6,  r: 10, c: 4,  type: 'prop',      name: '吉庆街',   group: 'hankou_old', price: 1300, rents: [210, 490, 1020, 1850, 3150], flavor: '夜宵江湖天花板！大鼓书配卤味越夜越热闹。' },
        { id: 7,  r: 10, c: 3,  type: 'chance',    name: '社区热帖', sub: '江城奇遇', flavor: '翻开本地热榜，抽取街头随机奇遇或财税惊喜！' },
        { id: 8,  r: 10, c: 2,  type: 'prop',      name: '黎黄陂路', group: 'hankou_old', price: 1450, rents: [240, 550, 1140, 2060, 3480], flavor: '老汉口街头博物馆，红砖洋房与梧桐咖啡香。' },
        { id: 9,  r: 10, c: 1,  type: 'prop',      name: '咸安坊',   group: 'hankou_old', price: 1600, rents: [270, 620, 1280, 2300, 3850], flavor: '民国石库门里弄焕新归来，顶流网红打卡街区！' },
        { id: 10, r: 10, c: 0,  type: 'jam',       name: '光谷转盘', sub: '堵车休息', flavor: '超大环岛转盘！路过平安；被卡在这里需歇 1 回合或坐地铁脱困。' },

        { id: 11, r: 9,  c: 0,  type: 'prop',      name: '江汉路',   group: 'hankou_biz', price: 1750, rents: [300, 680, 1400, 2500, 4150], flavor: '天下第一步行街，商铺林立、日均客流如织。' },
        { id: 12, r: 8,  c: 0,  type: 'prop',      name: '汉正街',   group: 'hankou_biz', price: 1850, rents: [320, 730, 1500, 2680, 4450], flavor: '百年小商品批发重镇，货通天下日进斗金。' },
        { id: 13, r: 7,  c: 0,  type: 'weather',   name: '江城气象', sub: '变换天气', flavor: '江城四季瞬息万变！改变全城租金系数或过站补贴。' },
        { id: 14, r: 6,  c: 0,  type: 'prop',      name: '江汉关',   group: 'hankou_biz', price: 2000, rents: [350, 790, 1620, 2900, 4800], flavor: '沿江大道百年钟楼地标，跨越两个世纪的汉口印记。' },
        { id: 15, r: 5,  c: 0,  type: 'transit',   name: '轮渡码头', group: 'transit',    price: 1600, flavor: '一块五看橘子海晚霞，长江水路咽喉枢纽。' },
        { id: 16, r: 4,  c: 0,  type: 'prop',      name: '户部巷',   group: 'wuchang',    price: 2100, rents: [370, 840, 1720, 3080, 5100], flavor: '汉味早点美食天堂，天天排起长龙。' },
        { id: 17, r: 3,  c: 0,  type: 'chance',    name: '社区热帖', sub: '江城奇遇', flavor: '热心街坊发来一则大事件，是惊喜还是考验？' },
        { id: 18, r: 2,  c: 0,  type: 'prop',      name: '昙华林',   group: 'wuchang',    price: 2250, rents: [400, 910, 1860, 3320, 5480], flavor: '武昌古城墙根下的文艺小巷，集齐武昌区即触发×1.6。' },
        { id: 19, r: 1,  c: 0,  type: 'prop',      name: '黄鹤楼',   group: 'wuchang',    price: 2450, rents: [450, 1020, 2060, 3680, 6050], flavor: '天下江山第一楼！升到 Lv4 城市封面堪称印钞名胜。' },
        { id: 20, r: 0,  c: 0,  type: 'park',      name: '东湖樱园', sub: '赏樱红利', flavor: '停下来喝杯樱花拿铁领 ¥400 红利，并有更高概率摸手牌！' },

        { id: 21, r: 0,  c: 1,  type: 'prop',      name: '武大樱花', fullName: '武大樱花大道', group: 'eastlake', price: 2550, rents: [470, 1060, 2140, 3820, 6280], flavor: '老斋舍前樱雨纷飞，春日顶流人气校景！' },
        { id: 22, r: 0,  c: 2,  type: 'prop',      name: '湖北省博', fullName: '湖北省博物馆', group: 'eastlake', price: 2650, rents: [490, 1110, 2240, 4000, 6580], flavor: '越王勾践剑与曾侯乙编钟镇馆，文博游客络绎不绝。' },
        { id: 23, r: 0,  c: 3,  type: 'breakfast', name: '过早摊',   sub: '豆皮糊粉', flavor: '武昌街头三鲜豆皮配糊汤粉！领饱腹护盾或策略手牌。' },
        { id: 24, r: 0,  c: 4,  type: 'prop',      name: '东湖绿道', group: 'eastlake', price: 2800, rents: [530, 1200, 2400, 4280, 7020], flavor: '百公里湖光山色环线，骑行与慢生活代表。' },
        { id: 25, r: 0,  c: 5,  type: 'transit',   name: '光谷空轨', group: 'transit',    price: 1800, flavor: '全自动驾驶空轨列车，俯瞰光谷绿廊。' },
        { id: 26, r: 0,  c: 6,  type: 'prop',      name: '光谷广场', group: 'optics',     price: 2900, rents: [550, 1240, 2480, 4420, 7250], flavor: '星河雕塑闪耀光谷，年轻潮玩聚落核心。' },
        { id: 27, r: 0,  c: 7,  type: 'weather',   name: '江城气象', sub: '变换天气', flavor: '局部阵雨或火炉升温？全城租金随气象即时刷新！' },
        { id: 28, r: 0,  c: 8,  type: 'prop',      name: '万象天地', fullName: '光谷万象天地', group: 'optics',   price: 3100, rents: [600, 1360, 2720, 4820, 7900], flavor: '2026年底金融港新晋潮奢地标，开放式高街人气爆表！' },
        { id: 29, r: 0,  c: 9,  type: 'prop',      name: '未来科技', fullName: '光谷未来科技城', group: 'optics', price: 3250, rents: [630, 1430, 2860, 5080, 8300], flavor: '「马蹄莲」高新园区汇聚，算力与科研产业高地。' },
        { id: 30, r: 0,  c: 10, type: 'gotojam',   name: '晚高峰',   sub: '绕行转盘', flavor: '跨区晚高峰拥堵！直飞「光谷转盘」歇 1 回合。' },

        { id: 31, r: 1,  c: 10, type: 'prop',      name: '青山江滩', group: 'newcity',    price: 3350, rents: [660, 1500, 3000, 5300, 8650], flavor: '工业风变身生态花园江滩，看江景绝佳地。' },
        { id: 32, r: 2,  c: 10, type: 'prop',      name: '武汉经开', fullName: '经开中国车谷', group: 'newcity', price: 3450, rents: [690, 1560, 3120, 5520, 9000], flavor: '「中国车谷」汽车智造之都，大厂云集实力雄厚。' },
        { id: 33, r: 3,  c: 10, type: 'chance',    name: '社区热帖', sub: '江城奇遇', flavor: '翻看大武汉最新热搜，随机福利或挑战马上就到！' },
        { id: 34, r: 4,  c: 10, type: 'prop',      name: '楚河汉街', group: 'newcity',    price: 3600, rents: [730, 1650, 3300, 5850, 9550], flavor: '沙湖东湖连通水街，集齐三镇新城片区收益拉满。' },
        { id: 35, r: 5,  c: 10, type: 'transit',   name: '天河机场', fullName: '武汉天河国际机场', group: 'transit', price: 2000, flavor: '华中航空门户枢纽！若四座交通枢纽齐聚，单次过路费高达 ¥2,400！' },
        { id: 36, r: 6,  c: 10, type: 'tax',       name: '物业修缮', sub: '每产¥220', flavor: '大武汉城建维保：每处名下地产缴 ¥220；零地产可领 ¥350 创业补贴。' },
        { id: 37, r: 7,  c: 10, type: 'prop',      name: '武商梦时代', group: 'gold',      price: 3800, rents: [780, 1780, 3550, 6300, 10200], flavor: '全球巨型商业综合体，自带室内滑雪与乐园。' },
        { id: 38, r: 8,  c: 10, type: 'prop',      name: '武汉万象', fullName: '武汉万象城', group: 'gold', price: 4000, rents: [840, 1920, 3820, 6750, 10900], flavor: '建设大道顶奢商圈地标，高端旗舰店云集。' },
        { id: 39, r: 9,  c: 10, type: 'prop',      name: '武汉天地', group: 'gold',      price: 4300, rents: [920, 2100, 4180, 7400, 12000], flavor: '汉口滨江压轴顶配地标！一旦升到 Lv4 城市封面，踩中即暴击！' }
      ]
    }
  };

  var WEATHERS = {
    sunny:     { id: 'sunny',     name: '樱花晴', rentMult: 1.0,  transitMult: 1.0, startAdd: 0,   desc: '风和日丽 · 全城租金正常' },
    rain:      { id: 'rain',      name: '春雨',   rentMult: 0.9,  transitMult: 1.5, startAdd: 0,   desc: '烟雨蒙蒙 · 交通枢纽租金×1.5，街铺9折' },
    hot:       { id: 'hot',       name: '火炉天', rentMult: 1.25, transitMult: 1.1, startAdd: 0,   desc: '江城火炉 · 避暑消费旺，全城租金+25%' },
    osmanthus: { id: 'osmanthus', name: '桂花风', rentMult: 1.0,  transitMult: 1.0, startAdd: 400, desc: '满城桂香 · 过起点额外补贴 +¥400' }
  };
  var WEATHER_IDS = ['sunny', 'rain', 'hot', 'osmanthus'];

  var CARDS = {
    remote:       { id: 'remote',       name: '遥控骰子', desc: '自选本回合前进 1~6 步，精准踩点抢地或避坑。' },
    free_toll:    { id: 'free_toll',    name: '免单券',   desc: '踩到对手地盘时自动或选择免除一次过路费！' },
    double_rent:  { id: 'double_rent',  name: '樱花涨价', desc: '选一处自己的地产，接下来 3 轮租金翻倍（×2）！' },
    metro2:       { id: 'metro2',       name: '2号线直达', desc: '立刻乘地铁瞬移到下一座交通枢纽（跨起点照发补贴）。' },
    discount_buy: { id: 'discount_buy', name: '五折抢地契', desc: '本回合内首次买下无主地标立享 5 折优惠！' },
    jam_hex:      { id: 'jam_hex',      name: '早高峰甩锅', desc: '指定一位对手直接堵在「光谷转盘」，下回合歇业！' }
  };

  var CHANCE_EVENTS = [
    { title: '轮渡看橘子海晚霞', desc: '在江边摆拍收获大批点赞，接到本地探店邀约！', cash: 700 },
    { title: '吉庆街听大鼓书', desc: '气氛太热闹，顺手卖了波文创周边小赚一笔。', cash: 550 },
    { title: '东湖骑行遇妖风', desc: '吹飞了遮阳帽还修了个车链子，破费一点。', cash: -400 },
    { title: '帮街坊找回狸花猫', desc: '热心肠赢得街坊锦旗与谢礼，还抽中一张策略卡！', cash: 350, card: true },
    { title: '抢到热干面消费券', desc: '全城派发惠民券，获得一张策略手牌！', cash: 200, card: true },
    { title: '早高峰误闯解放大道', desc: '打表多绕了两圈，掏出一笔车费。', cash: -480 },
    { title: '打卡光谷万象天地', desc: '坐 2 号线去金融港万象天地逛高街、买手办，偶遇开业福利！', cash: 520, card: true },
    { title: '老房子加装电梯分红', desc: '按名下每处地产领取一笔社区改造奖金（每产 +¥220）！', perProp: 220 },
    { title: '直奔起点拿补贴', desc: '搭上城际列车顺风车，直达「汉口站」领过路补贴！', gotoStart: true },
    { title: '青山钢花夜市摆摊', desc: '烤串配冰绿豆汤卖爆了，净赚创业红包！', cash: 760 },
    { title: '武大樱花跟拍爆单', desc: '接了两场汉服约拍，心情大好还领到一张手牌！', cash: 800, card: true },
    { title: '过江隧道单双号限行', desc: '一脚油门绕行三环线，油费和隧道费有点心疼。', cash: -380 },
    { title: '省博抢到勾践剑盲盒', desc: '手气爆棚抽到隐藏款，朋友高价收走！', cash: 540 },
    { title: '获赠豪华过早礼盒', desc: '豆皮面窝糊汤粉管够，饱腹护盾直接 +1！', cash: 180, shield: 1 },
    { title: '无人机误入东湖花坛', desc: '赔付园林绿植修复费，还多耽误了半天。', cash: -450 },
    { title: '首富街坊发开工红包', desc: '本局现金最多的对手给你发来 ¥350 街头互助红包！', stealLeader: 350 },
    { title: '光谷广场地下迷路', desc: '在亚洲最大转盘底下找出口找了 20 分钟，打车费支出。', cash: -280 },
    { title: '全城物业迎检达标', desc: '名下每处商铺需缴 ¥120 清洁整理费（无地产者领 ¥250 鼓励奖）。', perProp: -120 }
  ];

  var CITY_EVENTS = [
    { id: 'voucher80',   name: '全民消费券 · 买地8折',     badge: '消费券 · 购地8折',       desc: '武汉派发全城文旅消费券！近 2 轮购买任意无主空地立享 8 折优惠！', turns: 2 },
    { id: 'ferry_free',  name: '长江惠民日 · 过站补贴+600', badge: '惠民日 · 汉口站+600',   desc: '长江沿线惠民补贴！近 2 轮经过或停在「汉口站」额外多领 ¥600！', turns: 2 },
    { id: 'optics_boom', name: '武昌光谷文旅热 · 租金+30%', badge: '文旅热 · 东湖光谷租+30%', desc: '樱花季与科创展叠加！近 2 轮武昌、东湖、光谷、新城与商圈租金 +30%！', turns: 2 },
    { id: 'rent_cap',    name: '街坊封顶保护 · 单次最高1200', badge: '惠民封顶 · 租金≤¥1200', desc: '全城推行温情租约！近 2 轮单次过路费封顶 ¥1,200，防止一夜破产！', turns: 2 },
    { id: 'metro_delay', name: '地铁调图 · 枢纽7折+全员摸牌', badge: '地铁调图 · 枢纽7折',     desc: '全城交通临时调图：近 2 轮交通枢纽过路费 7 折，所有在场玩家获赠 1 张手牌！', turns: 2, bonusCardAll: true },
    { id: 'city_tax',    name: '三镇管网迎检 · 富户维护费',   badge: '管网巡检 · 全城派奖',   desc: '全城设施巡检：拥有 Lv2+ 建筑的玩家每栋缴 ¥150；暂无 Lv2+ 者领 ¥250 街坊补助！', turns: 1, taxImmediate: true }
  ];

  var AI_PROFILES = [
    { name: '热干面侠', color: '#d95d4c', tag: '侠', greedy: 0.72 },
    { name: '樱花姑娘', color: '#4b89c8', tag: '樱', greedy: 0.58 },
    { name: '光谷码农', color: '#47a46b', tag: '码', greedy: 0.82 },
    { name: '轮渡船长', color: '#d99a26', tag: '船', greedy: 0.65 }
  ];

  var hasSdk = !!window.Yiqiwan;
  var sdk = hasSdk ? window.Yiqiwan : {
    ready: function () { return Promise.resolve({ theme: 'light' }); },
    on: function () {},
    storage: {
      get: function (k) {
        try { return Promise.resolve(JSON.parse(localStorage.getItem(k) || 'null')); }
        catch (_) { return Promise.resolve(null); }
      },
      set: function (k, v) {
        try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {}
        return Promise.resolve(true);
      }
    },
    scores: {
      me: function () { return Promise.resolve({ loggedIn: false }); },
      list: function () { return Promise.reject(new Error('offline')); },
      submit: function () { return Promise.reject(new Error('offline')); }
    },
    ui: {
      showTutorial: function () { return Promise.reject(new Error('offline')); },
      goHome: function () { return Promise.resolve(false); }
    },
    audio: { getPreference: function () { return Promise.resolve('enabled'); } }
  };

  var els = {
    roundInfo: document.getElementById('roundInfo'),
    playersBar: document.getElementById('playersBar'),
    board: document.getElementById('board'),
    sidePanel: document.getElementById('sidePanel'),
    arena: document.getElementById('arena'),
    weatherBadge: document.getElementById('weatherBadge'),
    turnBadge: document.getElementById('turnBadge'),
    cityEventBar: document.getElementById('cityEventBar'),
    diceZone: document.getElementById('diceZone'),
    btnDice: document.getElementById('btnDice'),
    dieFace: document.getElementById('dieFace'),
    dieFace2: document.getElementById('dieFace2'),
    btnRoll: document.getElementById('btnRoll'),
    btnBail: document.getElementById('btnBail'),
    decisionCard: document.getElementById('decisionCard'),
    decTag: document.getElementById('decTag'),
    decTitle: document.getElementById('decTitle'),
    decDesc: document.getElementById('decDesc'),
    decBtns: document.getElementById('decBtns'),
    gameOverZone: document.getElementById('gameOverZone'),
    goTitle: document.getElementById('goTitle'),
    goSub: document.getElementById('goSub'),
    btnPlayAgain: document.getElementById('btnPlayAgain'),
    btnShowResult: document.getElementById('btnShowResult'),
    cardsDock: document.getElementById('cardsDock'),
    ticker: document.getElementById('ticker'),
    districtGrid: document.getElementById('districtGrid'),
    myPropsList: document.getElementById('myPropsList'),
    btnManageProps: document.getElementById('btnManageProps'),
    logList: document.getElementById('logList'),
    tileModal: document.getElementById('tileModal'),
    tmGroup: document.getElementById('tmGroup'),
    tmHero: document.getElementById('tmHero'),
    tmTitle: document.getElementById('tmTitle'),
    tmFlavor: document.getElementById('tmFlavor'),
    tmStats: document.getElementById('tmStats'),
    tmActions: document.getElementById('tmActions'),
    btnTmClose: document.getElementById('btnTmClose'),
    setupModal: document.getElementById('setupModal'),
    unlockSummary: document.getElementById('unlockSummary'),
    tierHint: document.getElementById('tierHint'),
    btnStartMatch: document.getElementById('btnStartMatch'),
    btnResumeMatch: document.getElementById('btnResumeMatch'),
    btnCloseSetup: document.getElementById('btnCloseSetup'),
    infoModal: document.getElementById('infoModal'),
    imKicker: document.getElementById('imKicker'),
    imTitle: document.getElementById('imTitle'),
    imBody: document.getElementById('imBody'),
    btnImSubmit: document.getElementById('btnImSubmit'),
    btnImOk: document.getElementById('btnImOk'),
    btnHome: document.getElementById('btnHome'),
    btnNewGame: document.getElementById('btnNewGame'),
    btnBoardRank: document.getElementById('btnBoardRank'),
    btnSound: document.getElementById('btnSound'),
    btnHelp: document.getElementById('btnHelp')
  };

  var soundOn = true;
  var platformMuted = false;
  var audioCtx = null;
  var paused = false;
  var gameSeq = 0;
  var setupCfg = { tier: 'easy', mode: 'fast', roster: 'ai3' };
  var progress = { unlocked: { easy: true, medium: false, hard: false }, wins: { easy: 0, medium: 0, hard: 0 } };
  var state = null;
  var builtTier = '';
  var tileEls = [];
  var lastSubmittedScore = 0;

  function sleep(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
  }

  function ensureAudio() {
    if (!soundOn || platformMuted) return null;
    if (!audioCtx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(function () {});
    return audioCtx;
  }

  function tone(freq, dur, type, vol, delay) {
    var ac = ensureAudio();
    if (!ac) return;
    try {
      var t0 = ac.currentTime + (delay || 0);
      var o = ac.createOscillator();
      var g = ac.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(vol || 0.04, t0);
      g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
      o.connect(g); g.connect(ac.destination);
      o.start(t0); o.stop(t0 + dur);
    } catch (_) {}
  }

  function sfxStep() { tone(380, 0.045, 'triangle', 0.025); }
  function sfxDice() { tone(260, 0.05, 'square', 0.02, 0); tone(340, 0.05, 'square', 0.02, 0.06); }
  function sfxCoin() { tone(660, 0.07, 'sine', 0.04, 0); tone(920, 0.1, 'sine', 0.035, 0.06); }
  function sfxBad() { tone(190, 0.13, 'sawtooth', 0.03); }
  function sfxWin() {
    tone(523, 0.09, 'sine', 0.04, 0);
    tone(659, 0.09, 'sine', 0.04, 0.09);
    tone(784, 0.14, 'sine', 0.04, 0.18);
    tone(1046, 0.22, 'sine', 0.045, 0.28);
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (ch) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
    });
  }

  function fmtMoney(n) { return '¥' + Math.round(n).toLocaleString('zh-CN'); }

  function fmtCompactMoney(n, isRent) {
    var v = Math.round(n);
    var prefix = isRent ? '租' : '¥';
    if (v >= 1000 && builtTier === 'hard') {
      var k = (v / 1000);
      return (isRent ? '租' : '') + (k % 1 === 0 ? k.toFixed(0) : k.toFixed(1)) + 'k';
    }
    return prefix + v;
  }

  function getTierId() {
    var tid = (state && state.tier) || setupCfg.tier || 'medium';
    return TIERS[tid] ? tid : 'easy';
  }

  function getTierCfg(tid) {
    return TIERS[tid || getTierId()] || TIERS.easy;
  }

  function getBoard(tid) {
    return TIER_BOARDS[tid || getTierId()] || TIER_BOARDS.medium;
  }

  function getTiles(tid) { return getBoard(tid).tiles; }
  function getGroups(tid) { return getBoard(tid).groups; }
  function getTile(id, tid) { return getTiles(tid)[id]; }

  function getCityEventDef(id) {
    for (var i = 0; i < CITY_EVENTS.length; i++) {
      if (CITY_EVENTS[i].id === id) return CITY_EVENTS[i];
    }
    return null;
  }

  var LANDMARK_SVGS = {
    '汉口站':
      '<rect x="6" y="27" width="68" height="23" rx="2" fill="#e9dcc7" stroke="#5b4938" stroke-width="1.4"/>' +
      '<rect x="8" y="13" width="12" height="37" fill="#dfd0b8" stroke="#5b4938" stroke-width="1.3"/>' +
      '<rect x="60" y="13" width="12" height="37" fill="#dfd0b8" stroke="#5b4938" stroke-width="1.3"/>' +
      '<path d="M7 13c0-5 7-7 7-7s7 2 7 7zM59 13c0-5 7-7 7-7s7 2 7 7z" fill="#2d6e5a" stroke="#1f4c3e" stroke-width="1.3"/>' +
      '<path d="M24 27c3-11 29-11 32 0z" fill="#c75241" stroke="#5b4938" stroke-width="1.3"/>' +
      '<circle cx="40" cy="21" r="4" fill="#fffaf0" stroke="#5b4938" stroke-width="1.2"/>' +
      '<path d="M26 50V36a4 4 0 0 1 8 0v14M36 50V35a4 4 0 0 1 8 0v15M46 50V36a4 4 0 0 1 8 0v14" fill="#465869"/>',

    '晴川阁':
      '<path d="M10 49l5-10h50l5 10z" fill="#9ea8b2" stroke="#45505a" stroke-width="1.4"/>' +
      '<rect x="20" y="24" width="40" height="15" fill="#c44233" stroke="#5c211a" stroke-width="1.3"/>' +
      '<path d="M13 26q27-10 54 0l-5-6H18z" fill="#353f4a" stroke="#222a33" stroke-width="1.3"/>' +
      '<path d="M18 16q22-11 44 0l-5-7H23z" fill="#2d3640" stroke="#222a33" stroke-width="1.3"/>' +
      '<path d="M27 28h26M29 39v-11M40 39v-11M51 39v-11" stroke="#f6e6c8" stroke-width="1.6"/>' +
      '<path d="M6 52q11-3 22 0t22 0 24 0" fill="none" stroke="#4ea0d4" stroke-width="1.8" stroke-linecap="round"/>',

    '古琴台':
      '<path d="M14 43h52l-3 5H17z" fill="#f1f4f6" stroke="#60707b" stroke-width="1.3"/>' +
      '<rect x="24" y="25" width="32" height="18" fill="#efe9db" stroke="#535d66" stroke-width="1.3"/>' +
      '<path d="M16 26q24-15 48 0l-7-9H23z" fill="#3e5368" stroke="#263442" stroke-width="1.4"/>' +
      '<path d="M31 32h18M31 35h18M31 38h18" stroke="#8a6534" stroke-width="1.3" stroke-linecap="round"/>' +
      '<path d="M7 51q11-3 22 0t22 0 22 0" fill="none" stroke="#58addb" stroke-width="1.8" stroke-linecap="round"/>',

    '归元寺':
      '<rect x="10" y="34" width="60" height="16" fill="#c24635" stroke="#6b251c" stroke-width="1.3"/>' +
      '<rect x="22" y="21" width="36" height="14" fill="#d95944" stroke="#6b251c" stroke-width="1.2"/>' +
      '<path d="M14 23q26-10 52 0l-5-7H19z" fill="#df9e2e" stroke="#7d5312" stroke-width="1.3"/>' +
      '<path d="M20 13q20-9 40 0l-5-6H25z" fill="#eab342" stroke="#7d5312" stroke-width="1.3"/>' +
      '<path d="M34 50V39a6 6 0 0 1 12 0v11z" fill="#4f231d"/>' +
      '<circle cx="40" cy="4" r="2" fill="#e5a934"/>',

    '长江大桥':
      '<path d="M5 47q11-3 23 0t24 0 23 0" fill="none" stroke="#489fd6" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path d="M6 29h68v8H6z" fill="#526273" opacity="0.22"/>' +
      '<path d="M6 29h68M6 37h68M22 29l6 8 6-8 6 8 6-8 6 8 6-8" fill="none" stroke="#425263" stroke-width="1.8" stroke-linejoin="round"/>' +
      '<rect x="10" y="16" width="12" height="31" fill="#8b97a3" stroke="#47535e" stroke-width="1.3"/>' +
      '<rect x="58" y="16" width="12" height="31" fill="#8b97a3" stroke="#47535e" stroke-width="1.3"/>' +
      '<path d="M9 16h14l-3-5h-8zM57 16h14l-3-5h-8z" fill="#687684"/>' +
      '<circle cx="16" cy="8.5" r="2.8" fill="#d14234"/><circle cx="64" cy="8.5" r="2.8" fill="#d14234"/>',

    '轮渡码头':
      '<circle cx="58" cy="14" r="7" fill="#f5a542" opacity="0.75"/>' +
      '<path d="M12 37h54l-7 10H18z" fill="#2c6aa3" stroke="#1b4770" stroke-width="1.4"/>' +
      '<rect x="20" y="25" width="38" height="12" rx="2" fill="#ffffff" stroke="#2c6aa3" stroke-width="1.4"/>' +
      '<rect x="27" y="17" width="16" height="8" rx="1.5" fill="#e6f0f8" stroke="#2c6aa3" stroke-width="1.3"/>' +
      '<rect x="46" y="14" width="5" height="11" fill="#d95d4c"/>' +
      '<path d="M24 30h28" stroke="#489fd6" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M6 50q11-3 22 0t24 0 22 0" fill="none" stroke="#4ea0d4" stroke-width="2" stroke-linecap="round"/>',

    '光谷空轨':
      '<path d="M4 13h72" stroke="#475868" stroke-width="3.5" stroke-linecap="round"/>' +
      '<path d="M24 13v7M54 13v7M14 48h52" stroke="#7c8b99" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M14 21h48c5 0 9 5 9 10v3c0 3-2 5-6 5H17c-4 0-6-2-6-6v-3c0-5 1-9 3-9z" fill="#2486d9" stroke="#185c99" stroke-width="1.4"/>' +
      '<rect x="19" y="24" width="44" height="8" rx="3" fill="#b4ecff"/>' +
      '<path d="M16 35h48" stroke="#7ee0ff" stroke-width="1.6" stroke-linecap="round"/>',

    '天河机场':
      '<path d="M6 44q34-21 68 0l-6 4H12z" fill="#e5edf4" stroke="#4b647d" stroke-width="1.4"/>' +
      '<path d="M18 41q22-13 44 0" fill="none" stroke="#5da8d8" stroke-width="2"/>' +
      '<rect x="37" y="14" width="6" height="19" fill="#eef4f9" stroke="#4b647d" stroke-width="1.3"/>' +
      '<path d="M32 14h16l-2-5H34z" fill="#3a6b96"/>' +
      '<path d="M56 15l12-4-5 7-4-1-3 3z" fill="#d95d4c"/>',

    '吉庆街':
      '<rect x="12" y="23" width="56" height="26" fill="#f3e5d0" stroke="#6b3e2e" stroke-width="1.3"/>' +
      '<path d="M8 23l10-9h44l10 9z" fill="#463532" stroke="#2c211f" stroke-width="1.3"/>' +
      '<path d="M16 23v26M64 23v26M26 23v26M54 23v26" stroke="#874234" stroke-width="1.4"/>' +
      '<ellipse cx="26" cy="30" rx="4.5" ry="6" fill="#e24b3c"/><ellipse cx="40" cy="30" rx="4.5" ry="6" fill="#f0a830"/><ellipse cx="54" cy="30" rx="4.5" ry="6" fill="#e24b3c"/>' +
      '<rect x="34" y="39" width="12" height="10" fill="#6b3e2e"/>',

    '黎黄陂路':
      '<path d="M14 21l26-9 26 9v28H14z" fill="#be513f" stroke="#6c2a20" stroke-width="1.4"/>' +
      '<path d="M40 12v37" stroke="#8b3426" stroke-width="1.6"/>' +
      '<path d="M33 14q7-11 14 0z" fill="#397a63" stroke="#245242" stroke-width="1.3"/>' +
      '<path d="M40 3V7" stroke="#245242" stroke-width="1.6"/>' +
      '<path d="M20 49v-9a3 3 0 0 1 6 0v9M30 49v-9a3 3 0 0 1 6 0v9M44 49v-9a3 3 0 0 1 6 0v9M54 49v-9a3 3 0 0 1 6 0v9" fill="#efe2d0"/>' +
      '<rect x="20" y="26" width="5" height="7" fill="#efe2d0"/><rect x="30" y="25" width="5" height="7" fill="#efe2d0"/><rect x="45" y="25" width="5" height="7" fill="#efe2d0"/><rect x="55" y="26" width="5" height="7" fill="#efe2d0"/>',

    '咸安坊':
      '<rect x="10" y="18" width="60" height="31" fill="#c75c49" stroke="#6f2f24" stroke-width="1.4"/>' +
      '<path d="M8 18l8-8h48l8 8z" fill="#46515c"/>' +
      '<rect x="28" y="22" width="24" height="27" fill="#ded5c6" stroke="#5d574e" stroke-width="1.3"/>' +
      '<circle cx="40" cy="39" r="8.5" fill="#323d47"/>' +
      '<rect x="14" y="26" width="9" height="14" fill="#25303a" stroke="#fff" stroke-width="1"/>' +
      '<rect x="57" y="26" width="9" height="14" fill="#25303a" stroke="#fff" stroke-width="1"/>',

    '江汉路':
      '<rect x="12" y="14" width="56" height="35" fill="#e5d7c1" stroke="#5a4f43" stroke-width="1.4"/>' +
      '<path d="M28 14V7h24v7" fill="#d9cbb3" stroke="#5a4f43" stroke-width="1.3"/>' +
      '<circle cx="40" cy="11" r="3" fill="#fffaf0" stroke="#5a4f43" stroke-width="1.1"/>' +
      '<rect x="10" y="29" width="60" height="5" rx="1" fill="#d95d4c"/>' +
      '<rect x="18" y="18" width="8" height="8" fill="#5da6d4"/><rect x="31" y="18" width="18" height="8" fill="#5da6d4"/><rect x="54" y="18" width="8" height="8" fill="#5da6d4"/>' +
      '<rect x="20" y="37" width="12" height="12" fill="#f7c85c"/><rect x="48" y="37" width="12" height="12" fill="#f7c85c"/>',

    '汉正街':
      '<rect x="10" y="22" width="60" height="27" fill="#e2be96" stroke="#6f4e32" stroke-width="1.3"/>' +
      '<path d="M8 22l12-10h40l12 10z" fill="#4f5b66" stroke="#2c353d" stroke-width="1.3"/>' +
      '<path d="M8 27h64l-4 6H12z" fill="#d95d4c"/>' +
      '<path d="M18 27l4 6M30 27l2 6M40 27v6M50 27l-2 6M62 27l-4 6" stroke="#fff4e0" stroke-width="1.6"/>' +
      '<rect x="20" y="36" width="16" height="13" fill="#825332"/><rect x="44" y="36" width="16" height="13" fill="#825332"/>',

    '江汉关':
      '<rect x="10" y="28" width="60" height="21" fill="#d8cfc0" stroke="#595247" stroke-width="1.4"/>' +
      '<rect x="30" y="13" width="20" height="36" fill="#e3dacb" stroke="#595247" stroke-width="1.4"/>' +
      '<path d="M29 13l11-9 11 9z" fill="#465766" stroke="#2b3742" stroke-width="1.3"/>' +
      '<circle cx="40" cy="21" r="4.5" fill="#fffdf6" stroke="#595247" stroke-width="1.3"/>' +
      '<path d="M16 33v16M23 33v16M57 33v16M64 33v16" stroke="#8b8275" stroke-width="2.2"/>' +
      '<rect x="36" y="37" width="8" height="12" fill="#465766"/>',

    '户部巷':
      '<path d="M14 20v29M66 20v29M25 22v27M55 22v27" stroke="#9e2f24" stroke-width="3.2" stroke-linecap="round"/>' +
      '<path d="M8 18q32-9 64 0l-5-6H13z" fill="#323d47" stroke="#1f272e" stroke-width="1.3"/>' +
      '<rect x="26" y="20" width="28" height="8" rx="1" fill="#d99a26" stroke="#7c520d" stroke-width="1.2"/>' +
      '<ellipse cx="19" cy="30" rx="3" ry="4.5" fill="#e44b3c"/><ellipse cx="61" cy="30" rx="3" ry="4.5" fill="#e44b3c"/>',

    '昙华林':
      '<path d="M12 25l18-12 18 12v24H12z" fill="#c76850" stroke="#6f3628" stroke-width="1.4"/>' +
      '<path d="M10 25l20-13 20 13" fill="none" stroke="#3c4854" stroke-width="3" stroke-linecap="round"/>' +
      '<rect x="24" y="34" width="11" height="15" rx="5.5" fill="#f2e6d5" stroke="#6f3628" stroke-width="1.3"/>' +
      '<circle cx="58" cy="29" r="10" fill="#47a46b" stroke="#2c6e44" stroke-width="1.3"/>' +
      '<path d="M58 37v12" stroke="#6d4c37" stroke-width="2.6" stroke-linecap="round"/>',

    '黄鹤楼':
      '<path d="M14 49l6-8h40l6 8z" fill="#e5d7c3" stroke="#6b5c49" stroke-width="1.3"/>' +
      '<rect x="22" y="23" width="36" height="19" fill="#c83f31" stroke="#692119" stroke-width="1.2"/>' +
      '<path d="M13 38q27-7 54 0l-5-5H18zM16 30q24-7 48 0l-4-5H20zM20 22q20-6 40 0l-4-5H24zM24 15q16-6 32 0l-5-6H29z" fill="#ebae34" stroke="#8f5d10" stroke-width="1.2"/>' +
      '<path d="M32 9l8-6 8 6z" fill="#f3c14b" stroke="#8f5d10" stroke-width="1.2"/>' +
      '<path d="M40 1v3" stroke="#8f5d10" stroke-width="1.6"/>',

    '武大樱花':
      '<rect x="12" y="23" width="56" height="26" fill="#cbd3da" stroke="#53606c" stroke-width="1.3"/>' +
      '<path d="M10 23h60l-3-5H13zM28 16h24l-3-6H31z" fill="#2e8b5e" stroke="#1c593c" stroke-width="1.3"/>' +
      '<path d="M21 49V35a5 5 0 0 1 10 0v14M35 49V35a5 5 0 0 1 10 0v14M49 49V35a5 5 0 0 1 10 0v14" fill="#465564"/>' +
      '<circle cx="15" cy="13" r="4.5" fill="#f6a6c1"/><circle cx="64" cy="14" r="4.5" fill="#f6a6c1"/>',

    '湖北省博':
      '<path d="M10 49l5-8h50l5 8z" fill="#d9d1c2" stroke="#544d42" stroke-width="1.3"/>' +
      '<path d="M14 23h52l-7 18H21z" fill="#5e706d" stroke="#303c3a" stroke-width="1.4"/>' +
      '<path d="M10 14h60l-6 9H16z" fill="#3a4c4a" stroke="#222d2c" stroke-width="1.4"/>' +
      '<path d="M27 29h26" stroke="#e5b954" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M31 29v7M37 29v8M43 29v8M49 29v7" stroke="#e5b954" stroke-width="2.2" stroke-linecap="round"/>',

    '东湖绿道':
      '<path d="M5 47q18-6 35 0t35 0" fill="none" stroke="#48a2d4" stroke-width="2.5" stroke-linecap="round"/>' +
      '<path d="M12 42q28-23 56 0z" fill="#d8cdb8" stroke="#6e6352" stroke-width="1.4"/>' +
      '<path d="M27 42a13 11 0 0 1 26 0z" fill="#b7e2f5"/>' +
      '<circle cx="15" cy="21" r="7" fill="#47a46b"/><path d="M15 28v13" stroke="#6c4d36" stroke-width="2.2"/>',

    '光谷广场':
      '<ellipse cx="40" cy="45" rx="30" ry="6" fill="#d7e1e8" stroke="#5b6d7c" stroke-width="1.3"/>' +
      '<path d="M16 42c6-28 42-28 48 0" fill="none" stroke="#de4b3d" stroke-width="3.6" stroke-linecap="round"/>' +
      '<path d="M23 41c9-21 31-21 34 0" fill="none" stroke="#f0a838" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path d="M40 8v35" stroke="#5c7bd9" stroke-width="2.2" stroke-linecap="round"/>' +
      '<circle cx="40" cy="13" r="4" fill="#f4cb58"/>',

    '万象天地':
      '<rect x="10" y="25" width="22" height="24" rx="2" fill="#f4ebdc" stroke="#5c6975" stroke-width="1.3"/>' +
      '<rect x="44" y="12" width="24" height="37" rx="2" fill="#e6f2f9" stroke="#3f6e8f" stroke-width="1.4"/>' +
      '<rect x="26" y="19" width="24" height="9" rx="1.5" fill="#7fc3e8" stroke="#3f6e8f" stroke-width="1.3"/>' +
      '<path d="M48 20h16M48 27h16M48 34h16" stroke="#3f6e8f" stroke-width="1.5" stroke-linecap="round"/>' +
      '<circle cx="19" cy="18" r="6" fill="#47a46b"/><rect x="33" y="34" width="12" height="15" fill="#d99a26" opacity="0.85"/>',

    '未来科技':
      '<ellipse cx="22" cy="43" rx="12" ry="6" fill="#47a46b" opacity="0.85"/>' +
      '<ellipse cx="58" cy="43" rx="12" ry="6" fill="#47a46b" opacity="0.85"/>' +
      '<path d="M23 48c0-25 5-38 17-38s17 13 17 38z" fill="#e9f4fb" stroke="#2c7ab3" stroke-width="1.5"/>' +
      '<path d="M30 48c1-17 4-26 10-26s9 9 10 26z" fill="#8ad0f5" stroke="#2c7ab3" stroke-width="1.2"/>' +
      '<path d="M26 26h28M24 35h32" stroke="#2c7ab3" stroke-width="1.1" opacity="0.65"/>',

    '青山江滩':
      '<path d="M6 48q11-3 22 0t24 0 22 0" fill="none" stroke="#489fd6" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M10 42h60v4H10z" fill="#47a46b"/>' +
      '<path d="M16 42V14h18l14 14v14" fill="none" stroke="#c84839" stroke-width="2.8" stroke-linejoin="round"/>' +
      '<rect x="20" y="21" width="12" height="14" fill="#de7364" opacity="0.45"/>',

    '武汉经开':
      '<path d="M14 25q26-14 52 0v9H14z" fill="#d9e5f0" stroke="#4e6378" stroke-width="1.3"/>' +
      '<path d="M14 40l8-11h32l11 11z" fill="#2c7cc4" stroke="#1b4f80" stroke-width="1.4"/>' +
      '<path d="M24 31h24l4 5H21z" fill="#bde8ff"/>' +
      '<circle cx="24" cy="43" r="5" fill="#2f3a44" stroke="#fff" stroke-width="1.5"/>' +
      '<circle cx="55" cy="43" r="5" fill="#2f3a44" stroke="#fff" stroke-width="1.5"/>',

    '楚河汉街':
      '<rect x="10" y="22" width="24" height="22" fill="#bf5242" stroke="#662920" stroke-width="1.3"/>' +
      '<path d="M8 22l14-10 14 10z" fill="#46535f"/>' +
      '<rect x="40" y="18" width="28" height="26" fill="#d9ccb8" stroke="#46535f" stroke-width="1.3"/>' +
      '<path d="M38 18l16-10 16 10z" fill="#46535f"/>' +
      '<path d="M6 49q12-3 23 0t23 0 22 0" fill="none" stroke="#3aa8b8" stroke-width="2.2" stroke-linecap="round"/>',

    '武商梦时代':
      '<rect x="10" y="18" width="60" height="31" rx="2" fill="#dce5ee" stroke="#536475" stroke-width="1.4"/>' +
      '<path d="M18 14c0-6 18-6 22 0 4-6 22-6 22 0 0 6-18 6-22 0-4 6-22 6-22 0z" fill="none" stroke="#e5a934" stroke-width="3.2"/>' +
      '<rect x="28" y="24" width="24" height="25" fill="#77bde6" stroke="#3f6c8a" stroke-width="1.2"/>' +
      '<path d="M15 26h8M15 34h8M57 26h8M57 34h8" stroke="#536475" stroke-width="1.6"/>',

    '武汉万象':
      '<path d="M14 49V16l17-6v39z" fill="#e5c88c" stroke="#785e2a" stroke-width="1.3"/>' +
      '<path d="M37 49V8l24 5v36z" fill="#70b5de" stroke="#2c5d7d" stroke-width="1.4"/>' +
      '<path d="M43 16v28M50 18v26M56 19v25" stroke="#d4f0ff" stroke-width="1.4"/>',

    '武汉天地':
      '<rect x="10" y="29" width="24" height="20" fill="#be4e3d" stroke="#66271d" stroke-width="1.3"/>' +
      '<path d="M8 29l14-8 14 8z" fill="#b23d2d"/>' +
      '<rect x="38" y="10" width="16" height="39" rx="1" fill="#63abd6" stroke="#275675" stroke-width="1.4"/>' +
      '<rect x="56" y="16" width="14" height="33" rx="1" fill="#8bc7ea" stroke="#275675" stroke-width="1.3"/>',

    '过早摊':
      '<path d="M16 29h48a20 18 0 0 1-48 0z" fill="#f7fbff" stroke="#2d6cb5" stroke-width="1.8"/>' +
      '<path d="M22 36h36" stroke="#2d6cb5" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M22 28q8-8 18-3t18 3" fill="#cf8a3c" stroke="#8a5418" stroke-width="1.3"/>' +
      '<path d="M48 25l22-11M53 26l19-6" stroke="#9b3e2e" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path d="M28 11c0 4 4 4 4 8M40 9c0 4 4 4 4 8" fill="none" stroke="#b9c6d2" stroke-width="1.8" stroke-linecap="round"/>',

    '光谷转盘':
      '<circle cx="40" cy="28" r="18" fill="#5e6d7a" stroke="#37434d" stroke-width="1.5"/>' +
      '<circle cx="40" cy="28" r="8" fill="#47a46b" stroke="#fff" stroke-width="2"/>' +
      '<path d="M40 5v6M40 45v6M16 28h7M57 28h7" stroke="#5e6d7a" stroke-width="3" stroke-linecap="round"/>' +
      '<circle cx="40" cy="28" r="3" fill="#fff"/>',

    '晚高峰':
      '<path d="M40 9l18 39H22z" fill="#ec6839" stroke="#963918" stroke-width="1.5" stroke-linejoin="round"/>' +
      '<path d="M31 30h18l3 7H28z" fill="#fffaf0"/>' +
      '<rect x="14" y="47" width="52" height="4" rx="2" fill="#525f6b"/>',

    '东湖樱园':
      '<path d="M27 49V14h26v35z" fill="#f6efe2" stroke="#46525e" stroke-width="1.2"/>' +
      '<path d="M21 43h38l-3-4H24zM23 35h34l-3-4H26zM25 27h30l-3-4H28zM27 19h26l-3-4H30zM30 12h20l-10-7z" fill="#3a4754" stroke="#222a33" stroke-width="1.2"/>' +
      '<circle cx="16" cy="29" r="7.5" fill="#f7a8c4"/><circle cx="64" cy="31" r="7.5" fill="#f7a8c4"/>' +
      '<circle cx="19" cy="21" r="5" fill="#fbd0df"/><circle cx="61" cy="23" r="5" fill="#fbd0df"/>',

    '社区热帖':
      '<path d="M14 11h52a5 5 0 0 1 5 5v22a5 5 0 0 1-5 5H34l-11 8v-8H14a5 5 0 0 1-5-5V16a5 5 0 0 1 5-5z" fill="#ffe7d6" stroke="#d95d4c" stroke-width="1.8" stroke-linejoin="round"/>' +
      '<path d="M23 22h34M23 31h22" stroke="#d95d4c" stroke-width="2.4" stroke-linecap="round"/>' +
      '<circle cx="57" cy="31" r="4.5" fill="#f0b63e"/>',

    '江城气象':
      '<circle cx="30" cy="22" r="9.5" fill="#f3c146" stroke="#c88d1c" stroke-width="1.4"/>' +
      '<path d="M31 39h28a8 8 0 0 0 0-16 10 10 0 0 0-18-3 8 8 0 0 0-10 19z" fill="#d9eefc" stroke="#4892c8" stroke-width="1.6"/>' +
      '<path d="M32 43l-2 6M43 43l-2 6M54 43l-2 6" stroke="#4892c8" stroke-width="2" stroke-linecap="round"/>',

    '物业修缮':
      '<rect x="16" y="21" width="28" height="27" rx="2" fill="#dfe6ec" stroke="#536475" stroke-width="1.4"/>' +
      '<path d="M36 46l18-18a8 8 0 0 0 10-9l-5 5-4-4 5-5a8 8 0 0 0-9 10L33 43z" fill="#f0b648" stroke="#855a14" stroke-width="1.5" stroke-linejoin="round"/>'
  };

  function getTileArtSvg(tile) {
    var inner = LANDMARK_SVGS[tile.name] || LANDMARK_SVGS['社区热帖'];
    if (tile.type === 'prop' || tile.type === 'transit') {
      var park = tile.group === 'eastlake' || tile.group === 'hanyang';
      var sun = park ? '#fbb55e' : '#ffc667';
      var tree = park ? '#54aa7d' : '#6b98a1';
      var backdrop = '<circle cx="55" cy="20" r="15" fill="' + sun + '" opacity=".59"/>' +
        '<path d="M2 40L11 29l6 4l11-12l22 18l9-14l7 4l8-5l5 25H2Z" fill="#8cb5b4" opacity=".44"/>' +
        '<ellipse cx="40" cy="49" rx="37" ry="5" fill="#91b99e"/>' +
        '<g stroke="#725037" stroke-width="2"><path d="M6 37v12M74 34v13"/></g>' +
        '<g fill="' + tree + '"><ellipse cx="6" cy="35" rx="5" ry="9"/><ellipse cx="74" cy="31" rx="5" ry="11"/></g>';
      inner = backdrop + '<g transform="translate(5 5) scale(.88)">' + inner + '</g>';
    }
    return '<svg viewBox="0 0 80 56" shape-rendering="geometricPrecision" aria-hidden="true">' + inner + '</svg>';
  }

  function buildBoardDom(tid) {
    var tierKey = TIERS[tid] ? tid : getTierId();
    if (builtTier === tierKey && tileEls.length === getTiles(tierKey).length) return;
    builtTier = tierKey;
    var cfg = getTierCfg(tierKey);
    var tiles = getTiles(tierKey);
    var groups = getGroups(tierKey);

    els.board.classList.remove('tier-easy', 'tier-medium', 'tier-hard');
    els.board.classList.add('tier-' + tierKey);
    if (els.sidePanel) els.sidePanel.style.setProperty('--side-max', cfg.sideMax);
    els.arena.style.gridRow = '2 / ' + cfg.gridN;
    els.arena.style.gridColumn = '2 / ' + cfg.gridN;

    tileEls = [];
    Array.prototype.slice.call(els.board.children).forEach(function (ch) {
      if (ch.id !== 'arena') els.board.removeChild(ch);
    });
    var cornerStep = cfg.gridN - 1;
    tiles.forEach(function (t) {
      var el = document.createElement('div');
      el.className = 'tile' + ((t.id % cornerStep === 0) ? ' corner' : '');
      el.style.gridRow = String(t.r + 1);
      el.style.gridColumn = String(t.c + 1);
      var grpCol = t.group && groups[t.group] ? groups[t.group].color : 'rgba(120, 140, 150, 0.25)';
      el.style.setProperty('--grp', grpCol);
      var subText = t.price ? fmtCompactMoney(t.price, false) : (t.sub || '');
      if (t.name.length > 4) el.classList.add('long-name');
      el.innerHTML =
        '<div class="tile-bar"></div>' +
        '<div class="tile-name">' + t.name + '</div>' +
        '<div class="tile-art">' + getTileArtSvg(t) + '</div>' +
        '<div class="tile-foot">' +
          '<div class="tile-stars"></div>' +
          '<div class="tile-sub">' + subText + '</div>' +
        '</div>' +
        '<div class="pawns-box"></div>';
      el.tabIndex = 0;
      el.setAttribute('role', 'button');
      el.setAttribute('aria-label', t.name + ' · 查看地标');
      el.addEventListener('click', function () { openTileModal(t.id); });
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openTileModal(t.id); }
      });
      els.board.appendChild(el);
      tileEls[t.id] = el;
    });
  }

  function createMatch(cfg) {
    var tid = (cfg.tier && TIERS[cfg.tier]) ? cfg.tier : 'easy';
    var tcfg = getTierCfg(tid);
    var tiles = getTiles(tid);
    var players = [];
    if (cfg.roster === 'p2') {
      players.push({ id: 0, name: '玩家 1', tag: '一', color: '#d95d4c', ai: false, pos: 0, cash: tcfg.startCash, jam: 0, shield: 0, halfBuy: false, cards: ['remote'], bankrupt: false });
      players.push({ id: 1, name: '玩家 2', tag: '二', color: '#4b89c8', ai: false, pos: 0, cash: tcfg.startCash, jam: 0, shield: 0, halfBuy: false, cards: ['remote'], bankrupt: false });
    } else {
      var count = cfg.roster === 'ai2' ? 2 : (cfg.roster === 'ai4' ? 4 : 3);
      players.push({ id: 0, name: '你', tag: '你', color: '#d95d4c', ai: false, pos: 0, cash: tcfg.startCash, jam: 0, shield: 0, halfBuy: false, cards: ['remote'], bankrupt: false });
      for (var i = 1; i < count; i++) {
        var prof = AI_PROFILES[i];
        var g = Math.max(0.45, Math.min(0.95, prof.greedy + tcfg.aiGreedyDelta));
        players.push({ id: i, name: prof.name, tag: prof.tag, color: prof.color, ai: true, greedy: g, pos: 0, cash: tcfg.startCash, jam: 0, shield: 0, halfBuy: false, cards: [], bankrupt: false });
      }
    }
    var maxRounds = cfg.mode === 'fast' ? tcfg.fastRounds : (cfg.mode === 'std' ? tcfg.stdRounds : 0);
    var props = {};
    tiles.forEach(function (t) {
      if (t.type === 'prop' || t.type === 'transit') {
        props[t.id] = { owner: -1, lv: 0, boost: 0 };
      }
    });
    return {
      v: 2,
      tier: tid,
      mode: cfg.mode,
      roster: cfg.roster,
      maxRounds: maxRounds,
      round: 1,
      turn: 0,
      phase: 'WAIT_ROLL',
      weather: 'sunny',
      cityEvent: null,
      lastDie: 6,
      lastDie2: 6,
      players: players,
      props: props,
      logs: ['[' + tcfg.shortName + ' · ' + tiles.length + '格] 新局开启！每人领到 ' + fmtMoney(tcfg.startCash) + ' 与 1 张遥控骰子。'],
      ticker: '轮到「' + players[0].name + '」，点击「掷骰子」出发！',
      winnerId: -1
    };
  }

  function hasMonopoly(playerId, groupKey) {
    var grp = getGroups()[groupKey];
    if (!grp || groupKey === 'transit') return false;
    for (var i = 0; i < grp.ids.length; i++) {
      var st = state.props[grp.ids[i]];
      if (!st || st.owner !== playerId) return false;
    }
    return true;
  }

  function countTransitOwned(playerId) {
    var n = 0;
    var tr = getGroups().transit;
    if (!tr) return 0;
    tr.ids.forEach(function (id) {
      if (state.props[id] && state.props[id].owner === playerId) n += 1;
    });
    return n;
  }

  function upgradeCost(tile, targetLv) {
    if (targetLv >= 4) return Math.round(tile.price * 0.75);
    return Math.round(tile.price * 0.55);
  }

  function propInvestedValue(tileId) {
    var tile = getTile(tileId);
    var ps = state.props[tileId];
    if (!tile || !ps || ps.owner < 0) return 0;
    var extra = 0;
    for (var lv = 1; lv <= ps.lv; lv++) extra += upgradeCost(tile, lv);
    return tile.price + extra;
  }

  function sellRefund(tileId) {
    return Math.round(propInvestedValue(tileId) * 0.7);
  }

  // A player can back one pair of districts. Ownership is evaluated on demand so
  // selling or losing a deed changes both rent and the next purchase immediately.
  function routeFor(player) {
    var groups = getGroups();
    var eligible = Object.keys(groups).filter(function (key) { return key !== 'transit'; });
    if (!Array.isArray(player.route) || player.route.length !== 2 ||
        player.route[0] === player.route[1] || !player.route.every(function(k) { return eligible.includes(k); })) {
      player.route = eligible.slice(0, 2);
    }
    return player.route;
  }

  function ownsGroupTile(player, key) {
    return getGroups()[key].ids.some(function (id) { return state.props[id].owner === player.id; });
  }

  function connected(player) {
    return routeFor(player).every(function (key) { return ownsGroupTile(player, key); });
  }

  function changeLine(player, key) {
    if (state.phase !== 'WAIT_ROLL' || activePlayer() !== player || player.ai || key === 'transit') return;
    var route = routeFor(player);
    // A selected stop can be pinned by tapping it again. New stops replace the first one.
    player.route = route.includes(key) ? [route.find(function (k) { return k !== key; }), key] : [route[1], key];
    var groups = getGroups();
    addLog(player.name + ' 选择联营线路 ' + player.route.map(function (id) { return groups[id].name; }).join(' / '));
    sfxStep();
    saveState();
    renderAll();
  }

  function planAiLine(player) {
    var groups = getGroups();
    var tiles = getTiles();
    // Prefer occupied districts by rent potential, then those within the next roll.
    function potential(key) {
      return groups[key].ids.reduce(function (value, id) {
        var own = state.props[id];
        var distance = (id - player.pos + tiles.length) % tiles.length;
        if (own.owner === player.id) return value + 1000 + tiles[id].rents[own.lv];
        return value + (own.owner < 0 && distance > 0 && distance <= 6 ? 40 : 0);
      }, 0);
    }
    player.route = Object.keys(groups).filter(function (k) { return k !== 'transit'; })
      .sort(function (a,b) { return potential(b) - potential(a); }).slice(0, 2);
  }

  function showRoute(player, groups) {
    var line = routeFor(player);
    var stops = line.map(function (key) {
      return '<strong class="' + (ownsGroupTile(player, key) ? 'owned-stop' : '') +
        '"><i style="background:' + groups[key].color + '"></i>' + groups[key].name + '</strong>';
    });
    var active = connected(player);
    var lineStatus = document.getElementById('lineStatus');
    lineStatus.classList.toggle('connected', active);
    lineStatus.innerHTML = stops.join('<span class="connector"></span>') + '<b>' + (active ? '租 +25%' : '首购 −8%') + '</b>';
  }

  // On compact 40-tile boards every stop also has a full-size inspection target.
  var routeGuide = document.getElementById('routeGuide');
  var routePlaces = document.getElementById('routePlaces');
  function listRoutePlaces() {
    if (!routeGuide.open || !state) return;
    var tiles = getTiles();
    var player = activePlayer();
    var stops = [];
    for (var step = 1; step <= tiles.length; step++) {
      var t = tiles[(player.pos + step) % tiles.length];
      var deed = state.props[t.id];
      var quote = !deed ? t.sub : (deed.owner < 0 ? '购 ' + fmtMoney(effectiveBuyPrice(t, player)) : '租 ' + fmtMoney(computeRent(t.id)));
      stops.push('<button type="button" data-id="' + t.id + '"><span>+' + step + '</span><strong>' +
        escapeHtml(t.fullName || t.name) + '</strong><span>' + escapeHtml(quote || '') + '</span></button>');
    }
    routePlaces.innerHTML = stops.join('');
  }
  routeGuide.addEventListener('toggle', listRoutePlaces);
  routePlaces.addEventListener('click', function (e) {
    var btn = e.target.closest('button');
    if (btn) openTileModal(Number(btn.dataset.id));
  });

  function drawRiverfront() {
    var buildings = '', waves = '';
    for (var i = 0; i < 22; i++) {
      var x = i * 19 - 8, y = 175 + ((i * 17) % 34);
      buildings += '<rect x="' + x + '" y="' + y + '" width="17" height="73" fill="' + (i%2 ? '#416d78' : '#53848b') + '"/>';
      buildings += '<rect x="' + (x+2) + '" y="' + (y+4) + '" width="13" height="63" fill="url(#windows)" opacity=".6"/>';
    }
    for (var j=0; j<64; j++) {
      waves += '<path d="M' + (j*151%396) + ' ' + (255+j*7%132) + 'h' + (6+j%19) + '" stroke="#fff7cf" opacity=".38" stroke-width="1.5"/>';
    }
    document.getElementById('cityBlocks').innerHTML = buildings;
    document.getElementById('ripples').innerHTML = waves;
  }
  drawRiverfront();

  function effectiveBuyPrice(tile, player) {
    var mult = 1.0;
    if (player && routeFor(player).includes(tile.group) && !ownsGroupTile(player, tile.group)) mult = .92;
    if (state.cityEvent && state.cityEvent.id === 'voucher80') mult = 0.8;
    if (player && player.halfBuy) mult = Math.min(mult, 0.5);
    return Math.round(tile.price * mult);
  }

  function computeRent(tileId) {
    var tile = getTile(tileId);
    var ps = state.props[tileId];
    if (!tile || !ps || ps.owner < 0) return 0;
    var w = WEATHERS[state.weather] || WEATHERS.sunny;
    var boostMult = ps.boost > 0 ? 2 : 1;
    var ce = state.cityEvent ? state.cityEvent.id : '';
    if (tile.type === 'transit') {
      var cnt = countTransitOwned(ps.owner);
      var table = [0, 350, 800, 1450, 2400];
      var baseT = table[cnt] || 2400;
      var ceTransit = ce === 'metro_delay' ? 0.7 : 1;
      return Math.round(baseT * w.transitMult * boostMult * ceTransit);
    }
    var base = tile.rents[ps.lv] || tile.rents[tile.rents.length - 1];
    var mono = hasMonopoly(ps.owner, tile.group) ? 1.6 : 1;
    var ceRent = (ce === 'optics_boom' && (tile.group === 'wuchang' || tile.group === 'eastlake' || tile.group === 'optics' || tile.group === 'newcity' || tile.group === 'gold')) ? 1.3 : 1;
    var landlord = state.players[ps.owner];
    var bonus = routeFor(landlord).includes(tile.group) && connected(landlord) ? 1.25 : 1;
    var res = Math.round(base * mono * w.rentMult * boostMult * ceRent * bonus);
    if (ce === 'rent_cap') res = Math.min(1200, res);
    return res;
  }

  function netWorth(player) {
    var total = player.cash;
    Object.keys(state.props).forEach(function (k) {
      var id = Number(k);
      if (state.props[id].owner === player.id) total += propInvestedValue(id);
    });
    return total;
  }

  function activePlayer() {
    return state && state.players[state.turn];
  }

  function addLog(text) {
    if (!state) return;
    state.ticker = text;
    state.logs.unshift(text);
    if (state.logs.length > 28) state.logs.length = 28;
  }

  function giveCard(player, cardId) {
    if (!player || player.bankrupt) return false;
    var pool = getTierCfg().cardPool;
    var cid = cardId || pool[Math.floor(Math.random() * pool.length)];
    if (player.cards.length >= 3) return false;
    player.cards.push(cid);
    return cid;
  }

  function safeParseSaved(raw) {
    if (!raw) return null;
    if (typeof raw === 'string') {
      try { return JSON.parse(raw); } catch (_) { return null; }
    }
    return typeof raw === 'object' ? raw : null;
  }

  function mergeProgress(a, b) {
    var out = {
      unlocked: { easy: true, medium: false, hard: false },
      wins: { easy: 0, medium: 0, hard: 0 }
    };
    [a, b].forEach(function (src) {
      if (!src) return;
      if (src.unlocked) {
        out.unlocked.easy = true;
        if (src.unlocked.medium) out.unlocked.medium = true;
        if (src.unlocked.hard) out.unlocked.hard = true;
      }
      if (src.wins) {
        out.wins.easy = Math.max(out.wins.easy, Number(src.wins.easy) || 0);
        out.wins.medium = Math.max(out.wins.medium, Number(src.wins.medium) || 0);
        out.wins.hard = Math.max(out.wins.hard, Number(src.wins.hard) || 0);
      }
    });
    return out;
  }

  function hasActiveMatch(rec) {
    return !!(rec && rec.match && Array.isArray(rec.match.players) && rec.match.players.length >= 2 && rec.match.phase !== 'GAME_OVER');
  }

  function normalizeMatch(m) {
    if (!m) return null;
    if (!m.tier || !TIERS[m.tier]) {
      // Migrate v1.0.x 24-tile save seamlessly onto medium tier
      m.tier = 'medium';
    }
    (m.players || []).forEach(function (p) {
      if (typeof p.halfBuy !== 'boolean') p.halfBuy = false;
    });
    return m;
  }

  function pickLatestSaved(sdkSaved, bakSaved) {
    var a = safeParseSaved(sdkSaved);
    var b = safeParseSaved(bakSaved);
    if (!a && !b) return null;
    var mergedProg = mergeProgress(a && a.progress, b && b.progress);
    // If migrating from v1.0.x (had active match or saved setup without progress), keep medium unlocked
    if ((a && a.match && !a.match.tier) || (b && b.match && !b.match.tier)) {
      mergedProg.unlocked.medium = true;
    }
    if (!a) { b.progress = mergedProg; return b; }
    if (!b) { a.progress = mergedProg; return a; }
    var chosen;
    var aActive = hasActiveMatch(a);
    var bActive = hasActiveMatch(b);
    var aTs = Number(a.savedAt) || 0;
    var bTs = Number(b.savedAt) || 0;
    if (aActive && bActive) {
      chosen = aTs !== bTs ? (bTs > aTs ? b : a) : ((b.match.round || 0) > (a.match.round || 0) ? b : a);
    } else if (bTs > aTs) {
      chosen = b;
    } else if (aTs > bTs) {
      chosen = a;
    } else {
      chosen = bActive ? b : a;
    }
    chosen.progress = mergedProg;
    return chosen;
  }

  function saveState() {
    var payload = {
      match: (!state || state.phase === 'GAME_OVER') ? null : state,
      soundOn: soundOn,
      setupCfg: setupCfg,
      progress: progress,
      savedAt: Date.now()
    };
    try { localStorage.setItem(LOCAL_BAK_KEY, JSON.stringify(payload)); } catch (_) {}
    try {
      Promise.resolve(sdk.storage.set(SAVE_KEY, payload)).catch(function () {});
    } catch (_) {}
  }

  function refreshSetupUI() {
    var u = progress.unlocked;
    if (els.unlockSummary) {
      var cnt = (u.easy ? 1 : 0) + (u.medium ? 1 : 0) + (u.hard ? 1 : 0);
      els.unlockSummary.textContent = '已解锁 ' + cnt + '/3 阶';
    }
    var curT = TIERS[setupCfg.tier] || TIERS.easy;
    document.querySelectorAll('#tierSeg .seg').forEach(function (b) {
      var t = b.dataset.tier;
      var unlocked = !!u[t];
      var tcfg = TIERS[t];
      b.classList.toggle('active', t === setupCfg.tier);
      b.classList.toggle('locked', !unlocked);
      b.textContent = (unlocked ? '' : '🔒 ') + tcfg.shortName + ' · ' + getTiles(t).length + '格';
    });
    if (els.tierHint) els.tierHint.textContent = curT.hint;

    document.querySelectorAll('#modeSeg .seg').forEach(function (b) {
      var m = b.dataset.mode;
      b.classList.toggle('active', m === setupCfg.mode);
      if (m === 'fast') b.textContent = curT.fastRounds + '轮快局';
      else if (m === 'std') b.textContent = curT.stdRounds + '轮标准';
      else b.textContent = '破产决胜';
    });
    document.querySelectorAll('#rosterSeg .seg').forEach(function (b) {
      b.classList.toggle('active', b.dataset.roster === setupCfg.roster);
    });
  }

  function renderAll(movingPlayerId) {
    if (!state) return;
    ensureBoardSynced();
    var tcfg = getTierCfg();
    var tiles = getTiles();
    var groups = getGroups();
    var w = WEATHERS[state.weather] || WEATHERS.sunny;
    var roundTxt = state.maxRounds > 0 ? ('第 ' + state.round + '/' + state.maxRounds + ' 轮') : ('第 ' + state.round + ' 轮 · 无尽');
    els.roundInfo.textContent = tcfg.shortName + ' ' + roundTxt + (tcfg.weatherEnabled ? (' · ' + w.name) : '');
    els.weatherBadge.textContent = tcfg.weatherEnabled ? (w.name + ' · ' + w.desc.split('·')[1].trim()) : '汉口 · 晴';

    if (els.cityEventBar) {
      var ceDef = state.cityEvent ? getCityEventDef(state.cityEvent.id) : null;
      els.cityEventBar.classList.toggle('hidden', !ceDef);
      if (ceDef) {
        els.cityEventBar.textContent = '江城头条 · ' + ceDef.badge + '（余 ' + state.cityEvent.turnsLeft + ' 轮）';
      }
    }

    var cur = activePlayer();
    els.turnBadge.textContent = state.phase === 'GAME_OVER' ? '本局已结束' : ('轮到「' + cur.name + '」' + (cur.jam > 0 ? ' (堵车)' : ''));
    els.turnBadge.style.color = cur ? cur.color : '';

    var viewer = cur.ai ? state.players[0] : cur;
    var route = routeFor(viewer);
    showRoute(viewer, groups);
    if (state.phase !== 'MOVING') listRoutePlaces();
    // Players bar
    els.playersBar.innerHTML = '';
    state.players.forEach(function (p) {
      var card = document.createElement('div');
      card.className = 'p-card' + (p.id === state.turn && state.phase !== 'GAME_OVER' ? ' active' : '') + (p.bankrupt ? ' bankrupt' : '');
      card.style.setProperty('--pc', p.color);
      var badges = [];
      if (p.shield > 0) badges.push('饱腹×' + p.shield);
      if (p.halfBuy) badges.push('5折契');
      if (p.jam > 0) badges.push('堵车');
      if (p.cards.length) badges.push('卡' + p.cards.length);
      var worth = netWorth(p);
      card.innerHTML =
        '<div class="p-avatar">' + escapeHtml(p.tag) + '</div>' +
        '<div class="p-meta"><strong>' + escapeHtml(p.name) + '</strong><span>' + (p.bankrupt ? '已破产' : (badges.join(' · ') || '状态良好')) + '</span></div>' +
        '<div class="p-cash">' + fmtMoney(p.cash) + '<small>总 ' + fmtMoney(worth) + '</small></div>';
      els.playersBar.appendChild(card);
    });

    // Board tiles
    tiles.forEach(function (t) {
      var el = tileEls[t.id];
      if (!el) return;
      var ps = state.props[t.id];
      el.classList.remove('owned', 'monopoly', 'boosted', 'lv4');
      el.classList.toggle('on-route', route.includes(t.group));
      el.classList.toggle('here', cur.pos === t.id);
      el.style.removeProperty('--owner-col');
      var starsEl = el.querySelector('.tile-stars');
      var subEl = el.querySelector('.tile-sub');
      var pawnsEl = el.querySelector('.pawns-box');

      if (ps && ps.owner >= 0) {
        var owner = state.players[ps.owner];
        el.classList.add('owned');
        el.style.setProperty('--owner-col', owner.color);
        if (t.type === 'prop' && hasMonopoly(ps.owner, t.group)) el.classList.add('monopoly');
        if (ps.boost > 0) el.classList.add('boosted');
        if (ps.lv >= 4) el.classList.add('lv4');
        if (t.type === 'prop') {
          starsEl.textContent = ps.lv === 0 ? '○' : (ps.lv >= 4 ? '★★★♛' : '★'.repeat(ps.lv));
        } else {
          starsEl.textContent = '★';
        }
        subEl.textContent = fmtCompactMoney(computeRent(t.id), true);
      } else {
        starsEl.textContent = '';
        subEl.textContent = t.price ? fmtCompactMoney(effectiveBuyPrice(t, viewer), false) : (t.sub || '');
      }

      pawnsEl.innerHTML = '';
      state.players.forEach(function (p) {
        if (p.bankrupt || p.pos !== t.id) return;
        var pw = document.createElement('span');
        pw.className = 'pawn' + (p.id === movingPlayerId ? ' moving' : '');
        pw.style.setProperty('--pc', p.color);
        pw.textContent = p.tag;
        pawnsEl.appendChild(pw);
      });
    });

    // Center controls
    var isGameOver = state.phase === 'GAME_OVER';
    var isDecision = state.phase === 'DECISION' && !els.decisionCard.classList.contains('hidden');
    if (els.diceZone) els.diceZone.classList.toggle('hidden', isGameOver || isDecision);
    if (els.gameOverZone) {
      els.gameOverZone.classList.toggle('hidden', !isGameOver);
      if (isGameOver && state.winnerId >= 0) {
        var winP = state.players[state.winnerId];
        if (els.goTitle) els.goTitle.textContent = (winP ? winP.name : '') + ' 夺得本局冠军！';
        if (els.goSub) els.goSub.textContent = '总资产 ' + fmtMoney(winP ? netWorth(winP) : 0);
      }
    }
    var usePair = tcfg.diceCount === 2;
    els.btnDice.classList.toggle('pair', usePair);
    if (els.dieFace2) {
      els.dieFace2.classList.toggle('hidden', !usePair);
      els.dieFace2.dataset.v = String(state.lastDie2 || 6);
    }
    els.dieFace.dataset.v = String(state.lastDie || 6);
    var humanWaitRoll = state.phase === 'WAIT_ROLL' && cur && !cur.ai && !cur.bankrupt;
    els.btnRoll.disabled = !humanWaitRoll;
    els.btnDice.disabled = !humanWaitRoll;
    els.btnRoll.textContent = (cur && cur.jam > 0) ? '碰运气出站' : (usePair ? '掷双骰' : '掷骰子');
    els.btnBail.textContent = '¥' + tcfg.bailCost + ' 地铁脱困';
    els.btnBail.classList.toggle('hidden', !(humanWaitRoll && cur.jam > 0 && cur.cash >= tcfg.bailCost));

    if (els.districtGrid) {
      els.districtGrid.innerHTML = '';
      Object.keys(groups).forEach(function (gKey) {
        var grp = groups[gKey];
        var chip = document.createElement(gKey === 'transit' ? 'div' : 'button');
        if (gKey !== 'transit') {
          chip.type = 'button';
          chip.disabled = !humanWaitRoll;
          chip.setAttribute('aria-pressed', String(route.includes(gKey)));
          chip.addEventListener('click', function () { changeLine(viewer, gKey); });
        }
        var monoOwner = -1;
        if (gKey !== 'transit') {
          var firstOwner = state.props[grp.ids[0]] ? state.props[grp.ids[0]].owner : -1;
          if (firstOwner >= 0 && hasMonopoly(firstOwner, gKey)) monoOwner = firstOwner;
        }
        chip.className = 'dist-chip' + (monoOwner >= 0 ? ' mono' : '');
        var dots = grp.ids.map(function (id) {
          var ps = state.props[id];
          var oCol = (ps && ps.owner >= 0 && state.players[ps.owner]) ? state.players[ps.owner].color : '';
          var title = tiles[id].name + (ps && ps.owner >= 0 ? (' · ' + state.players[ps.owner].name) : ' · 无主');
          return '<b title="' + escapeHtml(title) + '" style="' + (oCol ? ('background:' + oCol + ';border-color:#fff') : '') + '"></b>';
        }).join('');
        chip.innerHTML = '<span class="dist-name"><i style="background:' + grp.color + '"></i>' + grp.name + '</span><span class="dist-dots">' + dots + '</span>';
        els.districtGrid.appendChild(chip);
      });
    }

    // Strategy cards dock for active human (or player 0 when viewing)
    els.cardsDock.innerHTML = '';
    var showPlayer = (!cur.ai ? cur : state.players[0]);
    if (!showPlayer.cards.length) {
      var emptyC = document.createElement('span');
      emptyC.className = 'cards-empty';
      emptyC.textContent = '手牌空（过早摊/热帖可获策略卡）';
      els.cardsDock.appendChild(emptyC);
    } else {
      showPlayer.cards.forEach(function (cid, idx) {
        var cd = CARDS[cid] || CARDS.remote;
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 's-card';
        btn.textContent = cd.name;
        btn.title = cd.desc;
        btn.disabled = !(humanWaitRoll && showPlayer.id === cur.id && cid !== 'free_toll');
        btn.addEventListener('click', function () { useStrategyCard(showPlayer, idx); });
        els.cardsDock.appendChild(btn);
      });
    }

    els.ticker.textContent = state.ticker || '';

    // Side panel properties
    var focusP = (!cur.ai ? cur : state.players[0]);
    var propsHeading = document.querySelector('.props-panel h3');
    if (propsHeading) propsHeading.textContent = state.roster === 'p2' ? (focusP.name + '的地产') : '我的地产';
    els.myPropsList.innerHTML = '';
    var ownedIds = Object.keys(state.props).map(Number).filter(function (id) {
      return state.props[id].owner === focusP.id;
    });
    els.btnManageProps.classList.toggle('hidden', !(ownedIds.length > 0 && state.phase === 'WAIT_ROLL' && !cur.ai && cur.id === focusP.id));
    if (!ownedIds.length) {
      var liE = document.createElement('li');
      liE.className = 'empty';
      liE.textContent = focusP.name + ' 暂无地产';
      els.myPropsList.appendChild(liE);
    } else {
      ownedIds.forEach(function (id) {
        var t = tiles[id];
        var ps = state.props[id];
        var li = document.createElement('li');
        var col = (t.group && groups[t.group]) ? groups[t.group].color : '#888';
        var lvTxt = t.type === 'prop' ? (' Lv' + ps.lv) : '';
        li.innerHTML = '<i class="prop-dot" style="background:' + col + '"></i><span>' + t.name + lvTxt + '</span><b>租' + fmtMoney(computeRent(id)) + '</b>';
        li.addEventListener('click', function () { openTileModal(id); });
        els.myPropsList.appendChild(li);
      });
    }

    // Logs
    els.logList.innerHTML = '';
    state.logs.forEach(function (line) {
      var li = document.createElement('li');
      li.textContent = line;
      els.logList.appendChild(li);
    });

    els.btnSound.setAttribute('aria-pressed', soundOn && !platformMuted ? 'true' : 'false');
  }

  function ensureBoardSynced() {
    buildBoardDom(getTierId());
  }

  function showDecision(opts) {
    els.diceZone.classList.add('hidden');
    els.decTag.textContent = opts.tag || '';
    els.decTitle.textContent = opts.title || '';
    var place = getTile(activePlayer().pos);
    var hero = document.getElementById('choiceArt');
    hero.innerHTML = opts.tag === '策略手牌' ? '' : getTileArtSvg(place);
    els.decDesc.textContent = opts.desc || '';
    els.decBtns.innerHTML = '';
    (opts.buttons || []).forEach(function (b) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = b.cls || '';
      btn.textContent = b.text;
      if (b.disabled) btn.disabled = true;
      btn.addEventListener('click', function () {
        hideDecision();
        b.onClick();
      });
      els.decBtns.appendChild(btn);
    });
    els.decisionCard.parentElement.classList.remove('hidden');
    els.decisionCard.classList.remove('hidden');
  }

  function hideDecision() {
    els.decisionCard.parentElement.classList.add('hidden');
    els.decisionCard.classList.add('hidden');
    els.diceZone.classList.remove('hidden');
  }

  function openTileModal(tileId) {
    if (!state) return;
    var tcfg = getTierCfg();
    var groups = getGroups();
    var t = getTile(tileId);
    if (!t) return;
    var grp = t.group && groups[t.group];
    els.tmGroup.textContent = grp ? grp.name : '功能格';
    els.tmGroup.style.background = grp ? grp.color : '#607078';
    if (els.tmHero) {
      els.tmHero.style.setProperty('--tm-col', grp ? grp.color : '#607078');
      els.tmHero.innerHTML = getTileArtSvg(t);
    }
    els.tmTitle.textContent = t.fullName || t.name;
    els.tmFlavor.textContent = t.flavor;
    els.tmStats.innerHTML = '';
    els.tmActions.innerHTML = '';

    var ps = state.props[tileId];
    if (ps) {
      var owner = ps.owner >= 0 ? state.players[ps.owner] : null;
      var stats = [
        ['地主', owner ? owner.name : '无主空地'],
        ['购置价', fmtMoney(owner ? t.price : effectiveBuyPrice(t, activePlayer()))],
        ['当前过路费', ps.owner >= 0 ? fmtMoney(computeRent(tileId)) : (t.rents ? fmtMoney(t.rents[0]) : '¥350')],
        ['变卖折价', ps.owner >= 0 ? fmtMoney(sellRefund(tileId)) : '-']
      ];
      if (t.type === 'prop') {
        stats.push(['建设等级', 'Lv' + ps.lv + ' / ' + tcfg.maxLv + (ps.boost > 0 ? ' (涨价中)' : '')]);
        stats.push([tcfg.maxLv >= 4 ? 'Lv4 封面租' : '满级地标租', fmtMoney(t.rents[Math.min(tcfg.maxLv, t.rents.length - 1)])]);
      }
      stats.forEach(function (pair) {
        var d = document.createElement('div');
        d.className = 'tm-stat';
        d.innerHTML = '<span>' + pair[0] + '</span><b>' + escapeHtml(pair[1]) + '</b>';
        els.tmStats.appendChild(d);
      });

      var cur = activePlayer();
      if (state.phase === 'WAIT_ROLL' && cur && !cur.ai && ps.owner === cur.id) {
        var sellBtn = document.createElement('button');
        sellBtn.type = 'button';
        sellBtn.textContent = '变卖地产 (+' + fmtMoney(sellRefund(tileId)) + ')';
        sellBtn.addEventListener('click', function () {
          var refund = sellRefund(tileId);
          cur.cash += refund;
          ps.owner = -1; ps.lv = 0; ps.boost = 0;
          addLog(cur.name + ' 变卖「' + t.name + '」回笼 ' + fmtMoney(refund));
          sfxCoin();
          els.tileModal.classList.add('hidden');
          saveState();
          renderAll();
        });
        els.tmActions.appendChild(sellBtn);
      }
    }
    els.tileModal.classList.remove('hidden');
  }

  function useStrategyCard(player, idx) {
    if (!state || state.phase !== 'WAIT_ROLL') return;
    var cid = player.cards[idx];
    if (!cid) return;
    var tiles = getTiles();
    var groups = getGroups();
    var tcfg = getTierCfg();

    if (cid === 'remote') {
      state.phase = 'DECISION';
      var btns = [];
      for (var d = 1; d <= 6; d++) {
        (function (step) {
          btns.push({
            text: step + ' 步 · ' + tiles[(player.pos + step) % tiles.length].name,
            cls: 'primary',
            onClick: function () {
              player.cards.splice(idx, 1);
              addLog(player.name + ' 使用「遥控骰子」指定走 ' + step + ' 步！');
              executeRoll(step);
            }
          });
        })(d);
      }
      btns.push({ text: '取消', onClick: function () { state.phase = 'WAIT_ROLL'; renderAll(); } });
      showDecision({ tag: '策略手牌', title: '遥控骰子', desc: '选择本回合精确前进步数：', buttons: btns });
      return;
    }

    if (cid === 'double_rent') {
      var myIds = Object.keys(state.props).map(Number).filter(function (id) { return state.props[id].owner === player.id; });
      if (!myIds.length) {
        addLog('你还没有地产，暂时用不了「樱花涨价」');
        renderAll();
        return;
      }
      state.phase = 'DECISION';
      var pBtns = myIds.slice(0, 6).map(function (id) {
        return {
          text: tiles[id].name,
          cls: 'primary',
          onClick: function () {
            player.cards.splice(idx, 1);
            state.props[id].boost = 3;
            state.phase = 'WAIT_ROLL';
            sfxCoin();
            addLog(player.name + ' 对「' + tiles[id].name + '」使用樱花涨价，3 轮内租金翻倍！');
            saveState();
            renderAll();
          }
        };
      });
      pBtns.push({ text: '取消', onClick: function () { state.phase = 'WAIT_ROLL'; renderAll(); } });
      showDecision({ tag: '策略手牌', title: '樱花涨价卡', desc: '选择要翻倍租金的地产：', buttons: pBtns });
      return;
    }

    if (cid === 'discount_buy') {
      player.cards.splice(idx, 1);
      player.halfBuy = true;
      sfxCoin();
      addLog(player.name + ' 启用「五折抢地契」，本回合买无主空地立享 5 折！');
      saveState();
      renderAll();
      return;
    }

    if (cid === 'jam_hex') {
      var targetsP = state.players.filter(function (o) { return o.id !== player.id && !o.bankrupt; });
      if (!targetsP.length) return;
      state.phase = 'DECISION';
      var jBtns = targetsP.map(function (o) {
        return {
          text: o.name,
          cls: 'primary',
          onClick: function () {
            player.cards.splice(idx, 1);
            o.pos = tcfg.jamId;
            o.jam = 1;
            state.phase = 'WAIT_ROLL';
            sfxBad();
            addLog(player.name + ' 丢出「早高峰甩锅」，把 ' + o.name + ' 堵在了光谷转盘！');
            saveState();
            renderAll(o.id);
          }
        };
      });
      jBtns.push({ text: '取消', onClick: function () { state.phase = 'WAIT_ROLL'; renderAll(); } });
      showDecision({ tag: '策略手牌', title: '早高峰甩锅', desc: '选择一名对手，将其送往光谷转盘堵车 1 回合：', buttons: jBtns });
      return;
    }

    if (cid === 'metro2') {
      player.cards.splice(idx, 1);
      var targets = groups.transit.ids;
      var nextPos = targets[0];
      for (var i = 0; i < targets.length; i++) {
        if (targets[i] > player.pos) { nextPos = targets[i]; break; }
      }
      var steps = (nextPos - player.pos + tiles.length) % tiles.length;
      if (steps === 0) steps = tiles.length;
      addLog(player.name + ' 刷卡坐上「2号线直达」前往 ' + tiles[nextPos].name + '！');
      executeRoll(steps);
    }
  }

  async function executeRoll(forcedDie) {
    if (!state) return;
    var seq = gameSeq;
    var p = activePlayer();
    if (!p || p.bankrupt) { advanceTurn(); return; }
    var tcfg = getTierCfg();
    var tiles = getTiles();
    state.phase = 'MOVING';
    renderAll();

    // Handle jam check
    if (p.jam > 0 && !forcedDie) {
      var rollJ = 1 + Math.floor(Math.random() * 6);
      state.lastDie = rollJ;
      state.lastDie2 = rollJ;
      els.btnDice.classList.add('rolling');
      sfxDice();
      await sleep(320);
      if (seq !== gameSeq) return;
      els.btnDice.classList.remove('rolling');
      if (rollJ >= 5) {
        p.jam = 0;
        addLog(p.name + ' 掷出 ' + rollJ + ' 点，顺利驶出光谷转盘！');
        sfxCoin();
      } else {
        p.jam = 0;
        p.halfBuy = false;
        addLog(p.name + ' 掷出 ' + rollJ + ' 点，还堵在转盘歇了一回合（下回合正常出发）。');
        renderAll();
        await finishDecision(p, seq);
        return;
      }
    }

    var die1 = forcedDie || (1 + Math.floor(Math.random() * 6));
    var die2 = (!forcedDie && tcfg.diceCount === 2) ? (1 + Math.floor(Math.random() * 6)) : 0;
    var totalSteps = die1 + die2;

    if (!forcedDie) {
      els.btnDice.classList.add('rolling');
      sfxDice();
      for (var spin = 0; spin < 4; spin++) {
        state.lastDie = 1 + Math.floor(Math.random() * 6);
        state.lastDie2 = 1 + Math.floor(Math.random() * 6);
        els.dieFace.dataset.v = String(state.lastDie);
        if (els.dieFace2 && tcfg.diceCount === 2) els.dieFace2.dataset.v = String(state.lastDie2);
        await sleep(75);
        if (seq !== gameSeq) return;
      }
      els.btnDice.classList.remove('rolling');
    }
    state.lastDie = die1;
    state.lastDie2 = die2 || die1;
    els.dieFace.dataset.v = String(state.lastDie);
    if (els.dieFace2 && tcfg.diceCount === 2) els.dieFace2.dataset.v = String(state.lastDie2);

    if (!forcedDie && die2 > 0 && die1 === die2) {
      p.cash += 350;
      sfxCoin();
      addLog(p.name + ' 掷出双骰豹子（' + die1 + '+' + die2 + '）！喜获好运红利 +¥350！');
    }

    var stepMs = totalSteps >= 9 ? 95 : 130;
    for (var s = 0; s < totalSteps; s++) {
      p.pos = (p.pos + 1) % tiles.length;
      sfxStep();
      if (p.pos === 0 && s < totalSteps - 1) {
        var w = tcfg.weatherEnabled ? (WEATHERS[state.weather] || WEATHERS.sunny) : WEATHERS.sunny;
        var ceAdd = (state.cityEvent && state.cityEvent.id === 'ferry_free') ? 600 : 0;
        var bonus = tcfg.passBonus + (w.startAdd || 0) + ceAdd;
        p.cash += bonus;
        sfxCoin();
        addLog(p.name + ' 经过「汉口站」，领取过早补贴 +' + fmtMoney(bonus));
      }
      renderAll(p.id);
      await sleep(stepMs);
      if (seq !== gameSeq) return;
    }

    await resolveLanding(p, seq);
  }

  function totalAssetsCover(p) {
    var sum = p.cash;
    Object.keys(state.props).forEach(function (k) {
      var id = Number(k);
      if (state.props[id].owner === p.id) sum += sellRefund(id);
    });
    return sum;
  }

  function smartLiquidate(p, need) {
    var tiles = getTiles();
    while (p.cash < need) {
      var owned = Object.keys(state.props).map(Number).filter(function (id) {
        return state.props[id].owner === p.id;
      });
      if (!owned.length) break;
      owned.sort(function (a, b) {
        var ma = tiles[a].group && hasMonopoly(p.id, tiles[a].group) ? 1 : 0;
        var mb = tiles[b].group && hasMonopoly(p.id, tiles[b].group) ? 1 : 0;
        if (ma !== mb) return ma - mb;
        return sellRefund(a) - sellRefund(b);
      });
      var id = owned[0];
      var refund = sellRefund(id);
      p.cash += refund;
      state.props[id].owner = -1;
      state.props[id].lv = 0;
      state.props[id].boost = 0;
      addLog(p.name + ' 资金周转，折价变卖「' + tiles[id].name + '」(' + fmtMoney(refund) + ')');
    }
  }

  function ensurePayment(p, need, creditor, onPaid) {
    if (p.cash >= need) { onPaid(false); return; }
    if (totalAssetsCover(p) < need) {
      declareBankrupt(p, creditor);
      onPaid(true);
      return;
    }
    if (p.ai) {
      smartLiquidate(p, need);
      if (p.cash < need) { declareBankrupt(p, creditor); onPaid(true); }
      else onPaid(false);
      return;
    }
    var tiles = getTiles();
    var owned = Object.keys(state.props).map(Number).filter(function (id) { return state.props[id].owner === p.id; });
    owned.sort(function (a, b) { return sellRefund(a) - sellRefund(b); });
    var btns = owned.slice(0, 5).map(function (id) {
      var refund = sellRefund(id);
      return {
        text: '卖「' + tiles[id].name + '」+' + fmtMoney(refund),
        cls: 'secondary',
        onClick: function () {
          p.cash += refund;
          state.props[id].owner = -1;
          state.props[id].lv = 0;
          state.props[id].boost = 0;
          sfxCoin();
          addLog(p.name + ' 变卖「' + tiles[id].name + '」回笼 ' + fmtMoney(refund) + ' 救急！');
          renderAll();
          ensurePayment(p, need, creditor, onPaid);
        }
      };
    });
    showDecision({
      tag: '资金告急 · 变卖保命',
      title: '尚缺 ' + fmtMoney(need - p.cash),
      desc: '本次需支付 ' + fmtMoney(need) + '（当前现金 ' + fmtMoney(p.cash) + '）。请自选一块地产变现周转，保住你的核心连片地盘！',
      buttons: btns
    });
  }

  function declareBankrupt(p, creditor) {
    p.bankrupt = true;
    var rem = Math.max(0, p.cash);
    if (creditor && !creditor.bankrupt) creditor.cash += rem;
    p.cash = 0;
    Object.keys(state.props).forEach(function (k) {
      var ps = state.props[k];
      if (ps.owner === p.id) {
        ps.owner = -1; ps.lv = 0; ps.boost = 0;
      }
    });
    sfxBad();
    addLog('破产清算！' + p.name + ' 资金耗尽退出本局，名下地产回归无主！');
  }

  async function finishDecision(p, seq) {
    if (seq !== gameSeq) return;
    if (p) p.halfBuy = false;
    var alive = state.players.filter(function (x) { return !x.bankrupt; });
    if (alive.length <= 1) {
      endGame();
      return;
    }
    advanceTurn();
  }

  function groupNearMonopoly(playerId, groupKey) {
    var grp = getGroups()[groupKey];
    if (!grp || groupKey === 'transit') return false;
    var mine = 0, unowned = 0;
    grp.ids.forEach(function (id) {
      var o = state.props[id] ? state.props[id].owner : -1;
      if (o === playerId) mine += 1;
      else if (o === -1) unowned += 1;
    });
    return mine >= grp.ids.length - 1 && unowned > 0;
  }

  async function resolveLanding(p, seq) {
    if (seq !== gameSeq) return;
    var tcfg = getTierCfg();
    var tiles = getTiles();
    var groups = getGroups();
    var t = tiles[p.pos];
    state.phase = 'DECISION';

    if (t.type === 'start') {
      var w = tcfg.weatherEnabled ? (WEATHERS[state.weather] || WEATHERS.sunny) : WEATHERS.sunny;
      var ceAdd = (state.cityEvent && state.cityEvent.id === 'ferry_free') ? 600 : 0;
      var stopBonus = tcfg.passBonus + 500 + (w.startAdd || 0) + ceAdd;
      p.cash += stopBonus;
      sfxCoin();
      addLog(p.name + ' 正好停在「汉口站」，领取站点红利 +' + fmtMoney(stopBonus));
      renderAll();
      await sleep(p.ai ? 380 : 260);
      await finishDecision(p, seq);
      return;
    }

    if (t.type === 'jam') {
      addLog(p.name + ' 路过光谷转盘，车流尚可顺利通过。');
      renderAll();
      await sleep(280);
      await finishDecision(p, seq);
      return;
    }

    if (t.type === 'gotojam') {
      p.pos = tcfg.jamId;
      p.jam = 1;
      sfxBad();
      addLog(p.name + ' 撞上晚高峰，被挪到「光谷转盘」堵车 1 回合！');
      renderAll(p.id);
      await sleep(p.ai ? 460 : 350);
      await finishDecision(p, seq);
      return;
    }

    if (t.type === 'park') {
      var parkGift = 400;
      p.cash += parkGift;
      var cardProb = (state.cityEvent && state.cityEvent.id === 'ferry_free') ? 0.8 : 0.48;
      var gotC = Math.random() < cardProb ? giveCard(p) : null;
      sfxCoin();
      addLog(p.name + ' 在东湖樱园赏花，获 +' + fmtMoney(parkGift) + (gotC ? (' 与「' + CARDS[gotC].name + '」') : ''));
      renderAll();
      await sleep(p.ai ? 420 : 280);
      await finishDecision(p, seq);
      return;
    }

    if (t.type === 'weather') {
      var nextW = WEATHER_IDS.filter(function (id) { return id !== state.weather; });
      var picked = nextW[Math.floor(Math.random() * nextW.length)];
      state.weather = picked;
      var nw = WEATHERS[picked];
      p.cash += 200;
      sfxCoin();
      addLog(p.name + ' 路过江城气象台，天气变为「' + nw.name + '」(' + nw.desc.split('·')[1].trim() + ')，获补贴 ¥200');
      renderAll();
      await sleep(p.ai ? 440 : 300);
      await finishDecision(p, seq);
      return;
    }

    if (t.type === 'tax') {
      var ownedCnt = Object.keys(state.props).filter(function (k) { return state.props[k].owner === p.id; }).length;
      if (ownedCnt === 0) {
        p.cash += 300;
        sfxCoin();
        addLog(p.name + ' 暂未购置地产，物业管理处贴心发放 ¥300 街坊补助！');
        renderAll();
        await sleep(p.ai ? 420 : 280);
        await finishDecision(p, seq);
        return;
      }
      var perTax = getTierId() === 'hard' ? 220 : 180;
      var fee = ownedCnt * perTax;
      ensurePayment(p, fee, null, async function (wentBankrupt) {
        if (!wentBankrupt) {
          p.cash -= fee;
          sfxBad();
          addLog(p.name + ' 缴纳物业修缮费 ' + fmtMoney(fee) + '（' + ownedCnt + ' 处地产）。');
        }
        renderAll();
        await sleep(p.ai ? 420 : 260);
        await finishDecision(p, seq);
      });
      return;
    }

    if (t.type === 'breakfast') {
      var bfReward = function () {
        p.cash -= 120;
        p.shield += 1;
        var cardRate = (state.cityEvent && state.cityEvent.id === 'ferry_free') ? 0.85 : 0.6;
        var gc = Math.random() < cardRate ? giveCard(p) : null;
        sfxCoin();
        addLog(p.name + ' 吃饱过早，饱腹护盾 +1' + (gc ? ('，获赠「' + CARDS[gc].name + '」！') : '！'));
        renderAll();
        finishDecision(p, seq);
      };
      if (p.ai) {
        if (p.cash >= 120) bfReward();
        else { addLog(p.name + ' 路过过早摊闻了闻芝麻酱香。'); renderAll(); await sleep(360); await finishDecision(p, seq); }
        return;
      }
      showDecision({
        tag: '武汉特色 · 过早摊',
        title: '来碗热干面配蛋酒？',
        desc: '花 ¥120 吃顿地道过早，立刻获得 1 层「饱腹护盾」（抵消下次过路费 50%，上限抵 ¥800），并高概率获赠策略卡！',
        buttons: [
          { text: '来一套 (¥120)', cls: 'primary', disabled: p.cash < 120, onClick: bfReward },
          { text: '今天不吃了', onClick: function () { addLog(p.name + ' 急着赶路，跳过过早摊。'); finishDecision(p, seq); } }
        ]
      });
      return;
    }

    if (t.type === 'chance') {
      var ev = CHANCE_EVENTS[Math.floor(Math.random() * CHANCE_EVENTS.length)];
      var applyChance = async function () {
        if (ev.gotoStart) {
          p.pos = 0;
          p.cash += tcfg.passBonus;
          sfxCoin();
          addLog(p.name + ' 抽中「' + ev.title + '」，直达汉口站领 +' + fmtMoney(tcfg.passBonus));
          renderAll(p.id);
          await finishDecision(p, seq);
          return;
        }
        if (ev.stealLeader) {
          var rich = state.players.filter(function (x) { return !x.bankrupt && x.id !== p.id; }).sort(function (a, b) { return b.cash - a.cash; })[0];
          if (rich && rich.cash >= ev.stealLeader) {
            rich.cash -= ev.stealLeader;
            p.cash += ev.stealLeader;
            sfxCoin();
            addLog(p.name + ' 抽中「' + ev.title + '」，收到 ' + rich.name + ' 发来的 ' + fmtMoney(ev.stealLeader) + ' 红包！');
          } else {
            p.cash += 250;
            sfxCoin();
            addLog(p.name + ' 抽中「' + ev.title + '」，获街坊互助基金 +¥250！');
          }
          renderAll();
          await finishDecision(p, seq);
          return;
        }
        if (ev.perProp) {
          var cnt = Object.keys(state.props).filter(function (k) { return state.props[k].owner === p.id; }).length;
          var sum = cnt * ev.perProp;
          if (sum >= 0) {
            var rewardSum = cnt === 0 ? 250 : sum;
            p.cash += rewardSum;
            sfxCoin();
            addLog(p.name + ' 抽中「' + ev.title + '」，获 +' + fmtMoney(rewardSum));
            renderAll();
            await finishDecision(p, seq);
            return;
          }
          var owe = Math.abs(sum);
          if (cnt === 0) {
            p.cash += 250; sfxCoin();
            addLog(p.name + ' 零地产无须整改，获 ¥250 鼓励奖！');
            renderAll();
            await finishDecision(p, seq);
            return;
          }
          ensurePayment(p, owe, null, async function (wentBankrupt) {
            if (!wentBankrupt) { p.cash -= owe; sfxBad(); addLog(p.name + ' 抽中「' + ev.title + '」，缴整改费 -' + fmtMoney(owe)); }
            renderAll();
            await finishDecision(p, seq);
          });
          return;
        }
        if (ev.cash < 0) {
          var pay = -ev.cash;
          ensurePayment(p, pay, null, async function (wentBankrupt) {
            if (!wentBankrupt) { p.cash -= pay; sfxBad(); addLog(p.name + ' 抽中「' + ev.title + '」 -' + fmtMoney(pay)); }
            renderAll();
            await finishDecision(p, seq);
          });
          return;
        }
        if (ev.cash > 0) { p.cash += ev.cash; sfxCoin(); }
        if (ev.shield) p.shield += ev.shield;
        var got = ev.card ? giveCard(p) : null;
        addLog(p.name + ' 抽中「' + ev.title + '」' + (ev.cash ? (' +' + fmtMoney(ev.cash)) : '') + (ev.shield ? ' 护盾+1' : '') + (got ? ('，获「' + CARDS[got].name + '」') : ''));
        renderAll(p.id);
        await finishDecision(p, seq);
      };

      if (p.ai) {
        await sleep(340);
        await applyChance();
      } else {
        showDecision({
          tag: '社区热帖 · 江城奇遇',
          title: ev.title,
          desc: ev.desc,
          buttons: [{ text: '收下结果', cls: 'primary', onClick: function () { applyChance(); } }]
        });
      }
      return;
    }

    // Property or Transit
    var ps = state.props[t.id];
    if (ps.owner === -1) {
      var buyCost = effectiveBuyPrice(t, p);
      if (p.ai) {
        var reserve = p.cash > 4000 ? 650 : 380;
        var wantScore = p.greedy || 0.7;
        if (getTierId() === 'hard' && t.group && groupNearMonopoly(p.id, t.group)) wantScore = 0.96;
        if (p.cash - buyCost >= reserve && Math.random() < wantScore) {
          p.cash -= buyCost;
          ps.owner = p.id;
          p.halfBuy = false;
          sfxCoin();
          addLog(p.name + ' 买下「' + t.name + '」(' + fmtMoney(buyCost) + ')');
        } else {
          addLog(p.name + ' 路过无主的「' + t.name + '」没有出手。');
        }
        renderAll();
        saveState();
        await sleep(400);
        await finishDecision(p, seq);
        return;
      }
      var maxTransit = groups.transit.ids.length;
      var grpNote = t.group === 'transit'
        ? ('你已拥有 ' + countTransitOwned(p.id) + '/' + maxTransit + ' 座交通枢纽，集齐租金起飞！')
        : ('同区集齐后租金×1.6！初租 ' + fmtMoney(t.rents[0]));
      var priceNote = buyCost < t.price ? ((buyCost === Math.round(t.price * .92) ? '联营首购 ' : '折后 ') + fmtMoney(buyCost) + '（原价 ' + fmtMoney(t.price) + '）') : ('售价 ' + fmtMoney(buyCost));
      showDecision({
        tag: (groups[t.group] ? groups[t.group].name : '地标') + ' · 无主空地',
        title: '买下「' + t.name + '」？',
        desc: t.flavor + '\n\n' + priceNote + ' · ' + grpNote,
        buttons: [
          {
            text: '买下 (' + fmtMoney(buyCost) + ')',
            cls: 'primary',
            disabled: p.cash < buyCost,
            onClick: function () {
              p.cash -= buyCost;
              ps.owner = p.id;
              p.halfBuy = false;
              sfxCoin();
              addLog(p.name + ' 买下「' + t.name + '」(' + fmtMoney(buyCost) + ')！');
              renderAll();
              saveState();
              finishDecision(p, seq);
            }
          },
          {
            text: '暂不购买',
            onClick: function () {
              addLog(p.name + ' 放弃购买「' + t.name + '」。');
              finishDecision(p, seq);
            }
          }
        ]
      });
      return;
    }

    if (ps.owner === p.id) {
      var canLv4 = tcfg.maxLv >= 4 && ps.lv === 3 && hasMonopoly(p.id, t.group);
      var canNormalUp = ps.lv < 3;
      if (t.type === 'prop' && (canNormalUp || canLv4)) {
        var nextLv = ps.lv + 1;
        var uCost = upgradeCost(t, nextLv);
        if (p.ai) {
          var aiKeep = nextLv === 4 ? 700 : 480;
          if (p.cash - uCost >= aiKeep && Math.random() < (nextLv === 4 ? 0.9 : (p.greedy || 0.7))) {
            p.cash -= uCost;
            ps.lv = nextLv;
            sfxCoin();
            addLog(p.name + ' 将「' + t.name + '」升级为 ' + (nextLv === 4 ? 'Lv4 城市封面👑！' : ('Lv' + ps.lv + '！')));
          }
          renderAll();
          saveState();
          await sleep(380);
          await finishDecision(p, seq);
          return;
        }
        var upDesc = nextLv === 4
          ? ('已集齐同片区全部地标！投入 ' + fmtMoney(uCost) + ' 将「' + t.name + '」升级为【Lv4 城市封面】，基础租金暴涨至 ' + fmtMoney(t.rents[4]) + '！')
          : ('花 ' + fmtMoney(uCost) + ' 升级至 Lv' + nextLv + '，基础租金由 ' + fmtMoney(t.rents[ps.lv]) + ' 涨到 ' + fmtMoney(t.rents[nextLv]) + '！');
        showDecision({
          tag: (nextLv === 4 ? '片区垄断 · 冲刺城市封面' : ('自家地盘 · 当前 Lv' + ps.lv)),
          title: (nextLv === 4 ? '蜕变 Lv4「' + t.name + '」？' : ('扩建「' + t.name + '」？')),
          desc: upDesc,
          buttons: [
            {
              text: (nextLv === 4 ? '升级封面 (' : '扩建 (') + fmtMoney(uCost) + ')',
              cls: 'primary',
              disabled: p.cash < uCost,
              onClick: function () {
                p.cash -= uCost;
                ps.lv = nextLv;
                sfxCoin();
                addLog(p.name + ' 将「' + t.name + '」升级为 ' + (nextLv === 4 ? 'Lv4 城市封面👑！' : ('Lv' + ps.lv + '！')));
                renderAll();
                saveState();
                finishDecision(p, seq);
              }
            },
            {
              text: '暂不扩建',
              onClick: function () {
                addLog(p.name + ' 巡视了自家「' + t.name + '」。');
                finishDecision(p, seq);
              }
            }
          ]
        });
        return;
      }
      addLog(p.name + ' 回到自家「' + t.name + '」舒舒服服喝了杯茶。');
      renderAll();
      await sleep(300);
      await finishDecision(p, seq);
      return;
    }

    // Opponent property
    var owner = state.players[ps.owner];
    var rent = computeRent(t.id);
    var freeIdx = p.cards.indexOf('free_toll');

    var settleRent = async function (useFree) {
      if (useFree && freeIdx >= 0) {
        p.cards.splice(freeIdx, 1);
        sfxCoin();
        addLog(p.name + ' 出示「免单券」，免去了「' + t.name + '」的 ' + fmtMoney(rent) + ' 过路费！');
        renderAll();
        await finishDecision(p, seq);
        return;
      }
      var finalRent = rent;
      var shieldUsed = false;
      if (p.shield > 0) {
        p.shield -= 1;
        var cut = Math.min(800, Math.round(rent * 0.5));
        finalRent = Math.max(0, rent - cut);
        shieldUsed = true;
      }
      ensurePayment(p, finalRent, owner, async function (wentBankrupt) {
        if (!wentBankrupt) {
          p.cash -= finalRent;
          owner.cash += finalRent;
          sfxBad();
          addLog(p.name + ' 踩中 ' + owner.name + ' 的「' + t.name + '」，支付过路费 ' + fmtMoney(finalRent) + (shieldUsed ? '（饱腹护盾减免）' : ''));
        }
        renderAll();
        await finishDecision(p, seq);
      });
    };

    if (p.ai) {
      await sleep(380);
      await settleRent(freeIdx >= 0 && rent >= 450);
      return;
    }

    if (freeIdx >= 0) {
      showDecision({
        tag: owner.name + ' 的地盘',
        title: '应付过路费 ' + fmtMoney(rent),
        desc: '你手头有「免单券」，要免除本次「' + t.name + '」的过路费吗？',
        buttons: [
          { text: '使用免单券', cls: 'secondary', onClick: function () { settleRent(true); } },
          { text: '照常支付', cls: 'primary', onClick: function () { settleRent(false); } }
        ]
      });
      return;
    }

    await sleep(200);
    await settleRent(false);
  }

  function triggerCityEventForRound() {
    var tcfg = getTierCfg();
    if (!tcfg.cityEventEvery || state.round <= 1 || state.round % tcfg.cityEventEvery !== 1) return;
    var picked = CITY_EVENTS[Math.floor(Math.random() * CITY_EVENTS.length)];
    addLog('【江城头条】' + picked.name + '：' + picked.desc);
    if (picked.bonusCardAll) {
      state.players.forEach(function (pl) { if (!pl.bankrupt) giveCard(pl); });
    }
    if (picked.taxImmediate) {
      state.players.forEach(function (pl) {
        if (pl.bankrupt) return;
        var lv2Cnt = Object.keys(state.props).filter(function (k) {
          var ps = state.props[k];
          return ps.owner === pl.id && ps.lv >= 2;
        }).length;
        if (lv2Cnt === 0) {
          pl.cash += 250;
          addLog(pl.name + ' 领取管网巡检街坊补助 +¥250');
        } else {
          var cost = lv2Cnt * 150;
          smartLiquidate(pl, cost);
          if (pl.cash >= cost) { pl.cash -= cost; addLog(pl.name + ' 缴交 ' + lv2Cnt + ' 栋商铺管网费 -' + fmtMoney(cost)); }
        }
      });
      state.cityEvent = null;
      return;
    }
    state.cityEvent = { id: picked.id, turnsLeft: picked.turns };
  }

  function advanceTurn() {
    if (!state) return;
    var n = state.players.length;
    var next = state.turn;
    var wrapped = false;
    for (var i = 0; i < n; i++) {
      next = (next + 1) % n;
      if (next === 0) wrapped = true;
      if (!state.players[next].bankrupt) break;
    }

    if (wrapped) {
      Object.keys(state.props).forEach(function (k) {
        if (state.props[k].boost > 0) state.props[k].boost -= 1;
      });
      if (state.cityEvent) {
        state.cityEvent.turnsLeft -= 1;
        if (state.cityEvent.turnsLeft <= 0) state.cityEvent = null;
      }
      state.round += 1;
      if (state.maxRounds > 0 && state.round > state.maxRounds) {
        state.round = state.maxRounds;
        endGame();
        return;
      }
      triggerCityEventForRound();
    }

    state.turn = next;
    state.phase = 'WAIT_ROLL';
    var cur = activePlayer();
    state.ticker = '轮到「' + cur.name + '」' + (cur.jam > 0 ? ' (堵在转盘)' : '') + '，准备掷骰！';
    saveState();
    renderAll();
    maybeTriggerAiTurn();
  }

  function maybeTriggerAiTurn() {
    if (!state || state.phase !== 'WAIT_ROLL' || paused) return;
    var cur = activePlayer();
    if (!cur || !cur.ai) return;
    var tcfg = getTierCfg();
    var tiles = getTiles();
    var seq = gameSeq;
    setTimeout(function () {
      if (seq !== gameSeq || !state || state.phase !== 'WAIT_ROLL' || paused) return;
      if (activePlayer() !== cur) return;
      planAiLine(cur);
      var drIdx = cur.cards.indexOf('double_rent');
      if (drIdx >= 0) {
        var bestId = -1, bestRent = -1;
        Object.keys(state.props).forEach(function (k) {
          var id = Number(k);
          if (state.props[id].owner === cur.id && state.props[id].boost === 0) {
            var r = computeRent(id);
            if (r > bestRent) { bestRent = r; bestId = id; }
          }
        });
        if (bestId >= 0) {
          cur.cards.splice(drIdx, 1);
          state.props[bestId].boost = 3;
          addLog(cur.name + ' 对「' + tiles[bestId].name + '」使用樱花涨价！');
        }
      }
      var dbIdx = cur.cards.indexOf('discount_buy');
      if (dbIdx >= 0 && cur.cash >= 1000) {
        cur.cards.splice(dbIdx, 1);
        cur.halfBuy = true;
        addLog(cur.name + ' 使用了「五折抢地契」！');
      }
      var jhIdx = cur.cards.indexOf('jam_hex');
      if (jhIdx >= 0 && getTierId() === 'hard') {
        var leader = state.players.filter(function (o) { return o.id !== cur.id && !o.bankrupt && o.jam === 0; })
          .sort(function (a, b) { return netWorth(b) - netWorth(a); })[0];
        if (leader) {
          cur.cards.splice(jhIdx, 1);
          leader.pos = tcfg.jamId;
          leader.jam = 1;
          addLog(cur.name + ' 向 ' + leader.name + ' 丢出「早高峰甩锅」！');
          renderAll(leader.id);
        }
      }
      if (cur.jam > 0 && cur.cash >= tcfg.bailCost + 800) {
        cur.cash -= tcfg.bailCost;
        cur.jam = 0;
        addLog(cur.name + ' 花 ' + fmtMoney(tcfg.bailCost) + ' 换乘地铁立刻脱困！');
        renderAll();
      }
      var remIdx = cur.cards.indexOf('remote');
      if (remIdx >= 0 && Math.random() < 0.45) {
        cur.cards.splice(remIdx, 1);
        var pickStep = 1 + Math.floor(Math.random() * 6);
        addLog(cur.name + ' 使用「遥控骰子」走 ' + pickStep + ' 步！');
        executeRoll(pickStep);
      } else {
        executeRoll();
      }
    }, 450);
  }

  function endGame() {
    state.phase = 'GAME_OVER';
    var ranked = state.players.slice().sort(function (a, b) {
      if (a.bankrupt !== b.bankrupt) return a.bankrupt ? 1 : -1;
      return netWorth(b) - netWorth(a);
    });
    state.winnerId = ranked[0].id;
    lastSubmittedScore = Math.max(0, netWorth(state.players[0]));

    var newlyUnlocked = '';
    var tid = getTierId();
    if (ranked[0].id === 0 && !ranked[0].ai && state.roster !== 'p2') {
      progress.wins[tid] = (progress.wins[tid] || 0) + 1;
      if (tid === 'easy' && !progress.unlocked.medium) {
        progress.unlocked.medium = true;
        newlyUnlocked = '中等 · 三镇风华局 (24格)';
      } else if (tid === 'medium' && !progress.unlocked.hard) {
        progress.unlocked.hard = true;
        newlyUnlocked = '复杂 · 大武汉全图 (40格)';
      }
    }

    sfxWin();
    addLog('本局结算！冠军是「' + ranked[0].name + '」，总资产 ' + fmtMoney(netWorth(ranked[0])) + '！' + (newlyUnlocked ? (' 【已解锁：' + newlyUnlocked + '】') : ''));
    saveState();
    refreshSetupUI();
    renderAll();

    var html = '';
    if (newlyUnlocked) {
      html += '<p><strong>🎉 通关解锁新地图：' + escapeHtml(newlyUnlocked) + '！</strong></p>';
    }
    html += '<p>' + (ranked[0].id === 0 ? '恭喜你在江城三镇称霸夺冠！' : ('本局由「' + escapeHtml(ranked[0].name) + '」夺冠！')) + '</p><ol class="rank-list">';
    ranked.forEach(function (p, i) {
      html += '<li><b>' + (i + 1) + '</b><span>' + escapeHtml(p.name) + (p.bankrupt ? ' (破产)' : '') + '</span><b>' + fmtMoney(netWorth(p)) + '</b></li>';
    });
    html += '</ol>';

    els.imKicker.textContent = newlyUnlocked ? '新阶级解锁' : '终局结算';
    els.imTitle.textContent = ranked[0].name + ' 赢得本局！';
    els.imBody.innerHTML = html;
    els.btnImSubmit.classList.remove('hidden');
    els.btnImSubmit.disabled = false;
    els.btnImSubmit.textContent = '提交我的资产榜 (' + fmtMoney(lastSubmittedScore) + ')';
    els.infoModal.classList.remove('hidden');
  }

  function showGameOverSummary() {
    if (!state || state.phase !== 'GAME_OVER') return;
    var ranked = state.players.slice().sort(function (a, b) {
      if (a.bankrupt !== b.bankrupt) return a.bankrupt ? 1 : -1;
      return netWorth(b) - netWorth(a);
    });
    var html = '<p>' + (ranked[0].id === 0 ? '恭喜你在江城三镇称霸夺冠！' : ('本局由「' + escapeHtml(ranked[0].name) + '」夺冠！')) + '</p><ol class="rank-list">';
    ranked.forEach(function (p, i) {
      html += '<li><b>' + (i + 1) + '</b><span>' + escapeHtml(p.name) + (p.bankrupt ? ' (破产)' : '') + '</span><b>' + fmtMoney(netWorth(p)) + '</b></li>';
    });
    html += '</ol>';
    els.imKicker.textContent = '终局结算';
    els.imTitle.textContent = ranked[0].name + ' 赢得本局！';
    els.imBody.innerHTML = html;
    els.btnImSubmit.classList.remove('hidden');
    els.infoModal.classList.remove('hidden');
  }

  async function openLeaderboard() {
    els.imKicker.textContent = '江城榜';
    els.imTitle.textContent = '单局最高资产榜';
    els.btnImSubmit.classList.add('hidden');
    els.imBody.innerHTML = '<p>加载排行榜中...</p>';
    els.infoModal.classList.remove('hidden');
    try {
      var data = await sdk.scores.list({ boardId: BOARD_ID, verified: false, limit: 10 });
      var items = (data && data.items) || [];
      if (!items.length) {
        els.imBody.innerHTML = '<p>暂时还没有榜单纪录，快来抢占江城首富榜首！</p>';
        return;
      }
      var listHtml = '<ol class="rank-list">';
      items.forEach(function (it, i) {
        var rk = Number(it.rank || (i + 1));
        listHtml += '<li><b>' + rk + '</b><span>' + escapeHtml(it.displayName || it.name || '江城玩家') + '</span><b>' + fmtMoney(Number(it.score) || 0) + '</b></li>';
      });
      listHtml += '</ol>';
      els.imBody.innerHTML = listHtml;
    } catch (_) {
      var curWorth = state ? netWorth(state.players[0]) : 0;
      els.imBody.innerHTML = '<p>当前离线预览，登录后可与全站玩家比拼单局总资产。</p><ol class="rank-list"><li><b>我</b><span>本机当前总资产</span><b>' + fmtMoney(curWorth) + '</b></li></ol>';
    }
  }

  function startNewMatch() {
    gameSeq += 1;
    hideDecision();
    els.tileModal.classList.add('hidden');
    els.infoModal.classList.add('hidden');
    els.setupModal.classList.add('hidden');
    if (!progress.unlocked[setupCfg.tier]) setupCfg.tier = 'easy';
    state = createMatch(setupCfg);
    ensureBoardSynced();
    saveState();
    renderAll();
  }

  // Event bindings
  document.querySelectorAll('#tierSeg .seg').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var t = btn.dataset.tier;
      if (!progress.unlocked[t]) {
        if (els.tierHint) els.tierHint.textContent = '🔒 ' + TIERS[t].unlockText;
        sfxBad();
        return;
      }
      setupCfg.tier = t;
      refreshSetupUI();
    });
  });
  document.querySelectorAll('#modeSeg .seg').forEach(function (btn) {
    btn.addEventListener('click', function () {
      setupCfg.mode = btn.dataset.mode;
      refreshSetupUI();
    });
  });
  document.querySelectorAll('#rosterSeg .seg').forEach(function (btn) {
    btn.addEventListener('click', function () {
      setupCfg.roster = btn.dataset.roster;
      refreshSetupUI();
    });
  });

  els.btnRoll.addEventListener('click', function () {
    if (state && state.phase === 'WAIT_ROLL' && !activePlayer().ai) executeRoll();
  });
  els.btnDice.addEventListener('click', function () {
    if (state && state.phase === 'WAIT_ROLL' && !activePlayer().ai) executeRoll();
  });
  els.btnBail.addEventListener('click', function () {
    var cur = activePlayer();
    var cost = getTierCfg().bailCost;
    if (!state || state.phase !== 'WAIT_ROLL' || !cur || cur.ai || cur.jam <= 0 || cur.cash < cost) return;
    cur.cash -= cost;
    cur.jam = 0;
    sfxCoin();
    addLog(cur.name + ' 花 ' + fmtMoney(cost) + ' 坐地铁脱离光谷转盘，可以正常掷骰了！');
    saveState();
    renderAll();
  });

  els.btnManageProps.addEventListener('click', function () {
    var cur = activePlayer();
    if (!cur) return;
    var first = Object.keys(state.props).map(Number).find(function (id) { return state.props[id].owner === cur.id; });
    if (first !== undefined) openTileModal(first);
  });

  els.btnNewGame.addEventListener('click', function () {
    refreshSetupUI();
    els.btnResumeMatch.classList.toggle('hidden', !state || state.phase === 'GAME_OVER');
    els.btnCloseSetup.classList.toggle('hidden', !state);
    els.setupModal.classList.remove('hidden');
  });
  if (els.btnPlayAgain) {
    els.btnPlayAgain.addEventListener('click', function () {
      refreshSetupUI();
      els.btnResumeMatch.classList.add('hidden');
      els.btnCloseSetup.classList.toggle('hidden', !state);
      els.setupModal.classList.remove('hidden');
    });
  }
  if (els.btnShowResult) els.btnShowResult.addEventListener('click', showGameOverSummary);
  els.btnStartMatch.addEventListener('click', startNewMatch);
  els.btnResumeMatch.addEventListener('click', function () {
    els.setupModal.classList.add('hidden');
    maybeTriggerAiTurn();
  });
  els.btnCloseSetup.addEventListener('click', function () {
    els.setupModal.classList.add('hidden');
    maybeTriggerAiTurn();
  });
  els.btnTmClose.addEventListener('click', function () { els.tileModal.classList.add('hidden'); });
  els.btnImOk.addEventListener('click', function () { els.infoModal.classList.add('hidden'); });
  els.btnBoardRank.addEventListener('click', openLeaderboard);

  els.btnImSubmit.addEventListener('click', async function () {
    try {
      var me = await sdk.scores.me();
      if (!me.loggedIn) {
        els.btnImSubmit.textContent = '请先登录再提交';
        return;
      }
      await sdk.scores.submit({ boardId: BOARD_ID, score: lastSubmittedScore | 0 });
      els.btnImSubmit.disabled = true;
      els.btnImSubmit.textContent = '已提交到江城榜';
      openLeaderboard();
    } catch (_) {
      els.btnImSubmit.textContent = '提交暂不可用';
    }
  });

  els.btnSound.addEventListener('click', function () {
    if (platformMuted) return;
    soundOn = !soundOn;
    saveState();
    renderAll();
  });

  els.btnHelp.addEventListener('click', function () {
    sdk.ui.showTutorial().catch(function () {
      els.imKicker.textContent = '玩法说明';
      els.imTitle.textContent = '江城大富翁怎么玩';
      els.btnImSubmit.classList.add('hidden');
      els.imBody.textContent =
        '1. 三阶解锁：简单(16格) → 中等(24格) → 复杂(40格，28处武汉地标)。单人对抗AI夺冠1次解锁下一阶！\n' +
        '2. 进阶玩法：复杂阶启用双骰急行（掷出豹子奖¥350）、集齐同片区后可冲Lv4城市封面、资金不足可自选变卖地盘救急。\n' +
        '3. 随机事件：18种「社区热帖」街头奇遇 + 轮次全城「江城头条」突发事件 + 4种江城微天气。\n' +
        '4. 街区联营：掷骰前点选两片街区。各片区首购减 8%，两端都持有地产时租金再加 25%。切换线路会失去旧线路加成。折扣取最优惠的一种。\n' +
        '5. 策略手牌：遥控骰子、免单券、樱花涨价、2号线直达、五折抢地契、早高峰甩锅，按总资产排名！';
      els.infoModal.classList.remove('hidden');
    });
  });

  els.btnHome.addEventListener('click', function () {
    saveState();
    if (sdk.ui && sdk.ui.goHome) sdk.ui.goHome();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      els.tileModal.classList.add('hidden');
      els.infoModal.classList.add('hidden');
      if (state) els.setupModal.classList.add('hidden');
    } else if (e.key === ' ' && state && state.phase === 'WAIT_ROLL' && !activePlayer().ai &&
      els.setupModal.classList.contains('hidden') && els.infoModal.classList.contains('hidden') && els.tileModal.classList.contains('hidden')) {
      if (e.target === document.body) {
        e.preventDefault();
        executeRoll();
      }
    }
  });

  // Init
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      paused = true;
      saveState();
    } else {
      paused = false;
      maybeTriggerAiTurn();
    }
  });
  window.addEventListener('pagehide', saveState);
  window.addEventListener('beforeunload', saveState);

  try {
    var context = await sdk.ready();
    document.documentElement.dataset.theme = (context && context.theme) || 'light';
    sdk.on('themechange', function (theme) { document.documentElement.dataset.theme = theme; });
    sdk.on('pause', function () { paused = true; saveState(); });
    sdk.on('resume', function () {
      paused = false;
      maybeTriggerAiTurn();
    });
    if (sdk.audio && sdk.audio.getPreference) {
      var pref = await sdk.audio.getPreference();
      platformMuted = pref === 'muted';
      if (platformMuted) soundOn = false;
    }
  } catch (_) {}

  var sdkSaved = null;
  var bakSaved = null;
  try { sdkSaved = await Promise.resolve(sdk.storage.get(SAVE_KEY)); } catch (_) {}
  try { bakSaved = localStorage.getItem(LOCAL_BAK_KEY); } catch (_) {}
  var saved = pickLatestSaved(sdkSaved, bakSaved);
  if (saved) {
    if (saved.progress) progress = mergeProgress(progress, saved.progress);
    if (typeof saved.soundOn === 'boolean' && !platformMuted) soundOn = saved.soundOn;
    if (saved.setupCfg) {
      setupCfg.mode = saved.setupCfg.mode || 'fast';
      setupCfg.roster = saved.setupCfg.roster || 'ai3';
      setupCfg.tier = (saved.setupCfg.tier && TIERS[saved.setupCfg.tier] && progress.unlocked[saved.setupCfg.tier]) ? saved.setupCfg.tier : 'easy';
    }
  }
  refreshSetupUI();

  if (hasActiveMatch(saved)) {
    state = normalizeMatch(saved.match);
    if (state.phase !== 'WAIT_ROLL') state.phase = 'WAIT_ROLL';
    ensureBoardSynced();
    els.btnResumeMatch.classList.remove('hidden');
    els.btnCloseSetup.classList.remove('hidden');
    els.setupModal.classList.add('hidden');
    renderAll();
    maybeTriggerAiTurn();
  } else {
    state = createMatch(setupCfg);
    ensureBoardSynced();
    renderAll();
    els.setupModal.classList.add('hidden');
  }
})();
