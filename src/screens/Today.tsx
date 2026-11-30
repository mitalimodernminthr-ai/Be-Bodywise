import confetti from 'canvas-confetti';
import { AnimatePresence, motion } from 'framer-motion';
import { ClipboardCheck, Check, Repeat, ChevronLeft, ChevronRight, Droplet, FileHeart, Flame, Lightbulb, Route, Undo2 } from 'lucide-react';
import { useState } from 'react';
import type { Tab } from '../App';
import { CountUp, Pills, ProductArt, ProgressRing, SectionTitle } from '../components/ui';
import { GOALS, PRODUCTS, TIPS } from '../data/products';
import { allBottles, buildPlan, goalsOf, productWeek, dayNumber, phaseForWeek, routineOf, routinePerWeek, streakInfo, usedProductOn, weekNumber } from '../lib/calc';
import { addDays, diffDays, fromKey, todayKey, WEEKDAYS } from '../lib/dates';
import { useStore } from '../lib/store';
import type { Mood, Stress, Sun } from '../lib/types';

const MILESTONES = [7, 14, 30];
const WEEK_MILESTONES = [4, 8, 12];
const MOODS: { v: Mood; e: string; l: string }[] = [
  { v: 1, e: '😣', l: 'Rough' },
  { v: 2, e: '😕', l: 'Meh' },
  { v: 3, e: '🙂', l: 'Okay' },
  { v: 4, e: '😊', l: 'Good' },
  { v: 5, e: '🥰', l: 'Great' },
];

