import {
  MAX_GOALS, parseScore, readPicks, buildTable, decidedBy, pendingFixtures,
  gamesLeft, maxPoints, zoneStatus, zoneForPosition, fillRandom,
} from './league.js';
import { LEAGUES, findLeague } from './sample-data.js';
import { LANGUAGES, detectLanguage, saveLanguage, translate } from './i18n.js';

const STORAGE_KEY = 'league-table-simulator:state';

// picks:  { [leagueId]: { [fixtureId]: { home: '2', away: '1' } } } (raw text, as typed)
// follow: { [leagueId]: teamId }, the team shown in the focus card
let state = loadState();
let lang = detectLanguage();

const t = (key, params) => translate(lang, key, params);

// --- persistence ---------------------------------------------------------

function defaultState() {
  return { leagueId: LEAGUES[0].id, picks: {}, follow: {} };
}

function loadState() {
  // localStorage can be blocked (private mode, some browsers). In that case
  // the simulator still works, it just forgets the picks on reload.
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && saved.picks) return { ...defaultState(), ...saved };
  } catch (err) {
    console.warn('Could not read saved picks, starting fresh.', err);
  }
  return defaultState();
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn('Could not save picks.', err);
  }
}

// --- current league ------------------------------------------------------

const league = () => findLeague(state.leagueId);
const picks = () => (state.picks[state.leagueId] ??= {});
// A team saved in an older version of the demo may not exist anymore, so
// anything unknown falls back to the league's default team.
function followedId() {
  const saved = state.follow[state.leagueId];
  return league().teams.some((team) => team.id === saved) ? saved : league().focusTeam;
}

// Everything the screen needs, recalculated from scratch on every change.
// It's 20 teams and 30 matches at most, no point in being clever about caching.
function compute() {
  const current = league();
  const results = readPicks(picks());
  const table = buildTable(current.teams, current.fixtures, results, current.tieBreakers);
  const pending = pendingFixtures(current.fixtures, results);
  const statuses = zoneStatus(table, pending, current.zones);
  return { current, results, table, pending, statuses };
}

// --- small helpers -------------------------------------------------------

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = String(text);
  return div.innerHTML;
}

function teamName(id) {
  return league().teams.find((team) => team.id === id)?.name ?? id;
}

function zoneLabel(zone) {
  return t(`zone.${zone.id}`, { n: zone.size });
}

// "clinched" is good news for promotion and bad news for relegation, so the
// color depends on the side of the table the zone is on.
function statusClass(zone, status) {
  if (status === 'open') return 'open';
  const good = zone.from === 'top' ? status === 'clinched' : status === 'out';
  return good ? 'good' : 'bad';
}

function formatGoalDiff(n) {
  return n > 0 ? `+${n}` : String(n);
}

// --- static texts --------------------------------------------------------

