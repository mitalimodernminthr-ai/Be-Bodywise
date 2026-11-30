import { GOALS, MAINTENANCE, PRODUCTS, SKIN_TYPES, type Goal, type GoalId, type Phase, type Product, type ProductId } from '../data/products';
import { addDays, diffDays, fromKey, todayKey, WEEKDAYS_FULL } from './dates';
import type { AppState, DayLog, Profile, RoutineItem } from './types';

/** Her routine: all products, main product first. Works with older single-product data. */
export function routineOf(p: Profile): RoutineItem[] {
  const list = p.products?.length ? p.products : [{ id: p.productId, sizeIndex: p.sizeIndex, bottleFill: p.bottleFill }];
  return list.filter((r) => PRODUCTS[r.id]);
}

/** When she started a product: its own date if added later, otherwise the journey start. */
export function productStart(p: Profile, id: ProductId): string {
  const item = (p.products ?? []).find((r) => r.id === id);
  return item?.startDate && diffDays(p.startDate, item.startDate) > 0 ? item.startDate : p.startDate;
}

/** Week number for one product (products added later start at their own week 1). */
export function productWeek(p: Profile, id: ProductId, today = todayKey()): number {
  return Math.max(1, Math.ceil((diffDays(productStart(p, id), today) + 1) / 7));
}

/** Every goal she picked, main goal first. */
export function goalsOf(p: Profile): GoalId[] {
  return p.goalIds?.length ? p.goalIds : [p.goalId];
}

/** The goal a product is working on for her (first of her goals it helps with). */
export function goalForProduct(p: Profile, id: ProductId): GoalId {
  const prod = PRODUCTS[id];
  return goalsOf(p).find((g) => prod.goals.includes(g)) ?? (prod.goals.includes(p.goalId) ? p.goalId : prod.goals[0]);
}

/** A check-in's rating for one goal (older check-ins only stored the main goal). */
export function ratingFor(c: { rating: number; ratings?: Partial<Record<GoalId, number>> }, g: GoalId, main: GoalId): number | null {
  if (c.ratings?.[g] !== undefined) return c.ratings[g]!;
  return g === main ? c.rating : null;
}

/** Most frequent target among her products (a daily product makes the routine daily). */
export function routinePerWeek(p: Profile): number {
  return Math.max(...routineOf(p).map((r) => PRODUCTS[r.id].perWeek));
}

export function usedProductOn(log: DayLog | undefined, id: ProductId): boolean {
  if (!log?.used) return false;
  return log.usedIds ? log.usedIds.includes(id) : true;
}

export function dayNumber(p: Profile, today = todayKey()): number {
  return Math.max(1, diffDays(p.startDate, today) + 1);
}

export function weekNumber(p: Profile, today = todayKey()): number {
  return Math.ceil(dayNumber(p, today) / 7);
}

export function weekOfDate(p: Profile, date: string): number {
  return Math.floor(diffDays(p.startDate, date) / 7) + 1;
}

export function hasWellness(l?: DayLog): boolean {
  return !!l && (l.water !== undefined || l.sleep !== undefined || l.mood !== undefined || l.stress !== undefined || l.sun !== undefined);
}

export function currentStreak(logs: Record<string, DayLog>, today = todayKey()): number {
  let d = logs[today]?.used ? today : addDays(today, -1);
  let n = 0;
  while (logs[d]?.used) {
    n++;
    d = addDays(d, -1);
  }
  return n;
}

/** Days in a row for daily products; weeks-on-target in a row for 2–3x/week products. */
export function streakInfo(s: AppState, today = todayKey()): { value: number; unit: 'day' | 'week' } {
  const p = s.profile!;
  const perWeek = routinePerWeek(p);
  if (perWeek >= 7) return { value: currentStreak(s.logs, today), unit: 'day' };
  const stats = weekStats(s, today);
  let n = 0;
  for (let i = stats.length - 1; i >= 0; i--) {
    const w = stats[i];
    const onTarget = w.usedDays >= perWeek;
    if (onTarget) n++;
    else if (i === stats.length - 1 && !w.complete) continue; // current week still in progress
    else break;
  }
  return { value: n, unit: 'week' };
}