export default function Today({ goTo, onRoutine }: { goTo: (t: Tab) => void; onRoutine: () => void }) {
  const { state, toggleUsedToday, toggleProductToday, patch, notify } = useStore();
  const p = state.profile!;
  const t = todayKey();
  const log = state.logs[t] ?? { date: t };
  const day = dayNumber(p);
  const week = weekNumber(p);
  const plan = buildPlan(p);
  const product = PRODUCTS[p.productId];
  const { value: streak, unit } = streakInfo(state);
  const routine = routineOf(p);
  const multi = routine.length > 1;
  const target = routinePerWeek(p);
  const doneLabel = multi ? 'I did my routine today' : product.action === 'took' ? 'I took it today' : 'I used it today';
  // The main product's own week (it may have been added after the journey started).
  const phase = phaseForWeek(plan, productWeek(p, p.productId));

  // progress ring = days used in this journey week
  const weekStart = addDays(p.startDate, (week - 1) * 7);
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const usedThisWeek = weekDays.filter((d) => state.logs[d]?.used).length;

  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const onUse = () => {
    const nowUsed = toggleUsedToday();
    if (!nowUsed) return;
    if (navigator.vibrate) navigator.vibrate(18);
    const next = streakInfo({ ...state, logs: { ...state.logs, [t]: { ...log, used: true } } });
    const marks = next.unit === 'day' ? MILESTONES : WEEK_MILESTONES;
    // weekly milestones are stored as negatives so they never clash with day milestones
    const key = (m: number) => (next.unit === 'day' ? m : -m);
    const hit = marks.find((m) => next.value === m && !state.celebrated.includes(key(m)));
    if (hit) {
      patch({ celebrated: [...state.celebrated, key(hit)] });
      fireConfetti();
      notify(`${hit}-${next.unit} streak! You’re building exactly the habit that shows results. 🔥`);
    } else if (next.unit === 'week') {
      confetti({ particleCount: 40, spread: 55, startVelocity: 28, origin: { y: 0.45 }, colors: ['#F4B9A3', '#F6D5D0', '#5B2A4A'], scalar: 0.8 });
      notify(`Logged! ${Math.min(usedThisWeek + 1, target)} of ${target} this week. 🌸`);
    } else {
      const newStreak = next.value;
      confetti({ particleCount: 40, spread: 55, startVelocity: 28, origin: { y: 0.45 }, colors: ['#F4B9A3', '#F6D5D0', '#5B2A4A'], scalar: 0.8 });
      notify(newStreak > 1 ? `Logged! ${newStreak} days in a row.` : 'Logged! Nice one. 🌸');
    }
  };

  return (
    <div className="space-y-5 pt-1">
      {/* Greeting */}
      <div>
        <p className="text-sm text-plum/75">{greet} ✿</p>
        <h1 className="text-[28px] leading-tight">
          Day <CountUp to={day} /> of your journey
        </h1>
        <p className="mt-1 text-sm text-plum/75">
          Week {week} · {phase.title} · {multi ? `${routine.length} products` : product.short}
        </p>
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={onRoutine}
          className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1.5 text-xs font-semibold shadow-card"
        >
          <Repeat size={13} /> Edit products · add or switch
        </motion.button>
      </div>

      {/* Big button */}
      <div className="card relative overflow-hidden p-5" data-tour="log">
        <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-blush/50 blur-2xl" />
        <div className="relative flex flex-col items-center">
          <ProgressRing value={usedThisWeek / target} size={216} stroke={14}>
            <motion.button
              onClick={onUse}
              whileTap={{ scale: 0.88 }}
              whileHover={{ scale: 1.03 }}
              transition={{ type: 'spring', stiffness: 500, damping: 18 }}
              className={`relative grid h-[160px] w-[160px] place-items-center rounded-full text-center shadow-soft transition-colors ${
                log.used ? 'bg-sage text-sage-dark' : 'bg-gradient-to-br from-plum to-plum-light text-cream'
              }`}
              aria-pressed={!!log.used}
            >
              {!log.used && (
                <motion.span
                  className="absolute inset-0 rounded-full ring-4 ring-peach/70"
                  animate={{ scale: [1, 1.12, 1], opacity: [0.8, 0, 0.8] }}
                  transition={{ duration: 2.2, repeat: Infinity }}
                />
              )}
              <AnimatePresence mode="wait" initial={false}>
                {log.used ? (
                  <motion.span key="done" initial={{ scale: 0, rotate: -45 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0 }} transition={{ type: 'spring', stiffness: 400, damping: 14 }} className="flex flex-col items-center">
                    <Check size={44} strokeWidth={3} />
                    <span className="mt-1 text-sm font-semibold">Done today</span>
                  </motion.span>
                ) : (
                  <motion.span key="todo" initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }} className="flex flex-col items-center px-4">
                    <span className="text-2xl">✨</span>
                    <span className="mt-1 font-serif text-xl leading-tight">{doneLabel}</span>
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          </ProgressRing>

          <div className="mt-4 flex w-full items-center justify-between">
            <div className="flex items-center gap-2">
              <motion.div
                animate={streak > 0 ? { scale: [1, 1.15, 1], rotate: [0, -6, 6, 0] } : {}}
                transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 1.5 }}
                className={`grid h-10 w-10 place-items-center rounded-full ${streak > 0 ? 'bg-peach/60 text-[#C2502E]' : 'bg-plum/5 text-plum/55'}`}
              >
                <Flame size={20} fill={streak > 0 ? 'currentColor' : 'none'} />
              </motion.div>
              <div>
                {streak > 0 ? (
                  <>
                    <div className="font-serif text-xl leading-none">
                      <CountUp to={streak} /> <span className="font-sans text-sm text-plum/75">{unit} streak</span>
                    </div>
                    <div className="text-xs text-plum/75">{nextMilestoneText(streak, unit)}</div>
                  </>
                ) : (
                  <>
                    <div className="text-sm font-semibold">Start your streak today</div>
                    <div className="text-xs text-plum/75">{unit === 'day' ? 'Small daily taps add up' : 'Hit your weekly target'}</div>
                  </>
                )}
              </div>
            </div>
            <div className="text-right">
              <div className="font-serif text-xl leading-none">
                {usedThisWeek}/{target}
              </div>
              <div className="text-xs text-plum/75">{target < 7 ? `${target}× a week target` : 'this week'}</div>
            </div>
          </div>
          {log.used && (
            <button onClick={() => toggleUsedToday()} className="mt-3 flex items-center gap-1 text-xs text-plum/75 underline underline-offset-2">
              <Undo2 size={12} /> Undo — I tapped by mistake
            </button>
          )}

          {/* Several products: tick them one by one */}
          {multi && (
            <div className="mt-4 w-full border-t border-plum/5 pt-3">
              <div className="label mb-2">Or tick them one by one</div>
              <div className="space-y-2">
                {routine.map((r) => {
                  const pr = PRODUCTS[r.id];
                  const on = usedProductOn(log, r.id);
                  return (
                    <motion.button
                      key={r.id}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => {
                        const now = toggleProductToday(r.id);
                        if (now) notify(`${pr.short} logged ✓`);
                      }}
                      role="checkbox"
                      aria-checked={on}
                      className={`flex w-full items-center gap-3 rounded-xl p-2 text-left transition-colors ${on ? 'bg-sage/70' : 'bg-plum/[0.04]'}`}
                    >
                      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg" style={{ background: pr.tint + '88' }}>
                        <ProductArt shape={pr.shape} tint={pr.tint} size={28} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-semibold leading-tight">{pr.short}</div>
                        <div className="text-[11px] text-plum/75">{pr.perWeek >= 7 ? 'Every day' : `${pr.perWeek}× a week`}</div>
                      </div>
                      <span className={`grid h-6 w-6 place-items-center rounded-md border-2 ${on ? 'border-sage-dark bg-sage-dark text-white' : 'border-plum/20'}`}>
                        {on && <Check size={14} strokeWidth={3} />}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* What to do next — right under the streak so it's seen first */}
      <NextUp week={week} phaseText={phase.expected} goTo={goTo} />

      {/* Week strip */}
      <WeekStrip />

      {/* Nudge */}
      <NudgeCard />

      {/* Wellness check-in */}
      <WellnessCheckin />

      {/* Tip */}
      <TipCard day={day} />
    </div>
  );
}

function NextUp({ week, phaseText, goTo }: { week: number; phaseText: string; goTo: (t: Tab) => void }) {
  const { state } = useStore();
  const p = state.profile!;
  const checkedIn = state.checkins.some((c) => c.week === week);
  const hasBaseline = state.checkins.some((c) => c.week === 0);
  const minLeft = Math.min(...allBottles(state).map((b) => b.daysLeft));
  const reportReady = minLeft <= 7 || state.isDemo;
  const daysToNextWeek = 7 - ((dayNumber(p) - 1) % 7);

  const action = !hasBaseline || !checkedIn
    ? { icon: ClipboardCheck, title: !hasBaseline ? 'Take your week 0 check-in' : `Do your week ${week} check-in`, sub: 'One quick rating · 10 seconds', tab: 'progress' as Tab }
    : reportReady
      ? { icon: FileHeart, title: 'Your progress report is ready', sub: minLeft <= 7 ? `Something runs out in ~${minLeft} days` : 'See your proof so far', tab: 'report' as Tab }
      : { icon: Route, title: `Next check-in in ${daysToNextWeek} ${daysToNextWeek === 1 ? 'day' : 'days'}`, sub: 'Meanwhile: see what to expect this week', tab: 'journey' as Tab };
  const Icon = action.icon;

  return (
    <div className="card overflow-hidden">
      <div className="label px-4 pt-4">What to do next</div>
      <button onClick={() => goTo(action.tab)} className="flex w-full items-center gap-3 p-4 text-left">
        <motion.div
          animate={{ scale: [1, 1.08, 1] }}
          transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-plum text-cream"
        >
          <Icon size={20} />
        </motion.div>
        <div className="min-w-0 flex-1">
          <div className="font-semibold">{action.title}</div>
          <div className="text-xs text-plum/75">{action.sub}</div>
        </div>
        <ChevronRight className="shrink-0 text-plum/75" />
      </button>
      <button onClick={() => goTo('journey')} className="flex w-full items-start gap-3 border-t border-plum/5 bg-blush/20 px-4 py-3 text-left">
        <span className="pt-0.5 text-lg">🗓️</span>
        <div className="min-w-0 flex-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-plum/75">This week · Week {week}</div>
          <div className="text-sm leading-snug">{phaseText.split('. ')[0]}.</div>
        </div>
        <ChevronRight size={16} className="mt-1 shrink-0 text-plum/75" />
      </button>
    </div>
  );
}

function nextMilestoneText(streak: number, unit: 'day' | 'week') {
  const next = (unit === 'day' ? MILESTONES : WEEK_MILESTONES).find((m) => m > streak);
  if (!next) return 'Incredible consistency ✨';
  const left = next - streak;
  return unit === 'day' ? `${left} more ${left === 1 ? 'day' : 'days'} to ${next}` : `${left} more on-target ${left === 1 ? 'week' : 'weeks'} to ${next}`;
}

function fireConfetti() {
  const colors = ['#5B2A4A', '#F4B9A3', '#F6D5D0', '#CFE3D4', '#FFF8F3'];
  confetti({ particleCount: 120, spread: 100, origin: { y: 0.5 }, colors });
  window.setTimeout(() => confetti({ particleCount: 80, angle: 60, spread: 70, origin: { x: 0, y: 0.6 }, colors }), 250);
  window.setTimeout(() => confetti({ particleCount: 80, angle: 120, spread: 70, origin: { x: 1, y: 0.6 }, colors }), 400);
}

function WeekStrip() {
  const { state } = useStore();
  const p = state.profile!;
  const t = todayKey();
  const days = Array.from({ length: 7 }, (_, i) => addDays(t, i - 6));
  return (
    <div className="card p-4">
      <div className="mb-3 flex items-center justify-between">
        <div className="label">Last 7 days</div>
        <div className="flex gap-3 text-[11px] text-plum/75">
          <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-plum" /> used</span>
          <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-blush" /> missed</span>
        </div>
      </div>
      <div className="flex justify-between">
        {days.map((d, i) => {
          const before = diffDays(p.startDate, d) < 0;
          const used = state.logs[d]?.used;
          const isToday = d === t;
          return (
            <motion.div key={d} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="flex flex-col items-center gap-1.5">
              <span className={`text-[11px] font-medium ${isToday ? 'text-plum' : 'text-plum/75'}`}>{WEEKDAYS[fromKey(d).getDay()][0]}</span>
              <motion.span
                layout
                className={`grid h-9 w-9 place-items-center rounded-full text-xs font-semibold ${
                  before ? 'bg-plum/5 text-plum/25' : used ? 'bg-plum text-cream' : isToday ? 'border-2 border-dashed border-peach bg-white text-plum' : 'bg-blush/70 text-plum/75'
                }`}
              >
                {used ? <Check size={15} strokeWidth={3} /> : fromKey(d).getDate()}
              </motion.span>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

function NudgeCard() {
  const { state } = useStore();
  const p = state.profile!;
  const n = PRODUCTS[p.productId].nudge;
  const [answer, setAnswer] = useState<'yes' | 'no' | null>(null);
  const routineHint =
    p.routineStyle === 'forget-rushed'
      ? 'Rushed days are when it slips — a 10-second swipe still counts.'
      : p.routineStyle === 'when-needed'
        ? 'Results build with daily use, even on days nobody sees your skin.'
        : 'You’re a routine pro — keep that rhythm going.';
  return (
    <div className="card overflow-hidden p-4">
      <div className="label mb-2">Quick check</div>
      <AnimatePresence mode="wait">
        {answer === null ? (
          <motion.div key="q" exit={{ opacity: 0, x: -20 }}>
            <div className="mb-3 font-serif text-lg">{n.question}</div>
            <div className="flex gap-2">
              <motion.button whileTap={{ scale: 0.93 }} onClick={() => setAnswer('yes')} className="flex-1 rounded-xl bg-plum py-2.5 text-sm font-semibold text-cream">
                {n.yesLabel}
              </motion.button>
              <motion.button whileTap={{ scale: 0.93 }} onClick={() => setAnswer('no')} className="flex-1 rounded-xl bg-blush/70 py-2.5 text-sm font-semibold">
                {n.noLabel}
              </motion.button>
            </div>
          </motion.div>
        ) : (
          <motion.div key="a" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            <div className="rounded-xl bg-sage/60 p-3 text-[15px] leading-relaxed">{answer === 'yes' ? n.yesReply : n.noReply}</div>
            <p className="mt-2 text-xs text-plum/75">{routineHint}</p>
            <button onClick={() => setAnswer(null)} className="mt-2 text-xs font-medium text-plum/75 underline underline-offset-2">
              Change answer
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function WellnessCheckin() {
  const { state, updateLog } = useStore();
  const t = todayKey();
  const log = state.logs[t] ?? { date: t };
  const set = (patch: Parameters<typeof updateLog>[1]) => updateLog(t, patch);
  const done = [log.water, log.sleep, log.mood, log.stress, log.sun].filter((x) => x !== undefined).length;
  const sleep = log.sleep ?? 7;

  return (
    <div className="card p-4">
      <SectionTitle
        eyebrow="Wellness check-in · under 20 sec"
        title="How are you today?"
        right={
          <motion.span key={done} initial={{ scale: 1.3 }} animate={{ scale: 1 }} className={`chip ${done === 5 ? 'bg-sage text-sage-dark' : 'bg-plum/5'}`}>
            {done === 5 ? <Check size={12} /> : null}
            {done}/5
          </motion.span>
        }
      />

      {/* Water */}
      <Row label="Water" hint={`${log.water ?? 0} glasses`}>
        <div className="grid grid-cols-4 gap-2">
          {Array.from({ length: 8 }, (_, i) => {
            const filled = (log.water ?? 0) > i;
            return (
              <motion.button
                key={i}
                whileTap={{ scale: 0.8 }}
                aria-label={`${i + 1} glasses`}
                onClick={() => set({ water: log.water === i + 1 ? i : i + 1 })}
                aria-pressed={filled}
                className={`grid h-11 place-items-center rounded-xl transition-colors ${filled ? 'bg-[#BFDCEB] text-[#2F6E8E]' : 'bg-plum/5 text-plum/55'}`}
              >
                <Droplet size={18} fill={filled ? 'currentColor' : 'none'} />
              </motion.button>
            );
          })}
        </div>
      </Row>

      {/* Sleep */}
      <Row label="Sleep" hint={log.sleep !== undefined ? `${sleep} hrs` : 'slide to set'}>
        <input
          type="range"
          min={3}
          max={11}
          step={0.5}
          value={sleep}
          onChange={(e) => set({ sleep: Number(e.target.value) })}
          className="bw-range w-full"
          style={{ ['--fill' as string]: `${((sleep - 3) / 8) * 100}%` }}
          aria-label="Hours of sleep"
        />
        <div className="mt-1 flex justify-between text-[10px] text-plum/75">
          <span>3h</span>
          <span>7h</span>
          <span>11h</span>
        </div>
      </Row>

      {/* Mood */}
      <Row label="Mood">
        <div className="flex justify-between">
          {MOODS.map((m) => (
            <motion.button
              key={m.v}
              whileTap={{ scale: 0.75 }}
              animate={{ scale: log.mood === m.v ? 1.2 : 1, opacity: log.mood && log.mood !== m.v ? 0.45 : 1 }}
              onClick={() => set({ mood: m.v })}
              className={`grid h-11 w-11 place-items-center rounded-full text-2xl ${log.mood === m.v ? 'bg-blush' : ''}`}
              aria-label={m.l}
            >
              {m.e}
            </motion.button>
          ))}
        </div>
      </Row>

      <Row label="Stress">
        <Pills<Stress>
          layoutId="stress"
          value={log.stress}
          onChange={(v) => set({ stress: v })}
          options={[
            { value: 'low', label: '😌 Low' },
            { value: 'medium', label: '😐 Some' },
            { value: 'high', label: '😵‍💫 High' },
          ]}
        />
      </Row>

      <Row label="Sun exposure">
        <Pills<Sun>
          layoutId="sun"
          value={log.sun}
          onChange={(v) => set({ sun: v })}
          options={[
            { value: 'none', label: 'None' },
            { value: 'some', label: '⛅ Some' },
            { value: 'lots', label: '☀️ Lots' },
          ]}
        />
      </Row>

      <div className="flex items-center justify-between pt-3">
        <div>
          <div className="text-sm font-medium">Period day</div>
          <div className="text-xs text-plum/75">Optional · helps spot patterns</div>
        </div>
        <button role="switch" aria-checked={!!log.period} aria-label="Period day" onClick={() => set({ period: !log.period })} className="grid place-items-center px-1">
          <span className={`relative block h-8 w-14 rounded-full transition-colors ${log.period ? 'bg-[#C4566C]' : 'bg-plum/25'}`}>
            <motion.span
              animate={{ x: log.period ? 24 : 0 }}
              transition={{ type: 'spring', stiffness: 600, damping: 30 }}
              className="absolute left-1 top-1 h-6 w-6 rounded-full bg-white shadow"
            />
          </span>
        </button>
      </div>
    </div>
  );
}

function Row({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-plum/5 py-3 last:border-0">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-medium">{label}</span>
        {hint && <span className="text-xs text-plum/75">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

function TipCard({ day }: { day: number }) {
  const { state } = useStore();
  const goals = goalsOf(state.profile!);
  const goal = goals[0];
  const tips = TIPS.filter((t) => t.goals === 'all' || t.goals.some((g) => goals.includes(g)));
  const [idx, setIdx] = useState(day % tips.length);
  const tip = tips[idx];
  const step = (d: number) => setIdx((i) => (i + d + tips.length) % tips.length);
  return (
    <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-sage/80 to-[#E7F0E4] p-4 shadow-card">
      <div className="label mb-2 flex items-center gap-1.5 text-sage-dark">
        <Lightbulb size={13} /> Today’s tip · {tip.tag}
      </div>
      <motion.div
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.4}
        onDragEnd={(_, info) => {
          if (Math.abs(info.offset.x) > 60) step(info.offset.x < 0 ? 1 : -1);
        }}
        className="min-h-[52px] cursor-grab active:cursor-grabbing"
      >
        <AnimatePresence mode="wait">
          <motion.p key={idx} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} className="text-[15px] leading-relaxed text-[#2E4A36]">
            {tip.text}
          </motion.p>
        </AnimatePresence>
      </motion.div>
      <div className="mt-3 flex items-center justify-between gap-2">
        <button onClick={() => step(-1)} aria-label="Previous tip" className="grid h-11 w-11 place-items-center rounded-full bg-white/70 text-sage-dark">
          <ChevronLeft size={18} />
        </button>
        {/* Dots show how many tips there are and which one you're on. Swipe or use the buttons. */}
        <div className="flex flex-1 flex-wrap items-center justify-center gap-1" aria-hidden="true">
          {tips.map((_, i) => (
            <span key={i} className={`block h-1.5 rounded-full transition-all ${i === idx ? 'w-4 bg-sage-dark' : 'w-1.5 bg-sage-dark/30'}`} />
          ))}
        </div>
        <button onClick={() => step(1)} className="flex h-11 items-center gap-1 rounded-full bg-white/70 px-4 text-sm font-semibold text-sage-dark">
          Next tip <ChevronRight size={16} />
        </button>
      </div>
      <div className="mt-2 text-center text-[11px] text-sage-dark">
        Tip {idx + 1} of {tips.length} · for {goals.length > 1 ? 'your goals' : GOALS[goal].label.toLowerCase()}
      </div>
    </div>
  );
}