function applyStaticTranslations() {
  document.documentElement.lang = LANGUAGES[lang].locale;
  document.title = t('page.title');

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    el.setAttribute('aria-label', t(el.dataset.i18nAria));
  });

  document.querySelectorAll('[data-lang]').forEach((button) => {
    const active = button.dataset.lang === lang;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
}

// --- rendering -----------------------------------------------------------

function renderTabs() {
  document.getElementById('league-tabs').innerHTML = LEAGUES.map((item) => {
    const roundsLeft = new Set(item.fixtures.map((f) => f.round)).size;
    const active = item.id === state.leagueId;
    return `
      <button type="button" data-league="${item.id}" class="${active ? 'active' : ''}" aria-pressed="${active}">
        ${t(`league.${item.id}`)}
        <small>${t('league.roundsLeft', { n: roundsLeft })}</small>
      </button>`;
  }).join('');
}

function renderFixtures() {
  const { current } = compute();
  const followed = followedId();
  const rounds = [...new Set(current.fixtures.map((f) => f.round))];

  document.getElementById('fixtures').innerHTML = rounds.map((round) => {
    const matches = current.fixtures.filter((f) => f.round === round).map((fixture) => {
      const pick = picks()[fixture.id] ?? { home: '', away: '' };
      const isFollowed = fixture.home === followed || fixture.away === followed;
      const input = (side) => {
        const invalid = Number.isNaN(parseScore(pick[side]));
        return `<input type="text" inputmode="numeric" maxlength="2" autocomplete="off"
          data-fixture="${fixture.id}" data-side="${side}" value="${escapeHtml(pick[side] ?? '')}"
          aria-label="${escapeHtml(t('fixtures.goalsFor', { team: teamName(fixture[side]) }))}"
          aria-invalid="${invalid}">`;
      };
      return `
        <div class="match ${isFollowed ? 'followed' : ''}">
          <span class="team-name home" title="${escapeHtml(teamName(fixture.home))}">${escapeHtml(teamName(fixture.home))}</span>
          ${input('home')}
          <span class="times" aria-hidden="true">×</span>
          ${input('away')}
          <span class="team-name away" title="${escapeHtml(teamName(fixture.away))}">${escapeHtml(teamName(fixture.away))}</span>
        </div>`;
    }).join('');

    return `<div class="round"><h3>${t('fixtures.round', { n: round })}</h3>${matches}</div>`;
  }).join('');
}

// Only what changes when a score is typed. The fixture inputs are left alone,
// otherwise the cursor would jump out of the box after every key.
function renderStandings() {
  const { current, table, pending, statuses } = compute();
  const followed = followedId();
  const total = current.fixtures.length;

  document.getElementById('progress').textContent = t('fixtures.progress', { done: total - pending.length, total });

  const columns = [
    ['pos', 'table.pos', ''],
    ['team', 'table.team', 'team'],
    ['played', 'table.played', 'wdl', 'table.playedFull'],
    ['won', 'table.won', 'wdl', 'table.wonFull'],
    ['drawn', 'table.drawn', 'wdl', 'table.drawnFull'],
    ['lost', 'table.lost', 'wdl', 'table.lostFull'],
    ['goalDiff', 'table.goalDiff', '', 'table.goalDiffFull'],
    ['points', 'table.points', '', 'table.pointsFull'],
    ['max', 'table.max', '', 'table.maxFull'],
    ['decided', 'table.decided', ''],
  ];
  document.getElementById('table-head').innerHTML = `<tr>${columns
    .map(([, key, css, full]) => `<th class="${css}" ${full ? `title="${escapeHtml(t(full))}"` : ''}>${t(key)}</th>`)
    .join('')}</tr>`;

  document.getElementById('table-body').innerHTML = table.map((row) => {
    const zone = zoneForPosition(row.position, table.length, current.zones);
    // Show only what is already decided. Top zones come first in the league
    // config, so a champion shows "Champion" and not also "Top 4".
    const decidedTop = current.zones.find((z) => z.from === 'top' && statuses[row.id][z.id] === 'clinched');
    const relegated = current.zones.find((z) => z.from === 'bottom' && statuses[row.id][z.id] === 'clinched');
    const badgeZone = decidedTop ?? relegated;
    const badge = badgeZone
      ? `<span class="badge badge-${badgeZone.id}">${t(`badge.${badgeZone.id}`, { n: badgeZone.size })}</span>`
      : '';

    return `
      <tr class="${zone ? `zone-${zone}` : ''} ${row.id === followed ? 'followed' : ''}">
        <td>${row.position}</td>
        <td class="team">
          <button type="button" class="team-button" data-team="${row.id}"
            aria-label="${escapeHtml(t('table.follow', { team: row.name }))}">${escapeHtml(row.name)}</button>
        </td>
        <td class="wdl">${row.played}</td>
        <td class="wdl">${row.won}</td>
        <td class="wdl">${row.drawn}</td>
        <td class="wdl">${row.lost}</td>
        <td>${formatGoalDiff(row.goalDiff)}</td>
        <td class="pts">${row.points}</td>
        <td class="max">${maxPoints(row, pending)}</td>
        <td>${badge}</td>
      </tr>`;
  }).join('');

  document.getElementById('legend').innerHTML = current.zones
    .map((zone) => `<li class="zone-${zone.id}">${zoneLabel(zone)}</li>`)
    .join('');

  const list = current.tieBreakers.map((field) => t(`criterion.${field}`)).join(', ');
  document.getElementById('tie-breakers').textContent = t('table.tieBreakers', { list });

  renderFocus(table, pending, statuses);
}

function renderFocus(table, pending, statuses) {
  const { zones, tieBreakers } = league();
  const index = table.findIndex((row) => row.id === followedId());
  const row = table[index];
  const left = gamesLeft(row.id, pending);

  const position = row.position === 1 ? t('focus.positionFirst') : t('focus.position', { n: row.position });
  let games = t('focus.gamesLeft', { n: left });
  if (left === 1) games = t('focus.gamesLeftOne');
  if (left === 0) games = t('focus.noGamesLeft');

  const zoneItems = zones.map((zone) => {
    const status = statuses[row.id][zone.id];
    const side = zone.from === 'top' ? 'top' : 'bottom';
    return `<li>${zoneLabel(zone)}<strong class="${statusClass(zone, status)}">${t(`status.${side}.${status}`)}</strong></li>`;
  }).join('');

  // When the followed team is level on points with a neighbour, the reason
  // for the order is the part people argue about, so it's spelled out.
  const notes = [];
  const above = table[index - 1];
  const below = table[index + 1];
  if (above && above.points === row.points) {
    notes.push(t('focus.levelAbove', { team: above.name, criterion: t(`criterion.${decidedBy(above, row, tieBreakers)}`) }));
  }
  if (below && below.points === row.points) {
    notes.push(t('focus.levelBelow', { team: below.name, criterion: t(`criterion.${decidedBy(row, below, tieBreakers)}`) }));
  }

  document.getElementById('focus').innerHTML = `
    <div class="focus-head">
      <h2>${escapeHtml(row.name)}</h2>
      <span class="meta">${position} · ${t('focus.points', { n: row.points })} · ${games} · ${t('focus.max', { n: maxPoints(row, pending) })}</span>
    </div>
    <ul class="focus-zones">${zoneItems}</ul>
    ${notes.map((note) => `<p class="focus-note">${escapeHtml(note)}</p>`).join('')}
    <p class="focus-hint">${t('focus.hint')}</p>`;
}

function showScoreError() {
  const anyInvalid = document.querySelector('#fixtures input[aria-invalid="true"]');
  const box = document.getElementById('score-error');
  box.hidden = !anyInvalid;
  box.textContent = anyInvalid ? t('fixtures.invalid', { max: MAX_GOALS }) : '';
}

function renderAll() {
  applyStaticTranslations();
  renderTabs();
  renderFixtures();
  renderStandings();
  showScoreError();
}

// --- events --------------------------------------------------------------

document.getElementById('fixtures').addEventListener('input', (event) => {
  const input = event.target.closest('input[data-fixture]');
  if (!input) return;
  const { fixture, side } = input.dataset;
  const pick = (picks()[fixture] ??= { home: '', away: '' });
  pick[side] = input.value.trim();
  input.setAttribute('aria-invalid', String(Number.isNaN(parseScore(pick[side]))));
  saveState();
  renderStandings();
  showScoreError();
});

document.getElementById('league-tabs').addEventListener('click', (event) => {
  const button = event.target.closest('[data-league]');
  if (!button) return;
  state.leagueId = button.dataset.league;
  saveState();
  renderAll();
});

document.getElementById('table-body').addEventListener('click', (event) => {
  const button = event.target.closest('[data-team]');
  if (!button) return;
  state.follow[state.leagueId] = button.dataset.team;
  saveState();
  renderFixtures();
  renderStandings();
});

document.getElementById('fill-random').addEventListener('click', () => {
  const { current, results } = compute();
  const filled = fillRandom(current.fixtures, results);
  // Back to text, the same shape the inputs use.
  state.picks[state.leagueId] = Object.fromEntries(
    Object.entries(filled).map(([id, r]) => [id, { home: String(r.home), away: String(r.away) }]),
  );
  saveState();
  renderFixtures();
  renderStandings();
  showScoreError();
});

document.getElementById('clear-picks').addEventListener('click', () => {
  state.picks[state.leagueId] = {};
  saveState();
  renderFixtures();
  renderStandings();
  showScoreError();
});

document.getElementById('reset-all').addEventListener('click', () => {
  state = defaultState();
  saveState();
  renderAll();
});

document.querySelectorAll('[data-lang]').forEach((button) => {
  button.addEventListener('click', () => {
    lang = button.dataset.lang;
    saveLanguage(lang);
    // Picks and the followed team live in `state`, so redrawing everything
    // in the new language doesn't lose anything the user was looking at.
    renderAll();
  });
});

renderAll();
