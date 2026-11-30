// Generates 8 weeks of clearly-labelled SAMPLE data for the demo.
import { DEMO_PRESETS, PRODUCTS } from '../data/products';
import { addDays, fromKey, todayKey } from './dates';
import type { AppState, DayLog, Mood, RoutineItem, Stress, Sun, WeekCheckin } from './types';
import { EMPTY_STATE } from './types';

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** An abstract placeholder "photo" — not a real person, clearly marked as sample. */
export function samplePhoto(week: number): string {
  const patch = Math.max(0.08, 0.62 - week * 0.065);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
<defs>
<radialGradient id="bg" cx="50%" cy="40%" r="75%"><stop offset="0" stop-color="#FBEDE6"/><stop offset="1" stop-color="#EBCFC2"/></radialGradient>
<radialGradient id="skin" cx="45%" cy="40%" r="70%"><stop offset="0" stop-color="#E8B99E"/><stop offset="1" stop-color="#D49F82"/></radialGradient>
<radialGradient id="patch" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#7A4B38" stop-opacity="${patch}"/><stop offset="1" stop-color="#7A4B38" stop-opacity="0"/></radialGradient>
</defs>
<rect width="600" height="600" fill="url(#bg)"/>
<ellipse cx="300" cy="320" rx="210" ry="240" fill="url(#skin)"/>
<ellipse cx="300" cy="300" rx="130" ry="95" fill="url(#patch)"/>
<rect x="175" y="530" width="250" height="44" rx="22" fill="#5B2A4A" opacity="0.85"/>
<text x="300" y="559" font-family="Arial, sans-serif" font-size="20" font-weight="700" fill="#fff" text-anchor="middle">SAMPLE · Week ${week}</text>
</svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

export function buildDemoState(presetId = 'underarm'): AppState {
  const preset = DEMO_PRESETS.find((d) => d.id === presetId) ?? DEMO_PRESETS[0];
  const ids = preset.products;
  const r = rng(42);
  const today = todayKey();
  const startDate = addDays(today, -52); // today = day 53 → week 8
  const usedPerWeek = [4, 5, 4, 6, 6, 7, 7];
  const checkinPerWeek = [2, 3, 2, 6, 5, 7, 6, 3];
  const sleepPerWeek = [6.2, 7.4, 6.0, 7.3, 6.4, 7.5, 7.6, 7.2];
  const logs: Record<string, DayLog> = {};

  for (let w = 0; w < 8; w++) {
    const days = Array.from({ length: 7 }, (_, i) => addDays(startDate, w * 7 + i)).filter((d) => d <= today);
    // Pick which days are missed — Sundays are missed first (a realistic "slow day" pattern).
    const usedTarget = w < 7 ? usedPerWeek[w] : days.length - 1; // week 8: every past day used, today left open
    const order = [...days].sort((a, b) => {
      const sa = fromKey(a).getDay() === 0 ? -1 : r();
      const sb = fromKey(b).getDay() === 0 ? -1 : r();
      return sa - sb;
    });
    const missed = new Set(order.slice(0, days.length - usedTarget));
    if (w === 7) {
      missed.clear();
      missed.add(today);
    }
    const checkinDays = new Set([...days].sort(() => r() - 0.5).slice(0, checkinPerWeek[w]));

    for (const d of days) {
      const log: DayLog = { date: d };
      if (!missed.has(d)) {
        log.used = true;
        log.usedIds = [...ids];
      }
      if (checkinDays.has(d) && d !== today) {
        log.water = Math.round(4 + r() * 4);
        log.sleep = Math.round((sleepPerWeek[w] + (r() - 0.5)) * 2) / 2;
        log.mood = (3 + Math.floor(r() * 3)) as Mood;
        log.stress = (['low', 'medium', 'medium', 'high'] as Stress[])[Math.floor(r() * 4)];
        log.sun = (['none', 'some', 'some', 'lots'] as Sun[])[Math.floor(r() * 4)];
        if (w === 3 && r() > 0.5) log.period = true;
      }
      logs[d] = log;
    }
  }

  const ratings = [1, 1, 2, 2, 3, 3, 4, 4, 4];
  const goalIds = preset.goals ?? [preset.goal];
  // Each extra goal gets its own gently-rising sample ratings.
  const extra = [
    [2, 2, 2, 3, 3, 3, 3, 4],
    [2, 3, 3, 3, 4, 4, 4, 5],
  ];
  const checkins: WeekCheckin[] = ratings.slice(0, 8).map((rating, week) => ({
    week,
    rating,
    ratings: Object.fromEntries(goalIds.map((g, k) => [g, k === 0 ? rating : extra[(k - 1) % extra.length][week]])),
    date: addDays(startDate, Math.max(0, week * 7 - 1)),
    photo: PRODUCTS[ids[0]].photoHint !== null && (week % 2 === 0 || week === 7) ? samplePhoto(week) : undefined,
    sample: true,
  }));

  // Size each pack so it has ~4 days left — the demo always reaches the refill moment.
  const usedDays = Object.values(logs).filter((l) => l.used).length;
  const refills: AppState['refills'] = {};
  const products: RoutineItem[] = ids.map((id) => {
    const uses = PRODUCTS[id].sizes[0].uses;
    const need = usedDays + 4;
    const k = Math.floor((need - 1) / uses);
    if (k > 0) refills[id] = k;
    return { id, sizeIndex: 0, bottleFill: (need - k * uses) / uses };
  });

  return {
    ...EMPTY_STATE,
    profile: {
      productId: ids[0],
      products,
      goalId: preset.goal,
      goalIds,
      skinType: 'combination',
      outdoors: 'sometimes',
      showerTime: 'morning',
      routineStyle: 'forget-rushed',
      startDate,
      sizeIndex: 0,
      bottleFill: products[0].bottleFill,
      createdAt: startDate,
    },
    logs,
    checkins,
    refills,
    isDemo: true,
  };
}
