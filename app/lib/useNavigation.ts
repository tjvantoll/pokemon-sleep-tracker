'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { catalog } from './catalog';
import { navigationUrl, resolveNavigation, serializeNavigation, type NavigationSelection } from './navigation.mjs';

const KEY = 'pokemon-sleep-tracker:navigation:v1';
const islandIds = catalog.islands.map(island => island.id);
const initial = serializeNavigation(resolveNavigation('', '', islandIds));
const listeners = new Set<() => void>();
let fallback = initial;

function getSnapshot() {
  let saved = fallback;
  try { saved = window.localStorage.getItem(KEY) ?? fallback; } catch { /* Storage may be unavailable. */ }
  return serializeNavigation(resolveNavigation(window.location.search, saved, islandIds));
}
const getServerSnapshot = () => initial;

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener('popstate', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('popstate', listener);
  };
}

function persist(selection: NavigationSelection) {
  fallback = serializeNavigation(selection);
  try { window.localStorage.setItem(KEY, fallback); } catch { /* Keep the current preference in memory if storage is unavailable. */ }
}

function navigate(update: Partial<NavigationSelection>) {
  const current = resolveNavigation('', getSnapshot(), islandIds);
  const next = { ...current, ...update };
  const href = navigationUrl(window.location.href, next);
  if (update.tab !== undefined && href !== window.location.href) window.history.pushState(null, '', href);
  persist(next);
  listeners.forEach(listener => listener());
}

export function useNavigation() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  // Canonicalize the initial URL (including saved preferences) and remember
  // navigation reached through the browser's Back and Forward buttons.
  useEffect(() => {
    const current = resolveNavigation('', getSnapshot(), islandIds);
    const href = navigationUrl(window.location.href, current);
    if (href !== window.location.href) window.history.replaceState(null, '', href);
    persist(current);
  }, [snapshot]);
  return {
    ...resolveNavigation('', snapshot, islandIds),
    navigate,
  };
}
