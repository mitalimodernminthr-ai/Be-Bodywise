import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { ProductId } from '../data/products';
import { routineOf } from './calc';
import { buildDemoState } from './demo';
import { todayKey } from './dates';
import { clearState, loadState, saveState } from './storage';
import { EMPTY_STATE, type AppState, type DayLog, type Profile, type WeekCheckin } from './types';

export interface Toast {
  id: number;
  text: string;
  error?: boolean;
}

interface Store {
  state: AppState;
  setProfile: (p: Profile) => boolean;
  updateLog: (date: string, patch: Partial<DayLog>) => void;
  toggleUsedToday: () => boolean; // whole routine; returns new used value
  toggleProductToday: (id: ProductId) => boolean; // one product; returns new value for it
  saveCheckin: (c: WeekCheckin) => boolean;
  loadDemo: (presetId?: string) => void;
  reset: () => void;
  patch: (p: Partial<AppState>) => void;
  toast: Toast | null;
  notify: (text: string, opts?: { error?: boolean }) => void;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => loadState());
  const [toast, setToast] = useState<Toast | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const notify = useCallback((text: string, opts?: { error?: boolean }) => {
    window.clearTimeout(timer.current);
    setToast({ id: Date.now(), text, error: opts?.error });
    timer.current = window.setTimeout(() => setToast(null), opts?.error ? 5200 : 2600);
  }, []);

  /** Apply a change and persist. If saving fails, roll back and show a clear error banner. */
  const commit = useCallback(
    (next: AppState, errorText = 'Couldn’t save on this device. Your browser storage may be full or blocked.'): boolean => {
      const ok = saveState(next);
      if (ok) setState(next);
      else notify(errorText, { error: true });
      return ok;
    },
    [notify],
  );

  // Keep a ref so callbacks always see the latest state.
  const ref = useRef(state);
  useEffect(() => {
    ref.current = state;
  }, [state]);

  const store: Store = {
    state,
    toast,
    notify,
    setProfile: (p) => commit({ ...ref.current, profile: p }),
    updateLog: (date, patch) => {
      const s = ref.current;
      commit({ ...s, logs: { ...s.logs, [date]: { ...s.logs[date], ...patch, date } } });
    },
    toggleUsedToday: () => {
      const s = ref.current;
      const t = todayKey();
      const used = !s.logs[t]?.used;
      const usedIds = used && s.profile ? routineOf(s.profile).map((r) => r.id) : [];
      const ok = commit({ ...s, logs: { ...s.logs, [t]: { ...s.logs[t], date: t, used, usedIds } } });
      return ok ? used : !used;
    },
    toggleProductToday: (id) => {
      const s = ref.current;
      const t = todayKey();
      const all = s.profile ? routineOf(s.profile).map((r) => r.id) : [id];
      const log = s.logs[t];
      const current = log?.used ? (log.usedIds ?? all) : [];
      const has = current.includes(id);
      const usedIds = has ? current.filter((x) => x !== id) : [...current, id];
      const ok = commit({ ...s, logs: { ...s.logs, [t]: { ...log, date: t, used: usedIds.length > 0, usedIds } } });
      return ok ? !has : has;
    },
    saveCheckin: (c) => {
      const s = ref.current;
      const checkins = [...s.checkins.filter((x) => x.week !== c.week), c].sort((a, b) => a.week - b.week);
      return commit(
        { ...s, checkins },
        'Couldn’t save your photo — this device’s storage is full. Try deleting an older photo, or save the rating without a photo.',
      );
    },
    loadDemo: (presetId) => {
      const demo = buildDemoState(presetId);
      if (!saveState(demo)) notify('Demo loaded, but this browser won’t let us save it — it will reset when you close the tab.', { error: true });
      setState(demo);
    },
    reset: () => {
      clearState();
      setState({ ...EMPTY_STATE });
    },
    patch: (p) => commit({ ...ref.current, ...p }),
  };

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore must be used inside StoreProvider');
  return s;
}
