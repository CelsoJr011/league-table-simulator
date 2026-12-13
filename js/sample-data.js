// Two leagues for the demo, with the real clubs of the Série B 2026 and of
// LaLiga 2025/26. The clubs are real, the numbers are not: every record and
// every remaining fixture below is made up, so nobody should read this as
// the real table of those seasons.
//
// I generated the records with a small seeded simulation and then checked the
// totals: wins add up to losses, goals scored add up to goals conceded, and
// every team has played the same number of games. A table that doesn't add
// up is the first thing a football fan would notice.
//
// `record` is the standings before the run-in. `fixtures` are the games left,
// grouped by round, and each team plays exactly once per round.

const record = (played, won, drawn, lost, goalsFor, goalsAgainst) => ({
  played, won, drawn, lost, goalsFor, goalsAgainst,
});

// Turns [['CEA', 'PON'], ...] per round into fixture objects with stable ids,
// so saved picks still match after a reload.
function makeFixtures(leagueId, rounds, firstRound) {
  return rounds.flatMap((matches, index) =>
    matches.map(([home, away]) => ({
      id: `${leagueId}-${firstRound + index}-${home}-${away}`,
      round: firstRound + index,
      home,
      away,
    })),
  );
}

// Série B 2026 format: 1st and 2nd go straight up, 3rd to 6th play a playoff
// for the other two spots, and the bottom four go down. Promotion comes
// before the playoff in the list, so the first two rows get the promotion
// color and the next four the playoff color.
const serieB = {
  id: 'serie-b-2026',
  focusTeam: 'PON',
  totalRounds: 38,
  zones: [
    { id: 'promotion', from: 'top', size: 2 },
    { id: 'playoff', from: 'top', size: 6 },
    { id: 'relegation', from: 'bottom', size: 4 },
  ],
  tieBreakers: ['points', 'won', 'goalDiff', 'goalsFor'],
  teams: [
    { id: 'CEA', name: 'Ceará', record: record(35, 19, 6, 10, 57, 35) },
    { id: 'FOR', name: 'Fortaleza', record: record(35, 19, 6, 10, 49, 29) },
    { id: 'GOI', name: 'Goiás', record: record(35, 18, 9, 8, 49, 33) },
    { id: 'PON', name: 'Ponte Preta', record: record(35, 18, 7, 10, 43, 30) },
    { id: 'CRI', name: 'Criciúma', record: record(35, 14, 12, 9, 46, 38) },
    { id: 'BFS', name: 'Botafogo-SP', record: record(35, 14, 9, 12, 40, 43) },
    { id: 'AME', name: 'América-MG', record: record(35, 12, 15, 8, 38, 29) },
    { id: 'ACG', name: 'Atlético-GO', record: record(35, 14, 7, 14, 41, 35) },
    { id: 'AVA', name: 'Avaí', record: record(35, 11, 16, 8, 39, 32) },
    { id: 'CUI', name: 'Cuiabá', record: record(35, 13, 8, 14, 44, 50) },
    { id: 'OPE', name: 'Operário-PR', record: record(35, 13, 7, 15, 39, 46) },
    { id: 'ATH', name: 'Athletic-MG', record: record(35, 12, 9, 14, 43, 47) },
    { id: 'SBE', name: 'São Bernardo', record: record(35, 12, 7, 16, 34, 53) },
    { id: 'LON', name: 'Londrina', record: record(35, 10, 12, 13, 36, 39) },
    { id: 'NOV', name: 'Novorizontino', record: record(35, 8, 18, 9, 33, 37) },
    { id: 'NAU', name: 'Náutico', record: record(35, 11, 7, 17, 34, 44) },
    { id: 'VIL', name: 'Vila Nova', record: record(35, 9, 13, 13, 31, 38) },
    { id: 'SPO', name: 'Sport', record: record(35, 9, 11, 15, 31, 40) },
    { id: 'JUV', name: 'Juventude', record: record(35, 8, 12, 15, 32, 45) },
    { id: 'CRB', name: 'CRB', record: record(35, 7, 7, 21, 32, 48) },
  ],
  fixtures: makeFixtures('serie-b-2026', [
    [['ATH', 'BFS'], ['GOI', 'NOV'], ['SBE', 'CRI'], ['ACG', 'OPE'], ['SPO', 'LON'], ['JUV', 'NAU'], ['AME', 'CUI'], ['CEA', 'PON'], ['VIL', 'CRB'], ['FOR', 'AVA']],
    [['BFS', 'GOI'], ['ATH', 'SBE'], ['NOV', 'ACG'], ['CRI', 'SPO'], ['OPE', 'JUV'], ['LON', 'AME'], ['NAU', 'CEA'], ['CUI', 'VIL'], ['PON', 'FOR'], ['CRB', 'AVA']],
    [['SBE', 'BFS'], ['ACG', 'GOI'], ['SPO', 'ATH'], ['JUV', 'NOV'], ['AME', 'CRI'], ['CEA', 'OPE'], ['VIL', 'LON'], ['FOR', 'NAU'], ['AVA', 'CUI'], ['CRB', 'PON']],
  ], 36),
};

