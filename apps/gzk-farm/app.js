(async function () {
  'use strict';

  var SAVE_KEY = 'gzk.farm.v1';
  var PREF_KEY = 'farm';
  var BOARD_PREFIX = 'gzk-farm-week-';
  var POLL_MS = 30000;
  var SAVE_DEBOUNCE_MS = 450;
  var COLS0 = 6;
  var ROWS0 = 6;
  var MAX_COLS = 10;
  var MAX_ROWS = 8;
  var EXPAND_COST = 180;
  var VIEW_W = 900;
  var VIEW_H = 640;

  var CROPS = {
    greens: { id: 'greens', name: '小白菜', seed: 12, sell: 28, growMs: 2 * 60 * 1000, waters: 2, waterCut: 0.18, color: '#6fcf6a', leaf: '#3f9a48' },
    tomato: { id: 'tomato', name: '番茄', seed: 22, sell: 55, growMs: 4 * 60 * 1000, waters: 3, waterCut: 0.15, color: '#e45757', leaf: '#4fa04a' },
    bean: { id: 'bean', name: '毛豆', seed: 16, sell: 40, growMs: 3 * 60 * 1000, waters: 2, waterCut: 0.17, color: '#9ccc65', leaf: '#558b2f' },
    radish: { id: 'radish', name: '萝卜', seed: 14, sell: 38, growMs: 3 * 60 * 1000, waters: 2, waterCut: 0.16, color: '#ef6b4a', leaf: '#4caf50' },
    pepper: { id: 'pepper', name: '辣椒', seed: 20, sell: 54, growMs: 4 * 60 * 1000, waters: 2, waterCut: 0.15, color: '#d32f2f', leaf: '#388e3c' },
    flower: { id: 'flower', name: '向日葵', seed: 18, sell: 60, growMs: 5 * 60 * 1000, waters: 2, waterCut: 0.16, color: '#ffd24a', leaf: '#4f9a40' },
    lettuce: { id: 'lettuce', name: '生菜', seed: 15, sell: 40, growMs: 3 * 60 * 1000, waters: 2, waterCut: 0.17, color: '#8bc34a', leaf: '#689f38' },
    corn: { id: 'corn', name: '甜玉米', seed: 30, sell: 86, growMs: 6 * 60 * 1000, waters: 3, waterCut: 0.14, color: '#f0c14b', leaf: '#5dae57' },
    eggplant: { id: 'eggplant', name: '茄子', seed: 26, sell: 80, growMs: 6 * 60 * 1000, waters: 3, waterCut: 0.14, color: '#7e57c2', leaf: '#43a047' },
    strawberry: { id: 'strawberry', name: '草莓', seed: 28, sell: 76, growMs: 5 * 60 * 1000, waters: 3, waterCut: 0.15, color: '#e53935', leaf: '#2e7d32' },
    wheat: { id: 'wheat', name: '麦穗', seed: 18, sell: 62, growMs: 5 * 60 * 1000, waters: 2, waterCut: 0.14, color: '#e6c15a', leaf: '#c4a24a' },
    melon: { id: 'melon', name: '早瓜', seed: 40, sell: 120, growMs: 8 * 60 * 1000, waters: 4, waterCut: 0.12, color: '#66bb6a', leaf: '#2e7d32' },
    pumpkin: { id: 'pumpkin', name: '南瓜', seed: 48, sell: 152, growMs: 10 * 60 * 1000, waters: 4, waterCut: 0.12, color: '#ef8b2c', leaf: '#558b2f' }
  };
  var LADDER = [
    { id: 'greens' },
    { id: 'tomato' },
    { id: 'bean', hint: '任意作物收获满 6 次', ok: function (f) { return f.totalHarvest >= 6; }, prog: function (f) { return Math.min(f.totalHarvest, 6) + '/6'; } },
    { id: 'radish', hint: '收获小白菜 8 次', ok: function (f) { return (f.harvested.greens || 0) >= 8; }, prog: function (f) { return Math.min(f.harvested.greens || 0, 8) + '/8'; } },
    { id: 'pepper', hint: '收获番茄 5 次', ok: function (f) { return (f.harvested.tomato || 0) >= 5; }, prog: function (f) { return Math.min(f.harvested.tomato || 0, 5) + '/5'; } },
    { id: 'flower', hint: '任意作物收获满 18 次', ok: function (f) { return f.totalHarvest >= 18; }, prog: function (f) { return Math.min(f.totalHarvest, 18) + '/18'; } },
    { id: 'lettuce', hint: '收获毛豆 4 次', ok: function (f) { return (f.harvested.bean || 0) >= 4; }, prog: function (f) { return Math.min(f.harvested.bean || 0, 4) + '/4'; } },
    { id: 'corn', hint: '任意作物收获满 30 次', ok: function (f) { return f.totalHarvest >= 30; }, prog: function (f) { return Math.min(f.totalHarvest, 30) + '/30'; } },
    { id: 'eggplant', hint: '收获辣椒 4 次', ok: function (f) { return (f.harvested.pepper || 0) >= 4; }, prog: function (f) { return Math.min(f.harvested.pepper || 0, 4) + '/4'; } },
    { id: 'strawberry', hint: '任意作物收获满 42 次', ok: function (f) { return f.totalHarvest >= 42; }, prog: function (f) { return Math.min(f.totalHarvest, 42) + '/42'; } },
    { id: 'wheat', hint: '收获甜玉米 3 次', ok: function (f) { return (f.harvested.corn || 0) >= 3; }, prog: function (f) { return Math.min(f.harvested.corn || 0, 3) + '/3'; } },
    { id: 'melon', hint: '任意作物收获满 55 次', ok: function (f) { return f.totalHarvest >= 55; }, prog: function (f) { return Math.min(f.totalHarvest, 55) + '/55'; } },
    { id: 'pumpkin', hint: '收获早瓜 2 次', ok: function (f) { return (f.harvested.melon || 0) >= 2; }, prog: function (f) { return Math.min(f.harvested.melon || 0, 2) + '/2'; } }
  ];
  var CROP_IDS = LADDER.map(function (s) { return s.id; });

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
      },
      exportData: function () {
        var entries = [];
        try {
          for (var i = 0; i < localStorage.length; i++) {
            var key = localStorage.key(i);
            if (key && key.indexOf('gzk.farm') === 0) entries.push([key, JSON.parse(localStorage.getItem(key))]);
          }
        } catch (_) {}
        return Promise.resolve({ format: 1, entries: entries });
      },
      importData: function (snap, opt) {
        try {
          if (opt && opt.replace) {
            Object.keys(localStorage).forEach(function (k) {
              if (k.indexOf('gzk.farm') === 0) localStorage.removeItem(k);
            });
          }
          (snap.entries || []).forEach(function (pair) { localStorage.setItem(pair[0], JSON.stringify(pair[1])); });
        } catch (_) {}
        return Promise.resolve(true);
      }
    },
    preferences: {
      get: function () { return Promise.resolve({ value: {}, revision: 0, scope: 'guest' }); },
      set: function (v, rev) { return Promise.resolve({ value: v, revision: (rev || 0) + 1, scope: 'guest' }); },
      mergeGuest: function () { return Promise.resolve({ merged: false, reason: 'offline' }); }
    },
    auth: { getState: function () { return Promise.resolve({ loggedIn: false }); } },
    scores: {
      me: function () { return Promise.resolve({ loggedIn: false }); },
      list: function () { return Promise.reject(new Error('offline')); },
      submit: function () { return Promise.reject(new Error('offline')); }
    },
    ui: {
      showTutorial: function () { return Promise.reject(new Error('offline')); },
      goHome: function () { return Promise.resolve(false); },
      onViewportChange: null
    },
    audio: { getPreference: function () { return Promise.resolve('enabled'); } }
  };

  var els = {
    app: document.getElementById('app'),
    meterCoins: document.getElementById('meterCoins'),
    meterReady: document.getElementById('meterReady'),
    meterBag: document.getElementById('meterBag'),
    meterBagVal: document.getElementById('meterBagVal'),
    btnBagSell: document.getElementById('btnBagSell'),
    syncStatus: document.getElementById('syncStatus'),
    syncTitle: document.getElementById('syncTitle'),
    syncDetail: document.getElementById('syncDetail'),
    meterReadyWrap: document.getElementById('meterReadyWrap'),
    ripeBanner: document.getElementById('ripeBanner'),
    ripeBannerText: document.getElementById('ripeBannerText'),
    btnRipeAll: document.getElementById('btnRipeAll'),
    btnRipeGo: document.getElementById('btnRipeGo'),
    coach: document.getElementById('coach'),
    coachHole: document.getElementById('coachHole'),
    coachCard: document.getElementById('coachCard'),
    coachStep: document.getElementById('coachStep'),
    coachTitle: document.getElementById('coachTitle'),
    coachBody: document.getElementById('coachBody'),
    btnCoachNext: document.getElementById('btnCoachNext'),
    btnCoachSkip: document.getElementById('btnCoachSkip'),
    btnSound: document.getElementById('btnSound'),
    btnMenu: document.getElementById('btnMenu'),
    btnCloseCab: document.getElementById('btnCloseCab'),
    sideBackdrop: document.getElementById('sideBackdrop'),
    board: document.getElementById('board'),
    floatLayer: document.getElementById('floatLayer'),
    toast: document.getElementById('toast'),
    cropRow: document.getElementById('cropRow'),
    hint: document.getElementById('hint'),
    weatherPill: document.getElementById('weatherPill'),
    plotMeta: document.getElementById('plotMeta'),
    bagList: document.getElementById('bagList'),
    milestoneList: document.getElementById('milestoneList'),
    saveMeta: null,
    btnExpand: document.getElementById('btnExpand'),
    btnSellAll: document.getElementById('btnSellAll'),
    btnSyncCloud: document.getElementById('btnSyncCloud'),
    btnMergeGuest: document.getElementById('btnMergeGuest'),
    btnExport: document.getElementById('btnExport'),
    btnImport: document.getElementById('btnImport'),
    btnReset: document.getElementById('btnReset'),
    btnTutorial: document.getElementById('btnTutorial'),
    btnSubmitWeek: document.getElementById('btnSubmitWeek'),
    btnAutoSubmit: document.getElementById('btnAutoSubmit'),
    btnHome: document.getElementById('btnHome'),
    btnRefreshBoard: document.getElementById('btnRefreshBoard'),
    tip: document.getElementById('tip'),
    boardMeta: document.getElementById('boardMeta'),
    boardList: document.getElementById('boardList'),
    boardMine: document.getElementById('boardMine'),
    modalOverlay: document.getElementById('modalOverlay'),
    modalKicker: document.getElementById('modalKicker'),
    modalTitle: document.getElementById('modalTitle'),
    modalSummary: document.getElementById('modalSummary'),
    modalText: document.getElementById('modalText'),
    modalTools: document.getElementById('modalTools'),
    btnModalCopy: document.getElementById('btnModalCopy'),
    btnModalDownload: document.getElementById('btnModalDownload'),
    btnModalFile: document.getElementById('btnModalFile'),
    modalFileInput: document.getElementById('modalFileInput'),
    btnModalOk: document.getElementById('btnModalOk'),
    btnModalCancel: document.getElementById('btnModalCancel')
  };

  var ctx = els.board.getContext('2d');
  var soundOn = true;
  var platformMuted = false;
  var autoSubmit = false;
  var audioCtx = null;
  var paused = false;
  var pollTimer = 0;
  var saveTimer = 0;
  var cloudRevision = 0;
  var cloudSyncing = false;
  var cloudQueued = false;
  var cloudQueuedForce = false;
  var loggedIn = false;
  var dirty = false;
  var lastSaveAt = 0;
  var syncState = {
    key: 'guest',
    title: '游客 · 仅本机',
    detail: '登录后才能「同步云端」或「合并游客」。现在的田只在这台设备。'
  };
  var guideSeen = false;
  var coachStep = 0;
  var lastReady = -1;
  var COACH = [
    { sel: '#board', title: '点地或滑过操作', body: '默认点地块可弹出操作菜单；选中底部工具后，点击或按住滑过地块就能连续操作。' },
    { sel: '#toolPlant', title: '播种时选种子', body: '点底部「播种」展开种子架选好种子，再点或滑过空田种下。' },
    { sel: '#toolWater', title: '浇水加速', body: '生长期间浇水可缩短等待。手机端点击地块也能直接看到剩余时间与浇水进度。' },
    { sel: '#btnBagSell', title: '收获并卖出', body: '作物熟了用「收获」或「全收」收进背包，再点顶部「背包」一键卖出换早币。' }
  ];
  var tool = 'till';
  var selectedCrop = 'greens';
  var hover = { c: -1, r: -1 };
  var hoverMouse = false;
  var drag = { active: false, pointerId: null, visited: null, warned: false };
  var anim = { t: 0, pulse: 0, ripples: [], parts: [] };
  var weather = { kind: null, until: 0, nextCheck: 0, lastSunStep: 0 };
  var lastWeatherAt = 0;
  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var rafId = 0;
  var farm = null;
  var modalResolver = null;

  var MILESTONES = [
    { id: 'till18', name: '开荒能手', desc: '已开垦满 18 块田', reward: 30, check: function () { return countTilled() >= 18; } },
    { id: 'harv20', name: '初获丰收', desc: '累计收获满 20 次', reward: 40, check: function () { return farm.totalHarvest >= 20; } },
    { id: 'harv50', name: '丰收大户', desc: '累计收获满 50 次', reward: 80, check: function () { return farm.totalHarvest >= 50; } },
    { id: 'harv100', name: '百茬老农', desc: '累计收获满 100 次', reward: 150, check: function () { return farm.totalHarvest >= 100; } },
    { id: 'dexAll', name: '百草图鉴', desc: '解锁全部 13 种作物', reward: 200, check: function () { return countUnlockedCrops() >= CROP_IDS.length; } }
  ];

  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }

  function weekKey(d) {
    d = d || new Date();
    var date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    var dayNum = date.getUTCDay() || 7;
    date.setUTCDate(date.getUTCDate() + 4 - dayNum);
    var yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
    var weekNo = Math.ceil((((date - yearStart) / 86400000) + 1) / 7);
    return date.getUTCFullYear() + 'W' + String(weekNo).padStart(2, '0');
  }

  function currentBoardId() { return BOARD_PREFIX + weekKey(); }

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

  function sfxClick() { tone(520, 0.05, 'triangle', 0.03); }
  function sfxOk() { tone(660, 0.07, 'sine', 0.04, 0); tone(880, 0.09, 'sine', 0.03, 0.06); }
  function sfxBad() { tone(180, 0.12, 'sawtooth', 0.03); }
  function sfxHarvest() {
    tone(523, 0.06, 'sine', 0.04, 0);
    tone(659, 0.08, 'sine', 0.035, 0.05);
    tone(784, 0.1, 'sine', 0.03, 0.11);
  }

  function emptyFarm() {
    return {
      v: 1, coins: 120, cols: COLS0, rows: ROWS0, plots: {}, bag: {}, harvested: {}, milestones: {},
      weekSold: 0, weekId: weekKey(), totalHarvest: 0, deliveries: 0, order: null,
      createdAt: Date.now(), updatedAt: Date.now()
    };
  }

  // Warm start only for a new farm. Imported farms, including empty ones, keep their exact layout.
  function starterFarm() {
    var fresh = emptyFarm();
    [[1, 2, 'greens', 1], [2, 2, 'greens', 1], [3, 2, 'tomato', 1],
     [1, 3, 'tomato', .72], [2, 3, 'greens', .5], [3, 3, 'tomato', .35],
     [1, 4], [2, 4], [3, 4]].forEach(function (a) {
      var seed = CROPS[a[2]];
      fresh.plots[plotKey(a[0], a[1])] = {
        soil: 1, crop: a[2] || null, water: 0, t0: seed ? fresh.createdAt - a[3] * seed.growMs : 0
      };
    });
    return fresh;
  }

  // Two orders make a season. Keep the chosen pair until delivery even if more seeds unlock.
  var SEASONS = ['春耕', '盛夏', '丰秋', '暖冬'];
  var CLIENTS = ['山麓食堂', '河畔茶屋', '镇上集市', '旅人客栈'];
  function seasonIndex() { return Math.floor(farm.deliveries / 2) % SEASONS.length; }

  function orderDetails() {
    var unlocked = CROP_IDS.filter(isCropUnlocked);
    if (!farm.order || !farm.order.every(isCropUnlocked)) {
      var i = (farm.deliveries + seasonIndex()) % unlocked.length;
      var j = (i + 1 + Math.floor(farm.deliveries / 4) % (unlocked.length - 1)) % unlocked.length;
      farm.order = [unlocked[i], unlocked[j]];
    }
    var needs = [2 + farm.deliveries % 2, 1 + Math.min(2, Math.floor(farm.deliveries / 4))];
    var value = 0, full = true, lines = [];
    farm.order.forEach(function (id, index) {
      var count = farm.bag[id] | 0;
      var need = needs[index];
      value += need * CROPS[id].sell;
      if (count < need) full = false;
      lines.push(CROPS[id].name + ' ' + Math.min(need, count) + '/' + need);
    });
    return { needs: needs, value: value, reward: Math.ceil(value * 1.35), full: full, lines: lines };
  }

  function renderOrder() {
    var request = orderDetails();
    document.getElementById('seasonName').textContent = SEASONS[seasonIndex()] + '  ·  第 ' + (farm.deliveries + 1) + ' 单';
    document.getElementById('orderTitle').textContent = CLIENTS[farm.deliveries % 4] + '  ·  ' + CROPS[farm.order[0]].name + '当季';
    document.getElementById('orderNeed').textContent = request.lines.join('  ＋  ');
    var btn = document.getElementById('btnDeliver');
    btn.textContent = (request.full ? '交货 +' : '订单 +') + request.reward;
    btn.classList.toggle('full', request.full);
  }

  function deliverOrder() {
    var req = orderDetails();
    if (!req.full) {
      showModal({
        kicker: SEASONS[seasonIndex()] + ' · 第 ' + (farm.deliveries % 2 + 1) + ' / 2 单',
        title: CLIENTS[farm.deliveries % 4] + '收货单',
        summary: req.lines.join('   ＋   ') + '\n收进背包后在这里交货，可得 ' + req.reward + ' 早币，含 35% 加价。普通卖出会清空背包。\n\n播种当季的' + CROPS[farm.order[0]].name + '，生长进度从 20% 起步。旁边种上其他作物，两株各推进 20%，每株限一次。每交两单换季。',
        okText: '去种地'
      });
      return;
    }
    farm.order.forEach(function (id, i) { farm.bag[id] -= req.needs[i]; });
    rollWeek();
    farm.weekSold += req.value; // The order premium is a bonus, not market turnover.
    farm.coins += req.reward;
    farm.deliveries += 1;
    farm.order = null;
    markDirty();
    bumpCoinMeter();
    sfxHarvest();
    showToast('交货 +' + req.reward + ' 早币' + (farm.deliveries % 2 ? '' : ' · ' + SEASONS[seasonIndex()] + '到了'));
    drawScene();
    if (autoSubmit) submitWeek({ auto: true });
  }

  function plantSeed(c, r, seed, now) {
    var seasonal = farm.order[0] === seed.id;
    var planted = { soil: 1, crop: seed.id, t0: now - (seasonal ? seed.growMs * .2 : 0), water: 0 };
    setPlot(c, r, planted);
    function advance(plot) {
      if (plot.paired || isReady(plot, now)) return;
      plot.paired = true;
      plot.t0 -= Math.round(effectiveGrowMs(CROPS[plot.crop], plot.water) * .2);
    }
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (delta) {
      var neighbor = getPlot(c + delta[0], r + delta[1]);
      if (!neighbor || !neighbor.crop || neighbor.crop === seed.id || isReady(neighbor, now)) return;
      advance(planted);
      advance(neighbor);
    });
    return (seasonal ? '当季 +20% ' : '') + (planted.paired ? '邻作 +20%' : '');
  }

  function plotKey(c, r) { return c + ',' + r; }
  function getPlot(c, r) { return farm.plots[plotKey(c, r)] || null; }
  function setPlot(c, r, plot) {
    if (!plot) delete farm.plots[plotKey(c, r)];
    else farm.plots[plotKey(c, r)] = plot;
  }

  function effectiveGrowMs(crop, watersUsed) {
    var cut = Math.min(crop.waters, watersUsed || 0) * crop.waterCut;
    return Math.max(8000, Math.round(crop.growMs * (1 - cut)));
  }

  function plotProgress(plot, now) {
    if (!plot || plot.soil !== 1 || !plot.crop) return 0;
    var crop = CROPS[plot.crop];
    if (!crop) return 0;
    return clamp((now - (plot.t0 || now)) / effectiveGrowMs(crop, plot.water || 0), 0, 1);
  }

  function isReady(plot, now) { return plotProgress(plot, now) >= 1; }

  function countReady(now) {
    var n = 0;
    Object.keys(farm.plots).forEach(function (k) { if (isReady(farm.plots[k], now)) n += 1; });
    return n;
  }

  function countTilled() {
    var n = 0;
    Object.keys(farm.plots).forEach(function (k) {
      if (farm.plots[k] && farm.plots[k].soil === 1) n += 1;
    });
    return n;
  }

  function rollWeek() {
    var w = weekKey();
    if (farm.weekId !== w) { farm.weekId = w; farm.weekSold = 0; }
  }

  function markDirty() {
    farm.updatedAt = Date.now();
    dirty = true;
    scheduleSave();
    updateUi();
  }

  function scheduleSave() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () { persistAll(); }, SAVE_DEBOUNCE_MS);
  }

  function serializeFarm() {
    return {
      v: 1, coins: farm.coins | 0, cols: farm.cols | 0, rows: farm.rows | 0,
      plots: farm.plots, bag: farm.bag, harvested: farm.harvested || {}, milestones: farm.milestones || {},
      weekSold: farm.weekSold | 0, weekId: farm.weekId, deliveries: farm.deliveries, order: farm.order,
      totalHarvest: farm.totalHarvest | 0, createdAt: farm.createdAt, updatedAt: farm.updatedAt
    };
  }

  function hasAnyPlantedCrop() {
    var keys = Object.keys(farm.plots);
    for (var i = 0; i < keys.length; i++) {
      var p = farm.plots[keys[i]];
      if (p && p.crop && CROPS[p.crop]) return true;
    }
    return false;
  }

  function hasAnyBagItem() {
    var keys = Object.keys(farm.bag);
    for (var i = 0; i < keys.length; i++) {
      if ((farm.bag[keys[i]] | 0) > 0 && CROPS[keys[i]]) return true;
    }
    return false;
  }

  function ensureMinimumFunds(showMsg) {
    if (!farm) return false;
    var minSeed = CROPS.greens.seed;
    if (farm.coins >= minSeed || hasAnyPlantedCrop() || hasAnyBagItem()) return false;
    farm.coins = minSeed;
    markDirty();
    if (showMsg) showToast('早币见底，村里送了 ' + minSeed + ' 早币助你种小白菜');
    return true;
  }

  function syncAfterFarmSwap() {
    if (!farm) return;
    hidePlotMenu();
    if (!isCropUnlocked(selectedCrop)) selectedCrop = 'greens';
    ensureMinimumFunds(false);
    checkMilestones(true);
    var readyNow = countReady(Date.now());
    lastReady = readyNow;
    if (readyNow > 0) showRipe(readyNow, false);
    else {
      if (els.ripeBanner) els.ripeBanner.classList.add('hidden');
      if (els.hint) els.hint.classList.remove('hidden');
    }
    renderCrops();
    updateUi();
    drawScene();
  }

  function applyFarm(data) {
    var base = emptyFarm();
    if (!data || typeof data !== 'object') return base;
    base.coins = Math.max(0, Number(data.coins) || 0);
    base.cols = clamp(Number(data.cols) || COLS0, COLS0, MAX_COLS);
    base.rows = clamp(Number(data.rows) || ROWS0, ROWS0, MAX_ROWS);
    var rawPlots = data.plots && typeof data.plots === 'object' ? data.plots : {};
    var cleanPlots = {};
    Object.keys(rawPlots).forEach(function (k) {
      var pts = k.split(',');
      if (pts.length !== 2) return;
      var pc = Number(pts[0]), pr = Number(pts[1]);
      if (!Number.isInteger(pc) || !Number.isInteger(pr) || pc < 0 || pr < 0 || pc >= base.cols || pr >= base.rows) return;
      var p = rawPlots[k];
      if (!p || typeof p !== 'object' || p.soil !== 1) return;
      var cropId = p.crop && CROPS[p.crop] ? p.crop : null;
      cleanPlots[pc + ',' + pr] = {
        paired: !!(cropId && p.paired),
        soil: 1,
        crop: cropId,
        t0: cropId ? (Number(p.t0) || 0) : 0,
        water: cropId ? Math.max(0, Number(p.water) || 0) : 0
      };
    });
    base.plots = cleanPlots;
    var rawBag = data.bag && typeof data.bag === 'object' ? data.bag : {};
    var cleanBag = {};
    Object.keys(rawBag).forEach(function (id) {
      if (CROPS[id] && (rawBag[id] | 0) > 0) cleanBag[id] = rawBag[id] | 0;
    });
    base.bag = cleanBag;
    base.weekSold = Math.max(0, Number(data.weekSold) || 0);
    base.weekId = data.weekId || weekKey();
    base.deliveries = Math.max(0, data.deliveries | 0);
    if (Array.isArray(data.order) && data.order.length === 2 && data.order[0] !== data.order[1] &&
        data.order.every(function (id) { return CROP_IDS.includes(id); })) base.order = data.order;

    base.totalHarvest = Math.max(0, Number(data.totalHarvest) || 0);
    if (data.harvested && typeof data.harvested === 'object') base.harvested = data.harvested;
    else if (base.totalHarvest > 0) {
      base.harvested = {};
      Object.keys(CROPS).forEach(function (id) { base.harvested[id] = base.totalHarvest; });
    }
    if (data.milestones && typeof data.milestones === 'object') {
      Object.keys(data.milestones).forEach(function (k) {
        if (data.milestones[k]) base.milestones[k] = true;
      });
    }
    base.createdAt = Number(data.createdAt) || Date.now();
    base.updatedAt = Number(data.updatedAt) || Date.now();
    return base;
  }

  async function persistLocal() {
    await sdk.storage.set(SAVE_KEY, {
      farm: serializeFarm(),
      settings: { soundOn: soundOn, autoSubmit: autoSubmit, guideSeen: guideSeen, selectedCrop: selectedCrop, lastWeatherAt: lastWeatherAt }
    });
    lastSaveAt = Date.now();
    dirty = false;
  }

  async function persistCloud(force) {
    if (!sdk.preferences || !loggedIn) {
      setSync('guest', '游客 · 仅本机', '「同步云端」需要登录。当前田面只保存在这台设备。');
      return false;
    }
    if (cloudSyncing) {
      cloudQueued = true;
      if (force) cloudQueuedForce = true;
      return false;
    }
    cloudSyncing = true;
    try {
      var pref = await sdk.preferences.get();
      cloudRevision = pref.revision || 0;
      var value = Object.assign({}, pref.value || {});
      var existing = value[PREF_KEY];
      if (!force && existing && existing.updatedAt && existing.updatedAt > farm.updatedAt) {
        farm = applyFarm(existing);
        rollWeek();
        await persistLocal();
        syncAfterFarmSwap();
        setSync('pulled', '已从云端取回', '「同步云端」发现云端田面更新，本机已换成那一版。');
        showToast('云端田面较新，已同步下来');
        return true;
      }
      value[PREF_KEY] = serializeFarm();
      var next = await sdk.preferences.set(value, cloudRevision);
      cloudRevision = next.revision;
      setSync('synced', '云端已写入', '「同步云端」成功。换设备登录同一账号，能找回这块田。');
      return true;
    } catch (err) {
      var msg = String((err && err.message) || '');
      if (msg.indexOf('conflict') >= 0 || (err && err.code === 'preferences_conflict')) {
        try {
          var again = await sdk.preferences.get();
          cloudRevision = again.revision || 0;
          if (again.value && again.value[PREF_KEY]) {
            farm = applyFarm(again.value[PREF_KEY]);
            rollWeek();
            await persistLocal();
            syncAfterFarmSwap();
            setSync('conflict', '两台设备冲突', '同时改过田面。已保留云端较新的一版，本机旧改动被盖掉。');
            showToast('云端冲突：已采用云端田面');
            return true;
          }
        } catch (_) {}
      }
      setSync('fail', '云同步失败', '「同步云端」没写上。本机田还在，可以再点一次。');
      return false;
    } finally {
      cloudSyncing = false;
      if (cloudQueued) {
        var qForce = cloudQueuedForce;
        cloudQueued = false;
        cloudQueuedForce = false;
        persistCloud(qForce);
      }
    }
  }

  async function persistAll() {
    try {
      await persistLocal();
      if (loggedIn) await persistCloud(false);
      updateUi();
    } catch (_) {
      setSync('fail', '本机保存失败', '田面改动还没落盘。刷新前再操作一次，或检查存储空间。');
      updateUi();
    }
  }

  async function loadFarm() {
    var local = null;
    try { local = await sdk.storage.get(SAVE_KEY); } catch (_) {}
    if (local && local.settings) {
      soundOn = local.settings.soundOn !== false;
      autoSubmit = !!local.settings.autoSubmit;
      guideSeen = !!local.settings.guideSeen;
      if (local.settings.selectedCrop && CROPS[local.settings.selectedCrop]) {
        selectedCrop = local.settings.selectedCrop;
      }
      lastWeatherAt = Math.max(0, Number(local.settings.lastWeatherAt) || 0);
    }
    var localFarm = local && local.farm ? applyFarm(local.farm) : null;
    try {
      if (sdk.auth && sdk.auth.getState) {
        var auth = await sdk.auth.getState();
        loggedIn = !!(auth && auth.loggedIn);
      }
    } catch (_) { loggedIn = false; }

    if (loggedIn && sdk.preferences) {
      try {
        var pref = await sdk.preferences.get();
        cloudRevision = pref.revision || 0;
        var cloudFarm = pref.value && pref.value[PREF_KEY] ? applyFarm(pref.value[PREF_KEY]) : null;
        if (cloudFarm && localFarm) {
          farm = cloudFarm.updatedAt >= localFarm.updatedAt ? cloudFarm : localFarm;
          if (farm === localFarm && localFarm.updatedAt > cloudFarm.updatedAt) await persistCloud(true);
          else if (farm === cloudFarm && cloudFarm.updatedAt > localFarm.updatedAt) await persistLocal();
        } else {
          farm = cloudFarm || localFarm || starterFarm();
          if (cloudFarm && !localFarm) await persistLocal();
          if (!cloudFarm && localFarm) await persistCloud(true);
        }
        setSync(cloudFarm ? 'synced' : 'pending',
          cloudFarm ? '云端与本机已对齐' : '已登录 · 还没上云',
          cloudFarm
            ? '打开时已对过云端。再点「同步云端」会把当前田面再写一次。'
            : '柜子里点「同步云端」，把这块田写到账号。游客档要用「合并游客」。');
      } catch (_) {
        farm = localFarm || starterFarm();
        setSync('fail', '云端暂时读不到', '已用本机田面。登录正常后可再点「同步云端」。');
      }
    } else {
      farm = localFarm || starterFarm();
      if (loggedIn) {
        setSync('pending', '已登录 · 仅本机', '云偏好不可用。田面仍在这台设备，「同步云端」会再试一次。');
      } else {
        setSync('guest', '游客 · 仅本机', '「同步云端」和「合并游客」都要先登录。现在的田只在这台设备。');
      }
    }
    rollWeek();
    if (!localFarm && !farm.totalHarvest) {
      orderDetails();
      await persistLocal().catch(function () {});
    }
  }

  function showToast(text) {
    els.toast.textContent = text;
    els.toast.classList.remove('hidden');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(function () { els.toast.classList.add('hidden'); }, 2200);
  }

  function floatText(text, kind, lx, ly) {
    if (!els.floatLayer) return;
    var el = document.createElement('div');
    el.className = 'floater ' + (kind || 'good');
    el.textContent = text;
    var rect = els.board.getBoundingClientRect();
    var frame = els.floatLayer.getBoundingClientRect();
    el.style.left = ((lx / VIEW_W) * rect.width + (rect.left - frame.left)) + 'px';
    el.style.top = ((ly / VIEW_H) * rect.height + (rect.top - frame.top)) + 'px';
    els.floatLayer.appendChild(el);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 950);
  }

  function showModal(opts) {
    opts = opts || {};
    els.modalKicker.textContent = opts.kicker || '提示';
    els.modalTitle.textContent = opts.title || '';
    els.modalSummary.textContent = opts.summary || '';
    els.btnModalOk.textContent = opts.okText || '好的';
    if (els.modalText) {
      els.modalText.classList.toggle('hidden', !opts.textarea);
      els.modalText.value = opts.textValue || '';
      els.modalText.readOnly = !!opts.readOnly;
      els.modalText.placeholder = opts.placeholder || '';
    }
    if (els.modalTools) {
      var anyTool = !!(opts.copyBtn || opts.downloadBtn || opts.fileBtn);
      els.modalTools.classList.toggle('hidden', !anyTool);
      if (els.btnModalCopy) els.btnModalCopy.classList.toggle('hidden', !opts.copyBtn);
      if (els.btnModalDownload) els.btnModalDownload.classList.toggle('hidden', !opts.downloadBtn);
      if (els.btnModalFile) els.btnModalFile.classList.toggle('hidden', !opts.fileBtn);
    }
    if (opts.cancel) {
      els.btnModalCancel.classList.remove('hidden');
      els.btnModalCancel.textContent = opts.cancelText || '取消';
    } else els.btnModalCancel.classList.add('hidden');
    els.modalOverlay.classList.remove('hidden');
    if (opts.textarea && els.modalText) {
      setTimeout(function () {
        try {
          els.modalText.focus();
          if (opts.readOnly && els.modalText.select) els.modalText.select();
        } catch (_) {}
      }, 30);
    }
    return new Promise(function (resolve) { modalResolver = resolve; });
  }

  function closeModal(result) {
    els.modalOverlay.classList.add('hidden');
    if (els.modalText) els.modalText.classList.add('hidden');
    if (els.modalTools) els.modalTools.classList.add('hidden');
    var r = modalResolver;
    modalResolver = null;
    if (r) r(result);
  }

  function setSideOpen(open) {
    els.app.classList.toggle('side-open', !!open);
    if (els.sideBackdrop) {
      if (open) els.sideBackdrop.removeAttribute('hidden');
      else els.sideBackdrop.setAttribute('hidden', '');
    }
    if (els.btnMenu) els.btnMenu.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  function setTool(next) {
    tool = next;
    els.app.dataset.tool = tool;
    if (typeof updateTip === 'function') updateTip();
    document.querySelectorAll('.dock-btn').forEach(function (btn) {
      btn.classList.toggle('active', btn.dataset.tool === tool);
    });
    var tips = {
      select: '点地块操作 · 选工具可连续耕作',
      till: '在草地上划过，连续开垦',
      plant: CROPS[selectedCrop].name + ' · 异种相邻，生长各进 20%',
      water: '滑过作物浇水，蓝点表示浇水次数',
      harvest: '沿金边地块滑动收获'
    };
    els.hint.textContent = tips[tool] || tips.select;
    if (tool !== 'select') hidePlotMenu();
    if (farm) requestAnimationFrame(layoutCanvas);
  }

  function countUnlockedCrops() {
    var n = 0;
    for (var i = 0; i < CROP_IDS.length; i++) if (isCropUnlocked(CROP_IDS[i])) n += 1;
    return n;
  }

  function checkMilestones(silent) {
    if (!farm) return [];
    if (!farm.milestones || typeof farm.milestones !== 'object') farm.milestones = {};
    var gained = [];
    var totalCoins = 0;
    MILESTONES.forEach(function (ms) {
      if (farm.milestones[ms.id] || !ms.check()) return;
      farm.milestones[ms.id] = true;
      farm.coins += ms.reward;
      totalCoins += ms.reward;
      gained.push(ms);
    });
    if (gained.length) {
      bumpCoinMeter();
      markDirty();
      if (!silent) {
        sfxHarvest();
        var names = gained.map(function (g) { return g.name; }).join('、');
        showToast('里程碑「' + names + '」+' + totalCoins + ' 早币');
      }
    }
    return gained;
  }

  function renderMilestones() {
    if (!els.milestoneList || !farm) return;
    els.milestoneList.innerHTML = '';
    var msMap = farm.milestones || {};
    MILESTONES.forEach(function (ms) {
      var done = !!msMap[ms.id];
      var li = document.createElement('li');
      if (done) li.className = 'done';
      li.innerHTML = '<div><strong>' + ms.name + '</strong><span>' + ms.desc + '</span></div>' +
        '<em>' + (done ? ('✓ +' + ms.reward) : ('奖 ' + ms.reward)) + '</em>';
      els.milestoneList.appendChild(li);
    });
  }

  function updateWeatherPill(now) {
    if (!els.weatherPill) return;
    if (!weather.kind || now >= weather.until) {
      els.weatherPill.classList.add('hidden');
      return;
    }
    els.weatherPill.classList.remove('hidden', 'rain', 'sun');
    if (weather.kind === 'rain') {
      els.weatherPill.classList.add('rain');
      els.weatherPill.textContent = '春雨 · 润物无声';
    } else if (weather.kind === 'sun') {
      var left = Math.max(1, Math.ceil((weather.until - now) / 1000));
      els.weatherPill.classList.add('sun');
      els.weatherPill.textContent = '暖阳加速 · ' + left + 's';
    }
  }

  function triggerWeather(kind, now) {
    if (!farm) return;
    now = now || Date.now();
    lastWeatherAt = now;
    if (kind === 'rain') {
      weather.kind = 'rain';
      weather.until = now + 12000;
      var m = isoMetrics();
      var wateredAny = 0;
      Object.keys(farm.plots).forEach(function (k) {
        var plot = farm.plots[k];
        if (!plot || plot.soil !== 1 || !plot.crop || isReady(plot, now)) return;
        var cropW = CROPS[plot.crop];
        if (!cropW || (plot.water || 0) >= cropW.waters) return;
        plot.water = (plot.water || 0) + 1;
        var before = effectiveGrowMs(cropW, plot.water - 1);
        var after = effectiveGrowMs(cropW, plot.water);
        var ratio = clamp((now - plot.t0) / before, 0, 1);
        plot.t0 = now - Math.round(after * ratio);
        if (wateredAny < 16) {
          var pts = k.split(',');
          var o = cellOrigin(Number(pts[0]), Number(pts[1]), m);
          burst('water', o.x, o.y, '#6bb8ee');
        }
        wateredAny += 1;
      });
      if (wateredAny > 0) {
        markDirty();
        sfxOk();
        showToast('春雨降临！' + wateredAny + ' 块田自动浇水一次');
      } else {
        persistLocal().catch(function () {});
        showToast('下起春雨，田间润润的');
      }
    } else {
      weather.kind = 'sun';
      weather.until = now + 45000;
      weather.lastSunStep = now;
      sfxOk();
      persistLocal().catch(function () {});
      showToast('暖阳照拂！未来 45 秒全田生长加速');
    }
    updateWeatherPill(now);
    drawScene();
  }

  function tickWeather(now) {
    if (!farm) return;
    if (weather.kind && now >= weather.until) {
      weather.kind = null;
      weather.until = 0;
      updateWeatherPill(now);
      return;
    }
    if (weather.kind === 'sun') {
      var dt = Math.min(2000, Math.max(0, now - (weather.lastSunStep || now)));
      weather.lastSunStep = now;
      if (dt > 0) {
        var boost = Math.round(dt * 0.5);
        var boosted = false;
        Object.keys(farm.plots).forEach(function (k) {
          var plot = farm.plots[k];
          if (!plot || plot.soil !== 1 || !plot.crop || isReady(plot, now)) return;
          plot.t0 = (plot.t0 || now) - boost;
          boosted = true;
        });
        if (boosted) {
          farm.updatedAt = now;
          dirty = true;
          scheduleSave();
        }
      }
      updateWeatherPill(now);
      return;
    }
    if (weather.kind === 'rain') {
      updateWeatherPill(now);
      return;
    }
    if (weather.nextCheck && now >= weather.nextCheck) {
      weather.nextCheck = now + 90000 + Math.round(Math.random() * 60000);
      if (hasAnyPlantedCrop() && now - lastWeatherAt >= 120000 && Math.random() < 0.38) {
        var needsWater = false;
        Object.keys(farm.plots).forEach(function (k) {
          var p = farm.plots[k];
          if (p && p.crop && CROPS[p.crop] && !isReady(p, now) && (p.water || 0) < CROPS[p.crop].waters) {
            needsWater = true;
          }
        });
        var pick = (needsWater && Math.random() < 0.6) ? 'rain' : 'sun';
        triggerWeather(pick, now);
      }
    }
  }

  function isCropUnlocked(id) {
    var gate = true;
    for (var i = 0; i < LADDER.length; i++) {
      var step = LADDER[i];
      var open = gate && (!step.ok || step.ok(farm));
      if (step.id === id) return open;
      if (!open) gate = false;
    }
    return false;
  }

  function nextLockedStep() {
    for (var i = 0; i < LADDER.length; i++) {
      if (!isCropUnlocked(LADDER[i].id)) return LADDER[i];
    }
    return null;
  }

  function noteHarvest(id) {
    if (!farm.harvested) farm.harvested = {};
    var before = {};
    LADDER.forEach(function (s) { before[s.id] = isCropUnlocked(s.id); });
    farm.harvested[id] = (farm.harvested[id] || 0) + 1;
    farm.totalHarvest += 1;
    var names = [];
    LADDER.forEach(function (s) {
      if (!before[s.id] && isCropUnlocked(s.id)) names.push(CROPS[s.id].name);
    });
    return names;
  }

  function ladderStep(id) {
    for (var i = 0; i < LADDER.length; i++) if (LADDER[i].id === id) return LADDER[i];
    return null;
  }

  function ladderProgress(step) {
    if (!step || !step.prog || !farm) return '';
    return step.prog(farm);
  }

  function updateSeedAffordability() {
    if (!els.cropRow || !farm) return;
    els.cropRow.querySelectorAll('.seed-card[data-crop]').forEach(function (btn) {
      var id = btn.dataset.crop;
      var c = CROPS[id];
      var subEl = btn.querySelector('.seed-sub');
      if (!c || !subEl) return;
      var mins = Math.max(1, Math.round(c.growMs / 60000));
      var lack = farm.coins < c.seed;
      btn.classList.toggle('cant-afford', lack);
      subEl.innerHTML = lack
        ? ('<em class="price-warn">种' + c.seed + '(差' + (c.seed - farm.coins) + ')</em> · 卖' + c.sell)
        : ('种' + c.seed + ' · 卖' + c.sell + ' · ' + mins + '分');
    });
  }

  function renderCrops() {
    els.cropRow.innerHTML = '';
    if (farm && !isCropUnlocked(selectedCrop)) selectedCrop = 'greens';
    CROP_IDS.forEach(function (id) {
      var c = CROPS[id];
      var open = farm && isCropUnlocked(id);
      var step = ladderStep(id);
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'seed-card' + (open && selectedCrop === id ? ' active' : '') + (open ? '' : ' locked');
      btn.disabled = !open;
      if (open) btn.dataset.crop = id;
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', open && selectedCrop === id ? 'true' : 'false');
      var prog = !open ? ladderProgress(step) : '';
      var lockHint = step && step.hint ? (step.hint + (prog ? (' (' + prog + ')') : '')) : '尚未解锁';
      btn.innerHTML =
        '<i class="swatch' + (open ? '' : ' lock') + '" style="' + (open ? ('background:radial-gradient(circle at 30% 30%,' + c.color + ',' + c.leaf + ')') : '') + '"></i>' +
        '<span><strong>' + c.name + '</strong><span class="seed-sub">' + (open ? '' : lockHint) + '</span></span>';
      if (open) {
        btn.addEventListener('click', function () {
          selectedCrop = id;
          setTool('plant');
          renderCrops();
          persistLocal().catch(function () {});
          sfxClick();
        });
      }
      els.cropRow.appendChild(btn);
    });
    updateSeedAffordability();
  }

  function renderDex() {
    var list = document.getElementById('dexList');
    var meta = document.getElementById('dexMeta');
    if (!list || !farm) return;
    var opened = 0;
    var nextStep = nextLockedStep();
    list.innerHTML = '';
    CROP_IDS.forEach(function (id) {
      var c = CROPS[id];
      var open = isCropUnlocked(id);
      if (open) opened += 1;
      var step = ladderStep(id);
      var isNext = !open && nextStep && nextStep.id === id;
      var mins = Math.max(1, Math.round(c.growMs / 60000));
      var net = c.sell - c.seed;
      var perMin = (net / (c.growMs / 60000)).toFixed(1);
      var count = (farm.harvested && farm.harvested[id]) || 0;
      var prog = !open ? ladderProgress(step) : '';
      var pct = 0;
      if (prog && prog.indexOf('/') > 0) {
        var ps = prog.split('/');
        pct = Math.round(clamp(Number(ps[0]) / Math.max(1, Number(ps[1])), 0, 1) * 100);
      }
      var card = document.createElement('button');
      card.type = 'button';
      card.className = 'dex-item' + (open ? '' : ' locked') + (isNext ? ' next-up' : '');
      card.innerHTML =
        '<i class="swatch" style="background:radial-gradient(circle at 30% 30%,' + c.color + ',' + c.leaf + ')"></i>' +
        '<strong>' + c.name + (isNext ? '<em class="dex-tag">下一解锁</em>' : '') + '</strong>' +
        '<span>' + (open
          ? ('已收 ' + count + ' 次 · 净赚 +' + net + ' (' + perMin + '/分) · 种' + c.seed + ' 卖' + c.sell + ' · ' + mins + '分钟')
          : ('未解锁 · ' + ((step && step.hint) || '按顺序解锁') + (prog ? (' (' + prog + ')') : ''))) + '</span>' +
        (isNext && prog ? '<div class="dex-bar"><span style="width:' + pct + '%"></span></div>' : '');
      if (open) {
        card.addEventListener('click', function () {
          selectedCrop = id;
          setTool('plant');
          renderCrops();
          persistLocal().catch(function () {});
          document.getElementById('dexOverlay').classList.add('hidden');
          sfxClick();
        });
      } else {
        card.addEventListener('click', function () {
          sfxBad();
          showToast('解锁条件：' + ((step && step.hint) || '先解锁前一种作物') + (prog ? ('（当前 ' + prog + '）') : ''));
        });
      }
      list.appendChild(card);
    });
    if (meta) meta.textContent = '已解锁 ' + opened + ' / ' + CROP_IDS.length + '（累计收获 ' + (farm.totalHarvest | 0) + ' 次）。点已解锁的作物可以直接拿去播种。';
  }

  function setSync(key, title, detail) {
    syncState = { key: key, title: title, detail: detail };
    if (!els.syncStatus) return;
    els.syncStatus.dataset.state = key;
    els.syncTitle.textContent = title;
    els.syncDetail.textContent = detail;
  }

  function placeCoach() {
    var step = COACH[coachStep];
    if (!step || !els.coachHole) return;
    var target = document.querySelector(step.sel);
    els.coachStep.textContent = (coachStep + 1) + ' / ' + COACH.length;
    els.coachTitle.textContent = step.title;
    els.coachBody.textContent = step.body;
    els.btnCoachNext.textContent = coachStep === COACH.length - 1 ? '开始种地' : '下一步';
    if (!target) return;
    var rect = target.getBoundingClientRect();
    var pad = 8;
    els.coachHole.style.left = (rect.left - pad) + 'px';
    els.coachHole.style.top = (rect.top - pad) + 'px';
    els.coachHole.style.width = (rect.width + pad * 2) + 'px';
    els.coachHole.style.height = (rect.height + pad * 2) + 'px';
    var cardH = els.coachCard.offsetHeight || 176;
    var below = rect.bottom + 14;
    if (below + cardH > window.innerHeight - 12) {
      var above = rect.top - cardH - 14;
      below = above >= 12 ? above : Math.max(12, window.innerHeight - cardH - 16);
    }
    els.coachCard.style.top = below + 'px';
    els.coachCard.style.left = Math.max(12, Math.min(rect.left, window.innerWidth - Math.min(372, window.innerWidth - 12))) + 'px';
  }

  function openCoach() {
    if (!els.coach || guideSeen) return;
    coachStep = 0;
    els.coach.classList.remove('hidden');
    placeCoach();
  }

  function finishCoach() {
    guideSeen = true;
    if (els.coach) els.coach.classList.add('hidden');
    persistLocal().catch(function () {});
  }

  function showRipe(n, withSound) {
    if (!els.ripeBanner) return;
    els.ripeBannerText.textContent = n + ' 块已熟 · 先收进背包';
    els.ripeBanner.classList.remove('hidden');
    if (els.hint) els.hint.classList.add('hidden');
    if (els.meterReadyWrap) {
      els.meterReadyWrap.classList.remove('alert');
      void els.meterReadyWrap.offsetWidth;
      els.meterReadyWrap.classList.add('alert');
    }
    if (withSound) sfxHarvest();
  }

  function noteRipe(n) {
    if (lastReady < 0) {
      lastReady = n;
      if (n > 0) showRipe(n, false);
      return;
    }
    if (n > lastReady) showRipe(n, true);
    if (n > 0 && n < lastReady && !els.ripeBanner.classList.contains('hidden')) showRipe(n, false);
    if (n === 0 && els.ripeBanner) {
      els.ripeBanner.classList.add('hidden');
      if (els.hint) els.hint.classList.remove('hidden');
    }
    lastReady = n;
  }

  function updateReadyMeters(readyNow) {
    els.meterReady.textContent = String(readyNow);
    var harvestAllBtn = document.getElementById('btnHarvestAll');
    if (harvestAllBtn) {
      harvestAllBtn.disabled = readyNow <= 0;
      harvestAllBtn.classList.toggle('ready-glow', readyNow > 0);
    }
    var badge = document.getElementById('harvestAllBadge');
    if (badge) {
      badge.textContent = readyNow > 99 ? '99+' : String(readyNow);
      badge.classList.toggle('hidden', readyNow <= 0);
    }
  }

  function bumpCoinMeter() {
    var chip = els.meterCoins && els.meterCoins.parentElement;
    if (!chip || reduceMotion) return;
    chip.classList.remove('bump');
    void chip.offsetWidth;
    chip.classList.add('bump');
  }

  function updateUi() {
    if (!farm) return;
    var now = Date.now();
    rollWeek();
    renderOrder();
    els.meterCoins.textContent = String(farm.coins);
    var readyNow = countReady(now);
    updateReadyMeters(readyNow);
    els.plotMeta.innerHTML = '<div><b>' + countTilled() + '</b><span>已开垦</span></div><div><b>' + farm.cols + '×' + farm.rows + '</b><span>地块</span></div><div><b>' + farm.weekSold + '</b><span>本周售出</span></div>';
    var maxed = farm.cols >= MAX_COLS && farm.rows >= MAX_ROWS;
    els.btnExpand.disabled = maxed;
    if (maxed) {
      els.btnExpand.textContent = '地已扩满';
    } else {
      var nextC = farm.cols < MAX_COLS ? farm.cols + 1 : farm.cols;
      var nextR = farm.cols < MAX_COLS ? farm.rows : farm.rows + 1;
      els.btnExpand.textContent = '扩地 ' + nextC + '×' + nextR + ' · ' + EXPAND_COST;
    }
    els.btnSound.setAttribute('aria-pressed', soundOn && !platformMuted ? 'true' : 'false');
    if (!els.btnSound.querySelector('svg')) {
      els.btnSound.textContent = platformMuted ? '静' : (soundOn ? '音' : '静');
    }
    els.btnAutoSubmit.classList.toggle('active', autoSubmit);
    els.btnAutoSubmit.setAttribute('aria-pressed', autoSubmit ? 'true' : 'false');

    els.bagList.innerHTML = '';
    var bagKeys = Object.keys(farm.bag).filter(function (k) { return (farm.bag[k] | 0) > 0; });
    var bagCount = 0;
    var bagValue = 0;
    if (!bagKeys.length) {
      var empty = document.createElement('li');
      empty.textContent = '背包空空，去收一茬吧。';
      els.bagList.appendChild(empty);
    } else {
      bagKeys.forEach(function (id) {
        var c = CROPS[id];
        var li = document.createElement('li');
        var n = farm.bag[id] | 0;
        bagCount += n;
        if (c) bagValue += c.sell * n;
        li.innerHTML = '<i class="dot" style="background:' + (c ? c.color : '#999') + '"></i><span class="nm">' + (c ? c.name : id) + ' ×' + n + '</span><em class="sc">' + (c ? ('可卖 ' + c.sell * n) : '') + '</em>';
        els.bagList.appendChild(li);
      });
    }
    if (els.meterBag) els.meterBag.textContent = String(bagCount);
    if (els.meterBagVal) els.meterBagVal.textContent = bagCount > 0 ? ('卖' + bagValue) : '背包';
    if (els.btnBagSell) els.btnBagSell.classList.toggle('has-items', bagCount > 0);
    renderMilestones();
    updateSeedAffordability();
  }

  /* —— isometric layout —— */
  function isoMetrics() {
    var n = farm.cols + farm.rows;
    var top = VIEW_H * .26, bottom = VIEW_H * .11;
    var byW = (VIEW_W * 0.94 * 2) / n;
    var byH = (VIEW_H - top - bottom) / (n * 0.26);
    var tileW = Math.min(156, Math.floor(Math.min(byW, byH)));
    var tileH = Math.min(tileW * .75, 2 * (VIEW_H - top - bottom) / n);
    var fieldH = n * tileH / 2;
    var originX = VIEW_W / 2 - (farm.cols - farm.rows) * (tileW / 4);
    var originY = top + (VIEW_H - top - bottom - fieldH) / 2 + tileH / 2;
    return { tileW: tileW, tileH: tileH, originX: originX, originY: originY };
  }

  function cellOrigin(c, r, m) {
    return {
      x: m.originX + (c - r) * (m.tileW / 2),
      y: m.originY + (c + r) * (m.tileH / 2)
    };
  }

  function pointInDiamond(px, py, ox, oy, tw, th) {
    var dx = Math.abs(px - ox) / (tw / 2);
    var dy = Math.abs(py - oy) / (th / 2);
    return dx + dy <= 1.02;
  }

  function cellAt(x, y) {
    var m = isoMetrics();
    // reverse paint order for hit test
    for (var sum = farm.cols + farm.rows; sum >= 0; sum--) {
      for (var c = farm.cols - 1; c >= 0; c--) {
        var r = sum - c;
        if (r < 0 || r >= farm.rows) continue;
        var o = cellOrigin(c, r, m);
        if (pointInDiamond(x, y, o.x, o.y, m.tileW, m.tileH)) return { c: c, r: r };
      }
    }
    return null;
  }

  function drawDiamond(g, ox, oy, tw, th, fill, stroke) {
    g.beginPath();
    g.moveTo(ox, oy - th / 2);
    g.lineTo(ox + tw / 2, oy);
    g.lineTo(ox, oy + th / 2);
    g.lineTo(ox - tw / 2, oy);
    g.closePath();
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1.2; g.stroke(); }
  }

  function oval(g, x, y, rx, ry, color, angle) {
    g.fillStyle = color;
    g.beginPath(); g.ellipse(x, y, rx, ry, angle || 0, 0, 2 * Math.PI); g.fill();
  }

  function shape(g, fill, points) {
    g.beginPath();
    for (var i = 0; i < points.length; i += 2) g.lineTo(points[i], points[i + 1]);
    g.closePath(); g.fillStyle = fill; g.fill();
  }

  function landscape(g, dark, m) {
    var W = VIEW_W, H = VIEW_H, season = seasonIndex(), fieldTop = m.originY - m.tileH / 2;
    var orchard = [
      ['#3f9360','#74bd5c','#b8df64','#ffd7c6','#ff9689'],
      ['#246949','#43a85a','#90d657','#fff385','#f56b49'],
      ['#a8512e','#e68942','#ffc35a','#ffdfa1','#bb3f31'],
      ['#2a6570','#70a18f','#b3dfd2','#e7f8ee','#f9ffef']
    ][season];
    var key = [W, H, dark, season, fieldTop, els.board.width, els.board.height].join('|');
    if (landscape.key !== key) {
      var buffer = document.createElement('canvas');
      buffer.width = els.board.width; buffer.height = els.board.height;
      var bg = buffer.getContext('2d');
      bg.scale(buffer.width / W, buffer.height / H);
      var seed = 712;
      function random() { seed = (seed * 48271) % 2147483647; return seed / 2147483647; }
      function box(x, y, w, h, color) { bg.fillStyle = color; bg.fillRect(x, y, w, h); }
      var horizon = fieldTop * .65;
      var sky = bg.createLinearGradient(0,0,0,horizon);
      sky.addColorStop(0, dark ? '#182450' : ['#64c9e9','#4ebce1','#f4ab73','#82b3d5'][season]);
      sky.addColorStop(1,dark ? '#847ca0' : '#fff3d0');
      box(0,0,W,H,sky);
      oval(bg,W*.65,horizon*.51,35,35, dark ? '#fffde6' : '#fffac1');
      oval(bg,W*.65,horizon*.51,48,48,'#fffac131');
      for (var cl = 0; cl < 8; cl++) {
        var x = random() * W, y = random() * horizon * .5 + 26;
        for (var cn = -2; cn <= 2; cn++) oval(bg,x + 19*cn,y+Math.abs(cn)*3,25,19 - Math.abs(cn)*6,dark?'#a9bfd814':'#fffef0a0');
      }
      for (var row = 0; row < 3; row++) {
        var baseline = horizon * (.78 + row*.13);
        bg.beginPath(); bg.moveTo(-1,H);
        for (var bx = -1; bx <= W+6; bx+=5) {
          var height = Math.sin(bx*.017 + row*2.6)*14 + Math.cos(bx*.036+row)*7 + random()*2;
          bg.lineTo(bx, baseline + height);
        }
        bg.lineTo(W+6,H);
        bg.fillStyle = (dark?['#696282','#425570','#273f53']:['#a0ced2','#7ab8a1','#6ca974'])[row];
        bg.fill();
      }
      var grass = bg.createLinearGradient(0,horizon,0,H);
      grass.addColorStop(0, ['#dce680','#adcf62','#f5c961','#d8eddf'][season]);
      grass.addColorStop(1, ['#69b75c','#48a35b','#d6923e','#8cc6b6'][season]);
      bg.fillStyle = grass; bg.beginPath(); bg.moveTo(0,horizon);
      bg.bezierCurveTo(W*.3,horizon*.9,W*.75,horizon*1.55,W,horizon*.9);
      bg.lineTo(W,H); bg.lineTo(0,H); bg.fill();
      function tree(x, y, k, blossom) {
        bg.save(); bg.translate(x,y); bg.scale(k,k);
        oval(bg,5,0,37,11,'#224d3e32');
        shape(bg,'#7c4932',[-6,2,-2,-47,7,-47,5,-12,9,2]);
        box(-3,-30,3,29,'#bb7140');
        var tones = blossom && season === 0 ? ['#d46467','#ff9a93','#ffd0b7'] : orchard;
        [[0,-46,33],[-17,-36,22],[19,-40,22],[-6,-62,24]].forEach(function (v) {
          oval(bg,v[0],v[1],v[2],v[2]*.9,tones[0]);
          oval(bg,v[0]-3,v[1]-6,v[2]*.97,v[2]*.77,tones[1]);
          oval(bg,v[0]-7,v[1]-13,v[2]*.7,v[2]*.42,tones[2],-.33);
        });
        for (var j=0;j<17;j++) {
          oval(bg,random()*54-27,-random()*40-30,3,2,j%3 ? '#ffffff69' : orchard[4],-.6);
        }
        bg.restore();
      }
      for (var b=0;b<45;b++) tree(b*W/44, horizon*1.19+random()*11,.17+random()*.25,b%4===1);
      // Footpath and meadow scatter, generated once, unrelated to gameplay randomness.
      bg.lineCap='round';
      ['#b9915059','#f4d391'].forEach(function (color, ix) {
        bg.strokeStyle=color; bg.lineWidth=ix ? 27 : 36;
        bg.beginPath(); bg.moveTo(W*.17,fieldTop*1.08);
        bg.bezierCurveTo(W*.42,fieldTop*1.28,W*.04,H*.41,-10,H*.45); bg.stroke();
      });
      for (var i=0;i<800;i++) {
        var tx=random()*W, ty=fieldTop*.9+random()*(H-fieldTop*.9);
        oval(bg,tx,ty,2+random()*4,1+random(),i%2?'#eff58d75':'#44883d36',-.28);
        if (i%6 === 0) {
          oval(bg,tx,ty-4,2,3,'#5a913a',-.5);
          oval(bg,tx+3,ty-6,3,3,i%4?'#fffbe4':'#ffd02d');
          oval(bg,tx+4,ty-6,1,1,'#e79126');
        }
      }
      // Pond, reeds, lilies and a dock.
      var py=H*.895;
      oval(bg,W*.054,py,W*.185,H*.105,'#ead388');
      oval(bg,W*.054,py-3,W*.174,H*.092,'#50866e');
      oval(bg,W*.054,py+2,W*.174,H*.088,'#59bfc0');
      oval(bg,W*.06,py+6,W*.15,H*.076,'#58b4c4');
      for (var r=0;r<18;r++) oval(bg,random()*W*.19,py+random()*H*.085-26,random()*10+3,1,'#bcffedb0');
      for (var l=0;l<5;l++) {
        oval(bg,W*.16+l*8,py+16-l*6,10,5,'#337e63');
        oval(bg,W*.16+l*8,py+14-l*6,10,5,'#a4da69');
      }
      for (var side=-1;side<=1;side+=2) {
        var prev;
        for (var f=0;f<=6;f++) {
          var px=W*.5 + side*(f*W*.057+38), fy=fieldTop-14+f*W*.027;
          if (prev) {
            for (var rail=0;rail<2;rail++) {
              bg.strokeStyle=rail?'#fff0b5':'#b3834f';
              bg.lineWidth=rail ? 5 : 8; bg.beginPath(); bg.moveTo(prev[0],prev[1]-11-rail*2); bg.lineTo(px,fy-11-rail*2); bg.stroke();
            }
          }
          box(px-4,fy-23,9,24,'#b88046'); box(px-4,fy-23,6,22,'#ffecaf');
          box(px-5,fy-24,11,4,'#fff9df'); prev=[px,fy];
        }
      }
      tree(W*.07,fieldTop*1.12,1.12,true); tree(W*.26,fieldTop*.97,.8);
      bg.save(); bg.translate(W*.17,fieldTop*1.07); bg.scale(Math.min(W/745,1.1),Math.min(W/745,1.1));
      oval(bg,6,2,83,14,'#6d6b354a');
      box(-50,-51,110,55,'#b16b46'); box(-53,-55,69,58,'#ffebae');
      box(34,-100,12,43,'#995036'); box(32,-103,16,7,'#77382d');
      shape(bg,'#ffc788',[-56,-52,-22,-89,17,-52]);
      shape(bg,'#943a34',[-27,-94,28,-94,72,-54,15,-47]);
      shape(bg,'#eb6843',[-25,-93,28,-93,70,-54,13,-54]);
      for(var q=0;q<4;q++) shape(bg,'#ff9960',[-22+q*10,-89+q*9,31+q*10,-89+q*9,35+q*10,-86+q*9,-19+q*10,-86+q*9]);
      shape(bg,'#a3432a',[-66,-48,-23,-99,22,-49,16,-43,-23,-84,-60,-43]);
      shape(bg,'#ffecad',[-66,-52,-23,-101,22,-52,20,-49,-23,-94,-64,-49]);
      box(-39,-34,24,37,'#774129'); box(-36,-31,18,34,'#409786');
      box(-24,-15,4,4,'#ffdc71');
      [-7,33].forEach(function (wx) {
        box(wx-3,-36,21,24,'#794636'); box(wx,-33,15,18,dark?'#ffcf59':'#9de1f0');
        box(wx+6,-33,3,18,'#ffefd2'); box(wx,-26,16,3,'#ffefd2'); box(wx-6,-13,26,4,'#fbab5e');
      });
      oval(bg,-21,-60,10,10,'#a55031'); oval(bg,-21,-60,7,7,dark?'#ffcd65':'#84bcbe');
      bg.restore();
      tree(W*.04,H*.4,1.25); tree(W*.96,H*.41,1.15,true);
      tree(W*.91,fieldTop*1.11,1);
      var mx = W*.82, my = fieldTop*1.05;
      oval(bg,mx,my,44,11,'#72813b60');
      shape(bg,'#fff6d9',[mx-25,my,mx-15,my-72,mx+15,my-72,mx+25,my]);
      shape(bg,'#e7b574',[mx+10,my,mx+1,my-70,mx+15,my-72,mx+25,my]);
      shape(bg,'#c55234',[mx-23,my-64,mx,my-94,mx+23,my-64]);
      box(mx-11,my-23,15,23,'#774534'); box(mx-6,my-47,9,12,'#539dbe');
      tree(W*.98, H*.85, 1.55); tree(W*.89,H*.96,1.05,true); tree(W*.99,H+30,1.38);
      tree(-5,H+.04*H,1.2,true);
      landscape.buffer=buffer; landscape.key=key;
    }
    g.drawImage(landscape.buffer,0,0,W,H);
    var time = reduceMotion ? 0 : anim.t;
    if (dark) STARS.forEach(function (s) { oval(g,s[0]*W/900,s[1]*fieldTop*.5/230,s[2],s[2],'#ffffdb'); });
    g.save(); g.translate(W*.82,fieldTop*1.05-64);
    g.rotate(time*.44+.55);
    for (var blade=0; blade<4; blade++) {
      g.rotate(Math.PI/2); g.fillStyle='#7f4d30'; g.fillRect(-2,-57,4,57);
      shape(g,'#fffce7',[2,-57,15,-57,10,-15,2,-15]);
      for (var j=0;j<4;j++) { g.fillStyle='#cc9b5c'; g.fillRect(2,-56+j*10,12-j,1.3); }
    }
    oval(g,0,0,7,7,'#ca7441'); oval(g,-1,-1,4,4,'#ffe9aa'); g.restore();
    var dx=W*(.1+Math.sin(time*.62)*.045), dy=H*.895+Math.sin(time*2)*3;
    oval(g,dx,dy+5,18,4,'#ffffff68'); oval(g,dx,dy,12,7,'#fff6c4');
    oval(g,dx+9,dy-8,7,7,'#fff6c4'); oval(g,dx+17,dy-6,4,2,'#ffa529');
    oval(g,dx+11,dy-9,1.3,1.3,'#55321f'); oval(g,dx-3,dy,7,4,'#ffda6f');
  }

  function paintPlot(g, o, m, tilled, watered, hovered, index) {
    var w=m.tileW, h=m.tileH;
    g.save();
    g.translate(o.x,o.y); g.scale(w/100,h/52);
    var grass = ['#98cc55','#94c14a','#daba53','#a2d2b4'][seasonIndex()];
    drawDiamond(g,0,8,101,53,tilled?'#814832':'#537f34');
    drawDiamond(g,0,3,100,52,tilled?'#b97746':'#709d37');
    drawDiamond(g,0,0,99,51,hovered ? '#ffed9d' : (tilled?'#e6a560':grass),'#fff4aa99');
    if (tilled) {
      drawDiamond(g,0,-.5,86,44,watered?'#754029':'#a75d35');
      for (var f=-2; f<=2; f++) {
        var x=f*7.7, y=-x*.52;
        for (var k=0; k<2; k++) {
          g.strokeStyle = watered ? ['#613327','#91513b'][k] : ['#87452b','#c87742'][k];
          g.lineCap='round'; g.lineWidth=k?4:6;
          g.beginPath(); g.moveTo(x-16,y-8-k*2); g.lineTo(x+16,y+8-k*2); g.stroke();
        }
      }
    } else {
      drawDiamond(g,0,0,89,45,index%2?'#ffffff12':'#4171220c');
      for(var n=0;n<6;n++) {
        var u=((index*23+n*67)%36)-18, v=((index*51+n*13)%36)-18;
        oval(g,u-v,(u+v)*.52,2.6,1.4,n%2?'#efff995a':'#61903e55',-.34);
      }
      var gx = index%3*10-10;
      leaf(g,gx,5,7,-2.4,'#65a342'); leaf(g,gx,5,9,-1.2,'#66a440');
      if(index % 3===1) oval(g,gx+3,-3,2.4,2.4,'#fffae8');
    }
    g.restore();
  }

  var STARS = (function () {
    var a = [], x = 7;
    function nx() { x = (x * 9301 + 49297) % 233280; return x / 233280; }
    for (var i = 0; i < 38; i++) a.push([nx() * VIEW_W, nx() * 230, 0.7 + nx() * 1.3, nx() * 6]);
    return a;
  })();

  function leaf(g, x, y, len, ang, col) {
    g.fillStyle = col;
    g.beginPath();
    g.ellipse(x + Math.cos(ang) * len / 2, y + Math.sin(ang) * len / 2, len / 2, len * 0.2, ang, 0, Math.PI * 2);
    g.fill();
  }
  function stem(g, x, y, h, col, w) {
    g.strokeStyle = col; g.lineWidth = w || 3; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - h); g.stroke();
  }
  function fruit(g, x, y, r, col) {
    g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.4)'; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.3, r * 0.3, 0, Math.PI * 2); g.fill();
  }

  // stages: seed mound -> sprout -> growing -> mature (ripe)
  function drawPlant(g, crop, p, ready, ox, oy, tw) {
    var s = tw * (0.12 + p * 0.3), UP = -Math.PI / 2, lf = crop.leaf, id = crop.id;
    if (p < 0.12) {
      g.fillStyle = '#6b4423'; g.beginPath(); g.ellipse(ox, oy - 1, tw * 0.07, tw * 0.035, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#a9d77f'; g.beginPath(); g.arc(ox, oy - 3, 2, 0, Math.PI * 2); g.fill();
      return;
    }
    if (p < 0.35) {
      stem(g, ox, oy, s * 0.5, lf, 2.5);
      leaf(g, ox, oy - s * 0.5, s * 0.5, UP - 0.9, '#8ad66f');
      leaf(g, ox, oy - s * 0.5, s * 0.5, UP + 0.9, '#8ad66f');
      return;
    }
    if (id === 'greens') {
      for (var i = -2; i <= 2; i++) leaf(g, ox, oy - 2, s * 0.8, UP + i * 0.55, i % 2 ? lf : crop.color);
      if (p > 0.8) leaf(g, ox, oy - 2, s * 0.5, UP, '#a6e68a');
    } else if (id === 'bean') {
      stem(g, ox, oy, s * 0.95, lf);
      leaf(g, ox, oy - s * 0.35, s * 0.5, UP - 1.1, lf); leaf(g, ox, oy - s * 0.35, s * 0.5, UP + 1.1, lf);
      leaf(g, ox, oy - s * 0.7, s * 0.45, UP - 0.8, crop.color); leaf(g, ox, oy - s * 0.7, s * 0.45, UP + 0.8, crop.color);
      if (p > 0.6) {
        g.fillStyle = ready ? '#7cb342' : '#a8d37a';
        [[-0.3, 0.45], [0.3, 0.55], [-0.2, 0.75]].forEach(function (q) {
          g.beginPath(); g.ellipse(ox + q[0] * s, oy - q[1] * s, s * 0.05, s * 0.14, 0.2 * q[0] * 6, 0, Math.PI * 2); g.fill();
        });
      }
    } else if (id === 'tomato') {
      g.strokeStyle = '#8a6a3a'; g.lineWidth = 2; g.beginPath(); g.moveTo(ox + 5, oy); g.lineTo(ox + 5, oy - s * 1.05); g.stroke();
      stem(g, ox, oy, s * 0.9, lf);
      leaf(g, ox, oy - s * 0.3, s * 0.55, UP - 1.0, lf); leaf(g, ox, oy - s * 0.3, s * 0.55, UP + 1.0, lf);
      leaf(g, ox, oy - s * 0.65, s * 0.5, UP - 0.7, '#5fb257'); leaf(g, ox, oy - s * 0.65, s * 0.5, UP + 0.7, '#5fb257');
      if (p > 0.5) {
        var tc = ready ? crop.color : '#a5cf6a';
        fruit(g, ox - s * 0.22, oy - s * 0.38, s * 0.13, tc);
        fruit(g, ox + s * 0.2, oy - s * 0.5, s * 0.13, tc);
        if (p > 0.75) fruit(g, ox + s * 0.02, oy - s * 0.22, s * 0.14, tc);
      }
    } else if (id === 'melon') {
      for (var k = -1; k <= 1; k++) leaf(g, ox, oy - 2, s * 0.7, k * 0.9 + (k ? 0 : -0.2) - 0.1, k % 2 ? lf : '#4a9a4a');
      leaf(g, ox, oy - 2, s * 0.6, Math.PI + 0.3, lf);
      if (p > 0.5) {
        var r = s * (0.18 + (p - 0.5) * 0.3), mc = ready ? crop.color : '#8fc46a';
        fruit(g, ox + s * 0.05, oy - r * 0.8, r, mc);
        g.strokeStyle = 'rgba(30,90,40,0.55)'; g.lineWidth = 1.5;
        for (var q = -1; q <= 1; q++) { g.beginPath(); g.ellipse(ox + s * 0.05, oy - r * 0.8, r * Math.abs(q) * 0.7 + 1, r, 0, -1.2, 1.2); g.stroke(); }
      }
    } else if (id === 'radish') {
      leaf(g, ox, oy - s * 0.15, s * 0.55, UP - 0.8, lf);
      leaf(g, ox, oy - s * 0.15, s * 0.55, UP + 0.8, lf);
      leaf(g, ox, oy - s * 0.35, s * 0.4, UP, '#8ad66f');
      if (p > 0.45) fruit(g, ox, oy + s * 0.02, s * (ready ? 0.2 : 0.12), ready ? crop.color : '#e7a090');
    } else if (id === 'pepper') {
      stem(g, ox, oy, s * 0.85, lf);
      leaf(g, ox, oy - s * 0.4, s * 0.45, UP - 1, lf);
      leaf(g, ox, oy - s * 0.4, s * 0.45, UP + 1, lf);
      if (p > 0.5) {
        g.fillStyle = ready ? crop.color : '#7cb342';
        [[-0.2, 0.35], [0.22, 0.5]].forEach(function (q) {
          g.beginPath(); g.ellipse(ox + q[0] * s, oy - q[1] * s, s * 0.07, s * 0.16, q[0], 0, Math.PI * 2); g.fill();
        });
      }
    } else if (id === 'lettuce') {
      for (var L = 0; L < 7; L++) leaf(g, ox, oy - 2, s * 0.75, Math.PI * 2 * L / 7 - 1.2, L % 2 ? lf : crop.color);
    } else if (id === 'eggplant') {
      stem(g, ox, oy, s * 0.7, lf);
      leaf(g, ox, oy - s * 0.55, s * 0.55, UP - 0.6, lf);
      leaf(g, ox, oy - s * 0.55, s * 0.55, UP + 0.6, lf);
      if (p > 0.5) {
        g.fillStyle = ready ? crop.color : '#9ccc65';
        g.beginPath(); g.ellipse(ox, oy - s * 0.25, s * 0.12, s * 0.22, 0.2, 0, Math.PI * 2); g.fill();
      }
    } else if (id === 'strawberry') {
      leaf(g, ox, oy - 2, s * 0.45, UP - 1.1, lf);
      leaf(g, ox, oy - 2, s * 0.45, UP + 1.1, lf);
      leaf(g, ox, oy - 2, s * 0.35, UP, lf);
      if (p > 0.5) {
        fruit(g, ox - s * 0.16, oy - s * 0.05, s * 0.12, ready ? crop.color : '#c5d86a');
        fruit(g, ox + s * 0.16, oy - s * 0.02, s * 0.11, ready ? '#ff6659' : '#c5d86a');
      }
    } else if (id === 'wheat') {
      for (var w = -1; w <= 1; w++) {
        stem(g, ox + w * s * 0.16, oy, s * 0.95, '#c4a24a', 2);
        if (p > 0.45) {
          g.fillStyle = ready ? crop.color : '#d7c27a';
          g.beginPath(); g.ellipse(ox + w * s * 0.16, oy - s * 0.85, s * 0.06, s * 0.16, 0, 0, Math.PI * 2); g.fill();
        }
      }
    } else if (id === 'pumpkin') {
      leaf(g, ox, oy - 2, s * 0.7, UP - 1.2, lf);
      leaf(g, ox, oy - 2, s * 0.7, UP + 1.2, lf);
      if (p > 0.45) {
        var pr = s * (0.16 + (p - 0.45) * 0.28);
        fruit(g, ox, oy - pr * 0.7, pr, ready ? crop.color : '#c5d86a');
        g.strokeStyle = 'rgba(120,60,10,0.45)'; g.lineWidth = 1.4;
        g.beginPath(); g.moveTo(ox - pr, oy - pr * 0.7); g.lineTo(ox + pr, oy - pr * 0.7); g.stroke();
      }
    } else if (id === 'corn') {
      stem(g, ox, oy, s * 1.25, lf, 3.5);
      leaf(g, ox, oy - s * 0.35, s * 0.8, UP - 1.15, lf); leaf(g, ox, oy - s * 0.35, s * 0.8, UP + 1.15, lf);
      leaf(g, ox, oy - s * 0.7, s * 0.7, UP - 0.85, '#6fbf5f'); leaf(g, ox, oy - s * 0.7, s * 0.7, UP + 0.85, '#6fbf5f');
      if (p > 0.55) {
        g.fillStyle = ready ? crop.color : '#b9dd8a';
        g.beginPath(); g.ellipse(ox + 4, oy - s * 0.62, s * 0.09, s * 0.22, 0.25, 0, Math.PI * 2); g.fill();
        leaf(g, ox + 3, oy - s * 0.4, s * 0.4, UP + 0.1, '#5dae57');
      }
      if (p > 0.8) {
        g.strokeStyle = '#d9b84a'; g.lineWidth = 1.2;
        for (var t = -1; t <= 1; t++) { g.beginPath(); g.moveTo(ox, oy - s * 1.25); g.lineTo(ox + t * 5, oy - s * 1.25 - 7); g.stroke(); }
      }
    } else {
      stem(g, ox, oy, s * 1.1, lf, 3);
      leaf(g, ox, oy - s * 0.4, s * 0.5, UP - 0.9, lf); leaf(g, ox, oy - s * 0.4, s * 0.5, UP + 0.9, lf);
      if (p > 0.45) {
        var hx = ox, hy = oy - s * 1.15, hr = s * (0.16 + (p - 0.45) * 0.22);
        g.fillStyle = ready ? '#ffd24a' : '#d9c24a';
        for (var n = 0; n < 11; n++) {
          var a = Math.PI * 2 * n / 11;
          g.beginPath(); g.ellipse(hx + Math.cos(a) * hr * 1.25, hy + Math.sin(a) * hr * 1.25, hr * 0.6, hr * 0.3, a, 0, Math.PI * 2); g.fill();
        }
        g.fillStyle = '#6b3f12'; g.beginPath(); g.arc(hx, hy, hr, 0, Math.PI * 2); g.fill();
        g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.arc(hx + 1, hy + 1, hr * 0.5, 0, Math.PI * 2); g.fill();
      }
    }
  }

  function drawScene() {
    if (!farm) return;
    var now = Date.now();
    var g = ctx;
    var dark = document.documentElement.dataset.theme === 'dark';

    var m = isoMetrics();
    landscape(g, dark, m);

    // draw tiles back-to-front
    for (var sum = 0; sum <= farm.cols + farm.rows; sum++) {
      for (var c = 0; c < farm.cols; c++) {
        var r = sum - c;
        if (r < 0 || r >= farm.rows) continue;
        var o = cellOrigin(c, r, m);
        var plot = getPlot(c, r);
        var tilled = plot && plot.soil === 1;
        var hovered = hover.c === c && hover.r === r;
        var selected = !!(menuCell && menuCell.c === c && menuCell.r === r);
        var crop = tilled && plot.crop ? CROPS[plot.crop] : null;
        var p = crop ? plotProgress(plot, now) : 0;
        var ready = crop ? p >= 1 : false;
        var watered = !!(crop && !ready && (plot.water || 0) > 0);

        paintPlot(g, o, m, tilled, watered, hovered || selected, c + r * 11);

        if (selected) {
          g.save();
          g.lineWidth = 2.4;
          drawDiamond(g, o.x, o.y, m.tileW - 1, m.tileH, null, '#ffe08a');
          g.restore();
        } else if (hovered) {
          drawDiamond(g, o.x, o.y, m.tileW - 2, m.tileH - 1, null, 'rgba(255,255,255,0.95)');
        }

        if (crop) {
          g.fillStyle = 'rgba(30,20,10,0.25)';
          g.beginPath(); g.ellipse(o.x, o.y + 3, m.tileW * 0.16, m.tileH * 0.12, 0, 0, Math.PI * 2); g.fill();
          var bob = (ready && !reduceMotion) ? (1.5 + Math.sin(anim.t * 2.8 + c * 0.9 + r * 1.3) * 1.6) : 0;
          g.save();
          g.translate(o.x, o.y + 3 - bob);
          if (!reduceMotion) g.rotate(Math.sin(anim.t * 1.9 + c * .5 + r * .65) * .047);
          drawPlant(g, crop, p, ready, 0, 0, m.tileW * 1.04);
          g.restore();
          if (plot.paired && !ready) {
            oval(g, o.x - m.tileW*.28, o.y - 2, 4, 4, '#fff8bf');
            oval(g, o.x - m.tileW*.28 + 5, o.y - 4, 4, 4, '#ffba58');
          }
          if (ready) {
            g.save();
            g.globalAlpha = reduceMotion ? 0.8 : (0.55 + Math.sin(anim.t * 4.5 + c + r) * 0.25);
            drawDiamond(g, o.x, o.y, m.tileW + 4, m.tileH + 3, null, '#ffd24a');
            g.restore();
          } else {
            if (p > 0) {
              var bw = m.tileW * 0.42;
              g.fillStyle = 'rgba(0,0,0,0.25)';
              g.fillRect(o.x - bw / 2, o.y + m.tileH * 0.22, bw, 5);
              g.fillStyle = '#b6f08a';
              g.fillRect(o.x - bw / 2, o.y + m.tileH * 0.22, bw * p, 5);
            }
            if (crop.waters > 0) {
              var usedW = plot.water || 0;
              for (var wi = 0; wi < crop.waters; wi++) {
                var wx = o.x + m.tileW * 0.14 + wi * 6;
                var wy = o.y - m.tileH * 0.16 + wi * 3;
                g.beginPath();
                g.arc(wx, wy, 2.5, 0, Math.PI * 2);
                if (wi < usedW) {
                  g.fillStyle = 'rgba(110,198,255,0.95)';
                  g.fill();
                } else {
                  g.fillStyle = 'rgba(180,225,255,0.22)';
                  g.fill();
                  g.strokeStyle = 'rgba(130,200,255,0.65)';
                  g.lineWidth = 0.9;
                  g.stroke();
                }
              }
            }
          }
        }
      }
    }

    if (dark) {
      g.save();
      var tint = g.createLinearGradient(0, 110, 0, 280);
      tint.addColorStop(0, 'rgb(255,255,255)'); tint.addColorStop(1, 'rgb(135,155,205)');
      g.globalCompositeOperation = 'multiply';
      g.fillStyle = tint; g.fillRect(0, 110, VIEW_W, VIEW_H - 110);
      g.globalCompositeOperation = 'lighter';
      for (var ff = 0; ff < 9; ff++) {
        var fx = VIEW_W * (0.1 + ff * 0.1) + Math.sin(anim.t * 0.6 + ff * 2) * 26;
        var fy = VIEW_H * 0.45 + (ff % 4) * VIEW_H * 0.08 + Math.cos(anim.t * 0.5 + ff) * 18;
        var fa = 0.25 + 0.5 * Math.abs(Math.sin(anim.t * 1.3 + ff * 1.7));
        var fg = g.createRadialGradient(fx, fy, 0, fx, fy, 9);
        fg.addColorStop(0, 'rgba(255,240,150,' + fa + ')'); fg.addColorStop(1, 'rgba(255,240,150,0)');
        g.fillStyle = fg; g.fillRect(fx - 9, fy - 9, 18, 18);
      }
      g.restore();
    }

    if (weather.kind === 'sun' && now < weather.until) {
      g.save();
      g.fillStyle = dark ? 'rgba(255, 224, 130, 0.08)' : 'rgba(255, 236, 150, 0.14)';
      for (var sb = 0; sb < 3; sb++) {
        var bx = VIEW_W * (0.48 + sb * 0.18);
        g.beginPath();
        g.moveTo(bx, 0);
        g.lineTo(bx + 70, 0);
        g.lineTo(bx - 110, VIEW_H);
        g.lineTo(bx - 210, VIEW_H);
        g.closePath();
        g.fill();
      }
      g.restore();
    } else if (weather.kind === 'rain' && now < weather.until && !reduceMotion) {
      g.save();
      g.strokeStyle = dark ? 'rgba(155, 210, 255, 0.34)' : 'rgba(185, 230, 255, 0.5)';
      g.lineWidth = 1.4;
      g.beginPath();
      for (var rd = 0; rd < 26; rd++) {
        var rx = ((rd * 97 + anim.t * 140) % (VIEW_W + 80)) - 40;
        var ry = ((rd * 67 + anim.t * 420) % (VIEW_H + 40)) - 20;
        g.moveTo(rx, ry);
        g.lineTo(rx - 7, ry + 18);
      }
      g.stroke();
      g.restore();
    }

    if (!reduceMotion) {
      for (var fly=0; fly<5; fly++) {
        var ax=(.1+fly*.19)*VIEW_W + Math.cos(anim.t*.74 + fly)*32;
        var ay=(.33 + .45*Math.abs(Math.sin(fly*9)))*VIEW_H + Math.sin(anim.t*.91+fly)*24;
        var wing=2+Math.abs(Math.sin(anim.t*10+fly))*3;
        oval(g,ax-wing*.68,ay,wing,3,'#fff2ad',.6);
        oval(g,ax+wing*.68,ay,wing,3,'#ffffdf',-.6);
      }
    }

    // ripples
    anim.ripples = anim.ripples.filter(function (rip) {
      rip.life -= 0.04;
      if (rip.life <= 0) return false;
      g.strokeStyle = 'rgba(255,255,255,' + rip.life + ')';
      g.lineWidth = 2;
      drawDiamond(g, rip.x, rip.y, rip.s * (1.2 - rip.life), rip.s * 0.55 * (1.2 - rip.life), null, g.strokeStyle);
      return true;
    });

    anim.parts = anim.parts.filter(function (p) {
      p.life -= p.kind === 'water' ? 0.03 : 0.025;
      if (p.life <= 0) return false;
      p.x += p.vx; p.y += p.vy;
      if (p.kind !== 'water') p.vy += 0.14;
      g.globalAlpha = Math.min(1, p.life * 1.6);
      g.fillStyle = p.col;
      if (p.kind === 'water') {
        g.beginPath(); g.ellipse(p.x, p.y, p.r * 0.6, p.r * 1.3, 0, 0, Math.PI * 2); g.fill();
      } else if (p.kind === 'harvest') {
        g.save(); g.translate(p.x, p.y); g.rotate(p.life * 6);
        g.beginPath();
        for (var s = 0; s < 8; s++) { var rr = s % 2 ? p.r * 0.45 : p.r * 1.3, aa = s * Math.PI / 4; g.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); }
        g.closePath(); g.fill(); g.restore();
      } else {
        g.fillRect(p.x - p.r / 2, p.y - p.r / 2, p.r, p.r);
      }
      g.globalAlpha = 1;
      return true;
    });
  }

  function burst(kind, x, y, col) {
    var n = kind === 'harvest' ? 16 : 9, i;
    for (i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2, sp = 1.2 + Math.random() * 2.6;
      var p = { kind: kind, x: x, y: y - 6, life: 1, r: 2 + Math.random() * 2.5, col: col || '#8b5a2b' };
      if (kind === 'water') { p.x += (Math.random() - 0.5) * 30; p.y -= 40 + Math.random() * 20; p.vx = (Math.random() - 0.5) * 0.4; p.vy = 2.2 + Math.random() * 1.5; }
      else if (kind === 'harvest') { p.vx = Math.cos(a) * sp; p.vy = -2.5 - Math.random() * 3; p.r += 1; }
      else { p.vx = Math.cos(a) * sp; p.vy = -1.2 - Math.random() * 2.4; }
      anim.parts.push(p);
    }
  }

  function fmtDur(ms) {
    var s = Math.max(1, Math.ceil(ms / 1000));
    if (s < 60) return s + ' 秒';
    var m = Math.floor(s / 60);
    return m + ' 分' + (s % 60 ? ' ' + (s % 60) + ' 秒' : '');
  }

  var TOOL_NAME = { select: '查看', till: '开垦', plant: '播种', water: '浇水', harvest: '收获' };
  function tipHtml(c, r) {
    var now = Date.now(), plot = getPlot(c, r), crop = plot && plot.crop ? CROPS[plot.crop] : null;
    var head, body = '', act = '';
    if (!plot || plot.soil !== 1) {
      head = '<b>荒地</b>';
      body = '<p>开垦免费，开垦后才能播种。</p>';
      act = tool === 'till' ? '点击开垦' : '切到「开垦」再点击';
    } else if (!crop) {
      var sd = CROPS[selectedCrop];
      head = '<b>空田</b>';
      body = sd ? '<p>当前种子：<i class="dot" style="background:' + sd.color + '"></i>' + sd.name + ' · ' + sd.seed + ' 早币</p>' : '';
      if (tool === 'plant') act = sd && farm.coins < sd.seed ? ('早币不够（还差 ' + (sd.seed - farm.coins) + '）') : '点击播种';
      else act = '切到「播种」再点击';
    } else {
      var p = plotProgress(plot, now), ready = p >= 1, w = plot.water || 0;
      var total = effectiveGrowMs(crop, w);
      head = '<b><i class="dot" style="background:' + crop.color + '"></i>' + crop.name + '</b><em>' + (ready ? '成熟' : Math.floor(p * 100) + '%') + '</em>';
      body = '<div class="bar"><span style="width:' + Math.round(p * 100) + '%"></span></div>' +
        '<p>' + (ready ? '可收获 · 可卖 ' + crop.sell + ' 早币' : '还需 ' + fmtDur(total * (1 - p))) + '</p>' +
        '<p class="sub">已浇水 ' + w + '/' + crop.waters + (!ready && w < crop.waters ? ' · 再浇一次约快 ' + fmtDur((1 - p) * (total - effectiveGrowMs(crop, w + 1))) : '') + '</p>';
      if (tool === 'water') act = ready ? '已成熟' : (w >= crop.waters ? '浇够了' : '点击浇水');
      else if (tool === 'harvest') act = ready ? '点击收获' : '还没熟透';
      else act = ready ? '切到「收获」再点击' : '切到「浇水」可加速';
    }
    return '<div class="tip-h">' + head + '</div>' + body + (act ? '<div class="tip-a">' + act + '</div>' : '');
  }
  function updateTip() {
    var tip = els.tip;
    if (!tip || !farm || menuCell || hover.c < 0 || !hoverMouse) { if (tip) tip.classList.add('hidden'); return; }
    tip.innerHTML = tipHtml(hover.c, hover.r);
    tip.classList.remove('hidden');
    var m = isoMetrics(), o = cellOrigin(hover.c, hover.r, m);
    var frame = tip.parentElement.getBoundingClientRect(), rect = els.board.getBoundingClientRect();
    var sx = rect.width / VIEW_W, sy = rect.height / VIEW_H;
    var cx = o.x * sx + (rect.left - frame.left), top = (o.y - m.tileH / 2) * sy + (rect.top - frame.top) - 10;
    var w = tip.offsetWidth, h = tip.offsetHeight;
    var y = top - h < 8 ? (o.y + m.tileH / 2) * sy + (rect.top - frame.top) + 10 : top - h;
    var x = Math.min(Math.max(cx - w / 2, 6), frame.width - w - 6);
    tip.style.left = x + 'px';
    tip.style.top = y + 'px';
  }

  var menuCell = null;
  var menuActSig = '';

  function plotMenuEls() {
    return {
      root: document.getElementById('plotMenu'),
      title: document.getElementById('plotMenuTitle'),
      sub: document.getElementById('plotMenuSub'),
      acts: document.getElementById('plotMenuActs'),
      seeds: document.getElementById('plotMenuSeeds')
    };
  }

  function hidePlotMenu() {
    menuCell = null;
    menuActSig = '';
    var m = plotMenuEls();
    if (m.root) m.root.classList.add('hidden');
    if (m.seeds) m.seeds.classList.add('hidden');
  }

  function menuActions(c, r) {
    var plot = getPlot(c, r);
    var now = Date.now();
    if (!plot || plot.soil !== 1) return { title: '草地', sub: '开垦免费，开垦后可播种', acts: [{ id: 'till', name: '开垦' }] };
    if (!plot.crop) return { title: '空田', sub: '点「播种」选一种作物种下', acts: [{ id: 'plant', name: '播种' }, { id: 'clear', name: '铲除' }] };
    var crop = CROPS[plot.crop];
    var p = plotProgress(plot, now);
    var ready = p >= 1;
    var w = plot.water || 0;
    var total = crop ? effectiveGrowMs(crop, w) : 0;
    var acts = [];
    if (ready) {
      acts.push({ id: 'harvest', name: '收获' });
      var reseedId = (CROPS[selectedCrop] && isCropUnlocked(selectedCrop)) ? selectedCrop : 'greens';
      var reseed = CROPS[reseedId];
      acts.push({
        id: 'harvestPlant',
        name: '收并种·' + reseed.name + ' ' + reseed.seed,
        cls: 'reseed',
        disabled: farm.coins < reseed.seed
      });
    } else if (crop && w < crop.waters) acts.push({ id: 'water', name: '浇水' });
    acts.push({ id: 'clear', name: '铲除' });
    var title = (crop ? crop.name : '作物') + (ready ? ' · 可收获' : (' · ' + Math.floor(p * 100) + '%'));
    var sub = '';
    if (crop) {
      sub = ready
        ? ('已成熟 · 收获后可卖 ' + crop.sell + ' 早币')
        : ('已浇水 ' + w + '/' + crop.waters + ' · 还需 ' + fmtDur(total * (1 - p)));
    }
    return { title: title, sub: sub, acts: acts };
  }

  async function confirmClearPlot(c, r) {
    var plot = getPlot(c, r);
    if (!plot || !plot.crop) {
      actOnCell(c, r, 'clear');
      drawScene();
      updateTip();
      return;
    }
    var crop = CROPS[plot.crop];
    var pct = Math.floor(plotProgress(plot, Date.now()) * 100);
    var ok = await showModal({
      kicker: '确认操作',
      title: '铲除' + (crop ? crop.name : '作物') + '？',
      summary: (pct >= 100 ? '这格作物已经成熟了。' : ('当前生长进度 ' + pct + '%。')) + '铲除后作物会直接清掉，种子费用不退回。',
      okText: '确认铲除',
      cancel: true
    });
    if (!ok) return;
    actOnCell(c, r, 'clear');
    drawScene();
    updateTip();
  }

  function placePlotMenu() {
    if (!menuCell) return;
    var ui = plotMenuEls();
    if (!ui.root) return;
    var m = isoMetrics();
    var o = cellOrigin(menuCell.c, menuCell.r, m);
    var frame = ui.root.parentElement.getBoundingClientRect();
    var rect = els.board.getBoundingClientRect();
    var sx = rect.width / VIEW_W;
    var sy = rect.height / VIEW_H;
    ui.root.classList.remove('hidden');
    var w = ui.root.offsetWidth;
    var h = ui.root.offsetHeight;
    var cx = o.x * sx + (rect.left - frame.left);
    var top = (o.y - m.tileH / 2) * sy + (rect.top - frame.top) - 8;
    var y = top - h < 8 ? (o.y + m.tileH / 2) * sy + (rect.top - frame.top) + 10 : top - h;
    var x = Math.min(Math.max(cx - w / 2, 6), frame.width - w - 6);
    ui.root.style.left = x + 'px';
    ui.root.style.top = clamp(y, 6, Math.max(6, frame.height - h - 6)) + 'px';
  }

  function fillSeedRow() {
    var ui = plotMenuEls();
    ui.seeds.innerHTML = '';
    ui.seeds.classList.remove('hidden');
    CROP_IDS.forEach(function (id) {
      if (!isCropUnlocked(id)) return;
      var c = CROPS[id];
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = selectedCrop === id ? 'on' : '';
      btn.textContent = c.name + ' ' + c.seed;
      btn.disabled = farm.coins < c.seed;
      btn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        selectedCrop = id;
        renderCrops();
        persistLocal().catch(function () {});
        var cell = menuCell;
        hidePlotMenu();
        if (cell) actOnCell(cell.c, cell.r, 'plant');
        drawScene();
        updateTip();
      });
      ui.seeds.appendChild(btn);
    });
    placePlotMenu();
  }

  function renderPlotMenuActs(info, ui) {
    menuActSig = info.acts.map(function (a) { return a.id + ':' + (a.disabled ? '0' : '1') + ':' + a.name; }).join('|');
    ui.acts.innerHTML = '';
    info.acts.forEach(function (act) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = act.name;
      if (act.id === 'clear') btn.className = 'dangerish';
      else if (act.cls) btn.className = act.cls;
      if (act.disabled) btn.disabled = true;
      btn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        if (act.id === 'plant') {
          fillSeedRow();
          return;
        }
        var cell = menuCell;
        if (!cell) return;
        if (act.id === 'clear') {
          hidePlotMenu();
          confirmClearPlot(cell.c, cell.r);
          return;
        }
        if (act.id === 'harvestPlant') {
          hidePlotMenu();
          if (actOnCell(cell.c, cell.r, 'harvest')) {
            if (!isCropUnlocked(selectedCrop)) selectedCrop = 'greens';
            actOnCell(cell.c, cell.r, 'plant');
          }
          drawScene();
          updateTip();
          return;
        }
        if (act.id === 'water') {
          actOnCell(cell.c, cell.r, 'water');
          drawScene();
          updateTip();
          var updated = getPlot(cell.c, cell.r);
          var cropAfter = updated && updated.crop ? CROPS[updated.crop] : null;
          if (updated && cropAfter && !isReady(updated, Date.now()) && (updated.water || 0) < cropAfter.waters) {
            openPlotMenu(cell.c, cell.r);
          } else {
            hidePlotMenu();
            if (updated && cropAfter && !isReady(updated, Date.now())) showToast('已浇满水，等待成熟');
          }
          return;
        }
        hidePlotMenu();
        actOnCell(cell.c, cell.r, act.id);
        drawScene();
        updateTip();
      });
      ui.acts.appendChild(btn);
    });
  }

  function refreshOpenPlotMenu() {
    if (!menuCell || !farm) return;
    var ui = plotMenuEls();
    if (!ui.root || ui.root.classList.contains('hidden')) return;
    var info = menuActions(menuCell.c, menuCell.r);
    ui.title.textContent = info.title;
    if (ui.sub) {
      ui.sub.textContent = info.sub || '';
      ui.sub.classList.toggle('hidden', !info.sub);
    }
    var sig = info.acts.map(function (a) { return a.id + ':' + (a.disabled ? '0' : '1') + ':' + a.name; }).join('|');
    if (sig !== menuActSig) {
      renderPlotMenuActs(info, ui);
      placePlotMenu();
    }
  }

  function openPlotMenu(c, r) {
    menuCell = { c: c, r: r };
    var info = menuActions(c, r);
    var ui = plotMenuEls();
    ui.title.textContent = info.title;
    if (ui.sub) {
      ui.sub.textContent = info.sub || '';
      ui.sub.classList.toggle('hidden', !info.sub);
    }
    ui.seeds.classList.add('hidden');
    ui.seeds.innerHTML = '';
    renderPlotMenuActs(info, ui);
    ui.root.classList.remove('hidden');
    placePlotMenu();
    if (els.tip) els.tip.classList.add('hidden');
  }

  function warnAction(msg, withBadSfx, opts) {
    if (opts && opts.silentWarn) return;
    if (msg) showToast(msg);
    if (withBadSfx) sfxBad();
    if (opts && opts.onWarn) opts.onWarn();
  }

  function actOnCell(c, r, action, opts) {
    var now = Date.now();
    var plot = getPlot(c, r);
    var m = isoMetrics();
    var o = cellOrigin(c, r, m);
    var use = action || tool;

    if (use === 'select') {
      if (!plot || plot.soil !== 1) { showToast('草地 · 换「开垦」'); return false; }
      if (!plot.crop) { showToast('空田 · 可以播种'); return false; }
      var crop = CROPS[plot.crop];
      var pct = Math.round(plotProgress(plot, now) * 100);
      showToast(crop.name + ' · ' + (pct >= 100 ? '成熟可收' : ('生长 ' + pct + '%')));
      return false;
    }

    if (use === 'clear') {
      if (plot && plot.crop) {
        var gone = CROPS[plot.crop];
        setPlot(c, r, { soil: 1, crop: null, t0: 0, water: 0 });
        sfxBad();
        burst('dirt', o.x, o.y, '#8d6a45');
        floatText('铲除', 'bad', o.x, o.y);
        showToast('铲掉了' + (gone ? gone.name : '作物'));
      } else if (plot && plot.soil === 1) {
        setPlot(c, r, null);
        sfxClick();
        floatText('铲回草地', 'bad', o.x, o.y);
        showToast('这格铲回草地了');
      } else {
        warnAction('这里没什么可铲的', false, opts);
        return false;
      }
      anim.pulse = 1;
      markDirty();
      ensureMinimumFunds(true);
      return true;
    }

    if (use === 'till') {
      if (plot && plot.soil === 1) { warnAction('已经是田了', false, opts); return false; }
      setPlot(c, r, { soil: 1, crop: null, t0: 0, water: 0 });
      anim.pulse = 1;
      anim.ripples.push({ x: o.x, y: o.y, s: m.tileW, life: 1 });
      sfxOk();
      burst('dirt', o.x, o.y, '#7a4a22');
      floatText('开垦', 'good', o.x, o.y);
      markDirty();
      checkMilestones(false);
      return true;
    }

    if (use === 'plant') {
      if (!plot || plot.soil !== 1) { warnAction('先开垦再播种', true, opts); return false; }
      if (plot.crop) { warnAction('这格已有作物', true, opts); return false; }
      var seed = CROPS[selectedCrop];
      if (!seed) return false;
      if (!isCropUnlocked(seed.id)) { warnAction(seed.name + ' 还没解锁', true, opts); return false; }
      if (farm.coins < seed.seed) {
        if (!ensureMinimumFunds(true)) warnAction('早币不够', true, opts);
        return false;
      }
      farm.coins -= seed.seed;
      var boost = plantSeed(c, r, seed, now);
      anim.pulse = 1;
      anim.ripples.push({ x: o.x, y: o.y, s: m.tileW, life: 1 });
      sfxOk();
      burst('seed', o.x, o.y, '#9be07a');
      floatText(boost || ('-' + seed.seed), boost ? 'good' : 'cash', o.x, o.y);
      if (!(opts && opts.fromDrag)) showToast('种下' + seed.name);
      markDirty();
      return true;
    }

    if (use === 'water') {
      if (!plot || !plot.crop) { warnAction('没有在长的作物', false, opts); return false; }
      if (isReady(plot, now)) { warnAction('已经成熟', false, opts); return false; }
      var cropW = CROPS[plot.crop];
      if ((plot.water || 0) >= cropW.waters) { warnAction('浇够了', false, opts); return false; }
      plot.water = (plot.water || 0) + 1;
      var before = effectiveGrowMs(cropW, plot.water - 1);
      var after = effectiveGrowMs(cropW, plot.water);
      var elapsed = now - plot.t0;
      var ratio = clamp(elapsed / before, 0, 1);
      plot.t0 = now - Math.round(after * ratio);
      setPlot(c, r, plot);
      sfxClick();
      burst('water', o.x, o.y, '#6bb8ee');
      floatText('浇水', 'good', o.x, o.y);
      anim.ripples.push({ x: o.x, y: o.y, s: m.tileW * 0.8, life: 1 });
      markDirty();
      return true;
    }

    if (use === 'harvest') {
      if (!plot || !plot.crop) { warnAction('没有可收的', false, opts); return false; }
      if (!isReady(plot, now)) { warnAction('还没熟透', true, opts); return false; }
      var cropH = CROPS[plot.crop];
      farm.bag[cropH.id] = (farm.bag[cropH.id] | 0) + 1;
      var unlockedOne = noteHarvest(cropH.id);
      if (unlockedOne.length) {
        renderCrops();
        showToast('解锁了 ' + unlockedOne.join('、'));
      } else if (farm.totalHarvest <= 3 && !(opts && opts.fromDrag)) {
        showToast('收进背包，可交订单或卖出');
      }
      setPlot(c, r, { soil: 1, crop: null, t0: 0, water: 0 });
      sfxHarvest();
      burst('harvest', o.x, o.y, '#ffd24a');
      floatText('+' + cropH.name + ' ×1', 'good', o.x, o.y);
      markDirty();
      checkMilestones(false);
      return true;
    }
    return false;
  }

  function harvestAll() {
    if (!farm) return;
    var now = Date.now();
    var n = 0;
    var unlocked = [];
    var m = isoMetrics();
    var fxCount = 0;
    Object.keys(farm.plots).forEach(function (k) {
      var plot = farm.plots[k];
      if (!isReady(plot, now) || !CROPS[plot.crop]) return;
      var crop = CROPS[plot.crop];
      var parts = k.split(',');
      var c = Number(parts[0]), r = Number(parts[1]);
      farm.bag[crop.id] = (farm.bag[crop.id] | 0) + 1;
      noteHarvest(crop.id).forEach(function (name) {
        if (unlocked.indexOf(name) < 0) unlocked.push(name);
      });
      setPlot(c, r, { soil: 1, crop: null, t0: 0, water: 0 });
      if (fxCount < 16) {
        var o = cellOrigin(c, r, m);
        burst('harvest', o.x, o.y, '#ffd24a');
        if (fxCount < 6) floatText('+' + crop.name, 'good', o.x, o.y);
      }
      fxCount += 1;
      n += 1;
    });
    if (!n) {
      showToast('还没有成熟的作物');
      sfxBad();
      return;
    }
    hidePlotMenu();
    sfxHarvest();
    renderCrops();
    if (unlocked.length) showToast('全部收获 ' + n + ' 块，解锁 ' + unlocked.join('、'));
    else if (farm.totalHarvest <= n + 2) showToast('收获 ' + n + ' 块 · 可交订单或卖出');
    else showToast('全部收获 ' + n + ' 块');
    lastReady = 0;
    if (els.ripeBanner) els.ripeBanner.classList.add('hidden');
    if (els.hint) els.hint.classList.remove('hidden');
    markDirty();
    checkMilestones(false);
    drawScene();
  }

  function sellBag() {
    var gain = 0;
    Object.keys(farm.bag).forEach(function (id) {
      var n = farm.bag[id] | 0;
      if (n <= 0 || !CROPS[id]) return;
      gain += CROPS[id].sell * n;
      farm.bag[id] = 0;
    });
    if (!gain) { showToast('背包里没有可卖的'); return; }
    rollWeek();
    farm.coins += gain;
    farm.weekSold += gain;
    sfxOk();
    bumpCoinMeter();
    showToast('卖出 +' + gain + ' 早币');
    markDirty();
    if (autoSubmit) submitWeek({ auto: true });
  }

  function expandFarm() {
    if (farm.cols >= MAX_COLS && farm.rows >= MAX_ROWS) { showToast('已经扩到最大'); return; }
    if (farm.coins < EXPAND_COST) { showToast('早币不足'); sfxBad(); return; }
    farm.coins -= EXPAND_COST;
    var prevCols = farm.cols, prevRows = farm.rows;
    if (farm.cols < MAX_COLS) farm.cols += 1;
    else if (farm.rows < MAX_ROWS) farm.rows += 1;
    var m = isoMetrics();
    if (farm.cols > prevCols) {
      for (var r = 0; r < farm.rows; r++) {
        var oc = cellOrigin(prevCols, r, m);
        anim.ripples.push({ x: oc.x, y: oc.y, s: m.tileW, life: 1 });
      }
    } else if (farm.rows > prevRows) {
      for (var c = 0; c < farm.cols; c++) {
        var or = cellOrigin(c, prevRows, m);
        anim.ripples.push({ x: or.x, y: or.y, s: m.tileW, life: 1 });
      }
    }
    sfxOk();
    showToast('地变大了 · ' + farm.cols + '×' + farm.rows);
    markDirty();
    drawScene();
  }

  async function submitWeek(options) {
    options = options || {};
    rollWeek();
    if (farm.weekSold <= 0) {
      if (!options.auto) showToast('本周还没有售出记录');
      return;
    }
    try {
      var me = await sdk.scores.me();
      if (!me.loggedIn) {
        showToast(options.auto ? '自动提交跳过：未登录' : '请先登录再提交周榜');
        return;
      }
      await sdk.scores.submit({ boardId: currentBoardId(), score: farm.weekSold | 0 });
      showToast(options.auto ? '本周成绩已自动提交' : '本周售出已提交');
      refreshBoard();
    } catch (_) {
      showToast('提交暂不可用，本机周进度仍在');
    }
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (ch) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
    });
  }

  async function refreshBoard() {
    els.boardMeta.textContent = '周榜 · ' + weekKey() + ' · 售出市值';
    try {
      var list = await sdk.scores.list({ boardId: currentBoardId(), verified: false, limit: 10 });
      var items = (list && list.items) || list || [];
      els.boardList.innerHTML = '';
      if (!items.length) {
        var li = document.createElement('li');
        li.className = 'empty'; li.textContent = '本周还没有成绩，卖出作物后点「提交本周」上榜';
        els.boardList.appendChild(li);
      } else {
        items.forEach(function (it, i) {
          var rk = Number(it.rank || (i + 1));
          var row = document.createElement('li');
          row.innerHTML = '<b class="rk r' + (rk <= 3 ? rk : 0) + '">' + rk + '</b>' +
            '<span class="nm">' + escapeHtml(it.displayName || it.name || '社友') + '</span>' +
            '<em class="sc">' + escapeHtml(String(it.score)) + '</em>';
          els.boardList.appendChild(row);
        });
      }
      els.boardMine.textContent = '我本周售出 ' + (farm ? farm.weekSold : 0);
    } catch (_) {
      els.boardList.innerHTML = '';
      var local = document.createElement('li');
      local.innerHTML = '<b class="rk r0">我</b><span class="nm">本地预览</span><em class="sc">' + (farm ? farm.weekSold : 0) + '</em>';
      els.boardList.appendChild(local);
      els.boardMeta.textContent = '本地预览榜';
      els.boardMine.textContent = '';
    }
  }

  function pointerToLogic(e) {
    var rect = els.board.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (VIEW_W / rect.width),
      y: (e.clientY - rect.top) * (VIEW_H / rect.height)
    };
  }

  function layoutCanvas() {
    var wrap = els.board.parentElement;
    var fw = Math.max(160, wrap.clientWidth), fh = Math.max(160, wrap.clientHeight);
    var a = fw / fh;
    VIEW_W = Math.round(640 * a); VIEW_H = 640;
    if (VIEW_W < 560) { VIEW_W = 560; VIEW_H = Math.round(560 / a); }
    if (VIEW_W > 1100) { VIEW_W = 1100; VIEW_H = Math.round(1100 / a); }
    var scale = fw / VIEW_W;
    var dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    var cssW = fw;
    var cssH = fh;
    els.board.style.width = cssW + 'px';
    els.board.style.height = cssH + 'px';
    els.board.width = Math.round(cssW * dpr);
    els.board.height = Math.round(cssH * dpr);
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
    drawScene();
    if (menuCell) placePlotMenu();
  }

  function startLoop() {
    if (rafId || paused || document.visibilityState === 'hidden') return;
    rafId = requestAnimationFrame(loop);
  }

  function stopLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function loop(ts) {
    rafId = 0;
    if (paused || document.visibilityState === 'hidden') return;
    anim.t = ts * 0.001;
    var activeFx = anim.pulse > 0 || anim.ripples.length > 0 || anim.parts.length > 0 || (weather.kind === 'rain' && !reduceMotion);
    if (anim.pulse > 0) anim.pulse = Math.max(0, anim.pulse - 0.05);
    if (activeFx || !loop._lastDraw || ts - loop._lastDraw >= (reduceMotion ? 250 : 40)) {
      loop._lastDraw = ts;
      drawScene();
    }
    if (((ts / 500) | 0) !== loop._tick) {
      loop._tick = (ts / 500) | 0;
      var now = Date.now();
      tickWeather(now);
      if (farm) {
        var readyNow = countReady(now);
        updateReadyMeters(readyNow);
        noteRipe(readyNow);
      }
      refreshOpenPlotMenu();
      updateTip();
    }
    rafId = requestAnimationFrame(loop);
  }

  var btnHarvestAll = document.getElementById('btnHarvestAll');
  if (btnHarvestAll) btnHarvestAll.addEventListener('click', harvestAll);
  if (els.btnBagSell) {
    els.btnBagSell.addEventListener('click', function () {
      if (hasAnyBagItem()) sellBag();
      else showToast('背包空空，收获后可在这里一键卖出');
    });
  }
  var btnDex = document.getElementById('btnDex');
  var dexOverlay = document.getElementById('dexOverlay');
  if (btnDex && dexOverlay) {
    btnDex.addEventListener('click', function () {
      renderDex();
      dexOverlay.classList.remove('hidden');
    });
  }
  var btnDexClose = document.getElementById('btnDexClose');
  if (btnDexClose && dexOverlay) {
    btnDexClose.addEventListener('click', function () { dexOverlay.classList.add('hidden'); });
    dexOverlay.addEventListener('click', function (e) {
      if (e.target === dexOverlay) dexOverlay.classList.add('hidden');
    });
  }
  if (els.cropRow) {
    els.cropRow.addEventListener('wheel', function (e) {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && els.cropRow.scrollWidth > els.cropRow.clientWidth) {
        els.cropRow.scrollLeft += e.deltaY;
        e.preventDefault();
      }
    }, { passive: false });
  }
  document.querySelectorAll('.dock-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (!btn.dataset.tool) return;
      var next = btn.dataset.tool;
      if (next !== 'select' && next === tool) next = 'select';
      setTool(next);
      sfxClick();
    });
  });

  function applyDragCell(cell) {
    if (!cell || tool === 'select') return;
    var key = plotKey(cell.c, cell.r);
    if (drag.visited && drag.visited[key]) return;
    if (drag.visited) drag.visited[key] = true;
    actOnCell(cell.c, cell.r, tool, {
      fromDrag: true,
      silentWarn: drag.warned,
      onWarn: function () { drag.warned = true; }
    });
    drawScene();
    updateTip();
  }

  function endDrag() {
    drag.active = false;
    drag.pointerId = null;
    drag.visited = null;
    drag.warned = false;
  }

  els.board.addEventListener('pointerdown', function (e) {
    e.stopPropagation();
    var pt = pointerToLogic(e);
    var cell = cellAt(pt.x, pt.y);
    if (!cell) { hidePlotMenu(); return; }
    if (tool !== 'select') {
      hidePlotMenu();
      drag.active = true;
      drag.pointerId = e.pointerId;
      drag.visited = {};
      drag.warned = false;
      if (els.board.setPointerCapture) {
        try { els.board.setPointerCapture(e.pointerId); } catch (_) {}
      }
      applyDragCell(cell);
      return;
    }
    if (menuCell && menuCell.c === cell.c && menuCell.r === cell.r) { hidePlotMenu(); return; }
    openPlotMenu(cell.c, cell.r);
    sfxClick();
  });
  document.addEventListener('pointerdown', function (e) {
    var root = document.getElementById('plotMenu');
    if (!menuCell || (root && root.contains(e.target))) return;
    hidePlotMenu();
  });
  els.board.addEventListener('pointermove', function (e) {
    var pt = pointerToLogic(e);
    var cell = cellAt(pt.x, pt.y);
    var nc = cell ? cell.c : -1;
    var nr = cell ? cell.r : -1;
    hoverMouse = e.pointerType === 'mouse';
    if (nc !== hover.c || nr !== hover.r) {
      hover.c = nc; hover.r = nr;
      drawScene();
      updateTip();
    }
    if (drag.active && e.pointerId === drag.pointerId && cell) {
      applyDragCell(cell);
    }
  });
  els.board.addEventListener('pointerup', function (e) {
    if (drag.active && e.pointerId === drag.pointerId) endDrag();
  });
  els.board.addEventListener('pointercancel', function (e) {
    if (drag.active && e.pointerId === drag.pointerId) endDrag();
  });
  els.board.addEventListener('pointerleave', function () {
    hover.c = -1; hover.r = -1; drawScene(); updateTip();
  });

  document.getElementById('btnDeliver').addEventListener('click', deliverOrder);
  document.getElementById('btnCoach').addEventListener('click', function () {
    setSideOpen(false);
    guideSeen = false;
    openCoach();
  });
  els.btnExpand.addEventListener('click', expandFarm);
  els.btnSellAll.addEventListener('click', sellBag);
  els.btnSyncCloud.addEventListener('click', async function () {
    if (!loggedIn) {
      setSync('guest', '还不能同步云端', '当前是游客。先登录，再点「同步云端」把田面写到账号。');
      showToast('请先登录，再同步云端');
      return;
    }
    setSync('pending', '正在写入云端…', '「同步云端」进行中，请稍等。');
    var ok = await persistCloud(true);
    showToast(ok ? '云端已写入' : '云同步失败，本机田还在');
    updateUi(); drawScene();
  });
  els.btnMergeGuest.addEventListener('click', async function () {
    if (!loggedIn) {
      setSync('guest', '还不能合并游客', '先登录。平台会再确认一次，云端已有的田优先，不会整盘覆盖。');
      showToast('请先登录，再合并游客档');
      return;
    }
    if (!sdk.preferences || !sdk.preferences.mergeGuest) {
      setSync('fail', '这里不能合并游客', '当前环境没有合并接口。本机田面不受影响。');
      showToast('当前环境不支持合并');
      return;
    }
    try {
      var result = await sdk.preferences.mergeGuest();
      await loadFarm();
      if (result && result.merged) {
        setSync('merged', '游客档已合并', '「合并游客」完成。云端原来有的田优先，缺的才从这台设备补上。');
        showToast('游客档已合并进账号');
      } else {
        setSync('mergeSkip', '没有合并游客档', '你取消了确认，或云端已经有田。这台设备上的游客田还在。');
        showToast('未合并：已取消，或云端已有田面');
      }
      syncAfterFarmSwap();
    } catch (_) {
      setSync('fail', '合并游客没完成', '确认框关闭或请求失败。本机田面还在，可以再试一次。');
      showToast('合并取消或失败');
    }
  });
  function buildLocalSnapshot() {
    return {
      format: 1,
      app: 'gzk-farm',
      exportedAt: Date.now(),
      entries: [[SAVE_KEY, {
        farm: serializeFarm(),
        settings: {
          soundOn: soundOn,
          autoSubmit: autoSubmit,
          guideSeen: guideSeen,
          selectedCrop: selectedCrop,
          lastWeatherAt: lastWeatherAt
        }
      }]]
    };
  }

  function parseImportPayload(raw) {
    var parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    if (Array.isArray(parsed.entries)) {
      var found = null;
      for (var i = 0; i < parsed.entries.length; i++) {
        var pair = parsed.entries[i];
        if (!Array.isArray(pair) || pair.length < 2) continue;
        if (pair[0] === SAVE_KEY || (pair[1] && typeof pair[1] === 'object' && pair[1].farm)) {
          found = pair[1];
          break;
        }
      }
      if (!found || typeof found !== 'object' || !found.farm) return null;
      return { snap: parsed, data: found };
    }
    if (parsed.farm && typeof parsed.farm === 'object') {
      return {
        snap: { format: 1, entries: [[SAVE_KEY, parsed]] },
        data: parsed
      };
    }
    if (typeof parsed.coins !== 'undefined' && parsed.plots && typeof parsed.plots === 'object') {
      var wrapped = {
        farm: parsed,
        settings: { soundOn: soundOn, autoSubmit: autoSubmit, guideSeen: true, selectedCrop: selectedCrop }
      };
      return {
        snap: { format: 1, entries: [[SAVE_KEY, wrapped]] },
        data: wrapped
      };
    }
    return null;
  }

  async function copyTextSafe(text, textareaEl) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (_) {}
    if (textareaEl) {
      try {
        textareaEl.focus();
        if (textareaEl.select) textareaEl.select();
        if (textareaEl.setSelectionRange) textareaEl.setSelectionRange(0, text.length);
        if (document.execCommand && document.execCommand('copy')) return true;
      } catch (_) {}
    }
    return false;
  }

  if (els.btnModalCopy) {
    els.btnModalCopy.addEventListener('click', async function () {
      var txt = els.modalText ? els.modalText.value : '';
      var ok = await copyTextSafe(txt, els.modalText);
      showToast(ok ? '已复制到剪贴板' : '剪贴板受限，请全选复制或点下载文件');
    });
  }
  if (els.btnModalDownload) {
    els.btnModalDownload.addEventListener('click', function () {
      var txt = els.modalText ? els.modalText.value : '';
      if (!txt) return;
      try {
        var blob = new Blob([txt], { type: 'application/json;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'gzk-farm-save-' + weekKey() + '.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        showToast('已下载存档文件');
      } catch (_) {
        showToast('当前环境不支持下载，请复制文本框内容');
      }
    });
  }
  if (els.btnModalFile && els.modalFileInput) {
    els.btnModalFile.addEventListener('click', function () {
      els.modalFileInput.value = '';
      els.modalFileInput.click();
    });
    els.modalFileInput.addEventListener('change', async function () {
      var file = els.modalFileInput.files && els.modalFileInput.files[0];
      if (!file) return;
      try {
        var txt = file.text ? await file.text() : await new Promise(function (res, rej) {
          var fr = new FileReader();
          fr.onload = function () { res(String(fr.result || '')); };
          fr.onerror = rej;
          fr.readAsText(file);
        });
        if (els.modalText) els.modalText.value = txt;
        showToast('已读取文件，点「确认导入」生效');
      } catch (_) {
        showToast('文件读取失败');
        sfxBad();
      }
    });
  }

  els.btnExport.addEventListener('click', async function () {
    try {
      await persistLocal().catch(function () {});
      var snap = null;
      if (sdk.storage && typeof sdk.storage.exportData === 'function') {
        try {
          var sdkSnap = await sdk.storage.exportData();
          if (sdkSnap && Array.isArray(sdkSnap.entries) && sdkSnap.entries.length) snap = sdkSnap;
        } catch (_) {}
      }
      if (!snap) snap = buildLocalSnapshot();
      var text = JSON.stringify(snap);
      var copied = await copyTextSafe(text, null);
      if (copied) showToast('存档已复制到剪贴板');
      await showModal({
        kicker: '导出存档',
        title: copied ? '已复制到剪贴板' : '复制或下载存档',
        summary: copied
          ? '已自动写入剪贴板，也可从下方手动复制或下载 JSON 文件备份。'
          : '当前浏览器环境限制自动写入剪贴板，请点「复制内容」、长按全选或「下载文件」保存。',
        textarea: true,
        textValue: text,
        readOnly: true,
        copyBtn: true,
        downloadBtn: true,
        okText: '关闭'
      });
    } catch (_) {
      showToast('导出失败');
      sfxBad();
    }
  });
  els.btnImport.addEventListener('click', async function () {
    var modalP = showModal({
      kicker: '导入存档',
      title: '粘贴或选择存档文件',
      summary: '将之前导出的 JSON 存档粘贴到下方，或点「从文件读取」选择备份文件。',
      textarea: true,
      textValue: '',
      readOnly: false,
      placeholder: '在此粘贴存档 JSON…',
      fileBtn: true,
      okText: '确认导入',
      cancel: true
    });
    var ok = await modalP;
    if (!ok) return;
    var raw = (els.modalText ? els.modalText.value : '').trim();
    if (!raw) {
      showToast('请先粘贴存档 JSON 或选择文件');
      sfxBad();
      return;
    }
    try {
      var parsed = parseImportPayload(raw);
      if (!parsed) throw new Error('invalid_save');
      if (sdk.storage && typeof sdk.storage.importData === 'function') {
        try { await sdk.storage.importData(parsed.snap, { replace: true }); } catch (_) {}
      }
      var d = parsed.data;
      farm = applyFarm(d.farm);
      if (d.settings && typeof d.settings === 'object') {
        if (typeof d.settings.soundOn === 'boolean' && !platformMuted) soundOn = d.settings.soundOn;
        autoSubmit = !!d.settings.autoSubmit;
        guideSeen = !!d.settings.guideSeen;
        if (d.settings.selectedCrop && CROPS[d.settings.selectedCrop]) selectedCrop = d.settings.selectedCrop;
        lastWeatherAt = Math.max(0, Number(d.settings.lastWeatherAt) || 0);
      }
      rollWeek();
      await persistLocal();
      if (loggedIn) await persistCloud(true);
      syncAfterFarmSwap();
      showToast('导入完成');
      sfxOk();
    } catch (_) {
      showToast('存档格式无效，导入失败');
      sfxBad();
    }
  });
  els.btnReset.addEventListener('click', async function () {
    var ok = await showModal({
      kicker: '危险操作', title: '重置农场？',
      summary: '田块布局、作物与背包都会清空。周榜记录不撤销。',
      okText: '确认重置', cancel: true
    });
    if (!ok) return;
    clearTimeout(saveTimer);
    farm = emptyFarm();
    selectedCrop = 'greens';
    weather.kind = null;
    weather.until = 0;
    updateWeatherPill(Date.now());
    dirty = true;
    await persistLocal();
    if (loggedIn) await persistCloud(true);
    syncAfterFarmSwap();
    showToast('农场已重置');
  });
  els.btnTutorial.addEventListener('click', function () {
    sdk.ui.showTutorial().catch(function () {
      showModal({
        kicker: '玩法说明',
        title: '一亩三分地怎么玩',
        summary: '1. 点草地开垦成空田，或选底部工具按住滑过批量操作。\n2. 当季播种和异种邻作各推进生长 20%，浇水可缩短等待。\n3. 成熟后点「全收」，可按订单加价 35% 交货，每交两单换季。点顶部背包可直接卖空。\n4. 攒早币可扩建田地，累计收获还能解锁全部 13 种作物并冲刺周榜。',
        okText: '知道了'
      });
    });
  });
  els.btnSubmitWeek.addEventListener('click', function () { submitWeek(); });
  els.btnAutoSubmit.addEventListener('click', function () { autoSubmit = !autoSubmit; markDirty(); });
  els.btnHome.addEventListener('click', async function () {
    if (dirty) {
      clearTimeout(saveTimer);
      try { await persistLocal(); } catch (_) {}
    }
    if (sdk.ui && sdk.ui.goHome) sdk.ui.goHome();
  });
  els.btnRefreshBoard.addEventListener('click', refreshBoard);
  els.btnSound.addEventListener('click', function () {
    if (platformMuted) { showToast('平台静音进入，请重新打开并开启声音'); return; }
    soundOn = !soundOn; markDirty();
  });
  els.btnMenu.addEventListener('click', function () {
    setSideOpen(!els.app.classList.contains('side-open'));
  });
  if (els.btnCloseCab) els.btnCloseCab.addEventListener('click', function () { setSideOpen(false); });
  if (els.sideBackdrop) els.sideBackdrop.addEventListener('click', function () { setSideOpen(false); });
  els.btnModalOk.addEventListener('click', function () { closeModal(true); });
  els.btnModalCancel.addEventListener('click', function () { closeModal(false); });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (els.modalOverlay && !els.modalOverlay.classList.contains('hidden')) {
        closeModal(els.btnModalCancel && !els.btnModalCancel.classList.contains('hidden') ? false : true);
      } else if (dexOverlay && !dexOverlay.classList.contains('hidden')) {
        dexOverlay.classList.add('hidden');
      } else if (menuCell) {
        hidePlotMenu();
      } else if (els.app.classList.contains('side-open')) {
        setSideOpen(false);
      }
      return;
    }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (els.modalOverlay && !els.modalOverlay.classList.contains('hidden')) return;
    if (dexOverlay && !dexOverlay.classList.contains('hidden')) return;
    if (els.coach && !els.coach.classList.contains('hidden')) return;
    var tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    var toolKeys = { '1': 'select', '2': 'till', '3': 'plant', '4': 'water', '5': 'harvest' };
    if (toolKeys[e.key]) {
      setTool(toolKeys[e.key]);
      sfxClick();
    } else if (e.key === 'h' || e.key === 'H' || (e.key === ' ' && (e.target === document.body || e.target === els.board))) {
      if (e.key === ' ' && e.preventDefault) e.preventDefault();
      harvestAll();
    } else if (e.key === 's' || e.key === 'S') {
      if (hasAnyBagItem()) sellBag();
      else showToast('背包空空，收获后可卖出');
    }
  });

  if (sdk.on) {
    sdk.on('auth.change', async function () {
      try {
        var auth = await sdk.auth.getState();
        loggedIn = !!(auth && auth.loggedIn);
      } catch (_) { loggedIn = false; }
      await loadFarm();
      syncAfterFarmSwap();
      showToast(loggedIn ? '已登录，正在对齐云端田面' : '已退出，使用本机存档');
    });
  }

  function flushLocalOnHide() {
    if (dirty) {
      clearTimeout(saveTimer);
      persistLocal().catch(function () {});
    }
  }
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') {
      flushLocalOnHide();
      stopLoop();
    } else {
      startLoop();
      if (farm) updateUi();
    }
  });
  window.addEventListener('pagehide', flushLocalOnHide);

  try {
    var context = await sdk.ready();
    document.documentElement.dataset.theme = (context && context.theme) || 'light';
    sdk.on('themechange', function (theme) {
      document.documentElement.dataset.theme = theme;
      drawScene();
    });
    sdk.on('pause', function () { paused = true; stopLoop(); flushLocalOnHide(); });
    sdk.on('resume', function () {
      paused = false;
      if (dirty) persistAll();
      updateUi();
      startLoop();
    });
    if (sdk.ui && sdk.ui.onViewportChange) sdk.ui.onViewportChange(layoutCanvas);
    else window.addEventListener('resize', layoutCanvas);

    try {
      if (sdk.audio && sdk.audio.getPreference) {
        var pref = await sdk.audio.getPreference();
        platformMuted = pref === 'muted';
        if (platformMuted) soundOn = false;
      }
    } catch (_) {}

    await loadFarm();
    setSideOpen(false);
    setTool('select');
    syncAfterFarmSwap();
    layoutCanvas();
    refreshBoard();
    clearInterval(pollTimer);
    pollTimer = setInterval(function () {
      if (!paused && document.visibilityState !== 'hidden') refreshBoard();
    }, POLL_MS);
    startLoop();
    setTimeout(layoutCanvas, 50);
    if (guideSeen || farm.totalHarvest > 0) {
      if (countTilled() === 0) showToast('先开垦几格田吧');
      var openNow = Date.now();
      weather.nextCheck = openNow + 90000;
      if (hasAnyPlantedCrop() && (openNow - lastWeatherAt >= 4 * 60 * 1000) && Math.random() < 0.3) {
        triggerWeather(Math.random() < 0.55 ? 'rain' : 'sun', openNow);
      }
    }
    if (!weather.nextCheck) weather.nextCheck = Date.now() + 90000;
    if (els.btnCoachNext) {
      els.btnCoachNext.addEventListener('click', function () {
        if (coachStep >= COACH.length - 1) finishCoach();
        else { coachStep += 1; placeCoach(); }
      });
    }
    if (els.btnCoachSkip) els.btnCoachSkip.addEventListener('click', finishCoach);
    if (els.btnRipeAll) {
      els.btnRipeAll.addEventListener('click', harvestAll);
    }
    if (els.btnRipeGo) {
      els.btnRipeGo.addEventListener('click', function () {
        setTool('harvest');
        if (els.ripeBanner) els.ripeBanner.classList.add('hidden');
        if (els.hint) els.hint.classList.remove('hidden');
        sfxClick();
      });
    }
    window.addEventListener('resize', function () {
      if (els.coach && !els.coach.classList.contains('hidden')) placeCoach();
    });
  } catch (err) {
    console.error(err);
    if (els.hint) els.hint.textContent = '初始化异常，请刷新重试。';
  }
})();
