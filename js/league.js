// League rules: building the table, tie-breakers and "is it mathematically
// decided yet?". No DOM in here, so everything runs in Node for the tests.

export const POINTS = { win: 3, draw: 1, loss: 0 };

// A score has to be a whole number. I capped it at 20 because nobody types
// 21 on purpose, it's almost always a typo like "1" + "1" glued together.
export const MAX_GOALS = 20;

export function parseScore(value) {
  if (value === '' || value === null || value === undefined) return null;
  const text = String(value).trim();
  if (!/^\d+$/.test(text)) return NaN;
  const goals = Number(text);
  return goals <= MAX_GOALS ? goals : NaN;
}

// A pick only counts when BOTH sides have a valid number. Half-typed scores
// ("2 x _") are treated as not played yet, so the table doesn't jump around
// while the user is still typing.
export function isComplete(result) {
  return Boolean(result) && Number.isInteger(result.home) && Number.isInteger(result.away);
}

// The screen keeps exactly what was typed ({ home: '2', away: '' }) so a
// half-typed score survives a reload. This turns it into numbers and drops
// anything incomplete or invalid.
export function readPicks(picks = {}) {
  const results = {};
  for (const [fixtureId, pick] of Object.entries(picks)) {
    const result = { home: parseScore(pick?.home), away: parseScore(pick?.away) };
    if (isComplete(result)) results[fixtureId] = result;
  }
  return results;
}

function startRow(team) {
  const base = team.record ?? {};
  return {
    id: team.id,
    name: team.name,
    played: base.played ?? 0,
    won: base.won ?? 0,
    drawn: base.drawn ?? 0,
    lost: base.lost ?? 0,
    goalsFor: base.goalsFor ?? 0,
    goalsAgainst: base.goalsAgainst ?? 0,
  };
}

function addMatch(row, scored, conceded) {
  row.played += 1;
  row.goalsFor += scored;
  row.goalsAgainst += conceded;
  if (scored > conceded) row.won += 1;
  else if (scored === conceded) row.drawn += 1;
  else row.lost += 1;
}

// teams: [{ id, name, record }]: record is the standings before the run-in.
// fixtures: [{ id, round, home, away }]: the matches still to be played.
// results: { [fixtureId]: { home, away } }: what the user picked so far.
export function buildTable(teams, fixtures, results = {}, tieBreakers = DEFAULT_TIE_BREAKERS) {
  const rows = new Map(teams.map((team) => [team.id, startRow(team)]));

  for (const fixture of fixtures) {
    const result = results[fixture.id];
    if (!isComplete(result)) continue;
    addMatch(rows.get(fixture.home), result.home, result.away);
    addMatch(rows.get(fixture.away), result.away, result.home);
  }

  const table = [...rows.values()].map((row) => ({
    ...row,
    goalDiff: row.goalsFor - row.goalsAgainst,
    points: row.won * POINTS.win + row.drawn * POINTS.draw,
  }));

  return sortTable(table, tieBreakers).map((row, index) => ({ ...row, position: index + 1 }));
}

// The order most Brazilian leagues start with. Real competitions have their
// own lists (some use head-to-head early on), so each league in the sample
// data can pass its own order.
export const DEFAULT_TIE_BREAKERS = ['points', 'won', 'goalDiff', 'goalsFor'];

export function compareRows(a, b, tieBreakers = DEFAULT_TIE_BREAKERS) {
  for (const field of tieBreakers) {
    if (a[field] !== b[field]) return b[field] - a[field];
  }
  // Last resort so the order never depends on how the array happened to be.
  // In real life this would be head-to-head or a draw.
  return a.name.localeCompare(b.name);
}

export function sortTable(table, tieBreakers = DEFAULT_TIE_BREAKERS) {
  return [...table].sort((a, b) => compareRows(a, b, tieBreakers));
}

// Tells which criterion separated two neighbours in the table. Handy on the
// screen: "level on points, ahead on wins".
export function decidedBy(a, b, tieBreakers = DEFAULT_TIE_BREAKERS) {
  return tieBreakers.find((field) => a[field] !== b[field]) ?? 'name';
}

export function pendingFixtures(fixtures, results = {}) {
  return fixtures.filter((fixture) => !isComplete(results[fixture.id]));
}

export function gamesLeft(teamId, pending) {
  return pending.filter((f) => f.home === teamId || f.away === teamId).length;
}

export function maxPoints(row, pending) {
  return row.points + gamesLeft(row.id, pending) * POINTS.win;
}

// For each team and each zone, answers one of three things:
//   'clinched'  = it will finish inside the zone whatever happens
//   'out'       = it can't finish inside the zone anymore
//   'open'      = still depends on the remaining games
//
// I only use points here, on purpose. If two teams can still end level on
// points, I treat it as "open", because tie-breakers depend on goals nobody
// knows yet. That makes the answer conservative: when the app says
// "clinched", it really is.
//
// zones: [{ id, from: 'top' | 'bottom', size }]
export function zoneStatus(table, pending, zones) {
  const total = table.length;
  const withMax = table.map((row) => ({ ...row, max: maxPoints(row, pending) }));
  const statuses = {};

  for (const row of withMax) {
    const others = withMax.filter((other) => other.id !== row.id);
    // Teams that can still finish level or above me.
    const canCatchMe = others.filter((o) => o.max >= row.points).length;
    // Teams that are already out of my reach.
    const alreadyAbove = others.filter((o) => o.points > row.max).length;
    // Teams that will surely finish below me.
    const surelyBelow = others.filter((o) => o.max < row.points).length;

    statuses[row.id] = {};
    for (const zone of zones) {
      if (pending.length === 0) {
        // Season over: the position decides, tie-breakers included.
        const inside = zone.from === 'top' ? row.position <= zone.size : row.position > total - zone.size;
        statuses[row.id][zone.id] = inside ? 'clinched' : 'out';
        continue;
      }

      let status = 'open';
      if (zone.from === 'top') {
        if (canCatchMe < zone.size) status = 'clinched';
        else if (alreadyAbove >= zone.size) status = 'out';
      } else {
        // Bottom zone (relegation): "out" here is the good news.
        if (surelyBelow >= zone.size) status = 'out';
        else if (alreadyAbove >= total - zone.size) status = 'clinched';
      }
      statuses[row.id][zone.id] = status;
    }
  }

  return statuses;
}

// Which zone a position falls into right now, for coloring the table rows.
export function zoneForPosition(position, total, zones) {
  return (
    zones.find((zone) => (zone.from === 'top' ? position <= zone.size : position > total - zone.size))?.id ?? null
  );
}

// Random scores for the "fill the rest" button. Plain Math.random gives silly
// results (7 x 6), so goals follow rough weights where 0, 1 and 2 are common
// and 4+ is rare. rng is a parameter so the tests can use a fixed sequence.
const GOAL_WEIGHTS = [0.3, 0.34, 0.21, 0.1, 0.05];

export function randomGoals(rng = Math.random) {
  let roll = rng();
  for (let goals = 0; goals < GOAL_WEIGHTS.length; goals += 1) {
    if (roll < GOAL_WEIGHTS[goals]) return goals;
    roll -= GOAL_WEIGHTS[goals];
  }
  return GOAL_WEIGHTS.length - 1;
}

// Fills only what the user left empty. Picks they typed are kept.
export function fillRandom(fixtures, results = {}, rng = Math.random) {
  const filled = { ...results };
  for (const fixture of pendingFixtures(fixtures, results)) {
    filled[fixture.id] = { home: randomGoals(rng), away: randomGoals(rng) };
  }
  return filled;
}
