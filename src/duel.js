// Both sides use these four moves. A round reads both choices from the same snapshot.
(function (root) {
  'use strict';
  const LIFE = 3;
  const moves = [
    { id: 'charge', name: '蓄能', cost: -1, power: 0, text: '能量增加 1 点，可无限积攒。被击中也能蓄能。' },
    { id: 'block',  name: '防御', cost:  0, power: 0, text: '挡下普通攻击，不消耗能量。可以连续防御。' },
    { id: 'strike', name: '攻击', cost:  1, power: 1, text: '消耗 1 点能量。击中正在蓄能的对手，造成 1 点伤害。' },
    { id: 'break',  name: '破防', cost:  3, power: 2, text: '消耗 3 点能量。击穿防御，压过普攻，伤害 1 点。' }
  ];
  const start = () => [{ life: LIFE, energy: 0 }, { life: LIFE, energy: 0 }];
  const canUse = (state, index) => !!moves[index] && state.energy >= moves[index].cost;

  function resolve(players, choices) {
    const used = players.map((p, i) => canUse(p, choices[i]) ? choices[i] : 0);
    const next = players.map((p, i) => ({ life: p.life, energy: p.energy - moves[used[i]].cost }));
    const [a, b] = used.map(i => moves[i].power);
    const leader = a === b ? -1 : (a > b ? 0 : 1);
    let kind, hit = -1;
    if (a === b) {
      kind = a ? 'clash' : used.every(x => x === 0) ? 'charge' : used.every(x => x === 1) ? 'guard' : 'wait';
    } else if (used[1 - leader] === 1 && used[leader] === 2) {
      kind = 'block';
    } else {
      hit = 1 - leader;
      next[hit].life -= 1;
      kind = used[leader] === 3 ? 'break' : 'hit';
    }
    return { next, used, hit, kind, winner: hit >= 0 && next[hit].life === 0 ? leader : -1 };
  }

  // The CPU commits before the first cue. Only prior history and public stats are available.
  function cpu(players, past, random = Math.random) {
    const [other, self] = players;
    if (self.energy >= 3) return 3;
    const last = past.slice(-4);
    const count = id => last.filter(move => move === id).length;
    const weights = [
      4 + count(1) * 2 + (other.energy === 0 ? 2 : 0),
      other.energy > 0 && other.energy < 3 ? 2 + count(2) * 2 : 0,
      self.energy ? 4 + count(0) + (other.life === 1 ? 2 : 0) : 0
    ];
    let n = random() * weights.reduce((a, b) => a + b);
    for (let i = 0; i < weights.length; i++) {
      n -= weights[i];
      if (n < 0) return i;
    }
    return 0;
  }

  const api = { LIFE, moves, start, canUse, resolve, cpu };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Duel = api;
})(globalThis);
