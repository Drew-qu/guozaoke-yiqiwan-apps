(async function () {
  'use strict';

  var SAVE_KEY = 'gzk.mossmeretown.v1';
  var LOCAL_BAK_KEY = 'gzk.mossmeretown.v1.bak';
  var BOARD_FREE = 'mossmere-town-free';
  var BOARD_DAILY_PREFIX = 'mossmere-town-daily-';
  var DAILY_MAX_RUNS = 3;
  var DAYS_PER_SEASON = 3; // 12 game days per year -> brisk & watchable 10-year arc!
  var EXAM_YEAR = 10;

  var SEASONS = [
    { id: 'spring', name: '春', label: '🌸 春樱和风', ground: '#78b36d', farm: '#6ba854', particle: 'sakura' },
    { id: 'summer', name: '夏', label: '🌿 翠夏蝉鸣', ground: '#5fa35c', farm: '#569943', particle: 'firefly' },
    { id: 'autumn', name: '秋', label: '🍁 金秋红枫', ground: '#b6a35c', farm: '#c79b44', particle: 'leaf' },
    { id: 'winter', name: '冬', label: '❄️ 冬雪暖灯', ground: '#dce8ea', farm: '#a6b8ba', particle: 'snow' }
  ];

  var BUILDINGS = [
    { id: 'farm',      name: '一亩三分地田', cost: 0,   reqPros: 0,   popCap: 0, x: 82,  y: 265, w: 120, h: 86, desc: '联动南坡农场，白天稳定产出麦子、菜薹与早币。', roof: '#4e8a43', builtDefault: true },
    { id: 'cottage1',  name: '青瓦民居东',   cost: 0,   reqPros: 0,   popCap: 4, x: 320, y: 120, w: 76,  h: 60, desc: '可容纳 4 位镇民起居夜宿。', roof: '#c85a44', builtDefault: true },
    { id: 'well',      name: '老井石坪',     cost: 0,   reqPros: 0,   popCap: 0, x: 430, y: 245, w: 64,  h: 54, desc: '傍晚镇民喝水闲聊八卦的中心广场。', roof: '#7c8d99', builtDefault: true },
    { id: 'bakery',    name: '过早麦香坊',   cost: 90,  reqPros: 150, popCap: 0, x: 540, y: 135, w: 82,  h: 62, desc: '消耗余粮制作热干面麦饼，镇民干劲大增！', roof: '#d98a36' },
    { id: 'cottage2',  name: '溪畔二号屋',   cost: 120, reqPros: 240, popCap: 3, x: 251, y: 125, w: 60,  h: 60, desc: '扩建民居，人口上限 +3！', roof: '#b84f3b' },
    { id: 'teahouse',  name: '东湖小茶馆',   cost: 160, reqPros: 360, popCap: 0, x: 645, y: 225, w: 86,  h: 64, desc: '雨夜避风港，茶客聚会加速好感与技能！', roof: '#3c7a62' },
    { id: 'workshop',  name: '石桥木工坊',   cost: 220, reqPros: 560, popCap: 0, x: 265, y: 280, w: 84,  h: 62, desc: '打造水车农具，城镇每日早币产出+35%！', roof: '#6e5642' },
    { id: 'onsen',     name: '后山温泉亭',   cost: 300, reqPros: 820, popCap: 2, x: 685, y: 118, w: 92,  h: 64, desc: '泡汤回满体力与心情，人口上限再 +2！', roof: '#517ea6' },
    { id: 'belltower', name: '江风钟楼',     cost: 420, reqPros: 1120,popCap: 0, x: 430, y: 105, w: 70,  h: 82, desc: '小镇地标！每日晨钟让全员效率 +25%，繁荣分飙升！', roof: '#d49a2a' }
  ];

  var ROLES = [
    { id: 'farmer',  name: '农夫',   workBld: 'farm',      shirt: '#4ea35d', hat: '#d9a441' },
    { id: 'baker',   name: '面点师', workBld: 'bakery',    shirt: '#f28b50', hat: '#ffffff' },
    { id: 'brewer',  name: '茶博士', workBld: 'teahouse',  shirt: '#398b7c', hat: '#2c3d37' },
    { id: 'carpenter', name: '木匠', workBld: 'workshop',  shirt: '#8c5f3c', hat: '#543823' },
    { id: 'poet',    name: '旅人',   workBld: 'well',      shirt: '#5c7bd9', hat: '#3c4c7a' }
  ];

  var NAME_POOL = ['阿麦', '青禾', '小满', '阿城', '晴川', '晚风', '松子', '豆皮', '溪音', '知秋', '南山', '墨客'];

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
    btnSpeed: document.getElementById('btnSpeed'),
    btnNewGame: document.getElementById('btnNewGame'),
    btnSound: document.getElementById('btnSound'),
    btnHelp: document.getElementById('btnHelp'),
    hudPop: document.getElementById('hudPop'),
    hudMoodAvg: document.getElementById('hudMoodAvg'),
    hudCoins: document.getElementById('hudCoins'),
    hudGrain: document.getElementById('hudGrain'),
    hudPros: document.getElementById('hudPros'),
    hudBldCnt: document.getElementById('hudBldCnt'),
    hudYear: document.getElementById('hudYear'),
    hudSeason: document.getElementById('hudSeason'),
    townCanvas: document.getElementById('townCanvas'),
    weatherPill: document.getElementById('weatherPill'),
    inspectPill: document.getElementById('inspectPill'),
    examBanner: document.getElementById('examBanner'),
    examTitle: document.getElementById('examTitle'),
    examDesc: document.getElementById('examDesc'),
    btnSubmitScore: document.getElementById('btnSubmitScore'),
    btnContinueEndless: document.getElementById('btnContinueEndless'),
    btnRain: document.getElementById('btnRain'),
    btnBonfire: document.getElementById('btnBonfire'),
    btnTeaParty: document.getElementById('btnTeaParty'),
    btnRecruit: document.getElementById('btnRecruit'),
    bldGrid: document.getElementById('bldGrid'),
    modeBadge: document.getElementById('modeBadge'),
    rosterList: document.getElementById('rosterList'),
    chronicleList: document.getElementById('chronicleList'),
    btnRefreshBoard: document.getElementById('btnRefreshBoard'),
    boardMeta: document.getElementById('boardMeta'),
    boardList: document.getElementById('boardList'),
    boardMine: document.getElementById('boardMine'),
    infoModal: document.getElementById('infoModal'),
    imKicker: document.getElementById('imKicker'),
    imTitle: document.getElementById('imTitle'),
    imBody: document.getElementById('imBody'),
    btnImOk: document.getElementById('btnImOk')
  };

  var ctx = els.townCanvas && els.townCanvas.getContext ? els.townCanvas.getContext('2d') : null;
  var soundOn = true;
  var platformMuted = false;
  var paused = false;
  var audioCtx = null;

  var progress = {
    dailyRuns: {},
    bestFree: 0,
    bestDaily: {},
    unlockedBuilds: {}
  };

  var state = null;
  var speedMult = 1;
  var animT = 0;
  var lastFrameMs = 0;
  var ambientDrops = [];
  var selectedVillagerId = '';
  // Key daily outcomes by calendar date so a restored game keeps its weather.
  function roll(event) {
    if (state.mode !== 'daily') return Math.random();
    var key = [state.dateKey, state.year, state.seasonIdx, state.dayInSeason, event].join(':');
    return mulberry32(hashString(key))();
  }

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

  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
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
      g.gain.setValueAtTime(vol || 0.03, t0);
      g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
      o.connect(g); g.connect(ac.destination);
      o.start(t0); o.stop(t0 + dur);
    } catch (_) {}
  }

  function sfxChime() { tone(523, 0.08, 'sine', 0.03, 0); tone(659, 0.1, 'sine', 0.03, 0.07); }
  function sfxBuild() { tone(392, 0.07, 'triangle', 0.035, 0); tone(587, 0.11, 'triangle', 0.035, 0.06); }
  function sfxWarn() { tone(210, 0.12, 'sawtooth', 0.02, 0); }

  function getBuilding(id) {
    for (var i = 0; i < BUILDINGS.length; i++) if (BUILDINGS[i].id === id) return BUILDINGS[i];
    return BUILDINGS[0];
  }

  function getRole(id) {
    for (var i = 0; i < ROLES.length; i++) if (ROLES[i].id === id) return ROLES[i];
    return ROLES[0];
  }

  function createVillager(idx, roleId, nameOverride) {
    var r = getRole(roleId || ROLES[idx % ROLES.length].id);
    return {
      id: 'v' + idx + '_' + Math.floor(Math.random() * 9999),
      name: nameOverride || NAME_POOL[idx % NAME_POOL.length],
      roleId: r.id,
      x: 340 + (idx % 4) * 35,
      y: 230 + (idx % 2) * 30,
      tx: 340 + (idx % 4) * 35,
      ty: 227 + (idx % 2) * 30,
      energy: 86,
      mood: 82,
      skill: 1,
      partner: '',
      thought: '准备出门逛逛'
    };
  }

  function createTown(mode) {
    var m = mode === 'daily' ? 'daily' : 'free';
    var tKey = todayKey();
    var built = {};
    BUILDINGS.forEach(function (b) { if (b.builtDefault) built[b.id] = true; });
    return {
      v: 1,
      mode: m,
      dateKey: tKey,
      hour: 7.0,
      dayInSeason: 1,
      seasonIdx: 0,
      year: 1,
      raining: false,
      bonfireNight: false,
      coins: 120,
      grain: 28,
      built: built,
      villagers: [
        createVillager(0, 'farmer', '阿麦'),
        createVillager(1, 'poet', '青禾'),
        createVillager(2, 'farmer', '小满'),
        createVillager(3, 'poet', '阿城')
      ],
      cooldowns: { rain: 0, bonfire: 0, tea: 0 },
      examReached: false,
      examScore: 0,
      examDismissed: false,
      submitted: false,
      chronicles: ['[春 · 第1年] 一亩三分地旁的新村落「后山镇」正式落成！4位镇民开启了新生活。']
    };
  }

  function remainingDailyRuns() {
    return Math.max(0, DAILY_MAX_RUNS - (Number(progress.dailyRuns[todayKey()]) || 0));
  }

  function computePopCap() {
    if (!state) return 4;
    var cap = 0;
    BUILDINGS.forEach(function (b) { if (state.built[b.id]) cap += b.popCap; });
    return cap;
  }

  function computeAvgMood() {
    if (!state || !state.villagers.length) return 80;
    var sum = 0;
    state.villagers.forEach(function (v) { sum += v.mood; });
    return Math.round(sum / state.villagers.length);
  }

  function computeProsperity() {
    if (!state) return 0;
    var bldCnt = Object.keys(state.built).filter(function (k) { return state.built[k]; }).length;
    var pairBonus = state.villagers.filter(function (v) { return !!v.partner; }).length * 22;
    return Math.round(state.villagers.length * 115 + bldCnt * 170 + state.coins * 0.45 + computeAvgMood() * 6 + pairBonus);
  }

  function addChronicle(text) {
    if (!state) return;
    var sn = SEASONS[state.seasonIdx % 4].name;
    state.chronicles.unshift('[' + sn + '·第' + state.year + '年] ' + text);
    if (state.chronicles.length > 26) state.chronicles.length = 26;
  }

  function safeParse(raw) {
    if (!raw) return null;
    if (typeof raw === 'string') {
      try { return JSON.parse(raw); } catch (_) { return null; }
    }
    return typeof raw === 'object' ? raw : null;
  }

  function mergeProgress(a, b) {
    var out = { dailyRuns: {}, bestFree: 0, bestDaily: {}, unlockedBuilds: {} };
    [a, b].forEach(function (src) {
      if (!src) return;
      out.bestFree = Math.max(out.bestFree, Number(src.bestFree) || 0);
      Object.keys(src.dailyRuns || {}).forEach(function (k) { out.dailyRuns[k] = Math.max(out.dailyRuns[k] || 0, Number(src.dailyRuns[k]) || 0); });
      Object.keys(src.bestDaily || {}).forEach(function (k) { out.bestDaily[k] = Math.max(out.bestDaily[k] || 0, Number(src.bestDaily[k]) || 0); });
      Object.keys(src.unlockedBuilds || {}).forEach(function (k) { if (src.unlockedBuilds[k]) out.unlockedBuilds[k] = true; });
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
    if (!state) return;
    var payload = {
      town: state,
      progress: progress,
      soundOn: soundOn,
      savedAt: Date.now()
    };
    try { localStorage.setItem(LOCAL_BAK_KEY, JSON.stringify(payload)); } catch (_) {}
    try { Promise.resolve(sdk.storage.set(SAVE_KEY, payload)).catch(function () {}); } catch (_) {}
  }

  // Mayor Powers & Building Construction
  function castRain() {
    if (!state || state.cooldowns.rain > 0) return false;
    state.cooldowns.rain = 24;
    state.raining = true;
    state.grain += 22;
    state.coins += 24;
    sfxChime();
    addChronicle('镇长呼来农场春雨，一亩三分地余粮 +22，镇库进账 🪙24！');
    saveState();
    renderAll();
    return true;
  }

  function castBonfire() {
    if (!state || state.cooldowns.bonfire > 0) return false;
    state.cooldowns.bonfire = 24;
    state.bonfireNight = true;
    state.villagers.forEach(function (v) {
      v.mood = Math.min(100, v.mood + 10);
      v.energy = Math.min(100, v.energy + 12);
    });
    sfxChime();
    addChronicle('广场点亮温暖篝火，全员今晚不累且心情 +10！');
    saveState();
    renderAll();
    return true;
  }

  function castTeaParty() {
    if (!state || state.cooldowns.tea > 0) return false;
    state.cooldowns.tea = 24;
    var well = getBuilding('well');
    state.villagers.forEach(function (v) {
      v.tx = well.x + (Math.random() - 0.5) * 60;
      v.ty = well.y + 36 + (Math.random() - 0.5) * 26;
      v.mood = Math.min(100, v.mood + 12);
      v.thought = '茶话会真热闹！';
    });
    // Chance to pair two singles
    var singles = state.villagers.filter(function (v) { return !v.partner; });
    if (singles.length >= 2) {
      singles[0].partner = singles[1].name;
      singles[1].partner = singles[0].name;
      addChronicle('🍵 广场茶话会上，' + singles[0].name + ' 和 ' + singles[1].name + ' 结为良伴！');
    } else {
      addChronicle('🍵 广场茶话会开席，邻里相聚欢声笑语。');
    }
    sfxChime();
    saveState();
    renderAll();
    return true;
  }

  function recruitVillager() {
    if (!state) return false;
    var cap = computePopCap();
    if (state.villagers.length >= cap || state.coins < 85) { sfxWarn(); return false; }
    state.coins -= 85;
    var availRoles = ROLES.filter(function (r) { return state.built[r.workBld]; });
    var pickedRole = availRoles[Math.floor(roll('role'+state.villagers.length) * availRoles.length)] || ROLES[0];
    var nm = NAME_POOL[(state.villagers.length + Math.floor(roll('name'+state.villagers.length) * 5)) % NAME_POOL.length];
    var nv = createVillager(state.villagers.length, pickedRole.id, nm);
    nv.thought = '刚落户后山镇，干劲满满！';
    state.villagers.push(nv);
    addChronicle('📣 欢迎新镇民「' + nv.name + '」（' + pickedRole.name + '）搬入后山镇！');
    sfxBuild();
    saveState();
    renderAll();
    return true;
  }

  function buildStructure(bldId) {
    if (!state || state.built[bldId]) return false;
    var b = getBuilding(bldId);
    var pros = computeProsperity();
    if (pros < b.reqPros || state.coins < b.cost) { sfxWarn(); return false; }
    state.coins -= b.cost;
    state.built[bldId] = true;
    progress.unlockedBuilds[bldId] = true;
    // Reassign a poet/farmer cleanly if matching role building just opened
    if (bldId === 'bakery' || bldId === 'teahouse' || bldId === 'workshop') {
      var roleMap = { bakery: 'baker', teahouse: 'brewer', workshop: 'carpenter' };
      for (var i = 0; i < state.villagers.length; i++) {
        if (state.villagers[i].roleId === 'poet') {
          state.villagers[i].roleId = roleMap[bldId];
          state.villagers[i].thought = '去新开的' + b.name + '上岗啦！';
          break;
        }
      }
    }
    addChronicle('🏗️ 小镇新建筑「' + b.name + '」竣工剪彩！');
    sfxBuild();
    saveState();
    renderAll();
    return true;
  }

  function assignTargetForHour(v) {
    var h = state.hour;
    var home = getBuilding('cottage1');
    var well = getBuilding('well');
    var role = getRole(v.roleId);
    var work = state.built[role.workBld] ? getBuilding(role.workBld) : getBuilding('farm');

    if (h >= 21.5 || h < 6) {
      v.tx = home.x + 25 + (Math.random() - 0.5) * 40;
      v.ty = home.y + 62;
      v.thought = '夜深了，回屋歇息';
    } else if (h >= 17.5 && h < 21.5) {
      var social = state.built.teahouse && roll(v.name) < 0.5 ? getBuilding('teahouse') : well;
      v.tx = social.x + 30 + (Math.random() - 0.5) * 55;
      v.ty = social.y + 52 + (Math.random() - 0.5) * 20;
      v.thought = state.built.teahouse ? '下工来壶热茶歇口气' : '在老井边跟街坊唠嗑';
    } else if (state.raining && state.built.teahouse) {
      var th = getBuilding('teahouse');
      v.tx = th.x + 32; v.ty = th.y + 58;
      v.thought = '下雨啦，躲进茶馆听雨';
    } else {
      v.tx = work.x + 38 + (Math.random() - 0.5) * 56;
      v.ty = work.y + 62 + (Math.random() - 0.5) * 24;
      v.thought = '认真忙' + role.name + '活计';
    }
  }

  var seasonPlans = [
    ['春耕', '樱花早市', '育秧互助', 45, 35],
    ['盛夏', '河岸夜市', '引水入田', 60, 50],
    ['秋收', '丰年大集', '分粮入仓', 85, 75],
    ['越冬', '炉边年货', '围炉分粥', 65, 45]
  ];

  function planStatus() {
    var cfg = seasonPlans[state.seasonIdx];
    var fair = state.policy === 'fair';
    return {
      goal: fair ? cfg[3] : cfg[4],
      actual: (fair ? state.fairSales : state.grain) || 0,
      unit: fair ? '早币' : '份余粮'
    };
  }

  function choosePlan(choice) {
    if (state.policy || (choice !== 'fair' && choice !== 'field')) return;
    state.policy = choice;
    state.fairSales = 0;
    addChronicle('议事堂通过「' + seasonPlans[state.seasonIdx][choice === 'fair' ? 1 : 2] + '」。');
    sfxBuild();
    saveState();
    renderAll();
  }

  function renderPlan() {
    var cfg = seasonPlans[state.seasonIdx];
    document.getElementById('councilName').textContent = cfg[0] + '议事堂';
    document.getElementById('councilTime').textContent = '本季第 ' + state.dayInSeason + ' / 3 天';
    var body = document.getElementById('councilBody');
    if (!state.policy) {
      body.innerHTML = '<p>本季选一项镇务，达标可得 80 早币。</p>' +
        '<button data-plan="fair">' + cfg[1] + '<small>每日卖 12 份粮换 30 早币，目标 ' + cfg[3] + ' 早币</small></button>' +
        '<button data-plan="field">' + cfg[2] + '<small>每日花 12 早币收 15 份粮，季末存粮 ' + cfg[4] + ' 份</small></button>';
    } else {
      var target = planStatus();
      var fair = state.policy === 'fair';
      body.innerHTML = '<strong>' + cfg[fair ? 1 : 2] + '</strong><p>' +
        (fair ? '每天用 12 份粮换 30 早币。余粮不足时休市，唤雨能补粮。' : '每天花 12 早币增收 15 份粮。留意麦香坊的日常消耗。') +
        '</p><progress value="' + target.actual + '" max="' + target.goal + '"></progress><p>' +
        target.actual + ' / ' + target.goal + ' ' + target.unit + ' · 季末达标奖 80 早币</p>';
    }
    document.getElementById('councilLog').textContent = state.lastReport || '每季三天，入夜后结算。第十年评定繁荣。';
  }

  function settlePolicy() {
    if (state.policy === 'fair' && state.grain >= 12) {
      state.grain -= 12;
      state.coins += 30;
      state.fairSales += 30;
    } else if (state.policy === 'field' && state.coins >= 12) {
      state.coins -= 12;
      state.grain = Math.min(999, state.grain + 15);
    }
    if (state.dayInSeason < DAYS_PER_SEASON) return;
    var target = planStatus();
    var passed = state.policy && target.actual >= target.goal;
    if (passed) state.coins += 80;
    state.lastReport = seasonPlans[state.seasonIdx][0] + (passed ? '镇务达标，镇库 +80 早币。' : (state.policy ? '镇务未达标。' : '未议事，镇民照常作息。'));
    addChronicle(state.lastReport);
    state.policy = '';
    state.fairSales = 0;
  }

  function onNewDay() {
    settlePolicy();
    state.dayInSeason += 1;
    state.bonfireNight = false;
    if (state.dayInSeason > DAYS_PER_SEASON) {
      state.dayInSeason = 1;
      state.seasonIdx = (state.seasonIdx + 1) % 4;
      if (state.seasonIdx === 0) {
        state.year += 1;
        addChronicle('新年钟声敲响！后山镇步入第 ' + state.year + ' 年！');
      }
    }

    state.raining = roll('weather') < 0.25;
    // Daily production
    var effMult = (state.built.belltower ? 1.25 : 1.0) * (state.built.workshop ? 1.35 : 1.0);
    var grainGain = Math.round((7 + state.villagers.length * 2.2) * (state.raining ? 1.3 : 1.0));
    var coinGain = Math.round((14 + state.villagers.length * 6) * effMult);
    if (state.built.bakery && state.grain >= 6) {
      state.grain -= 6;
      coinGain += 26;
      state.villagers.forEach(function (v) { v.mood = Math.min(100, v.mood + 3); });
    }
    state.grain = Math.min(999, state.grain + grainGain);
    state.coins += coinGain;

    // Year 10 Prosperity Exam check
    if (!state.examReached && state.year >= EXAM_YEAR) {
      state.examReached = true;
      state.examScore = computeProsperity();
      progress.bestFree = Math.max(progress.bestFree || 0, state.examScore);
      if (state.mode === 'daily') {
        progress.bestDaily[state.dateKey] = Math.max(progress.bestDaily[state.dateKey] || 0, state.examScore);
      }
      addChronicle('🏆 第 10 年镇志大考达成！综合繁荣分：' + state.examScore + '！');
      sfxChime();
    }

    state.villagers.forEach(assignTargetForHour);
    saveState();
    renderAll();
  }

  function stepSimulation(dt) {
    if (!state) return;
    var effDt = dt * speedMult;
    var prevHour = state.hour;
    state.hour += effDt * 0.95; // ~25s per in-game day at 1x -> ~6s at 4x!

    if (Math.floor(state.hour / 4) !== Math.floor(prevHour / 4)) {
      state.villagers.forEach(assignTargetForHour);
    }
    if (state.hour >= 24) {
      state.hour -= 24;
      onNewDay();
    }

    // Cooldowns tick down
    Object.keys(state.cooldowns).forEach(function (k) {
      if (state.cooldowns[k] > 0) state.cooldowns[k] = Math.max(0, state.cooldowns[k] - effDt);
    });

    // Move villagers smoothly
    state.villagers.forEach(function (v) {
      var dx = v.tx - v.x;
      var dy = v.ty - v.y;
      var d = Math.hypot(dx, dy);
      if (d > 3) {
        var step = Math.min(d, 48 * effDt);
        v.x += (dx / d) * step;
        v.y += (dy / d) * step;
      }
      if (state.hour >= 22 || state.hour < 6) {
        v.energy = Math.min(100, v.energy + (state.bonfireNight || state.built.onsen ? 8 : 5) * effDt);
      } else {
        v.energy = Math.max(25, v.energy - 1.2 * effDt);
      }
    });

    // Seasonal ambient particles
    if (ambientDrops.length < 24 && Math.random() < effDt * 6) {
      ambientDrops.push({
        x: Math.random() * 840,
        y: -10,
        vx: -12 + Math.random() * 24,
        vy: state.raining ? 220 : 28 + Math.random() * 22,
        ph: Math.random() * 6.28
      });
    }
    for (var i = ambientDrops.length - 1; i >= 0; i--) {
      var p = ambientDrops[i];
      p.x += (p.vx + Math.sin(animT * 2 + p.ph) * 8) * effDt;
      p.y += p.vy * effDt;
      if (p.y > 445) ambientDrops.splice(i, 1);
    }
  }

  var village = makeVillage(ctx, BUILDINGS, getRole);
  var frozen = false;
  var nextHud = 0;
  var pendingMode = '';
  document.querySelectorAll('.powers-dock button').forEach(function (button) {
    village.icon(button.querySelector('canvas'), button.id);
  });

  function drawTownCanvas(dt) {
    animT += dt;
    village.draw(state, animT, selectedVillagerId, ambientDrops);
  }

  function frameLoop(ts) {
    if (!lastFrameMs) lastFrameMs = ts;
    var dt = Math.min(0.08, Math.max(0.001, (ts - lastFrameMs) / 1000));
    lastFrameMs = ts;
    if (!paused && els.infoModal.classList.contains('hidden') && !(state.examReached && !state.examDismissed)) {
      if (!frozen) stepSimulation(dt);
      drawTownCanvas(frozen ? 0 : dt);
      if (ts >= nextHud) { renderLightHud(); nextHud = ts + 200; }
    }
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(frameLoop);
  }

  function fmtHour(h) {
    var hr = Math.floor(h) % 24;
    var period = hr < 6 ? '深夜' : (hr < 11 ? '清晨' : (hr < 17 ? '午后' : (hr < 20 ? '傍晚' : '夜晚')));
    return period + ' ' + String(hr).padStart(2, '0') + ':00';
  }

  function renderLightHud() {
    if (!state) return;
    var sn = SEASONS[state.seasonIdx % 4];
    els.topSub.textContent = sn.name + ' · 第 ' + state.year + ' 年 · ' + fmtHour(state.hour);
    els.hudPop.textContent = state.villagers.length + ' / ' + computePopCap();
    els.hudMoodAvg.textContent = '平均心情 ' + computeAvgMood();
    els.hudCoins.textContent = String(Math.round(state.coins));
    els.hudGrain.textContent = '余粮 ' + state.grain;
    els.hudPros.textContent = String(computeProsperity());
    var bCnt = Object.keys(state.built).filter(function (k) { return state.built[k]; }).length;
    els.hudBldCnt.textContent = '建筑 ' + bCnt + '/' + BUILDINGS.length + ' 座';
    els.hudYear.textContent = '第 ' + state.year + ' 年';
    els.hudSeason.textContent = sn.name + '季 · 第' + state.dayInSeason + '天';
    els.weatherPill.textContent = (state.raining ? '雨 · ' : '晴 · ') + fmtHour(state.hour).split(' ')[1];

    els.btnRain.disabled = state.cooldowns.rain > 0;
    els.btnBonfire.disabled = state.cooldowns.bonfire > 0;
    els.btnTeaParty.disabled = state.cooldowns.tea > 0;
    els.btnRecruit.disabled = state.villagers.length >= computePopCap() || state.coins < 85;

    ['rain','bonfire','tea'].forEach(function (key,i) {
      var time = Math.ceil(state.cooldowns[key]);
      var label = time > 0 ? time + 's' : ['余粮 +22','心情 +10','牵线结伴'][i];
      var el = [els.btnRain,els.btnBonfire,els.btnTeaParty][i].querySelector('small');
      if (el.textContent !== label) el.textContent = label;
    });
    els.btnRecruit.querySelector('small').textContent = state.villagers.length >= computePopCap() ? '需建民居' : '85 早币';
    if (selectedVillagerId) {
      var foundV = null;
      state.villagers.forEach(function (v) { if (v.id === selectedVillagerId) foundV = v; });
      if (foundV) {
        els.inspectPill.textContent = foundV.name + ' · ' + foundV.thought;
      }
    }
  }

  function renderAll() {
    if (!state) return;
    renderLightHud();
    renderPlan();
    els.btnSpeed.textContent = speedMult + '×';
    els.dailyLimitPill.classList.toggle('hidden', state.mode !== 'daily');
    els.dailyLimitPill.textContent = '今日 ' + remainingDailyRuns() + '/' + DAILY_MAX_RUNS;
    els.modeBadge.textContent = state.mode === 'daily' ? '今日剩余 ' + remainingDailyRuns() + ' 次' : '十年一卷 · 进度自动保存';

    document.querySelectorAll('#modeSeg .seg').forEach(function (b) {
      b.classList.toggle('active', b.dataset.mode === state.mode);
    });

    // Exam Banner
    var showExam = state.examReached && !state.examDismissed;
    els.examBanner.classList.toggle('hidden', !showExam);
    if (showExam) {
      els.examTitle.textContent = '后山镇十年繁荣分：' + state.examScore;
      els.examDesc.textContent = '常住 ' + state.villagers.length + ' 人 · 镇库 🪙' + Math.round(state.coins) + ' · 提交后可继续养老观察！';
      els.btnSubmitScore.disabled = !!state.submitted;
      els.btnSubmitScore.textContent = state.submitted ? '已提交到繁荣榜' : ('提交繁荣榜 (' + state.examScore + ')');
    }

    // Buildings Grid
    var pros = computeProsperity();
    els.bldGrid.innerHTML = '';
    BUILDINGS.forEach(function (b) {
      var isBuilt = !!state.built[b.id];
      var unlocked = pros >= b.reqPros;
      var card = document.createElement('div');
      card.className = 'bld-card' + (isBuilt ? ' built' : '');
      card.innerHTML =
        '<div class="bld-head"><span>' + escapeHtml(b.name) + '</span><span>' + (isBuilt ? '已落成' : (unlocked ? ('🪙' + b.cost) : ('繁荣' + b.reqPros))) + '</span></div>' +
        '<div class="bld-desc">' + escapeHtml(b.desc) + '</div>' +
        '<div class="bld-foot"><span>' + (b.popCap ? ('人口+' + b.popCap) : '城镇加成') + '</span></div>';
      if (!isBuilt) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = unlocked ? 'primary sm-btn' : 'sm-btn';
        btn.textContent = unlocked ? '立即兴建' : '🔒 未达繁荣';
        btn.disabled = !unlocked || state.coins < b.cost;
        btn.addEventListener('click', function () { buildStructure(b.id); });
        card.querySelector('.bld-foot').appendChild(btn);
      }
      els.bldGrid.appendChild(card);
    });

    // Roster list
    els.rosterList.innerHTML = '';
    state.villagers.forEach(function (v) {
      var li = document.createElement('li');
      li.innerHTML = '<button><canvas></canvas><span>' + escapeHtml(v.name) + (v.partner ? ' ♥' : '') +
        '<small>' + getRole(v.roleId).name + ' · ' + Math.round(v.mood) + '</small></span></button>';
      village.icon(li.querySelector('canvas'), '', getRole(v.roleId));
      var button = li.querySelector('button');
      button.setAttribute('aria-pressed', v.id === selectedVillagerId);
      button.addEventListener('click', function () { inspect(v); });
      els.rosterList.appendChild(li);
    });

    // Chronicles
    els.chronicleList.innerHTML = '';
    state.chronicles.forEach(function (line) {
      var li = document.createElement('li');
      li.textContent = line;
      els.chronicleList.appendChild(li);
    });

    els.btnSound.setAttribute('aria-pressed', soundOn && !platformMuted ? 'true' : 'false');
  }

  function currentBoardId() {
    return (state && state.mode === 'daily') ? (BOARD_DAILY_PREFIX + todayKey()) : BOARD_FREE;
  }

  async function refreshLeaderboard() {
    var isD = state && state.mode === 'daily';
    els.boardMeta.textContent = isD ? ('每日同种镇志榜 · ' + todayKey()) : '十年繁荣总榜';
    try {
      var data = await sdk.scores.list({ boardId: currentBoardId(), verified: false, limit: 10 });
      renderBoardRows((data && data.items) || [], '');
    } catch (_) {
      var local = isD ? (progress.bestDaily[todayKey()] || 0) : (progress.bestFree || 0);
      renderBoardRows(local ? [{ rank: 1, displayName: '我（本地）', score: local, isMe: true }] : [], '离线预览（上线后接入全站榜）');
    }
  }

  function renderBoardRows(items, mineTxt) {
    els.boardList.innerHTML = '';
    if (!items || !items.length) {
      var li = document.createElement('li');
      li.textContent = '暂无成绩，演进到第 10 年即可上榜！';
      els.boardList.appendChild(li);
    } else {
      items.forEach(function (it, idx) {
        var li = document.createElement('li');
        if (it.isMe) li.className = 'me';
        li.innerHTML = '<span>' + escapeHtml(String(it.rank || (idx + 1))) + '. ' + escapeHtml(it.displayName || it.name || '镇长') + '</span><b>繁荣 ' + escapeHtml(String(it.score || 0)) + '</b>';
        els.boardList.appendChild(li);
      });
    }
    els.boardMine.textContent = mineTxt || '';
  }

  async function submitExamScore() {
    if (!state || !state.examReached || state.submitted) return;
    els.btnSubmitScore.disabled = true;
    try {
      var me = await sdk.scores.me();
      if (!me.loggedIn) {
        els.btnSubmitScore.disabled = false;
        els.btnSubmitScore.textContent = '请先登录';
        return;
      }
      await sdk.scores.submit({ boardId: currentBoardId(), score: state.examScore | 0 });
      state.submitted = true;
      els.btnSubmitScore.textContent = '已提交到繁荣榜';
      saveState();
      refreshLeaderboard();
    } catch (_) {
      els.btnSubmitScore.disabled = false;
      els.btnSubmitScore.textContent = '提交暂不可用';
    }
  }

  function startNewTown(mode) {
    if (mode === 'daily' && remainingDailyRuns() <= 0) {
      els.imKicker.textContent = '今日次数已满';
      els.imTitle.textContent = '每日同种限 3 次';
      els.imBody.textContent = '今日 3 次「每日同种」已用完，可以先玩「自由演化」或明天再比同一初始命运！';
      els.infoModal.classList.remove('hidden');
      return false;
    }
    if (mode === 'daily') {
      progress.dailyRuns[todayKey()] = (progress.dailyRuns[todayKey()] || 0) + 1;
    }
    selectedVillagerId = '';
    els.inspectPill.textContent = '点镇民听听心声';
    state = createTown(mode);
    saveState();
    renderAll();
    refreshLeaderboard();
    return true;
  }

  function inspect(v) {
    selectedVillagerId = v.id;
    sfxChime();
    els.rosterList.querySelectorAll('button').forEach(function (button, i) {
      button.setAttribute('aria-pressed', state.villagers[i].id === v.id);
    });
    renderLightHud();
  }

  function confirmNewTown(mode) {
    pendingMode = mode;
    els.imKicker.textContent = '新镇 · ' + (mode === 'daily' ? '每日同种' : '自由演化');
    els.imTitle.textContent = '重新建镇？';
    els.imBody.textContent = '当前小镇的进度将被替换，历史最高分会保留。' +
      (mode === 'daily' ? '每日同种限三次，今天还可开 ' + remainingDailyRuns() + ' 次。' : '');
    document.getElementById('btnCancel').classList.remove('hidden');
    els.btnImOk.textContent = '重新建镇';
    els.infoModal.classList.remove('hidden');
  }

  function closeInfo() {
    pendingMode = '';
    document.getElementById('btnCancel').classList.add('hidden');
    els.btnImOk.textContent = '知道了';
    els.infoModal.classList.add('hidden');
  }

  document.getElementById('btnCancel').addEventListener('click', closeInfo);
  document.getElementById('btnPause').addEventListener('click', function () {
    frozen = !frozen;
    this.textContent = frozen ? '▶' : 'Ⅱ';
    this.setAttribute('aria-label', frozen ? '继续时间' : '暂停时间');
  });
  document.getElementById('councilBody').addEventListener('click', function (e) {
    var button = e.target.closest('[data-plan]');
    if (button) choosePlan(button.dataset.plan);
  });
  document.querySelectorAll('[data-tab]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('[data-tab]').forEach(function (tab) {
        document.getElementById(tab.dataset.tab).classList.toggle('hidden', tab !== btn);
        tab.classList.toggle('active', tab === btn);
      });
    });
  });

  // Event Bindings
  els.townCanvas.addEventListener('click', function (e) {
    if (!state) return;
    var rect = els.townCanvas.getBoundingClientRect ? els.townCanvas.getBoundingClientRect() : { left: 0, top: 0, width: 840, height: 440 };
    var cx = ((e.clientX || 400) - rect.left) * (840 / Math.max(1, rect.width));
    var cy = ((e.clientY || 220) - rect.top) * (440 / Math.max(1, rect.height));
    var best = null, bestD = 38;
    state.villagers.forEach(function (v) {
      var d = Math.hypot(v.x - cx, v.y - cy);
      if (d < bestD) { bestD = d; best = v; }
    });
    if (best) inspect(best);
  });

  els.btnSpeed.addEventListener('click', function () {
    speedMult = speedMult === 1 ? 2 : (speedMult === 2 ? 4 : 1);
    renderAll();
  });
  els.btnNewGame.addEventListener('click', function () { confirmNewTown(state ? state.mode : 'free'); });
  els.btnRain.addEventListener('click', castRain);
  els.btnBonfire.addEventListener('click', castBonfire);
  els.btnTeaParty.addEventListener('click', castTeaParty);
  els.btnRecruit.addEventListener('click', recruitVillager);
  els.btnSubmitScore.addEventListener('click', submitExamScore);
  els.btnContinueEndless.addEventListener('click', function () {
    if (state) { state.examDismissed = true; saveState(); renderAll(); }
  });
  els.btnRefreshBoard.addEventListener('click', refreshLeaderboard);

  document.querySelectorAll('#modeSeg .seg').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (state.mode !== btn.dataset.mode) confirmNewTown(btn.dataset.mode);
    });
  });

  els.btnSound.addEventListener('click', function () {
    if (platformMuted) return;
    soundOn = !soundOn;
    saveState();
    renderAll();
  });

  els.btnHelp.addEventListener('click', function () {
    sdk.ui.showTutorial().catch(function () {
      els.imKicker.textContent = '镇长手册';
      els.imTitle.textContent = '后山镇怎么演化？';
      els.imBody.textContent =
        '1. 在议事堂选择本季的镇务，每晚交易一次，季末达标奖励 80 早币。点镇民可看心声，点倍速可切换时间流速。\n' +
        '2. 小镇直接与「一亩三分地」农田相连：放春雨催熟余粮，开麦香坊做早点，建茶馆工坊与温泉提高全镇早币与幸福度。\n' +
        '3. 达到第 10 年自动结算综合繁荣分冲击排行榜，之后也能留下来无限养老！';
      els.infoModal.classList.remove('hidden');
    });
  });
  els.btnImOk.addEventListener('click', function () {
    var next = pendingMode;
    closeInfo();
    if (next) startNewTown(next);
  });
  els.btnHome.addEventListener('click', function () {
    saveState();
    if (hasSdk && sdk.ui && sdk.ui.goHome) sdk.ui.goHome();
    else els.btnHelp.click();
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
  if (saved && saved.progress) progress = mergeProgress(progress, saved.progress);
  if (saved && typeof saved.soundOn === 'boolean' && !platformMuted) soundOn = saved.soundOn;

  if (saved && saved.town && Array.isArray(saved.town.villagers)) {
    state = saved.town;
    if (!sdkSaved && bakSaved) saveState();
  } else {
    state = createTown('free');
    saveState();
  }

  renderAll();
  refreshLeaderboard();
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(frameLoop);
})();