export function bestStreak(logs: Record<string, DayLog>): number {
  const days = Object.keys(logs).filter((k) => logs[k].used).sort();
  let best = 0;
  let run = 0;
  let prev = '';
  for (const d of days) {
    run = prev && diffDays(prev, d) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  }
  return best;
}

// ---------------------------------------------------------------------
// Personalised timeline (skin type adjusts the start)
// ---------------------------------------------------------------------
export interface Plan {
  product: Product;
  goal: Goal;
  phases: Phase[];
  totalWeeks: number;
  visibleFrom: number;
  visibleTo: number;
  offset: number;
  skinNote: string;
}

export function buildPlan(p: Profile, productId: ProductId = p.productId): Plan {
  const product = PRODUCTS[productId];
  const goal = GOALS[goalForProduct(p, productId)];
  const slow = product.kind !== 'supplement' && (p.skinType === 'sensitive' || (p.skinType === 'dry' && product.isAcid));
  const offset = slow ? 1 : 0;
  const phases = product.phases.map((ph, i) =>
    i === 0 ? { ...ph, to: ph.to + offset } : { ...ph, from: ph.from + offset, to: ph.to + offset },
  );
  const totalWeeks = product.totalWeeks + offset;
  return {
    product,
    goal,
    phases,
    totalWeeks,
    visibleFrom: Math.min(goal.visibleFrom + offset, totalWeeks),
    visibleTo: Math.min(goal.visibleTo + offset, totalWeeks),
    offset,
    skinNote: SKIN_TYPES[p.skinType].timelineNote,
  };
}

export function phaseForWeek(plan: Plan, week: number): Phase {
  if (week > plan.totalWeeks) {
    const m = MAINTENANCE[plan.product.kind];
    return { from: plan.totalWeeks + 1, to: week, title: m.title, expected: m.expected, normal: m.normal, notNormal: m.notNormal };
  }
  return plan.phases.find((ph) => week >= ph.from && week <= ph.to) ?? plan.phases[plan.phases.length - 1];
}

// ---------------------------------------------------------------------
// Weekly stats
// ---------------------------------------------------------------------
export interface WeekStat {
  week: number;
  daysElapsed: number;
  usedDays: number;
  consistency: number; // 0–100
  checkinDays: number;
  avgSleep: number | null;
  avgWater: number | null;
  rating: number | null;
  complete: boolean;
}

export function weekStats(s: AppState, today = todayKey()): WeekStat[] {
  const p = s.profile;
  if (!p) return [];
  const cw = weekNumber(p, today);
  const perWeek = routinePerWeek(p);
  const out: WeekStat[] = [];
  for (let w = 1; w <= cw; w++) {
    let elapsed = 0, used = 0, checkin = 0;
    const sleeps: number[] = [];
    const waters: number[] = [];
    for (let i = 0; i < 7; i++) {
      const d = addDays(p.startDate, (w - 1) * 7 + i);
      if (diffDays(d, today) < 0) break;
      elapsed++;
      const l = s.logs[d];
      if (l?.used) used++;
      if (hasWellness(l)) checkin++;
      if (l?.sleep !== undefined) sleeps.push(l.sleep);
      if (l?.water !== undefined) waters.push(l.water);
    }
    const c = s.checkins.find((x) => x.week === w);
    out.push({
      week: w,
      daysElapsed: elapsed,
      usedDays: used,
      consistency: elapsed ? pct(used, (elapsed * perWeek) / 7) : 0,
      checkinDays: checkin,
      avgSleep: sleeps.length ? avg(sleeps) : null,
      avgWater: waters.length ? avg(waters) : null,
      rating: c ? c.rating : null,
      complete: elapsed === 7,
    });
  }
  return out;
}

