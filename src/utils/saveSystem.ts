import { SavedGameSnapshot } from '../types/game';

const SAVE_STORAGE_KEY = 'aisle_of_the_dead_save_v1';

export function saveGameSnapshot(snapshot: SavedGameSnapshot): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(snapshot));
    return true;
  } catch {
    return false;
  }
}

export function loadGameSnapshot(): SavedGameSnapshot | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedGameSnapshot;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      typeof parsed.day !== 'number' ||
      !parsed.barricade ||
      !parsed.resources ||
      !parsed.ammoStock ||
      !Array.isArray(parsed.survivors)
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function hasSavedGame(): boolean {
  return loadGameSnapshot() !== null;
}

export function clearSavedGame(): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.removeItem(SAVE_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
