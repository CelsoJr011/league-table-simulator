import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  parseScore, readPicks, buildTable, decidedBy, pendingFixtures, maxPoints,
  zoneStatus, zoneForPosition, randomGoals, fillRandom,
} from '../js/league.js';
import { LEAGUES } from '../js/sample-data.js';

// A tiny four-team league, small enough to check every number by hand.
const teams = [
  { id: 'A', name: 'Alpha', record: { played: 4, won: 3, drawn: 1, lost: 0, goalsFor: 8, goalsAgainst: 2 } },
  { id: 'B', name: 'Bravo', record: { played: 4, won: 2, drawn: 1, lost: 1, goalsFor: 6, goalsAgainst: 4 } },
  { id: 'C', name: 'Charlie', record: { played: 4, won: 1, drawn: 1, lost: 2, goalsFor: 3, goalsAgainst: 5 } },
  { id: 'D', name: 'Delta', record: { played: 4, won: 0, drawn: 1, lost: 3, goalsFor: 1, goalsAgainst: 7 } },
];
const fixtures = [
  { id: 'f1', round: 5, home: 'A', away: 'B' },
  { id: 'f2', round: 5, home: 'C', away: 'D' },
  { id: 'f3', round: 6, home: 'B', away: 'C' },
  { id: 'f4', round: 6, home: 'D', away: 'A' },
];
const zones = [
  { id: 'title', from: 'top', size: 1 },
  { id: 'relegation', from: 'bottom', size: 1 },
];

test('reads scores: whole numbers only, empty means not played', () => {
  assert.equal(parseScore('3'), 3);
  assert.equal(parseScore(' 0 '), 0);
  assert.equal(parseScore(''), null);
  assert.ok(Number.isNaN(parseScore('-1')));
  assert.ok(Number.isNaN(parseScore('1.5')));
  assert.ok(Number.isNaN(parseScore('21')));
});

test('ignores half-typed and invalid picks', () => {
  const results = readPicks({
    f1: { home: '2', away: '1' },
    f2: { home: '1', away: '' },
    f3: { home: 'x', away: '0' },
  });
  assert.deepEqual(results, { f1: { home: 2, away: 1 } });
});

test('builds the table from the base record plus the picks', () => {
  const table = buildTable(teams, fixtures, { f1: { home: 0, away: 2 } });
  const bravo = table.find((row) => row.id === 'B');
  assert.equal(bravo.played, 5);
  assert.equal(bravo.won, 3);
  assert.equal(bravo.points, 10);
  assert.equal(bravo.goalDiff, 4);
  // Alpha lost but both have 10 points, 3 wins, GD +4 and 8 goals scored.
  // Everything is level, so the last resort (the name) decides.
  assert.deepEqual(table.slice(0, 2).map((r) => r.id), ['A', 'B']);
  assert.equal(decidedBy(table[0], table[1]), 'name');
});

test('tie-breakers follow the order given by the league', () => {
  const level = [
    { id: 'X', name: 'X', record: { played: 3, won: 1, drawn: 2, lost: 0, goalsFor: 5, goalsAgainst: 1 } },
    { id: 'Y', name: 'Y', record: { played: 3, won: 1, drawn: 2, lost: 0, goalsFor: 3, goalsAgainst: 2 } },
    { id: 'Z', name: 'Z', record: { played: 5, won: 0, drawn: 5, lost: 0, goalsFor: 9, goalsAgainst: 0 } },
  ];
  // All on 5 points. Z got there with draws only but has the best goal difference.
  const byWins = buildTable(level, [], {}, ['points', 'won', 'goalDiff']);
  assert.deepEqual(byWins.map((r) => r.id), ['X', 'Y', 'Z']);
  assert.equal(decidedBy(byWins[0], byWins[1], ['points', 'won', 'goalDiff']), 'goalDiff');

  const byGoalDiff = buildTable(level, [], {}, ['points', 'goalDiff', 'won']);
  assert.deepEqual(byGoalDiff.map((r) => r.id), ['Z', 'X', 'Y']);
});

test('maximum points counts only the games still open', () => {
  const results = { f1: { home: 1, away: 1 } };
  const table = buildTable(teams, fixtures, results);
  const pending = pendingFixtures(fixtures, results);
  const alpha = table.find((row) => row.id === 'A');
  assert.equal(alpha.points, 11);
  assert.equal(maxPoints(alpha, pending), 14);
});

