const { test } = require('node:test');
const assert = require('node:assert/strict');
const { start, resolve, canUse, cpu, atRisk } = require('../src/duel.js');
const pos = (e, life = 3) => ({ life, energy: e });

test('all sixteen legal pairs settle simultaneously, without mutating the snapshot', () => {
  // Row = blue action, column = red. Values name the side taking damage.
  const victim = [
    [-1, -1, 0, 0],
    [-1, -1,-1, 0],
    [ 1, -1,-1, 0],
    [ 1,  1, 1,-1]
  ];
  for (let a = 0; a < 4; a++) {
    for (let b = 0; b < 4; b++) {
      const before = [pos(3),pos(3)];
      const r = resolve(before,[a,b]);
      assert.equal(r.hit, victim[a][b], [a,b].join(' vs '));
      assert.deepEqual(r.next.map(p=>p.energy),[a,b].map(i=>[4,3,2,0][i]));
      assert.deepEqual(r.next.map(p=>p.life),[0,1].map(i=>3 - Number(i===r.hit)));
      assert.deepEqual(before,[pos(3),pos(3)]);
      assert.equal(r.winner,-1);
      assert.deepEqual(r.next,resolve(before,[b,a]).next.reverse());
    }
  }
});

test('equal attacks spend both costs, and a superior attack decides the last point', () => {
  assert.equal(resolve([pos(1),pos(1)],[2,2]).kind, 'clash');
  assert.equal(resolve([pos(3),pos(3)],[3,3]).kind, 'clash');
  assert.equal(resolve([pos(1,1),pos(3,1)],[2,3]).winner,1);
  assert.equal(resolve([pos(3,1),pos(1,1)],[3,2]).winner,0);
  assert.equal(resolve([pos(1,1),pos(1,1)],[2,2]).winner,-1);
});

test('no cap on energy, free repeated blocks, and a way through defense', () => {
  let players = start();
  for (let i = 0; i < 200; i++) players = resolve(players,[1,0]).next;
  assert.deepEqual(players.map(p=>p.energy),[0,200]);
  assert.equal(resolve(players,[1,2]).kind,'block');
  assert.deepEqual(resolve(players,[1,3]).next.map(p=>[p.life,p.energy]),[[2,0],[3,197]]);
});

test('missing choices charge; an interrupted charge still earns one point', () => {
  assert.deepEqual(resolve(start(),[null,null]).next.map(p=>p.energy),[1,1]);
  assert.deepEqual(resolve([pos(0),pos(1)],[null,2]).next,[pos(1,2),pos(0)]);
  assert.equal(canUse(pos(0),2),false);
  assert.equal(canUse(pos(2),3),false);
  assert.deepEqual(resolve(start(),[2,3]).next.map(p=>p.energy),[1,1]);
});

test('CPU decisions are legal for each energy level and history', () => {
  for (const a of [0,1,2,3,4]) for (const b of [0,1,2,3,4]) {
    for (const past of [[], [0,0,0], [1,2,1,3], [2,2,2]]) {
      for (const n of [0,.25,.5,.75,.9999]) {
        const chosen = cpu([pos(a),pos(b)],past,()=>n);
        assert.ok(canUse(pos(b),chosen));
      }
    }
  }
});
