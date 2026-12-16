const { test } = require('node:test');
const assert = require('node:assert/strict');
const { LIFE, heroes, moves, start, resolve, canUse, costFor, skillsFor, cpu, atRisk } = require('../src/duel.js');
const ids = Object.keys(heroes);

function battle(blue,red,energy=0) {
  return start([blue,red]).map(p=>({...p,energy}));
}

test('the queen alone gets two free attacks; normal attacks spend no stings', () => {
  const original = start();
  assert.equal(canUse(original[0],4),true);
  assert.equal(canUse(original[0],2),false);
  assert.equal(canUse(original[1],4),false);
  const hit = resolve(original,[4,0]);
  assert.deepEqual(original,start());
  assert.equal(hit.next[0].energy,0);
  assert.equal(hit.next[0].stings,1);
  assert.equal(hit.next[1].life,2);
  const second = resolve(hit.next,[4,0]);
  assert.equal(second.next[1].life,1);
  assert.equal(canUse(second.next[0],4),false);
  assert.equal(resolve(second.next,[4,0]).used[0],0);
  const charged = battle('queen','bear',4);
  const single = resolve(charged,[4,1]).next;
  assert.equal(single[0].energy,4);
  const standard = resolve(single,[2,1]).next;
  assert.equal(standard[0].energy,3);
  assert.equal(standard[0].stings,1);
  assert.equal(standard[0].blocked,1);
  assert.equal(standard[0].life,LIFE);
});

test('both actual blocks kill only the casting queen, even at full health', () => {
  for (const other of ids) {
    for (const side of [0,1]) {
      const pair = side ? [other,'queen'] : ['queen',other];
      const choices = side ? [1,4] : [4,1];
      const first = resolve(start(pair),choices);
      assert.equal(first.kind,'block');
      assert.equal(first.hit,-1);
      assert.equal(first.winner,-1);
      assert.equal(first.next[side].life,LIFE);
      assert.equal(atRisk(first.next[side]),true);
      for (const waiting of [false,true]) {
        const state = waiting ? resolve(first.next,[0,0]).next : first.next;
        const second = resolve(state,choices);
        assert.equal(second.kind,'poison');
        assert.equal(second.hit,side);
        assert.equal(second.winner,1-side);
        assert.equal(second.next[side].life,0);
        assert.equal(second.next[1-side].life,LIFE);
        assert.equal(second.next[side].blocked,2);
        assert.equal(atRisk(second.next[side]),false);
      }
    }
  }
});

test('a clash, a hit or a stronger enemy does not count as a block in either order', () => {
  for (const opponent of ids) {
    for (const opposing of skillsFor({hero:opponent}).filter(m=>m!==1)) {
      for (const sequence of [[1,opposing],[opposing,1]]) {
        let state = battle('queen',opponent,5);
        for (const move of sequence) state = resolve(state,[4,move]).next;
        assert.equal(state[0].blocked,1);
        assert.ok(state[0].life>=2);
        assert.equal(state[0].stings,0);
        assert.equal(atRisk(state[0]),false);
      }
    }
  }
});

test('bear wins equal attacks, not defense or a lower-powered strike', () => {
  const players = battle('queen','bear',3);
  for (const pair of [[2,2],[4,2],[3,3]]) {
    const r = resolve(players,pair);
    assert.equal(r.kind,'advantage');
    assert.equal(r.next[0].life,2);
    assert.equal(r.next[1].life,3);
    assert.equal(r.next[0].energy,3-moves[pair[0]].cost);
    assert.equal(r.next[1].energy,3-moves[pair[1]].cost);
  }
  assert.equal(resolve(players,[3,2]).hit,1);
  assert.equal(resolve(players,[2,3]).hit,0);
  assert.equal(resolve(players,[1,1]).hit,-1);
  assert.equal(resolve(players,[0,0]).hit,-1);
  assert.equal(resolve(players,[1,2]).kind,'block');
  for(const hero of ids) {
    const mirror = battle(hero,hero,3);
    for(const id of skillsFor(mirror[0]).filter(m=>m>=2)) assert.equal(resolve(mirror,[id,id]).kind,'clash');
  }
  assert.equal(resolve(battle('queen','queen',3),[4,2]).kind,'clash');
  const low = battle('bear','queen',1);
  low[1].life=1;
  assert.equal(resolve(low,[2,4]).winner,0);
});

test('mantis can break with two charges, even separated by a guard', () => {
  for (const other of ['queen','bear']) {
    let players = start(['mantis',other]);
    assert.deepEqual(players.map(p=>costFor(p,3)),[2,3]);
    assert.equal(canUse(players[0],4),false);
    players = resolve(players,[0,0]).next;
    assert.equal(canUse(players[0],3),false);
    players = resolve(players,[1,1]).next;
    players = resolve(players,[0,0]).next;
    assert.deepEqual(players.map(p=>canUse(p,3)),[true,false]);
    const r = resolve(players,[3,1]);
    assert.equal(r.kind,'break');
    assert.deepEqual(r.next.map(p=>[p.life,p.energy]),[[3,0],[2,2]]);
    assert.equal(canUse(r.next[0],3),false);
  }
});

