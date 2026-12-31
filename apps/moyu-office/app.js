(async function () {
  'use strict';

  var BOARD_FREE = 'moyu-office-free';
  var BOARD_DAILY = 'moyu-office-daily-';
  var SAVE_KEY = 'moyu.office.v1';
  var ACTS_PER_DAY = 5;
  var POLL_MS = 25000;
  var SCORE_DAY = 100000;
  var FISH_TAPS = 8;
  var BOSS_WINDOW_MS = 1400;

  var ACTIONS = {
    work: { id: 'work', name: '正经干活', perf: 10, mood: -4, cash: 40, suspect: -22, tip: '把邮件堆往下压了一截，雷达降了。' },
    coffee: { id: 'coffee', name: '续杯咖啡', perf: 2, mood: 10, cash: -18, suspect: -4, tip: '美式续命，键盘重新有了回弹。' },
    chat: { id: 'chat', name: '茶水间闲聊', perf: 1, mood: 6, cash: 0, suspect: 6, tip: '八卦半杯水，运气交给事件池。' },
    overtime: { id: 'overtime', name: '轻微加班', perf: 7, mood: -14, cash: 85, suspect: -10, tip: '晚风和外卖袋一起进了工位。' }
  };

  var FISH_POSTS = [
    '社友热帖：周一最难熬的十分钟是哪十分钟',
    '表情包专楼：装忙键盘连击音',
    '今日谜题：会议纪要能不能用两个字写完',
    '摸鱼美学：把待办写成诗再删除',
    '同事匿名：谁把会议室空调调成冰窖',
    '周末去哪：阳台放空 vs 被窝续命',
    '热点评论：绩效表其实是情绪稳定器',
    '短视频：如何用三秒切回工作页'
  ];

  var EVENTS = [
    { id: 'praise', title: '被当众夸了一句', body: '老板路过说「这页做得清楚」。绩效小涨，心态也暖。', perf: 6, mood: 5, cash: 0, suspect: -8, titleGain: '被看见的人' },
    { id: 'bug', title: '线上小波动', body: '群里开始@人。你迅速解释并贴了复盘，绩效保住了，心态掉了一截。', perf: -2, mood: -8, cash: 0, suspect: 4, titleGain: '救火队员' },
    { id: 'redpacket', title: '群里雨红包', body: '手慢了也抢到零头。钱包+，摸鱼正义得到短暂证明。', perf: 0, mood: 4, cash: 16, suspect: 0, titleGain: '手速玄学' },
    { id: 'deadline', title: '截止日期提前', body: '「能不能今天？」你笑着回「我看看」，心里已在重排日历。', perf: 5, mood: -10, cash: 25, suspect: -2, titleGain: '日历驯兽师' },
    { id: 'lunch', title: '同事请喝奶茶', body: '全糖去冰。心态回血，下午会议都变得温柔。', perf: 0, mood: 9, cash: 0, suspect: -3, titleGain: '被投喂' },
    { id: 'train', title: '被拉去听分享', body: '学到了两个新词，忘了一个旧需求。绩效微涨。', perf: 3, mood: -3, cash: 0, suspect: -6 },
    { id: 'wifi', title: '会议室信号漂移', body: '共享屏幕卡住。你借机去倒水，心态意外回升。', perf: -1, mood: 6, cash: 0, suspect: 2, titleGain: '信号旅人' },
    { id: 'bonus', title: '小额项目补贴', body: '财务说报销过了。钱包响了一下。', perf: 0, mood: 3, cash: 120, suspect: 0, titleGain: '报销达人' },
    { id: 'review', title: '周会点名提问', body: '你用三句话讲清楚现状。绩效涨，手心有点汗。', perf: 8, mood: -4, cash: 0, suspect: -5, titleGain: '三句话选手' },
    { id: 'nap', title: '午后眼皮打架', body: '你去茶水间站了一分钟。心态小好，绩效没动。', perf: 0, mood: 5, cash: 0, suspect: 3 },
    { id: 'printer', title: '打印机卡纸', body: '你帮行政部门拆了一次。大家记得你的名字。', perf: 2, mood: 2, cash: 0, suspect: -4, titleGain: '卡纸英雄' },
    { id: 'commute', title: '晚高峰想象', body: '你决定再留半小时避开拥挤。加班感 +1，钱包也 +。', perf: 1, mood: -5, cash: 35, suspect: -6 }
  ];

  var ENDINGS = [
    { id: 'burn', when: function (s) { return s.mood <= 0; }, kicker: '心态归零', title: '今日强制收工', summary: '再点开文档也读不进字。先回家，明天再接着冲绩效。' },
    { id: 'fired', when: function (s) { return s.perf <= 0; }, kicker: '绩效见底', title: '被请去喝杯茶', summary: '谈话很温和，结论很明确。这局的钱包就是你带走的全部。' },
    { id: 'caught', when: function (s) { return s.caughtHard; }, kicker: '老板抓包', title: '屏幕还停在热帖', summary: '切屏慢了半拍。绩效与钱包一起挨了一刀，这局提前收工。' },
    { id: 'rich', when: function (s) { return s.day >= 12 && s.cash >= 3500; }, kicker: '钱包发光', title: '隐形富豪工位', summary: '你活得够久，也存得够多。社友看了都想问理财密码。' },
    { id: 'legend', when: function (s) { return s.day >= 15; }, kicker: '长期主义', title: '工位常青树', summary: '十五个工作日仍在线。摸鱼与交付达成危险平衡。' }
  ];

  var PHASE_LABEL = ['上午', '午后', '傍晚', '加班边缘', '收工边缘'];

  var hasSdk = !!window.Yiqiwan;
  var sdk = hasSdk ? window.Yiqiwan : {
    ready: function () { return Promise.resolve({ theme: 'dark' }); },
    on: function () {},
    storage: {
      get: function (k) {
        try { return Promise.resolve(JSON.parse(localStorage.getItem(k) || 'null')); }
        catch (_) { return Promise.resolve(null); }
      },
      set: function (k, v) {
        try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {}
        return Promise.resolve();
      }
    },
    scores: {
      me: function () { return Promise.resolve({ loggedIn: false }); },
      list: function () { return Promise.reject(new Error('offline')); },
      submit: function () { return Promise.reject(new Error('offline')); }
    },
    ui: { showTutorial: function () { return Promise.reject(new Error('offline')); } },
    audio: { getPreference: function () { return Promise.resolve('enabled'); } }
  };

  var els = {
    app: document.getElementById('app'),
    shift: document.getElementById('shift'),
    bank: document.getElementById('btnBank'),
    scroll: document.getElementById('btnScroll'),
    forecast: document.getElementById('forecast'),
    meterDay: document.getElementById('meterDay'),
    meterActs: document.getElementById('meterActs'),
    meterCombo: document.getElementById('meterCombo'),
    btnSound: document.getElementById('btnSound'),
    btnMenu: document.getElementById('btnMenu'),
    sideBackdrop: document.getElementById('sideBackdrop'),
    sidePanel: document.getElementById('sidePanel'),
    scene: document.getElementById('scene'),
    board: document.getElementById('board'),
    barSuspect: document.getElementById('barSuspect'),
    statPerf: document.getElementById('statPerf'),
    statMood: document.getElementById('statMood'),
    statCash: document.getElementById('statCash'),
    barPerf: document.getElementById('barPerf'),
    barMood: document.getElementById('barMood'),
    barCash: document.getElementById('barCash'),
    floatLayer: document.getElementById('floatLayer'),
    titleBadge: document.getElementById('titleBadge'),
    bossAlert: document.getElementById('bossAlert'),
    bossTimer: document.getElementById('bossTimer'),
    btnBossHide: document.getElementById('btnBossHide'),
    feedList: document.getElementById('feedList'),
    hint: document.getElementById('hint'),
    eventToast: document.getElementById('eventToast'),
    eventKicker: document.getElementById('eventKicker'),
    eventTitle: document.getElementById('eventTitle'),
    eventBody: document.getElementById('eventBody'),
    btnEventOk: document.getElementById('btnEventOk'),
    modalOverlay: document.getElementById('modalOverlay'),
    modalKicker: document.getElementById('modalKicker'),
    modalTitle: document.getElementById('modalTitle'),
    modalSummary: document.getElementById('modalSummary'),
    btnModalPrimary: document.getElementById('btnModalPrimary'),
    btnModalSubmit: document.getElementById('btnModalSubmit'),
    btnModalRetry: document.getElementById('btnModalRetry'),
    btnFree: document.getElementById('btnFree'),
    btnDaily: document.getElementById('btnDaily'),
    modeDesc: document.getElementById('modeDesc'),
    logList: document.getElementById('logList'),
    titleWall: document.getElementById('titleWall'),
    btnRestart: document.getElementById('btnRestart'),
    btnTutorial: document.getElementById('btnTutorial'),
    btnSubmit: document.getElementById('btnSubmit'),
    btnAutoSubmit: document.getElementById('btnAutoSubmit'),
    btnRefreshBoard: document.getElementById('btnRefreshBoard'),
    boardMeta: document.getElementById('boardMeta'),
    boardList: document.getElementById('boardList'),
    boardMine: document.getElementById('boardMine')
  };

  var ctx = els.board.getContext('2d');
  var mode = 'free';
  var soundOn = true;
  var platformMuted = false;
  var autoSubmit = false;
  var audioCtx = null;
  var paused = false;
  var pollTimer = 0;
  var progress = { bestFree: 0, bestDaily: {}, titles: {}, settings: {} };
  var state = null;
  var anim = { t: 0, pulse: 0, fish: 0, screenMode: 'work' };
  var fishSession = null;
  var bossQte = null;
  var feed = [];

  function todayKey() {
    var d = new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + m + day;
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

  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }

  function encodeScore(day, cash) {
    return Math.max(0, Math.floor(day)) * SCORE_DAY + Math.max(0, Math.floor(cash));
  }

  function formatScore(raw) {
    var n = Math.max(0, Math.floor(Number(raw) || 0));
    var day = Math.floor(n / SCORE_DAY);
    var cash = n % SCORE_DAY;
    return day + ' 天 · 钱包 ' + cash;
  }

  function currentBoardId() {
    return mode === 'daily' ? BOARD_DAILY + todayKey() : BOARD_FREE;
  }

  function busy() {
    return !!(
      (fishSession && fishSession.active) ||
      (bossQte && bossQte.active) ||
      (els.eventToast && !els.eventToast.classList.contains('hidden')) ||
      (els.modalOverlay && !els.modalOverlay.classList.contains('hidden'))
    );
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

  function tone(freq, dur, type, vol) {
    var ac = ensureAudio();
    if (!ac) return;
    try {
      var o = ac.createOscillator();
      var g = ac.createGain();
      o.type = type || 'triangle';
      o.frequency.setValueAtTime(freq, ac.currentTime);
      g.gain.setValueAtTime(vol || 0.05, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0008, ac.currentTime + dur);
      o.connect(g); g.connect(ac.destination);
      o.start(); o.stop(ac.currentTime + dur);
    } catch (_) {}
  }

  function sfxClick() { tone(520, 0.06, 'square', 0.03); }
  function sfxGood() { tone(660, 0.08, 'sine', 0.04); setTimeout(function () { tone(880, 0.1, 'sine', 0.035); }, 70); }
  function sfxBad() { tone(180, 0.14, 'sawtooth', 0.03); }
  function sfxFish() { tone(740, 0.05, 'square', 0.025); }
  function sfxBoss() { tone(140, 0.2, 'sawtooth', 0.05); setTimeout(function () { tone(110, 0.18, 'triangle', 0.04); }, 80); }
  function sfxEnd() { tone(392, 0.12, 'triangle', 0.04); setTimeout(function () { tone(330, 0.16, 'triangle', 0.035); }, 100); }

  function emptyState(seed) {
    var rng = mulberry32(seed >>> 0);
    return {
      seed: seed >>> 0,
      rng: rng,
      day: 1,
      actsLeft: ACTS_PER_DAY,
      perf: 56,
      mood: 68,
      cash: 1280,
      suspect: 18,
      combo: 0,
      bestCombo: 0,
      log: [],
      titles: [],
      feed: [],
      ended: false,
      won: false,
      submitted: false,
      endingId: '',
      score: 0,
      caughtHard: false,
      postIdx: 0
    };
  }

  function initGame() {
    var seed = mode === 'daily'
      ? hashString('moyu-daily-' + todayKey())
      : (Date.now() ^ (Math.random() * 0x7fffffff)) >>> 0;
    state = emptyState(seed);
    fishSession = null;
    bossQte = null;
    feed = [];
    anim.screenMode = 'work';
    anim.pulse = 0;
    anim.fish = 0;
    els.modalOverlay.classList.add('hidden');
    setSideOpen(false);
    els.titleBadge.classList.add('hidden');
    els.eventToast.classList.add('hidden');
    els.bossAlert.classList.add('hidden');
    els.scene.classList.remove('danger');
    els.btnSubmit.disabled = true;
    els.btnModalSubmit.disabled = true;
    els.hint.textContent = mode === 'daily'
      ? ('每日同种 · ' + todayKey() + ' · 点摸鱼刷帖开一小局')
      : '撑过 15 天。别让绩效或心态归零，刷帖时记得及时收手。';
    pushFeed('工位开机', '日光灯嗡了一声，待办还在装死。');
    updateUi();
    drawScene(true);
  }

  function setSideOpen(open) {
    if (!els.app) return;
    els.app.classList.toggle('side-open', !!open);
    if (els.sideBackdrop) {
      if (open) els.sideBackdrop.removeAttribute('hidden');
      else els.sideBackdrop.setAttribute('hidden', '');
    }
    if (els.btnMenu) els.btnMenu.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  function gainTitle(name) {
    if (!name || state.titles.indexOf(name) >= 0) return;
    state.titles.push(name);
    progress.titles[name] = (progress.titles[name] || 0) + 1;
    persistProgress();
    els.titleBadge.textContent = '称号 · ' + name;
    els.titleBadge.classList.remove('hidden');
    clearTimeout(gainTitle._t);
    gainTitle._t = setTimeout(function () { els.titleBadge.classList.add('hidden'); }, 2200);
    sfxGood();
  }

  function pushLog(text) {
    state.log.unshift(text);
    if (state.log.length > 14) state.log.length = 14;
  }

  function pushFeed(tag, text) {
    feed.unshift({ tag: tag, text: text, t: Date.now() });
    if (feed.length > 8) feed.length = 8;
    if (state) state.feed = feed.slice();
    renderFeed();
  }

  function renderFeed() {
    if (!els.feedList) return;
    els.feedList.innerHTML = '';
    if (!feed.length) {
      var empty = document.createElement('li');
      empty.textContent = '还没有动静。先摸一下鱼。';
      els.feedList.appendChild(empty);
      return;
    }
    feed.forEach(function (item) {
      var li = document.createElement('li');
      li.innerHTML = '<em>' + escapeHtml(item.tag) + '</em>' + escapeHtml(item.text);
      els.feedList.appendChild(li);
    });
  }

  function floatText(text, kind) {
    if (!els.floatLayer) return;
    var el = document.createElement('div');
    el.className = 'floater ' + (kind || 'good');
    el.textContent = text;
    var n = els.floatLayer.childElementCount % 4;
    el.style.left = (n % 2 ? 72 : 28) + '%';
    el.style.top = (n > 1 ? 80 : 58) + '%';
    els.floatLayer.appendChild(el);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 950);
  }

  function applyDelta(perf, mood, cash, suspect) {
    state.perf = clamp(state.perf + (perf || 0), 0, 100);
    state.mood = clamp(state.mood + (mood || 0), 0, 100);
    state.cash = Math.max(0, Math.round(state.cash + (cash || 0)));
    state.suspect = clamp(state.suspect + (suspect || 0), 0, 100);
  }

  function maybeEvent(boost) {
    var chance = boost ? 0.72 : 0.38;
    if (state.rng() > chance) return null;
    return EVENTS[Math.floor(state.rng() * EVENTS.length)];
  }

  function showEvent(ev) {
    els.eventKicker.textContent = '职场插曲';
    els.eventTitle.textContent = ev.title;
    els.eventBody.textContent = ev.body;
    els.eventToast.classList.remove('hidden');
  }

  function checkEnding() {
    for (var i = 0; i < ENDINGS.length; i++) {
      if (ENDINGS[i].when(state)) return ENDINGS[i];
    }
    return null;
  }

  function finish(ending) {
    state.ended = true;
    state.endingId = ending.id;
    state.score = encodeScore(state.day, state.cash);
    state.won = true;
    fishSession = null;
    bossQte = null;
    els.bossAlert.classList.add('hidden');
    els.scene.classList.remove('danger');
    sfxEnd();
    if (mode === 'free' && state.score > (progress.bestFree || 0)) {
      progress.bestFree = state.score;
      persistProgress();
    }
    if (mode === 'daily') {
      var k = todayKey();
      if (!progress.bestDaily[k] || state.score > progress.bestDaily[k]) {
        progress.bestDaily[k] = state.score;
        persistProgress();
      }
    }
    els.modalKicker.textContent = ending.kicker;
    els.modalTitle.textContent = ending.title;
    els.modalSummary.textContent =
      ending.summary +
      ' · 撑过 ' + state.day + ' 个工作日 · 钱包 ' + state.cash +
      (state.bestCombo ? (' · 最高连击 ×' + state.bestCombo) : '') +
      (state.titles.length ? (' · 称号 ' + state.titles.join('、')) : '');
    els.btnModalPrimary.textContent = '再开一局';
    els.btnSubmit.disabled = false;
    els.btnModalSubmit.disabled = false;
    els.modalOverlay.classList.remove('hidden');
    updateUi();
    refreshBoard();
    if (autoSubmit) submitScore({ auto: true });
  }

  function endDayIfNeeded() {
    if (state.actsLeft > 0) return;
    state.day += 1;
    state.actsLeft = ACTS_PER_DAY;
    applyDelta(-1, 2, 18, -6);
    pushLog('第 ' + state.day + ' 天 · 新的工位日光灯亮了');
    pushFeed('新的一天', '日历翻页，雷达稍微冷静了一点。');
  }

  function afterActionSettle(opt) {
    opt = opt || {};
    var ending = checkEnding();
    if (ending) {
      updateUi();
      finish(ending);
      return;
    }
    var ev = maybeEvent(!!opt.forceEvent);
    if (ev) {
      applyDelta(ev.perf || 0, ev.mood || 0, ev.cash || 0, ev.suspect || 0);
      pushLog('事件 · ' + ev.title);
      pushFeed('插曲', ev.title);
      if (ev.titleGain) gainTitle(ev.titleGain);
      updateUi();
      drawScene(true);
      showEvent(ev);
      return;
    }
    endDayIfNeeded();
    ending = checkEnding();
    updateUi();
    if (ending) finish(ending);
  }

  function startFishSession() {
    if (!state || state.ended || busy()) return;
    if (state.actsLeft <= 0) return;
    sfxClick();
    state.actsLeft -= 1;
    anim.screenMode = 'fish';
    anim.fish = 1;
    anim.pulse = 1;
    fishSession = {
      active: true,
      taps: 0,
      goal: FISH_TAPS,
      moodGain: 0,
      cashGain: 0,
      post: FISH_POSTS[state.postIdx % FISH_POSTS.length]
    };
    state.postIdx += 1;
    pushLog('摸鱼刷帖 · 打开热帖标签');
    pushFeed('摸鱼局', fishSession.post);
    els.hint.textContent = '连点屏幕刷帖（' + fishSession.taps + '/' + fishSession.goal + '）。雷达越高，老板越容易来。';
    updateUi();
    drawScene(true);
  }

  function fishTap() {
    if (paused || !fishSession || !fishSession.active || !state || state.ended) return;
    if (bossQte && bossQte.active) return;
    sfxFish();
    var risk = nextRisk();
    fishSession.taps += 1;
    var comboBonus = Math.min(4, state.combo);
    var mood = 2 + Math.floor(state.rng() * 2) + (comboBonus > 1 ? 1 : 0);
    var cash = 2 + fishSession.taps + Math.floor(state.rng() * 4);
    var suspect = 7 + Math.floor(state.rng() * 5) + Math.floor(state.suspect / 25);
    applyDelta(-1, mood, 0, suspect);
    fishSession.moodGain += mood;
    fishSession.cashGain += cash;
    floatText('+' + mood + ' 心态', 'good');
    floatText('+' + cash + ' 红包', 'cash');
    anim.pulse = 1;
    anim.fish = 1;
    fishSession.post = FISH_POSTS[state.postIdx++ % FISH_POSTS.length];
    pushFeed('热帖', fishSession.post);
    els.hint.textContent = '刷帖中 ' + fishSession.taps + '/' + fishSession.goal + ' · 雷达 ' + Math.round(state.suspect);
    updateUi();
    drawScene(true);

    if (state.perf === 0) { finish(checkEnding()); return; }
    if (risk && state.rng() * 100 < risk) {
      triggerBoss();
      return;
    }
    if (fishSession.taps >= fishSession.goal) completeFishSession(true);
  }

  // Display the exact probability used on the next tap before rolling it.
  function nextRisk() {
    if (!fishSession || fishSession.taps < 2) return 0;
    return Math.min(90, Math.round(state.suspect * 0.62 + (fishSession.taps - 2) * 4));
  }

  function bankFish() {
    if (!fishSession || !fishSession.taps || bossQte || paused) return;
    var payout = fishSession.cashGain;
    applyDelta(0, 0, payout, -8);
    pushLog('主动收手 · 钱包 +' + payout + ' · 雷达 −8');
    pushFeed('已落袋', '红包 +' + payout + '，保留当前连击。');
    floatText('落袋 +' + payout, 'cash');
    if (nextRisk() >= 50) gainTitle('见好就收');
    els.hint.textContent = '收手落袋 +' + payout + '，雷达下降 8 点。';
    completeFishSession(false);
  }

  function completeFishSession(clean) {
    if (!fishSession) return;
    var moodGain = fishSession.moodGain;
    var cashGain = fishSession.cashGain;
    fishSession.active = false;
    fishSession = null;
    anim.screenMode = 'work';
    if (clean) {
      cashGain *= 2;
      applyDelta(0, 0, cashGain, 0);
      state.combo += 1;
      if (state.combo > state.bestCombo) state.bestCombo = state.combo;
      if (state.combo >= 3) gainTitle('连击摸鱼手');
      if (state.combo >= 5) gainTitle('雷达边缘舞者');
      var tip = '收网 · 心态 +' + moodGain + (cashGain ? (' · 零碎 +' + cashGain) : '') + ' · 连击 ×' + state.combo;
      pushLog(tip);
      pushFeed('收网', '连击 ×' + state.combo + '，装作什么都没发生。');
      floatText('翻倍落袋 +' + cashGain, 'cash');
      sfxGood();
      els.hint.textContent = '摸鱼局结束。雷达太高就先「正经干活」降温。';
    }
    afterActionSettle({ forceEvent: state.rng() < 0.28 });
  }

  function triggerBoss() {
    if (bossQte && bossQte.active) return;
    sfxBoss();
    els.scene.classList.add('danger');
    els.bossAlert.classList.remove('hidden');
    bossQte = {
      active: true,
      started: performance.now(),
      window: BOSS_WINDOW_MS - Math.min(450, state.combo * 40)
    };
    if (els.bossTimer) els.bossTimer.style.transform = 'scaleX(1)';
    els.hint.textContent = '老板巡视！立刻切屏装忙。';
    pushFeed('警报', '脚步声靠近工位。');
    updateUi();
  }

  function resolveBoss(success) {
    if (!bossQte || !bossQte.active) return;
    bossQte.active = false;
    bossQte = null;
    els.bossAlert.classList.add('hidden');
    els.scene.classList.remove('danger');
    if (success) {
      applyDelta(1, 1, 0, -18);
      floatText('装忙成功', 'good');
      pushLog('切屏装忙 · 老板看了两秒显示器');
      pushFeed('装忙', '工作页切回来得刚刚好。');
      gainTitle('切屏艺术家');
      sfxGood();
      if (fishSession && fishSession.active) {
        if (fishSession.taps >= fishSession.goal) { completeFishSession(true); return; }
        applyDelta(0, 0, 0, 6);
        els.hint.textContent = '惊魂未定，继续刷？雷达还在抖。';
        updateUi();
        drawScene(true);
        return;
      }
      afterActionSettle();
      return;
    }
    // fail
    state.combo = 0;
    applyDelta(-18, -16, -80, 12);
    floatText('被抓包', 'bad');
    floatText('-80 钱包', 'bad');
    pushLog('切屏太慢 · 老板看见了热帖');
    pushFeed('抓包', '红包清零，钱包 −80，绩效 −18。');
    els.hint.textContent = '慢了一拍！本轮红包清零。';
    gainTitle('屏幕证人');
    sfxBad();
    if (fishSession) {
      fishSession.active = false;
      fishSession = null;
    }
    anim.screenMode = 'work';
    if (state.perf <= 12 || state.cash < 200) {
      state.caughtHard = true;
    }
    afterActionSettle({ forceEvent: false });
    var ending = checkEnding();
    if (ending && !state.ended) finish(ending);
  }

  function doAction(actId) {
    if (!state || state.ended || busy()) return;
    if (actId === 'fish') {
      startFishSession();
      return;
    }
    var act = ACTIONS[actId];
    if (!act || state.actsLeft <= 0) return;
    sfxClick();
    state.actsLeft -= 1;
    applyDelta(act.perf, act.mood, act.cash, act.suspect);
    pushLog(act.name + ' · ' + act.tip);
    pushFeed(act.name, act.tip);
    if (act.perf > 0) floatText('+' + act.perf + ' 绩效', 'good');
    if (act.mood > 0) floatText('+' + act.mood + ' 心态', 'good');
    if (act.mood < 0) floatText(act.mood + ' 心态', 'bad');
    if (act.cash) floatText((act.cash > 0 ? '+' : '') + act.cash + ' 钱包', 'cash');
    if (act.suspect < 0) floatText('雷达降温', 'good');
    anim.pulse = 1;
    anim.screenMode = 'work';
    if (actId === 'work' && state.suspect < 25) gainTitle('表面员工');
    afterActionSettle({ forceEvent: actId === 'chat' });
  }

  function updateUi() {
    if (!state) return;
    var phase = PHASE_LABEL[Math.min(PHASE_LABEL.length - 1, ACTS_PER_DAY - state.actsLeft)] || '上午';
    els.meterDay.textContent = '第 ' + state.day + ' 天 · ' + phase;
    els.meterActs.textContent = '精力 ' + state.actsLeft + '/' + ACTS_PER_DAY;
    if (els.meterCombo) {
      if (state.combo > 0) {
        els.meterCombo.textContent = '连击 ×' + state.combo;
        els.meterCombo.classList.remove('hidden');
      } else {
        els.meterCombo.classList.add('hidden');
      }
    }
    els.statPerf.textContent = String(Math.round(state.perf));
    els.statMood.textContent = String(Math.round(state.mood));
    els.statCash.textContent = String(Math.round(state.cash));
    els.barPerf.style.width = state.perf + '%';
    els.barMood.style.width = state.mood + '%';
    els.barCash.style.width = clamp(state.cash / 40, 0, 100) + '%';
    els.barPerf.style.background = state.perf < 28 ? 'var(--danger)' : 'var(--accent)';
    els.barMood.style.background = state.mood < 28 ? 'var(--danger)' : 'var(--warm)';
    if (els.barSuspect) els.barSuspect.style.width = state.suspect + '%';

    var playing = !!fishSession;
    var risk = nextRisk();
    els.shift.classList.toggle('hidden', !playing);
    els.scene.classList.toggle('fishing', playing);
    document.querySelector('.action-dock').classList.toggle('hidden', playing);
    els.forecast.textContent = playing ? '下一帖巡视 ' + risk + '%' : state.suspect + ' / 100';
    els.forecast.classList.toggle('high', playing && risk >= 45);
    if (playing) {
      document.getElementById('pot').textContent = '待领红包  ¥' + fishSession.cashGain;
      document.getElementById('pages').textContent = fishSession.taps + '/8 帖 · 刷满翻倍';
      els.bank.disabled = !fishSession.taps || !!bossQte;
      els.scroll.disabled = !!bossQte;
      els.scroll.textContent = risk ? '再刷一帖  ' + risk + '% 风险' : '放心刷帖';
    }
    els.btnMenu.disabled = playing;
    document.querySelectorAll('.act-btn').forEach(function (btn) {
      btn.disabled = state.ended || busy() || state.actsLeft <= 0;
    });

    els.btnFree.classList.toggle('active', mode === 'free');
    els.btnDaily.classList.toggle('active', mode === 'daily');
    els.modeDesc.textContent = mode === 'daily'
      ? ('每日同种 · ' + todayKey() + ' · 摸鱼局 + 老板雷达')
      : '刷满 8 帖红包翻倍，提前收手保住红包。巡视时及时切屏。';
    els.btnSound.setAttribute('aria-pressed', soundOn && !platformMuted ? 'true' : 'false');
    els.btnSound.textContent = platformMuted ? '静音' : (soundOn ? '音效' : '音效关');
    els.btnAutoSubmit.classList.toggle('active', autoSubmit);
    els.btnAutoSubmit.setAttribute('aria-pressed', autoSubmit ? 'true' : 'false');

    els.logList.innerHTML = '';
    state.log.forEach(function (line) {
      var li = document.createElement('li');
      li.textContent = line;
      els.logList.appendChild(li);
    });
    if (!state.log.length) {
      var empty = document.createElement('li');
      empty.textContent = '还没有日志。先点「摸鱼刷帖」。';
      els.logList.appendChild(empty);
    }

    els.titleWall.innerHTML = '';
    var names = Object.keys(progress.titles || {});
    if (!names.length && !state.titles.length) {
      var tip = document.createElement('span');
      tip.textContent = '尚无称号';
      tip.style.opacity = '0.6';
      els.titleWall.appendChild(tip);
    } else {
      var seen = {};
      state.titles.concat(names).forEach(function (n) {
        if (seen[n]) return;
        seen[n] = 1;
        var s = document.createElement('span');
        s.textContent = n;
        els.titleWall.appendChild(s);
      });
    }
    renderFeed();
  }

  // A desk-sized diorama. Draw distant layers first, then the moving props.
  function drawScene() {
    if (!state) return;
    var g = ctx, t = anim.t, dusk = state.actsLeft <= 3, night = state.actsLeft <= 1;
    var ink = '#27243c', teal = '#307477', cream = '#ffe2ae', peach = '#ff9266';
    function rect(x,y,w,h,c,r) {
      g.fillStyle = c;
      if (r) { roundRect(g,x,y,w,h,r); g.fill(); } else g.fillRect(x,y,w,h);
    }
    function oval(x,y,w,h,c) {
      g.fillStyle=c; g.beginPath(); g.ellipse(x,y,w,h,0,0,Math.PI*2); g.fill();
    }
    function line(x,y,u,v,c,w) {
      g.strokeStyle=c; g.lineWidth=w; g.beginPath(); g.moveTo(x,y); g.lineTo(u,v); g.stroke();
    }
    function label(str,x,y,size,c,align) {
      g.font='bold '+size+'px "PingFang SC", monospace'; g.textAlign=align || 'left'; g.fillStyle=c; g.fillText(str,x,y);
    }
    var sky = g.createLinearGradient(0,0,0,282);
    sky.addColorStop(0,night?'#32365a':dusk?'#ab7199':'#6abdc2');
    sky.addColorStop(.8,night?'#985f8c':dusk?'#ffb379':'#ffe6b0');
    rect(0,0,840,470,sky);
    var sx = night ? 692 : dusk ? 720 : 135, sy = dusk && !night ? 134 : 67;
    oval(sx,sy,60,60,'#ffe1aa44'); oval(sx,sy,43,43,'#fff2be');
    if (night) oval(sx-16,sy-10,40,40,'#54476b');
    for (var i=0;i<9;i++) {
      var x = (i*147 + t*4)%1040-140, y = 20 + i%4*27;
      rect(x,y,94,6,'#fff2d455',3); rect(x+12,y-7,54,8,'#fff2d455',3);
    }
    for (var layer=0;layer<2;layer++) {
      for (i=0;i<19;i++) {
        x = 49*i-22+layer*17; y = 100 + (i*79+21*layer)%83+layer*48;
        var tone = layer ? (night?'#443858':'#62617b') : (night?'#675079':'#938098');
        rect(x,y,47,300-y,tone); rect(x+3,y,4,300-y,'#ffd4a544');
        if (i%3===0) { rect(x+8,y-10,26,12,tone); rect(x+16,y-37,3,31,tone); }
        for(var row=0;row<6;row++) for(var k=0;k<3;k++) {
          rect(x+10+11*k,y+8+15*row,6,8,(i+row*3+k)%5< (night?3:1)?'#ffd389':'#382d4d55');
        }
      }
    }
    // Blinds, window frame, pinned notes.
    for(i=0;i<4;i++) {
      rect(i*260+22,0,16,278,ink); rect(i*260+23,0,4,278,'#65445e');
      rect(0,16*i-8,840,10,'#332d4ce0'); rect(0,16*i,840,3,'#ab6868');
    }
    rect(0,240,840,48,ink); rect(0,240,840,7,'#e79671'); rect(0,248,840,12,'#81536a');
    rect(0,283,840,187,'#b36958'); rect(0,285,840,163,'#dd9064');
    for(i=0;i<4;i++) {
      rect(0,293+46*i,840,2,'#a45751');
      for(k=0;k<8;k++) rect((k*127+i*81)%840,300+46*i+k*3,62,2,'#ffbf784f');
    }
    // CRT and deep case.
    oval(426,372,230,24,'#753e4f88');
    rect(292,304,270,68,ink,11); rect(297,308,260,58,'#bf8068',9); rect(310,349,223,8,ink);
    rect(194,56,454,284,ink,22); rect(201,63,440,268,'#bc806c',18);
    rect(201,63,429,253,'#ffda9c',17); rect(211,66,410,6,'#fff2cd',3);
    rect(220,81,390,211,'#ae705e',15); rect(228,89,376,200,ink,14);
    rect(236,96,360,184,fishSession?'#274757':'#235058',11);
    rect(529,297,18,7,ink,2); rect(559,296,26,9,teal,3); rect(564,298,17,4,'#8bf5ac');
    for(i=0;i<10;i++) rect(231+i*9,297,5,9,'#ad6d58',2);
    if (fishSession) {
      label('热帖  /  '+Math.min(fishSession.goal,fishSession.taps+1),255,131,21,'#6ae4bf');
      var title=fishSession.post.split('：')[1] || fishSession.post;
      label(title.slice(0,11),254,173,26,cream);
      label(title.slice(11),254,209,26,cream);
      for(i=0;i<8;i++) rect(256+i*41,242,33,13,i<fishSession.taps?'#ffb361':'#132d3a',3);
    } else {
      label('工位 '+String(state.day).padStart(2,'0')+'  /  待办',258,133,22,'#9ae6ce');
      var tasks=['回邮件','改方案','准时下班'];
      tasks.forEach(function(txt,j) {
        rect(258,157+34*j,19,19,'#9ae6ce');rect(261,160+34*j,13,13,'#235058');
        if (5-state.actsLeft>j) rect(263,162+34*j,9,9,'#ffc16e');
        label(txt,289,174+34*j,20,cream);
      });
      // Pixel goldfish screen saver.
      var fish=['     oo     ','    oooo  oo','  oyyyyoo oo',' oyyyooyyooo',' oyooyyyyyoo',' oy##yoyyo o','  oyyyyyo  o','   ooooo    ','      oo    '];
      fish.forEach(function(row,j){ Array.from(row).forEach(function(c,k) {
        if(c!==' ') rect(435+k*10,141+10*j+Math.round(Math.sin(t*2)*8),10,10,({o:'#f78050',y:'#ffcf72','#':ink})[c]);
      }); });
      for(i=0;i<4;i++) oval(421+Math.sin(t*2+i)*9,240-(35*i+t*24)%118,i+2,i+2,'#aef4df99');
    }
    for(i=0;i<36;i++) rect(241,99+i*5,350,1,'#09173030');
    rect(615,285,62,58,'#904352');rect(610,280,62,58,'#ffe577');
    label('周五!',616,312,18,'#83455a');rect(619,317,42,3,'#bd7656');rect(625,275,29,10,'#ffeec4b0');
    // Books and succulent with individually tilted leaves.
    for(i=0;i<3;i++) {
      x=22+i%2*14; y=337-i*28;
      rect(x,y,145,31,ink,4);rect(x+4,y+4,137,22,[teal,'#9b5361','#eda75c'][i],3);
      rect(x+19,y+9,6,13,cream);rect(x+32,y+9,58,4,cream);
    }
    for(i=0;i<7;i++) {
      g.save(); g.translate(112,225);g.rotate((i-3)*.49+.03*Math.sin(t+i));
      oval(0,-49,19,53,ink);oval(0,-49,15,48,i%2?'#377c6b':'#5eab75');rect(-2,-91,3,86,'#a3d283');g.restore();
    }
    rect(64,211,100,69,ink,11);rect(70,215,88,59,peach,8);
    rect(56,207,115,23,ink,7);rect(62,211,103,13,cream,3);
    rect(77,230,14,41,'#ffb37c');rect(128,230,28,41,'#ad5054');
    // Desk lamp.
    line(746,312,789,219,ink,18);line(789,219,699,115,ink,18);
    line(745,310,788,217,peach,7);line(787,219,698,115,peach,7);
    oval(788,219,15,15,ink);oval(788,219,9,9,cream);
    oval(741,314,63,15,ink);oval(741,309,54,11,'#ec8051');
    g.save();g.translate(681,128);g.rotate(.55);
    rect(-46,-29,92,59,ink,24);rect(-40,-24,80,52,'#eb6545',20);
    rect(-55,7,110,24,ink,8);rect(-49,13,98,12,peach,4);oval(0,34,22,8,'#ffec91');g.restore();
    var glow=g.createRadialGradient(663,161,2,663,161,135);
    glow.addColorStop(0,'#fff19999');glow.addColorStop(1,'#ffc47900');rect(520,22,285,285,glow);
    // Steam curls and enamel coffee cup.
    for(i=0;i<3;i++) for(k=0;k<18;k++) {
      y=(k*4+t*20)%72;
      oval(702+19*i+Math.sin(y/14+t+i)*4,333-y,3,4,'rgba(255,244,214,'+(.45-y/160)+')');
    }
    oval(722,422,78,14,'#86455780');oval(774,378,29,29,ink);oval(774,378,23,23,cream);oval(774,378,14,14,'#c87559');
    rect(675,337,96,86,ink,16);rect(681,341,84,76,'#ffdb9d',14);
    oval(723,342,48,13,ink);oval(723,342,43,10,cream);oval(723,344,36,7,'#64333c');
    label('休',708,398,31,'#c64c43');
    // Keyboard and mouse.
    rect(222,378,352,75,ink,9);rect(228,383,340,60,'#ecc895',6);
    for(i=0;i<3;i++) for(k=0;k<13;k++) {
      rect(236+25*k,388+i*14,22,11,ink,2);rect(236+25*k,388+i*14,21,8,k===12 || !k?teal:'#99575e',2);
    }
    rect(312,430,160,9,ink,3);oval(617,416,27,35,ink);oval(617,414,22,30,cream);rect(614,390,6,16,ink,2);
    if (fishSession && nextRisk()>=35) {
      var look = Math.sin(t*2)*7;
      oval(82,104,52,29,ink);oval(82,104,42,20,cream);oval(82+look,104,14,18,'#c83e40');
      rect(80+look,92,6,25,ink);
    }
  }
  function roundRect(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }

  function loop(ts) {
    if (!paused && (bossQte || ts - anim.t * 1000 >= 32)) {
      anim.t = ts * 0.001;
      if (anim.pulse > 0) anim.pulse = Math.max(0, anim.pulse - 0.04);
      if (anim.fish > 0) anim.fish = Math.max(0, anim.fish - 0.02);
      if (bossQte && bossQte.active) {
        var p = 1 - (ts - bossQte.started) / bossQte.window;
        if (els.bossTimer) els.bossTimer.style.transform = 'scaleX(' + clamp(p, 0, 1) + ')';
        if (p <= 0) resolveBoss(false);
      }
      drawScene(false);
    }
    requestAnimationFrame(loop);
  }

  async function persistProgress() {
    progress.settings = { soundOn: soundOn, autoSubmit: autoSubmit };
    try { await sdk.storage.set(SAVE_KEY, progress); } catch (_) {}
  }

  async function loadProgress() {
    try {
      var saved = await sdk.storage.get(SAVE_KEY);
      if (!saved || typeof saved !== 'object') return;
      progress.bestFree = Number(saved.bestFree) || 0;
      progress.bestDaily = saved.bestDaily || {};
      progress.titles = saved.titles || {};
      if (saved.settings) {
        soundOn = saved.settings.soundOn !== false;
        autoSubmit = !!saved.settings.autoSubmit;
      }
    } catch (_) {}
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function renderBoard(items, mineLabel) {
    els.boardList.innerHTML = '';
    if (!items || !items.length) {
      var li = document.createElement('li');
      li.textContent = '暂无成绩';
      els.boardList.appendChild(li);
    } else {
      items.forEach(function (it) {
        var row = document.createElement('li');
        row.innerHTML = '<strong>' + escapeHtml(String(it.rank || '')) + '. ' +
          escapeHtml(it.displayName || '社友') + '</strong> · ' +
          escapeHtml(formatScore(it.score));
        if (it.isMe) row.style.borderColor = 'rgba(47,191,167,0.55)';
        els.boardList.appendChild(row);
      });
    }
    els.boardMine.textContent = mineLabel || '';
  }

  async function refreshBoard() {
    els.boardMeta.textContent = mode === 'daily'
      ? ('每日榜 · ' + todayKey() + ' · 工作日优先')
      : '自由榜 · 工作日优先，再比钱包';
    try {
      var list = await sdk.scores.list({ boardId: currentBoardId(), verified: false, limit: 10 });
      var items = (list && list.items) || list || [];
      renderBoard(items.map(function (it, i) {
        return {
          rank: it.rank || (i + 1),
          displayName: it.displayName || it.name || '社友',
          score: it.score,
          isMe: !!it.isMe
        };
      }));
    } catch (_) {
      var local = mode === 'daily' ? (progress.bestDaily[todayKey()] || 0) : (progress.bestFree || 0);
      renderBoard(local ? [{ rank: 1, displayName: '我（本地）', score: local, isMe: true }] : [], local ? '本地预览最佳' : '结束后可提交');
      els.boardMeta.textContent = '本地预览榜（上线后为社区公开榜）';
    }
  }

  async function submitScore(options) {
    options = options || {};
    if (!state || !state.won || state.submitted) return;
    els.btnSubmit.disabled = true;
    els.btnModalSubmit.disabled = true;
    try {
      var me = await sdk.scores.me();
      if (!me.loggedIn) {
        els.hint.textContent = options.auto ? '自动提交跳过：未登录' : '请先登录再提交公开榜';
        els.btnSubmit.disabled = false;
        els.btnModalSubmit.disabled = false;
        return;
      }
      await sdk.scores.submit({ boardId: currentBoardId(), score: state.score });
      state.submitted = true;
      els.hint.textContent = options.auto ? '已自动提交成绩' : '成绩已提交！';
      await refreshBoard();
    } catch (_) {
      els.hint.textContent = '公开提交暂不可用，已记录本地最佳';
      await refreshBoard();
    }
  }

  function switchMode(next) {
    if (mode === next) return;
    mode = next;
    initGame();
    refreshBoard();
  }

  document.querySelectorAll('.act-btn').forEach(function (btn) {
    btn.addEventListener('click', function () { doAction(btn.dataset.act); });
  });
  document.getElementById('btnClose').addEventListener('click', function () { setSideOpen(false); });
  els.bank.addEventListener('click', bankFish);
  els.scroll.addEventListener('click', fishTap);
  els.board.addEventListener('pointerdown', function (e) {
    if (fishSession && fishSession.active) {
      e.preventDefault();
      fishTap();
    }
  });
  els.btnBossHide.addEventListener('click', function () { resolveBoss(true); });
  els.btnEventOk.addEventListener('click', function () {
    els.eventToast.classList.add('hidden');
    if (!state || state.ended) return;
    var ending = checkEnding();
    if (ending) { finish(ending); return; }
    endDayIfNeeded();
    ending = checkEnding();
    updateUi();
    if (ending) finish(ending);
  });
  els.btnFree.addEventListener('click', function () { switchMode('free'); });
  els.btnDaily.addEventListener('click', function () { switchMode('daily'); });
  els.btnRestart.addEventListener('click', initGame);
  els.btnModalPrimary.addEventListener('click', initGame);
  els.btnModalRetry.addEventListener('click', initGame);
  els.btnSubmit.addEventListener('click', function () { submitScore(); });
  els.btnModalSubmit.addEventListener('click', function () { submitScore(); });
  els.btnRefreshBoard.addEventListener('click', refreshBoard);
  els.btnTutorial.addEventListener('click', function () {
    sdk.ui.showTutorial().catch(function () {
      setSideOpen(false);
      els.hint.textContent = '前两帖安全。每帖消耗 1 绩效，收手可领红包，刷满 8 帖翻倍。遇巡视及时切屏，否则丢红包和 80 元。';
    });
  });
  els.btnSound.addEventListener('click', function () {
    if (platformMuted) {
      els.hint.textContent = '本次为平台静音进入，请关闭后重新打开并选择「开启声音」';
      return;
    }
    soundOn = !soundOn;
    persistProgress();
    updateUi();
  });
  els.btnAutoSubmit.addEventListener('click', function () {
    autoSubmit = !autoSubmit;
    persistProgress();
    updateUi();
  });
  if (els.btnMenu) {
    els.btnMenu.addEventListener('click', function () {
      setSideOpen(!(els.app && els.app.classList.contains('side-open')));
    });
  }
  if (els.sideBackdrop) els.sideBackdrop.addEventListener('click', function () { setSideOpen(false); });

  function layoutCanvas() {
    var wrap = els.board.parentElement;
    var rect = wrap.getBoundingClientRect();
    var W = 840, H = 470;
    var scale = Math.min(Math.max(120, rect.width) / W, Math.max(120, rect.height) / H);
    scale = Math.max(0.25, scale);
    var dpr = Math.max(1 / scale, Math.min(window.devicePixelRatio || 1, 2.5));
    var cssW = Math.floor(W * scale);
    var cssH = Math.floor(H * scale);
    els.board.style.width = cssW + 'px';
    els.board.style.height = cssH + 'px';
    els.board.width = Math.round(cssW * dpr);
    els.board.height = Math.round(cssH * dpr);
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
    drawScene(true);
  }

  try {
    var context = await sdk.ready();
    document.documentElement.dataset.theme = (context && context.theme) || 'dark';
    sdk.on('themechange', function (theme) {
      document.documentElement.dataset.theme = theme;
      drawScene(true);
    });
    var pauseAt = 0, platformPaused = false;
    function syncPause() {
      var next = platformPaused || document.hidden;
      if (next === paused) return;
      paused = next;
      if (paused) pauseAt = performance.now();
      else if (bossQte) bossQte.started += performance.now() - pauseAt;
    }
    sdk.on('pause', function () { platformPaused = true; syncPause(); });
    sdk.on('resume', function () { platformPaused = false; syncPause(); });
    document.addEventListener('visibilitychange', syncPause);
    if (sdk.ui && sdk.ui.onViewportChange) sdk.ui.onViewportChange(layoutCanvas);
    else window.addEventListener('resize', layoutCanvas);

    await loadProgress();
    try {
      if (sdk.audio && sdk.audio.getPreference) {
        var pref = await sdk.audio.getPreference();
        platformMuted = pref === 'muted';
        if (platformMuted) soundOn = false;
      }
    } catch (_) {}

    setSideOpen(false);
    layoutCanvas();
    initGame();
    refreshBoard();
    clearInterval(pollTimer);
    pollTimer = setInterval(refreshBoard, POLL_MS);
    requestAnimationFrame(loop);
    setTimeout(layoutCanvas, 50);
  } catch (err) {
    console.error(err);
    if (els.hint) els.hint.textContent = '初始化异常，请刷新重试。';
  }
})();
