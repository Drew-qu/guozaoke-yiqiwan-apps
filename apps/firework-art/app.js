(async function () {
  'use strict';

  var SAVE_KEY = 'gzk.fireworkart.v1';
  var LOCAL_BAK_KEY = 'gzk.fireworkart.v1.bak';
  var BOARD_FREE = 'firework-art-free';
  var BOARD_DAILY_PREFIX = 'firework-art-daily-';
  var DAILY_MAX_RUNS = 3;
  var FEST_DURATION_SEC = 45;

  var SHELLS = [
    { id: 'peony',    name: '经典牡丹', cost: 0,   palette: ['#ff7b9c', '#ffd166', '#ffffff'] },
    { id: 'willow',   name: '金丝垂柳', cost: 120, palette: ['#ffe38a', '#f7b249', '#fff4d1'] },
    { id: 'ring',     name: '双环星芒', cost: 260, palette: ['#48cae4', '#b48eff', '#ff8fb1'] },
    { id: 'heart',    name: '心动告白', cost: 420, palette: ['#ff5d8f', '#ff9ebb', '#ffe5ec'] },
    { id: 'neon_gal', name: '极光幻彩', cost: 680, palette: ['#58ffd9', '#ff4d94', '#7b68ff'] }
  ];

  var SKYLINES = [
    { id: 'bridge', name: '长江大桥', cost: 0 },
    { id: 'sakura', name: '磨山夜樱', cost: 180 },
    { id: 'hankou', name: '汉口江滩', cost: 380 },
    { id: 'aurora', name: '晴川极光', cost: 650 }
  ];

  var MODE_DESCS = {
    free_draw:  '画一笔放一朵！在夜空任意拖拽画图案或点击发射，点「拍明信片」即可保存江城留念卡。',
    fest_free:  '45 秒烟花祭挑战！等升空引信进入空中光环时精准点爆或划过引爆，连击满热力触发终章齐放！',
    fest_daily: '每日同种烟花祭（每天限 3 次）：当天全站所有玩家面对完全一致的升空引信节奏，冲刺日榜！'
  };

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
    sparkPill: document.getElementById('sparkPill'),
    dailyLimitPill: document.getElementById('dailyLimitPill'),
    btnSound: document.getElementById('btnSound'),
    btnHelp: document.getElementById('btnHelp'),
    skyCanvas: document.getElementById('skyCanvas'),
    modeBadge: document.getElementById('modeBadge'),
    comboBadge: document.getElementById('comboBadge'),
    festTimerPill: document.getElementById('festTimerPill'),
    feverWrap: document.getElementById('feverWrap'),
    feverFill: document.getElementById('feverFill'),
    festResult: document.getElementById('festResult'),
    frKicker: document.getElementById('frKicker'),
    frTitle: document.getElementById('frTitle'),
    frSummary: document.getElementById('frSummary'),
    btnSubmitScore: document.getElementById('btnSubmitScore'),
    btnRetryFest: document.getElementById('btnRetryFest'),
    btnBackFree: document.getElementById('btnBackFree'),
    btnBurstShow: document.getElementById('btnBurstShow'),
    btnSnapshot: document.getElementById('btnSnapshot'),
    btnClearSky: document.getElementById('btnClearSky'),
    btnStartFest: document.getElementById('btnStartFest'),
    unlockStat: document.getElementById('unlockStat'),
    modeDesc: document.getElementById('modeDesc'),
    shellGrid: document.getElementById('shellGrid'),
    skylineGrid: document.getElementById('skylineGrid'),
    btnRefreshBoard: document.getElementById('btnRefreshBoard'),
    boardMeta: document.getElementById('boardMeta'),
    boardList: document.getElementById('boardList'),
    boardMine: document.getElementById('boardMine'),
    snapModal: document.getElementById('snapModal'),
    snapImg: document.getElementById('snapImg'),
    btnCloseSnap: document.getElementById('btnCloseSnap'),
    infoModal: document.getElementById('infoModal'),
    imKicker: document.getElementById('imKicker'),
    imTitle: document.getElementById('imTitle'),
    imBody: document.getElementById('imBody'),
    btnImOk: document.getElementById('btnImOk')
  };

  var river = makeRiver(els.skyCanvas, mulberry32);
  var tracks = [];
  var schedule = [];
  var intro = true;
  var nextBloom = 3;
  var pointer = null;
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hitLabels = [];
  var sprites = {};
  var actNames = ['序 · 点灯', '承 · 双生', '终 · 流星'];
  var actTips = ['等光点进入金圈，再轻点或划过。', '沿虚线一笔划过双环，两朵都点亮可得 150 分。', '节奏加快，连续点亮光圈积攒双倍热力。'];
  var soundOn = true;
  var platformMuted = false;
  var paused = false;
  var audioCtx = null;

  var mode = 'free_draw'; // 'free_draw' | 'fest_free' | 'fest_daily'
  var progress = {
    sparks: 60,
    unlockedShells: { peony: true },
    unlockedSkylines: { bridge: true },
    shell: 'peony',
    skyline: 'bridge',
    dailyRuns: {},
    bestFree: 0,
    bestDaily: {}
  };

  var rockets = [];
  var particles = [];
  var targets = [];
  var brushPts = [];
  var drawing = false;
  var animT = 0;
  var lastFrameMs = 0;
  var fest = null;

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

  function sfxLaunch() {
    var ac = ensureAudio();
    if (!ac) return;
    try {
      var t0 = ac.currentTime;
      var o = ac.createOscillator();
      var g = ac.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(240, t0);
      o.frequency.exponentialRampToValueAtTime(760, t0 + 0.24);
      g.gain.setValueAtTime(0.028, t0);
      g.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.25);
      o.connect(g); g.connect(ac.destination);
      o.start(t0); o.stop(t0 + 0.25);
    } catch (_) {}
  }

  function sfxBoom(heavy) {
    var ac = ensureAudio();
    if (!ac) return;
    try {
      var t0 = ac.currentTime;
      var o = ac.createOscillator();
      var g = ac.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(heavy ? 150 : 210, t0);
      o.frequency.exponentialRampToValueAtTime(42, t0 + (heavy ? 0.26 : 0.16));
      g.gain.setValueAtTime(heavy ? 0.065 : 0.045, t0);
      g.gain.exponentialRampToValueAtTime(0.0008, t0 + (heavy ? 0.28 : 0.18));
      o.connect(g); g.connect(ac.destination);
      o.start(t0); o.stop(t0 + (heavy ? 0.28 : 0.18));
    } catch (_) {}
  }

  function getShell(id) {
    for (var i = 0; i < SHELLS.length; i++) if (SHELLS[i].id === id) return SHELLS[i];
    return SHELLS[0];
  }

  function getSkyline(id) {
    for (var i = 0; i < SKYLINES.length; i++) if (SKYLINES[i].id === id) return SKYLINES[i];
    return SKYLINES[0];
  }

  function remainingDailyRuns() {
    return Math.max(0, DAILY_MAX_RUNS - (Number(progress.dailyRuns[todayKey()]) || 0));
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
      sparks: 60,
      unlockedShells: { peony: true },
      unlockedSkylines: { bridge: true },
      shell: 'peony',
      skyline: 'bridge',
      dailyRuns: {},
      bestFree: 0,
      bestDaily: {}
    };
    [a, b].forEach(function (src) {
      if (!src) return;
      out.sparks = Math.max(0, Number(src.sparks) || 0);
      Object.keys(src.unlockedShells || {}).forEach(function (k) { if (src.unlockedShells[k]) out.unlockedShells[k] = true; });
      Object.keys(src.unlockedSkylines || {}).forEach(function (k) { if (src.unlockedSkylines[k]) out.unlockedSkylines[k] = true; });
      Object.keys(src.dailyRuns || {}).forEach(function (k) { out.dailyRuns[k] = Math.max(out.dailyRuns[k] || 0, Number(src.dailyRuns[k]) || 0); });
      Object.keys(src.bestDaily || {}).forEach(function (k) { out.bestDaily[k] = Math.max(out.bestDaily[k] || 0, Number(src.bestDaily[k]) || 0); });
      out.bestFree = Math.max(out.bestFree, Number(src.bestFree) || 0);
      if (src.shell && out.unlockedShells[src.shell]) out.shell = src.shell;
      if (src.skyline && out.unlockedSkylines[src.skyline]) out.skyline = src.skyline;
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
    prog.sparks = Math.max(0, Number(chosen.progress.sparks) || 0);
    prog.shell = chosen.progress.shell || 'peony';
    prog.skyline = chosen.progress.skyline || 'bridge';
    chosen.progress = prog;
    return chosen;
  }

  function saveState() {
    var payload = {
      progress: progress,
      soundOn: soundOn,
      savedAt: Date.now()
    };
    try { localStorage.setItem(LOCAL_BAK_KEY, JSON.stringify(payload)); } catch (_) {}
    try { Promise.resolve(sdk.storage.set(SAVE_KEY, payload)).catch(function () {}); } catch (_) {}
  }

  // Firework Particle Emitters
  function spawnBloom(x, y, shellId, scale) {
    var sh = getShell(shellId || progress.shell);
    var pal = sh.palette;
    var sc = scale || 1.0;
    var count = sh.id === 'willow' ? 92 : (sh.id === 'ring' ? 96 : 128);

    if (sh.id === 'heart') {
      for (var h = 0; h < 42; h++) {
        var t = (h / 42) * Math.PI * 2;
        var hx = 16 * Math.pow(Math.sin(t), 3);
        var hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        particles.push({
          x: x, y: y,
          vx: hx * 7.2 * sc,
          vy: hy * 7.2 * sc,
          life: 1.0,
          decay: 0.68,
          grav: 38,
          col: pal[h % pal.length],
          size: 2.1 * sc,
          drag: 0.979
        });
      }
    } else if (sh.id === 'ring') {
      for (var r = 0; r < count; r++) {
        var a = (r / count) * Math.PI * 2;
        var spd = (r % 2 === 0 ? 155 : 92) * sc;
        particles.push({
          x: x, y: y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          life: 1.0,
          decay: 0.72,
          grav: 52,
          col: pal[r % pal.length],
          size: (r % 2 === 0 ? 2.9 : 2.1) * sc,
          drag: 0.979
        });
      }
    } else {
      for (var i = 0; i < count; i++) {
        var ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
        var sp = (sh.id === 'willow' ? (75 + Math.random() * 85) : (60 + Math.random() * 130)) * sc;
        particles.push({
          x: x, y: y,
          vx: Math.cos(ang) * sp,
          vy: Math.sin(ang) * sp,
          life: 1.0,
          decay: sh.id === 'willow' ? 0.45 : 0.74,
          grav: sh.id === 'willow' ? 92 : 64,
          col: pal[i % pal.length],
          size: (1.2 + Math.random() * 1.4) * sc,
          drag: sh.id === 'willow' ? 0.985 : 0.977
        });
      }
    }
    if (particles.length > 1600) particles.splice(0, particles.length - 1600);
    if (!intro && sc > .6) sfxBoom(sc >= 1.1);
  }

  function emitStroke(track, together) {
    var sh = getShell(track.id);
    var pts = track.pts;
    if (pts.length <= 2) {
      var p = pts[0];
      if (together) spawnBloom(p.x, p.y, sh.id, 1);
      else {
        rockets.push({ x:p.x+18, y:380, tx:p.x, ty:p.y, shellId:sh.id, col:sh.palette[0] });
        sfxLaunch();
      }
      return;
    }
    // Sketches keep their actual path; scatter small glitter along its contour.
    for (var i = 0; i < pts.length; i++) {
      for (var j = 0; j < 8; j++) {
        var a = Math.random() * Math.PI * 2;
        var v = j === 0 ? 1 : 4 + 32 * Math.random();
        particles.push({x:pts[i].x, y:pts[i].y, vx:Math.cos(a)*v, vy:Math.sin(a)*v-8,
          grav:22, col:sh.palette[j%3], life:1, decay:.5+Math.random()*.32, drag:.97, size:j===0?2:1.2});
      }
    }
    if (particles.length > 1600) particles.splice(0, particles.length - 1600);
    sfxBoom(false);
  }

  function paintTracks() {
    var host = document.getElementById('tracks');
    host.replaceChildren();
    for (var i=0;i<4;i++){
      var slot=document.createElement('span');
      var track=tracks[i];
      if(!track) slot.textContent='0'+(i+1);
      else {
        slot.className='filled';
        var canvas=document.createElement('canvas');
        canvas.width=126; canvas.height=80;
        var c=canvas.getContext('2d');
        track.pts.forEach(function (p,j) {
          c.fillStyle=getShell(track.id).palette[j%3];
          c.beginPath();c.arc(3+p.x/7,5+p.y/5,track.pts.length<3?6:2,0,Math.PI*2);c.fill();
        });
        slot.appendChild(canvas);
      }
      host.appendChild(slot);
    }
    document.getElementById('playTrack').disabled=!tracks.length;
    document.getElementById('syncTrack').disabled=!tracks.length;
  }

  function spawnStrokeFirework(pts) {
    if (!pts.length) return;
    intro = false;
    var track = { id:progress.shell, pts:pts.map(function (p) {
      return {x:Math.min(838,Math.max(2,p.x)), y:Math.min(345,Math.max(25,p.y))};
    }) };
    tracks.push(track);
    if(tracks.length>4) tracks.shift();
    paintTracks();
    emitStroke(track);
    progress.sparks += 2;
    saveState();
    els.sparkPill.textContent = '✦ ' + progress.sparks;
  }

  function launchShowcaseShow() {
    [145,340,545,692].forEach(function(x,i){
      var sh=getShell([progress.shell,'willow','ring','heart'][i]);
      rockets.push({x:x+(i%2?22:-12),y:380+i*48,tx:x,ty:[171,103,193,128][i],shellId:sh.id,col:sh.palette[0]});
    });
    if (!intro) sfxLaunch();
  }

  function cue(together) {
    schedule = tracks.map(function (track,i) {
      return {track:track, delay:together?0:i*.63, together:together};
    });
    particles=[];rockets=[];
  }
  document.getElementById('playTrack').onclick=function(){ cue(false); };
  document.getElementById('syncTrack').onclick=function(){ cue(true); };

  // Festival Mode Engine
  function startFestival(festMode) {
    if (festMode === 'fest_daily' && remainingDailyRuns() <= 0) {
      els.imKicker.textContent = '今日次数已满';
      els.imTitle.textContent = '每日同种烟花祭 (3/3)';
      els.imBody.textContent = '今日 3 次「每日同种」冲分次数已用完！可以玩「烟花祭挑战」无限刷星火，或者明天再来冲日榜。';
      els.infoModal.classList.remove('hidden');
      return false;
    }
    if (fest && !fest.finished) return false;
    intro = false;
    particles = []; schedule = []; brushPts = []; hitLabels = []; drawing = false;
    mode = festMode;
    if (festMode === 'fest_daily') {
      progress.dailyRuns[todayKey()] = (progress.dailyRuns[todayKey()] || 0) + 1;
    }
    var rng = festMode === 'fest_daily' ? mulberry32(hashString('fw-fest:' + todayKey())) : Math.random;
    fest = {
      timeLeft: FEST_DURATION_SEC,
      act: 0, pairs: 0, group: 0,
      score: 0,
      combo: 0,
      maxCombo: 0,
      hits: 0,
      fever: 0,
      feverLeft: 0,
      nextSpawnIn: 0.35,
      finished: false,
      submitted: false,
      rng: rng
    };
    targets = [];
    rockets = [];
    els.festResult.classList.add('hidden');
    saveState();
    renderAll();
    refreshLeaderboard();
    return true;
  }

  function endFestival() {
    if (!fest || fest.finished) return;
    fest.finished = true;
    targets = [];
    var earnedSparks = Math.max(25, Math.round(fest.score * 0.14));
    progress.sparks += earnedSparks;
    if (mode === 'fest_daily') {
      progress.bestDaily[todayKey()] = Math.max(progress.bestDaily[todayKey()] || 0, fest.score);
    } else {
      progress.bestFree = Math.max(progress.bestFree || 0, fest.score);
    }
    saveState();

    els.frKicker.textContent = mode === 'fest_daily' ? '每日同种烟花祭结算' : '烟花祭挑战结算';
    els.frTitle.textContent = '盛典得分 ' + fest.score;
    els.frSummary.textContent = '命中 ' + fest.hits + ' 枚礼花 · 最高 ' + fest.maxCombo + ' 连击 · 双环 ' + fest.pairs + ' 组\n获得 +' + earnedSparks + ' 星火币（可用于解锁配方与夜景）';
    els.btnSubmitScore.disabled = false;
    els.btnSubmitScore.textContent = '提交盛典榜 (' + fest.score + ')';
    els.festResult.classList.remove('hidden');
    renderSideUI();
  }

  function tryHitTargetAt(x, y) {
    if (!fest || fest.finished) return false;
    for (var i = targets.length - 1; i >= 0; i--) {
      var tg = targets[i];
      var d = Math.hypot(tg.x - x, tg.y - y);
      if (d <= Math.max(tg.r + 18, 22*840/els.skyCanvas.clientWidth) && Math.abs(tg.curY - tg.y) <= 58) {
        var accuracy = Math.abs(tg.curY - tg.y);
        var isPerfect = accuracy <= 22;
        fest.combo += 1;
        fest.maxCombo = Math.max(fest.maxCombo, fest.combo);
        fest.hits += 1;
        fest.fever = Math.min(100, fest.fever + (isPerfect ? 18 : 11));
        var mult = Math.min(4, 1 + (fest.combo - 1) * 0.25) * (fest.feverLeft > 0 ? 2 : 1);
        var pts = Math.round((isPerfect ? 120 : 80) * mult);
        if (tg.twin) {
          if (tg.twin.hit) { fest.pairs++; pts+=150; }
          tg.twin.hit=true;
        }
        hitLabels.push({x:tg.x,y:tg.y,age:0,text:(isPerfect ? '完美  +' : '+')+pts});
        fest.score += pts;

        spawnBloom(tg.x, tg.curY, tg.shellId, isPerfect ? 1.18 : 0.92);
        targets.splice(i, 1);

        if (fest.fever >= 100 && fest.feverLeft <= 0) {
          fest.fever = 0;
          fest.feverLeft = 4.5;
          launchShowcaseShow();
        }
        renderFestivalHud();
        return true;
      }
    }
    return false;
  }

  function stepSimulation(dt) {
    schedule.forEach(function (item) {
      item.delay -= dt;
      if (item.delay<=0) emitStroke(item.track,item.together);
    });
    if (schedule.length) schedule=schedule.filter(function (item) { return item.delay>0; });
    hitLabels.forEach(function (label) { label.age+=dt; });
    if (hitLabels.length) hitLabels=hitLabels.filter(function (label) { return label.age<.72; });
    if (intro && !calm && animT >= nextBloom) {
      nextBloom = animT + 1.6 + Math.random();
      var x = 112 + Math.random()*590;
      var sh = SHELLS[Math.floor(Math.random()*SHELLS.length)];
      rockets.push({x:x-24, y:380, tx:x, ty:100+Math.random()*113, shellId:sh.id, col:sh.palette[0]});
    }
    // Update rising rockets
    for (var ri = rockets.length - 1; ri >= 0; ri--) {
      var rk = rockets[ri];
      rk.y -= 390 * dt;
      rk.x += (rk.tx - rk.x) * Math.min(1, dt * 6);
      if (Math.random() < 0.7) {
        particles.push({ x: rk.x, y: rk.y + 4, vx: (Math.random() - 0.5) * 20, vy: 30, life: 0.45, decay: 1.8, grav: 20, col: rk.col, size: 1.8, drag: 0.95 });
      }
      if (rk.y <= rk.ty) {
        spawnBloom(rk.tx, rk.ty, rk.shellId, 1.05);
        rockets.splice(ri, 1);
      }
    }

    // Update particles
    for (var pi = particles.length - 1; pi >= 0; pi--) {
      var p = particles[pi];
      p.ox = p.x; p.oy = p.y;
      p.vx *= Math.pow(p.drag, dt * 60);
      p.vy *= Math.pow(p.drag, dt * 60);
      p.vy += p.grav * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= p.decay * dt;
      if (p.life <= 0 || p.y > 410) particles.splice(pi, 1);
    }

    // Festival step
    if (fest && !fest.finished && (mode === 'fest_free' || mode === 'fest_daily')) {
      fest.timeLeft = Math.max(0, fest.timeLeft - dt);
      if (fest.feverLeft > 0) fest.feverLeft = Math.max(0, fest.feverLeft - dt);
      fest.act = fest.timeLeft > 30 ? 0 : (fest.timeLeft > 15 ? 1 : 2);
      fest.nextSpawnIn -= dt;
      if (fest.nextSpawnIn <= 0 && fest.timeLeft > 1.5) {
        var pair = fest.act === 1 ? {hit:false} : null;
        fest.nextSpawnIn += [1.04,1.42,.69][fest.act] + fest.rng() * .15;
        var shPick = SHELLS[Math.floor(fest.rng() * SHELLS.length)];
        var x = 88 + fest.rng() * (pair ? 474 : 661);
        var y = 100 + fest.rng() * 160;
        var speed = [168,188,226][fest.act] + fest.rng() * 26;
        for(var n=0;n<(pair?2:1);n++) {
          targets.push({ x:x+n*170, y:y, curY:382, vy:speed, r:31, twin:pair, shellId:shPick.id, col:shPick.palette[0] });
        }
        sfxLaunch();
      }
      for (var ti = targets.length - 1; ti >= 0; ti--) {
        var tg = targets[ti];
        tg.curY -= tg.vy * dt;
        if (tg.curY < tg.y - 62) {
          targets.splice(ti, 1);
          fest.combo = 0;
        }
      }
      if (fest.timeLeft <= 0) {
        endFestival();
      } else {
        renderFestivalHud();
      }
    }
  }

  function flare(color) {
    if (sprites[color]) return sprites[color];
    var c=document.createElement('canvas');
    c.width=c.height=36;
    var pen=c.getContext('2d');
    var g=pen.createRadialGradient(18,18,0,18,18,18);
    g.addColorStop(0,'#fffbe2');g.addColorStop(.07,color);g.addColorStop(.36,color+'60');g.addColorStop(1,color+'00');
    pen.fillStyle=g;pen.fillRect(0,0,36,36);
    sprites[color]=c;
    return c;
  }

  function drawScene(dt) {
    animT += dt;
    var ctx = river.begin(progress.skyline,animT);
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    ctx.lineCap='round';
    particles.forEach(function(p,i){
      var radius=p.size*(3.6+Math.sin(i+animT*15));
      ctx.globalAlpha=Math.max(0,p.life*.71);
      ctx.drawImage(flare(p.col),p.x-radius,p.y-radius,radius*2,radius*2);
      if (!p.ox || p.life<.14) return;
      ctx.lineWidth=p.size*.67;
      ctx.strokeStyle=p.col;
      ctx.globalAlpha=p.life*.62;
      ctx.beginPath();ctx.moveTo(p.x,p.y);
      ctx.lineTo(p.x-p.vx*.2,p.y-p.vy*.2+2);
      ctx.stroke();
    });
    ctx.globalAlpha=1;
    rockets.forEach(function(rk){
      ctx.drawImage(flare(rk.col),rk.x-13,rk.y-13,26,26);
      ctx.fillStyle='#fff5c5';ctx.fillRect(rk.x-1,rk.y,2,16);
    });
    ctx.restore();
    river.finish(animT);
    ctx=els.skyCanvas.getContext('2d');
    ctx.save();
    if(brushPts.length>=2){
      ctx.strokeStyle='#ffdfa0';ctx.lineWidth=3;ctx.lineCap='round';
      ctx.beginPath();brushPts.forEach(function(p){ctx.lineTo(p.x,p.y);});ctx.stroke();
    }
    targets.forEach(function(tg,i){
      var near=Math.abs(tg.curY-tg.y)<=58;
      if(tg.twin && targets[i+1] && targets[i+1].twin===tg.twin){
        ctx.setLineDash([6,6]);ctx.strokeStyle='#ffd575';ctx.lineWidth=3;
        ctx.beginPath();ctx.moveTo(tg.x+32,tg.y);ctx.lineTo(tg.x+138,tg.y);ctx.stroke();ctx.setLineDash([]);
      }
      ctx.strokeStyle=near?'#ffe070':'#fffaf2';ctx.lineWidth=near?5:2;
      ctx.fillStyle=near?'#ffba504d':'#090b3055';
      ctx.beginPath();ctx.arc(tg.x,tg.y,tg.r,0,Math.PI*2);ctx.fill();ctx.stroke();
      ctx.drawImage(flare(tg.col),tg.x-24,tg.curY-24,48,48);
      ctx.fillStyle='white';ctx.beginPath();ctx.arc(tg.x,tg.curY,5,0,Math.PI*2);ctx.fill();
    });
    ctx.textAlign='center';ctx.font='bold 24px sans-serif';ctx.lineWidth=4;
    hitLabels.forEach(function(label){
      ctx.globalAlpha=1-label.age/.72;
      ctx.strokeStyle='#131833';ctx.fillStyle='#ffe79e';
      ctx.strokeText(label.text,label.x,label.y-label.age*70);
      ctx.fillText(label.text,label.x,label.y-label.age*70);
    });
    ctx.restore();
  }

  function frameLoop(ts) {
    if (!lastFrameMs) lastFrameMs = ts;
    var dt = Math.min(0.06, Math.max(0.001, (ts - lastFrameMs) / 1000));
    lastFrameMs = ts;
    if (!paused && els.infoModal.classList.contains('hidden') && els.snapModal.classList.contains('hidden')) {
      stepSimulation(dt);
      drawScene(dt);
    }
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(frameLoop);
  }

  function renderFestivalHud() {
    var inFest = mode === 'fest_free' || mode === 'fest_daily';
    els.festTimerPill.classList.toggle('hidden', !inFest);
    els.feverWrap.classList.toggle('hidden', !inFest);
    document.querySelector('.sequence').classList.toggle('hidden',inFest);
    document.querySelector('.action-bar').classList.toggle('hidden',inFest);
    var tip = document.getElementById('challengeTip');
    tip.classList.toggle('hidden',!inFest);
    if (inFest && fest) {
      if (tip.textContent!==actTips[fest.act]) tip.textContent=actTips[fest.act];
      els.modeBadge.textContent=actNames[fest.act];
      els.festTimerPill.textContent = Math.ceil(fest.timeLeft) + 's · ' + fest.score + ' 分';
      els.feverFill.style.width = (fest.feverLeft > 0 ? 100 : fest.fever) + '%';
      if (fest.combo >= 2) {
        els.comboBadge.classList.remove('hidden');
        els.comboBadge.textContent = fest.feverLeft > 0 ? ('双倍 · ' + fest.combo + ' 连击') : ('连击 ×' + fest.combo);
      } else {
        els.comboBadge.classList.add('hidden');
      }
    } else {
      els.comboBadge.classList.add('hidden');
    }
  }

  function renderSideUI() {
    els.sparkPill.textContent = '✦ ' + progress.sparks;
    els.dailyLimitPill.classList.toggle('hidden', mode !== 'fest_daily');
    els.dailyLimitPill.textContent = '今日 ' + remainingDailyRuns() + '/' + DAILY_MAX_RUNS;
    els.modeBadge.textContent = mode === 'free_draw' ? '轻点绽放 · 拖动画花火' : actNames[fest.act];
    els.topSub.textContent = getSkyline(progress.skyline).name + '  /  ' + getShell(progress.shell).name;
    els.modeDesc.textContent = MODE_DESCS[mode];

    document.querySelectorAll('#modeSeg .seg').forEach(function (b) {
      b.classList.toggle('active', b.dataset.mode === mode);
    });

    // Shells grid
    els.shellGrid.innerHTML = '';
    SHELLS.forEach(function (sh) {
      var unlocked = !!progress.unlockedShells[sh.id];
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip-opt' + (progress.shell === sh.id ? ' active' : '') + (unlocked ? '' : ' locked');
      btn.innerHTML = '<span>' + (unlocked ? '' : '') + sh.name + '</span><b>' + (unlocked ? (progress.shell === sh.id ? '使用中' : '选用') : ('✦' + sh.cost)) + '</b>';
      btn.addEventListener('click', function () {
        if (unlocked) {
          progress.shell = sh.id;
          saveState();
          renderSideUI();
          return;
        }
        if (progress.sparks < sh.cost) {
          els.imKicker.textContent = '星火不足';
          els.imTitle.textContent = sh.name;
          els.imBody.textContent = '解锁需要 ' + sh.cost + ' 星火币（当前 ✦' + progress.sparks + '）。画花火或打烟花祭可快速攒星火！';
          els.infoModal.classList.remove('hidden');
          return;
        }
        progress.sparks -= sh.cost;
        progress.unlockedShells[sh.id] = true;
        progress.shell = sh.id;
        saveState();
        renderSideUI();
      });
      var sample=document.createElement('canvas');
      sample.width=sample.height=72;
      var pen=sample.getContext('2d');
      for(var k=0;k<32;k++){
        var angle=k*Math.PI/16;
        var dist=sh.id==='ring' ? (k%2?29:19) : 19+(k%4)*4;
        var px=Math.cos(angle)*dist,py=Math.sin(angle)*dist;
        if(sh.id==='heart'){
          px=28*Math.pow(Math.sin(angle),3);
          py=-1.6*(13*Math.cos(angle)-5*Math.cos(2*angle)-2*Math.cos(3*angle)-Math.cos(4*angle));
        }
        pen.strokeStyle=sh.palette[k%3];pen.lineWidth=1.8;
        pen.beginPath();pen.moveTo(36+px*.38,36+py*.38);
        pen.quadraticCurveTo(36+px*.77,36+py*.77,36+px,36+py+(sh.id==='willow'?10:0));pen.stroke();
        pen.fillStyle=sh.palette[k%3];pen.fillRect(35+px,35+py,3,3);
      }
      btn.prepend(sample);
      els.shellGrid.appendChild(btn);
    });

    // Skyline grid
    els.skylineGrid.innerHTML = '';
    SKYLINES.forEach(function (sk) {
      var unlocked = !!progress.unlockedSkylines[sk.id];
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip-opt' + (progress.skyline === sk.id ? ' active' : '') + (unlocked ? '' : ' locked');
      btn.innerHTML = '<span>' + (unlocked ? '' : '') + sk.name + '</span><b>' + (unlocked ? (progress.skyline === sk.id ? '使用中' : '切换') : ('✦' + sk.cost)) + '</b>';
      btn.addEventListener('click', function () {
        if (unlocked) {
          progress.skyline = sk.id;
          saveState();
          renderSideUI();
          return;
        }
        if (progress.sparks < sk.cost) {
          els.imKicker.textContent = '星火不足';
          els.imTitle.textContent = sk.name;
          els.imBody.textContent = '解锁需要 ' + sk.cost + ' 星火币（当前 ✦' + progress.sparks + '）。';
          els.infoModal.classList.remove('hidden');
          return;
        }
        progress.sparks -= sk.cost;
        progress.unlockedSkylines[sk.id] = true;
        progress.skyline = sk.id;
        saveState();
        renderSideUI();
      });
      els.skylineGrid.appendChild(btn);
    });

    els.btnSound.setAttribute('aria-pressed', soundOn && !platformMuted ? 'true' : 'false');
  }

  function renderAll() {
    renderFestivalHud();
    renderSideUI();
  }

  function takeSnapshot() {
    if (!els.skyCanvas || !els.skyCanvas.toDataURL) return;
    try {
      var card=document.createElement('canvas');
      card.width=1680;card.height=1112;
      var pen=card.getContext('2d');
      pen.fillStyle='#f8efd9';pen.fillRect(0,0,1680,1112);
      pen.drawImage(els.skyCanvas,22,22,1636,974);
      pen.fillStyle='#24233c';pen.font='bold 46px serif';
      pen.fillText('花火绘  /  '+getSkyline(progress.skyline).name,46,1065);
      pen.font='34px monospace';pen.textAlign='right';
      pen.fillText(new Date().toLocaleDateString('zh-CN'),1634,1065);
      els.snapImg.src = card.toDataURL('image/png');
    } catch (_) {
      els.snapImg.src = '';
    }
    els.snapModal.classList.remove('hidden');
  }

  function currentBoardId() {
    return mode === 'fest_daily' ? (BOARD_DAILY_PREFIX + todayKey()) : BOARD_FREE;
  }

  async function refreshLeaderboard() {
    els.boardMeta.textContent = mode === 'fest_daily'
      ? ('每日同种烟花祭 · ' + todayKey() + ' · 同节奏比高分')
      : '45 秒自由烟花祭盛典榜';
    try {
      var data = await sdk.scores.list({ boardId: currentBoardId(), verified: false, limit: 10 });
      renderBoardRows((data && data.items) || [], '');
    } catch (_) {
      var local = mode === 'fest_daily' ? (progress.bestDaily[todayKey()] || 0) : (progress.bestFree || 0);
      renderBoardRows(local ? [{ rank: 1, displayName: '我（本地）', score: local, isMe: true }] : [], '离线预览（上线后接入社区榜）');
    }
  }

  function renderBoardRows(items, mineTxt) {
    els.boardList.innerHTML = '';
    if (!items || !items.length) {
      var li = document.createElement('li');
      li.textContent = '暂无成绩，去挑战烟花祭抢占榜首！';
      els.boardList.appendChild(li);
    } else {
      items.forEach(function (it, idx) {
        var li = document.createElement('li');
        if (it.isMe) li.className = 'me';
        li.innerHTML = '<span>' + escapeHtml(String(it.rank || (idx + 1))) + '. ' + escapeHtml(it.displayName || it.name || '烟花师') + '</span><b>' + escapeHtml(String(it.score || 0)) + ' 分</b>';
        els.boardList.appendChild(li);
      });
    }
    els.boardMine.textContent = mineTxt || '';
  }

  async function submitFestScore() {
    if (!fest || !fest.finished || fest.submitted) return;
    els.btnSubmitScore.disabled = true;
    try {
      var me = await sdk.scores.me();
      if (!me.loggedIn) {
        els.btnSubmitScore.disabled = false;
        els.btnSubmitScore.textContent = '请先登录';
        return;
      }
      await sdk.scores.submit({ boardId: currentBoardId(), score: fest.score | 0 });
      fest.submitted = true;
      els.btnSubmitScore.textContent = '已提交到盛典榜';
      refreshLeaderboard();
    } catch (_) {
      els.btnSubmitScore.disabled = false;
      els.btnSubmitScore.textContent = '提交暂不可用';
    }
  }

  // Canvas pointer drawing
  function canvasCoords(e) {
    var rect = els.skyCanvas.getBoundingClientRect ? els.skyCanvas.getBoundingClientRect() : { left: 0, top: 0, width: 840, height: 500 };
    return {
      x: ((e.clientX !== undefined ? e.clientX : 420) - rect.left) * (840 / Math.max(1, rect.width)),
      y: ((e.clientY !== undefined ? e.clientY : 160) - rect.top) * (500 / Math.max(1, rect.height))
    };
  }

  els.skyCanvas.addEventListener('pointerdown', function (e) {
    if (!e.isPrimary) return;
    intro=false;
    els.skyCanvas.setPointerCapture(e.pointerId);
    var pt = canvasCoords(e);
    if (mode === 'fest_free' || mode === 'fest_daily') {
      drawing = true;
      pointer = pt;
      tryHitTargetAt(pt.x, pt.y);
      return;
    }
    drawing = true;
    brushPts = [pt];
  });

  els.skyCanvas.addEventListener('pointermove', function (e) {
    if (!drawing || !e.isPrimary) return;
    var pt = canvasCoords(e);
    if (mode === 'fest_free' || mode === 'fest_daily') {
      var steps = Math.max(1,Math.ceil(Math.hypot(pt.x-pointer.x,pt.y-pointer.y)/25));
      for(var i=1;i<=steps;i++)tryHitTargetAt(pointer.x+(pt.x-pointer.x)*i/steps,pointer.y+(pt.y-pointer.y)*i/steps);
      pointer=pt;
      return;
    }
    var last = brushPts[brushPts.length - 1];
    if (!last || Math.hypot(pt.x - last.x, pt.y - last.y) >= 12) {
      if (brushPts.length < 180) brushPts.push(pt);
    }
  });

  function finishStroke() {
    if (!drawing) return;
    drawing = false;
    if (mode === 'free_draw' && brushPts.length) {
      spawnStrokeFirework(brushPts);
    }
    brushPts = [];
  }
  els.skyCanvas.addEventListener('pointerup', finishStroke);
  els.skyCanvas.addEventListener('pointercancel', finishStroke);

  els.btnBurstShow.addEventListener('click', function () { intro=false; launchShowcaseShow(); });
  els.btnSnapshot.addEventListener('click', takeSnapshot);
  els.btnClearSky.addEventListener('click', function () { intro=false; particles = []; rockets = []; brushPts = []; schedule=[]; tracks=[]; paintTracks(); });
  els.btnStartFest.addEventListener('click', function () { startFestival('fest_free'); });
  els.btnRetryFest.addEventListener('click', function () { startFestival(mode); });
  els.btnBackFree.addEventListener('click', function () {
    mode = 'free_draw';
    drawing = false;
    fest = null;
    targets = [];
    els.festResult.classList.add('hidden');
    renderAll();
    refreshLeaderboard();
  });
  els.btnSubmitScore.addEventListener('click', submitFestScore);
  els.btnRefreshBoard.addEventListener('click', refreshLeaderboard);
  els.btnCloseSnap.addEventListener('click', function () { els.snapModal.classList.add('hidden'); });
  els.btnImOk.addEventListener('click', function () { els.infoModal.classList.add('hidden'); });

  document.querySelectorAll('#modeSeg .seg').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var m = btn.dataset.mode;
      if (m === 'free_draw') {
        mode = 'free_draw';
        drawing = false;
        fest = null;
        targets = [];
        els.festResult.classList.add('hidden');
        renderAll();
        refreshLeaderboard();
      } else {
        startFestival(m);
      }
    });
  });

  els.btnSound.addEventListener('click', function () {
    if (platformMuted) return;
    soundOn = !soundOn;
    saveState();
    renderSideUI();
  });

  els.btnHelp.addEventListener('click', function () {
    sdk.ui.showTutorial().catch(function () {
      els.imKicker.textContent = '花火手册';
      els.imTitle.textContent = '画笔花火 + 烟花祭玩法';
      els.imBody.textContent =
        '1. 自由绘夜空：轻点发射火箭，或直接用手指画出爱心、曲线、文字，笔迹会在夜空化作对应轮廓花火，江面同步倒影！\n' +
        '2. 拍明信片：点「拍明信片」生成留念卡片，长按/右键即可保存分享。\n' +
        '3. 花火谱记录最近四笔，连放逐笔回放，合放同时绽放。烟花祭分点灯、双生和流星三幕，金圈亮起时划过，成对点亮有额外奖励。';
      els.infoModal.classList.remove('hidden');
    });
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
    document.documentElement.dataset.theme = (context && context.theme) || 'dark';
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
    if (typeof saved.soundOn === 'boolean' && !platformMuted) soundOn = saved.soundOn;
    if (!sdkSaved && bakSaved) saveState();
  }

  renderAll();
  refreshLeaderboard();
  paintTracks();
  spawnBloom(192,153,'peony',1.14);
  spawnBloom(606,131,'willow',1.12);
  launchShowcaseShow();
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(frameLoop);
})();