test('mantis spends two on every break without changing damage, priority or bear advantage', () => {
  const first = resolve(battle('mantis','queen',5),[3,4]);
  assert.equal(first.hit,1);
  const second = resolve(first.next,[3,3]);
  assert.equal(second.kind,'clash');
  assert.deepEqual(second.next.map(p=>[p.life,p.energy]),[[3,1],[2,2]]);
  const equal = resolve(battle('bear','mantis',3),[3,3]);
  assert.equal(equal.kind,'advantage');
  assert.deepEqual(equal.next.map(p=>[p.life,p.energy]),[[3,0],[2,1]]);
  assert.equal(resolve(battle('bear','mantis',2),[2,3]).hit,0);
  assert.equal(resolve(battle('mantis','bear',2),[2,1]).next[0].energy,1);
});

test('CPU can only break as mantis at two, or queen and bear at three', () => {
  for (const hero of ids) {
    for (const energy of [0,1,2,3]) {
      const players = battle('bear',hero,energy);
      const choices = Array.from({length:100},(_,i)=>cpu(players,[],()=>i/100));
      assert.equal(choices.includes(3),hero!=='aobing' && energy >= (hero==='mantis' ? 2 : 3));
      assert.ok(choices.every(i=>canUse(players[1],i)));
    }
  }
});

test('all 289 legal pairings across sixteen matchups are symmetric', () => {
  let count=0;
  for(const a of ids) for(const b of ids) {
    const players = battle(a,b,4);
    for(let i=0;i<moves.length;i++) for(let j=0;j<moves.length;j++) {
      if (!canUse(players[0],i) || !canUse(players[1],j)) continue;
      count++;
      const r = resolve(players,[i,j]);
      const reverse = resolve([...players].reverse(),[j,i]);
      assert.deepEqual(r.next,[...reverse.next].reverse());
      assert.equal(r.kind, reverse.kind);
      assert.equal(r.hit,reverse.hit<0 ? -1 : 1-reverse.hit);
      assert.equal(r.winner,reverse.winner<0 ? -1 : 1-reverse.winner);
    }
  }
  assert.equal(count,289);
});

test('only Ao Bing has tide in slot F, never break, and cannot lock down an opponent',()=>{
  const pair=battle('aobing','queen',6);
  assert.deepEqual(skillsFor(pair[0]),[0,1,2,5]);
  assert.equal(canUse(pair[0],3),false);
  assert.equal(canUse(pair[0],4),false);
  assert.equal(canUse(start(['aobing'])[0],5),false);
  assert.equal(resolve(pair,[3,0]).used[0],0);
  for(const hero of ids)assert.equal(canUse(battle(hero,'bear',4)[0],5),hero==='aobing');
  const r=resolve(pair,[5,0]);
  assert.equal(r.kind,'undertow');
  assert.equal(r.hit,-1);
  assert.deepEqual(r.next.map(p=>[p.life,p.energy]),[[3,6],[3,6]]);
  assert.equal(canUse(r.next[0],5),false);
  assert.equal(canUse(pair[0],5),true);
  const next=resolve(r.next,[1,0]).next;
  assert.equal(next[1].energy,7);
  assert.equal(canUse(next[0],5),true);
  assert.equal(cpu([...next].reverse(),[1],()=>.99),5);
  assert.notEqual(cpu([...r.next].reverse(),[1],()=>.99),5);
});

test('tide can finish a guarding opponent, loses to every attack and ties another tide',()=>{
  const players=battle('aobing','queen',3);
  players[1].life=1;
  const win=resolve(players,[5,1]);
  assert.equal(win.kind,'tide');
  assert.equal(win.winner,0);
  assert.deepEqual(win.next.map(p=>[p.life,p.energy]),[[3,2],[0,3]]);
  for(const m of [2,3,4]){
    const loss=resolve(players,[5,m]);
    assert.equal(loss.hit,0);
    assert.equal(loss.next[0].energy,2);
    assert.equal(loss.next[0].ebbing,true);
    assert.equal(loss.next[1].life,1);
  }
  const clash=resolve(battle('aobing','aobing',1),[5,5]);
  assert.equal(clash.kind,'clash');
  for(const p of clash.next)assert.deepEqual([p.life,p.energy,p.ebbing],[3,0,true]);
});

test('CPU has access to stings but cannot borrow the other hero’s moves', () => {
  const players = start(['bear','queen']);
  assert.equal(cpu(players,[],()=>.99),4);
  const spent = resolve(resolve(players,[0,4]).next,[0,4]).next;
  for (const pair of [spent,start()]) {
    for (let i=0;i<100;i++) assert.notEqual(cpu(pair,[4,1,3],()=>i/100),4);
  }
});
