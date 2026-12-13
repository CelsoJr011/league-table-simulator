// All the texts on the screen live here, so translating later is easy.
// Keys are grouped by screen area. Club names are not translated: a club is
// called the same thing in every language.

export const LANGUAGES = {
  en: { label: 'EN', locale: 'en-US', name: 'English' },
};

const messages = {
  en: {
    'page.title': 'League Table Simulator — run-in what-ifs',
    'header.subtitle': 'Pick the last results and see who goes up, who goes down and who is still alive',
    'header.language': 'Language',
    'header.reset': 'Reset everything',

    'league.label': 'League',
    'league.second-division': 'Second division (fictional)',
    'league.title-race': 'Title race (fictional)',
    'league.roundsLeft': '{n} rounds left',

    'focus.label': 'Team you are following',
    'focus.position': 'Position {n}',
    'focus.positionFirst': 'Position 1',
    'focus.points': '{n} pts',
    'focus.max': 'Max possible: {n} pts',
    'focus.gamesLeft': '{n} games left',
    'focus.gamesLeftOne': '1 game left',
    'focus.noGamesLeft': 'No games left',
    'focus.levelAbove': 'Level on points with {team}, behind on {criterion}.',
    'focus.levelBelow': 'Level on points with {team}, ahead on {criterion}.',
    'focus.hint': 'Tap any team in the table to follow it.',

    'criterion.points': 'points',
    'criterion.won': 'wins',
    'criterion.goalDiff': 'goal difference',
    'criterion.goalsFor': 'goals scored',
    'criterion.name': 'alphabetical order (last resort)',

    'zone.title': 'Title',
    'zone.promotion': 'Promotion · top {n}',
    'zone.continental': 'Continental cup · top {n}',
    'zone.relegation': 'Relegation · bottom {n}',

    'status.top.clinched': 'Clinched',
    'status.top.open': 'Still open',
    'status.top.out': 'Out of reach',
    'status.bottom.clinched': 'Relegated',
    'status.bottom.open': 'At risk',
    'status.bottom.out': 'Safe',

    'badge.title': 'Champion',
    'badge.promotion': 'Promoted',
    'badge.continental': 'Top {n}',
    'badge.relegation': 'Relegated',

    'fixtures.title': 'Remaining matches',
    'fixtures.hint': 'Type a score for any match you want to simulate. Matches left empty count as not played yet.',
    'fixtures.round': 'Round {n}',
    'fixtures.fillRandom': 'Fill the rest randomly',
    'fixtures.clear': 'Clear my picks',
    'fixtures.progress': '{done} of {total} matches simulated',
    'fixtures.invalid': 'Use whole numbers from 0 to {max}.',
    'fixtures.goalsFor': 'Goals for {team}',

    'table.title': 'Table',
    'table.pos': '#',
    'table.team': 'Team',
    'table.played': 'P',
    'table.won': 'W',
    'table.drawn': 'D',
    'table.lost': 'L',
    'table.goalDiff': 'GD',
    'table.points': 'Pts',
    'table.max': 'Max',
    'table.decided': 'Decided',
    'table.playedFull': 'Played',
    'table.wonFull': 'Won',
    'table.drawnFull': 'Drawn',
    'table.lostFull': 'Lost',
    'table.goalDiffFull': 'Goal difference',
    'table.pointsFull': 'Points',
    'table.maxFull': 'Most points still possible',
    'table.tieBreakers': 'Tie-breakers: {list}.',
    'table.follow': 'Follow {team}',

    'footer.text': 'Fictional leagues and results, built for study. Made by',
  },
};

const STORAGE_KEY = 'league-table-simulator:language';

// First visit: follow the browser language if it's one of ours, otherwise English.
export function detectLanguage() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && messages[saved]) return saved;
  } catch {
    // storage blocked, just fall through to the browser language
  }
  const browser = (globalThis.navigator?.language || 'en').slice(0, 2).toLowerCase();
  return messages[browser] ? browser : 'en';
}

export function saveLanguage(lang) {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // not a big deal: the choice just won't be remembered next time
  }
}

// Looks up a key and fills {placeholders}. Falls back to English, and then to
// the key itself, so a missing translation shows up on screen instead of crashing.
export function translate(lang, key, params = {}) {
  const text = messages[lang]?.[key] ?? messages.en[key] ?? key;
  return text.replace(/\{(\w+)\}/g, (_, name) => (name in params ? params[name] : `{${name}}`));
}

// Exported only for the tests, to make sure no language is missing a key.
export function allKeys(lang) {
  return Object.keys(messages[lang] ?? {});
}
