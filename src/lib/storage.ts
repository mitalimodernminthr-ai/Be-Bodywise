import { PRODUCTS } from '../data/products';
import { EMPTY_STATE, type AppState } from './types';

const KEY = 'bwj_state_v1';

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...EMPTY_STATE };
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const state = { ...EMPTY_STATE, ...parsed };
    // A product that no longer exists in the catalogue (e.g. the old Body Cream):
    // keep her logs and check-ins, but ask her to pick her product again.
    if (state.profile && !PRODUCTS[state.profile.productId]) state.profile = null;
    // Photos were removed from the app — drop any old ones so they stop using storage space.
    state.checkins = (state.checkins ?? []).map(({ photo: _photo, ...c }: typeof state.checkins[number] & { photo?: string }) => c);
    return state;
  } catch {
    return { ...EMPTY_STATE };
  }
}

/** Returns true on success, false if the browser refused (e.g. storage full / private mode). */
export function saveState(state: AppState): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function clearState(): boolean {
  try {
    localStorage.removeItem(KEY);
    return true;
  } catch {
    return false;
  }
}
