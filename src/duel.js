// Simultaneous choices are resolved from one immutable snapshot of the round.
(function (root) {
  'use strict';
  const LIFE = 3;
  const STINGS = 2;
  const heroes = {
    queen: {
      name: '蜂王', trait: '蜂刺', icon: 4,
      description: '每局有两次免费蜂刺，威力等同普攻。两次都被防住，蜂王会中毒身亡。'
    },
    bear: {
      name: '熊战士', trait: '强攻', icon: 5,
      description: '同级攻击对撞时获胜，包括普攻对蜂刺。两只熊同级对撞依然抵消。'
    },
    mantis: {
      name: '螳螂战士', trait: '双镰', icon: 6, breakCost: 2,
      description: '破防只消耗 2 点能量。两次蓄能之间可以穿插防御，破防威力不变。'
    },
    aobing: {
      name: '敖饼', trait: '海汐', icon: 7,
      description: '没有破防。海汐耗 1 点，遇防御扣对方 1 血，遇蓄能夺走本次能量。怕攻击，用后退潮一回合。'
    }
  };
  const moves = [
    { id: 'charge', name: '蓄能', cost: -1, power: 0, text: '获得 1 点能量。能量没有上限，被击中也能蓄能。' },
    { id: 'block', name: '防御', cost: 0, power: 0, text: '挡下普攻或蜂刺，可连续使用。' },
    { id: 'strike', name: '攻击', cost: 1, power: 1, text: '消耗 1 点能量，命中造成 1 点伤害。' },
    { id: 'break', name: '破防', cost: 3, power: 2, text: '击穿防御，压过普攻和蜂刺，造成 1 点伤害。' },
    { id: 'sting', name: '蜂刺', cost: 0, power: 1, text: heroes.queen.description },
    { id: 'tide', name: '海汐', cost: 1, power: 0, text: heroes.aobing.description }
  ];
  // Move IDs are stable in room messages and replays. The fourth button (F)
  // is a slot, not always move 3.
  const defaults=[0,1,2,3], hive=[...defaults,4], ocean=[0,1,2,5];
  const skillsFor = p => p.hero==='aobing' ? ocean : p.hero==='queen' ? hive : defaults;
  const start = (picks = ['queen', 'bear']) => picks.map(hero => ({
    hero, life: LIFE, energy: 0, stings: hero === 'queen' ? STINGS : 0, blocked: 0
  }));
  // Only the energy price varies by hero. All breaks share the same priority.
  const costFor = (state, index) => index === 3
    ? heroes[state.hero]?.breakCost ?? moves[index].cost
    : moves[index].cost;
  const canUse = (state, index) => skillsFor(state).includes(index) &&
    state.life > 0 && state.energy >= costFor(state,index) &&
    (index !== 4 || state.stings > 0) && (index !== 5 || !state.ebbing);
  const atRisk = p => p.hero === 'queen' && p.blocked === 1 && p.stings === 1;

  function resolve(players, choices) {
    const used = players.map((p,i) => canUse(p, choices[i]) ? choices[i] : 0);
    const next = players.map((p,i) => {
      const after = { ...p, energy: p.energy - costFor(p,used[i]) };
      if (used[i] === 4) after.stings--;
      if (p.hero === 'aobing') after.ebbing = used[i] === 5;
      return after;
    });
    // Tide only punishes passive choices. All damaging attacks outrank it.
    const tide=used.indexOf(5);
    if(tide!==-1 && used[1-tide]===5){
      return {next,used,hit:-1,leader:-1,kind:'clash',winner:-1};
    }
    if(tide!==-1 && used[1-tide]===0){
      // Redirect this turn's +1, never touch the opponent's saved energy.
      next[1-tide].energy--;
      next[tide].energy++;
      return {next,used,hit:-1,leader:tide,kind:'undertow',winner:-1};
    }
    if(tide!==-1 && used[1-tide]===1){
      const hit=1-tide;
      next[hit].life--;
      return {next,used,hit,leader:tide,kind:'tide',winner:next[hit].life===0?tide:-1};
    }
    const [a,b] = used.map(id => moves[id].power);
    const [blueBear, redBear] = players.map(p => p.hero === 'bear');
    const advantage = a > 0 && a === b && blueBear !== redBear;
    const leader = advantage ? (blueBear ? 0 : 1) : a === b ? -1 : (a > b ? 0 : 1);
    let kind, hit = -1;
    if (leader === -1) {
      kind = a ? 'clash' : used.every(x => x === 0) ? 'charge' : used.every(x => x === 1) ? 'guard' : 'wait';
    } else if (used[1-leader] === 1 && moves[used[leader]].power === 1) {
      kind = 'block';
      // A sting lost in a clash or to a stronger attack was not blocked.
      if (used[leader] === 4 && ++next[leader].blocked === STINGS) {
        kind = 'poison';
        hit = leader;
        next[hit].life = 0;
      }
    } else {
      hit = 1-leader;
      next[hit].life--;
      kind = advantage ? 'advantage' : used[leader] === 3 ? 'break' : 'hit';
    }
    const winner = hit >= 0 && next[hit].life === 0 ? 1 - hit : -1;
    return { next, used, hit, leader, kind, winner };
  }

  // No access to the current pick. Public venom risk is a reason to defend more often.
  function cpu(players, past, random = Math.random) {
    const [other, self] = players;
    const last = past.slice(-4);
    const count = id => last.filter(move => move === id).length;
    const armed = other.energy > 0 || canUse(other,4);
    const punish = other.hero === 'bear' && other.energy > 0;
    const pressure = count(2) + count(4);
    const weights = [
      4 + count(1) * 2 + (armed ? 0 : 1),
      armed ? 2 + pressure + (atRisk(other) ? 4 : 0) : 0,
      4 + count(0) + (other.life === 1 ? 3 : 0) + (self.hero === 'bear' && armed ? 3 : 0),
      45,
      atRisk(self) ? (punish ? 1 : 2) : (punish ? 3 : 7) + count(0),
      (armed ? 2 : 5) + count(1)*5 + count(0)
    ].map((w,i) => canUse(self,i) ? w : 0);
    let n = random() * weights.reduce((a,b) => a + b, 0);
    for (let i=0; i<weights.length; i++) {
      n -= weights[i];
      if (n < 0) return i;
    }
    return 0;
  }
  const api = { LIFE, STINGS, heroes, moves, start, skillsFor, costFor, atRisk, canUse, resolve, cpu };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Duel = api;
})(typeof globalThis==='undefined'?this:globalThis);
