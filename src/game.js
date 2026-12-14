'use strict';
(() => {
  const $ = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const icon = id => '<svg aria-hidden="true"><use href="#' + id + '"/></svg>';
  const art = i => '<div class="skill-art m' + i + '"></div>';
  const moveArt = (player,i) => art(i === 3 && player.hero === 'mantis' ? Duel.heroes.mantis.icon : i);
  const bind = ['ASDFQ', 'HJKLU'];
  const prefs = {
    pace: 850, cue: 'clap', mute: false, volume: 65, mode: 'solo', blue: 'queen', red: 'bear',
    motion: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'reduced' : 'full'
  };
  const key = 'dumb-clap-settings-v1';
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved) {
      for (const [k, values] of Object.entries({
        pace: [1100,850,600], cue: ['clap','bell','none'], motion: ['full','reduced'],
        mode: ['local','solo'], mute: [true,false], blue: Object.keys(Duel.heroes), red: Object.keys(Duel.heroes)
      })) if (values.includes(saved[k])) prefs[k] = saved[k];
      if (Number.isFinite(saved.volume)) prefs.volume = Math.max(0,Math.min(100,saved.volume));
    }
  } catch { /* Preferences are optional for file:// and private browsing. */ }

  const newPlayers = () => Duel.start([prefs.blue, prefs.red]);
  const state = {
    page: 'home', prefs, players: newPlayers(), round: 0, beat: 0,
    chosen: [null,null], queued: [null,null], result: null, past: [], recording: null
  };
  const arena = new Arena($('#arena'));
  const sound = new AudioKit(prefs);
  const game = $('#game');
  const panel = $('#panel');
  const track = $('.track div');
  const steps = all('.steps b');
  const calls = all('#calls > div');
  const local = () => prefs.mode === 'local';
  const isPlaying = () => state.page === 'playing';
  const isReplaying = () => state.page === 'replay';
  const playback = { frames: [], index: 0, speed: 1, playing: false, ended: false };
  let ready = false, panelPage = '', elapsed = 0, lastTime = 0, animationTime = 0;
  let nextPaint = 0, messageTimer, noticeTimer;
  let didImpact = false;

  function notice(text) {
    const el = $('#notice');
    el.textContent = text;
    el.hidden = false;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => el.hidden = true, 2300);
  }

  function applyPrefs() {
    try { localStorage.setItem(key,JSON.stringify(prefs)); } catch {}
    const muted = prefs.mute || !prefs.volume;
    const label = muted ? '打开声音' : '关闭声音';
    $('#soundButton').innerHTML = icon(muted ? 'mute' : 'audio');
    $('#soundButton').title = label + ' (M)';
    $('#soundButton').setAttribute('aria-label',label);
    $('#volume').value = prefs.volume;
    $('#volumeHint').textContent = prefs.mute ? '已静音' : prefs.volume + '%';
    $('#paceHint').textContent = '每拍 ' + (prefs.pace/1000) + ' 秒';
    all('[data-pref] button').forEach(btn => {
      btn.setAttribute('aria-pressed', String(prefs[btn.parentElement.dataset.pref]) === btn.value);
    });
    all('[data-mode]').forEach(btn => btn.setAttribute('aria-pressed', prefs.mode === btn.dataset.mode));
    game.dataset.motion = prefs.motion;
    sound.volume();
    if (ready) $('#startHint').innerHTML = local()
      ? '蓝方　A S D F　 ·　 红方　H J K L'
      : '<kbd>空格</kbd>开始　·　听两拍，同时出招';
  }
  function toggleSound() {
    sound.unlock();
    if (prefs.volume === 0) {
      prefs.volume = 65;
      prefs.mute = false;
    } else prefs.mute = !prefs.mute;
    applyPrefs();
    sound.click();
  }

  const sideLabel = i => i ? (local() ? 'P2' : 'CPU') : 'P1';

  function roster() {
    state.players = newPlayers();
    $('#roster').innerHTML = state.players.map((p,i) => {
      const hero = Duel.heroes[p.hero];
      const who = i ? (local() ? '红方' : '电脑') : '蓝方';
      const options = Object.entries(Duel.heroes).map(([id,h]) =>
        '<button class="hero-face ' + id + '" data-pick="' + i + '" data-hero="' + id +
        '" aria-pressed="' + (id === p.hero) + '" aria-label="' + who + '选择' + h.name +
        '" title="' + h.name + ' · ' + h.trait + '"></button>'
      ).join('');
      return '<section class="pick ' + (i ? 'red' : 'blue') + '" aria-label="' +
        who + '英雄">' +
        '<div class="pick-title"><span>' + sideLabel(i) + '</span><h2>' + hero.name + '</h2>' +
        '<div class="portraits" role="group" aria-label="选择' + who + '英雄">' + options + '</div></div>' +
        '<div class="trait">' + art(hero.icon) + '<p><strong>' +
        hero.trait + '</strong>' + hero.description + '</p></div></section>';
    }).join('');
  }
  $('#roster').addEventListener('click', e => {
    const button = e.target.closest('[data-pick]');
    if (!button) return;
    const side = Number(button.dataset.pick) ? 'red' : 'blue';
    prefs[side] = button.dataset.hero;
    sound.unlock();
    sound.click();
    applyPrefs();
    roster();
    if (!e.detail) $('[data-pick="' + button.dataset.pick + '"][aria-pressed="true"]').focus();
  });

  function makeHud() {
    $('#hud').innerHTML = ['blue','red'].map((side, i) =>
      '<div class="player ' + side + ' ' + state.players[i].hero + '"><div class="portrait"><div></div></div>' +
      '<div class="vitals"><div class="who"><span>' + sideLabel(i) + '</span>' +
      Duel.heroes[state.players[i].hero].name +
      '</div><div class="health">' + '<b></b>'.repeat(Duel.LIFE) + '</div>' +
      '<div class="energy">' + icon('bolt') + '<b></b>' + '<i></i>'.repeat(Duel.costFor(state.players[i],3)) +
      '<span class="ability"></span></div></div></div>').join('');
  }
  function updateHud() {
    all('.player').forEach((el, i) => {
      const p = state.players[i];
      el.querySelectorAll('.health b').forEach((seg,j) => seg.classList.toggle('lost',j >= p.life));
      el.querySelector('.health').setAttribute('aria-label','生命 ' + p.life);
      el.querySelector('.energy b').textContent = p.energy;
      el.querySelector('.energy').setAttribute('aria-label','能量 ' + p.energy);
      el.querySelectorAll('.energy i').forEach((seg, j) => seg.classList.toggle('filled',j < p.energy));
      const badge = el.querySelector('.ability');
      badge.classList.toggle('risk', Duel.atRisk(p));
      if (p.hero === 'mantis') badge.textContent = '双镰 · ' + Duel.costFor(p,3) + ' 点破防';
      else if (p.hero === 'bear') badge.textContent = '强攻 · 同级胜';
      else badge.textContent = p.blocked === Duel.STINGS ? '中毒身亡' :
        Duel.atRisk(p) ? '蜂刺 ×1 · 再挡反噬' : '蜂刺 ×' + p.stings;
    });
  }

  function buildBar() {
    const dual = isPlaying() && local();
    game.classList.toggle('duo-playing', dual);
    $('#controls').innerHTML = (dual ? [0,1] : [0]).map(side => {
      const player = state.players[side];
      const skills = Duel.moves.map((move, i) => {
        if (move.id === 'sting' && player.hero !== 'queen') return '';
        const price = Duel.costFor(player,i);
        const cost = i === 4 ? '剩 2 次' : price === 0 ? '无消耗' : icon('bolt') + (price < 0 ? '+1' : '−' + price);
        const hotkey = bind[side][i];
        const title = move.name + ' (' + hotkey + ') ' + (i === 3 ? '消耗 ' + price + ' 点能量。' : '') + move.text;
        return '<button class="skill" data-side="' + side + '" data-move="' + i +
          '" aria-label="' + title + '" title="' + title + '">' + moveArt(player,i) +
          '<span class="skill-name">' + move.name + '<span class="cost">' + cost + '</span></span>' +
          '<kbd>' + hotkey + '</kbd></button>';
      });
      return '<div class="bar">' + skills.join('') + '</div>';
    }).join('');
  }
  function status(text) {
    $('#feedback').innerHTML = text ? '<span class="callout">' + text + '</span>' : '';
  }
  function reflectChoice() {
    clearTimeout(messageTimer);
    if (!isPlaying()) return;
    const revealing = state.beat === 2;
    const players = state.players;
    const choices = revealing ? state.queued : state.chosen;
    all('.skill').forEach(el => {
      const side = Number(el.dataset.side), action = Number(el.dataset.move);
      el.classList.toggle('locked',!Duel.canUse(players[side], action));
      el.classList.toggle('selected',!local() && action === choices[side]);
      if (action === 4) {
        const queen = players[side];
        const remaining = queen.stings ? '剩 ' + queen.stings + ' 次' : '已用完';
        el.querySelector('.cost').textContent = remaining;
        el.classList.toggle('risk', Duel.atRisk(queen));
        el.setAttribute('aria-label','蜂刺 ' + remaining + (Duel.atRisk(queen) ? '，再被挡将中毒身亡' : ''));
        el.disabled = !queen.stings;
      }
    });
    if (state.result?.winner >= 0) return status('');
    const danger = Duel.atRisk(players[0]);
    if (local()) {
      if (!revealing) calls.forEach((el,i) => {
        el.innerHTML = '<span>' + (choices[i] === null ? '选招中' : '已选好 ✓') + '</span>';
      });
      const riskySide = players.findIndex(Duel.atRisk);
      status(riskySide >= 0 ? '<em>' + (riskySide === 0 ? '蓝方' : '红方') +
        '蜂刺再被防住将中毒身亡</em>' : revealing ? '可以预选下一招' : '出招前可改选　·　未选自动蓄能');
    } else if (choices[0] !== null) {
      status((revealing ? '下轮' : '已选') + '　<em>' + Duel.moves[choices[0]].name + '</em>' +
        (danger && choices[0] === 4 ? '　·　再被挡会中毒身亡' : revealing ? '' : '　·　出招前可改选'));
    } else {
      status(danger ? '<em>最后一枚蜂刺　·　再被挡会中毒身亡</em>' :
        revealing ? '可以预选下一招' : '按键或点击选招　·　未选自动蓄能');
    }
  }
  function choose(side,i) {
    if (!isPlaying() || panel.open || (side && !local()) || state.result?.winner >= 0) return;
    sync(performance.now());
    if (!isPlaying() || state.result?.winner >= 0) return;
    const after = state.beat === 2;
    const players = state.players;
    if (!Duel.canUse(players[side],i)) {
      if (i === 4) {
        if (players[side].hero === 'queen' && !local()) {
          status('蜂刺已用完');
          clearTimeout(messageTimer);
          messageTimer = setTimeout(reflectChoice,650);
        }
        return;
      }
      if (!local()) {
        const el = all('.skill')[i];
        el.classList.remove('error');
        void el.offsetWidth;
        el.classList.add('error');
        sound.tone(136,88,.15,.25);
        status('能量不足　·　还差 <em>' + (Duel.costFor(players[side],i) - players[side].energy) + '</em> 点');
        clearTimeout(messageTimer);
        messageTimer = setTimeout(reflectChoice,650);
      } else {
        status((side ? '红方' : '蓝方') + '能量不足，保留原选择');
        clearTimeout(messageTimer);
        messageTimer = setTimeout(reflectChoice,550);
      }
      return;
    }
    (after ? state.queued : state.chosen)[side] = i;
    if (!local()) sound.click();
    reflectChoice();
  }

  function presentResult(result, silent = false) {
    state.result = result;
    // Both bars show the spent resources at reveal. Damage and venom wait for impact.
    state.players = result.next.map((p,i) => ({
      ...p, life: state.players[i].life, blocked: state.players[i].blocked
    }));
    updateHud();
    calls.forEach((el,i) => {
      el.innerHTML = '<span>' + Duel.moves[result.used[i]].name + '</span>';
    });
    if (!silent) sound.launch(result.used.includes(4), result.used.some((id,i) => id === 3 && state.players[i].hero === 'mantis'));
    reflectChoice();
  }

  // All input and animation use one monotonic clock. The computer cannot read this round's pick.
  function phase(n) {
    state.beat = n;
    didImpact = false;
    steps.forEach((el,i) => el.className = i === n ? 'current' : i < n ? 'passed' : '');
    if (n === 0) {
      state.round++;
      state.result = null;
      state.chosen = state.queued;
      state.queued = [null,null];
      if (!local()) state.chosen[1] = Duel.cpu(state.players, state.past);
      $('#round').textContent = '第 ' + String(state.round).padStart(2,'0') + ' 回合';
      $('#outcome').textContent = '';
      calls.forEach(el => el.textContent = '');
      reflectChoice();
    }
    if (n < 2) {
      sound.cue(n === 1);
      return;
    }
    const result = Duel.resolve(state.players, state.chosen);
    Replay.append(state.recording, result.used);
    presentResult(result);
    state.past.push(result.used[0]);
    if (state.past.length > 4) state.past.shift();
  }

  function presentImpact(result, silent = false) {
    state.players = result.next;
    updateHud();
    reflectChoice();
    if (!silent) sound.impact(result.kind);
    const outcome = {
      charge:'双双蓄能', wait:'蓄能 +1', guard:'双方防御',
      clash:'抵消！', block:'挡住了！', hit:'命中！', break:'重击！',
      poison:'蜂毒反噬！', advantage:'强攻压制！'
    };
    if (result.kind === 'block' && result.used.includes(4)) outcome.block = '蜂刺被挡！';
    if (result.kind === 'hit' && result.used[result.leader] === 4) outcome.hit = '蜂刺命中！';
    if (result.kind === 'break' && result.used[result.hit] === 1) outcome.break = '破防！';
    $('#outcome').innerHTML = '<b class="' + result.kind + '">' + outcome[result.kind] + '</b>';
  }
  function impact() {
    didImpact = true;
    presentImpact(state.result);
  }
  function sync(now) {
    if (panel.open) return;
    if (now < lastTime) return;
    const delta = now - lastTime;
    lastTime = now;
    animationTime += Math.min(delta,100) / 1000;
    if (isReplaying()) {
      syncReplay(delta);
      return;
    }
    if (!isPlaying()) return;
    if (delta > prefs.pace) {
      openPanel('paused');
      return;
    }
    elapsed += delta;
    const interval = prefs.pace;
    if (state.beat === 2 && !didImpact && elapsed >= interval * .39) impact();
    if (elapsed < interval) return;
    elapsed %= interval;
    if (state.beat === 2 && state.result.winner >= 0) {
      finish();
      return;
    }
    phase((state.beat + 1) % 3);
  }
  function drawFrame(now) {
    requestAnimationFrame(drawFrame);
    if (panel.open || !ready || document.hidden || now < nextPaint) return;
    if (!isPlaying()) nextPaint = now + 1000 / 35;
    sync(now);
    const p = state.page === 'end' ? 1 : elapsed/prefs.pace;
    if (isPlaying() || isReplaying()) {
      track.style.transform = 'scaleX(' + Math.max(0,1 - (state.beat+p)/2) + ')';
    }
    arena.draw(state, animationTime,p);
  }
  function setPage(name) {
    state.page = game.dataset.screen = name;
    $('#home').hidden = name !== 'home';
    $('#match').hidden = name === 'home';
    $('#end').hidden = name !== 'end';
    $('#pauseButton').hidden = name !== 'playing';
    $('#controls').hidden = name !== 'playing';
    $('#replayControls').hidden = name !== 'replay';
    nextPaint = 0;
    clearTimeout(messageTimer);
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  }
  function start() {
    if (!ready) return;
    sound.unlock();
    setPage('playing');
    Object.assign(state,{players: newPlayers(), past: [], round: 0, queued:[null,null], result:null,
      recording: Replay.create([prefs.blue,prefs.red])});
    playback.playing = false;
    elapsed = 0;
    lastTime = performance.now();
    makeHud();
    updateHud();
    buildBar();
    phase(0);
  }
  function finish() {
    const { winner, used } = state.result;
    setPage('end');
    const won = local() || !winner;
    sound.finish(won);
    $('#winLabel').textContent = local() ? 'KNOCKOUT' : won ? 'VICTORY' : 'DEFEAT';
    $('#winner').textContent = local() ? (winner === 0 ? '蓝方获胜' : '红方获胜') : (won ? '你赢了！' : '惜败！');
    $('#score').textContent = '第 ' + state.round + ' 回合　·　剩余生命　' + state.players[0].life + '  :  ' + state.players[1].life;
    const reason = state.result.kind === 'poison' ? '两次蜂刺都被防住，蜂王中毒身亡' :
      state.result.kind === 'advantage' ? '熊战士强攻，同级对撞获胜' : '最后一招';
    $('#recap').innerHTML = '<small>' + reason + '</small><div>' + moveArt(state.players[0],used[0]) + Duel.moves[used[0]].name +
      '<b>VS</b>' + Duel.moves[used[1]].name + moveArt(state.players[1],used[1]) + '</div>';
  }
  function updateReplayControls() {
    const count = playback.frames.length;
    $('#replayPlay').textContent = playback.playing ? '暂停' : playback.ended ? '重新播放' : '播放';
    $('#replayPrev').disabled = playback.index === 0;
    $('#replayNext').disabled = playback.index >= count - 1;
    $('#replaySeek').max = Math.max(count,1);
    $('#replaySeek').value = playback.index + 1;
    $('#replayPosition').textContent = (playback.index + 1) + ' / ' + count;
    all('[data-speed]').forEach(btn => btn.setAttribute('aria-pressed',String(Number(btn.value) === playback.speed)));
  }
  function replayStatus() {
    status('战斗回放　·　第 ' + (playback.index + 1) + ' 回合 / 共 ' + playback.frames.length + ' 回合');
  }
  function loadReplayRound(index) {
    playback.index = Math.max(0,Math.min(index,playback.frames.length - 1));
    playback.ended = false;
    didImpact = false;
    elapsed = 0;
    state.players = playback.frames[playback.index].before.map(p => ({...p}));
    state.result = null;
    state.beat = 0;
    state.round = playback.index + 1;
    steps.forEach((el,i) => el.className = i === 0 ? 'current' : '');
    $('#round').textContent = '回放 ' + String(state.round).padStart(2,'0');
    $('#outcome').textContent = '';
    calls.forEach(el => el.textContent = '');
    updateHud();
    updateReplayControls();
    replayStatus();
    if (playback.playing) sound.cue(false);
  }
  function startReplay() {
    playback.frames = Replay.frames(state.recording);
    if (!playback.frames.length) return;
    sound.unlock();
    playback.speed = 1;
    playback.playing = true;
    setPage('replay');
    loadReplayRound(0);
    lastTime = performance.now();
  }
  function syncReplay(delta) {
    if (!playback.playing) return;
    if (delta > prefs.pace) {
      playback.playing = false;
      updateReplayControls();
      return;
    }
    elapsed += delta * playback.speed;
    const frame = playback.frames[playback.index];
    if (state.beat === 2 && !didImpact && elapsed >= prefs.pace * .39) {
      didImpact = true;
      presentImpact(frame.result);
      replayStatus();
    }
    if (elapsed < prefs.pace) return;
    elapsed %= prefs.pace;
    if (state.beat < 2) {
      state.beat++;
      steps.forEach((el,i) => el.className = i === state.beat ? 'current' : i < state.beat ? 'passed' : '');
      if (state.beat === 1) sound.cue(true);
      if (state.beat === 2) presentResult(frame.result);
      replayStatus();
      return;
    }
    if (playback.index + 1 < playback.frames.length) {
      loadReplayRound(playback.index + 1);
    } else {
      playback.playing = false;
      playback.ended = true;
      elapsed = prefs.pace;
      updateReplayControls();
      status('回放结束　·　共 ' + playback.frames.length + ' 回合');
      sound.finish(local() || !frame.result.winner);
    }
  }
  function toggleReplay() {
    if (playback.ended) loadReplayRound(0);
    playback.playing = !playback.playing;
    lastTime = performance.now();
    updateReplayControls();
  }
  function stepReplay(offset) {
    playback.playing = false;
    loadReplayRound(playback.index + offset);
  }
  function exitReplay() {
    playback.playing = false;
    const final = playback.frames[playback.frames.length - 1];
    state.players = final.before.map(p => ({...p}));
    presentResult(final.result, true);
    presentImpact(final.result, true);
    didImpact = true;
    state.round = playback.frames.length;
    state.beat = 2;
    $('#round').textContent = '第 ' + String(state.round).padStart(2,'0') + ' 回合';
    steps.forEach(el => el.className = 'passed');
    updateHud();
    status('');
    setPage('end');
  }
  function goHome() {
    playback.playing = false;
    if (panel.open) panel.close();
    setPage('home');
    game.classList.remove('duo-playing');
    roster();
    elapsed = 0;
    animationTime = 0;
    lastTime = performance.now();
  }

  function openPanel(page) {
    panelPage = page;
    if (isReplaying()) {
      playback.playing = false;
      updateReplayControls();
    }
    const titles = {guide:'玩法说明',settings:'游戏设置',paused:'已暂停'};
    $('#panelTitle').textContent = titles[page];
    Object.keys(titles).forEach(id => $('#' + id).hidden = id !== page);
    $('#done').hidden = page === 'paused';
    $('#done').textContent = isPlaying() ? '返回暂停菜单' : page === 'guide' ? '知道了' : '完成';
    if (!panel.open) panel.showModal();
    panel.scrollTop = 0;
  }
  function closePanel() {
    if (!panel.open) return;
    if (isPlaying() && panelPage !== 'paused') return openPanel('paused');
    panel.close();
    lastTime = performance.now();
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  }

  const rules = Duel.moves.slice(0,4).map((m,i) => ({
    icon:i, name:m.name, text:(i === 3 ? '通常消耗 ' + m.cost + ' 点能量。' : '') + m.text
  }));
  for (const h of Object.values(Duel.heroes)) {
    rules.push({icon:h.icon, name:h.trait, text:h.name + '专属。' + h.description});
  }
  $('#explain').innerHTML = rules.map(m =>
    '<div>' + art(m.icon) + '<strong>' + m.name + '</strong><span>' + m.text + '</span></div>').join('');
  $('#start').onclick = $('#again').onclick = start;
  $('#watchReplay').onclick = startReplay;
  $('#replayPlay').onclick = toggleReplay;
  $('#replayPrev').onclick = () => stepReplay(-1);
  $('#replayNext').onclick = () => stepReplay(1);
  $('#replayExit').onclick = exitReplay;
  $('#replaySeek').oninput = event => {
    playback.playing = false;
    loadReplayRound(Number(event.target.value) - 1);
  };
  all('[data-speed]').forEach(btn => btn.onclick = () => {
    playback.speed = Number(btn.value);
    updateReplayControls();
  });
  all('[data-home]').forEach(b => b.onclick = goHome);
  all('[data-mode]').forEach(btn => btn.onclick = () => {
    sound.unlock();
    prefs.mode = btn.dataset.mode;
    applyPrefs();
    roster();
    sound.click();
    btn.blur();
  });
  $('#guideButton').onclick = () => openPanel('guide');
  $('#configButton').onclick = () => openPanel('settings');
  $('#pauseButton').onclick = () => openPanel('paused');
  $('#closePanel').onclick = $('#done').onclick = $('#resume').onclick = closePanel;
  all('[data-page]').forEach(btn => btn.onclick = () => openPanel(btn.dataset.page));
  panel.addEventListener('cancel', e => { e.preventDefault(); closePanel(); });
  panel.addEventListener('click', e => {
    if (e.target !== panel) return;
    const rect = panel.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) closePanel();
  });
  all('[data-pref] button').forEach(btn => btn.onclick = () => {
    sound.unlock();
    const name = btn.parentElement.dataset.pref;
    if (name === 'pace') {
      elapsed *= Number(btn.value) / prefs.pace;
      prefs.pace = Number(btn.value);
    } else prefs[name] = btn.value;
    applyPrefs();
    if (name === 'cue') sound.cue(false);
    else sound.click();
  });
  $('#soundButton').onclick = toggleSound;
  $('#volume').oninput = event => {
    sound.unlock();
    prefs.volume = Number(event.target.value);
    prefs.mute = !prefs.volume;
    applyPrefs();
  };
  $('#volume').onchange = () => sound.click();
  if (!document.fullscreenEnabled) $('#screenButton').hidden = true;
  $('#screenButton').onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch { notice('浏览器暂不支持全屏，可尝试按 F11'); }
    $('#screenButton').blur();
  };
  $('#controls').addEventListener('click', e => {
    const b = e.target.closest('.skill');
    if (!b) return;
    if (state.page === 'home') return openPanel('guide');
    choose(Number(b.dataset.side), Number(b.dataset.move));
    b.blur();
  });
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    if (e.code === 'KeyM') {
      toggleSound();
      return;
    }
    if (panel.open) {
      if (panelPage === 'paused' && e.code === 'Space') {
        e.preventDefault();
        closePanel();
      }
      return;
    }
    if (isReplaying()) {
      if (e.code === 'Space') {
        e.preventDefault();
        toggleReplay();
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        stepReplay(-1);
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        stepReplay(1);
      } else if (e.code === 'Escape') {
        e.preventDefault();
        exitReplay();
      }
      return;
    }
    if (e.code === 'Escape' && isPlaying()) {
      e.preventDefault();
      openPanel('paused');
      return;
    }
    if (e.code === 'Space' || e.code === 'Enter') {
      if (e.target instanceof HTMLButtonElement && e.target.matches(':focus-visible')) return;
      e.preventDefault();
      if (isPlaying()) openPanel('paused');
      else start();
      return;
    }
    if (!isPlaying() || !e.code.startsWith('Key')) return;
    for (let i=0; i<(local() ? 2 : 1); i++) {
      const action = bind[i].indexOf(e.code.slice(3));
      if (action < 0) continue;
      e.preventDefault();
      choose(i,action);
      return;
    }
  });
  function autoPause() {
    if (isPlaying() && !panel.open) openPanel('paused');
    else if (isReplaying()) {
      playback.playing = false;
      updateReplayControls();
    }
  }
  window.addEventListener('blur',autoPause);
  document.addEventListener('visibilitychange',() => {
    if (document.hidden) autoPause();
    else lastTime = performance.now();
  });

  applyPrefs();
  goHome();
  arena.ready.then(() => {
    ready = true;
    $('#start').disabled = false;
    applyPrefs();
    requestAnimationFrame(drawFrame);
  }).catch(() => { $('#startHint').textContent = '场地加载失败，请确认 assets 文件夹完整。'; });
})();
