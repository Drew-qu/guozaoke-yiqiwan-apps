(async function () {
  'use strict';

  var SAVE_KEY = 'gzk.setcards.v1';
  var LOCAL_BAK_KEY = 'gzk.setcards.v1.bak';
  var BOARD_FREE = 'set-cards-free';
  var BOARD_DAILY_PREFIX = 'set-cards-daily-';
  var DAILY_MAX_RUNS = 3;
  var COMBO_WINDOW_SEC = 12;

  var MODES = {
    easy: {
      id: 'easy',
      name: '入门(27张)',
      desc: '仅 3 个属性（全部实心，共 27 张牌）。通关 1 局即可解锁「标准 81 张」与「每日同种」！',
      unlockText: '',
      basePts: 60
    },
    medium: {
      id: 'medium',
      name: '标准(81张)',
      desc: '完整 4 维 81 张牌堆，清空全牌堆即可结算高分。通关 1 局解锁「极速 60 秒」与「过早烟火」皮肤！',
      unlockText: '请先通关 1 局「入门(27张)」解锁完整 81 张！',
      basePts: 100
    },
    daily: {
      id: 'daily',
      name: '每日同种',
      desc: '每天固定一套 81 张洗牌序列（每日限开 3 局），全站玩家同一副牌堆冲刺日榜！',
      unlockText: '请先通关 1 局「入门(27张)」解锁每日同种日榜！',
      basePts: 110
    },
    hard: {
      id: 'hard',
      name: '极速60秒',
      desc: '60 秒限时竞速！场上永远保证有合法组合，连击可加分与延长倒计时！',
      unlockText: '请先完成 1 局「标准(81张)」或「每日同种」解锁极速模式！',
      basePts: 120
    }
  };

  var SKINS = {
    classic: { id: 'classic', name: '经典版画', colors: ['#d94234', '#147f66', '#355fba'], unlockText: '' },
    sakura:  { id: 'sakura',  name: '江城樱雪', colors: ['#e66494', '#33a384', '#7e62d9'], unlockText: '累计找出 20 组解锁「江城樱雪」' },
    neon:    { id: 'neon',    name: '赛博霓虹', colors: ['#ff3b88', '#00a6c7', '#eb9317'], unlockText: '单局达成 4 连击解锁「赛博霓虹」' },
    zaoke:   { id: 'zaoke',   name: '过早烟火', colors: ['#e56b2b', '#389458', '#8c4e2a'], unlockText: '通关 1 局 81 张模式解锁「过早烟火」' }
  };

  var DIM_NAMES = { shape: '形状', color: '颜色', fill: '填充', count: '数量' };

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
    hudScore: document.getElementById('hudScore'),
    hudCombo: document.getElementById('hudCombo'),
    hudTimeLabel: document.getElementById('hudTimeLabel'),
    hudTime: document.getElementById('hudTime'),
    hudFound: document.getElementById('hudFound'),
    hudDeck: document.getElementById('hudDeck'),
    hudBoardSets: document.getElementById('hudBoardSets'),
    diagMsg: document.getElementById('diagMsg'),
    btnHint: document.getElementById('btnHint'),
    btnDeal3: document.getElementById('btnDeal3'),
    cardGrid: document.getElementById('cardGrid'),
    finishZone: document.getElementById('finishZone'),
    finKicker: document.getElementById('finKicker'),
    finTitle: document.getElementById('finTitle'),
    finSummary: document.getElementById('finSummary'),
    finUnlock: document.getElementById('finUnlock'),
    btnSubmitScore: document.getElementById('btnSubmitScore'),
    btnPlayAgain: document.getElementById('btnPlayAgain'),
    unlockCount: document.getElementById('unlockCount'),
    modeDesc: document.getElementById('modeDesc'),
    skinCount: document.getElementById('skinCount'),
    skinHint: document.getElementById('skinHint'),
    totalSetsStat: document.getElementById('totalSetsStat'),
    recentSets: document.getElementById('recentSets'),
    btnAutoSubmit: document.getElementById('btnAutoSubmit'),
    btnRefreshBoard: document.getElementById('btnRefreshBoard'),
    boardMeta: document.getElementById('boardMeta'),
    boardList: document.getElementById('boardList'),
    boardMine: document.getElementById('boardMine'),
    setupModal: document.getElementById('setupModal'),
    modalHint: document.getElementById('modalHint'),
    btnStartNew: document.getElementById('btnStartNew'),
    btnResume: document.getElementById('btnResume'),
    btnCloseSetup: document.getElementById('btnCloseSetup'),
    infoModal: document.getElementById('infoModal'),
    imKicker: document.getElementById('imKicker'),
    imTitle: document.getElementById('imTitle'),
    imBody: document.getElementById('imBody'),
    btnImOk: document.getElementById('btnImOk')
  };

  var soundOn = true;
  var platformMuted = false;
  var autoSubmit = false;
  var paused = false;
  var audioCtx = null;

  var setupCfg = { mode: 'easy', skin: 'classic' };
  var progress = {
    unlockedModes: { easy: true, medium: false, daily: false, hard: false },
    unlockedSkins: { classic: true, sakura: false, neon: false, zaoke: false },
    dailyRuns: {},
    bestFree: 0,
    bestDaily: {},
    totalSets: 0,
    bestCombo: 0
  };

  var state = null;
  var tickTimer = 0;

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

  function fmtSec(sec) {
    var s = Math.max(0, Math.floor(sec));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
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

  function sfxPick() { tone(520, 0.04, 'triangle', 0.025, 0); }
  function sfxMatch(combo) {
    var base = 523 + Math.min(4, combo) * 45;
    tone(base, 0.07, 'sine', 0.035, 0);
    tone(base * 1.25, 0.08, 'sine', 0.035, 0.06);
    tone(base * 1.5, 0.11, 'sine', 0.04, 0.12);
  }
  function sfxBad() { tone(210, 0.12, 'sawtooth', 0.028, 0); tone(175, 0.14, 'sawtooth', 0.025, 0.09); }
  function sfxWin() {
    tone(523, 0.08, 'sine', 0.04, 0);
    tone(659, 0.08, 'sine', 0.04, 0.08);
    tone(784, 0.12, 'sine', 0.04, 0.16);
    tone(1046, 0.22, 'sine', 0.045, 0.24);
  }

  // Build 27-card (easy) or 81-card (standard) deck
  function buildDeck(mode, seedKey) {
    var cards = [];
    var fillMax = mode === 'easy' ? 1 : 3;
    var id = 0;
    for (var s = 0; s < 3; s++) {
      for (var c = 0; c < 3; c++) {
        for (var f = 0; f < fillMax; f++) {
          for (var n = 0; n < 3; n++) {
            cards.push({ id: id++, shape: s, color: c, fill: f, count: n });
          }
        }
      }
    }
    var rng = mode === 'daily'
      ? mulberry32(hashString('set-daily:' + seedKey))
      : Math.random;
    for (var i = cards.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var tmp = cards[i]; cards[i] = cards[j]; cards[j] = tmp;
    }
    return cards;
  }

  function isValidSet(a, b, c) {
    if (!a || !b || !c) return false;
    return ((a.shape + b.shape + c.shape) % 3 === 0) &&
           ((a.color + b.color + c.color) % 3 === 0) &&
           ((a.fill + b.fill + c.fill) % 3 === 0) &&
           ((a.count + b.count + c.count) % 3 === 0);
  }

  function findAllSets(board) {
    var sets = [];
    var n = board.length;
    // Key map lookup makes detection O(n^2) cleanly without false misses
    var posMap = {};
    for (var idx = 0; idx < n; idx++) {
      var cd = board[idx];
      posMap[cd.shape + ',' + cd.color + ',' + cd.fill + ',' + cd.count] = idx;
    }
    for (var i = 0; i < n; i++) {
      for (var j = i + 1; j < n; j++) {
        var A = board[i], B = board[j];
        var need = ((3 - (A.shape + B.shape) % 3) % 3) + ',' +
                   ((3 - (A.color + B.color) % 3) % 3) + ',' +
                   ((3 - (A.fill + B.fill) % 3) % 3) + ',' +
                   ((3 - (A.count + B.count) % 3) % 3);
        var k = posMap[need];
        if (k !== undefined && k > j) sets.push([i, j, k]);
      }
    }
    return sets;
  }

  function diagnoseMismatch(a, b, c) {
    var failed = [];
    ['shape', 'color', 'fill', 'count'].forEach(function (dim) {
      if ((a[dim] + b[dim] + c[dim]) % 3 !== 0) failed.push(DIM_NAMES[dim]);
    });
    if (!failed.length) return '';
    return '提示：「' + failed.join('、') + '」出现了“2张相同+1张不同”，必须全同或全不同！';
  }

  function remainingDailyRuns() {
    return Math.max(0, DAILY_MAX_RUNS - (Number(progress.dailyRuns[todayKey()]) || 0));
  }

  function createRun(mode) {
    var m = MODES[mode] ? mode : 'easy';
    var tKey = todayKey();
    var deck = buildDeck(m, tKey);
    var board = deck.splice(0, 12);
    // In 60s sprint mode, ensure at least 1 valid SET right at start
    if (m === 'hard') {
      while (findAllSets(board).length === 0 && deck.length >= 3) {
        board = board.concat(deck.splice(0, 3));
      }
    }
    return {
      v: 1,
      mode: m,
      dateKey: tKey,
      deck: deck,
      board: board,
      selected: [],
      hintIdx: -1,
      hintsUsed: 0,
      chain: 0,
      score: 0,
      combo: 0,
      maxCombo: 0,
      lastMatchAtSec: -999,
      elapsedSec: 0,
      timeLeftSec: m === 'hard' ? 60 : 0,
      foundCount: 0,
      recent: [],
      finished: false,
      submitted: false,
      diagText: m === 'easy'
        ? '选 3 张，形状、颜色、数量各自须全同或各异。连续完成加分目标可集印。'
        : '点选 3 张牌：形状、颜色、数量、填充需「全同」或「全不同」。',
      diagKind: ''
    };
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
      unlockedModes: { easy: true, medium: false, daily: false, hard: false },
      unlockedSkins: { classic: true, sakura: false, neon: false, zaoke: false },
      dailyRuns: {},
      bestFree: 0,
      bestDaily: {},
      totalSets: 0,
      bestCombo: 0
    };
    [a, b].forEach(function (src) {
      if (!src) return;
      Object.keys(src.unlockedModes || {}).forEach(function (k) { if (src.unlockedModes[k]) out.unlockedModes[k] = true; });
      Object.keys(src.unlockedSkins || {}).forEach(function (k) { if (src.unlockedSkins[k]) out.unlockedSkins[k] = true; });
      Object.keys(src.dailyRuns || {}).forEach(function (k) {
        out.dailyRuns[k] = Math.max(out.dailyRuns[k] || 0, Number(src.dailyRuns[k]) || 0);
      });
      Object.keys(src.bestDaily || {}).forEach(function (k) {
        out.bestDaily[k] = Math.max(out.bestDaily[k] || 0, Number(src.bestDaily[k]) || 0);
      });
      out.bestFree = Math.max(out.bestFree, Number(src.bestFree) || 0);
      out.totalSets = Math.max(out.totalSets, Number(src.totalSets) || 0);
      out.bestCombo = Math.max(out.bestCombo, Number(src.bestCombo) || 0);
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
    if (state && !state.finished && !state.goal) state.goal = chooseGoal();
    var payload = {
      run: (!state || state.finished) ? null : state,
      progress: progress,
      setupCfg: setupCfg,
      settings: { soundOn: soundOn, autoSubmit: autoSubmit },
      savedAt: Date.now()
    };
    try { localStorage.setItem(LOCAL_BAK_KEY, JSON.stringify(payload)); } catch (_) {}
    try { Promise.resolve(sdk.storage.set(SAVE_KEY, payload)).catch(function () {}); } catch (_) {}
  }

  function checkUnlocks(isFinish) {
    var unlocked = [];
    if (progress.totalSets >= 20 && !progress.unlockedSkins.sakura) {
      progress.unlockedSkins.sakura = true;
      unlocked.push('皮肤「江城樱雪」');
    }
    if (progress.bestCombo >= 4 && !progress.unlockedSkins.neon) {
      progress.unlockedSkins.neon = true;
      unlocked.push('皮肤「赛博霓虹」');
    }
    if (isFinish && state) {
      if (state.mode === 'easy' && !progress.unlockedModes.medium) {
        progress.unlockedModes.medium = true;
        progress.unlockedModes.daily = true;
        unlocked.push('模式「标准 81 张」与「每日同种」');
      }
      if (state.mode === 'medium' || state.mode === 'daily') {
        if (!progress.unlockedModes.hard) {
          progress.unlockedModes.hard = true;
          unlocked.push('模式「极速 60 秒」');
        }
        if (!progress.unlockedSkins.zaoke) {
          progress.unlockedSkins.zaoke = true;
          unlocked.push('皮肤「过早烟火」');
        }
      }
    }
    return unlocked;
  }

  // Choose goals from live sets, including after a deal or resuming an older save.
  function fitsGoal(cards, goal) {
    return !!goal && ((cards[0][goal.key] === cards[1][goal.key]) === goal.same);
  }

  function chooseGoal() {
    var sets = findAllSets(state.board);
    var dims = state.mode === 'easy' ? ['color', 'shape', 'count'] : ['color', 'shape', 'count', 'fill'];
    var key = dims[state.foundCount % dims.length];
    if (!sets.length) return null;
    var alternate = sets.filter(function(ids){
      return state.board[ids[0]][key] === state.board[ids[1]][key];
    });
    var sample = alternate[0] || sets[0];
    return {key:key, same:state.board[sample[0]][key]===state.board[sample[1]][key]};
  }

  function goalBonus() { return 20 + 10 * (state.chain || 0); }

  function describePair() {
    var pair=state.selected.map(function(i){return state.board[i];});
    var keys=state.mode==='easy' ? ['shape','color','count'] : ['shape','color','count','fill'];
    return '第三张应满足　'+keys.map(function(k) {
      return DIM_NAMES[k]+(pair[0][k]===pair[1][k]?'相同':'各异');
    }).join(' · ');
  }

  function showGoal() {
    var goal = state.goal;
    var chain = state.chain || 0;
    var name = goal ? DIM_NAMES[goal.key] + (goal.same ? '全同' : '各异') : '等待补牌';
    document.getElementById('goalName').textContent = name;
    document.getElementById('goalPrize').textContent = goal ? '额外 +' + goalBonus() + ' 分' : '当前无解';
    document.getElementById('sealCount').textContent = '连印 ' + chain + ' / 3';
    document.getElementById('seals').textContent = '◆'.repeat(chain) + '◇'.repeat(3-chain);
  }

  var MARKS = [
    'M0 -16 C13 -16 13 16 0 16 C-13 16 -13 -16 0 -16Z',
    'M0 -16 L10 0 L0 16 L-10 0 Z',
    'M-9 -12 Q-3 -19 6 -13 Q12 -8 7 -1 Q3 5 9 12 Q3 19 -6 13 Q-12 8 -7 1 Q-3 -5 -9 -12Z'
  ];
  var SHAPES = ['椭圆','菱形','波浪'];
  var FILLS = ['实心','斜纹','空心'];
  var colorNames = {classic:['朱红','松绿','靛蓝'],sakura:['樱粉','青绿','紫色'],neon:['玫红','青蓝','金黄'],zaoke:['橙色','草绿','棕色']};
  function describeCard(card) {
    return (card.count+1)+' 个'+colorNames[setupCfg.skin][card.color]+FILLS[card.fill]+SHAPES[card.shape];
  }

  function buildCardSvg(card, slot) {
    var skin = SKINS[setupCfg.skin] || SKINS.classic;
    var ink = skin.colors[card.color];
    var pat = 'ink'+slot;
    var fill = [ink, 'url(#'+pat+')', 'none'][card.fill];
    var defs = card.fill===1 ? '<defs><pattern id="'+pat+'" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 0V4" stroke="'+ink+'" stroke-width="3.6"/></pattern></defs>' : '';
    var stamp = '<path d="'+MARKS[card.shape]+'" stroke="'+ink+'" stroke-width="2.2" stroke-linejoin="round" fill="'+fill+'"/>';
    var engraving = card.fill!==0 ? '' : [
      'M-4 -9 Q-7 0 -4 9 M0 -11 Q-3 0 0 11 M4 -9 Q1 0 4 9',
      'M0 -11 L-6 0 L0 11 M0 -11 L6 0 L0 11 M0 -7 V7',
      'M-5 -10 Q5 -9 0 0 T5 10 M-2 -13 Q9 -9 4 -2 M-4 2 Q-9 9 2 13'
    ][card.shape];
    var symbols = '';
    for(var i=0;i<=card.count;i++) {
      var x = 54 + (i-card.count/2)*28;
      symbols += '<g transform="translate('+x+' 38)">'+stamp+(engraving?'<path d="'+engraving+'" fill="none" stroke="#ffefd4" stroke-opacity=".42" stroke-width=".8"/>':'')+'</g>';
    }
    var corner = '<path d="M8 18V8H19 M10 11H16 M11 11V16" stroke="'+ink+'" fill="none" stroke-width="1.4"/>';
    return '<svg viewBox="0 0 108 76" aria-hidden="true">'+defs+corner+'<g transform="rotate(180 54 38)">'+corner+'</g>'+symbols+'</svg>';
  }

  function finishRun() {
    if (!state || state.finished) return;
    state.finished = true;
    state.selected = [];
    // Time clear bonus for finite modes
    if (state.mode !== 'hard') {
      var speedBonus = Math.max(0, 260 - Math.floor(state.elapsedSec)) * 2;
      var cleanBonus = state.hintsUsed === 0 ? 120 : 0;
      state.score += speedBonus + cleanBonus;
    }
    var unlocked = checkUnlocks(true);
    if (state.mode === 'daily') {
      progress.bestDaily[state.dateKey] = Math.max(progress.bestDaily[state.dateKey] || 0, state.score);
    } else {
      progress.bestFree = Math.max(progress.bestFree || 0, state.score);
    }

    sfxWin();
    saveState();
    renderAll(unlocked);

    els.finishZone.scrollIntoView({block:'nearest'});
    if (autoSubmit) submitCurrentScore(true);
  }

  function sprintRefill() {
    var visible = new Set(state.board.map(function(cd) { return cd.id; }));
    return buildDeck('medium', todayKey()).filter(function(cd) { return !visible.has(cd.id); });
  }

  function clickCard(boardIdx) {
    if (!state || state.finished) return;
    var pos = state.selected.indexOf(boardIdx);
    if (pos >= 0) {
      state.selected.splice(pos, 1);
      sfxPick();
      renderCardsAndHud();
      return;
    }
    state.selected.push(boardIdx);
    sfxPick();
    if (state.selected.length < 3) {
      renderCardsAndHud();
      return;
    }

    var idxs = state.selected.slice().sort(function (a, b) { return a - b; });
    var A = state.board[idxs[0]], B = state.board[idxs[1]], C = state.board[idxs[2]];
    state.selected = [];

    if (isValidSet(A, B, C)) {
      if (state.elapsedSec - state.lastMatchAtSec <= COMBO_WINDOW_SEC) {
        state.combo += 1;
      } else {
        state.combo = 1;
      }
      state.lastMatchAtSec = state.elapsedSec;
      state.maxCombo = Math.max(state.maxCombo, state.combo);
      progress.bestCombo = Math.max(progress.bestCombo || 0, state.combo);
      progress.totalSets = (progress.totalSets || 0) + 1;

      var mult = Math.min(3.0, 1 + (state.combo - 1) * 0.25);
      var gained = Math.round(MODES[state.mode].basePts * mult);
      var extra = fitsGoal([A,B,C], state.goal) ? goalBonus() : 0;
      state.chain = extra ? (state.chain+1)%3 : 0;
      gained += extra;
      state.score += gained;
      state.goal = null;
      state.foundCount += 1;
      if (state.mode === 'hard' && state.combo > 0 && state.combo % 3 === 0) {
        state.timeLeftSec = Math.min(75, state.timeLeftSec + 3);
      }

      state.recent.unshift({ pts: gained, combo: state.combo, cards: [A, B, C] });
      if (state.recent.length > 8) state.recent.length = 8;

      state.hintIdx = -1;
      sfxMatch(state.combo);

      // Remove matched cards (descending index) and refill to 12 if deck has cards
      for (var r = idxs.length - 1; r >= 0; r--) {
        state.board.splice(idxs[r], 1);
      }
      if (state.mode === 'hard') {
        if (state.deck.length < 3) state.deck = sprintRefill();
        while (state.board.length < 12) state.board.push(state.deck.shift());
        while (findAllSets(state.board).length === 0) {
          if (state.deck.length < 3) state.deck = sprintRefill();
          state.board = state.board.concat(state.deck.splice(0, 3));
        }
      } else {
        while (state.board.length < 12 && state.deck.length > 0) {
          state.board.push(state.deck.shift());
        }
      }

      var newUnlocks = checkUnlocks(false);
      state.diagKind = 'good';
      state.diagText = (extra ? (state.chain ? '连印 +' : '三连印达成 +') + extra + ' · ' : '') + '找出第 ' + state.foundCount + ' 组 (+' + gained + ' 分' + (state.combo >= 2 ? (' · ' + state.combo + ' 连击') : '') + ')' + (newUnlocks.length ? (' · 解锁' + newUnlocks.join('、')) : '');

      if (state.mode !== 'hard' && state.deck.length === 0 && findAllSets(state.board).length === 0) {
        finishRun();
        return;
      }
      saveState();
      renderAll();
    } else {
      state.combo = 0;
      state.chain = 0;
      state.score = Math.max(0, state.score - 15);
      state.diagKind = 'bad';
      state.diagText = diagnoseMismatch(A, B, C) + '（-15 分）';
      sfxBad();
      saveState();
      renderCardsAndHud(idxs);
    }
  }

  function dealThreeMore() {
    if (!state || state.finished) return;
    if (state.deck.length < 3) {
      state.diagKind = 'bad';
      state.diagText = '牌堆已经发完了，如果找不出可点「提示一张」确认！';
      renderCardsAndHud();
      return;
    }
    var curSets = findAllSets(state.board);
    if (curSets.length === 0) {
      state.score += 30;
      state.diagKind = 'good';
      state.diagText = '慧眼识珠！场上确实无可用组合，免费 +3 张并奖 +30 分！';
    } else {
      state.combo = 0;
      state.chain = 0;
      state.score = Math.max(0, state.score - 20);
      state.diagKind = 'bad';
      state.diagText = '其实场上还藏着 ' + curSets.length + ' 组规律！误补牌 -20 分。';
      sfxBad();
    }
    state.board = state.board.concat(state.deck.splice(0, 3));
    state.goal = null;
    state.hintIdx = -1;
    if (state.mode !== 'hard' && !state.deck.length && !findAllSets(state.board).length) {
      finishRun();
      return;
    }
    saveState();
    renderAll();
  }

  function useHint() {
    if (!state || state.finished) return;
    var sets = findAllSets(state.board);
    if (!sets.length) {
      if (state.deck.length === 0 && state.mode !== 'hard') {
        finishRun();
        return;
      }
      state.diagKind = 'good';
      state.diagText = '当前桌面确实没有合法组合，请放心点「+3 补牌」（不扣分）！';
      renderCardsAndHud();
      return;
    }
    var matching = sets.filter(function(ids){
      return state.selected.every(function(i){return ids.indexOf(i)>=0;});
    });
    var options = matching.length ? matching : sets;
    var choice = options.find(function(ids){return fitsGoal(ids.map(function(i){return state.board[i];}),state.goal);}) || options[0];
    if (!matching.length) state.selected = [];
    state.hintIdx = choice.find(function(i){return state.selected.indexOf(i)<0;});
    if (state.hintsUsed > 0) state.score = Math.max(0, state.score - 30);
    state.hintsUsed += 1;
    state.diagKind = '';
    state.diagText = '已标出一张可用的牌' + (state.hintsUsed > 1 ? '（-30 分）' : '（本局首提示免费）') + '！';
    sfxPick();
    saveState();
    renderCardsAndHud();
  }

  function currentBoardId() {
    var m = (state && state.mode) || setupCfg.mode || 'easy';
    return m === 'daily' ? (BOARD_DAILY_PREFIX + todayKey()) : BOARD_FREE;
  }

  async function refreshLeaderboard() {
    var m = (state && state.mode) || setupCfg.mode || 'easy';
    els.boardMeta.textContent = m === 'daily'
      ? ('每日同种日限榜 · ' + todayKey() + ' · 同牌堆比高分')
      : '自由冲刺榜 · 含入门/标准/极速最高分';
    try {
      var data = await sdk.scores.list({ boardId: currentBoardId(), verified: false, limit: 10 });
      renderBoardRows((data && data.items) || [], '');
    } catch (_) {
      var local = m === 'daily' ? (progress.bestDaily[todayKey()] || 0) : (progress.bestFree || 0);
      renderBoardRows(local ? [{ rank: 1, displayName: '我（本地）', score: local, isMe: true }] : [], '离线预览（上线后同步全站榜）');
    }
  }

  function renderBoardRows(items, mineTxt) {
    els.boardList.innerHTML = '';
    if (!items || !items.length) {
      var li = document.createElement('li');
      li.textContent = '暂无成绩，快来提交第一份高分！';
      els.boardList.appendChild(li);
    } else {
      items.forEach(function (it, idx) {
        var li = document.createElement('li');
        if (it.isMe) li.className = 'me';
        li.innerHTML = '<span>' + escapeHtml(String(it.rank || (idx + 1))) + '. ' + escapeHtml(it.displayName || it.name || '牌手') + '</span><b>' + escapeHtml(String(it.score || 0)) + ' 分</b>';
        els.boardList.appendChild(li);
      });
    }
    els.boardMine.textContent = mineTxt || '';
  }

  async function submitCurrentScore(isAuto) {
    if (!state || !state.finished || state.submitted) return;
    els.btnSubmitScore.disabled = true;
    try {
      var me = await sdk.scores.me();
      if (!me.loggedIn) {
        els.btnSubmitScore.disabled = false;
        els.btnSubmitScore.textContent = isAuto ? '未登录未自动提交' : '请先登录再提交';
        return;
      }
      await sdk.scores.submit({ boardId: currentBoardId(), score: state.score | 0 });
      state.submitted = true;
      els.btnSubmitScore.textContent = '已提交到排行榜';
      saveState();
      refreshLeaderboard();
    } catch (_) {
      els.btnSubmitScore.disabled = false;
      els.btnSubmitScore.textContent = '提交暂不可用';
    }
  }

  function renderCardsAndHud(shakeIdxs) {
    if (!state) return;
    if (!state.goal) state.goal=chooseGoal();
    if (!state.chain) state.chain=0;
    showGoal();
    var mInfo = MODES[state.mode];
    els.topSub.textContent = mInfo.name + ' · ' + (state.finished ? '已结算' : '进行中');
    els.dailyLimitPill.classList.toggle('hidden', state.mode !== 'daily');
    els.dailyLimitPill.textContent = '今日 ' + remainingDailyRuns() + '/' + DAILY_MAX_RUNS;

    els.hudScore.textContent = String(state.score);
    var mult = Math.min(3.0, 1 + Math.max(0, state.combo - 1) * 0.25);
    els.hudCombo.textContent = state.combo >= 2 ? ('🔥 ' + state.combo + ' 连击 · ×' + mult.toFixed(2)) : ('倍率 ×' + mult.toFixed(1));
    els.hudTimeLabel.textContent = state.mode === 'hard' ? '剩余倒计时' : '已用时间';
    els.hudTime.textContent = fmtSec(state.mode === 'hard' ? state.timeLeftSec : state.elapsedSec);
    els.hudFound.textContent = '已找 ' + state.foundCount + ' 组';
    els.hudDeck.textContent = state.mode === 'hard' ? '无限补牌' : ('余牌 ' + state.deck.length + ' 张');
    var boardSetCount = findAllSets(state.board).length;
    els.hudBoardSets.textContent = '桌面有 ' + boardSetCount + ' 组可找';

    els.diagMsg.className = 'diag-msg' + (state.diagKind ? (' ' + state.diagKind) : '');
    els.diagMsg.textContent = state.selected.length===2 ? describePair() : state.diagText;
    els.btnHint.disabled = !!state.finished;
    els.btnDeal3.disabled = !!state.finished || state.deck.length < 3;

    els.cardGrid.classList.toggle('cols-3', state.board.length <= 9);
    els.cardGrid.innerHTML = '';
    state.board.forEach(function (cd, idx) {
      var btn = document.createElement('button');
      btn.type = 'button';
      var selOrder = state.selected.indexOf(idx);
      var cls = 'set-card';
      if (selOrder >= 0) cls += ' selected';
      if (idx === state.hintIdx) cls += ' hinted';
      if (shakeIdxs && shakeIdxs.indexOf(idx) >= 0) cls += ' shake';
      btn.className = cls;
      btn.disabled = !!state.finished;
      btn.setAttribute('aria-label',describeCard(cd));
      btn.setAttribute('aria-pressed',String(selOrder>=0));
      btn.innerHTML = buildCardSvg(cd,idx) + (selOrder >= 0 ? ('<span class="sel-badge">' + (selOrder + 1) + '</span>') : '');
      btn.addEventListener('click', function () { clickCard(idx); });
      els.cardGrid.appendChild(btn);
    });
  }

  function renderSideAndFinish(newUnlocks) {
    if (!state) return;
    els.finishZone.classList.toggle('hidden', !state.finished);
    if (state.finished) {
      els.finKicker.textContent = state.mode === 'hard' ? '60秒竞速结算' : '牌局清盘结算';
      els.finTitle.textContent = '最终得分 ' + state.score + ' 分';
      els.finSummary.textContent = '共找出 ' + state.foundCount + ' 组规律 · 最高 ' + state.maxCombo + ' 连击 · 用时 ' + fmtSec(state.elapsedSec);
      els.finUnlock.classList.toggle('hidden', !(newUnlocks && newUnlocks.length));
      if (newUnlocks && newUnlocks.length) {
        els.finUnlock.textContent = '🎉 恭喜解锁：' + newUnlocks.join('、') + '！';
      }
      els.btnSubmitScore.disabled = !!state.submitted;
      els.btnSubmitScore.textContent = state.submitted ? '已提交到排行榜' : ('提交分数 (' + state.score + ')');
    }

    var uModeCount = Object.keys(progress.unlockedModes).filter(function (k) { return progress.unlockedModes[k]; }).length;
    els.unlockCount.textContent = uModeCount + '/4 模式';
    ['#modeSeg .seg', '#modalModeSeg .seg'].forEach(function (sel) {
      document.querySelectorAll(sel).forEach(function (b) {
        var m = b.dataset.mode;
        var ok = !!progress.unlockedModes[m];
        var target = sel.indexOf('modal') >= 0 ? setupCfg.mode : state.mode;
        b.classList.toggle('active', m === target);
        b.classList.toggle('locked', !ok);
        b.textContent = (ok ? '' : '🔒 ') + MODES[m].name;
      });
    });
    els.modeDesc.textContent = (MODES[state.mode] || MODES.easy).desc;
    if (els.modalHint) els.modalHint.textContent = (MODES[setupCfg.mode] || MODES.easy).desc;

    var uSkinCount = Object.keys(progress.unlockedSkins).filter(function (k) { return progress.unlockedSkins[k]; }).length;
    els.skinCount.textContent = uSkinCount + '/4 套';
    document.querySelectorAll('#skinSeg .seg').forEach(function (b) {
      var s = b.dataset.skin;
      var ok = !!progress.unlockedSkins[s];
      b.classList.toggle('active', s === setupCfg.skin);
      b.classList.toggle('locked', !ok);
      b.textContent = (ok ? '' : '🔒 ') + SKINS[s].name;
    });

    els.totalSetsStat.textContent = '累计 ' + (progress.totalSets || 0) + ' 组';
    els.recentSets.innerHTML = '';
    if (!state.recent.length) {
      els.recentSets.innerHTML = '<span class="empty-note">暂未消出组合，先凑第一组吧！</span>';
    } else {
      state.recent.forEach(function (rec) {
        var row = document.createElement('div');
        row.className = 'recent-item';
        row.innerHTML = '<span>+' + rec.pts + ' 分' + (rec.combo >= 2 ? (' · ' + rec.combo + '连击') : '') + '</span>';
        if (rec.cards) rec.cards.forEach(function(cd,i) {
          row.innerHTML += buildCardSvg(cd, 'recent'+els.recentSets.childElementCount+'_'+i);
        });
        els.recentSets.appendChild(row);
      });
    }

    els.btnSound.setAttribute('aria-pressed', soundOn && !platformMuted ? 'true' : 'false');
    els.btnAutoSubmit.setAttribute('aria-pressed', autoSubmit ? 'true' : 'false');
  }

  function renderAll(newUnlocks) {
    renderCardsAndHud();
    renderSideAndFinish(newUnlocks);
  }

  function startNewRun(modeOverride) {
    var m = modeOverride || setupCfg.mode || 'easy';
    if (!progress.unlockedModes[m]) m = 'easy';
    if (m === 'daily' && remainingDailyRuns() <= 0) {
      if (els.modalHint) els.modalHint.textContent = '今日「每日同种」3 次挑战已用完，请明天再来或选择「标准(81张)」！';
      sfxBad();
      return false;
    }
    setupCfg.mode = m;
    if (m === 'daily') {
      progress.dailyRuns[todayKey()] = (progress.dailyRuns[todayKey()] || 0) + 1;
    }
    state = createRun(m);
    els.setupModal.classList.add('hidden');
    window.scrollTo(0,0);
    saveState();
    renderAll();
    refreshLeaderboard();
    return true;
  }

  function startTicking() {
    if (tickTimer) return;
    tickTimer = setInterval(function () {
      if (paused || !state || state.finished || !els.infoModal.classList.contains('hidden') || !els.setupModal.classList.contains('hidden')) return;
      state.elapsedSec += 1;
      if (state.mode === 'hard') {
        state.timeLeftSec = Math.max(0, state.timeLeftSec - 1);
        if (state.timeLeftSec <= 0) {
          finishRun();
          return;
        }
      }
      els.hudTime.textContent = fmtSec(state.mode === 'hard' ? state.timeLeftSec : state.elapsedSec);
    }, 1000);
  }

  // Event listeners
  els.btnHint.addEventListener('click', useHint);
  els.btnDeal3.addEventListener('click', dealThreeMore);
  els.btnSubmitScore.addEventListener('click', function () { submitCurrentScore(false); });
  els.btnPlayAgain.addEventListener('click', function () {
    els.btnResume.classList.add('hidden');
    els.btnCloseSetup.classList.remove('hidden');
    renderSideAndFinish();
    els.setupModal.classList.remove('hidden');
  });

  ['#modeSeg .seg', '#modalModeSeg .seg'].forEach(function (sel) {
    document.querySelectorAll(sel).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var m = btn.dataset.mode;
        if (!progress.unlockedModes[m]) {
          if (els.modalHint) els.modalHint.textContent = '🔒 ' + MODES[m].unlockText;
          els.imKicker.textContent = '模式尚未解锁';
          els.imTitle.textContent = MODES[m].name;
          els.imBody.textContent = MODES[m].unlockText;
          els.infoModal.classList.remove('hidden');
          sfxBad();
          return;
        }
        setupCfg.mode = m;
        renderSideAndFinish();
        if (sel === '#modeSeg .seg') {
          els.btnResume.classList.toggle('hidden',state.finished);
          els.btnCloseSetup.classList.remove('hidden');
          els.setupModal.classList.remove('hidden');
        }
      });
    });
  });

  document.querySelectorAll('#skinSeg .seg').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var s = btn.dataset.skin;
      if (!progress.unlockedSkins[s]) {
        els.skinHint.textContent = '🔒 ' + SKINS[s].unlockText;
        sfxBad();
        return;
      }
      setupCfg.skin = s;
      els.skinHint.textContent = '当前使用「' + SKINS[s].name + '」牌面皮肤。';
      saveState();
      renderAll();
    });
  });

  els.btnNewGame.addEventListener('click', function () {
    els.btnResume.classList.toggle('hidden', !state || state.finished);
    els.btnCloseSetup.classList.toggle('hidden', !state);
    renderSideAndFinish();
    els.setupModal.classList.remove('hidden');
  });
  els.btnStartNew.addEventListener('click', function () { startNewRun(); });
  els.btnResume.addEventListener('click', function () { els.setupModal.classList.add('hidden'); });
  els.btnCloseSetup.addEventListener('click', function () { els.setupModal.classList.add('hidden'); });

  els.btnSound.addEventListener('click', function () {
    if (platformMuted) return;
    soundOn = !soundOn;
    saveState();
    renderSideAndFinish();
  });
  els.btnAutoSubmit.addEventListener('click', function () {
    autoSubmit = !autoSubmit;
    saveState();
    renderSideAndFinish();
  });
  els.btnRefreshBoard.addEventListener('click', refreshLeaderboard);

  els.btnHelp.addEventListener('click', function () {
    sdk.ui.showTutorial().catch(function () {
      els.imKicker.textContent = '规则图解';
      els.imTitle.textContent = '怎么找合法组合（SET）？';
      els.imBody.textContent =
        '每次选出 3 张牌，分别检查 4 个属性（形状、颜色、数量、填充）：\n' +
        '• 每个属性都必须满足【3 张完全一样】或者【3 张完全不一样】！\n' +
        '• 只要有任何 1 项出现“2 张一样 + 1 张不一样”，就不合律。\n\n' +
        '本轮加分是可选目标。连续合律且达标依次加 20、30、40 分，三个印章后重新开始。错选、误补或未达标都会中断。\n\n' +
        '示例：1红实心椭圆 + 2绿斜纹菱形 + 3蓝空心波浪 → 4 项全不同，完美合律！';
      els.infoModal.classList.remove('hidden');
    });
  });
  els.btnImOk.addEventListener('click', function () { els.infoModal.classList.add('hidden'); });
  els.btnHome.addEventListener('click', function () {
    saveState();
    if (sdk.ui && sdk.ui.goHome) sdk.ui.goHome();
  });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      paused = true;
      saveState();
    } else {
      paused = false;
    }
  });
  window.addEventListener('pagehide', saveState);
  window.addEventListener('beforeunload', saveState);

  try {
    var context = await sdk.ready();
    document.documentElement.dataset.theme = (context && context.theme) || 'light';
    sdk.on('themechange', function (theme) { document.documentElement.dataset.theme = theme; });
    sdk.on('pause', function () { paused = true; saveState(); });
    sdk.on('resume', function () { paused = false; });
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
      setupCfg.mode = (saved.setupCfg.mode && progress.unlockedModes[saved.setupCfg.mode]) ? saved.setupCfg.mode : 'easy';
      setupCfg.skin = (saved.setupCfg.skin && progress.unlockedSkins[saved.setupCfg.skin]) ? saved.setupCfg.skin : 'classic';
    }
  }

  if (saved && saved.run && !saved.run.finished && Array.isArray(saved.run.board)) {
    state = saved.run;
    els.setupModal.classList.add('hidden');
    if (!sdkSaved && bakSaved) saveState();
    renderAll();
    refreshLeaderboard();
  } else {
    // A first visit deals a beginner hand directly. Daily
    // attempts are always started explicitly from the mode selector.
    startNewRun('easy');
  }

  startTicking();
})();
