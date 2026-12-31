(async function () {
  'use strict';

  var SAVE_KEY = 'gzk.jcshop.v1';
  var LOCAL_BAK_KEY = 'gzk.jcshop.v1.bak';
  var BOARD_FREE = 'jc-shop-free';
  var BOARD_DAILY_PREFIX = 'jc-shop-daily-';
  var DAYS_PER_RUN = 7;
  var DAILY_MAX_RUNS = 3;
  var RUSH_DURATION_SEC = 18;
  var MAX_PER_SHELF = 30;

  var TIERS = {
    easy: {
      id: 'easy',
      name: '江岸初夏',
      startCash: 360,
      startRep: 55,
      flowMult: 1.0,
      tipMult: 1.0,
      vipTimeSec: 4.8,
      hint: '江岸初夏（7天经营）：东湖樱风与晴浪交替，节奏舒爽。结业总资产达 ¥1,600 解锁「火炉盛夏」！'
    },
    medium: {
      id: 'medium',
      name: '火炉盛夏',
      startCash: 420,
      startRep: 58,
      flowMult: 1.22,
      tipMult: 1.25,
      vipTimeSec: 4.2,
      unlockText: '单局结业总资产达 ¥1,600 即可解锁「火炉盛夏」！',
      hint: '火炉盛夏（7天高潮）：热浪客流暴涨、小费+25%。结业总资产达 ¥3,200 解锁「灯光夜市」！'
    },
    hard: {
      id: 'hard',
      name: '灯光夜市',
      startCash: 500,
      startRep: 60,
      flowMult: 1.4,
      tipMult: 1.5,
      vipTimeSec: 3.6,
      unlockText: '在「火炉盛夏」单局结业总资产达 ¥3,200 即可解锁「灯光夜市」！',
      hint: '灯光夜市（高客流高收益）：两江四岸灯光秀连场，鸭脖小龙虾蒜鸟齐发，小费+50%！'
    }
  };

  var SHOP_LEVELS = [
    { lv: 1, name: '凌波门小摊',   shelves: 4, expandCost: 420, flowBonus: 1.0,  assetVal: 0 },
    { lv: 2, name: '江滩红砖屋',   shelves: 6, expandCost: 900, flowBonus: 1.18, assetVal: 340 },
    { lv: 3, name: '两江观景小楼', shelves: 8, expandCost: 0,   flowBonus: 1.36, assetVal: 1020 }
  ];

  var GOODS = [
    { id: 'xianhuoji',  emoji: '🥤', name: '老武汉咸伙计', cost: 8,  price: 18, tags: ['sunny', 'heatwave', 'sunset'], fresh: false, unlockedByDefault: true },
    { id: 'reganmian',  emoji: '🍜', name: '芝麻酱热干面', cost: 10, price: 24, tags: ['rain', 'sakura', 'all'],       fresh: true,  unlockedByDefault: true },
    { id: 'danjiu',     emoji: '🥣', name: '桂花酒酿蛋酒', cost: 11, price: 26, tags: ['rain', 'nightmarket', 'sunset'], fresh: true, unlockedByDefault: true },
    { id: 'duckneck',   emoji: '🦆', name: '精武辣鸭脖',   cost: 16, price: 36, tags: ['nightmarket', 'sunset', 'heatwave'], fresh: false, unlockedByDefault: true },
    { id: 'sunhat',     emoji: '👒', name: '汉江遮阳草帽', cost: 22, price: 48, tags: ['sunny', 'heatwave', 'sakura'], fresh: false, unlockedByDefault: true },
    { id: 'mat',        emoji: '🧺', name: '江滩野餐垫',   cost: 26, price: 56, tags: ['sunny', 'sakura', 'sunset'],   fresh: false, unlockedByDefault: true },
    { id: 'doupi',      emoji: '🟨', name: '现煎三鲜豆皮', cost: 18, price: 42, tags: ['sakura', 'rain', 'sunset'],    fresh: true,  unlockHint: '累计打烊 1 天解锁' },
    { id: 'humijiu',    emoji: '🍧', name: '冰糊米酒冰粉', cost: 23, price: 54, tags: ['sunny', 'heatwave'],           fresh: true,  unlockHint: '早币钱包达到 ¥600 解锁' },
    { id: 'crayfish',   emoji: '🦞', name: '潜江小龙虾杯', cost: 36, price: 82, tags: ['nightmarket', 'heatwave', 'sunset'], fresh: false, unlockHint: '江城口碑达到 70 解锁' },
    { id: 'polaroid',   emoji: '📸', name: '橘子海拍立得', cost: 40, price: 90, tags: ['sunset', 'sakura', 'nightmarket'], fresh: false, unlockHint: '单次营业达成 3 连击急单解锁' },
    { id: 'sakura_fan', emoji: '🪭', name: '樱花纪念折扇', cost: 30, price: 70, tags: ['sakura', 'sunny', 'nightmarket'], fresh: false, unlockHint: '在梅雨或樱花风天气打烊 1 次解锁' },
    { id: 'suanniao',   emoji: '🐤', name: '蒜鸟毛绒挂件', cost: 48, price: 112,tags: ['all'],                         fresh: false, unlockHint: '单局结业总资产达 ¥2,200 解锁' }
  ];

  var SYNERGIES = [
    { id: 'zaoke_duo',   a: 'reganmian', b: 'danjiu',   altB: 'doupi', name: '地道过早顶配', bonus: 0.18 },
    { id: 'cool_wuhan',  a: 'xianhuoji', b: 'humijiu',  name: '火炉消暑王炸', bonus: 0.15 },
    { id: 'night_feast', a: 'duckneck',  b: 'crayfish', name: '夜宵江湖双绝', bonus: 0.25 },
    { id: 'checkin_kit', a: 'polaroid',  b: 'suanniao', name: '江城伴手礼',   bonus: 0.20 }
  ];

  var WEATHERS = {
    sakura:      { id: 'sakura',      label: '🌸 东湖樱花风', tag: 'sakura',      tip: '樱吹雪逛江滩！豆皮、樱花扇、野餐垫与热干面走量好。', flow: 1.06, priceMult: 1.0 },
    sunny:       { id: 'sunny',       label: '☀️ 火炉晴浪',   tag: 'sunny',       tip: '太阳火辣辣！咸伙计、冰糊米酒、遮阳帽与野餐垫大卖！', flow: 1.15, priceMult: 1.04 },
    heatwave:    { id: 'heatwave',    label: '🔥 盛夏热浪',   tag: 'heatwave',    tip: '午后暴热！咸伙计、冰糊米酒、鸭脖与小龙虾需求暴涨！', flow: 1.24, priceMult: 1.06 },
    sunset:      { id: 'sunset',      label: '🌅 橘子海晚霞', tag: 'sunset',      tip: '江面夕阳打卡爆满！拍立得、鸭脖、蛋酒、咸伙计抢着买！', flow: 1.12, priceMult: 1.04 },
    rain:        { id: 'rain',        label: '🌦️ 江城梅雨天', tag: 'rain',        tip: '梅雨微凉，快囤热干面、桂花蛋酒与三鲜豆皮暖胃！',     flow: 0.96, priceMult: 1.05 },
    nightmarket: { id: 'nightmarket', label: '🎆 两江灯光夜市',tag: 'nightmarket', tip: '灯光秀亮灯！精武鸭脖、小龙虾杯、蒜鸟与拍立得狂吸金！', flow: 1.34, priceMult: 1.12 }
  };

  var TITLES = [
    { id: 'rookie',   name: '过早新店主' },
    { id: 'combo3',   name: '闪电递面手' },
    { id: 'stormer',  name: '梅雨屯货王' },
    { id: 'expanded', name: '江滩大老板' },
    { id: 'dailypro', name: '日榜冲浪手' },
    { id: 'rich2500', name: '江城小首富' }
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
    topSub: document.getElementById('topSub'),
    dailyLimitPill: document.getElementById('dailyLimitPill'),
    btnHome: document.getElementById('btnHome'),
    btnNewGame: document.getElementById('btnNewGame'),
    btnSound: document.getElementById('btnSound'),
    btnHelp: document.getElementById('btnHelp'),
    hudCash: document.getElementById('hudCash'),
    hudNetWorth: document.getElementById('hudNetWorth'),
    hudRep: document.getElementById('hudRep'),
    hudRepDesc: document.getElementById('hudRepDesc'),
    hudShopLv: document.getElementById('hudShopLv'),
    hudShelves: document.getElementById('hudShelves'),
    hudWeather: document.getElementById('hudWeather'),
    hudForecast: document.getElementById('hudForecast'),
    sceneCanvas: document.getElementById('sceneCanvas'),
    synergyBadge: document.getElementById('synergyBadge'),
    comboBadge: document.getElementById('comboBadge'),
    floatLayer: document.getElementById('floatLayer'),
    rushHud: document.getElementById('rushHud'),
    rushTimeLabel: document.getElementById('rushTimeLabel'),
    rushBarFill: document.getElementById('rushBarFill'),
    btnRushBoost: document.getElementById('btnRushBoost'),
    btnSpeed: document.getElementById('btnSpeed'),
    vipOrderCard: document.getElementById('vipOrderCard'),
    vipTag: document.getElementById('vipTag'),
    vipText: document.getElementById('vipText'),
    vipTimerBar: document.getElementById('vipTimerBar'),
    btnServeVip: document.getElementById('btnServeVip'),
    stockZone: document.getElementById('stockZone'),
    shelfCountLabel: document.getElementById('shelfCountLabel'),
    forecastTip: document.getElementById('forecastTip'),
    btnExpandShop: document.getElementById('btnExpandShop'),
    btnAutoStock: document.getElementById('btnAutoStock'),
    shelfGrid: document.getElementById('shelfGrid'),
    btnOpenBusiness: document.getElementById('btnOpenBusiness'),
    marketGrid: document.getElementById('marketGrid'),
    reportZone: document.getElementById('reportZone'),
    repKicker: document.getElementById('repKicker'),
    repTitle: document.getElementById('repTitle'),
    btnNextDay: document.getElementById('btnNextDay'),
    repStats: document.getElementById('repStats'),
    repUnlockNote: document.getElementById('repUnlockNote'),
    repBody: document.getElementById('repBody'),
    gameOverActions: document.getElementById('gameOverActions'),
    btnSubmitScore: document.getElementById('btnSubmitScore'),
    btnPlayAgain: document.getElementById('btnPlayAgain'),
    tierUnlockBadge: document.getElementById('tierUnlockBadge'),
    modeNote: document.getElementById('modeNote'),
    catalogCount: document.getElementById('catalogCount'),
    catalogGrid: document.getElementById('catalogGrid'),
    titleWall: document.getElementById('titleWall'),
    logList: document.getElementById('logList'),
    btnAutoSubmit: document.getElementById('btnAutoSubmit'),
    btnRefreshBoard: document.getElementById('btnRefreshBoard'),
    boardMeta: document.getElementById('boardMeta'),
    boardList: document.getElementById('boardList'),
    boardMine: document.getElementById('boardMine'),
    setupModal: document.getElementById('setupModal'),
    modalTierHint: document.getElementById('modalTierHint'),
    btnStartNew: document.getElementById('btnStartNew'),
    btnResume: document.getElementById('btnResume'),
    btnCloseSetup: document.getElementById('btnCloseSetup'),
    infoModal: document.getElementById('infoModal'),
    imKicker: document.getElementById('imKicker'),
    imTitle: document.getElementById('imTitle'),
    imBody: document.getElementById('imBody'),
    btnImOk: document.getElementById('btnImOk')
  };

  var ctx = els.sceneCanvas && els.sceneCanvas.getContext ? els.sceneCanvas.getContext('2d') : null;
  var soundOn = true;
  var platformMuted = false;
  var autoSubmit = false;
  var paused = false;
  var audioCtx = null;

  var setupCfg = { mode: 'free', tier: 'easy' };
  var progress = {
    unlockedTiers: { easy: true, medium: false, hard: false },
    unlockedGoods: {},
    titles: {},
    dailyRuns: {},
    bestFree: 0,
    bestDaily: {},
    daysCompleted: 0,
    maxCombo: 0,
    stormCleared: false
  };
  GOODS.forEach(function (g) { if (g.unlockedByDefault) progress.unlockedGoods[g.id] = true; });

  var state = null;
  var stockNotice = '';
  var rush = null;
  var speedMult = 1;
  var animT = 0;
  var walkers = [];
  var lastFrameMs = 0;

  function todayKey() {
    var d = new Date();
    return d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
  }

  function hashString(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function sampleSeed(a) {
    var t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  }

  function mulberry32(a) {
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      return sampleSeed(a);
    };
  }

  // Persist only the cursor, never a function. Scenery uses a separate stream.
  function rushRandom() {
    rush.seed = (rush.seed + 0x6D2B79F5) | 0;
    return sampleSeed(rush.seed);
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (ch) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
    });
  }

  function fmtMoney(n) { return '¥' + Math.round(n).toLocaleString('zh-CN'); }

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

  function sfxCoin() { tone(680, 0.06, 'sine', 0.035, 0); tone(980, 0.09, 'sine', 0.035, 0.05); }
  function sfxBell() { tone(1046, 0.14, 'triangle', 0.04, 0); tone(1318, 0.18, 'triangle', 0.035, 0.07); }
  function sfxMiss() { tone(210, 0.14, 'sawtooth', 0.025, 0); }
  function sfxWin() {
    tone(523, 0.08, 'sine', 0.04, 0);
    tone(659, 0.08, 'sine', 0.04, 0.08);
    tone(784, 0.12, 'sine', 0.04, 0.16);
    tone(1046, 0.22, 'sine', 0.045, 0.25);
  }

  function getGoodsById(id) {
    for (var i = 0; i < GOODS.length; i++) if (GOODS[i].id === id) return GOODS[i];
    return null;
  }

  function getShopLvlCfg(lv) {
    return SHOP_LEVELS[Math.max(0, Math.min(SHOP_LEVELS.length - 1, (lv || 1) - 1))];
  }

  function getTierCfg(tid) {
    return TIERS[tid || (state && state.tier) || setupCfg.tier || 'easy'] || TIERS.easy;
  }

  function buildDaySchedule(mode, tier, daySeedKey) {
    var rng = mode === 'daily'
      ? mulberry32(hashString('jcshop:' + daySeedKey + ':' + tier))
      : Math.random;
    var weatherKeys = tier === 'hard'
      ? ['sakura', 'sunny', 'heatwave', 'sunset', 'rain', 'nightmarket', 'nightmarket']
      : (tier === 'medium'
        ? ['sakura', 'sunny', 'heatwave', 'sunset', 'rain', 'nightmarket']
        : ['sakura', 'sunny', 'sunny', 'sunset', 'rain', 'heatwave']);
    var days = [];
    for (var d = 1; d <= DAYS_PER_RUN; d++) {
      var wId = (d === DAYS_PER_RUN && tier !== 'easy')
        ? 'nightmarket'
        : weatherKeys[Math.floor(rng() * weatherKeys.length)];
      var discIdx = Math.floor(rng() * GOODS.length);
      days.push({
        day: d,
        weather: wId,
        discountId: GOODS[discIdx].id,
        seedVal: Math.floor(rng() * 1e9)
      });
    }
    return days;
  }

  function createRun(cfg) {
    var tier = (cfg.tier && TIERS[cfg.tier]) ? cfg.tier : 'easy';
    var mode = cfg.mode === 'daily' ? 'daily' : 'free';
    var tcfg = getTierCfg(tier);
    var tKey = todayKey();
    stockNotice = '';
    return {
      v: 1,
      mode: mode,
      tier: tier,
      dateKey: tKey,
      day: 1,
      phase: 'STOCK',
      reserve: true,
      cash: tcfg.startCash,
      rep: tcfg.startRep,
      shopLv: 1,
      shelves: [],
      schedule: buildDaySchedule(mode, tier, tKey),
      lastReport: null,
      submitted: false,
      logs: ['[' + tcfg.name + '] 第 1 天汉正早市开市！看着江城气象进货吧。']
    };
  }

  function activeDayInfo() {
    if (!state || !state.schedule) return { weather: 'sakura', discountId: 'xianhuoji' };
    return state.schedule[Math.min(state.schedule.length - 1, Math.max(0, state.day - 1))];
  }

  function activeWeather() {
    return WEATHERS[activeDayInfo().weather] || WEATHERS.sakura;
  }

  function getActiveSynergies() {
    if (!state) return [];
    var stockedIds = {};
    state.shelves.forEach(function (s) { if (s.qty > 0) stockedIds[s.id] = true; });
    var active = [];
    SYNERGIES.forEach(function (syn) {
      var hasA = !!stockedIds[syn.a];
      var hasB = !!stockedIds[syn.b] || (syn.altB && !!stockedIds[syn.altB]);
      if (hasA && hasB) active.push(syn);
    });
    return active;
  }

  function synergyBonusMult() {
    var mult = 1.0;
    getActiveSynergies().forEach(function (s) { mult += s.bonus; });
    return mult;
  }

  function shelfStockValue() {
    if (!state) return 0;
    var sum = 0;
    state.shelves.forEach(function (s) {
      var g = getGoodsById(s.id);
      if (g) sum += s.qty * g.cost;
    });
    return Math.round(sum);
  }

  function computeNetWorth() {
    if (!state) return 0;
    var slv = getShopLvlCfg(state.shopLv);
    return Math.round(state.cash + shelfStockValue() + slv.assetVal + state.rep * 5);
  }

  function goodsCostToday(g) {
    return activeDayInfo().discountId === g.id ? Math.max(4, Math.round(g.cost * 0.75)) : g.cost;
  }

  function goodsSellPriceToday(g) {
    var w = activeWeather();
    var repBoost = 1 + Math.max(0, state.rep - 50) * 0.004;
    return Math.round(g.price * w.priceMult * repBoost * synergyBonusMult());
  }

  function goodsMatchesWeather(g, weatherId) {
    return g.tags.indexOf('all') >= 0 || g.tags.indexOf(weatherId) >= 0;
  }

  function remainingDailyRuns() {
    return Math.max(0, DAILY_MAX_RUNS - (Number(progress.dailyRuns[todayKey()]) || 0));
  }

  function checkAndApplyUnlocks(extras) {
    extras = extras || {};
    var unlockedNew = [];
    var nw = state ? computeNetWorth() : 0;

    if (!progress.titles.rookie && state) {
      progress.titles.rookie = true;
      unlockedNew.push('称号「过早新店主」');
    }
    if (progress.daysCompleted >= 1 && !progress.unlockedGoods.doupi) {
      progress.unlockedGoods.doupi = true;
      unlockedNew.push('新货品「现煎三鲜豆皮」');
    }
    if (state && state.cash >= 600 && !progress.unlockedGoods.humijiu) {
      progress.unlockedGoods.humijiu = true;
      unlockedNew.push('新货品「冰糊米酒冰粉」');
    }
    if (state && state.rep >= 70 && !progress.unlockedGoods.crayfish) {
      progress.unlockedGoods.crayfish = true;
      unlockedNew.push('新货品「潜江小龙虾杯」');
    }
    if (progress.maxCombo >= 3 && !progress.unlockedGoods.polaroid) {
      progress.unlockedGoods.polaroid = true;
      progress.titles.combo3 = true;
      unlockedNew.push('新货品「橘子海拍立得」与称号「闪电递面手」');
    }
    if (progress.stormCleared && !progress.unlockedGoods.sakura_fan) {
      progress.unlockedGoods.sakura_fan = true;
      progress.titles.stormer = true;
      unlockedNew.push('新货品「樱花纪念折扇」与称号「梅雨屯货王」');
    }
    if (state && state.shopLv >= 3 && !progress.titles.expanded) {
      progress.titles.expanded = true;
      unlockedNew.push('称号「江滩大老板」');
    }
    if (extras.gameOver) {
      if (nw >= 2200 && !progress.unlockedGoods.suanniao) {
        progress.unlockedGoods.suanniao = true;
        unlockedNew.push('新货品「蒜鸟毛绒挂件」');
      }
      if (nw >= 2500 && !progress.titles.rich2500) {
        progress.titles.rich2500 = true;
        unlockedNew.push('称号「江城小首富」');
      }
      if (state.mode === 'daily' && !progress.titles.dailypro) {
        progress.titles.dailypro = true;
        unlockedNew.push('称号「日榜冲浪手」');
      }
      if (nw >= 1600 && !progress.unlockedTiers.medium) {
        progress.unlockedTiers.medium = true;
        unlockedNew.push('新季候「火炉盛夏」');
      }
      if (state.tier === 'medium' && nw >= 3200 && !progress.unlockedTiers.hard) {
        progress.unlockedTiers.hard = true;
        unlockedNew.push('新季候「灯光夜市」');
      }
    }
    return unlockedNew;
  }

  function safeParse(raw) {
    if (!raw) return null;
    if (typeof raw === 'string') {
      try { return JSON.parse(raw); } catch (_) { return null; }
    }
    return typeof raw === 'object' ? raw : null;
  }

  function mergeProgress(a, b) {
    var out = {
      unlockedTiers: { easy: true, medium: false, hard: false },
      unlockedGoods: {},
      titles: {},
      dailyRuns: {},
      bestFree: 0,
      bestDaily: {},
      daysCompleted: 0,
      maxCombo: 0,
      stormCleared: false
    };
    GOODS.forEach(function (g) { if (g.unlockedByDefault) out.unlockedGoods[g.id] = true; });
    [a, b].forEach(function (src) {
      if (!src) return;
      if (src.unlockedTiers) {
        if (src.unlockedTiers.medium) out.unlockedTiers.medium = true;
        if (src.unlockedTiers.hard) out.unlockedTiers.hard = true;
      }
      Object.keys(src.unlockedGoods || {}).forEach(function (k) { if (src.unlockedGoods[k]) out.unlockedGoods[k] = true; });
      Object.keys(src.titles || {}).forEach(function (k) { if (src.titles[k]) out.titles[k] = true; });
      Object.keys(src.dailyRuns || {}).forEach(function (k) {
        out.dailyRuns[k] = Math.max(out.dailyRuns[k] || 0, Number(src.dailyRuns[k]) || 0);
      });
      Object.keys(src.bestDaily || {}).forEach(function (k) {
        out.bestDaily[k] = Math.max(out.bestDaily[k] || 0, Number(src.bestDaily[k]) || 0);
      });
      out.bestFree = Math.max(out.bestFree, Number(src.bestFree) || 0);
      out.daysCompleted = Math.max(out.daysCompleted, Number(src.daysCompleted) || 0);
      out.maxCombo = Math.max(out.maxCombo, Number(src.maxCombo) || 0);
      out.stormCleared = out.stormCleared || !!src.stormCleared;
    });
    return out;
  }

  function pickLatestSaved(sdkSaved, bakSaved) {
    var a = safeParse(sdkSaved);
    var b = safeParse(bakSaved);
    if (!a && !b) return null;
    var prog = mergeProgress(a && a.progress, b && b.progress);
    if (!a) { b.progress = prog; return b; }
    if (!b) { a.progress = prog; return a; }
    var chosen = (Number(b.savedAt) || 0) > (Number(a.savedAt) || 0) ? b : a;
    chosen.progress = prog;
    return chosen;
  }

  function saveState() {
    var payload = {
      run: (!state || state.phase === 'GAME_OVER') ? null : state,
      shift: rush,
      progress: progress,
      setupCfg: setupCfg,
      settings: { soundOn: soundOn, autoSubmit: autoSubmit },
      savedAt: Date.now()
    };
    try { localStorage.setItem(LOCAL_BAK_KEY, JSON.stringify(payload)); } catch (_) {}
    try { Promise.resolve(sdk.storage.set(SAVE_KEY, payload)).catch(function () {}); } catch (_) {}
  }

  function addLog(text) {
    if (!state) return;
    state.logs.unshift(text);
    if (state.logs.length > 26) state.logs.length = 26;
  }

  function addFloatText(text, color) {
    if (!els.floatLayer) return;
    var span = document.createElement('span');
    span.className = 'float-num';
    span.textContent = text;
    span.style.left = (42 + Math.round((Math.random() - 0.5) * 28)) + '%';
    span.style.top = (45 + Math.round((Math.random() - 0.5) * 18)) + '%';
    if (color) span.style.color = color;
    els.floatLayer.appendChild(span);
    setTimeout(function () { if (span.parentNode) span.parentNode.removeChild(span); }, 1050);
  }

  function buyGoods(goodsId, count) {
    if (!state || state.phase !== 'STOCK') return false;
    var g = getGoodsById(goodsId);
    if (!g || !progress.unlockedGoods[goodsId]) return false;
    var unitCost = goodsCostToday(g);
    var maxAfford = Math.floor(state.cash / unitCost);
    var n = Math.min(count, maxAfford);
    if (n <= 0) {
      stockNotice = '早币不足！可点上方货架「清空/-1退」回笼早币，或直接开门迎客。';
      sfxMiss();
      renderShelvesAndMarket();
      return false;
    }

    var slv = getShopLvlCfg(state.shopLv);
    var slot = null;
    for (var i = 0; i < state.shelves.length; i++) {
      if (state.shelves[i].id === goodsId && state.shelves[i].qty < MAX_PER_SHELF) {
        slot = state.shelves[i];
        break;
      }
    }
    if (!slot) {
      if (state.shelves.length >= slv.shelves) {
        stockNotice = '货架已满（' + slv.shelves + '/' + slv.shelves + ' 格）！请先在上方货架点「清空」腾出空架，或点「扩建门店」增加货架。';
        addFloatText('货架已满!', '#ff8566');
        addLog('货架已满（' + slv.shelves + '/' + slv.shelves + ' 格），请清空一个货架或扩建门店再进「' + g.name + '」。');
        sfxMiss();
        renderShelvesAndMarket();
        return false;
      }
      slot = { id: goodsId, qty: 0 };
      state.shelves.push(slot);
    }
    var room = MAX_PER_SHELF - slot.qty;
    var take = Math.min(n, room);
    if (take <= 0) {
      stockNotice = '「' + g.name + '」当前货架已堆满 ' + MAX_PER_SHELF + ' 件！';
      sfxMiss();
      renderShelvesAndMarket();
      return false;
    }

    stockNotice = '';
    slot.qty += take;
    state.cash -= take * unitCost;
    sfxCoin();
    saveState();
    renderAll();
    return true;
  }

  function returnShelfItem(index, count) {
    if (!state || state.phase !== 'STOCK') return;
    var slot = state.shelves[index];
    if (!slot || slot.qty <= 0) return;
    var g = getGoodsById(slot.id);
    var take = Math.min(slot.qty, count);
    var refund = Math.round(take * goodsCostToday(g) * 0.8);
    slot.qty -= take;
    state.cash += refund;
    if (slot.qty <= 0) state.shelves.splice(index, 1);
    stockNotice = '';
    sfxCoin();
    saveState();
    renderAll();
  }

  function canExpand(level) {
    var reserve = state.shelves.length ? 0 : goodsCostToday(GOODS[0]);
    return level.expandCost > 0 && state.cash >= level.expandCost + reserve;
  }

  function expandShop() {
    if (!state || state.phase !== 'STOCK') return false;
    var slv = getShopLvlCfg(state.shopLv);
    if (!canExpand(slv)) return false;
    state.cash -= slv.expandCost;
    state.shopLv += 1;
    stockNotice = '';
    var nextCfg = getShopLvlCfg(state.shopLv);
    addLog('门店扩建为「Lv' + nextCfg.lv + ' ' + nextCfg.name + '」（' + nextCfg.shelves + ' 格货架）！');
    checkAndApplyUnlocks();
    sfxWin();
    saveState();
    renderAll();
    return true;
  }

  function autoStockRecommended() {
    if (!state || state.phase !== 'STOCK') return;
    var w = activeWeather();
    var budget = Math.floor(state.cash * 0.78);
    var slv = getShopLvlCfg(state.shopLv);
    var candidates = GOODS.filter(function (g) { return !!progress.unlockedGoods[g.id]; });
    candidates.sort(function (a, b) {
      var ma = goodsMatchesWeather(a, w.tag) ? 1 : 0;
      var mb = goodsMatchesWeather(b, w.tag) ? 1 : 0;
      if (ma !== mb) return mb - ma;
      return (b.price - goodsCostToday(b)) - (a.price - goodsCostToday(a));
    });
    // Always give the player a route through all three service periods on a fresh day.
    var core = mealPlan().flatMap(function (meal) { return meal.ids; });
    var chosen = Array.from(new Set(core.concat(candidates.map(function (g) { return g.id; }))))
      .slice(0, slv.shelves).map(getGoodsById);
    var added = 0;
    for (var round = 0; round < 5 && budget > 0; round++) {
      var spentAny = false;
      for (var i = 0; i < chosen.length; i++) {
        var g = chosen[i];
        var c = goodsCostToday(g);
        if (state.shelves.length >= slv.shelves && !state.shelves.some(function (s) { return s.id === g.id && s.qty < MAX_PER_SHELF; })) continue;
        if (budget >= c * 2 && buyGoods(g.id, 2)) {
          budget -= c * 2;
          added += 2;
          spentAny = true;
        }
      }
      if (!spentAny) break;
    }
    if (!added && !state.shelves.length && state.cash >= goodsCostToday(GOODS[0])) {
      buyGoods(GOODS[0].id, 1);
      added = 1;
    }
    if (added > 0) addLog('智能配货完成，重点补入了适配「' + w.label + '」的汉味热销品！');
  }

  var menuBar = document.getElementById('menuBar');
  var mealList = document.getElementById('setMeals');
  var reserveToggle = document.getElementById('reserveToggle');

  function mealPlan() {
    var rainy = activeWeather().id === 'rain';
    return [
      { label: '过早', names: '热干面 ＋ 蛋酒', ids: ['reganmian', 'danjiu'] },
      rainy
        ? { label: '午市', names: '热干面 ＋ 鸭脖', ids: ['reganmian', 'duckneck'] }
        : { label: '午市', names: '热干面 ＋ 咸伙计', ids: ['reganmian', 'xianhuoji'] },
      { label: '夜宵', names: '鸭脖 ＋ 咸伙计', ids: ['duckneck', 'xianhuoji'] }
    ];
  }

  function period() { return Math.min(2, Math.floor(rush.elapsed / (rush.duration / 3))); }
  function stockOf(id) {
    return state.shelves.reduce(function (n, s) { return n + (s.id === id ? s.qty : 0); }, 0);
  }
  function reserved(id) {
    if (!rush || state.reserve === false) return 0;
    return mealPlan().filter(function (meal, i) {
      return i >= period() && !rush.served[i] && meal.ids.includes(id) && meal.ids.every(stockOf);
    }).length;
  }
  function mealPrice(meal) {
    return meal.ids.reduce(function (sum, id) { return sum + goodsCostToday(getGoodsById(id)); }, 0);
  }
  function takeMeal(index) {
    var meal = mealPlan()[index];
    if (state.phase === 'STOCK') {
      var slots = meal.ids.filter(function (id) {
        return !state.shelves.some(function (s) { return s.id === id && s.qty < MAX_PER_SHELF; });
      }).length;
      if (slots + state.shelves.length > getShopLvlCfg(state.shopLv).shelves || state.cash < mealPrice(meal)) {
        stockNotice = '这份套餐还缺空架或早币，可先清空一格再补货。';
        renderShelvesAndMarket();
        sfxMiss();
        return;
      }
      meal.ids.forEach(function (id) { buyGoods(id, 1); });
      return;
    }
    if (!rush || period() !== index || rush.served[index] || !meal.ids.every(stockOf)) return;
    rush.chain = rush.served[index - 1] ? rush.chain + 1 : 1;
    rush.bestChain = Math.max(rush.chain, rush.bestChain);
    var base = meal.ids.reduce(function (total, id) { return total + goodsSellPriceToday(getGoodsById(id)); }, 0);
    var price = Math.round(base * (1 + rush.chain * .15));
    meal.ids.forEach(function (id) {
      state.shelves.find(function (s) { return s.id === id && s.qty > 0; }).qty--;
    });
    state.shelves = state.shelves.filter(function (s) { return s.qty > 0; });
    state.cash += price;
    rush.revenue += price;
    rush.soldCount += 2;
    rush.mealPremium += price - base;
    rush.served[index] = true;
    addLog(meal.label + '套餐出餐，连单 ×' + rush.chain + '，收入 ' + fmtMoney(price));
    addFloatText('连单 ×' + rush.chain + '  +' + fmtMoney(price), '#ffe599');
    spawnWalker('✦', '好吃');
    sfxCoin();
    saveState();
    renderAll();
  }

  function updateMeals() {
    var open = !!rush;
    menuBar.classList.toggle('hidden', !open && state.phase !== 'STOCK');
    if (!open && state.phase !== 'STOCK') return;
    var current = open ? period() : -1;
    reserveToggle.setAttribute('aria-pressed', state.reserve !== false ? 'true' : 'false');
    reserveToggle.textContent = state.reserve !== false ? '已留货' : '不留货';
    document.getElementById('menuNote').textContent = open
      ? '每段可出一单 · 连续出餐加价 15% 至 45%'
      : '点套餐备一份 · 开店后分时出餐';

    mealPlan().forEach(function (item, i) {
      var served = open && rush.served[i];
      var active = open && i === current && !served;
      var available = item.ids.every(stockOf);
      var btn = mealList.children[i];
      if (!btn) {
        btn = document.createElement('button');
        btn.type = 'button';
        btn.addEventListener('click', function () { takeMeal(i); });
        mealList.appendChild(btn);
      }
      btn.className = 'meal' + (active ? ' due' : '') + (served ? ' sent' : '');
      btn.disabled = open && (!active || !available);
      var label = !open ? '备货 ' + fmtMoney(mealPrice(item))
        : served ? '已出餐' : i < current ? '已错过' : !available ? '缺货' : i > current ? '待开市' : '立即出餐';
      btn.innerHTML = '<strong>' + item.label + '</strong><span>' + item.names + '</span><b>' + label + '</b>';
    });
    if (open) rush.activePeriod = current;
  }

  reserveToggle.addEventListener('click', function () {
    state.reserve = state.reserve === false;
    addFloatText(state.reserve ? '套餐优先，余货散卖' : '库存全部参与散卖', '#fff');
    updateMeals();
    saveState();
  });

  function spawnWalker(emoji, label) {
    walkers.push({
      x: Math.random() < 0.5 ? -20 : 860,
      vx: Math.random() < 0.5 ? 1 : -1,
      dir: 0,
      targetX: 290 + Math.random() * 250,
      stay: 1.4 + Math.random() * 1.4,
      emoji: emoji || '🙂',
      bubble: label || '',
      hue: Math.floor(Math.random() * 360)
    });
    var w = walkers[walkers.length - 1];
    w.dir = w.x < 420 ? 1 : -1;
    if (walkers.length > 9) walkers.shift();
  }

  function pickCustomerGoods() {
    var w = activeWeather();
    var pool = [];
    state.shelves.forEach(function (s, idx) {
      if (s.qty <= 0 || stockOf(s.id) <= reserved(s.id)) return;
      var g = getGoodsById(s.id);
      if (!g) return;
      var weight = goodsMatchesWeather(g, w.tag) ? 3 : 1;
      for (var k = 0; k < weight; k++) pool.push(idx);
    });
    if (!pool.length) return -1;
    return pool[Math.floor(rushRandom() * pool.length)];
  }

  function startBusinessRush() {
    if (!state || state.phase !== 'STOCK') return;
    if (!state.shelves.some(function (s) { return s.qty > 0; })) {
      addLog('货架还是空的，至少进一件货再开张吧！');
      renderAll();
      return;
    }
    if (state.mode === 'daily' && state.day === 1 && !state._dailyCounted) {
      state._dailyCounted = true;
      progress.dailyRuns[todayKey()] = (progress.dailyRuns[todayKey()] || 0) + 1;
    }

    state.phase = 'OPEN';
    stockNotice = '';
    var tcfg = getTierCfg();
    var w = activeWeather();
    var slv = getShopLvlCfg(state.shopLv);


    rush = {
      elapsed: 0,
      duration: RUSH_DURATION_SEC,
      nextCustIn: 0.4,
      nextVipIn: 2.6,
      boostLeft: 0,
      boostCooldown: 0,
      combo: 0,
      bestCombo: 0,
      revenue: 0,
      tips: 0,
      soldCount: 0,
      vipServed: 0,
      vipMissed: 0,
      repDelta: 0,
      vip: null,
      flowRate: tcfg.flowMult * w.flow * slv.flowBonus,
      seed: activeDayInfo().seedVal + state.day * 31,
      served: [false, false, false], chain: 0, bestChain: 0, mealPremium: 0,
      openingSets: getActiveSynergies().map(function (s) { return s.name; })
    };
    window.scrollTo(0, 0);
    walkers = [];
    sfxBell();
    addLog('第 ' + state.day + ' 天开门迎客！今日气象：' + w.label);
    saveState();
    renderAll();
  }

  function spawnVipOrder() {
    if (!rush || rush.vip) return;
    var idx = pickCustomerGoods();
    if (idx < 0) return;
    var slot = state.shelves[idx];
    var g = getGoodsById(slot.id);
    var qtyNeed = Math.min(slot.qty, stockOf(g.id) - reserved(g.id)) >= 2 && rushRandom() < 0.4 ? 2 : 1;
    var tcfg = getTierCfg();
    var guests = ['东湖骑友', '晨泳大爷', '轮渡摄影党', '光谷打工人', '来汉游客'];
    var guest = guests[Math.floor(rushRandom() * guests.length)];
    var tipBase = Math.round(g.price * 0.45 * qtyNeed * tcfg.tipMult);
    rush.vip = {
      guest: guest,
      goodsId: g.id,
      goodsName: g.name,
      emoji: g.emoji,
      qty: qtyNeed,
      tip: tipBase,
      timeLeft: tcfg.vipTimeSec,
      maxTime: tcfg.vipTimeSec
    };
    sfxBell();
    renderRushOnly();
  }

  function serveVipOrder() {
    if (!state || state.phase !== 'OPEN' || !rush || !rush.vip) return false;
    var v = rush.vip;
    var slotIdx = -1;
    for (var i = 0; i < state.shelves.length; i++) {
      if (state.shelves[i].id === v.goodsId && state.shelves[i].qty > 0) {
        slotIdx = i; break;
      }
    }
    var g = getGoodsById(v.goodsId);
    if (slotIdx < 0 || stockOf(g.id) - reserved(g.id) < v.qty) {
      rush.combo = 0;
      rush.vip = null;
      rush.repDelta -= 1;
      state.rep = Math.max(10, state.rep - 1);
      sfxMiss();
      addFloatText('断货了!', '#ff8566');
      renderAll();
      return false;
    }

    var soldQty = v.qty;
    var remain = soldQty;
    state.shelves.forEach(function (s) {
      if (s.id !== g.id || !remain) return;
      var n = Math.min(s.qty, remain);
      s.qty -= n;
      remain -= n;
    });
    state.shelves = state.shelves.filter(function (s) { return s.qty > 0; });

    rush.combo += 1;
    rush.bestCombo = Math.max(rush.bestCombo, rush.combo);
    progress.maxCombo = Math.max(progress.maxCombo || 0, rush.combo);
    var comboMult = 1 + Math.min(1.5, (rush.combo - 1) * 0.25);
    var earned = goodsSellPriceToday(g) * soldQty;
    var tip = Math.round(v.tip * comboMult);
    state.cash += earned + tip;
    rush.revenue += earned;
    rush.tips += tip;
    rush.soldCount += soldQty;
    rush.vipServed += 1;
    rush.repDelta += 2;
    state.rep = Math.min(100, state.rep + 2);
    rush.vip = null;

    spawnWalker(g.emoji, '地道!');
    addFloatText('+' + fmtMoney(earned + tip) + ' 连击×' + rush.combo, '#ffe074');
    sfxCoin();
    renderAll();
    return true;
  }

  function triggerRushBoost() {
    if (!rush || rush.boostCooldown > 0) return;
    rush.boostLeft = 4.5;
    rush.boostCooldown = 9.0;
    sfxBell();
    addFloatText('🔔 客流翻倍!', '#7ef2dc');
    renderRushOnly();
  }

  function stepRush(dt) {
    if (!state || state.phase !== 'OPEN' || !rush) return;
    var effDt = dt * speedMult;
    rush.elapsed += effDt;
    if (period() !== rush.activePeriod) updateMeals();
    if (rush.boostLeft > 0) rush.boostLeft = Math.max(0, rush.boostLeft - effDt);
    if (rush.boostCooldown > 0) rush.boostCooldown = Math.max(0, rush.boostCooldown - effDt);

    var boostMult = rush.boostLeft > 0 ? 1.85 : 1.0;
    rush.nextCustIn -= effDt * rush.flowRate * boostMult;
    if (rush.nextCustIn <= 0) {
      rush.nextCustIn = 0.82 + rushRandom() * 0.55;
      var idx = pickCustomerGoods();
      if (idx >= 0) {
        var slot = state.shelves[idx];
        var g = getGoodsById(slot.id);
        slot.qty -= 1;
        if (slot.qty <= 0) state.shelves.splice(idx, 1);
        var price = goodsSellPriceToday(g);
        state.cash += price;
        rush.revenue += price;
        rush.soldCount += 1;
        spawnWalker(g.emoji, g.emoji);
        addFloatText('+' + fmtMoney(price), '#ffffff');
        sfxCoin();
        renderHudOnly();
        renderShelvesAndMarket();
        updateMeals();
      } else {
        spawnWalker('💭', state.shelves.length ? '留货中' : '卖空啦');
      }
    }

    if (rush.vip) {
      rush.vip.timeLeft -= effDt;
      if (rush.vip.timeLeft <= 0) {
        rush.vip = null;
        rush.combo = 0;
        rush.vipMissed += 1;
        rush.repDelta -= 1;
        state.rep = Math.max(10, state.rep - 1);
        sfxMiss();
      }
    } else {
      rush.nextVipIn -= effDt;
      if (rush.nextVipIn <= 0 && rush.elapsed < rush.duration - 2.2) {
        rush.nextVipIn = 3.2 + rushRandom() * 1.4;
        spawnVipOrder();
      }
    }

    if (rush.elapsed >= rush.duration) {
      finishBusinessDay();
      return;
    }
    renderRushOnly();
  }

  function finishBusinessDay() {
    if (!state || !rush) return;
    var r = rush;
    rush = null;

    var w = activeWeather();
    if (w.id === 'rain' || w.id === 'sakura') progress.stormCleared = true;
    progress.daysCompleted = (progress.daysCompleted || 0) + 1;

    var clearedQty = 0;
    var salvagedCash = 0;
    var keptShelves = [];
    state.shelves.forEach(function (s) {
      var g = getGoodsById(s.id);
      if (g && g.fresh && s.qty > 0) {
        clearedQty += s.qty;
        salvagedCash += Math.round(s.qty * g.cost * 0.6);
      } else if (s.qty > 0) {
        keptShelves.push(s);
      }
    });
    state.shelves = keptShelves;
    state.cash += salvagedCash;

    var isFinalDay = state.day >= DAYS_PER_RUN;
    var newUnlocks = checkAndApplyUnlocks({ gameOver: isFinalDay });
    var nw = computeNetWorth();

    if (isFinalDay) {
      if (state.mode === 'daily') {
        progress.bestDaily[state.dateKey] = Math.max(progress.bestDaily[state.dateKey] || 0, nw);
      } else {
        progress.bestFree = Math.max(progress.bestFree || 0, nw);
      }
    }

    state.lastReport = {
      day: state.day,
      weather: w.label,
      soldCount: r.soldCount,
      revenue: r.revenue,
      tips: r.tips,
      bestCombo: r.bestCombo,
      repDelta: r.repDelta,
      clearedQty: clearedQty,
      salvagedCash: salvagedCash,
      synergies: r.openingSets,
      mealPremium: r.mealPremium,
      bestChain: r.bestChain,
      unlocks: newUnlocks,
      finalNetWorth: nw
    };

    state.phase = isFinalDay ? 'GAME_OVER' : 'REPORT';
    addLog('第 ' + state.day + ' 天收摊：售出 ' + r.soldCount + ' 件，营收 ' + fmtMoney(r.revenue + r.tips) + (newUnlocks.length ? (' · 解锁' + newUnlocks.join('、')) : ''));
    sfxWin();
    saveState();
    renderAll();

    if (isFinalDay && autoSubmit) submitCurrentScore(true);
  }

  function advanceToNextDay() {
    if (!state || state.phase !== 'REPORT') return;
    state.day += 1;
    state.phase = 'STOCK';
    stockNotice = '';
    var w = activeWeather();
    addLog('第 ' + state.day + ' 天早市：' + w.label + ' — ' + w.tip);
    saveState();
    renderAll();
  }

  function currentBoardId() {
    var m = (state && state.mode) || setupCfg.mode || 'free';
    return m === 'daily' ? (BOARD_DAILY_PREFIX + todayKey()) : BOARD_FREE;
  }

  async function refreshLeaderboard() {
    var m = (state && state.mode) || setupCfg.mode || 'free';
    els.boardMeta.textContent = m === 'daily'
      ? ('每日同种日限榜 · ' + todayKey() + ' · 7天总资产')
      : '江城自由经营总榜 · 7天结业总资产';
    try {
      var data = await sdk.scores.list({ boardId: currentBoardId(), verified: false, limit: 10 });
      renderBoardRows((data && data.items) || [], '');
    } catch (_) {
      var local = m === 'daily' ? (progress.bestDaily[todayKey()] || 0) : (progress.bestFree || 0);
      renderBoardRows(local ? [{ rank: 1, displayName: '我（本地）', score: local, isMe: true }] : [], '离线预览（上线后接入全站榜）');
    }
  }

  function renderBoardRows(items, mineTxt) {
    els.boardList.innerHTML = '';
    if (!items || !items.length) {
      var li = document.createElement('li');
      li.textContent = '暂无上榜纪录，7天结业快来抢占江城首富！';
      els.boardList.appendChild(li);
    } else {
      items.forEach(function (it, idx) {
        var li = document.createElement('li');
        if (it.isMe) li.className = 'me';
        li.innerHTML = '<span>' + escapeHtml(String(it.rank || (idx + 1))) + '. ' + escapeHtml(it.displayName || it.name || '店主') + '</span><b>' + escapeHtml(fmtMoney(it.score || 0)) + '</b>';
        els.boardList.appendChild(li);
      });
    }
    els.boardMine.textContent = mineTxt || '';
  }

  async function submitCurrentScore(isAuto) {
    if (!state || state.phase !== 'GAME_OVER' || state.submitted) return;
    var scoreVal = computeNetWorth();
    els.btnSubmitScore.disabled = true;
    try {
      var me = await sdk.scores.me();
      if (!me.loggedIn) {
        els.btnSubmitScore.disabled = false;
        els.btnSubmitScore.textContent = isAuto ? '未登录未自动提交' : '请先登录再提交';
        return;
      }
      await sdk.scores.submit({ boardId: currentBoardId(), score: scoreVal | 0 });
      state.submitted = true;
      els.btnSubmitScore.textContent = '已提交到钱包榜';
      saveState();
      refreshLeaderboard();
    } catch (_) {
      els.btnSubmitScore.disabled = false;
      els.btnSubmitScore.textContent = '提交暂不可用';
    }
  }

  function renderHudOnly() {
    if (!state) return;
    var tcfg = getTierCfg();
    var slv = getShopLvlCfg(state.shopLv);
    var w = activeWeather();
    var phaseText = state.phase === 'STOCK' ? '备货中' : (state.phase === 'OPEN' ? '营业中' : (state.phase === 'REPORT' ? '已收摊' : '已结业'));
    els.topSub.textContent = tcfg.name + ' · ' + state.day + '/' + DAYS_PER_RUN + ' 天 · ' + phaseText;

    els.dailyLimitPill.classList.toggle('hidden', state.mode !== 'daily');
    els.dailyLimitPill.textContent = '今日 ' + remainingDailyRuns() + '/' + DAILY_MAX_RUNS;

    els.hudCash.textContent = fmtMoney(state.cash);
    els.hudNetWorth.textContent = '总资产 ' + fmtMoney(computeNetWorth());
    els.hudRep.textContent = String(state.rep);
    els.hudRepDesc.textContent = state.rep >= 75 ? '江城名店' : (state.rep >= 50 ? '街坊点赞' : '亟需稳口碑');
    els.hudShopLv.textContent = slv.name;
    els.hudShelves.textContent = slv.shelves + ' 格货架';
    els.hudWeather.textContent = w.label.split(' ').pop();
    els.hudForecast.textContent = state.day + '/' + DAYS_PER_RUN + '天 · ' + (state.mode === 'daily' ? '同种局' : '自由局');

    var syns = getActiveSynergies();
    if (syns.length) {
      els.synergyBadge.classList.add('active-syn');
      els.synergyBadge.textContent = '✨ ' + syns.map(function (s) { return s.name; }).join(' + ') + ' (+' + Math.round((synergyBonusMult() - 1) * 100) + '%)';
    } else {
      els.synergyBadge.classList.remove('active-syn');
      els.synergyBadge.textContent = '江滩 · 第 ' + state.day + ' 天';
    }

    if (rush && rush.combo >= 2) {
      els.comboBadge.classList.remove('hidden');
      els.comboBadge.textContent = '闪电连击 ×' + rush.combo;
    } else {
      els.comboBadge.classList.add('hidden');
    }
  }

  function renderRushOnly() {
    if (!state || state.phase !== 'OPEN' || !rush) {
      els.rushHud.classList.add('hidden');
      return;
    }
    els.rushHud.classList.remove('hidden');
    var remSec = Math.max(0, Math.ceil(rush.duration - rush.elapsed));
    var stageLeft = Math.ceil((period() + 1) * rush.duration / 3 - rush.elapsed);
    els.rushTimeLabel.textContent = ['过早','午市','夜宵'][period()] + ' ' + stageLeft + 's · 余 ' + remSec + 's';
    els.rushBarFill.style.transform = 'scaleX(' + Math.max(0, Math.min(1, 1 - rush.elapsed / rush.duration)) + ')';
    els.btnRushBoost.disabled = rush.boostCooldown > 0;
    els.btnRushBoost.textContent = rush.boostLeft > 0 ? '🔔 招客狂潮中' : (rush.boostCooldown > 0 ? '冷却 ' + Math.ceil(rush.boostCooldown) + 's' : '🔔 摇铃揽客');
    els.btnSpeed.textContent = speedMult + '×';

    if (rush.vip) {
      els.vipOrderCard.classList.remove('hidden');
      els.vipTag.textContent = rush.vip.guest + ' · 急单小费 +' + fmtMoney(rush.vip.tip);
      els.vipText.textContent = '急要 ' + rush.vip.emoji + '「' + rush.vip.goodsName + '」×' + rush.vip.qty;
      els.vipTimerBar.style.transform = 'scaleX(' + Math.max(0, Math.min(1, rush.vip.timeLeft / rush.vip.maxTime)) + ')';
    } else {
      els.vipOrderCard.classList.add('hidden');
    }
  }

  function renderShelvesAndMarket() {
    if (!state) return;
    var slv = getShopLvlCfg(state.shopLv);
    var w = activeWeather();
    var info = activeDayInfo();

    els.shelfCountLabel.textContent = '(' + state.shelves.length + '/' + slv.shelves + ' 格)';
    els.forecastTip.className = 'hint-line' + (stockNotice ? ' warn' : '');
    els.forecastTip.textContent = stockNotice || ('今日预判：' + w.tip);
    if (slv.expandCost > 0) {
      els.btnExpandShop.classList.remove('hidden');
      els.btnExpandShop.textContent = '扩建 ' + fmtMoney(slv.expandCost);
      els.btnExpandShop.disabled = state.phase !== 'STOCK' || !canExpand(slv);
    } else {
      els.btnExpandShop.classList.add('hidden');
    }
    els.btnAutoStock.disabled = state.phase !== 'STOCK' || state.cash < goodsCostToday(GOODS[0]);
    els.btnOpenBusiness.disabled = state.phase !== 'STOCK' || !state.shelves.some(function (s) { return s.qty > 0; });

    var synMap = {};
    getActiveSynergies().forEach(function (s) {
      synMap[s.a] = true; synMap[s.b] = true;
      if (s.altB) synMap[s.altB] = true;
    });

    els.shelfGrid.innerHTML = '';
    for (var i = 0; i < slv.shelves; i++) {
      var slot = state.shelves[i];
      var card = document.createElement('div');
      if (!slot) {
        card.className = 'shelf-slot shelf-empty';
        card.textContent = '空架 0' + (i + 1);
      } else {
        var g = getGoodsById(slot.id);
        card.className = 'shelf-slot filled' + (synMap[slot.id] ? ' synergy' : '');
        card.innerHTML =
          '<div class="shelf-top"><span>' + g.emoji + ' ' + escapeHtml(g.name) + '</span><span>' + fmtMoney(goodsSellPriceToday(g)) + '</span></div>' +
          '<div class="shelf-meta"><span>' + (g.fresh ? '当日现做' : '可留过夜') + (synMap[slot.id] ? ' · ✨套餐' : '') + '</span><b class="shelf-qty">×' + slot.qty + '</b></div>' +
          '<div class="shelf-ctrl"><div class="head-actions"></div></div>';
        if (state.phase === 'STOCK') {
          var actionsEl = card.querySelector('.head-actions');
          (function (idx, id) {
            var bMinus = document.createElement('button');
            bMinus.type = 'button';
            bMinus.className = 'mini-act';
            bMinus.textContent = '-1退';
            bMinus.addEventListener('click', function () { returnShelfItem(idx, 1); });
            var bClear = document.createElement('button');
            bClear.type = 'button';
            bClear.className = 'mini-act';
            bClear.title = '一键清退该货架（按今日进价8折退款）';
            bClear.textContent = '清空';
            bClear.addEventListener('click', function () { returnShelfItem(idx, state.shelves[idx] ? state.shelves[idx].qty : 99); });
            var bPlus = document.createElement('button');
            bPlus.type = 'button';
            bPlus.className = 'mini-act';
            bPlus.textContent = '+1';
            bPlus.addEventListener('click', function () { buyGoods(id, 1); });
            actionsEl.appendChild(bMinus);
            actionsEl.appendChild(bClear);
            actionsEl.appendChild(bPlus);
          })(i, slot.id);
        }
      }
      els.shelfGrid.appendChild(card);
    }

    var shelvesFull = state.shelves.length >= slv.shelves;
    els.marketGrid.innerHTML = '';
    GOODS.filter(function (g) { return !!progress.unlockedGoods[g.id]; }).forEach(function (g) {
      var cost = goodsCostToday(g);
      var sell = goodsSellPriceToday(g);
      var isDisc = info.discountId === g.id;
      var isHot = goodsMatchesWeather(g, w.tag);
      var hasSlot = state.shelves.some(function (s) { return s.id === g.id && s.qty < MAX_PER_SHELF; });
      var noSlot = shelvesFull && !hasSlot;
      var card = document.createElement('div');
      card.className = 'goods-card' + (isHot ? ' hot-match' : '') + (noSlot ? ' no-slot' : '');
      var tagHtml = noSlot
        ? '<span class="goods-tag">需空货架</span>'
        : (isDisc ? '<span class="goods-tag hot">75折特供</span>' : (isHot ? '<span class="goods-tag hot">天气热销</span>' : '<span class="goods-tag">' + (g.fresh ? '现做' : '耐放') + '</span>'));
      card.innerHTML =
        '<div class="goods-head"><span class="goods-name">' + g.emoji + ' ' + escapeHtml(g.name) + '</span>' + tagHtml + '</div>' +
        '<div class="goods-prices"><span>进 ¥' + cost + '</span><span>售 ¥' + sell + ' (+¥' + (sell - cost) + ')</span></div>' +
        '<div class="goods-btns"></div>';
      var btnsEl = card.querySelector('.goods-btns');
      var b1 = document.createElement('button');
      b1.type = 'button';
      b1.textContent = '+1 (' + fmtMoney(cost) + ')';
      b1.disabled = state.phase !== 'STOCK' || state.cash < cost;
      b1.addEventListener('click', function () { buyGoods(g.id, 1); });
      var b5 = document.createElement('button');
      b5.type = 'button';
      b5.className = 'secondary';
      b5.textContent = '+5 (' + fmtMoney(cost * 5) + ')';
      b5.disabled = state.phase !== 'STOCK' || state.cash < cost * 5;
      b5.addEventListener('click', function () { buyGoods(g.id, 5); });
      btnsEl.appendChild(b1);
      btnsEl.appendChild(b5);
      els.marketGrid.appendChild(card);
    });
  }

  function renderSideAndReport() {
    if (!state) return;
    var showStock = state.phase === 'STOCK' || state.phase === 'OPEN';
    els.stockZone.classList.toggle('hidden', !showStock);
    var showRep = state.phase === 'REPORT' || state.phase === 'GAME_OVER';
    els.reportZone.classList.toggle('hidden', !showRep);

    if (showRep && state.lastReport) {
      var r = state.lastReport;
      var isEnd = state.phase === 'GAME_OVER';
      els.repKicker.textContent = isEnd ? '7 天结业大清算' : '第 ' + r.day + ' 天收摊';
      els.repTitle.textContent = isEnd ? ('结业总资产 ' + fmtMoney(r.finalNetWorth)) : ('第 ' + r.day + ' 天营业日报');
      els.btnNextDay.classList.toggle('hidden', isEnd);
      els.btnNextDay.textContent = '进入第 ' + (state.day + 1) + ' 天早市';
      els.gameOverActions.classList.toggle('hidden', !isEnd);
      if (isEnd) {
        els.btnSubmitScore.disabled = !!state.submitted;
        els.btnSubmitScore.textContent = state.submitted ? '已提交到钱包榜' : ('提交钱包榜 (' + fmtMoney(computeNetWorth()) + ')');
      }
      els.repStats.innerHTML =
        '<div class="rep-stat"><span>卖出件数</span><b>' + r.soldCount + ' 件</b></div>' +
        '<div class="rep-stat"><span>营业额+小费</span><b>' + fmtMoney(r.revenue + r.tips) + '</b></div>' +
        '<div class="rep-stat"><span>最高急单连击</span><b>×' + (r.bestCombo || 0) + '</b></div>' +
        '<div class="rep-stat"><span>当前总资产</span><b>' + fmtMoney(r.finalNetWorth) + '</b></div>';
      els.repUnlockNote.classList.toggle('hidden', !(r.unlocks && r.unlocks.length));
      if (r.unlocks && r.unlocks.length) {
        els.repUnlockNote.textContent = '🎉 恭喜解锁：' + r.unlocks.join('、') + '！';
      }
      els.repBody.textContent =
        '套餐最高连单 ×' + (r.bestChain || 0) + '，加价收入 ' + fmtMoney(r.mealPremium || 0) + '\n气象：' + r.weather + (r.synergies.length ? (' · 触发套餐：' + r.synergies.join('、')) : '') +
        (r.clearedQty > 0 ? ('\n收摊现做美食（' + r.clearedQty + ' 份）按 6 折打折清仓回笼 ' + fmtMoney(r.salvagedCash) + '。') : '\n耐放商品全部留存到明天继续售卖。');
    }

    var curMode = state.mode;
    var curTier = state.tier;
    document.querySelectorAll('#modeSeg .seg').forEach(function (b) { b.classList.toggle('active', b.dataset.mode === curMode); });
    document.querySelectorAll('#modalModeSeg .seg').forEach(function (b) { b.classList.toggle('active', b.dataset.mode === setupCfg.mode); });

    var uCount = (progress.unlockedTiers.easy ? 1 : 0) + (progress.unlockedTiers.medium ? 1 : 0) + (progress.unlockedTiers.hard ? 1 : 0);
    els.tierUnlockBadge.textContent = uCount + '/3 阶';
    ['#tierSeg .seg', '#modalTierSeg .seg'].forEach(function (sel) {
      document.querySelectorAll(sel).forEach(function (b) {
        var t = b.dataset.tier;
        var ok = !!progress.unlockedTiers[t];
        var target = sel.indexOf('modal') >= 0 ? setupCfg.tier : curTier;
        b.classList.toggle('active', t === target);
        b.classList.toggle('locked', !ok);
        b.textContent = (ok ? '' : '🔒 ') + TIERS[t].name;
      });
    });
    if (els.modalTierHint) els.modalTierHint.textContent = (TIERS[setupCfg.tier] || TIERS.easy).hint;

    var unGoodsCnt = GOODS.filter(function (g) { return !!progress.unlockedGoods[g.id]; }).length;
    els.catalogCount.textContent = unGoodsCnt + '/' + GOODS.length + ' 种';
    els.catalogGrid.innerHTML = '';
    GOODS.forEach(function (g) {
      var ok = !!progress.unlockedGoods[g.id];
      var sp = document.createElement('span');
      sp.className = 'cat-pill' + (ok ? '' : ' locked');
      sp.title = ok ? (g.name + ' · 进¥' + g.cost + ' 售¥' + g.price) : ('未解锁：' + (g.unlockHint || ''));
      sp.textContent = ok ? (g.emoji + ' ' + g.name) : ('🔒 ' + g.name);
      els.catalogGrid.appendChild(sp);
    });

    els.titleWall.innerHTML = '';
    TITLES.forEach(function (t) {
      if (!progress.titles[t.id]) return;
      var chip = document.createElement('span');
      chip.className = 'title-chip';
      chip.textContent = '🏅 ' + t.name;
      els.titleWall.appendChild(chip);
    });

    els.logList.innerHTML = '';
    state.logs.forEach(function (line) {
      var li = document.createElement('li');
      li.textContent = line;
      els.logList.appendChild(li);
    });

    els.btnSound.setAttribute('aria-pressed', soundOn && !platformMuted ? 'true' : 'false');
    els.btnAutoSubmit.setAttribute('aria-pressed', autoSubmit ? 'true' : 'false');
  }

  function renderAll() {
    document.getElementById('app').dataset.phase = state.phase;
    updateMeals();
    renderHudOnly();
    renderRushOnly();
    renderShelvesAndMarket();
    renderSideAndReport();
  }

  // The boardwalk uses an 840 × 360 logical canvas, independent of device density.
  var lowMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function rect(x,y,w,h,fill) {
    ctx.fillStyle=fill; ctx.fillRect(x,y,w,h);
  }
  function dot(x,y,rx,ry,fill,angle) {
    ctx.beginPath(); ctx.ellipse(x,y,rx,ry,angle||0,0,Math.PI*2);
    ctx.fillStyle=fill; ctx.fill();
  }
  function polygon(color, points) {
    ctx.fillStyle=color; ctx.beginPath();
    for(var i=0;i<points.length;i+=2) ctx.lineTo(points[i],points[i+1]);
    ctx.closePath(); ctx.fill();
  }
  function line(x1,y1,x2,y2,w,color) {
    ctx.strokeStyle=color; ctx.lineWidth=w; ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
  }
  function sign(text,x,y,size,color) {
    ctx.font='900 '+size+'px "Songti SC","STSong",serif';
    ctx.textAlign='center';ctx.fillStyle=color;ctx.fillText(text,x,y);
  }

  function waterfront(weather) {
    var night = weather === 'nightmarket';
    var sunset = weather === 'sunset' || (rush && period()===2 && weather!=='rain' && !night);
    var rain = weather === 'rain';
    var sky = ctx.createLinearGradient(0,0,0,175);
    sky.addColorStop(0, night ? '#172447' : rain ? '#6b8eae' : sunset ? '#df7083' : '#60bee2');
    sky.addColorStop(1, night ? '#624d89' : rain ? '#c7d8d6' : sunset ? '#ffd78e' : '#fff4d4');
    rect(0,0,840,180,sky);
    if(night) for(var star=0;star<42;star++) dot(star*173%840,star*89%114,1,1,'#fffbd8');
    if(!rain) {
      var sy=sunset?105:61;
      dot(621,sy,39,39,'#ffeac14a');dot(621,sy,28,28,night?'#fff3c8':'#fff6b3');
    }
    for(var i=0;i<8;i++){
      var x=(i*131+animT*3)%970-60, y=i*23%77+18;
      dot(x,y,48,5,'#ffffff3a');dot(x+5,y-5,19,9,'#ffffff4d');
    }
    // Layered skyline with rooftop antennas and windows.
    for(var block=0;block<36;block++){
      var bx=block*25, bh=28+(block*13%44);
      if (block===9 || block===25) bh=91;
      rect(bx,166-bh,23,bh,night?'#253454':sunset?'#b97875':'#70a9b7');
      rect(bx,166-bh,6,bh,night?'#335189':'#e6fbfa54');
      rect(bx+5,161-bh,9,5,night?'#223050':'#769cb4');
      if(block%3===1) rect(bx+11,149-bh,1,17,night?'#eac260':'#73858d');
      for(var win=0;win<bh-12;win+=9) rect(bx+10,171-bh+win,8,3,night?(win%2?'#ffcd86':'#94e1ef'):'#fffdd261');
    }
    var water=ctx.createLinearGradient(0,160,0,270);
    water.addColorStop(0,night?'#2b426d':sunset?'#dc8f80':'#47acbc');
    water.addColorStop(1,night?'#143959':sunset?'#ffb580':'#8ae1d6');
    rect(0,160,840,110,water);
    for(var j=0;j<110;j++){
      var wx=(j*137+Math.sin(animT+j)*9)%840;
      rect(wx,161+j*29%89,6+j%21,1.8,j%3?'#fff4dc78':'#d3eae86a');
    }
    for(var z=0;z<15;z++) rect(608+Math.sin(animT+z*25)*13,167+z*6,z%2?37:15,3,'#ffe7a6aa');
    var steel=night?'#789aac':'#435d6d';
    rect(0,140,840,6,steel);rect(0,120,840,3,steel);
    for(var p=0;p<840;p+=32) {
      line(p,121,p+16,141,2.6,steel);line(p+16,141,p+32,121,2.6,steel);
      if(p%96===0){rect(p-4,145,12,31,steel);rect(p-10,172,24,6,steel);rect(p-4,146,4,25,'#bbd6d683');}
      dot(p,119,1.6,1.6,'#ffe49c');
    }
    var boat=908-((animT*22+98)%1020);
    ctx.save(); ctx.translate(boat,194+Math.sin(animT*2)*1.8);
    for(var w=0;w<4;w++) rect(40+w*15,5+w*2,24,2,'#effffca6');
    polygon('#fff7dd',[-50,-5,48,-5,39,6,-37,6]);rect(-32,-18,69,13,'#fff7d4');
    rect(-33,-21,72,4,'#d15139');rect(-18,-28,33,7,'#fff5db');rect(12,-39,5,12,steel);
    for(var port=0;port<7;port++)rect(-27+port*9,-15,6,6,steel);
    rect(-35,3,73,4,'#ce5536');ctx.restore();
    rect(0,242,840,118,night?'#696071':'#f5cf99');
    for(var b=0;b<6;b++){
      rect(0,242+b*21,840,2,'#84554552');
      for(var tile=0;tile<10;tile++)rect(tile*99-(b%2)*47,244+b*21,2,18,'#94685841');
    }
    rect(0,214,840,6,'#9a5541');rect(0,212,840,3,'#ffe0a3');
    for(var post=0;post<850;post+=72){
      rect(post,209,7,42,'#874236');rect(post,208,3,41,'#ffd498');
    }
  }

  function tree(x, y, k, blossom) {
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);
    dot(0,0,54,10,'#3c393343');
    line(0,0,5,-111,14,'#76462d');line(0,-50,-35,-93,8,'#76462d');line(3,-56,38,-110,7,'#76462d');
    var colors=blossom?['#c76479','#ef92ab','#ffb7bf','#ffe7dc']:['#196057','#3b9064','#8fc761','#cbe489'];
    [[-38,-92,37],[26,-106,47],[9,-76,35],[-14,-125,44],[49,-80,24]].forEach(function(t){
      for(var j=0;j<3;j++)dot(t[0]-j*4,t[1]-j*7,t[2]-j*5,t[2]*.78-j*3,colors[j]);
    });
    for(var i=0;i<46;i++)dot(-55+i*17%114,-66-i*47%78,i%3+2,2,colors[i%3+1],-.5);
    ctx.restore();
  }

  function kiosk(lv) {
    ctx.save();ctx.translate(418,277);
    var red=lv===1?'#d94932':lv===2?'#187a76':'#273f6c';
    var edge='#773728';
    dot(8,5,198,22,'#59382844');
    if(lv===3) {
      rect(-128,-259,256,70,'#fff1cd');rect(-137,-260,274,9,red);
      for(var f=0;f<6;f++) {
        rect(-119+f*42,-241,29,40,'#335f78');rect(-117+f*42,-237,13,32,'#ffd68c');
      }
      rect(-141,-211,282,6,edge);
    }
    rect(-156,-172,312,176,edge);
    rect(-151,-166,302,164,lv===2?'#bd5b44':'#fbe6ac');
    if(lv===2)for(var n=0;n<7;n++)rect(-150,-118+n*16,300,2,'#f6bda6');
    rect(-133,-133,266,107,edge);rect(-127,-126,254,91,'#403a37');
    for(var shelf=0;shelf<2;shelf++) {
      for(var side=-1;side<=1;side+=2) {
        for(var j=0;j<7;j++) {
          var tx=side*(47+j*11), ty=-100+shelf*28;
          rect(tx,ty+2,8,17,['#ed7155','#ffd42b','#1f9c97','#85bf5a'][j%4]);
          rect(tx+2,ty-1,4,3,'#f7efd3');rect(tx,ty+6,8,6,'#ffebc5');
        }
        rect(side*80-42,-81+shelf*28,90,4,'#e8aa65');
      }
    }
    // Vendor, cotton cap and apron.
    dot(0,-58,29,29,'#f7e4bf');rect(-19,-74,38,32,'#24827a');
    dot(0,-94,26,26,'#392d26');dot(0,-91,23,23,'#f4bc86');
    [-8,8].forEach(function (x){dot(x,-92,2.3,3.5,'#49352b');dot(x*1.7,-85,5,2.6,'#f48069');});
    dot(0,-83,4,2,'#973927');dot(-2,-112,26,11,'#f7ebce');
    rect(-28,-108,57,6,red);
    rect(-154,-49,308,47,red);rect(-165,-53,330,10,'#f8bd61');rect(-158,-42,316,4,edge);
    for(var box=0;box<6;box++){
      var px=box*44-110;
      for(var fruit=0;fruit<5;fruit++)dot(px+(fruit%3)*11-11,-59-Math.floor(fruit/3)*10,7,7,['#ffa127','#8dcd42','#ee5c3c'][box%3]);
      rect(px-20,-59,40,12,'#a35529');rect(px-19,-58,38,4,'#ffcf76');
    }
    rect(-162,-9,324,10,'#713829');rect(-156,-9,312,4,'#f5ad65');
    rect(-150,-194,300,56,edge);rect(-146,-190,292,51,'#fff0c5');
    rect(-139,-184,278,40,red);
    sign('江 城 小 卖 部',0,-154,28,'#fff5d3');
    [-114,114].forEach(function(x){sign('✦',x,-154,22,'#ffca53');});
    for(var a=-6;a<6;a++){
      var col=a%2?'#fff1c7':red;
      polygon(col,[a*25,-140,(a+1)*25,-140,(a+1)*29,-112,a*29,-112]);
      dot(a*29+14.5,-111,14.5,10,a%2?'#f8d292':'#ae3d2d');
    }
    rect(-75,-36,150,22,'#fff0c6');
    sign(state.phase==='OPEN'?'营 业 中':state.phase==='STOCK'?'早 市 备 货':'今 日 打 烊',0,-19,16,edge);
    [-165,165].forEach(function(x){
      line(x,-105,x,-77,2,edge);
      dot(x,-78,13,17,'#f25632');rect(x-9,-96,18,5,'#ffce4c');
      rect(x-9,-65,18,4,'#ffce4c');rect(x-2,-62,4,12,'#b03423');
    });
    ctx.restore();
  }

  function pedestrian(x,y,hue,phase,waiting,rain) {
    ctx.save();ctx.translate(x,y);
    dot(4,1,21,4,'#44302b4d');
    var step=waiting ? 0 : Math.sin(phase)*6;
    line(-5,-24,-5-step,0,7,'#243f56'); line(5,-24,5+step,0,7,'#243f56');
    ctx.translate(0,-Math.abs(step)*.4);
    var coat='hsl('+hue+',62%,54%)';
    dot(0,-32,14,16,coat);rect(8,-35,13,17,'#994a30');
    dot(0,-56,16,16,'#3f3031'); dot(0,-53,14,13,'#ffd0a2'); dot(-3,-64,15,6,'#3f3031');
    dot(-5,-55,1.5,2,'#333');dot(5,-55,1.5,2,'#333');
    if(rain){line(16,-35,16,-82,2,'#34313b');dot(14,-82,30,12,coat);}
    ctx.restore();
  }

  function drawScene(dt) {
    if(!ctx || !state) return;
    if(!lowMotion) animT+=dt;
    var weather=activeWeather().id;
    ctx.setTransform(2,0,0,2,0,0);
    waterfront(weather);
    tree(73,262,1.48,weather==='sakura'||weather==='sunset');
    tree(747,266,1.12,weather==='sakura');
    tree(845,273,1.63,false);
    kiosk(state.shopLv);
    // A chalkboard, freestanding menu and potted flowers.
    rect(596,199,61,78,'#90432b');rect(601,204,51,64,'#154949');
    sign('今日',626,226,15,'#fff3b4');sign('特供',626,245,16,'#fff8db');
    sign('✦',626,260,13,'#ffc854');
    for(var i=0;i<4;i++){
      var x=i<2?188+i*35:708+i*29;
      dot(x,273,23,5,'#76604466');rect(x-15,243,30,30,'#bd5739');rect(x-19,242,38,6,'#f69755');
      for(var j=0;j<7;j++)dot(x+j*5-15,238-Math.sin(j*.54)*12,6,9,j%3?'#4b935e':'#ffca58',j*.7);
    }
    if(!rush) {
      pedestrian(155+Math.sin(animT*.55)*45,312,196,animT*6,false,weather==='rain');
      pedestrian(682+Math.sin(animT*.75)*43,339,335,animT*7,false,weather==='rain');
    }
    for(var wi=walkers.length-1;wi>=0;wi--){
      var p=walkers[wi], waiting=p.stay>0 && Math.abs(p.x-p.targetX)<12;
      if(waiting)p.stay-=dt;
      else p.x+=(p.stay<=0?p.dir:p.x<p.targetX?1:-1)*135*dt;
      if(p.x < -30 || p.x > 870){walkers.splice(wi,1);continue;}
      var y=311+wi%3*15;
      pedestrian(p.x,y,p.hue,animT*7+wi,waiting,weather==='rain');
      if(waiting && p.bubble) {
        dot(p.x,y-96,24,16,'#fffeea');sign(p.bubble,p.x,y-91,14,'#6f4329');
      }
    }
    if(weather==='rain'||weather==='sakura') {
      for(var r=0;r<58;r++){
        var rx=(r*97+animT*(weather==='rain'?260:31))%840;
        var ry=(r*59+animT*(weather==='rain'?380:40))%360;
        if(weather==='rain')line(rx,ry,rx-8,ry+16,1.5,'#dceeffb5');
        else dot(rx,ry,4,2,'#ffc9d8dc',r+animT*1.1);
      }
    }
  }

  function frameLoop(ts) {
    if (!lastFrameMs) lastFrameMs = ts;
    var dt = Math.min(0.08, Math.max(0.001, (ts - lastFrameMs) / 1000));
    lastFrameMs = ts;
    if (!paused) {
      if (state && state.phase === 'OPEN' && els.setupModal.classList.contains('hidden') && els.infoModal.classList.contains('hidden')) stepRush(dt);
      drawScene(dt);
    }
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(frameLoop);
  }

  function startNewRun(cfgOverride) {
    var m = (cfgOverride && cfgOverride.mode) || setupCfg.mode || 'free';
    var t = (cfgOverride && cfgOverride.tier) || setupCfg.tier || 'easy';
    if (!progress.unlockedTiers[t]) t = 'easy';
    if (m === 'daily' && remainingDailyRuns() <= 0) {
      if (els.modalTierHint) els.modalTierHint.textContent = '今日「每日同种」3 次挑战已用完，请明天再来或先玩「自由经营」！';
      sfxMiss();
      return false;
    }
    setupCfg.mode = m;
    setupCfg.tier = t;
    rush = null;
    walkers = [];
    state = createRun(setupCfg);
    els.setupModal.classList.add('hidden');
    saveState();
    renderAll();
    refreshLeaderboard();
    return true;
  }

  els.btnOpenBusiness.addEventListener('click', startBusinessRush);
  els.btnAutoStock.addEventListener('click', autoStockRecommended);
  els.btnExpandShop.addEventListener('click', expandShop);
  els.btnServeVip.addEventListener('click', serveVipOrder);
  els.btnRushBoost.addEventListener('click', triggerRushBoost);
  els.btnSpeed.addEventListener('click', function () {
    speedMult = speedMult === 1 ? 2 : 1;
    renderRushOnly();
  });
  els.btnNextDay.addEventListener('click', advanceToNextDay);
  els.btnSubmitScore.addEventListener('click', function () { submitCurrentScore(false); });
  els.btnPlayAgain.addEventListener('click', function () {
    els.btnResume.classList.add('hidden');
    els.setupModal.classList.remove('hidden');
    renderSideAndReport();
  });

  ['#modeSeg .seg', '#modalModeSeg .seg'].forEach(function (sel) {
    document.querySelectorAll(sel).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var m = btn.dataset.mode;
        if (m === 'daily' && remainingDailyRuns() <= 0 && (!state || state.mode !== 'daily' || state.phase === 'GAME_OVER')) {
          if (els.modalTierHint) els.modalTierHint.textContent = '今日每日同种次数（3/3）已耗尽，请选择「自由经营」。';
        }
        setupCfg.mode = m;
        renderSideAndReport();
        if (sel === '#modeSeg .seg') els.btnNewGame.click();
      });
    });
  });

  ['#tierSeg .seg', '#modalTierSeg .seg'].forEach(function (sel) {
    document.querySelectorAll(sel).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var t = btn.dataset.tier;
        if (!progress.unlockedTiers[t]) {
          if (els.modalTierHint) els.modalTierHint.textContent = '🔒 ' + TIERS[t].unlockText;
          els.infoModal.classList.remove('hidden');
          els.imKicker.textContent = '尚未解锁';
          els.imTitle.textContent = TIERS[t].name;
          els.imBody.textContent = TIERS[t].unlockText;
          sfxMiss();
          return;
        }
        setupCfg.tier = t;
        renderSideAndReport();
        if (sel === '#tierSeg .seg') els.btnNewGame.click();
      });
    });
  });

  els.btnNewGame.addEventListener('click', function () {
    els.btnResume.classList.toggle('hidden', !state || state.phase === 'GAME_OVER');
    els.btnCloseSetup.classList.toggle('hidden', !state);
    renderSideAndReport();
    els.setupModal.classList.remove('hidden');
  });
  els.btnStartNew.addEventListener('click', function () { startNewRun(); });
  els.btnResume.addEventListener('click', function () { els.setupModal.classList.add('hidden'); });
  els.btnCloseSetup.addEventListener('click', function () { els.setupModal.classList.add('hidden'); });

  els.btnSound.addEventListener('click', function () {
    if (platformMuted) return;
    soundOn = !soundOn;
    saveState();
    renderAll();
  });
  els.btnAutoSubmit.addEventListener('click', function () {
    autoSubmit = !autoSubmit;
    saveState();
    renderSideAndReport();
  });
  els.btnRefreshBoard.addEventListener('click', refreshLeaderboard);

  els.btnHelp.addEventListener('click', function () {
    sdk.ui.showTutorial().catch(function () {
      els.imKicker.textContent = '店长手册';
      els.imTitle.textContent = '江城小卖部怎么玩';
      els.imBody.textContent =
        '1. 看天进货：火炉晴浪进咸伙计与冰糊米酒，梅雨天多囤热干面与豆皮；货架满格时可点「清空」一键退货换品！\n' +
        '2. 每段各 6 秒，点亮起的套餐出餐。连续出餐加价 15%、30%、45%。开启留货，散客会避开套餐所需的库存。\n营业抢单：东湖骑友、轮渡摄影党随时来急单，点「闪电递货」攒连击拿翻倍小费！\n' +
        '3. 升级解锁：扩建红砖屋/观景小楼增加货架，解锁现煎豆皮、潜江小龙虾、橘子海拍立得、蒜鸟毛绒挂件等 12 样汉味好物！\n' +
        '4. 每日同种：每天限开 3 局，同天天气完全一致，7 天结业比拼江城首富钱包榜！';
      els.infoModal.classList.remove('hidden');
    });
  });
  els.btnImOk.addEventListener('click', function () { els.infoModal.classList.add('hidden'); });
  els.btnHome.addEventListener('click', function () {
    saveState();
    if (sdk.ui && sdk.ui.goHome) sdk.ui.goHome();
  });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { paused = true; saveState(); }
    else { paused = false; lastFrameMs = 0; }
  });
  window.addEventListener('pagehide', saveState);
  window.addEventListener('beforeunload', saveState);

  try {
    var context = await sdk.ready();
    document.documentElement.dataset.theme = (context && context.theme) || 'light';
    sdk.on('themechange', function (theme) { document.documentElement.dataset.theme = theme; });
    sdk.on('pause', function () { paused = true; saveState(); });
    sdk.on('resume', function () { paused = false; lastFrameMs = 0; });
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
    if (saved.settings) {
      if (typeof saved.settings.soundOn === 'boolean' && !platformMuted) soundOn = saved.settings.soundOn;
      autoSubmit = !!saved.settings.autoSubmit;
    }
    if (saved.setupCfg) {
      setupCfg.mode = saved.setupCfg.mode === 'daily' ? 'daily' : 'free';
      setupCfg.tier = (saved.setupCfg.tier && progress.unlockedTiers[saved.setupCfg.tier]) ? saved.setupCfg.tier : 'easy';
    }
  }

  if (saved && saved.run && saved.run.phase !== 'GAME_OVER') {
    state = saved.run;
    if (state.phase === 'OPEN') {
      if (saved.shift && Array.isArray(saved.shift.served)) {
        rush = saved.shift;
      } else state.phase = 'STOCK';
    }
    els.setupModal.classList.add('hidden');
    if (!sdkSaved && bakSaved) saveState();
    renderAll();
  } else {
    state = createRun({ tier: setupCfg.tier, mode: 'free' });
    renderAll();
  }

  refreshLeaderboard();
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(frameLoop);
})();
