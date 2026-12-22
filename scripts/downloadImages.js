/* Download the Sleep-specific portraits from Serebii, not generic Pokémon art. */
const fs = require('node:fs/promises');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const catalogPath = path.join(root, 'app/data/catalog.json');
const base = 'https://www.serebii.net/pokemonsleep/pokemon/';
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
const dittoSleepNames = {
  Pikatto: 'Pikachu Sleep', Dittosaur: 'Bulbasaur Sleep',
  Charmitto: 'Charmander Sleep', Squirtto: 'Squirtle Sleep',
  Ditteon: 'Glaceon Sleep', Dittonite: 'Dragonite Sleep',
  Gengitto: 'Gengar Sleep', Larvitto: 'Larvitar Sleep', Mewitto: 'Mew Sleep',
};

async function downloadPng(source) {
  const response = await fetch(source, { signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error(`Image HTTP ${response.status}: ${source}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  if (!bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) throw new Error('Response was not a PNG');
  return bytes;
}

async function downloadDittoStyle(style) {
  try {
    return { source: style.iconSource, bytes: await downloadPng(style.iconSource) };
  } catch (error) {
    // Fall back to the same sleep style on Serebii if the archive is unavailable.
    const page = new URL('ditto.shtml', base);
    const response = await fetch(page, { signal: AbortSignal.timeout(20000) });
    if (!response.ok) throw error;
    const html = await response.text();
    const matches = [...new Set([...html.matchAll(/<img\b[^>]*>/gi)].flatMap(([tag]) => {
      const alt = tag.match(/\balt\s*=\s*["']([^"']+)["']/i)?.[1];
      const src = tag.match(/\bsrc\s*=\s*["']([^"']+)["']/i)?.[1];
      return alt === dittoSleepNames[style.label] && src ? [new URL(src, page).href] : [];
    }))];
    if (matches.length !== 1) throw new Error(`${error.message}; Serebii returned ${matches.length} distinct matches for ${dittoSleepNames[style.label]}`);
    return { source: matches[0], bytes: await downloadPng(matches[0]) };
  }
}

async function resolveSource(pokemon) {
  if (pokemon.iconSource) return pokemon.iconSource;
  if (!pokemon.spritePage) throw new Error('No source recorded');
  const page = new URL(pokemon.spritePage + '.shtml', base);
  const response = await fetch(page, { signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error(`Page HTTP ${response.status}`);
  const html = await response.text();
  const normalSprites = [...html.matchAll(/<img\b[^>]*>/gi)].flatMap(([tag]) => {
    const alt = tag.match(/\balt\s*=\s*["']([^"']+)["']/i)?.[1];
    const src = tag.match(/\bsrc\s*=\s*["']([^"']+)["']/i)?.[1];
    return alt === 'Normal Sprite' && src ? [new URL(src, page).href] : [];
  });
  const url = normalSprites[pokemon.spriteVariant ?? 0];
  if (!url) throw new Error('No matching normal sprite found on source page');
  return url;
}
async function main() {
  const catalog = JSON.parse(await fs.readFile(catalogPath, 'utf8'));
  const directory = path.join(root, 'public/icons');
  await fs.mkdir(directory, { recursive: true });
  let downloaded = 0, failed = 0;
  for (const pokemon of catalog.pokemon) {
    if (pokemon.icon) continue;
    try {
      const source = await resolveSource(pokemon);
      const bytes = await downloadPng(source);
      const filename = pokemon.id + '.png';
      await fs.writeFile(path.join(directory, filename), bytes);
      pokemon.icon = '/icons/' + filename;
      pokemon.iconSource = source;
      downloaded++;
      console.log(`Downloaded ${pokemon.name}`);
    } catch (error) {
      failed++;
      console.error(`${pokemon.name}: ${error.message}`);
    }
    await pause(150);
  }
  for (const style of catalog.styles) {
    if (style.pokemonId !== '132' || !style.iconSource || style.icon) continue;
    try {
      const { source, bytes } = await downloadDittoStyle(style);
      const filename = `ditto-${style.label.toLowerCase()}.png`;
      await fs.writeFile(path.join(directory, filename), bytes);
      style.icon = '/icons/' + filename;
      style.iconSource = source;
      downloaded++;
      console.log(`Downloaded Ditto (${style.label})`);
    } catch (error) {
      failed++;
      console.error(`Ditto (${style.label}): ${error.message}`);
    }
    await pause(150);
  }
  // Retain the catalog's compact, diff-friendly layout and stable IDs.
  const output = Object.entries(catalog).map(([key, value]) =>
    '  ' + JSON.stringify(key) + ': ' + (Array.isArray(value)
      ? '[\n' + value.map(row => '    ' + JSON.stringify(row)).join(',\n') + '\n  ]'
      : JSON.stringify(value))
  ).join(',\n');
  await fs.writeFile(catalogPath, '{\n' + output + '\n}\n');
  console.log(`${downloaded} downloaded, ${failed} unavailable`);
  if (failed) process.exitCode = 1;
}
main().catch(error => { console.error(error); process.exitCode = 1; });