export function totals(s: AppState, today = todayKey()) {
  const p = s.profile!;
  const days = dayNumber(p, today);
  let used = 0;
  for (let i = 0; i < days; i++) if (s.logs[addDays(p.startDate, i)]?.used) used++;
  return { days, used, consistency: pct(used, (days * routinePerWeek(p)) / 7) };
}

// ---------------------------------------------------------------------
// Bottle estimate
// ---------------------------------------------------------------------
export interface BottleInfo {
  id: ProductId;
  total: number;
  used: number;
  remaining: number;
  daysLeft: number;
  endDate: string;
  pctLeft: number;
  rate: number;
}

/** Days left for one product, based on how often she actually uses it. */
export function bottle(s: AppState, id: ProductId = s.profile!.productId, today = todayKey()): BottleInfo {
  const p = s.profile!;
  const product = PRODUCTS[id];
  const item = routineOf(p).find((r) => r.id === id) ?? { id, sizeIndex: 0, bottleFill: 1 };
  const size = product.sizes[item.sizeIndex] ?? product.sizes[0];
  // Each (mock) refill from the Report adds a fresh pack. Old data used one shared counter.
  const refills = s.refills?.[id] ?? (id === p.productId ? s.reorders ?? 0 : 0);
  const total = Math.round(size.uses * item.bottleFill) + size.uses * refills;
  const start = productStart(p, id);
  const days = Math.max(1, diffDays(start, today) + 1);
  let used = 0;
  for (let i = 0; i < days; i++) if (usedProductOn(s.logs[addDays(start, i)], id)) used++;
  const remaining = Math.max(0, total - used);
  const expected = product.perWeek / 7;
  // Use her real usage rate once there are a few days of data; assume the target rate before that.
  const rate = days >= 5 ? Math.max(0.1, used / days) : expected;
  const daysLeft = remaining === 0 ? 0 : Math.ceil(remaining / rate);
  return { id, total, used, remaining, daysLeft, endDate: addDays(today, daysLeft), pctLeft: total ? remaining / total : 0, rate };
}

export function allBottles(s: AppState, today = todayKey()): BottleInfo[] {
  return routineOf(s.profile!).map((r) => bottle(s, r.id, today));
}

// ---------------------------------------------------------------------
// Insights — only claim what her own data shows
// ---------------------------------------------------------------------
export interface Insight {
  icon: string;
  title: string;
  body: string;
}

