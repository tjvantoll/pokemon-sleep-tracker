/** @typedef {'dex' | 'rank' | 'power' | 'sleep'} EncounterSort */
/** @typedef {'ascending' | 'descending'} SortDirection */
/** @typedef {{encounter: {rank: string, drowsyPower: number | null}, style: {pokemonId: string, stars: number, sleepType: string}}} SortableEncounter */

const sleepTypeOrder = ['Dozing', 'Snoozing', 'Slumbering'];

/** @param {string} rank */
const rankValue = rank => {
  const [tier, level] = rank.split(' ');
  return ['Basic', 'Great', 'Ultra', 'Master'].indexOf(tier) * 100 + Number(level);
};

/** @param {number | null} a @param {number | null} b @param {number} direction */
function comparePower(a, b, direction) {
  // Unknown requirements are not zero; keep them last in either direction.
  if (a === null) return b === null ? 0 : 1;
  if (b === null) return -1;
  return (a - b) * direction;
}

/**
 * @param {EncounterSort} sort
 * @param {SortDirection} direction
 * @param {Map<string, number>} dexOrder
 * @returns {(a: SortableEncounter, b: SortableEncounter) => number}
 */
export function encounterComparator(sort, direction, dexOrder) {
  const sign = direction === 'ascending' ? 1 : -1;
  return (a, b) => {
    const dex = (dexOrder.get(a.style.pokemonId) ?? Infinity) - (dexOrder.get(b.style.pokemonId) ?? Infinity);
    const stars = a.style.stars - b.style.stars;
    if (sort === 'sleep') return (sleepTypeOrder.indexOf(a.style.sleepType) - sleepTypeOrder.indexOf(b.style.sleepType)) * sign || dex || stars;
    if (sort === 'power') return comparePower(a.encounter.drowsyPower, b.encounter.drowsyPower, sign) || dex || stars;
    if (sort === 'rank') return (rankValue(a.encounter.rank) - rankValue(b.encounter.rank)) * sign || comparePower(a.encounter.drowsyPower, b.encounter.drowsyPower, 1) || dex || stars;
    return dex * sign || stars;
  };
}
