// Texts for the three languages I speak: English, Portuguese and French.
// Keys are grouped by screen area. Club names are not translated: a club is
// called the same thing in every language.

export const LANGUAGES = {
  en: { label: 'EN', locale: 'en-US', name: 'English' },
  pt: { label: 'PT', locale: 'pt-BR', name: 'Português' },
  fr: { label: 'FR', locale: 'fr-FR', name: 'Français' },
};

const messages = {
  en: {
    'page.title': 'League Table Simulator — run-in what-ifs',
    'header.subtitle': 'Pick the last results and see who goes up, who goes down and who is still alive',
    'header.language': 'Language',
    'header.reset': 'Reset everything',

    'league.label': 'League',
    'league.serie-b-2026': 'Série B 2026',
    'league.laliga-2025-26': 'LaLiga 2025/26',
    'league.roundsLeft': '{n} rounds left',
    'league.note': 'Real clubs, made-up numbers: the records and the remaining fixtures are fictional.',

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
    'zone.promotion': 'Direct promotion · top {n}',
    'zone.playoff': 'Playoff · up to {n}th',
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
    'badge.playoff': 'Top {n}',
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

    'footer.text': 'Real clubs, fictional numbers, built for study. Made by',
  },

  pt: {
    'page.title': 'Simulador de Tabela — reta final',
    'header.subtitle': 'Escolha os últimos resultados e veja quem sobe, quem cai e quem ainda tem chance',
    'header.language': 'Idioma',
    'header.reset': 'Recomeçar do zero',

    'league.label': 'Campeonato',
    'league.serie-b-2026': 'Série B 2026',
    'league.laliga-2025-26': 'LaLiga 2025/26',
    'league.roundsLeft': 'faltam {n} rodadas',
    'league.note': 'Clubes reais, números inventados: a campanha e os jogos restantes são fictícios.',

    'focus.label': 'Time que você está acompanhando',
    'focus.position': '{n}º lugar',
    'focus.positionFirst': '1º lugar',
    'focus.points': '{n} pts',
    'focus.max': 'Máximo possível: {n} pts',
    'focus.gamesLeft': 'faltam {n} jogos',
    'focus.gamesLeftOne': 'falta 1 jogo',
    'focus.noGamesLeft': 'Sem jogos restantes',
    'focus.levelAbove': 'Empatado em pontos com {team}, atrás no critério {criterion}.',
    'focus.levelBelow': 'Empatado em pontos com {team}, à frente no critério {criterion}.',
    'focus.hint': 'Toque em qualquer time da tabela para acompanhá-lo.',

    'criterion.points': 'pontos',
    'criterion.won': 'vitórias',
    'criterion.goalDiff': 'saldo de gols',
    'criterion.goalsFor': 'gols marcados',
    'criterion.name': 'ordem alfabética (último recurso)',

    'zone.title': 'Título',
    'zone.promotion': 'Acesso direto · {n} primeiros',
    'zone.playoff': 'Playoff · até o {n}º',
    'zone.continental': 'Copa continental · {n} primeiros',
    'zone.relegation': 'Rebaixamento · {n} últimos',

    'status.top.clinched': 'Garantido',
    'status.top.open': 'Em aberto',
    'status.top.out': 'Fora de alcance',
    'status.bottom.clinched': 'Rebaixado',
    'status.bottom.open': 'Ameaçado',
    'status.bottom.out': 'Livre',

    'badge.title': 'Campeão',
    'badge.promotion': 'Acesso',
    'badge.playoff': 'Top {n}',
    'badge.continental': 'Top {n}',
    'badge.relegation': 'Rebaixado',

    'fixtures.title': 'Jogos restantes',
    'fixtures.hint': 'Digite o placar dos jogos que quiser simular. Jogo em branco conta como ainda não disputado.',
    'fixtures.round': '{n}ª rodada',
    'fixtures.fillRandom': 'Preencher o resto no sorteio',
    'fixtures.clear': 'Limpar meus palpites',
    'fixtures.progress': '{done} de {total} jogos simulados',
    'fixtures.invalid': 'Use números inteiros de 0 a {max}.',
    'fixtures.goalsFor': 'Gols: {team}',

    'table.title': 'Classificação',
    'table.pos': '#',
    'table.team': 'Time',
    'table.played': 'J',
    'table.won': 'V',
    'table.drawn': 'E',
    'table.lost': 'D',
    'table.goalDiff': 'SG',
    'table.points': 'Pts',
    'table.max': 'Máx',
    'table.decided': 'Definido',
    'table.playedFull': 'Jogos',
    'table.wonFull': 'Vitórias',
    'table.drawnFull': 'Empates',
    'table.lostFull': 'Derrotas',
    'table.goalDiffFull': 'Saldo de gols',
    'table.pointsFull': 'Pontos',
    'table.maxFull': 'Máximo de pontos ainda possível',
    'table.tieBreakers': 'Critérios de desempate: {list}.',
    'table.follow': 'Acompanhar {team}',

    'footer.text': 'Clubes reais, números fictícios, projeto de estudo. Feito por',
  },

  fr: {
    'page.title': 'Simulateur de classement — sprint final',
    'header.subtitle': 'Choisissez les derniers résultats et voyez qui monte, qui descend et qui y croit encore',
    'header.language': 'Langue',
    'header.reset': 'Tout réinitialiser',

    'league.label': 'Championnat',
    'league.serie-b-2026': 'Série B 2026',
    'league.laliga-2025-26': 'LaLiga 2025/26',
    'league.roundsLeft': 'encore {n} journées',
    'league.note': 'Clubs réels, chiffres inventés : le bilan et les matchs restants sont fictifs.',

    'focus.label': 'Équipe suivie',
    'focus.position': '{n}e place',
    'focus.positionFirst': '1re place',
    'focus.points': '{n} pts',
    'focus.max': 'Maximum possible : {n} pts',
    'focus.gamesLeft': 'encore {n} matchs',
    'focus.gamesLeftOne': 'encore 1 match',
    'focus.noGamesLeft': 'Plus aucun match',
    'focus.levelAbove': 'À égalité de points avec {team}, mais derrière au critère « {criterion} ».',
    'focus.levelBelow': 'À égalité de points avec {team}, mais devant au critère « {criterion} ».',
    'focus.hint': 'Touchez une équipe du classement pour la suivre.',

    'criterion.points': 'points',
    'criterion.won': 'victoires',
    'criterion.goalDiff': 'différence de buts',
    'criterion.goalsFor': 'buts marqués',
    'criterion.name': 'ordre alphabétique (dernier recours)',

    'zone.title': 'Titre',
    'zone.promotion': 'Montée directe · {n} premiers',
    'zone.playoff': 'Barrages · jusqu’à la {n}e place',
    'zone.continental': 'Coupe continentale · {n} premiers',
    'zone.relegation': 'Relégation · {n} derniers',

    'status.top.clinched': 'Assuré',
    'status.top.open': 'Encore ouvert',
    'status.top.out': 'Hors de portée',
    'status.bottom.clinched': 'Relégué',
    'status.bottom.open': 'Menacé',
    'status.bottom.out': 'Maintenu',

    'badge.title': 'Champion',
    'badge.promotion': 'Promu',
    'badge.playoff': 'Top {n}',
    'badge.continental': 'Top {n}',
    'badge.relegation': 'Relégué',

    'fixtures.title': 'Matchs restants',
    'fixtures.hint': 'Saisissez le score des matchs que vous voulez simuler. Un match laissé vide compte comme pas encore joué.',
    'fixtures.round': '{n}e journée',
    'fixtures.fillRandom': 'Compléter au hasard',
    'fixtures.clear': 'Effacer mes pronostics',
    'fixtures.progress': 'Matchs simulés : {done} sur {total}',
    'fixtures.invalid': 'Utilisez des nombres entiers de 0 à {max}.',
    'fixtures.goalsFor': 'Buts : {team}',

    'table.title': 'Classement',
    'table.pos': '#',
    'table.team': 'Équipe',
    'table.played': 'J',
    'table.won': 'G',
    'table.drawn': 'N',
    'table.lost': 'P',
    'table.goalDiff': 'Diff.',
    'table.points': 'Pts',
    'table.max': 'Max',
    'table.decided': 'Acquis',
    'table.playedFull': 'Matchs joués',
    'table.wonFull': 'Gagnés',
    'table.drawnFull': 'Nuls',
    'table.lostFull': 'Perdus',
    'table.goalDiffFull': 'Différence de buts',
    'table.pointsFull': 'Points',
    'table.maxFull': 'Maximum de points encore possible',
    'table.tieBreakers': 'Critères de départage : {list}.',
    'table.follow': 'Suivre {team}',

    'footer.text': 'Clubs réels, chiffres fictifs, projet d’étude. Réalisé par',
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
