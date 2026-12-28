'use client';
import { useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import { catalog, collectionRows, encountersByIsland, pokemonById, pokemonDexOrder, sleepTypes, styleById, styleName, type SleepType } from '../lib/catalog';
import { setStyles, toggleCaught, toggleStyle, useProgress, type Progress } from '../lib/progress';
import { useCollectionFilters, type Completion, type SleepFilter } from '../lib/filters';
import { PokemonIdentity, RankBadge, SleepBadge, StyleStars } from './PokemonCard';
import { BackupControls } from './BackupControls';
import { useNavigation } from '../lib/useNavigation';
import { useRowRemovalDelay } from '../lib/useRowRemovalDelay';
import { encounterComparator, type EncounterSort, type SortDirection } from '../lib/encounter-sort.mjs';
const views = { dex: 'Dex', sleepdex: 'SleepDex', missingdex: 'MissingDex' } as const;
const number = new Intl.NumberFormat('en-US');
const matches = (name: string, search: string) => name.toLowerCase().includes(search.trim().toLowerCase());
const matchesCompletion = (completion: Completion, complete: boolean) => completion === 'all' || (completion === 'complete' ? complete : !complete);
function ProgressBar({ count, total, label }: { count: number | null; total: number; label: string }) {
  return <div className="progress-summary"><div className="progress-label"><span>{label}</span><strong>{count === null ? '—' : number.format(count)} <span>/ {number.format(total)}</span></strong></div><progress value={count ?? undefined} max={total || 1} aria-label={label} /><small>{count === null ? 'Loading progress…' : `${(total ? count / total * 100 : 0).toFixed(1)}% complete`}</small></div>;
}
function Filters({ search, setSearch, sleep, setSleep, completion, setCompletion, dex = false }: { search: string; setSearch: (v: string) => void; sleep: SleepFilter; setSleep: (v: SleepFilter) => void; completion: Completion; setCompletion: (v: Completion) => void; dex?: boolean }) {
  return <div className="filters">
    <label className="search-field"><span>Search Pokémon</span><input type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name…" /></label>
    <label><span>Sleep type</span><select value={sleep} onChange={e => setSleep(e.target.value as SleepFilter)}><option value="all">All types</option>{sleepTypes.map(type => <option key={type}>{type}</option>)}</select></label>
    <label><span>Progress</span><select value={completion} onChange={e => setCompletion(e.target.value as Completion)}><option value="all">All Pokémon</option><option value="missing">{dex ? 'Not caught' : 'Incomplete'}</option><option value="complete">{dex ? 'Caught' : 'Complete'}</option></select></label>
  </div>;
}
function Collection({ progress, dex }: { progress: Progress; dex: boolean }) {
  const [search, setSearch] = useState('');
  const { sleep, setSleep, completion, setCompletion } = useCollectionFilters(dex ? 'Dex' : 'SleepDex');
  const { isRetained, setRetained } = useRowRemovalDelay(JSON.stringify([search, sleep, completion]));
  function updateRow(key: string, complete: boolean, update: () => void) {
    setRetained(key, !matchesCompletion(completion, complete));
    update();
  }
  const rows = collectionRows(dex).filter(({ key, pokemon, styles }) => {
    const complete = dex ? !!progress.caught[pokemon.id] : styles.every(style => progress.discovered[style.id]);
    return matches(`${pokemon.name} ${styles.map(style => style.label ?? '').join(' ')}`, search) && (sleep === 'all' || pokemon.sleepType === sleep) && (matchesCompletion(completion, complete) || isRetained(key));
  });
  return <>
    <div className="section-heading"><div><h2>{dex ? 'Pokémon collection' : 'Sleep Style Dex'}</h2><p>{dex ? 'Mark every Pokémon you have obtained.' : 'Record each sleep style you have discovered.'}</p></div><span className="result-count">{new Set(rows.map(row => row.pokemon.id)).size} Pokémon</span></div>
    <Filters {...{search, setSearch, sleep, setSleep, completion, setCompletion, dex}} />
    <div className="table-wrap"><table className={`collection-table ${dex ? 'dex-table' : 'sleepdex-table'}`}><thead><tr><th>Pokémon</th>{dex ? <th>Sleep type</th> : <><th>Sleep styles</th><th>Progress</th><th>Sleep type</th></>}<th>{dex ? 'Caught' : 'All styles'}</th></tr></thead><tbody>
    {rows.map(({ key, pokemon, styles, transformed }) => {
      const count = styles.filter(style => progress.discovered[style.id]).length;
      const complete = dex ? !!progress.caught[pokemon.id] : count === styles.length;
      return <tr key={key}><td><PokemonIdentity pokemon={pokemon} /></td>
        {!dex && <><td><div className="style-buttons">{styles.map(style => <button key={style.id} type="button" aria-pressed={!!progress.discovered[style.id]} aria-label={`${pokemon.name} ${styleName(style)}`} className={`style-button ${progress.discovered[style.id] ? 'selected' : ''}`} onClick={() => updateRow(key, count + (progress.discovered[style.id] ? -1 : 1) === styles.length, () => toggleStyle(style.id))}><StyleStars style={style} showLabel={!transformed} /></button>)}</div></td><td className="numeric">{count}/{styles.length}</td></>}
        <td><SleepBadge type={pokemon.sleepType} /></td><td className="check-cell"><input type="checkbox" aria-label={dex ? `${pokemon.name} caught` : `All ${pokemon.name} styles`} checked={complete} onChange={() => updateRow(key, !complete, () => dex ? toggleCaught(pokemon.id) : setStyles(styles.map(s => s.id), !complete))} /></td></tr>;
    })}
    </tbody></table>{!rows.length && <p className="empty-state">No Pokémon match these filters.</p>}</div>
  </>;
}
function SortHeader({ label, column, sort, direction, onSort, className }: { label: string; column: EncounterSort; sort: EncounterSort; direction: SortDirection; onSort: (column: EncounterSort) => void; className?: string }) {
  const active = sort === column;
  return <th className={className} scope="col" aria-sort={active ? direction : undefined}><button className="sort-header" type="button" onClick={() => onSort(column)}>{label}<span aria-hidden="true" className={`sort-indicator ${active ? direction : ''}`} /></button></th>;
}
function MissingDex({ progress, islandId, setIslandId }: { progress: Progress; islandId: string; setIslandId: (id: string) => void }) {
  const [sleep, setSleep] = useState<SleepType | 'all'>('all');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<EncounterSort>('dex');
  const [direction, setDirection] = useState<SortDirection>('ascending');
  const { isRetained, setRetained } = useRowRemovalDelay(JSON.stringify([islandId, search, sleep]));
  function selectSort(column: EncounterSort) {
    setSort(column);
    setDirection('ascending');
  }
  function toggleSort(column: EncounterSort) {
    if (column === sort) setDirection(previous => previous === 'ascending' ? 'descending' : 'ascending');
    else selectSort(column);
  }
  const summaries = useMemo(() => catalog.islands.map(island => {
    const available = encountersByIsland.get(island.id) ?? [];
    const missing = available.filter(e => !progress.discovered[e.styleId]);
    const counts = sleepTypes.map(type => missing.filter(e => styleById.get(e.styleId)?.sleepType === type).length);
    const regular = available.filter(e => !e.eventId);
    const regularDiscovered = regular.filter(e => progress.discovered[e.styleId]).length;
    return { island, counts, total: missing.length, available: available.length, discovered: available.filter(e => progress.discovered[e.styleId]).length, regularAvailable: regular.length, regularDiscovered };
  }), [progress]);
  const selected = summaries.find(s => s.island.id === islandId)!;
  const rows = (encountersByIsland.get(islandId) ?? []).flatMap(encounter => {
    const style = styleById.get(encounter.styleId)!;
    const pokemon = pokemonById.get(style.pokemonId)!;
    if ((progress.discovered[style.id] && !isRetained(style.id)) || (sleep !== 'all' && style.sleepType !== sleep) || !matches(`${pokemon.name} ${style.label ?? ''}`, search)) return [];
    return [{ encounter, style, pokemon }];
  }).sort(encounterComparator(sort, direction, pokemonDexOrder));
  return <>
    <div className="section-heading"><div><h2>Where to research next</h2><p>Compare missing styles across every research area.</p></div></div>
    <div className="table-wrap"><table className="island-table"><thead><tr><th>Research area</th>{sleepTypes.map(type => <th key={type}><SleepBadge type={type} /></th>)}<th>Total missing</th><th title="Excludes event-only encounters and rounds down to match the in-game display">Area Dex %</th></tr></thead><tbody>
      {summaries.map(({ island, counts, total, regularAvailable, regularDiscovered }) => <tr key={island.id} className={island.id === islandId ? 'active-island' : ''} onClick={() => { if (island.id !== islandId) { setIslandId(island.id); setSleep('all'); } }}><td><button type="button" className="island-button" aria-pressed={island.id === islandId} aria-controls="island-detail">{island.name}</button></td>{counts.map((n, i) => <td key={i}>{n}</td>)}<td><strong>{total}</strong></td><td title={`${regularDiscovered} of ${regularAvailable} regular sleep styles discovered`}>{regularAvailable ? Math.floor(regularDiscovered * 100 / regularAvailable) : 0}%</td></tr>)}
    </tbody></table></div>
    <section className="island-detail" id="island-detail"><div className="section-heading"><div><h2>{selected.island.name}</h2><p>{selected.discovered} of {selected.available} island styles discovered</p></div><span className="result-count">{selected.total} missing</span></div>
    <div className="sleep-tabs" role="group" aria-label="Filter by sleep type">{(['all', ...sleepTypes] as const).map((type, i) => <button key={type} className={sleep === type ? 'active' : ''} aria-pressed={sleep === type} onClick={() => setSleep(type)}>{type === 'all' ? 'All types' : type}<span>{i === 0 ? selected.total : selected.counts[i-1]}</span></button>)}</div>
    <div className="filters"><label className="search-field"><span>Search Pokémon</span><input type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name…" /></label><label><span>Sort by</span><select value={sort} onChange={e => selectSort(e.target.value as EncounterSort)}><option value="dex">Pokémon (Pokédex order)</option><option value="power">Drowsy power</option><option value="rank">Snorlax rank</option><option value="sleep">Sleep type</option></select></label></div>
    <div className="table-wrap"><table className="encounter-table"><thead><tr><SortHeader label="Pokémon" column="dex" {...{sort, direction}} onSort={toggleSort} /><th>Sleep style</th><SortHeader label="Snorlax rank" column="rank" {...{sort, direction}} onSort={toggleSort} /><SortHeader label="Drowsy power" column="power" {...{sort, direction}} onSort={toggleSort} className="power-cell" /><SortHeader label="Sleep type" column="sleep" {...{sort, direction}} onSort={toggleSort} /><th>Discovered</th></tr></thead><tbody>{rows.map(({ encounter, style, pokemon }) => <tr key={style.id}><td><PokemonIdentity pokemon={pokemon} /></td><td className="style-name"><StyleStars style={style} />{encounter.eventId && <small className="event-label" title={catalog.events.find(event => event.id === encounter.eventId)?.name}>Event</small>}</td><td><RankBadge rank={encounter.rank} /></td><td className="numeric power-cell">{encounter.drowsyPower === null ? <span title="Drowsy power not verified">—</span> : encounter.drowsyPowerEstimated ? <span className="power-estimate" title="Approximate drowsy power from RaenonX; may be rounded or unsettled">≈ {number.format(encounter.drowsyPower)}</span> : number.format(encounter.drowsyPower)}</td><td><SleepBadge type={style.sleepType} /></td><td className="check-cell"><input type="checkbox" aria-label={`Mark ${pokemon.name} ${styleName(style)} discovered`} checked={!!progress.discovered[style.id]} onChange={e => { setRetained(style.id, e.target.checked); toggleStyle(style.id); }} /></td></tr>)}</tbody></table>{!rows.length && <p className="empty-state">No missing styles match your filters.</p>}</div>
    </section>
  </>;
}
function TrackerShell({ progress, children }: { progress: Progress | null; children: ReactNode }) {
  const caughtCount = progress ? catalog.pokemon.filter(p => progress.caught[p.id]).length : null;
  const discoveredCount = progress ? catalog.styles.filter(s => progress.discovered[s.id]).length : null;
  return <main className="app-shell" aria-busy={progress === null}><header className="app-header"><div className="brand-icon" aria-hidden="true">☾</div><div><h1>Pokémon Sleep Tracker</h1><p>Your collection and research progress</p></div>{progress && <BackupControls progress={progress} />}</header>
    <div className="overview"><ProgressBar label="Pokémon caught" count={caughtCount} total={catalog.pokemon.length} /><ProgressBar label="Sleep styles discovered" count={discoveredCount} total={catalog.styles.length} /></div>
    {children}
    <footer>Progress saved in this browser. <a href={catalog.sourceUrl} target="_blank" rel="noreferrer">Encounter data: Sleep Style Dex Plus+</a> · <a href="https://pks.raenonx.cc/en/sleepdex/lookup" target="_blank" rel="noreferrer">Additional drowsy power data: RaenonX Pokémon Sleep Wiki</a></footer>
  </main>;
}

function LoadedTracker() {
  const { tab, island, navigate } = useNavigation();
  const view = views[tab];
  const progress = useProgress();
  return <TrackerShell progress={progress}>
    <nav className="navigation" aria-label="Tracker views">{(Object.keys(views) as (keyof typeof views)[]).map(item => <button key={item} aria-current={tab === item ? 'page' : undefined} onClick={() => navigate({ tab: item })}>{views[item]}</button>)}</nav>
    <div className="view-panel">{view === 'MissingDex' ? <MissingDex progress={progress} islandId={island} setIslandId={id => navigate({ island: id })} /> : <Collection key={view} progress={progress} dex={view === 'Dex'} />}</div>
  </TrackerShell>;
}

const subscribeToHydration = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export default function Tracker() {
  // Mount the saved-state hooks together on the client so their first render
  // reads local storage instead of the default server snapshots.
  const ready = useSyncExternalStore(subscribeToHydration, getClientSnapshot, getServerSnapshot);
  return ready ? <LoadedTracker /> : <TrackerShell progress={null}><p className="empty-state" role="status">Loading your tracker…</p></TrackerShell>;
}
