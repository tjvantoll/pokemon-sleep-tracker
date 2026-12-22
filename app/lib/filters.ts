'use client';

import { useSyncExternalStore } from 'react';
import { sleepTypes, type SleepType } from './catalog';

export type Completion = 'all' | 'missing' | 'complete';
export type SleepFilter = SleepType | 'all';

function storedSelection<T extends string>(key: string, options: readonly T[], initial: T) {
  const storageKey = `pokemon-sleep-tracker:filters:${key}`;
  const listeners = new Set<() => void>();
  let fallback = initial;
  let storageFailed = false;

  function getSnapshot(): T {
    if (storageFailed) return fallback;
    try {
      const value = window.localStorage.getItem(storageKey);
      fallback = options.find(option => option === value) ?? initial;
    } catch { /* Keep the in-memory selection when storage is unavailable. */ }
    return fallback;
  }
  function subscribe(listener: () => void) {
    listeners.add(listener);
    const onStorage = (event: StorageEvent) => {
      if (event.key === storageKey || event.key === null) listener();
    };
    window.addEventListener('storage', onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener('storage', onStorage);
    };
  }
  function setSelection(value: T) {
    fallback = value;
    try {
      window.localStorage.setItem(storageKey, value);
      storageFailed = false;
    } catch { storageFailed = true; }
    listeners.forEach(listener => listener());
  }

  return { subscribe, getSnapshot, getServerSnapshot: () => initial, setSelection };
}

type CollectionView = 'Dex' | 'SleepDex';
function collectionFilters(view: CollectionView) {
  return {
    sleep: storedSelection<SleepFilter>(`${view}:sleep`, ['all', ...sleepTypes], 'all'),
    completion: storedSelection<Completion>(`${view}:completion`, ['all', 'missing', 'complete'], 'all'),
  };
}
const filters = { Dex: collectionFilters('Dex'), SleepDex: collectionFilters('SleepDex') };

export function useCollectionFilters(view: CollectionView) {
  const { sleep, completion } = filters[view];
  return {
    sleep: useSyncExternalStore(sleep.subscribe, sleep.getSnapshot, sleep.getServerSnapshot),
    setSleep: sleep.setSelection,
    completion: useSyncExternalStore(completion.subscribe, completion.getSnapshot, completion.getServerSnapshot),
    setCompletion: completion.setSelection,
  };
}
