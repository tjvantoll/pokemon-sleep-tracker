'use client';
import { useSyncExternalStore } from 'react';
import { catalog, stylesByPokemon } from './catalog';

export interface Progress { caught: Record<string, boolean>; discovered: Record<string, boolean> }
const KEY = 'pokemon-sleep-tracker:progress:v1';
const empty: Progress = { caught: {}, discovered: {} };
let snapshot = empty;
let cachedRaw: string | null | undefined;
let storageFailed = false;
const listeners = new Set<() => void>();
// Empathy Sleep is registered for both Pokémon by the same discovery.
const empathyIds = ['latias:5', 'latios:5'];
function linkedStyles(ids: string[]) {
  return ids.some(id => empathyIds.includes(id)) ? [...new Set([...ids, ...empathyIds])] : ids;
}
function getServerSnapshot() { return empty; }
function getSnapshot(): Progress {
  if (typeof window === 'undefined' || storageFailed) return snapshot;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw === cachedRaw) return snapshot;
    cachedRaw = raw;
    if (raw) {
      const parsed = JSON.parse(raw);
      const discovered = parsed.discovered ?? {};
      if (empathyIds.some(id => discovered[id])) for (const id of empathyIds) discovered[id] = true;
      snapshot = { caught: parsed.caught ?? {}, discovered };
    } else {
      // Preserve saved progress from the original tracker, without modifying its keys.
      const caught: Progress['caught'] = {}, discovered: Progress['discovered'] = {};
      for (const pokemon of catalog.pokemon) {
        const legacy = window.localStorage.getItem(`pokemon-${pokemon.id}-states`);
        if (!legacy) continue;
        try {
          const state = JSON.parse(legacy);
          if (state.caught) caught[pokemon.id] = true;
          for (const style of stylesByPokemon.get(pokemon.id) ?? []) {
            if (!style.label && state[`star${style.stars}`]) discovered[style.id] = true;
          }
        } catch { /* Ignore malformed legacy entries individually. */ }
      }
      snapshot = { caught, discovered };
    }
  } catch { storageFailed = true; }
  return snapshot;
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener('storage', listener);
  return () => { listeners.delete(listener); window.removeEventListener('storage', listener); };
}
function update(transform: (progress: Progress) => Progress) {
  snapshot = transform(getSnapshot());
  try {
    cachedRaw = JSON.stringify(snapshot);
    window.localStorage.setItem(KEY, cachedRaw);
    storageFailed = false;
  } catch { storageFailed = true; }
  listeners.forEach(listener => listener());
  return !storageFailed;
}
export function useProgress() { return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot); }
export function replaceProgress(progress: Progress) {
  const discovered = { ...progress.discovered };
  if (empathyIds.some(id => discovered[id])) for (const id of empathyIds) discovered[id] = true;
  return update(() => ({ caught: { ...progress.caught }, discovered }));
}
export function toggleCaught(id: string) {
  update(p => ({ ...p, caught: { ...p.caught, [id]: !p.caught[id] } }));
}
export function toggleStyle(id: string) {
  update(p => ({ ...p, discovered: { ...p.discovered, ...Object.fromEntries(linkedStyles([id]).map(styleId => [styleId, !p.discovered[id]])) } }));
}
export function setStyles(ids: string[], discovered: boolean) {
  update(p => ({ ...p, discovered: { ...p.discovered, ...Object.fromEntries(linkedStyles(ids).map(id => [id, discovered])) } }));
}
