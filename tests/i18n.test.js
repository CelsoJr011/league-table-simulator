import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LANGUAGES, translate, allKeys } from '../js/i18n.js';
import { LEAGUES } from '../js/sample-data.js';

// If I add a text in English and forget PT or FR, this test catches it.
test('every language has the same keys as English', () => {
  const english = allKeys('en').sort();
  for (const lang of Object.keys(LANGUAGES)) {
    assert.deepEqual(allKeys(lang).sort(), english, `missing or extra keys in "${lang}"`);
  }
});

// The screen builds keys like `zone.${zone.id}` and `criterion.${field}`
// from the league config, so a new zone in the sample data needs a text too.
test('every zone and tie-breaker in the sample leagues has a text', () => {
  const keys = new Set(allKeys('en'));
  for (const league of LEAGUES) {
    assert.ok(keys.has(`league.${league.id}`), league.id);
    for (const zone of league.zones) {
      assert.ok(keys.has(`zone.${zone.id}`), `zone.${zone.id}`);
      assert.ok(keys.has(`badge.${zone.id}`), `badge.${zone.id}`);
    }
    for (const field of league.tieBreakers) assert.ok(keys.has(`criterion.${field}`), field);
  }
});

test('fills placeholders', () => {
  assert.equal(translate('pt', 'fixtures.round', { n: 21 }), '21ª rodada');
  assert.equal(translate('fr', 'zone.playoff', { n: 6 }), 'Barrages · jusqu’à la 6e place');
  assert.equal(translate('en', 'fixtures.progress', { done: 3, total: 18 }), '3 of 18 matches simulated');
});

test('falls back to English, then to the key itself', () => {
  assert.equal(translate('de', 'table.title'), 'Table');
  assert.equal(translate('pt', 'does.not.exist'), 'does.not.exist');
});