test('title is clinched only when nobody can reach the leader on points', () => {
  // Alpha and Bravo draw: Alpha 11, Bravo 8 with one game left (max 11).
  // A tie on points is still possible, so it must stay "open".
  let results = { f1: { home: 1, away: 1 }, f2: { home: 0, away: 0 } };
  let table = buildTable(teams, fixtures, results);
  let status = zoneStatus(table, pendingFixtures(fixtures, results), zones);
  assert.equal(status.A.title, 'open');

  // Bravo draws again in round 6 (9 points, nothing left): nobody reaches 11.
  results = { ...results, f3: { home: 1, away: 1 } };
  table = buildTable(teams, fixtures, results);
  status = zoneStatus(table, pendingFixtures(fixtures, results), zones);
  assert.equal(status.A.title, 'clinched');
  assert.equal(status.B.title, 'out');
});

test('relegation: "out" means safe, "clinched" means down', () => {
  const results = { f1: { home: 1, away: 0 }, f2: { home: 2, away: 0 } };
  const table = buildTable(teams, fixtures, results);
  const status = zoneStatus(table, pendingFixtures(fixtures, results), zones);
  // Delta has 1 point and one game left (max 4). Charlie already has 7.
  assert.equal(status.C.relegation, 'out');
  assert.equal(status.D.relegation, 'clinched');
});

test('when the season is over the final position decides, tie-breakers included', () => {
  const results = {
    f1: { home: 1, away: 2 }, f2: { home: 0, away: 0 },
    f3: { home: 0, away: 0 }, f4: { home: 0, away: 0 },
  };
  const table = buildTable(teams, fixtures, results);
  const status = zoneStatus(table, [], zones);
  // Alpha and Bravo finish on 11 points; Alpha is ahead on goal difference (+5 x +3).
  assert.equal(table[0].id, 'A');
  assert.equal(status.A.title, 'clinched');
  assert.equal(status.B.title, 'out');
  assert.equal(decidedBy(table[0], table[1]), 'goalDiff');
});

test('colors the row by the first zone that matches', () => {
  const many = [{ id: 'title', from: 'top', size: 1 }, { id: 'cup', from: 'top', size: 4 }, { id: 'down', from: 'bottom', size: 2 }];
  assert.equal(zoneForPosition(1, 10, many), 'title');
  assert.equal(zoneForPosition(3, 10, many), 'cup');
  assert.equal(zoneForPosition(6, 10, many), null);
  assert.equal(zoneForPosition(9, 10, many), 'down');
});

test('random goals stay realistic and only fill empty matches', () => {
  const sequence = [0.1, 0.5, 0.99, 0.7];
  let i = 0;
  const fakeRng = () => sequence[i++ % sequence.length];
  assert.equal(randomGoals(() => 0.1), 0);
  assert.equal(randomGoals(() => 0.5), 1);
  assert.equal(randomGoals(() => 0.999), 4);

  const filled = fillRandom(fixtures, { f1: { home: 3, away: 3 } }, fakeRng);
  assert.deepEqual(filled.f1, { home: 3, away: 3 });
  assert.equal(Object.keys(filled).length, 4);
  for (const result of Object.values(filled)) {
    assert.ok(result.home >= 0 && result.home <= 4);
  }
});

test('sample leagues add up', () => {
  for (const league of LEAGUES) {
    const records = league.teams.map((t) => t.record);
    const sum = (field) => records.reduce((total, r) => total + r[field], 0);
    assert.equal(sum('won'), sum('lost'), `${league.id}: wins and losses`);
    assert.equal(sum('goalsFor'), sum('goalsAgainst'), `${league.id}: goals`);
    assert.equal(sum('drawn') % 2, 0, `${league.id}: draws come in pairs`);
    for (const r of records) assert.equal(r.won + r.drawn + r.lost, r.played);

    // Every team plays exactly once per remaining round.
    const rounds = new Set(league.fixtures.map((f) => f.round));
    for (const round of rounds) {
      const playing = league.fixtures.filter((f) => f.round === round).flatMap((f) => [f.home, f.away]);
      assert.equal(new Set(playing).size, league.teams.length, `${league.id}: round ${round}`);
    }
    assert.equal(records[0].played + rounds.size, league.totalRounds);
  }
});
