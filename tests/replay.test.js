const { test } = require('node:test');
const assert = require('node:assert/strict');
const Duel = require('../src/duel.js');
const Replay = require('../src/replay.js');

function record(heroes, rounds) {
  const recording = Replay.create(heroes);
  const expected = [];
  let players = Duel.start(heroes);
  for (const choices of rounds) {
    const result = Duel.resolve(players, choices);
    Replay.append(recording, result.used);
    expected.push({ before: players, result, after: result.next });
    players = result.next;
  }
  return { recording, expected };
}

test('replay records its own heroes and choices', () => {
  const heroes = ['queen','bear'];
  const choices = [4,1];
  const recording = Replay.create(heroes);
  heroes[0] = 'mantis';
  Replay.append(recording, choices);
  choices[0] = 0;
  assert.deepEqual(recording, {
    version: 1,
    heroes: ['queen','bear'],
    rounds: [{ choices: [4,1] }]
  });
});

test('reconstructed frames exactly match queen poison, bear advantage and mantis break', () => {
  const matches = [
    { heroes:['queen','bear'], rounds:[[4,1],[4,1]], kind:'poison', winner:1 },
    { heroes:['bear','queen'], rounds:[[0,0],[2,4]], kind:'advantage', winner:-1 },
    { heroes:['mantis','queen'], rounds:[[0,0],[0,0],[3,1]], kind:'break', winner:-1 }
  ];
  for (const match of matches) {
    const { recording, expected } = record(match.heroes, match.rounds);
    const snapshot = JSON.stringify(recording);
    const actual = Replay.frames(recording);
    assert.deepEqual(actual, expected);
    assert.equal(actual.at(-1).result.kind, match.kind);
    assert.equal(actual.at(-1).result.winner, match.winner);
    assert.equal(JSON.stringify(recording), snapshot);
  }
});

test('actual fallback choices replay identically and every intermediate state is seekable', () => {
  const { recording, expected } = record(['mantis','queen'], [
    [null,3], [2,3], [0,0], [0,0], [3,1]
  ]);
  const frames = Replay.frames(recording);
  assert.deepEqual(frames[0].result.used, [0,0]);
  assert.deepEqual(frames[1].result.used, [2,0]);
  for (let i=0; i<frames.length; i++) {
    assert.deepEqual(Replay.frames(recording)[i], expected[i]);
  }
});
