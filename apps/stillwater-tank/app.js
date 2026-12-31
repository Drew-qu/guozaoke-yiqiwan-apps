(async function () {
  'use strict';

  var SAVE_KEY = 'gzk.stillwater.v1';
  var LOCAL_BAK_KEY = 'gzk.stillwater.v1.bak';
  var BOARD_BEAUTY = 'stillwater-tank-beauty';

  var TANKS = [
    { lv: 1, name: '桌面方缸', fishCap: 5, decorCap: 4, unlockBeauty: 0, unlockCost: 0 },
    { lv: 2, name: '溪流长景缸', fishCap: 9, decorCap: 6, unlockBeauty: 380, unlockCost: 260, unlockReq: '颜值分达 380 且拥有至少 4 种图鉴即可扩容！' },
    { lv: 3, name: '深海夜光巨缸', fishCap: 14, decorCap: 8, unlockBeauty: 950, unlockCost: 620, unlockReq: '颜值分达 950 且成功繁育 2 次即可解锁！' }
  ];

  var FILTER_UPGRADES = [
    { lv: 1, name: '基础海绵泵', cost: 120, dirtyFactor: 1.0, oxyBonus: 0 },
    { lv: 2, name: '瀑布净水泵', cost: 260, dirtyFactor: 0.72, oxyBonus: 6 },
    { lv: 3, name: '双桶静音过滤', cost: 540, dirtyFactor: 0.48, oxyBonus: 14 },
    { lv: 4, name: '生态微循环系统', cost: 0, dirtyFactor: 0.28, oxyBonus: 24 }
  ];

  var SPECIES = [
    { id: 'neon',    name: '霓虹灯鱼',   emoji: '🐠', cost: 35,  beauty: 42,  income: 2, minTemp: 22, maxTemp: 27, role: 'school', body: '#36c7e8', fin: '#ef5b5b', shape: 'slim',  unlockLv: 1 },
    { id: 'guppy',   name: '扇尾孔雀鱼', emoji: '🐟', cost: 45,  beauty: 54,  income: 3, minTemp: 23, maxTemp: 28, role: 'normal', body: '#f0b23a', fin: '#f06278', shape: 'fan',   unlockLv: 1 },
    { id: 'shrimp',  name: '樱花除藻虾', emoji: '🦐', cost: 40,  beauty: 36,  income: 1, minTemp: 19, maxTemp: 26, role: 'cleaner', cleanPower: 0.55, body: '#f26a6a', fin: '#ff9e9e', shape: 'shrimp', unlockLv: 1 },
    { id: 'goldfish',name: '东湖小金鲤', emoji: '🎏', cost: 65,  beauty: 74,  income: 4, minTemp: 18, maxTemp: 24, role: 'normal', body: '#f5763b', fin: '#ffdf88', shape: 'plump', unlockLv: 1 },
    { id: 'cory',    name: '熊猫鼠鱼',   emoji: '🐋', cost: 58,  beauty: 62,  income: 3, minTemp: 21, maxTemp: 26, role: 'cleaner', cleanPower: 0.65, body: '#e8edf2', fin: '#2d3742', shape: 'bottom', unlockLv: 1 },
    { id: 'betta',   name: '琉璃半月斗鱼', emoji: '🪷', cost: 95, beauty: 108, income: 6, minTemp: 24, maxTemp: 29, role: 'normal', body: '#456be6', fin: '#76b5ff', shape: 'veil',  unlockLv: 1 },
    { id: 'angel',   name: '神仙燕鱼',   emoji: '👼', cost: 130, beauty: 135, income: 7, minTemp: 24, maxTemp: 28, role: 'normal', body: '#e8edf5', fin: '#32485c', shape: 'tall',  unlockLv: 2 },
    { id: 'sakura_carp', name: '樱雪锦鲤', emoji: '🌸', cost: 165, beauty: 168, income: 9, minTemp: 18, maxTemp: 25, role: 'normal', body: '#ffccd9', fin: '#f2577c', shape: 'plump', unlockLv: 2 },
    { id: 'butterfly', name: '蝶尾兰寿', emoji: '🦋', cost: 195, beauty: 196, income: 10, minTemp: 19, maxTemp: 25, role: 'normal', body: '#f0513c', fin: '#ffffff', shape: 'fan',  unlockLv: 2 },
    { id: 'discus',  name: '七彩神仙鱼', emoji: '🌈', cost: 260, beauty: 265, income: 14, minTemp: 26, maxTemp: 30, role: 'normal', body: '#37b49b', fin: '#f29544', shape: 'tall',  unlockLv: 3 },
    { id: 'jelly',   name: '月光水母',   emoji: '🪼', cost: 310, beauty: 320, income: 16, minTemp: 20, maxTemp: 26, role: 'glow',   body: '#88e8ff', fin: '#c4a8ff', shape: 'jelly', unlockLv: 3 },
    { id: 'mandarin',name: '星夜麒麟鱼', emoji: '✨', cost: 360, beauty: 380, income: 20, minTemp: 24, maxTemp: 28, role: 'glow',   body: '#2a6ef0', fin: '#f7a531', shape: 'veil',  unlockLv: 3 }
  ];

  var DECORS = [
    { id: 'plant',    name: '绿菊水草丛', cost: 45,  beauty: 48,  oxy: 12, clean: 0.08, x: 0.14, desc: '产氧大户（溶氧+12），随水流柔美摇曳。' },
    { id: 'driftwood',name: '溪流拱形沉木', cost: 75, beauty: 78, oxy: 2,  clean: 0.05, x: 0.38, desc: '营造自然栖息拱门，提升鱼群安全感。' },
    { id: 'rock',     name: '青苔太湖石', cost: 90,  beauty: 92,  oxy: 4,  clean: 0.12, x: 0.72, desc: '附着硝化益生菌，持续稳定水质。' },
    { id: 'fern',     name: '皇冠水蕨',   cost: 110, beauty: 112, oxy: 18, clean: 0.10, x: 0.86, desc: '高产氧大型水草（溶氧+18）。' },
    { id: 'crane_stone', name: '微缩黄鹤石景', cost: 180, beauty: 190, oxy: 5, clean: 0.05, x: 0.56, desc: '江城特色微缩名楼石雕，颜值爆涨！' },
    { id: 'ship',     name: '迷你沉船造景', cost: 220, beauty: 230, oxy: 6,  clean: 0.08, x: 0.25, desc: '小鱼最喜欢钻进船舱捉迷藏。' },
    { id: 'anemone',  name: '荧光夜光海葵', cost: 280, beauty: 300, oxy: 10, clean: 0.10, x: 0.65, desc: '月夜灯光下散发迷人蓝绿荧光。' },
    { id: 'coral',    name: '七彩珊瑚礁', cost: 350, beauty: 380, oxy: 14, clean: 0.15, x: 0.48, desc: '深海级旗舰生态造景，大幅拉高颜值分！' }
  ];

  var VARIANTS = [
    { id: 'normal', name: '原生色', mult: 1.0, body: null, fin: null },
    { id: 'gold',   name: '星河金', mult: 1.65, body: '#ffd35c', fin: '#fff3c4' },
    { id: 'sakura', name: '樱粉玉', mult: 1.65, body: '#ff9ec0', fin: '#ffe8f0' },
    { id: 'azure',  name: '琉璃青', mult: 1.75, body: '#52e3e8', fin: '#c4ffff' }
  ];

  var LIGHTS = [
    { id: 'morning', label: '晨光灯' },
    { id: 'sunset',  label: '日落灯' },
    { id: 'night',   label: '月夜灯' }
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
    btnHome: document.getElementById('btnHome'),
    btnLight: document.getElementById('btnLight'),
    btnSound: document.getElementById('btnSound'),
    btnHelp: document.getElementById('btnHelp'),
    hudPearls: document.getElementById('hudPearls'),
    hudIncome: document.getElementById('hudIncome'),
    hudBeauty: document.getElementById('hudBeauty'),
    hudTankCap: document.getElementById('hudTankCap'),
    hudWater: document.getElementById('hudWater'),
    hudWaterStatus: document.getElementById('hudWaterStatus'),
    hudTemp: document.getElementById('hudTemp'),
    btnTempDown: document.getElementById('btnTempDown'),
    btnTempUp: document.getElementById('btnTempUp'),
    tankCanvas: document.getElementById('tankCanvas'),
    ecoTipPill: document.getElementById('ecoTipPill'),
    variantCountPill: document.getElementById('variantCountPill'),
    floatLayer: document.getElementById('floatLayer'),
    btnFeed: document.getElementById('btnFeed'),
    btnClean: document.getElementById('btnClean'),
    btnBreed: document.getElementById('btnBreed'),
    btnUpgradeFilter: document.getElementById('btnUpgradeFilter'),
    tabFishCnt: document.getElementById('tabFishCnt'),
    tabBody: document.getElementById('tabBody'),
    dexCount: document.getElementById('dexCount'),
    dexGrid: document.getElementById('dexGrid'),
    logList: document.getElementById('logList'),
    btnSubmitScore: document.getElementById('btnSubmitScore'),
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

  var ctx = els.tankCanvas && els.tankCanvas.getContext ? els.tankCanvas.getContext('2d') : null;
  var ratio = Math.min(window.devicePixelRatio || 1, 2);
  els.tankCanvas.width = 840 * ratio;
  els.tankCanvas.height = 440 * ratio;
  ctx.scale(ratio, ratio);
  var reef = makeReef(ctx);
  var zone = 1;
  var zoneNames = ['左岸浅滩','中央光带','右岸育床'];
  var soundOn = true;
  var platformMuted = false;
  var paused = false;
  var audioCtx = null;
  var activeTab = 'roster';

  var state = null;
  var foods = [];
  var bubbles = [];
  var ripples = [];
  var animT = 0;
  var lastFrameMs = 0;
  var ecoAccumSec = 0;
  var nextFishSeq = 10;

  function getSpecies(id) {
    for (var i = 0; i < SPECIES.length; i++) {
      if (SPECIES[i].id === id) return SPECIES[i];
    }
    return SPECIES[0];
  }

  function getDecor(id) {
    for (var i = 0; i < DECORS.length; i++) {
      if (DECORS[i].id === id) return DECORS[i];
    }
    return null;
  }

  function getVariant(id) {
    for (var i = 0; i < VARIANTS.length; i++) {
      if (VARIANTS[i].id === id) return VARIANTS[i];
    }
    return VARIANTS[0];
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

  function sfxBubble() { tone(440, 0.05, 'sine', 0.025, 0); tone(620, 0.06, 'sine', 0.02, 0.04); }
  function sfxPearl() { tone(740, 0.07, 'sine', 0.03, 0); tone(1020, 0.09, 'sine', 0.03, 0.06); }
  function sfxSplash() { tone(320, 0.08, 'triangle', 0.03, 0); tone(480, 0.09, 'triangle', 0.025, 0.05); }
  function sfxWarn() { tone(210, 0.12, 'sawtooth', 0.02, 0); }

  function spawnFishEntity(speciesId, variantId, lv, xPct, yPct) {
    var x = (xPct !== undefined ? xPct : (0.2 + Math.random() * 0.6)) * 840;
    var y = (yPct !== undefined ? yPct : (0.25 + Math.random() * 0.5)) * 440;
    return {
      uid: 'f' + (nextFishSeq++),
      speciesId: speciesId,
      variantId: variantId || 'normal',
      lv: lv || 1,
      growth: 0,
      hunger: 84,
      happy: 86,
      x: x,
      y: y,
      vx: (Math.random() < 0.5 ? -1 : 1) * (28 + Math.random() * 24),
      vy: (Math.random() - 0.5) * 12,
      phase: Math.random() * Math.PI * 2
    };
  }

  function createInitialState() {
    var f1 = spawnFishEntity('neon', 'normal', 2, 0.35, 0.42);
    var f2 = spawnFishEntity('guppy', 'normal', 2, 0.62, 0.52);
    return {
      v: 1,
      pearls: 180,
      tankLv: 1,
      filterLv: 1,
      lightIdx: 0,
      water: 94,
      temp: 24,
      breedCount: 0,
      bestBeauty: 0,
      fishes: [f1, f2],
      decors: ['plant'],
      dex: { neon: true, guppy: true },
      logs: ['欢迎来到静水微缸！点击水面可以精准撒鱼食或逗鱼。'],
      lastTickAt: Date.now()
    };
  }

  function currentTankCfg() {
    return TANKS[Math.max(0, Math.min(TANKS.length - 1, (state ? state.tankLv : 1) - 1))];
  }

  function currentFilterCfg() {
    return FILTER_UPGRADES[Math.max(0, Math.min(FILTER_UPGRADES.length - 1, (state ? state.filterLv : 1) - 1))];
  }

  // Old saves have fixed positions, which determine their initial zones.
  function areaFor(id) {
    var saved = state.locations && state.locations[id];
    return Number.isInteger(saved) ? saved : Math.floor(getDecor(id).x * 3);
  }

  function areaItems(index) {
    return state.decors.filter(function(id) { return areaFor(id) === index; });
  }

  function positionOf(id) {
    var index = areaFor(id);
    var group = areaItems(index);
    return index * 280 + 34 + 212 * (group.indexOf(id)+1)/(group.length+1);
  }

  function place(id) {
    state.locations = state.locations || {};
    state.locations[id] = zone;
    addLog(getDecor(id).name + '移至' + zoneNames[zone] + '。');
    sfxBubble();
    saveState();
    renderAll();
  }

  function computeOxygen() {
    if (!state) return 85;
    var base = 68 + currentFilterCfg().oxyBonus + areaItems(1).length * 5;
    state.decors.forEach(function (did) {
      var d = getDecor(did);
      if (d) base += d.oxy;
    });
    var bioLoad = state.fishes.length * 4.2;
    return Math.max(15, Math.min(100, Math.round(base - bioLoad)));
  }

  function fishTempFit(f) {
    var sp = getSpecies(f.speciesId);
    return state.temp >= sp.minTemp && state.temp <= sp.maxTemp;
  }

  function computeBeautyScore() {
    if (!state) return 0;
    var oxy = computeOxygen();
    var envFactor = (Math.max(40, state.water) / 100) * 0.6 + (Math.max(40, oxy) / 100) * 0.4;
    var sum = 0;
    var uniqueSp = {};
    state.fishes.forEach(function (f) {
      var sp = getSpecies(f.speciesId);
      var vr = getVariant(f.variantId);
      var lvMult = f.lv === 1 ? 0.75 : (f.lv === 2 ? 1.0 : 1.32);
      var fitBonus = fishTempFit(f) ? 1.12 : 0.85;
      sum += sp.beauty * vr.mult * lvMult * fitBonus;
      uniqueSp[f.speciesId] = true;
    });
    state.decors.forEach(function (did) {
      var d = getDecor(did);
      if (d) sum += d.beauty;
    });
    sum += Object.keys(uniqueSp).length * 24;
    if (state.lightIdx === 2) sum += 30;
    return Math.round(sum * envFactor);
  }

  function computeIncomePer10s() {
    if (!state) return 0;
    var total = 1;
    var waterOk = state.water >= 55 ? 1 : 0.5;
    state.fishes.forEach(function (f) {
      var sp = getSpecies(f.speciesId);
      var vr = getVariant(f.variantId);
      var lvM = f.lv === 3 ? 1.35 : (f.lv === 2 ? 1.0 : 0.65);
      var fit = fishTempFit(f) ? 1.15 : 0.8;
      total += sp.income * vr.mult * lvM * fit * waterOk;
    });
    return Math.max(1, Math.round(total));
  }

  function canBreedPair() {
    if (!state) return null;
    var tank = currentTankCfg();
    if (state.brood || state.fishes.length >= tank.fishCap) return null;
    var map = {};
    for (var i = 0; i < state.fishes.length; i++) {
      var f = state.fishes[i];
      if (f.lv >= 2 && f.happy >= 72 && f.hunger >= 55) {
        map[f.speciesId] = (map[f.speciesId] || 0) + 1;
        if (map[f.speciesId] >= 2) return f.speciesId;
      }
    }
    return null;
  }

  function addLog(text) {
    if (!state) return;
    state.logs.unshift(text);
    if (state.logs.length > 24) state.logs.length = 24;
  }

  function addFloatText(text, pctX, pctY, col) {
    if (!els.floatLayer) return;
    var sp = document.createElement('span');
    sp.className = 'float-num';
    sp.textContent = text;
    sp.style.left = (pctX !== undefined ? pctX : (30 + Math.random() * 40)) + '%';
    sp.style.top = (pctY !== undefined ? pctY : (35 + Math.random() * 25)) + '%';
    if (col) sp.style.color = col;
    els.floatLayer.appendChild(sp);
    setTimeout(function () { if (sp.parentNode) sp.parentNode.removeChild(sp); }, 1050);
  }

  function safeParse(raw) {
    if (!raw) return null;
    if (typeof raw === 'string') {
      try { return JSON.parse(raw); } catch (_) { return null; }
    }
    return typeof raw === 'object' ? raw : null;
  }

  function pickLatestSaved(sdkSaved, bakSaved) {
    var a = safeParse(sdkSaved);
    var b = safeParse(bakSaved);
    if (!a) return b;
    if (!b) return a;
    return (Number(b.savedAt) || 0) > (Number(a.savedAt) || 0) ? b : a;
  }

  function saveState() {
    if (!state) return;
    state.lastTickAt = Date.now();
    state.bestBeauty = Math.max(state.bestBeauty || 0, computeBeautyScore());
    var payload = {
      tank: state,
      soundOn: soundOn,
      savedAt: Date.now()
    };
    try { localStorage.setItem(LOCAL_BAK_KEY, JSON.stringify(payload)); } catch (_) {}
    try { Promise.resolve(sdk.storage.set(SAVE_KEY, payload)).catch(function () {}); } catch (_) {}
  }

  // Gameplay Actions
  function dropFoodAt(xPx, yPx, count) {
    if (!state) return;
    var n = count || 3;
    for (var i = 0; i < n; i++) {
      foods.push({
        x: Math.max(40, Math.min(800, xPx + (Math.random() - 0.5) * 44)),
        y: Math.max(58, Math.min(280, yPx + (Math.random() - 0.5) * 14)),
        vy: 16 + Math.random() * 10
      });
    }
    if (foods.length > 24) foods.splice(0, foods.length - 24);
    ripples.push({ x: xPx, y: Math.max(58, yPx), r: 6, alpha: 0.9 });
    sfxBubble();
  }

  function feedAction() {
    dropFoodAt(220 + Math.random() * 400, 66, 5);
    addFloatText('撒下鱼食', 50, 22, '#ffe9a8');
  }

  function cleanWaterAction() {
    if (!state) return;
    state.water = Math.min(100, state.water + 34);
    state.fishes.forEach(function (f) { f.happy = Math.min(100, f.happy + 6); });
    sfxSplash();
    addLog('换入 1/3 新鲜静水，水质恢复到 ' + Math.round(state.water) + '%！');
    addFloatText('💧 水质清澈 +34%', 50, 32, '#92f0ff');
    saveState();
    renderAll();
  }

  function breedFishAction() {
    var spId = canBreedPair();
    if (!spId) {
      sfxWarn();
      addLog('需要缸内留有空位，且有 2 条同种饱食快乐成鱼（Lv2+）才能繁育！');
      renderAll();
      return false;
    }
    state.brood = { id:spId, seconds:0 };
    addLog(getSpecies(spId).name + '的鱼卵送进了育床，保持水质与溶氧即可孵化。');
    sfxBubble();
    saveState();
    renderAll();
    return true;
  }

  function mutationRate() {
    return 25 + 5 * Math.min(3,areaItems(2).length);
  }

  function broodProblem() {
    var sp = getSpecies(state.brood.id);
    if (state.water < 70) return '水质低于 70%，请换水。';
    if (computeOxygen() < 60) return '溶氧不足 60%，把造景移到中央或升级滤水。';
    if (state.temp < sp.minTemp || state.temp > sp.maxTemp) return '请调温至 ' + sp.minTemp + '–' + sp.maxTemp + '°C。';
    return '';
  }

  function showBrood() {
    var bar = document.getElementById('broodProgress');
    var label = document.getElementById('broodText');
    document.getElementById('broodRate').textContent = '异色概率 ' + mutationRate() + '%';
    bar.classList.toggle('hidden',!state.brood);
    if (state.brood) {
      bar.value = state.brood.seconds;
      label.textContent = getSpecies(state.brood.id).name + ' · ' + (broodProblem() || '孵化中，剩余 ' + Math.ceil(30-state.brood.seconds) + ' 秒');
    } else if (state.fishes.length >= currentTankCfg().fishCap) {
      label.textContent = '鱼缸已满，先放归或扩缸为鱼苗留出位置。';
    } else if (canBreedPair()) {
      label.textContent = getSpecies(canBreedPair()).name + '已配对，点「繁育」孵化。右岸每件造景提升 5% 异色概率，最高 40%。';
    } else {
      label.textContent = '养成两条同种 Lv2 成鱼，饱食达 55、快乐达 72 即可繁育。';
    }
  }

  function incubate(dt) {
    if (!state.brood || broodProblem()) return;
    var prev = Math.floor(state.brood.seconds);
    state.brood.seconds += dt;
    if (state.brood.seconds < 30) {
      if (Math.floor(state.brood.seconds) !== prev) showBrood();
      return;
    }
    var spId = state.brood.id;
    state.brood = null;
    var sp = getSpecies(spId);
    var isMutant = Math.random()*100 < mutationRate();
    var varPool = ['gold', 'sakura', 'azure'];
    var vrId = isMutant ? varPool[Math.floor(Math.random() * varPool.length)] : 'normal';
    var vr = getVariant(vrId);
    var baby = spawnFishEntity(spId, vrId, 1, 0.81, 0.72);
    state.fishes.push(baby);
    state.breedCount += 1;
    state.dex[spId] = true;
    sfxPearl();
    addLog(isMutant
      ? ('✨ 惊喜变异！成功繁育出「' + vr.name + ' · ' + sp.name + '」（颜值×' + vr.mult + '）！')
      : ('🥚 成功繁育出 1 条「' + sp.name + '」幼苗！'));
    addFloatText(isMutant ? ('✨ ' + vr.name + sp.name) : ('🥚 新生' + sp.name), 50, 48, '#ffd470');
    saveState();
    renderAll();
    return true;
  }

  function upgradeFilterAction() {
    if (!state) return false;
    var flv = currentFilterCfg();
    if (!flv.cost || state.pearls < flv.cost) { sfxWarn(); return false; }
    state.pearls -= flv.cost;
    state.filterLv += 1;
    var nf = currentFilterCfg();
    sfxPearl();
    addLog('硬件升级至「' + nf.name + '」，水浊大幅减缓、溶氧+' + nf.oxyBonus + '！');
    saveState();
    renderAll();
    return true;
  }

  function buyFish(speciesId) {
    if (!state) return false;
    var tank = currentTankCfg();
    if (state.fishes.length + (state.brood ? 1 : 0) >= tank.fishCap) {
      sfxWarn();
      addLog('鱼缸容量已满（' + tank.fishCap + ' 条），请先换大鱼缸或放生多余小鱼！');
      renderAll();
      return false;
    }
    var sp = getSpecies(speciesId);
    if (!sp || sp.unlockLv > state.tankLv || state.pearls < sp.cost) {
      sfxWarn();
      return false;
    }
    state.pearls -= sp.cost;
    var f = spawnFishEntity(speciesId, 'normal', 1);
    state.fishes.push(f);
    state.dex[speciesId] = true;
    sfxPearl();
    addLog('迎来新伙伴「' + sp.name + '」，当前鱼群 ' + state.fishes.length + '/' + tank.fishCap + '。');
    saveState();
    renderAll();
    return true;
  }

  function sellFish(uid) {
    if (!state || state.fishes.length <= 1) {
      sfxWarn();
      addLog('至少留 1 条鱼陪伴静水微缸吧～');
      renderAll();
      return;
    }
    for (var i = 0; i < state.fishes.length; i++) {
      if (state.fishes[i].uid === uid) {
        var f = state.fishes[i];
        var sp = getSpecies(f.speciesId);
        var refund = Math.round(sp.cost * 0.65 * (f.lv >= 2 ? 1.3 : 1));
        state.pearls += refund;
        state.fishes.splice(i, 1);
        sfxPearl();
        addLog('将「' + sp.name + '」放归清溪，获 🐚' + refund + ' 珍珠赠礼。');
        saveState();
        renderAll();
        return;
      }
    }
  }

  function buyDecor(decorId) {
    if (!state) return false;
    var tank = currentTankCfg();
    var d = getDecor(decorId);
    if (!d || state.decors.indexOf(decorId) >= 0) return false;
    if (state.decors.length >= tank.decorCap) {
      sfxWarn();
      addLog('造景槽位已满（' + tank.decorCap + ' 个），升级更大鱼缸可摆更多造景！');
      renderAll();
      return false;
    }
    if (state.pearls < d.cost) { sfxWarn(); return false; }
    state.pearls -= d.cost;
    state.decors.push(decorId);
    state.locations = state.locations || {};
    state.locations[decorId] = zone;
    sfxPearl();
    addLog('摆入造景「' + d.name + '」（颜值+' + d.beauty + '，溶氧+' + d.oxy + '）！');
    saveState();
    renderAll();
    return true;
  }

  function upgradeTank(targetLv) {
    if (!state || targetLv !== state.tankLv + 1) return false;
    var tCfg = TANKS[targetLv - 1];
    if (!tCfg) return false;
    var b = Math.max(state.bestBeauty || 0, computeBeautyScore());
    var dexCnt = Object.keys(state.dex).length;
    var okCond = targetLv === 2 ? (b >= 380 && dexCnt >= 4) : (b >= 950 && state.breedCount >= 2);
    if (!okCond || state.pearls < tCfg.unlockCost) {
      sfxWarn();
      return false;
    }
    state.pearls -= tCfg.unlockCost;
    state.tankLv = targetLv;
    sfxPearl();
    addLog('🎉 扩容成功！搬入「Lv' + tCfg.lv + ' ' + tCfg.name + '」（容量 ' + tCfg.fishCap + ' 条鱼 · ' + tCfg.decorCap + ' 格造景）！');
    saveState();
    renderAll();
    return true;
  }

  function stepSimulation(dt) {
    if (!state) return;
    // Bubbles
    if (bubbles.length < 18 && Math.random() < dt * 4.5) {
      bubbles.push({
        x: 70 + Math.random() * 700,
        y: 390,
        r: 2 + Math.random() * 4,
        vy: 26 + Math.random() * 24,
        wob: Math.random() * Math.PI * 2
      });
    }
    for (var bi = bubbles.length - 1; bi >= 0; bi--) {
      var b = bubbles[bi];
      b.y -= b.vy * dt;
      b.x += Math.sin(animT * 3 + b.wob) * 10 * dt;
      if (b.y < 52) bubbles.splice(bi, 1);
    }

    // Ripples
    for (var ri = ripples.length - 1; ri >= 0; ri--) {
      var rp = ripples[ri];
      rp.r += 48 * dt;
      rp.alpha -= 0.75 * dt;
      if (rp.alpha <= 0) ripples.splice(ri, 1);
    }

    // Foods sinking
    for (var fi = foods.length - 1; fi >= 0; fi--) {
      var fd = foods[fi];
      fd.y += fd.vy * dt;
      if (fd.y > 405) foods.splice(fi, 1);
    }

    incubate(dt);
    var fed = false;
    // Fish AI steering + eating
    state.fishes.forEach(function (f) {
      f.phase += dt * 7;
      var target = null;
      var bestDist = 1e9;
      for (var k = 0; k < foods.length; k++) {
        var d = Math.hypot(foods[k].x - f.x, foods[k].y - f.y);
        if (d < bestDist) { bestDist = d; target = foods[k]; }
      }
      if (target && bestDist < 410) {
        var dx = target.x - f.x;
        var dy = target.y - f.y;
        var dist = Math.max(1, Math.hypot(dx, dy));
        f.vx += ((dx / dist) * 95 - f.vx) * Math.min(1, dt * 4.5);
        f.vy += ((dy / dist) * 75 - f.vy) * Math.min(1, dt * 4.5);
        if (dist < 18) {
          var eatIdx = foods.indexOf(target);
          if (eatIdx >= 0) foods.splice(eatIdx, 1);
          f.hunger = Math.min(100, f.hunger + 18);
          f.happy = Math.min(100, f.happy + 5);
          fed = true;
          if (f.lv < 3) f.growth += 26;
          if (f.lv === 1 && f.growth >= 100) {
            f.lv = 2; f.growth = 0;
            addLog(getSpecies(f.speciesId).name + (f.speciesId === 'shrimp' ? ' 蜕壳长成成虾了！' : (f.speciesId === 'jelly' ? ' 舒展成成年水母了！' : ' 长大成鱼了！')));
          } else if (f.lv === 2 && f.growth >= 180) {
            f.lv = 3; f.growth = 0;
            addLog(getSpecies(f.speciesId).name + (f.speciesId === 'shrimp' ? ' 蜕变为炫彩红虾✨！' : (f.speciesId === 'jelly' ? ' 蜕变为炫彩荧光✨！' : ' 蜕变为炫彩成鱼✨！')));
          }
          sfxBubble();
        }
      } else {
        var spMove = getSpecies(f.speciesId);
        if (Math.random() < dt * 0.65) {
          f.vy += (Math.random() - 0.5) * (spMove.shape === 'jelly' ? 14 : 24);
          f.vx += (Math.random() < 0.12 ? -f.vx * 1.4 : (Math.random() - 0.5) * 14);
        }
        // Separate nearby fish while keeping schools loosely aligned.
        state.fishes.forEach(function (peer) {
          if (peer===f) return;
          var sx=f.x-peer.x, sy=f.y-peer.y;
          var gap=Math.max(1,Math.hypot(sx,sy));
          if (gap<82) {
            f.vx+=sx/gap*(82-gap)*dt*2;
            f.vy+=sy/gap*(82-gap)*dt*2;
          } else if (gap<210 && f.speciesId===peer.speciesId) {
            f.vx+=(peer.vx-f.vx)*dt*.65;
            f.vy+=(peer.vy-f.vy)*dt*.65;
          }
        });
        // Bottom dwellers (shrimp & cory) gently gravitate near the sand/plants when idle
        if (spMove.shape === 'shrimp' || spMove.shape === 'bottom') {
          if (f.y < 310) f.vy += 18 * dt;
        } else if (spMove.shape === 'jelly') {
          f.vy += Math.sin(f.phase * 0.45) * 20 * dt;
          if (f.y > 320) f.vy -= 22 * dt;
        }
        var maxSpd = spMove.shape === 'jelly' ? 36 : (spMove.shape === 'shrimp' ? 52 : 68);
        var spd = Math.hypot(f.vx, f.vy);
        if (spd < 16) f.vx = (f.vx >= 0 ? 1 : -1) * 24;
        if (spd > maxSpd) { f.vx *= maxSpd / spd; f.vy *= maxSpd / spd; }
      }

      f.x += f.vx * dt;
      f.y += f.vy * dt;
      if (f.x < 46) { f.x = 46; f.vx = Math.abs(f.vx); }
      if (f.x > 794) { f.x = 794; f.vx = -Math.abs(f.vx); }
      if (f.y < 76) { f.y = 76; f.vy = Math.abs(f.vy); }
      if (f.y > 382) { f.y = 382; f.vy = -Math.abs(f.vy); }
    });

    if (fed) { renderAll(); saveState(); }
    // Periodic ecology & pearl tick every 10s
    ecoAccumSec += dt;
    if (ecoAccumSec >= 10) {
      ecoAccumSec -= 10;
      applyEcologyStep(1);
    }
  }

  function applyEcologyStep(steps) {
    if (!state || steps <= 0) return;
    var flv = currentFilterCfg();
    var cleanerPower = 0;
    state.fishes.forEach(function (f) {
      var sp = getSpecies(f.speciesId);
      if (sp.role === 'cleaner') cleanerPower += sp.cleanPower || 0.5;
    });
    var decorClean = areaItems(0).length * 0.18;
    state.decors.forEach(function (did) {
      var d = getDecor(did);
      if (d) decorClean += d.clean || 0;
    });
    var dirtPerStep = Math.max(0.18, (state.fishes.length * 0.48 * flv.dirtyFactor) - cleanerPower * 0.55 - decorClean);
    state.water = Math.max(20, state.water - dirtPerStep * steps);

    var earned = computeIncomePer10s() * steps;
    state.pearls += earned;
    state.fishes.forEach(function (f) {
      f.hunger = Math.max(15, f.hunger - 1.2 * steps);
      var fit = fishTempFit(f);
      f.happy = Math.max(20, Math.min(100, f.happy + ((fit && state.water >= 65 && f.hunger >= 40) ? 1.2 : -1.5) * steps));
    });
    saveState();
    renderAll();
  }

  function drawEye(x, y, r, irisCol) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    if (irisCol) {
      ctx.strokeStyle = irisCol;
      ctx.lineWidth = Math.max(1, r * 0.42);
      ctx.stroke();
    }
    ctx.fillStyle = '#111820';
    ctx.beginPath(); ctx.arc(x + r * 0.25, y, r * 0.52, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath(); ctx.arc(x - r * 0.18, y - r * 0.28, r * 0.22, 0, Math.PI * 2); ctx.fill();
  }

  function drawForkTail(x0, len, spread, wag, col, alpha) {
    ctx.save();
    ctx.fillStyle = col;
    if (alpha !== undefined) ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.moveTo(x0, 0);
    ctx.quadraticCurveTo(x0 - len * 0.55, -spread * 0.75 + wag * 0.4, x0 - len, -spread + wag);
    ctx.lineTo(x0 - len * 0.62, wag * 0.35);
    ctx.lineTo(x0 - len, spread + wag);
    ctx.quadraticCurveTo(x0 - len * 0.55, spread * 0.75 + wag * 0.4, x0, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawCritter(f, sp, vr, wag, lid) {
    var bodyCol = vr.body || sp.body;
    var finCol = vr.fin || sp.fin;
    var scale = f.lv === 1 ? 1.34 : (f.lv === 2 ? 1.94 : 2.25);
    var dir = f.vx >= 0 ? 1 : -1;
    var isVar = vr.id !== 'normal';

    ctx.save();
    ctx.translate(f.x, f.y);

    // Jellyfish moves vertically with pulsing bell rather than horizontal flipping
    if (sp.id === 'jelly') {
      var pulse = Math.sin(f.phase * 0.65);
      var tilt = Math.max(-0.22, Math.min(0.22, f.vx * 0.004));
      ctx.scale(scale, scale);
      ctx.rotate(tilt);

      if (f.lv === 3 || lid === 'night') {
        ctx.fillStyle = lid === 'night' ? 'rgba(136,232,255,0.18)' : 'rgba(196,168,255,0.16)';
        ctx.beginPath(); ctx.arc(0, -2, 24, 0, Math.PI * 2); ctx.fill();
      }
      // Trailing bioluminescent tentacles
      ctx.lineCap = 'round';
      for (var t = -10; t <= 10; t += 5) {
        ctx.strokeStyle = finCol;
        ctx.globalAlpha = 0.72;
        ctx.lineWidth = t === 0 ? 2.2 : 1.5;
        ctx.beginPath();
        ctx.moveTo(t, 1);
        ctx.quadraticCurveTo(t + wag * 0.7, 11, t - wag * 0.5, 22 + Math.abs(t) * 0.3);
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = 0.8;
        ctx.beginPath();
        ctx.arc(t - wag * 0.5, 22 + Math.abs(t) * 0.3, 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
      // Pulsing umbrella bell
      var bellRx = 15 + pulse * 2.2;
      var bellRy = 11.5 - pulse * 1.4;
      ctx.globalAlpha = 0.82;
      ctx.fillStyle = bodyCol;
      ctx.beginPath();
      ctx.ellipse(0, 0, bellRx, bellRy, 0, Math.PI, 0);
      ctx.quadraticCurveTo(bellRx * 0.5, 3, 0, 1);
      ctx.quadraticCurveTo(-bellRx * 0.5, 3, -bellRx, 0);
      ctx.closePath();
      ctx.fill();
      // Glowing clover inside bell
      ctx.globalAlpha = 0.68;
      ctx.fillStyle = finCol;
      ctx.beginPath();
      ctx.arc(-4, -5, 2.3, 0, Math.PI * 2);
      ctx.arc(4, -5, 2.3, 0, Math.PI * 2);
      ctx.arc(0, -8, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    ctx.scale(dir * scale, scale);
    ctx.rotate(Math.max(-.39,Math.min(.39,f.vy*.007)));

    // Subtle iridescent aura for Lv3 critters
    if (f.lv === 3) {
      ctx.fillStyle = 'rgba(255, 232, 140, 0.14)';
      ctx.beginPath(); ctx.ellipse(-2, 0, 26, 17, 0, 0, Math.PI * 2); ctx.fill();
    }

    if (sp.id === 'shrimp') {
      // Cherry shrimp: curved segmented shell, long whiskers & paddling legs
      ctx.strokeStyle = isVar ? finCol : '#ffb8b8';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(14, -2);
      ctx.quadraticCurveTo(22, -10 + wag * 0.45, 30, -11 + wag * 0.7);
      ctx.moveTo(14, 0);
      ctx.quadraticCurveTo(22, 3 - wag * 0.3, 28, 6 - wag * 0.5);
      ctx.stroke();

      // Paddling swimmeret legs underneath
      ctx.strokeStyle = finCol;
      ctx.lineWidth = 1.4;
      for (var lg = 0; lg < 4; lg++) {
        var lx = 6 - lg * 4.5;
        var lswing = Math.sin(f.phase * 1.4 + lg * 1.1) * 3;
        ctx.beginPath();
        ctx.moveTo(lx, 3);
        ctx.lineTo(lx - 1.5 + lswing, 9);
        ctx.stroke();
      }

      // Tail fan
      ctx.fillStyle = finCol;
      ctx.beginPath();
      ctx.moveTo(-16, 4);
      ctx.lineTo(-24, 1 + wag * 0.35);
      ctx.lineTo(-23, 9 + wag * 0.35);
      ctx.closePath();
      ctx.fill();

      // Segmented arched carapace & abdomen
      var segs = [
        { x: 6, y: -1, rx: 9, ry: 5.5, rot: 0.12 },
        { x: -2, y: -1.5, rx: 6, ry: 4.8, rot: -0.05 },
        { x: -8.5, y: 0, rx: 5.2, ry: 4.2, rot: -0.22 },
        { x: -14, y: 2.5, rx: 4.5, ry: 3.4, rot: -0.35 }
      ];
      segs.forEach(function (sg, idx) {
        ctx.fillStyle = idx % 2 === 0 ? bodyCol : finCol;
        ctx.globalAlpha = 0.88;
        ctx.beginPath();
        ctx.ellipse(sg.x, sg.y, sg.rx, sg.ry, sg.rot, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      // Pointy rostrum nose
      ctx.fillStyle = bodyCol;
      ctx.beginPath(); ctx.moveTo(13, -3); ctx.lineTo(18, -2); ctx.lineTo(13, 0); ctx.closePath(); ctx.fill();
      // Stalked black shrimp eye
      ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(11.5, -3.5, 1.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(11.1, -4, 0.6, 0, Math.PI * 2); ctx.fill();
    } else if (sp.id === 'neon') {
      // Neon Tetra: slim silver-blue torpedo + glowing electric cyan band + bright red rear belly
      drawForkTail(-13, 10, 7, wag, 'rgba(215,245,255,0.75)');
      // Tiny dorsal & anal fin
      ctx.fillStyle = 'rgba(205,245,255,0.68)';
      ctx.beginPath(); ctx.moveTo(0, -5); ctx.lineTo(-6, -11); ctx.lineTo(-7, -4); ctx.closePath(); ctx.fill();
      // Torpedo body
      ctx.fillStyle = isVar ? bodyCol : '#c8e4ef';
      ctx.beginPath(); ctx.ellipse(0, 0, 15, 5.5, 0, 0, Math.PI * 2); ctx.fill();
      // Signature ruby-red posterior half
      ctx.fillStyle = isVar ? finCol : '#ff3d54';
      ctx.beginPath(); ctx.ellipse(-6, 1.6, 8, 3.2, 0, 0, Math.PI * 2); ctx.fill();
      // Signature glowing electric cyan stripe
      ctx.strokeStyle = isVar ? '#ffffff' : '#24f6ff';
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(9, -1.5); ctx.quadraticCurveTo(0, -2.5, -12, -0.5); ctx.stroke();
      drawEye(9.5, -1, 2.5);
    } else if (sp.id === 'guppy') {
      // Fan-tail Guppy: slim body + giant wavy pleated spotted fan tail
      var fanGrad = ctx.createLinearGradient(-8, 0, -32, 0);
      fanGrad.addColorStop(0, bodyCol);
      fanGrad.addColorStop(1, finCol);
      ctx.fillStyle = fanGrad;
      ctx.globalAlpha = 0.88;
      ctx.beginPath();
      ctx.moveTo(-9, -2);
      ctx.quadraticCurveTo(-20, -13 + wag * 0.4, -30, -13 + wag);
      ctx.quadraticCurveTo(-26, wag * 0.5, -30, 13 + wag);
      ctx.quadraticCurveTo(-20, 13 + wag * 0.4, -9, 2);
      ctx.closePath();
      ctx.fill();
      // Fan tail spots
      ctx.globalAlpha = 0.72;
      ctx.fillStyle = isVar ? '#ffffff' : '#4a1b34';
      ctx.beginPath();
      ctx.arc(-22, -5 + wag * 0.5, 1.4, 0, Math.PI * 2);
      ctx.arc(-25, 1 + wag * 0.7, 1.5, 0, Math.PI * 2);
      ctx.arc(-21, 6 + wag * 0.6, 1.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      // Ribbon dorsal fin
      ctx.fillStyle = finCol;
      ctx.beginPath(); ctx.moveTo(1, -4.5); ctx.quadraticCurveTo(-8, -13, -15, -8 + wag * 0.35); ctx.lineTo(-7, -3.5); ctx.closePath(); ctx.fill();
      // Slender guppy body
      ctx.fillStyle = bodyCol;
      ctx.beginPath(); ctx.ellipse(1, 0, 12.5, 5.4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.beginPath(); ctx.ellipse(3, -1.5, 7, 2, 0, 0, Math.PI * 2); ctx.fill();
      drawEye(8.5, -1, 2.5);
    } else if (sp.id === 'goldfish') {
      // Plump Wuhan Goldfish: chubby body + flowing double-lobed veil tail + rosy cheek
      ctx.fillStyle = finCol;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.moveTo(-12, -1);
      ctx.quadraticCurveTo(-22, -14 + wag * 0.5, -28, -9 + wag);
      ctx.quadraticCurveTo(-21, -2 + wag * 0.4, -13, 0);
      ctx.quadraticCurveTo(-21, 3 + wag * 0.4, -27, 11 + wag);
      ctx.quadraticCurveTo(-20, 15 + wag * 0.5, -12, 2);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
      // Top dorsal crest
      ctx.fillStyle = finCol;
      ctx.beginPath(); ctx.moveTo(4, -9); ctx.quadraticCurveTo(-3, -17, -10, -8); ctx.closePath(); ctx.fill();
      // Plump goldfish body
      ctx.fillStyle = bodyCol;
      ctx.beginPath(); ctx.ellipse(0, 0, 14.5, 10.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,248,220,0.52)';
      ctx.beginPath(); ctx.ellipse(2, 4, 9, 4.5, 0, 0, Math.PI * 2); ctx.fill();
      // Cute rosy cheek & flutter fin
      ctx.fillStyle = 'rgba(255,75,95,0.4)';
      ctx.beginPath(); ctx.arc(6.5, 2.5, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = finCol;
      ctx.beginPath(); ctx.ellipse(1, 5 + wag * 0.15, 5, 2.6, 0.4, 0, Math.PI * 2); ctx.fill();
      drawEye(8.5, -2.5, 3.3);
    } else if (sp.id === 'cory') {
      // Panda Corydoras: flat bottom, arched back, black panda eye-band, dorsal fin & barbels
      var pWhite = isVar ? bodyCol : '#f1f4f8';
      var pDark = isVar ? finCol : '#222b35';
      drawForkTail(-12, 10, 8, wag, 'rgba(210,220,230,0.85)');
      // Tall black dorsal sail
      ctx.fillStyle = pDark;
      ctx.beginPath(); ctx.moveTo(2, -7); ctx.lineTo(-4, -17); ctx.lineTo(-8, -6); ctx.closePath(); ctx.fill();
      // Flat-bottomed D-shaped body
      ctx.fillStyle = pWhite;
      ctx.beginPath();
      ctx.moveTo(14, 5);
      ctx.lineTo(-13, 5);
      ctx.quadraticCurveTo(-15, -7, 0, -8.5);
      ctx.quadraticCurveTo(14, -8, 14, 5);
      ctx.closePath();
      ctx.fill();
      // Panda eye mask band & tail peduncle spot
      ctx.fillStyle = pDark;
      ctx.beginPath(); ctx.ellipse(7.5, -1, 3, 6.2, -0.15, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-10.5, 0, 2.8, 4.5, 0.1, 0, Math.PI * 2); ctx.fill();
      // Whiskers (barbels) at snout
      ctx.strokeStyle = pDark;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(13.5, 4); ctx.quadraticCurveTo(18, 5, 19, 8);
      ctx.moveTo(13, 4.5); ctx.quadraticCurveTo(16, 7, 15.5, 9.5);
      ctx.stroke();
      drawEye(7.8, -2.5, 2.4);
    } else if (sp.id === 'betta') {
      // Half-moon Betta: jewel body + 180-degree sweeping pleated veil tail & long ventral streamer
      ctx.save();
      ctx.fillStyle = finCol;
      ctx.globalAlpha = 0.78;
      // Huge pleated half-moon tail
      ctx.beginPath();
      ctx.moveTo(-10, 0);
      ctx.quadraticCurveTo(-19, -20 + wag * 0.3, -29, -15 + wag * 0.7);
      ctx.quadraticCurveTo(-33, wag * 0.5, -29, 15 + wag * 0.7);
      ctx.quadraticCurveTo(-19, 20 + wag * 0.3, -10, 0);
      ctx.closePath();
      ctx.fill();
      // Flowing dorsal & deep ventral veil fins
      ctx.beginPath();
      ctx.moveTo(2, -5);
      ctx.quadraticCurveTo(-10, -19, -20, -12 + wag * 0.35);
      ctx.lineTo(-10, -2);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(5, 5);
      ctx.quadraticCurveTo(-4, 21, -20, 15 + wag * 0.35);
      ctx.lineTo(-9, 3);
      ctx.closePath();
      ctx.fill();
      // Subtle fin ray veins
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 1;
      for (var vrIdx = -2; vrIdx <= 2; vrIdx++) {
        ctx.beginPath(); ctx.moveTo(-11, 0); ctx.lineTo(-27, vrIdx * 6 + wag * 0.5); ctx.stroke();
      }
      ctx.restore();
      // Sleek jewel betta body
      ctx.fillStyle = bodyCol;
      ctx.beginPath(); ctx.ellipse(1, 0, 13, 6.2, 0, 0, Math.PI * 2); ctx.fill();
      drawEye(9, -1.2, 2.6);
    } else if (sp.id === 'angel') {
      // Freshwater Angelfish: tall diamond body + dramatic long top & bottom streamer fins + vertical stripes
      ctx.fillStyle = 'rgba(210,228,240,0.72)';
      drawForkTail(-9, 9, 7, wag * 0.6, 'rgba(210,228,240,0.72)');
      // Tall scythe dorsal & anal streamers
      ctx.fillStyle = bodyCol;
      ctx.beginPath();
      ctx.moveTo(5, -6);
      ctx.quadraticCurveTo(-5, -21, -17, -25 + wag * 0.35);
      ctx.quadraticCurveTo(-9, -12, -9, -3);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(4, 6);
      ctx.quadraticCurveTo(-5, 21, -17, 25 - wag * 0.35);
      ctx.quadraticCurveTo(-9, 12, -9, 3);
      ctx.closePath();
      ctx.fill();
      // Diamond body
      ctx.fillStyle = bodyCol;
      ctx.beginPath();
      ctx.moveTo(13, 0);
      ctx.lineTo(0, -12);
      ctx.lineTo(-11, 0);
      ctx.lineTo(0, 12);
      ctx.closePath();
      ctx.fill();
      // Tiger stripes
      ctx.strokeStyle = finCol;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(5, -6.5); ctx.lineTo(4, 6.5);
      ctx.moveTo(-1, -10.5); ctx.lineTo(-2, 10.5);
      ctx.moveTo(-7, -5); ctx.lineTo(-7, 5);
      ctx.stroke();
      drawEye(6.5, -1.5, 2.6, '#d9534f');
    } else if (sp.id === 'sakura_carp') {
      // Sakura Kohaku Koi: graceful sleek koi body, snow-white base, sakura-vermilion blotches & barbels
      var koiBase = isVar ? bodyCol : '#fff7fa';
      drawForkTail(-15, 11, 8, wag, finCol, 0.85);
      // Graceful wing pectoral fins
      ctx.fillStyle = 'rgba(255,220,232,0.8)';
      ctx.beginPath(); ctx.ellipse(3, 6.5 + wag * 0.15, 6.5, 3, 0.45, 0, Math.PI * 2); ctx.fill();
      // Sleek koi torso
      ctx.fillStyle = koiBase;
      ctx.beginPath(); ctx.ellipse(0, 0, 17, 7.2, 0, 0, Math.PI * 2); ctx.fill();
      // Signature sakura-red kohaku patches
      ctx.fillStyle = finCol;
      ctx.beginPath(); ctx.ellipse(8, -2.2, 4.2, 3, 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-3, -2.5, 5.2, 3.6, -0.15, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-11, 0, 3, 2.6, 0, 0, Math.PI * 2); ctx.fill();
      // Delicate koi whiskers
      ctx.strokeStyle = finCol;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(16, 1); ctx.lineTo(19.5, 4); ctx.stroke();
      drawEye(11.5, -1.8, 2.4);
    } else if (sp.id === 'butterfly') {
      // Butterfly Ranchu: super round egg body (NO dorsal fin!), plump head wen, huge twin butterfly wings tail
      ctx.save();
      ctx.fillStyle = finCol;
      ctx.globalAlpha = 0.86;
      // Top butterfly wing
      ctx.beginPath();
      ctx.moveTo(-11, -1);
      ctx.quadraticCurveTo(-21, -17 + wag * 0.4, -27, -11 + wag);
      ctx.quadraticCurveTo(-24, -2 + wag * 0.4, -12, 0);
      ctx.closePath();
      ctx.fill();
      // Bottom butterfly wing
      ctx.beginPath();
      ctx.moveTo(-11, 1);
      ctx.quadraticCurveTo(-21, 17 + wag * 0.4, -27, 11 + wag);
      ctx.quadraticCurveTo(-24, 2 + wag * 0.4, -12, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      // Extra chubby round ranchu egg body (no dorsal fin!)
      ctx.fillStyle = bodyCol;
      ctx.beginPath(); ctx.ellipse(0, 0.5, 13.5, 11.2, 0, 0, Math.PI * 2); ctx.fill();
      // Cute bumpy head wen cap
      ctx.fillStyle = isVar ? finCol : '#ff6b57';
      ctx.beginPath();
      ctx.arc(10, -4.5, 3.4, 0, Math.PI * 2);
      ctx.arc(12.5, -1.5, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath(); ctx.ellipse(-2, 4.5, 7, 4, 0, 0, Math.PI * 2); ctx.fill();
      drawEye(8, -1.5, 2.8);
    } else if (sp.id === 'discus') {
      // Discus: nearly circular coin-shaped body with glowing concentric wavy bands & red iris
      ctx.fillStyle = 'rgba(200,245,245,0.68)';
      ctx.beginPath();
      ctx.moveTo(-11, 0); ctx.lineTo(-19, -6 + wag * 0.6); ctx.lineTo(-19, 6 + wag * 0.6); ctx.closePath(); ctx.fill();
      // Outer continuous dorsal/anal rim halo
      ctx.fillStyle = finCol;
      ctx.beginPath(); ctx.ellipse(-1, 0, 14.5, 14.8, 0, 0, Math.PI * 2); ctx.fill();
      // Round disc body
      ctx.fillStyle = bodyCol;
      ctx.beginPath(); ctx.ellipse(0, 0, 13.2, 12.2, 0, 0, Math.PI * 2); ctx.fill();
      // Signature wavy turquoise & gold concentric bands
      ctx.strokeStyle = isVar ? '#ffffff' : '#6ef7e6';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-9, -6); ctx.quadraticCurveTo(0, -8, 9, -4);
      ctx.moveTo(-10, 0); ctx.quadraticCurveTo(0, -2, 10, 0);
      ctx.moveTo(-9, 6); ctx.quadraticCurveTo(0, 8, 9, 4);
      ctx.stroke();
      drawEye(7.5, -2, 2.7, '#e63946');
    } else {
      // Mandarin Dragonet (星夜麒麟鱼): tall pointed spine dorsal sail, fan pectoral fin, psychedelic starry markings
      // Rounded fan tail
      ctx.fillStyle = finCol;
      ctx.beginPath();
      ctx.moveTo(-11, 0);
      ctx.quadraticCurveTo(-22, -10 + wag, -24, wag * 0.4);
      ctx.quadraticCurveTo(-22, 10 + wag, -11, 0);
      ctx.closePath();
      ctx.fill();
      // Tall pointed crown dorsal spine + second rear dorsal sail
      ctx.fillStyle = finCol;
      ctx.beginPath(); ctx.moveTo(4, -6); ctx.lineTo(-1, -20); ctx.lineTo(-6, -6); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-6, -5); ctx.quadraticCurveTo(-11, -13, -15, -6); ctx.lineTo(-12, -3); ctx.closePath(); ctx.fill();
      // Sculpted dragonet body
      ctx.fillStyle = bodyCol;
      ctx.beginPath(); ctx.ellipse(0, 0, 14.5, 7.2, 0, 0, Math.PI * 2); ctx.fill();
      // Psychedelic golden/azure wavy bands & starry spots
      ctx.strokeStyle = finCol;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(5, -4); ctx.quadraticCurveTo(2, 1, 5, 5);
      ctx.moveTo(-2, -5); ctx.quadraticCurveTo(-5, 0, -2, 5);
      ctx.stroke();
      ctx.fillStyle = '#ffe58f';
      ctx.beginPath();
      ctx.arc(-8, -2, 1.3, 0, Math.PI * 2);
      ctx.arc(-9, 2.5, 1.1, 0, Math.PI * 2);
      ctx.fill();
      // Broad fan pectoral fin
      ctx.fillStyle = 'rgba(255, 198, 92, 0.72)';
      ctx.beginPath(); ctx.ellipse(3, 4.5 + wag * 0.15, 5.5, 3.2, 0.3, 0, Math.PI * 2); ctx.fill();
      drawEye(9.2, -1.8, 2.7, '#64dfdf');
    }

    ctx.restore();
  }

  // Draw serene aquarium canvas
  function drawTank(dt) {
    if (!ctx || !state) return;
    animT += dt;
    var w = 840, h = 440;
    var lid = LIGHTS[state.lightIdx % LIGHTS.length].id;

    reef.water(lid,animT);
    if (activeTab === 'decor') {
      ctx.fillStyle='rgba(236,255,200,.12)';
      ctx.fillRect(zone*280,0,280,440);
      ctx.save();
      ctx.setLineDash([5,7]);
      ctx.strokeStyle='#caffdeaa';ctx.lineWidth=2;
      ctx.strokeRect(zone*280+2,2,276,436);
      ctx.restore();
    }
    // Placed scape decors
    state.decors.forEach(function (did) {
      var d = getDecor(did);
      if (!d) return;
      var dx = positionOf(did);
      if (did === 'plant' || did === 'fern') {
        reef.plant(dx,animT,did==='fern');
      } else if (did === 'driftwood') {
        ctx.strokeStyle = '#755238'; ctx.lineWidth = 14; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(dx - 50, 402); ctx.quadraticCurveTo(dx, 325, dx + 52, 400); ctx.stroke();
      } else if (did === 'rock') {
        ctx.fillStyle = '#6c7c85';
        ctx.beginPath(); ctx.ellipse(dx, 392, 34, 22, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#47a46b';
        ctx.beginPath(); ctx.ellipse(dx - 8, 378, 16, 6, -0.2, 0, Math.PI * 2); ctx.fill();
      } else if (did === 'crane_stone') {
        ctx.fillStyle = '#c4a668';
        ctx.fillRect(dx - 22, 355, 44, 42);
        ctx.fillStyle = '#e5aa38';
        ctx.beginPath(); ctx.moveTo(dx - 32, 358); ctx.lineTo(dx, 328); ctx.lineTo(dx + 32, 358); ctx.closePath(); ctx.fill();
      } else if (did === 'ship') {
        ctx.fillStyle = '#6d4b37';
        ctx.beginPath(); ctx.moveTo(dx - 44, 396); ctx.lineTo(dx - 28, 362); ctx.lineTo(dx + 40, 372); ctx.lineTo(dx + 32, 398); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#4d3222'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(dx, 368); ctx.lineTo(dx - 8, 322); ctx.stroke();
      } else if (did === 'anemone') {
        for (var a = -3; a <= 3; a++) {
          ctx.strokeStyle = lid === 'night' ? '#58ffd9' : '#40d8b8';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(dx + a * 5, 396);
          ctx.quadraticCurveTo(dx + a * 9 + Math.sin(animT * 2.5 + a) * 6, 362, dx + a * 10, 342);
          ctx.stroke();
        }
      } else if (did === 'coral') {
        ctx.fillStyle = '#eb6f84';
        ctx.beginPath(); ctx.arc(dx - 16, 374, 16, 0, Math.PI * 2); ctx.arc(dx + 14, 370, 18, 0, Math.PI * 2); ctx.arc(dx, 356, 15, 0, Math.PI * 2); ctx.fill();
      }
    });

    if (state.brood) {
      for (var i=0;i<6;i++) {
        var ox=662+i*12, oy=357+Math.sin(animT*2+i)*4+(i%2)*9;
        ctx.beginPath();ctx.arc(ox,oy,8,0,Math.PI*2);
        ctx.fillStyle=broodProblem()?'#ffb999bc':'#fff4adc9';ctx.fill();
        ctx.fillStyle='#fffbee';ctx.beginPath();ctx.arc(ox-2,oy-3,2,0,Math.PI*2);ctx.fill();
      }
    }

    // Food pellets
    ctx.fillStyle = '#f5bf56';
    foods.forEach(function (fd) {
      ctx.beginPath(); ctx.arc(fd.x, fd.y, 4, 0, Math.PI * 2); ctx.fill();
    });

    // Swimming & crawling aquarium critters (distinct bespoke art per species)
    state.fishes.forEach(function (f) {
      var sp = getSpecies(f.speciesId);
      var vr = getVariant(f.variantId);
      drawCritter(f, sp, vr, Math.sin(f.phase) * 5, lid);
    });

    reef.foreground(lid,animT);
    // Bubbles
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 1.3;
    bubbles.forEach(function (b) {
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.stroke();
    });

    // Ripples
    ripples.forEach(function (rp) {
      ctx.strokeStyle = 'rgba(255,255,255,' + rp.alpha.toFixed(2) + ')';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.35, 0, 0, Math.PI * 2); ctx.stroke();
    });

    // Murkiness tint when water drops below 70%
    if (state.water < 75) {
      ctx.fillStyle = 'rgba(92, 108, 72, ' + Math.min(0.35, (75 - state.water) / 140).toFixed(2) + ')';
      ctx.fillRect(0, 0, w, h);
    }
  }

  function frameLoop(ts) {
    if (!lastFrameMs) lastFrameMs = ts;
    var dt = Math.min(0.08, Math.max(0.001, (ts - lastFrameMs) / 1000));
    lastFrameMs = ts;
    if (!paused) {
      stepSimulation(dt);
      drawTank(dt);
    }
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(frameLoop);
  }

  function renderHudAndSide() {
    if (!state) return;
    var tank = currentTankCfg();
    var flv = currentFilterCfg();
    var oxy = computeOxygen();
    var beauty = computeBeautyScore();
    state.bestBeauty = Math.max(state.bestBeauty || 0, beauty);

    els.topSub.textContent = 'Lv' + tank.lv + ' ' + tank.name + ' · 颜值 ' + beauty;
    els.btnLight.textContent = LIGHTS[state.lightIdx % LIGHTS.length].label;
    els.hudPearls.textContent = String(Math.round(state.pearls));
    els.hudIncome.textContent = '+' + computeIncomePer10s() + ' / 10 秒';
    els.hudBeauty.textContent = String(beauty);
    els.hudTankCap.textContent = '鱼群 ' + state.fishes.length + '/' + tank.fishCap;
    els.hudWater.textContent = Math.round(state.water) + '% / ' + oxy + '%';
    els.hudWaterStatus.textContent = state.water >= 75 ? '清澈透亮' : (state.water >= 55 ? '建议换水' : '水体偏浊');
    els.hudTemp.textContent = state.temp + '°C';

    var mutCount = state.fishes.filter(function (f) { return f.variantId !== 'normal'; }).length;
    els.variantCountPill.textContent = '异色 ' + mutCount;
    els.tabFishCnt.textContent = String(state.fishes.length);

    showBrood();
    els.btnBreed.disabled = !canBreedPair();
    els.btnBreed.textContent = state.brood ? '孵化中' : '繁育';
    els.btnUpgradeFilter.disabled = !flv.cost || state.pearls < flv.cost;
    els.btnUpgradeFilter.textContent = flv.cost ? ('滤水 ↑' + flv.cost) : '滤水满级';

    // Dex
    var dexKeys = Object.keys(state.dex);
    els.dexCount.textContent = dexKeys.length + '/' + SPECIES.length + ' 种';
    if (els.dexGrid.childElementCount !== SPECIES.length || els.dexGrid.dataset.count !== String(dexKeys.length)) {
    els.dexGrid.dataset.count = dexKeys.length;
    els.dexGrid.innerHTML = '';
    SPECIES.forEach(function (sp) {
      var ok = !!state.dex[sp.id];
      var s = document.createElement('span');
      s.className = 'dex-pill' + (ok ? '' : ' locked');
      var pic = document.createElement('canvas');
      pic.width=144; pic.height=94;
      var tankCtx=ctx;
      try {
        ctx=pic.getContext('2d');
        drawCritter({x:78,y:47,vx:1,vy:0,phase:.5,lv:2},sp,VARIANTS[0],2,'morning');
      } finally { ctx=tankCtx; }
      s.append(pic,sp.name);
      s.title = ok ? '已收集' : 'Lv' + sp.unlockLv + ' 鱼市可购';
      els.dexGrid.appendChild(s);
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

  function renderTabsBody() {
    if (!state) return;
    document.querySelectorAll('.tab-btn').forEach(function (b) {
      b.classList.toggle('active', b.dataset.tab === activeTab);
    });
    var arranging = activeTab === 'decor';
    document.getElementById('zones').classList.toggle('hidden',!arranging);
    els.ecoTipPill.textContent=arranging ? '轻点鱼缸选区 · '+zoneNames[zone] : '轻点水面投喂';
    document.querySelectorAll('[data-zone]').forEach(function (btn) {
      btn.classList.toggle('active', Number(btn.dataset.zone)===zone);
    });
    document.getElementById('placementCount').textContent = '造景 '+state.decors.length+'/'+currentTankCfg().decorCap;
    document.getElementById('zoneTip').textContent = ['每件造景减少 0.18 点水质消耗。','每件造景额外增加 5 点溶氧。','每件造景提升 5% 异色概率，最高 40%。'][zone] + ' 选区后可购买或移动下方造景。';
    els.tabBody.innerHTML = '';
    var grid = document.createElement('div');
    grid.className = 'cards-grid';

    if (activeTab === 'roster') {
      state.fishes.forEach(function (f) {
        var sp = getSpecies(f.speciesId);
        var vr = getVariant(f.variantId);
        var card = document.createElement('div');
        card.className = 'item-card';
        var fit = fishTempFit(f);
        card.innerHTML =
          '<div class="item-head"><span>' + escapeHtml(sp.name) + ' Lv' + f.lv + '</span><span class="item-tag' + (vr.id !== 'normal' ? ' rare' : '') + '">' + vr.name + '</span></div>' +
          '<div class="item-desc">饱食 ' + Math.round(f.hunger) + '% · 快乐 ' + Math.round(f.happy) + '% · ' + (fit ? '水温适宜' : ('喜 ' + sp.minTemp + '~' + sp.maxTemp + '°C')) + '</div>' +
          '<div class="item-foot"><span class="muted-inline">颜值 ' + Math.round(sp.beauty * vr.mult) + '</span></div>';
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'sm-act';
        btn.textContent = '放归 +' + Math.round(sp.cost * 0.65 * (f.lv >= 2 ? 1.3 : 1));
        btn.disabled = state.fishes.length <= 1;
        btn.addEventListener('click', function () { sellFish(f.uid); });
        card.querySelector('.item-foot').appendChild(btn);
        grid.appendChild(card);
      });
    } else if (activeTab === 'shop') {
      var tank = currentTankCfg();
      SPECIES.forEach(function (sp) {
        var locked = sp.unlockLv > state.tankLv;
        var card = document.createElement('div');
        card.className = 'item-card' + (locked ? ' locked' : '');
        card.innerHTML =
          '<div class="item-head"><span>' + escapeHtml(sp.name) + '</span><span class="item-tag">' + (sp.role === 'cleaner' ? '除藻清洁' : ('适温 ' + sp.minTemp + '~' + sp.maxTemp + '°C')) + '</span></div>' +
          '<div class="item-desc">颜值 +' + sp.beauty + ' · 收益 +' + sp.income + '/10s' + (locked ? ('（需 Lv' + sp.unlockLv + ' 鱼缸解锁）') : '') + '</div>' +
          '<div class="item-foot"><b>🐚 ' + sp.cost + '</b></div>';
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'primary sm-act';
        btn.textContent = locked ? ('🔒 Lv' + sp.unlockLv) : '迎入缸中';
        btn.disabled = locked || state.pearls < sp.cost || state.fishes.length + (state.brood ? 1 : 0) >= tank.fishCap;
        btn.addEventListener('click', function () { buyFish(sp.id); });
        card.querySelector('.item-foot').appendChild(btn);
        grid.appendChild(card);
      });
    } else if (activeTab === 'decor') {
      var tankD = currentTankCfg();
      DECORS.forEach(function (d) {
        var owned = state.decors.indexOf(d.id) >= 0;
        var card = document.createElement('div');
        card.className = 'item-card';
        card.innerHTML =
          '<div class="item-head"><span>' + escapeHtml(d.name) + '</span><span class="item-tag">颜值+' + d.beauty + '</span></div>' +
          '<div class="item-desc">' + escapeHtml(d.desc) + '</div>' +
          '<div class="item-foot"><b>' + (owned ? zoneNames[areaFor(d.id)] : ('🐚 ' + d.cost)) + '</b></div>';
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = owned ? 'sm-act' : 'secondary sm-act';
        btn.textContent = owned ? (areaFor(d.id)===zone ? '已摆放' : '移至这里') : '购置摆入';
        btn.disabled = owned ? areaFor(d.id)===zone : state.pearls < d.cost || state.decors.length >= tankD.decorCap;
        btn.addEventListener('click', function () { if(owned) place(d.id); else buyDecor(d.id); });
        card.querySelector('.item-foot').appendChild(btn);
        grid.appendChild(card);
      });
    } else {
      TANKS.forEach(function (tk) {
        var isCur = tk.lv === state.tankLv;
        var passed = tk.lv <= state.tankLv;
        var b = Math.max(state.bestBeauty || 0, computeBeautyScore());
        var dexCnt = Object.keys(state.dex).length;
        var canReach = tk.lv === 2 ? (b >= 380 && dexCnt >= 4) : (b >= 950 && state.breedCount >= 2);
        var card = document.createElement('div');
        card.className = 'item-card';
        card.innerHTML =
          '<div class="item-head"><span>Lv' + tk.lv + ' ' + tk.name + '</span><span class="item-tag">' + tk.fishCap + '鱼/' + tk.decorCap + '景</span></div>' +
          '<div class="item-desc">' + (tk.unlockReq || '初始桌面微缸，随时开养。') + '</div>' +
          '<div class="item-foot"><b>' + (passed ? (isCur ? '当前使用' : '已超越') : ('🐚 ' + tk.unlockCost)) + '</b></div>';
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'primary sm-act';
        btn.textContent = passed ? (isCur ? '当前鱼缸' : '已扩容') : (tk.lv === state.tankLv + 1 ? '立即扩容' : '需先解锁上一阶');
        btn.disabled = passed || tk.lv !== state.tankLv + 1 || !canReach || state.pearls < tk.unlockCost;
        btn.addEventListener('click', function () { upgradeTank(tk.lv); });
        card.querySelector('.item-foot').appendChild(btn);
        grid.appendChild(card);
      });
    }
    els.tabBody.appendChild(grid);
  }

  function renderAll() {
    renderHudAndSide();
    renderTabsBody();
  }

  async function refreshLeaderboard() {
    try {
      var data = await sdk.scores.list({ boardId: BOARD_BEAUTY, verified: false, limit: 10 });
      var items = (data && data.items) || [];
      renderBoardRows(items, '');
    } catch (_) {
      var b = state ? Math.max(state.bestBeauty || 0, computeBeautyScore()) : 0;
      renderBoardRows(b ? [{ rank: 1, displayName: '我（本地）', score: b, isMe: true }] : [], '离线预览（上线后接入全站榜）');
    }
  }

  function renderBoardRows(items, mineTxt) {
    els.boardList.innerHTML = '';
    if (!items || !items.length) {
      var li = document.createElement('li');
      li.textContent = '暂无成绩，打造精致生态缸冲榜吧！';
      els.boardList.appendChild(li);
    } else {
      items.forEach(function (it, idx) {
        var li = document.createElement('li');
        if (it.isMe) li.className = 'me';
        li.innerHTML = '<span>' + escapeHtml(String(it.rank || (idx + 1))) + '. ' + escapeHtml(it.displayName || it.name || '鱼友') + '</span><b>颜值 ' + escapeHtml(String(it.score || 0)) + '</b>';
        els.boardList.appendChild(li);
      });
    }
    els.boardMine.textContent = mineTxt || '';
  }

  async function submitBeautyScore() {
    if (!state) return;
    var val = Math.max(state.bestBeauty || 0, computeBeautyScore());
    els.btnSubmitScore.disabled = true;
    try {
      var me = await sdk.scores.me();
      if (!me.loggedIn) {
        els.btnSubmitScore.disabled = false;
        els.btnSubmitScore.textContent = '请先登录';
        return;
      }
      await sdk.scores.submit({ boardId: BOARD_BEAUTY, score: val | 0 });
      els.btnSubmitScore.textContent = '已提交 (' + val + ')';
      refreshLeaderboard();
    } catch (_) {
      els.btnSubmitScore.disabled = false;
      els.btnSubmitScore.textContent = '提交暂不可用';
    }
  }

  // Event Bindings
  els.tankCanvas.addEventListener('click', function (e) {
    var rect = els.tankCanvas.getBoundingClientRect ? els.tankCanvas.getBoundingClientRect() : { left: 0, top: 0, width: 840, height: 440 };
    var x = ((e.clientX || 420) - rect.left) * (840 / Math.max(1, rect.width));
    var y = ((e.clientY || 90) - rect.top) * (440 / Math.max(1, rect.height));
    if (activeTab==='decor') {
      zone=Math.max(0,Math.min(2,Math.floor(x/280)));
      renderTabsBody();
    } else dropFoodAt(x, Math.min(240, y), 3);
  });

  document.querySelectorAll('[data-zone]').forEach(function (btn) {
    btn.addEventListener('click',function () {
      zone = Number(btn.dataset.zone);
      renderTabsBody();
    });
  });
  els.btnFeed.addEventListener('click', feedAction);
  els.btnClean.addEventListener('click', cleanWaterAction);
  els.btnBreed.addEventListener('click', breedFishAction);
  els.btnUpgradeFilter.addEventListener('click', upgradeFilterAction);
  els.btnTempDown.addEventListener('click', function () {
    if (!state) return;
    state.temp = Math.max(18, state.temp - 1);
    sfxBubble();
    saveState();
    renderAll();
  });
  els.btnTempUp.addEventListener('click', function () {
    if (!state) return;
    state.temp = Math.min(30, state.temp + 1);
    sfxBubble();
    saveState();
    renderAll();
  });
  els.btnLight.addEventListener('click', function () {
    if (!state) return;
    state.lightIdx = (state.lightIdx + 1) % LIGHTS.length;
    sfxBubble();
    saveState();
    renderAll();
  });

  document.querySelectorAll('.tab-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      activeTab = btn.dataset.tab;
      renderTabsBody();
    });
  });

  els.btnSubmitScore.addEventListener('click', submitBeautyScore);
  els.btnRefreshBoard.addEventListener('click', refreshLeaderboard);

  els.btnSound.addEventListener('click', function () {
    if (platformMuted) return;
    soundOn = !soundOn;
    saveState();
    renderHudAndSide();
  });

  els.btnHelp.addEventListener('click', function () {
    sdk.ui.showTutorial().catch(function () {
      els.imKicker.textContent = '生态养鱼指南';
      els.imTitle.textContent = '如何打造高颜值静水微缸？';
      els.imBody.textContent =
        '1. 点击水面撒鱼食喂养小鱼，观察它们抢食长大（幼苗→成鱼→炫彩成鱼）。\n' +
        '2. 保持水质（换水/除藻虾/升级滤水器）、溶氧（种水草）与适宜水温（23~26°C通用）。\n' +
        '3. 两条同种成鱼可繁育。保持适温、水质≥70%、溶氧≥60%，累计孵化 30 秒。左岸净水、中央增氧，右岸提高异色概率。\n' +
        '4. 累计颜值分与图鉴可扩容更大的生态鱼缸并上传微缸颜值榜。';
      els.infoModal.classList.remove('hidden');
    });
  });
  els.btnImOk.addEventListener('click', function () { els.infoModal.classList.add('hidden'); });
  els.btnHome.addEventListener('click', function () {
    saveState();
    if (hasSdk && sdk.ui && sdk.ui.goHome) sdk.ui.goHome();
    else els.btnHelp.click();
  });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      paused = true;
      saveState();
    } else {
      paused = false;
      lastFrameMs = 0;
    }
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
  if (saved && saved.tank && Array.isArray(saved.tank.fishes)) {
    state = saved.tank;
    // V1 used a page-local counter. Reissue only duplicate guest IDs.
    var seen = new Set();
    state.fishes.forEach(function (f) {
      nextFishSeq = Math.max(nextFishSeq, (parseInt(f.uid.slice(1),10)||0) + 1);
    });
    state.fishes.forEach(function (f) {
      if (seen.has(f.uid)) f.uid = 'f' + nextFishSeq++;
      seen.add(f.uid);
    });
    if (typeof saved.soundOn === 'boolean' && !platformMuted) soundOn = saved.soundOn;
    // Gentle offline pearl accrual capped at 2 hours (720 10s steps)
    var offlineSec = Math.max(0, Math.min(7200, Math.floor((Date.now() - (state.lastTickAt || Date.now())) / 1000)));
    var offlineSteps = Math.floor(offlineSec / 30); // gentler offline rate
    if (offlineSteps > 0) applyEcologyStep(offlineSteps);
    if (!sdkSaved && bakSaved) saveState();
  } else {
    state = createInitialState();
    saveState();
  }

  renderAll();
  refreshLeaderboard();
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(frameLoop);
})();
