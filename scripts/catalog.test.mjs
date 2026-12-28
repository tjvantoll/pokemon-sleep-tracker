import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { test } from 'node:test';
import { parseBackup, serializeBackup } from '../app/lib/backup.mjs';
import { resolveNavigation, serializeNavigation, navigationUrl } from '../app/lib/navigation.mjs';
import { encounterComparator } from '../app/lib/encounter-sort.mjs';
const catalog = JSON.parse(readFileSync(new URL('../app/data/catalog.json', import.meta.url)));
const unique = ids => assert.equal(new Set(ids).size, ids.length);

test('progress backup round trips caught Pokémon and sleep styles', () => {
  const progress = { caught: { '001': true, '002': false }, discovered: { '132:3:pikatto': true, 'mewtwo:5': false } };
  assert.deepEqual(parseBackup(serializeBackup(progress)), progress);
  assert.deepEqual(parseBackup(JSON.stringify(progress)), progress);
});

test('invalid or unsupported backups are rejected', () => {
  for (const invalid of ['not JSON', 'null', '[]', '{}', '{"caught":{},"discovered":{"001:1":"true"}}', '{"format":"pokemon-sleep-tracker","version":2,"progress":{"caught":{},"discovered":{}}}']) {
    assert.throws(() => parseBackup(invalid));
  }
});

test('catalog identifiers and references are valid', () => {
  unique(catalog.pokemon.map(p => p.id));
  unique(catalog.styles.map(s => s.id));
  unique(catalog.islands.map(i => i.id));
  unique(catalog.events.map(e => e.id));
  const eventIds = new Set(catalog.events.map(e => e.id));
  const pokemon = new Set(catalog.pokemon.map(p => p.id));
  const styles = new Set(catalog.styles.map(s => s.id));
  const islands = new Set(catalog.islands.map(i => i.id));
  for (const style of catalog.styles) {
    assert.ok(pokemon.has(style.pokemonId));
    assert.ok(style.stars >= 1 && style.stars <= 5);
    if (style.icon) assert.ok(existsSync(new URL(`../public${style.icon}`, import.meta.url)));
  }
  for (const encounter of catalog.encounters) {
    assert.ok(styles.has(encounter.styleId));
    if (encounter.eventId) assert.ok(eventIds.has(encounter.eventId));
    assert.ok(islands.has(encounter.islandId));
    assert.match(encounter.rank, /^(Basic|Great|Ultra|Master) \d+$/);
    assert.ok(encounter.drowsyPower === null || (Number.isInteger(encounter.drowsyPower) && encounter.drowsyPower > 0));
    if (encounter.drowsyPowerEstimated) assert.ok(encounter.drowsyPower !== null);
  }
  unique(catalog.encounters.map(e => `${e.islandId}:${e.styleId}`));
});

test('Ditto transformations use separate sleep-style sprite sources', () => {
  const forms = catalog.styles.filter(s => s.pokemonId === '132' && s.label);
  assert.equal(forms.length, 9);
  unique(forms.map(s => s.iconSource));
  for (const form of forms) assert.ok(form.icon || form.iconSource?.startsWith('https://'));
});
test('existing images are available and all Pokémon have a sleep style', () => {
  for (const pokemon of catalog.pokemon) {
    assert.ok(catalog.styles.some(s => s.pokemonId === pokemon.id));
    if (pokemon.icon) assert.ok(existsSync(new URL(`../public${pokemon.icon}`, import.meta.url)));
  }
});
test('discovery on one island removes the same style from every island', () => {
  const style = catalog.styles.find(s => s.pokemonId === '001' && s.stars === 1);
  const encounters = catalog.encounters.filter(e => e.styleId === style.id);
  assert.ok(encounters.length > 1);
  const discovered = new Set([style.id]);
  assert.ok(!catalog.encounters.filter(e => !discovered.has(e.styleId)).some(e => e.styleId === style.id));
});

test('December 21 arrivals are present without changing previous IDs', () => {
  assert.equal(catalog.pokemon.length, 252);
  for (const [id, count] of [['872', 4], ['873', 4], ['holiday-riolu', 2]]) {
    const pokemon = catalog.pokemon.find(p => p.id === id);
    assert.ok(pokemon);
    assert.equal(catalog.styles.filter(s => s.pokemonId === id).length, count);
    assert.ok(pokemon.icon || pokemon.iconSource || pokemon.spritePage);
  }
  assert.equal(catalog.encounters.filter(e => /^87[23]:/.test(e.styleId)).length, 22);
  assert.equal(catalog.styles.filter(s => s.pokemonId === 'mewtwo' && s.stars === 5).length, 2);
});

test('Holiday styles are listed on both Greengrass islands and marked as event encounters', () => {
  const holiday = catalog.encounters.filter(e => e.styleId.startsWith('holiday-'));
  assert.equal(holiday.length, 16);
  for (const islandId of ['greengrass', 'greengrass-ex']) {
    const encounters = holiday.filter(e => e.islandId === islandId);
    assert.equal(encounters.length, 8);
    assert.ok(encounters.every(e => e.eventId === 'holiday-2026'));
  }
  assert.deepEqual(holiday.filter(e => e.islandId === 'greengrass-ex' && e.styleId.startsWith('holiday-eevee:')).map(e => [e.styleId, e.rank]), [['holiday-eevee:1', 'Basic 1'], ['holiday-eevee:2', 'Basic 5']]);
});

test('Mew and Darkrai styles are marked as event-only encounters on every island', () => {
  for (const island of catalog.islands) {
    for (const [pokemonId, eventId] of [['mew', 'good-sleep-day'], ['darkrai', 'new-moon-day']]) {
      const encounters = catalog.encounters.filter(e => e.islandId === island.id && e.styleId.startsWith(`${pokemonId}:`));
      assert.equal(encounters.length, 3);
      assert.ok(encounters.every(e => e.eventId === eventId));
    }
  }
});