const laLiga = {
  id: 'laliga-2025-26',
  focusTeam: 'BAR',
  totalRounds: 38,
  zones: [
    { id: 'title', from: 'top', size: 1 },
    { id: 'continental', from: 'top', size: 4 },
    { id: 'relegation', from: 'bottom', size: 3 },
  ],
  // LaLiga really starts with head-to-head, which isn't implemented yet
  // (see the README), so this is a simplified order.
  tieBreakers: ['points', 'goalDiff', 'goalsFor', 'won'],
  teams: [
    { id: 'ATM', name: 'Atlético de Madrid', record: record(36, 22, 6, 8, 46, 28) },
    { id: 'BAR', name: 'Barcelona', record: record(36, 22, 6, 8, 51, 34) },
    { id: 'RMA', name: 'Real Madrid', record: record(36, 22, 5, 9, 60, 28) },
    { id: 'ATH', name: 'Athletic Club', record: record(36, 20, 8, 8, 62, 34) },
    { id: 'RSO', name: 'Real Sociedad', record: record(36, 18, 8, 10, 41, 34) },
    { id: 'RAY', name: 'Rayo Vallecano', record: record(36, 17, 7, 12, 52, 36) },
    { id: 'VIL', name: 'Villarreal', record: record(36, 14, 15, 7, 52, 33) },
    { id: 'GIR', name: 'Girona', record: record(36, 15, 7, 14, 35, 38) },
    { id: 'BET', name: 'Real Betis', record: record(36, 14, 10, 12, 43, 43) },
    { id: 'ESP', name: 'Espanyol', record: record(36, 13, 11, 12, 42, 37) },
    { id: 'SEV', name: 'Sevilla', record: record(36, 13, 9, 14, 41, 50) },
    { id: 'OSA', name: 'Osasuna', record: record(36, 12, 6, 18, 36, 41) },
    { id: 'ALA', name: 'Alavés', record: record(36, 12, 5, 19, 44, 56) },
    { id: 'CEL', name: 'Celta de Vigo', record: record(36, 11, 7, 18, 48, 56) },
    { id: 'VAL', name: 'Valencia', record: record(36, 10, 10, 16, 34, 51) },
    { id: 'GET', name: 'Getafe', record: record(36, 10, 7, 19, 32, 40) },
    { id: 'ELC', name: 'Elche', record: record(36, 10, 6, 20, 35, 58) },
    { id: 'MLL', name: 'Mallorca', record: record(36, 7, 15, 14, 41, 54) },
    { id: 'LEV', name: 'Levante', record: record(36, 7, 13, 16, 30, 44) },
    { id: 'OVI', name: 'Real Oviedo', record: record(36, 7, 7, 22, 22, 52) },
  ],
  fixtures: makeFixtures('laliga-2025-26', [
    [['VIL', 'RMA'], ['BET', 'GIR'], ['ATH', 'RSO'], ['ALA', 'OSA'], ['GET', 'ESP'], ['ATM', 'VAL'], ['CEL', 'MLL'], ['SEV', 'BAR'], ['ELC', 'LEV'], ['OVI', 'RAY']],
    [['GIR', 'VIL'], ['RSO', 'RMA'], ['OSA', 'BET'], ['ESP', 'ATH'], ['VAL', 'ALA'], ['MLL', 'GET'], ['BAR', 'ATM'], ['LEV', 'CEL'], ['RAY', 'SEV'], ['OVI', 'ELC']],
  ], 37),
};

export const LEAGUES = [serieB, laLiga];

export function findLeague(id) {
  return LEAGUES.find((league) => league.id === id) ?? LEAGUES[0];
}
