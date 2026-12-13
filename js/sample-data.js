// Two fictional leagues for the demo. Ponte Preta and Barcelona are the only
// real names. Every other club, every record and every fixture is made up.
//
// I generated the records with a small seeded simulation and then checked the
// totals by hand: wins add up to losses, goals scored add up to goals
// conceded, and every team has played the same number of games. A table that
// doesn't add up is the first thing a football fan would notice.
//
// `record` is the standings before the run-in. `fixtures` are the games left,
// grouped by round, and each team plays exactly once per round.

const record = (played, won, drawn, lost, goalsFor, goalsAgainst) => ({
  played, won, drawn, lost, goalsFor, goalsAgainst,
});

// Turns [['POR', 'PON'], ...] per round into fixture objects with stable ids,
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

const secondDivision = {
  id: 'second-division',
  focusTeam: 'PON',
  totalRounds: 22,
  // Promotion first so a team in the top 4 is painted green, not red.
  zones: [
    { id: 'promotion', from: 'top', size: 4 },
    { id: 'relegation', from: 'bottom', size: 2 },
  ],
  tieBreakers: ['points', 'won', 'goalDiff', 'goalsFor'],
  teams: [
    { id: 'PON', name: 'Ponte Preta', record: record(19, 8, 7, 4, 20, 14) },
    { id: 'VAL', name: 'Vale Verde EC', record: record(19, 11, 3, 5, 30, 18) },
    { id: 'LAG', name: 'Lagoa Azul FC', record: record(19, 10, 4, 5, 27, 20) },
    { id: 'POR', name: 'Portal FC', record: record(19, 9, 4, 6, 31, 25) },
    { id: 'SER', name: 'Serrano FC', record: record(19, 9, 4, 6, 29, 24) },
    { id: 'TAB', name: 'Atlético Tabocas', record: record(19, 8, 5, 6, 28, 22) },
    { id: 'MAR', name: 'Maré Alta FC', record: record(19, 7, 6, 6, 20, 19) },
    { id: 'SAN', name: 'Santa Brisa EC', record: record(19, 6, 4, 9, 20, 32) },
    { id: 'CAN', name: 'Canavial EC', record: record(19, 6, 3, 10, 25, 28) },
    { id: 'CAM', name: 'Campo Novo FC', record: record(19, 5, 6, 8, 19, 25) },
    { id: 'RIB', name: 'Ribeirão Seco EC', record: record(19, 5, 2, 12, 15, 25) },
    { id: 'IPE', name: 'Ipê Amarelo FC', record: record(19, 3, 6, 10, 14, 26) },
  ],
  fixtures: makeFixtures('second-division', [
    [['POR', 'PON'], ['VAL', 'CAN'], ['SER', 'RIB'], ['IPE', 'LAG'], ['SAN', 'MAR'], ['TAB', 'CAM']],
    [['PON', 'VAL'], ['POR', 'SER'], ['CAN', 'IPE'], ['RIB', 'SAN'], ['LAG', 'TAB'], ['MAR', 'CAM']],
    [['SER', 'PON'], ['IPE', 'VAL'], ['SAN', 'POR'], ['TAB', 'CAN'], ['CAM', 'RIB'], ['MAR', 'LAG']],
  ], 20),
};

const titleRace = {
  id: 'title-race',
  focusTeam: 'BAR',
  totalRounds: 18,
  zones: [
    { id: 'title', from: 'top', size: 1 },
    { id: 'continental', from: 'top', size: 4 },
    { id: 'relegation', from: 'bottom', size: 2 },
  ],
  tieBreakers: ['points', 'goalDiff', 'goalsFor', 'won'],
  teams: [
    { id: 'BAR', name: 'Barcelona', record: record(16, 9, 5, 2, 29, 18) },
    { id: 'MON', name: 'CD Montebajo', record: record(16, 10, 3, 3, 27, 16) },
    { id: 'ROC', name: 'Roca Negra CF', record: record(16, 10, 3, 3, 24, 16) },
    { id: 'COS', name: 'Costa Clara CF', record: record(16, 7, 5, 4, 25, 18) },
    { id: 'SIE', name: 'Sierra Alta CF', record: record(16, 6, 3, 7, 20, 21) },
    { id: 'ALT', name: 'Altamar CD', record: record(16, 5, 3, 8, 24, 29) },
    { id: 'PUE', name: 'Puerto Viejo UD', record: record(16, 4, 5, 7, 17, 24) },
    { id: 'VIL', name: 'Villaplata CF', record: record(16, 3, 5, 8, 15, 22) },
    { id: 'LLA', name: 'Llanura FC', record: record(16, 2, 7, 7, 11, 14) },
    { id: 'RIO', name: 'Río Seco CD', record: record(16, 2, 5, 9, 12, 26) },
  ],
  fixtures: makeFixtures('title-race', [
    [['BAR', 'SIE'], ['PUE', 'MON'], ['VIL', 'RIO'], ['COS', 'ALT'], ['ROC', 'LLA']],
    [['MON', 'BAR'], ['RIO', 'SIE'], ['ALT', 'PUE'], ['LLA', 'VIL'], ['ROC', 'COS']],
  ], 17),
};

export const LEAGUES = [secondDivision, titleRace];

export function findLeague(id) {
  return LEAGUES.find((league) => league.id === id) ?? LEAGUES[0];
}