test('navigation restores saved island preferences and shares only the tab in the URL', () => {
  const islandIds = catalog.islands.map(i => i.id);
  const saved = 'tab=missingdex&island=greengrass-ex';
  assert.deepEqual(resolveNavigation('', '', islandIds), { tab: 'dex', island: 'greengrass' });
  assert.deepEqual(resolveNavigation('', saved, islandIds), { tab: 'missingdex', island: 'greengrass-ex' });
  assert.deepEqual(resolveNavigation('?tab=sleepdex&island=cyan', saved, islandIds), { tab: 'sleepdex', island: 'greengrass-ex' });
  assert.deepEqual(resolveNavigation('?tab=dex', saved, islandIds), { tab: 'dex', island: 'greengrass-ex' });
  assert.deepEqual(resolveNavigation('?tab=invalid&island=invalid', saved, islandIds), { tab: 'missingdex', island: 'greengrass-ex' });
  assert.deepEqual(resolveNavigation('', 'tab=invalid&island=invalid', islandIds), { tab: 'dex', island: 'greengrass' });

  assert.deepEqual(resolveNavigation('?tab=missingdex&island=cyan', '', islandIds), { tab: 'missingdex', island: 'greengrass' });

  const selection = resolveNavigation('', saved, islandIds);
  assert.equal(serializeNavigation(selection), saved);
  assert.equal(navigationUrl('https://example.com/?ref=test#details', selection), 'https://example.com/?ref=test&tab=missingdex#details');
  assert.equal(navigationUrl('https://example.com/?tab=missingdex&island=cyan', selection), 'https://example.com/?tab=missingdex');
  assert.equal(navigationUrl('https://example.com/?tab=missingdex', { ...selection, island: 'cyan' }), 'https://example.com/?tab=missingdex');
});


test('MissingDex sorts by numeric rank, drowsy power and catalog Pokédex order', () => {
  const dexOrder = new Map(catalog.pokemon.map((p, index) => [p.id, index]));
  const make = (pokemonId, stars, rank, drowsyPower) => ({ style: { pokemonId, stars, sleepType: catalog.pokemon.find(p => p.id === pokemonId).sleepType }, encounter: { rank, drowsyPower } });
  const rows = [
    make('holiday-eevee', 2, 'Basic 5', null),
    make('001', 2, 'Great 1', 20),
    make('mewtwo', 1, 'Master 10', 1000),
    make('001', 1, 'Basic 2', 100),
    make('025', 1, 'Ultra 1', 10),
    make('133', 1, 'Master 2', 1000),
  ];
  const sorted = (sort, direction = 'ascending') => [...rows].sort(encounterComparator(sort, direction, dexOrder));
  assert.deepEqual(sorted('dex').map(r => [r.style.pokemonId, r.style.stars]), [['001', 1], ['001', 2], ['025', 1], ['133', 1], ['holiday-eevee', 2], ['mewtwo', 1]]);
  assert.deepEqual(sorted('rank').map(r => r.encounter.rank), ['Basic 2', 'Basic 5', 'Great 1', 'Ultra 1', 'Master 2', 'Master 10']);
  assert.deepEqual(sorted('rank', 'descending').map(r => r.encounter.rank), ['Master 10', 'Master 2', 'Ultra 1', 'Great 1', 'Basic 5', 'Basic 2']);
  assert.deepEqual(sorted('power').map(r => r.encounter.drowsyPower), [10, 20, 100, 1000, 1000, null]);
  assert.deepEqual(sorted('power', 'descending').map(r => r.encounter.drowsyPower), [1000, 1000, 100, 20, 10, null]);
});


test('MissingDex sorts sleep types in tab order, with Pokédex order within each type', () => {
  const dexOrder = new Map(catalog.pokemon.map((p, index) => [p.id, index]));
  const styles = new Map(catalog.styles.map(s => [s.id, s]));
  const rows = catalog.encounters.filter(e => e.islandId === 'greengrass').map(encounter => ({ encounter, style: styles.get(encounter.styleId) }));
  const sorted = direction => [...rows].sort(encounterComparator('sleep', direction, dexOrder));
  for (const [direction, expected] of [['ascending', ['Dozing', 'Snoozing', 'Slumbering']], ['descending', ['Slumbering', 'Snoozing', 'Dozing']]]) {
    const result = sorted(direction);
    assert.deepEqual([...new Set(result.map(r => r.style.sleepType))], expected);
    for (let i = 1; i < result.length; i++) {
      const a = result[i - 1].style, b = result[i].style;
      if (a.sleepType === b.sleepType) assert.ok(dexOrder.get(a.pokemonId) <= dexOrder.get(b.pokemonId));
    }
  }
});


test('RaenonX drowsy power values distinguish verified requirements from estimates', () => {
  const get = (islandId, styleId) => catalog.encounters.find(e => e.islandId === islandId && e.styleId === styleId);
  assert.equal(get('greengrass', '872:1').drowsyPower, 2090000);
  assert.equal(get('snowdrop', '873:3').drowsyPower, 205884000);
  assert.equal(get('greengrass-ex', 'holiday-eevee:2').drowsyPower, 30060000);
  assert.equal(get('greengrass-ex', 'holiday-eevee:2').drowsyPowerEstimated, true);
  assert.equal(get('snowdrop', '873:4').drowsyPowerEstimated, true);
  assert.ok(!get('greengrass', '872:1').drowsyPowerEstimated);
  assert.deepEqual(catalog.encounters.filter(e => e.drowsyPower === null).map(e => [e.islandId, e.styleId]), [['greengrass-ex', '873:4']]);
});
