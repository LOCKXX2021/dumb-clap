(function (root) {
  'use strict';
  const Duel = typeof module !== 'undefined' ? require('./duel.js') : root.Duel;

  const create = heroes => ({ version: 1, heroes: [...heroes], rounds: [] });

  function append(recording, choices) {
    recording.rounds.push({ choices: [...choices] });
  }

  function frames(recording) {
    let players = Duel.start(recording.heroes);
    return recording.rounds.map(round => {
      const before = players;
      const result = Duel.resolve(before, round.choices);
      players = result.next;
      return { before, result, after: players };
    });
  }

  const api = { create, append, frames };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Replay = api;
})(globalThis);
