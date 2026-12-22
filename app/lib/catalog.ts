import data from '../data/catalog.json';

export type SleepType = 'Dozing' | 'Snoozing' | 'Slumbering';
export interface Pokemon { id: string; name: string; type: string; sleepType: SleepType; icon?: string; iconSource?: string; spritePage?: string; spriteVariant?: number }
export interface SleepStyle { id: string; pokemonId: string; stars: number; sleepType: SleepType; label?: string; icon?: string; iconSource?: string }
export interface Island { id: string; name: string }
export interface Encounter { islandId: string; styleId: string; rank: string; drowsyPower: number | null; eventId?: string }
export interface ResearchEvent { id: string; name: string; sourceUrl: string }
export interface Catalog { events: ResearchEvent[]; source: string; sourceUrl: string; pokemon: Pokemon[]; styles: SleepStyle[]; islands: Island[]; encounters: Encounter[] }
export const catalog = data as Catalog;
export const pokemonById = new Map(catalog.pokemon.map(pokemon => [pokemon.id, pokemon]));
// The source catalog is ordered by National Pokédex number, with alternate forms grouped together.
export const pokemonDexOrder = new Map(catalog.pokemon.map((pokemon, index) => [pokemon.id, index]));
export const styleById = new Map(catalog.styles.map(style => [style.id, style]));
export const sleepTypes: SleepType[] = ['Dozing', 'Snoozing', 'Slumbering'];
export const stylesByPokemon = new Map(catalog.pokemon.map(pokemon => [pokemon.id, catalog.styles.filter(style => style.pokemonId === pokemon.id)]));
// These are sleep-style presentations, not independently catchable Pokémon.
const dittoForms: Record<string, string> = {
  pikatto: '025',
  dittosaur: '001',
  squirtto: '007',
  charmitto: '004',
  ditteon: '471',
  dittonite: '149',
  gengitto: '094',
  larvitto: '246',
  mewitto: 'mew',
};
export interface CollectionRow { key: string; pokemon: Pokemon; styles: SleepStyle[]; transformed?: boolean }
export function collectionRows(dex: boolean): CollectionRow[] {
  return catalog.pokemon.flatMap(pokemon => {
    const styles = stylesByPokemon.get(pokemon.id) ?? [];
    if (dex || pokemon.id !== '132') return [{ key: pokemon.id, pokemon, styles }];

    const rows: CollectionRow[] = [{ key: pokemon.id, pokemon, styles: styles.filter(style => !style.label) }];
    for (const style of styles.filter(style => style.label)) {
      const target = pokemonById.get(dittoForms[style.label!.toLowerCase()]);
      rows.push({
        key: style.id,
        pokemon: { ...pokemon, name: `Ditto (${target?.name ?? style.label})`, icon: style.icon, iconSource: style.iconSource },
        styles: [style],
        transformed: true,
      });
    }
    return rows;
  });
}
export const encountersByIsland = new Map(catalog.islands.map(island => [island.id, catalog.encounters.filter(encounter => encounter.islandId === island.id)]));
export const rankValue = (rank: string) => ['Basic', 'Great', 'Ultra', 'Master'].indexOf(rank.split(' ')[0]) * 100 + Number(rank.split(' ')[1]);
export const styleName = (style: SleepStyle) => `${style.stars}★${style.label ? ` · ${style.label}` : ''}`;