export function insights(s: AppState, today = todayKey()): { items: Insight[]; needWeeks: number } {
  const stats = weekStats(s, today).filter((w) => w.complete);
  const needWeeks = Math.max(0, 3 - stats.length);
  const items: Insight[] = [];
  if (stats.length < 3) return { items, needWeeks };

  // 1. Check-in habit vs consistency
  const hi = stats.filter((w) => w.checkinDays >= 5);
  const lo = stats.filter((w) => w.checkinDays <= 3);
  if (hi.length && lo.length) {
    const a = avg(hi.map((w) => w.consistency));
    const b = avg(lo.map((w) => w.consistency));
    if (b > 0 && a / b >= 1.2) {
      const ratio = a / b;
      const ratioText = ratio >= 1.9 && ratio < 2.15 ? '2x' : `${ratio.toFixed(1)}x`;
      items.push({
        icon: '📅',
        title: `${ratioText} more consistent`,
        body: `You were ${ratioText} more consistent in weeks you checked in on most days (${Math.round(a)}% vs ${Math.round(b)}%).`,
      });
    } else if (b === 0 && a > 0) {
      items.push({ icon: '📅', title: 'Check-ins help', body: `In weeks you checked in most days you used it ${Math.round(a)}% of the time — far more than in other weeks.` });
    }
  }

  // 2. Sleep vs rating change
  const rated = stats.filter((w) => w.rating !== null);
  const deltas: { sleep: number | null; delta: number }[] = [];
  for (const w of rated) {
    const prev = w.week === 1 ? s.checkins.find((c) => c.week === 0)?.rating ?? null : stats.find((x) => x.week === w.week - 1)?.rating ?? null;
    if (prev !== null && w.rating !== null) deltas.push({ sleep: w.avgSleep, delta: w.rating - prev });
  }
  const good = deltas.filter((d) => d.sleep !== null && d.sleep >= 7);
  const poor = deltas.filter((d) => d.sleep !== null && d.sleep < 7);
  if (good.length >= 1 && poor.length >= 1) {
    const g = avg(good.map((d) => d.delta));
    const pr = avg(poor.map((d) => d.delta));
    if (g > pr) {
      items.push({
        icon: '🌙',
        title: 'Sleep & your rating',
        body: `Your rating rose most in weeks you slept 7+ hrs (avg ${fmtDelta(g)} vs ${fmtDelta(pr)} in shorter-sleep weeks). That’s a pattern in your data, not proof — but it’s a nice reason to rest.`,
      });
    }
  }

  // 3. Most-missed weekday
  const p = s.profile!;
  const missByDay = new Array(7).fill(0);
  let missed = 0;
  const days = dayNumber(p, today) - 1; // exclude today
  for (let i = 0; i < days; i++) {
    const d = addDays(p.startDate, i);
    if (!s.logs[d]?.used) {
      missByDay[fromKey(d).getDay()]++;
      missed++;
    }
  }
  const daily = routinePerWeek(p) >= 7;
  if (!daily) {
    // most-missed weekday doesn't apply to 2–3x/week products
  } else if (days >= 14 && missed >= 3) {
    const max = Math.max(...missByDay);
    const idx = missByDay.indexOf(max);
    if (max >= 2 && max > missed / 7) {
      items.push({
        icon: '🗓️',
        title: `${WEEKDAYS_FULL[idx]}s are tricky`,
        body: `${max} of your ${missed} missed days were ${WEEKDAYS_FULL[idx]}s. A small cue on that day (like keeping it by your towel) could help.`,
      });
    }
  } else if (missed === 0 && days >= 14) {
    items.push({ icon: '🏆', title: 'Not a single miss', body: `You haven’t missed a day in ${days} days. That’s exactly what gradual results need.` });
  }

  // 4. Rating journey
  const base = s.checkins.find((c) => c.week === 0)?.rating;
  const latest = [...s.checkins].sort((a, b) => b.week - a.week)[0];
  if (base !== undefined && latest && latest.week > 0) {
    const diff = latest.rating - base;
    items.push({
      icon: diff > 0 ? '📈' : '🌱',
      title: diff > 0 ? 'Your rating is rising' : 'Holding steady',
      body:
        diff > 0
          ? `You rated yourself ${base}/5 at the start and ${latest.rating}/5 in week ${latest.week}. That’s your own eye on your own skin.`
          : `Your rating has stayed around ${latest.rating}/5 so far. For gradual changes that’s common — keep rating weekly and small shifts will show up.`,
    });
  }

  // 5. Consistency trend
  const firstHalf = stats.slice(0, Math.floor(stats.length / 2));
  const secondHalf = stats.slice(Math.floor(stats.length / 2));
  const f = avg(firstHalf.map((w) => w.consistency));
  const sc = avg(secondHalf.map((w) => w.consistency));
  if (sc - f >= 10) {
    items.push({ icon: '🔥', title: 'Building the habit', body: `Your consistency went from ${Math.round(f)}% in your early weeks to ${Math.round(sc)}% recently.` });
  }

  return { items, needWeeks: 0 };
}

/** % of target reached, capped at 100. */
function pct(used: number, target: number): number {
  if (target <= 0) return 0;
  return Math.min(100, Math.round((used / target) * 100));
}

function avg(xs: number[]): number {
  return xs.reduce((a, b) => a + b, 0) / xs.length;
}

function fmtDelta(n: number): string {
  const r = Math.round(n * 10) / 10;
  return r > 0 ? `+${r}` : `${r}`;
}
