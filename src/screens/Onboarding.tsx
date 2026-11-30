import confetti from 'canvas-confetti';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, CalendarDays, Check, Moon, Plus, Sun as SunIcon, X } from 'lucide-react';
import { useMemo, useState, type ReactNode } from 'react';
import { Button, ProductArt, Sheet, TapCard } from '../components/ui';
import {
  GOAL_GROUPS,
  GOALS,
  PRODUCT_LIST,
  PRODUCTS,
  SKIN_QUIZ,
  SKIN_TYPES,
  productsForGoal,
  type GoalId,
  type ProductId,
  type SkinType,
} from '../data/products';
import { buildPlan } from '../lib/calc';
import { addDays, diffDays, prettyDate, todayKey } from '../lib/dates';
import { useStore } from '../lib/store';
import type { Outdoors, Profile, RoutineItem, RoutineStyle, ShowerTime } from '../lib/types';

type Step = 'goal' | 'products' | 'q0' | 'q1' | 'q2' | 'skin' | 'outdoors' | 'shower' | 'routine' | 'bottle' | 'ready';
const ALL_STEPS: Step[] = ['goal', 'products', 'q0', 'q1', 'q2', 'skin', 'outdoors', 'shower', 'routine', 'bottle', 'ready'];
const QUIZ_STEPS: Step[] = ['q0', 'q1', 'q2', 'skin'];
const SECTION: Record<Step, number> = { goal: 0, products: 1, q0: 2, q1: 2, q2: 2, skin: 2, outdoors: 3, shower: 3, routine: 3, bottle: 4, ready: 5 };
const ROUTINE_RATE: Record<RoutineStyle, number> = { 'never-forget': 1, 'forget-rushed': 0.8, 'when-needed': 0.5 };
const FILLS = [
  { v: 1, l: 'New' },
  { v: 0.75, l: '¾ left' },
  { v: 0.5, l: '½ left' },
];

/** The skin quiz only matters if at least one product goes on skin or scalp. */
const stepsFor = (ids: ProductId[]): Step[] =>
  ids.length && ids.every((id) => PRODUCTS[id].kind === 'supplement') ? ALL_STEPS.filter((x) => !QUIZ_STEPS.includes(x)) : ALL_STEPS;

export default function Onboarding({ onExit, initialProduct }: { onExit: () => void; initialProduct?: ProductId }) {
  const { setProfile, notify } = useStore();
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);

  const [goalIds, setGoalIds] = useState<GoalId[]>([]);
  const goalId = goalIds[0];
  const [popup, setPopup] = useState(false);
  const groups = GOAL_GROUPS.map((grp) => ({ ...grp, goals: grp.goals.filter((g) => !initialProduct || PRODUCTS[initialProduct].goals.includes(g)) })).filter((grp) => grp.goals.length);
  const [openGroup, setOpenGroup] = useState<string | null>(groups.length === 1 ? groups[0].label : null);
  const openGroupData = groups.find((grp) => grp.label === openGroup);
  const [picked, setPicked] = useState<ProductId[]>(initialProduct ? [initialProduct] : []);
  const [showAll, setShowAll] = useState(false);
  const [answers, setAnswers] = useState<(number | undefined)[]>([undefined, undefined, undefined]);
  const [outdoors, setOutdoors] = useState<Outdoors>();
  const [shower, setShower] = useState<ShowerTime>();
  const [routine, setRoutine] = useState<RoutineStyle>();
  const [startDate, setStartDate] = useState(todayKey());
  const [packs, setPacks] = useState<Partial<Record<ProductId, { sizeIndex: number; fill: number }>>>({});

  const STEPS = stepsFor(picked);
  const step = STEPS[Math.min(i, STEPS.length - 1)];
  // Suggested products for every goal she picked, each product listed once under its first goal.
  const byGoal = goalIds.map((g, k) => ({
    goal: g,
    products: productsForGoal(g).filter((p) => !goalIds.slice(0, k).some((earlier) => p.goals.includes(earlier))),
  }));
  const suggested = byGoal.flatMap((x) => x.products);
  const toggleGoal = (g: GoalId) => {
    setShowAll(false);
    setGoalIds((gs) => (gs.includes(g) ? gs.filter((x) => x !== g) : [...gs, g]));
  };

  const skinType: SkinType = useMemo(() => {
    if (answers.every((a) => a === undefined)) return 'combination';
    const score: Record<SkinType, number> = { dry: 0, oily: 0, combination: 0, sensitive: 0, acne: 0 };
    answers.forEach((a, qi) => {
      if (a === undefined) return;
      const s = SKIN_QUIZ[qi].options[a].scores;
      (Object.keys(s) as SkinType[]).forEach((k) => (score[k] += s[k] ?? 0));
    });
    return (Object.keys(score) as SkinType[]).sort((a, b) => score[b] - score[a])[0];
  }, [answers]);

  const go = (d: number) => {
    setDir(d);
    if (i + d < 0) return onExit();
    setI((x) => Math.min(STEPS.length - 1, x + d));
  };
  const pickThenNext = (fn: () => void) => {
    fn();
    window.setTimeout(() => go(1), 260);
  };
  const toggle = (id: ProductId) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const pack = (id: ProductId) => packs[id] ?? { sizeIndex: 0, fill: 1 };

  const finish = () => {
    if (!goalId || !picked.length || !outdoors || !shower || !routine) return;
    const products: RoutineItem[] = picked.map((id) => ({ id, sizeIndex: pack(id).sizeIndex, bottleFill: pack(id).fill }));
    const p: Profile = {
      productId: picked[0],
      products,
      goalId,
      goalIds,
      skinType,
      outdoors,
      showerTime: shower,
      routineStyle: routine,
      startDate,
      sizeIndex: products[0].sizeIndex,
      bottleFill: products[0].bottleFill,
      createdAt: todayKey(),
    };
    setProfile(p);
    confetti({ particleCount: 90, spread: 80, origin: { y: 0.7 }, colors: ['#5B2A4A', '#F4B9A3', '#F6D5D0', '#CFE3D4'] });
    notify('Your journey has begun ✨');
  };

  const estimate = (id: ProductId) => {
    const prod = PRODUCTS[id];
    const uses = Math.round((prod.sizes[pack(id).sizeIndex] ?? prod.sizes[0]).uses * pack(id).fill);
    const days = Math.ceil(uses / ((ROUTINE_RATE[routine ?? 'never-forget'] * prod.perWeek) / 7));
    return { days, end: addDays(startDate, days) };
  };

  const canNext =
    (step === 'goal' && goalId) ||
    (step === 'products' && picked.length > 0) ||
    (step === 'q0' && answers[0] !== undefined) ||
    (step === 'q1' && answers[1] !== undefined) ||
    (step === 'q2' && answers[2] !== undefined) ||
    step === 'skin' ||
    (step === 'outdoors' && outdoors) ||
    (step === 'shower' && shower) ||
    (step === 'routine' && routine) ||
    step === 'bottle';

  // Products list on the "which do you use" screen: suggested first, optionally everything else.
  const others = PRODUCT_LIST.filter((p) => !suggested.includes(p));

  return (
    <div className="flex min-h-full flex-col px-5 pb-20 pt-5">
      {/* header: back + progress dots */}
      <div className="mb-6 flex items-center gap-3">
        <motion.button whileTap={{ scale: 0.9 }} onClick={() => go(-1)} aria-label="Back" className="grid h-10 w-10 place-items-center rounded-full bg-white/80 shadow-card">
          <ArrowLeft size={18} />
        </motion.button>
        <div className="flex flex-1 items-center justify-center gap-1.5">
          {[0, 1, 2, 3, 4, 5].map((s) => (
            <motion.span
              key={s}
              className="h-2 rounded-full"
              animate={{ width: SECTION[step] === s ? 26 : 8, backgroundColor: SECTION[step] >= s ? '#5B2A4A' : '#F6D5D0' }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            />
          ))}
        </div>
        <div className="w-10" />
      </div>

      <div className="relative flex-1">
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.div
            key={step}
            custom={dir}
            variants={{
              enter: (d: number) => ({ x: d * 60, opacity: 0 }),
              center: { x: 0, opacity: 1 },
              exit: (d: number) => ({ x: d * -60, opacity: 0 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* 1 — GOAL: pick an area (chip), its goals appear below */}
            {step === 'goal' && (
              <>
                <Q eyebrow="Step 1 of 5" title="What are your goals?" sub="Tap an area, then pick your goals. You can choose from more than one area." />
                <div className="grid grid-cols-2 gap-2.5" role="tablist" aria-label="Areas">
                  {groups.map((grp) => {
                    const count = grp.goals.filter((g) => goalIds.includes(g)).length;
                    const active = openGroup === grp.label;
                    return (
                      <motion.button
                        key={grp.label}
                        role="tab"
                        aria-selected={active}
                        whileTap={{ scale: 0.96 }}
                        onClick={() => setOpenGroup(grp.label)}
                        className={`relative flex items-center gap-2 rounded-2xl px-3.5 py-3 text-left font-semibold transition-colors ${
                          active ? 'bg-plum text-cream shadow-soft' : 'bg-white/90 text-plum shadow-card ring-1 ring-plum/5'
                        }`}
                      >
                        <span className="text-xl">{grp.emoji}</span>
                        <span className="flex-1 text-sm">{grp.label}</span>
                        {count > 0 && (
                          <span className={`grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-xs ${active ? 'bg-peach text-plum' : 'bg-plum text-cream'}`}>{count}</span>
                        )}
                      </motion.button>
                    );
                  })}
                </div>

                <AnimatePresence mode="wait" initial={false}>
                  {openGroupData && (
                    <motion.div
                      key={openGroupData.label}
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2 }}
                      className="mt-4 rounded-3xl bg-blush/30 p-3"
                      role="tabpanel"
                    >
                      <div className="label mb-2 px-1">
                        {openGroupData.emoji} {openGroupData.label} goals
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {openGroupData.goals.map((g) => {
                          const on = goalIds.includes(g);
                          return (
                            <motion.button
                              key={g}
                              whileTap={{ scale: 0.94 }}
                              onClick={() => toggleGoal(g)}
                              aria-pressed={on}
                              className={`flex items-center gap-1.5 rounded-full px-3.5 text-sm font-medium transition-colors ${
                                on ? 'bg-plum text-cream' : 'bg-white text-plum shadow-card ring-1 ring-plum/5'
                              }`}
                            >
                              {on ? <Check size={14} strokeWidth={3} /> : <span>{GOALS[g].emoji}</span>}
                              {GOALS[g].label}
                            </motion.button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {goalIds.length > 0 && (
                  <div className="mt-4">
                    <div className="label mb-2">Your goals ({goalIds.length})</div>
                    <div className="flex flex-wrap gap-1.5">
                      {goalIds.map((g) => (
                        <button
                          key={g}
                          onClick={() => toggleGoal(g)}
                          aria-label={`Remove ${GOALS[g].label}`}
                          className="flex items-center gap-1 rounded-full bg-sage/70 px-3 text-xs font-semibold text-sage-dark"
                        >
                          {GOALS[g].emoji} {GOALS[g].label} <X size={12} />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {/* 2 — WHICH PRODUCTS DO YOU USE */}
            {step === 'products' && goalId && (
              <>
                <Q
                  eyebrow={`Step 2 of 5 · ${goalIds.length} ${goalIds.length === 1 ? 'goal' : 'goals'}`}
                  title="Which of these are you using?"
                  sub="Tick all that you use, across all your goals. We’ll track them together as your routine."
                />
                <div className="space-y-5">
                  {byGoal.map(({ goal, products }) => (
                    <div key={goal}>
                      <div className="label mb-2">
                        {GOALS[goal].emoji} {GOALS[goal].label}
                      </div>
                      {products.length ? (
                        <div className="space-y-2.5">
                          {products.map((p) => (
                            <PickRow key={p.id} id={p.id} on={picked.includes(p.id)} onToggle={() => toggle(p.id)} />
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-plum/75">Products for this goal are listed above.</p>
                      )}
                    </div>
                  ))}
                </div>
                {!showAll ? (
                  <button onClick={() => setShowAll(true)} className="mt-4 flex items-center gap-1.5 text-sm font-semibold text-[#9E4A63]">
                    <Plus size={15} /> I use something else from Bodywise
                  </button>
                ) : (
                  <div className="mt-5">
                    <div className="label mb-2">All other products</div>
                    <div className="space-y-2.5">
                      {others.map((p) => (
                        <PickRow key={p.id} id={p.id} on={picked.includes(p.id)} onToggle={() => toggle(p.id)} />
                      ))}
                    </div>
                  </div>
                )}
                {picked.length > 0 && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4 rounded-2xl bg-sage/60 p-3 text-sm">
                    ✓ {picked.length} {picked.length === 1 ? 'product' : 'products'} in your routine across {goalIds.length} {goalIds.length === 1 ? 'goal' : 'goals'}.
                  </motion.div>
                )}
              </>
            )}

            {(step === 'q0' || step === 'q1' || step === 'q2') && (
              <QuizStep
                qi={Number(step[1])}
                value={answers[Number(step[1])]}
                onPick={(a) => pickThenNext(() => setAnswers((prev) => prev.map((x, k) => (k === Number(step[1]) ? a : x))))}
              />
            )}

            {step === 'skin' && (
              <>
                <Q eyebrow="Your skin type" title="Here’s what we found" />
                <motion.div
                  initial={{ scale: 0.9, rotate: -2, opacity: 0 }}
                  animate={{ scale: 1, rotate: 0, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                  className="overflow-hidden rounded-3xl bg-gradient-to-br from-blush to-peach/70 p-6 shadow-soft"
                >
                  <div className="text-5xl">{SKIN_TYPES[skinType].emoji}</div>
                  <div className="label mt-4 text-plum/75">Your skin seems</div>
                  <div className="font-serif text-4xl">{SKIN_TYPES[skinType].label}</div>
                  <p className="mt-3 text-[15px] leading-relaxed text-plum/80">{SKIN_TYPES[skinType].blurb}</p>
                  <div className="mt-4 rounded-2xl bg-white/60 p-3 text-sm leading-relaxed">💡 {SKIN_TYPES[skinType].timelineNote}</div>
                </motion.div>
                <p className="mt-3 text-center text-xs text-plum/75">A quick guide from 3 questions — not a diagnosis.</p>
              </>
            )}

            {step === 'outdoors' && (
              <Choice
                eyebrow="Step 4 of 5 · Your routine"
                title="How often are you outdoors in the day?"
                value={outdoors}
                onPick={(v) => pickThenNext(() => setOutdoors(v))}
                options={[
                  { v: 'rarely', e: '🏠', l: 'Rarely', d: 'Mostly indoors' },
                  { v: 'sometimes', e: '🚶‍♀️', l: 'Sometimes', d: 'A few times a week' },
                  { v: 'daily', e: '☀️', l: 'Daily', d: 'Commute, errands, outdoor work' },
                ]}
              />
            )}
            {step === 'shower' && (
              <Choice
                eyebrow="Step 4 of 5 · Your routine"
                title="When do you usually shower?"
                value={shower}
                onPick={(v) => pickThenNext(() => setShower(v))}
                options={[
                  { v: 'morning', e: <SunIcon className="text-[#D98B5F]" />, l: 'Morning', d: 'Start the day fresh' },
                  { v: 'night', e: <Moon className="text-plum" />, l: 'Night', d: 'Wind down before bed' },
                ]}
              />
            )}
            {step === 'routine' && (
              <Choice
                eyebrow="Step 4 of 5 · Your routine"
                title="Be honest — what’s your routine style?"
                sub="No judgement. This helps us nudge you at the right moments."
                value={routine}
                onPick={(v) => pickThenNext(() => setRoutine(v))}
                options={[
                  { v: 'never-forget', e: '🗓️', l: 'I never forget', d: 'Same time, every day' },
                  { v: 'forget-rushed', e: '🏃‍♀️', l: 'I forget when rushed', d: 'Busy mornings get me' },
                  { v: 'when-needed', e: '👗', l: 'I only use it when needed', d: 'e.g. when wearing sleeveless' },
                ]}
              />
            )}

            {/* 5 — PACKS */}
            {step === 'bottle' && (
              <>
                <Q eyebrow="Step 5 of 5" title="Your packs" sub="So we can tell you when each one is running low." />
                <div className="space-y-4">
                  <label className="card block p-4">
                    <div className="label mb-2 flex items-center gap-1.5">
                      <CalendarDays size={13} /> I started (or will start) on
                    </div>
                    <input
                      type="date"
                      value={startDate}
                      max={todayKey()}
                      min={addDays(todayKey(), -180)}
                      onChange={(e) => e.target.value && setStartDate(e.target.value)}
                      className="w-full rounded-xl bg-cream px-3 py-2.5 text-base font-medium outline-none ring-1 ring-plum/10 focus:ring-plum/40"
                    />
                    {diffDays(startDate, todayKey()) > 0 && (
                      <p className="mt-2 text-xs text-plum/75">You’ll start on day {diffDays(startDate, todayKey()) + 1}. Past days will show as not logged — that’s fine.</p>
                    )}
                  </label>
                  {picked.map((id) => {
                    const prod = PRODUCTS[id];
                    const est = estimate(id);
                    return (
                      <div key={id} className="card p-4">
                        <div className="mb-3 flex items-center gap-3">
                          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl" style={{ background: prod.tint + '88' }}>
                            <ProductArt shape={prod.shape} tint={prod.tint} size={32} />
                          </div>
                          <div className="text-sm font-semibold leading-snug">{prod.name}</div>
                        </div>
                        {prod.sizes.length > 1 && (
                          <div className="mb-2 flex flex-wrap gap-2">
                            {prod.sizes.map((s, k) => (
                              <Chip key={k} on={pack(id).sizeIndex === k} onClick={() => setPacks((x) => ({ ...x, [id]: { ...pack(id), sizeIndex: k } }))}>
                                {s.label}
                              </Chip>
                            ))}
                          </div>
                        )}
                        <div className="flex gap-2">
                          {FILLS.map((o) => (
                            <Chip key={o.v} on={pack(id).fill === o.v} onClick={() => setPacks((x) => ({ ...x, [id]: { ...pack(id), fill: o.v } }))}>
                              {o.l}
                            </Chip>
                          ))}
                        </div>
                        <p className="mt-2.5 text-xs text-plum/75">
                          🧴 Should last until about <b>{prettyDate(est.end, { day: 'numeric', month: 'long' })}</b> (~{est.days} days)
                          {prod.perWeek < 7 ? ` at ${prod.perWeek}× a week` : ''}.
                        </p>
                      </div>
                    );
                  })}
                  <p className="text-center text-xs text-plum/75">We’ll update these from your real usage.</p>
                </div>
              </>
            )}

            {step === 'ready' && goalId && picked.length > 0 && <ReadyCard picked={picked} goalIds={goalIds} skinType={skinType} startDate={startDate} />}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="pt-6">
        {step === 'ready' ? (
          <Button full onClick={finish} className="py-4 text-base">
            Start Day 1 <ArrowRight size={18} />
          </Button>
        ) : step === 'goal' && goalId ? (
          <Button
            full
            onClick={() => {
              // drop ticked products that no longer match any chosen goal
              setPicked((p) => p.filter((id) => PRODUCTS[id].goals.some((g) => goalIds.includes(g)) || id === initialProduct));
              setPopup(true);
            }}
            className="py-4 text-base"
          >
            See suggested products · {goalIds.length} {goalIds.length === 1 ? 'goal' : 'goals'} <ArrowRight size={18} />
          </Button>
        ) : (
          <Button full disabled={!canNext} onClick={() => go(1)} className="py-4 text-base">
            Continue <ArrowRight size={18} />
          </Button>
        )}
      </div>

      {/* Suggested-products popup after picking a goal */}
      <Sheet
        open={popup && !!goalId}
        onClose={() => setPopup(false)}
        title="Suggested for you"
        footer={
          <Button
            full
            onClick={() => {
              setPopup(false);
              window.setTimeout(() => go(1), 200);
            }}
          >
            Next: tick what I use <ArrowRight size={16} />
          </Button>
        }
      >
        {goalId && (
          <>
            <p className="mb-3 text-sm text-plum/75">Bodywise products made for your goals. Next, you’ll tick the ones you use.</p>
            {byGoal.map(({ goal, products }) => (
            <div key={goal} className="mb-4">
            <div className="label mb-2">
              {GOALS[goal].emoji} {GOALS[goal].label}
            </div>
            <div className="space-y-2.5">
              {products.length === 0 && <p className="text-xs text-plum/75">Covered by the products above.</p>}
              {products.map((p, k) => (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: k * 0.05 }}
                  className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-card"
                >
                  <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl" style={{ background: p.tint + '88' }}>
                    <ProductArt shape={p.shape} tint={p.tint} size={38} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold leading-snug">{p.name}</div>
                    <div className="text-xs text-plum/75">{p.oneLiner}</div>
                  </div>
                </motion.div>
              ))}
            </div>
            </div>
            ))}

          </>
        )}
      </Sheet>
    </div>
  );
}

function PickRow({ id, on, onToggle }: { id: ProductId; on: boolean; onToggle: () => void }) {
  const p = PRODUCTS[id];
  return (
    <motion.button
      whileTap={{ scale: 0.98 }}
      onClick={onToggle}
      role="checkbox"
      aria-checked={on}
      className={`flex w-full items-center gap-3 rounded-2xl p-3 text-left transition-colors ${on ? 'bg-plum text-cream shadow-soft' : 'bg-white/90 shadow-card ring-1 ring-plum/5'}`}
    >
      <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl" style={{ background: on ? 'rgba(255,255,255,.14)' : p.tint + '88' }}>
        <ProductArt shape={p.shape} tint={p.tint} size={38} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-semibold leading-snug">{p.name}</div>
        <div className={`text-xs ${on ? 'text-cream/70' : 'text-plum/75'}`}>{p.oneLiner}</div>
      </div>
      <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg border-2 ${on ? 'border-peach bg-peach text-plum' : 'border-plum/20'}`}>
        {on && <Check size={16} strokeWidth={3} />}
      </span>
    </motion.button>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <motion.button
      whileTap={{ scale: 0.94 }}
      onClick={onClick}
      className={`rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${on ? 'bg-plum text-cream' : 'bg-plum/5 text-plum'}`}
    >
      {children}
    </motion.button>
  );
}

function Q({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) {
  return (
    <div className="mb-5">
      <div className="label mb-2">{eyebrow}</div>
      <h1 className="text-[28px] leading-tight">{title}</h1>
      {sub && <p className="mt-2 text-[15px] text-plum/75">{sub}</p>}
    </div>
  );
}

function QuizStep({ qi, value, onPick }: { qi: number; value?: number; onPick: (a: number) => void }) {
  const q = SKIN_QUIZ[qi];
  return (
    <>
      <Q eyebrow={`Step 3 of 5 · Skin quiz ${qi + 1}/3`} title={q.q} />
      <div className="space-y-3">
        {q.options.map((o, k) => (
          <TapCard key={k} selected={value === k} onClick={() => onPick(k)} className="py-5 font-medium">
            {o.label}
          </TapCard>
        ))}
      </div>
    </>
  );
}

function Choice<T extends string>({
  eyebrow,
  title,
  sub,
  value,
  onPick,
  options,
}: {
  eyebrow: string;
  title: string;
  sub?: string;
  value?: T;
  onPick: (v: T) => void;
  options: { v: T; e: ReactNode; l: string; d: string }[];
}) {
  return (
    <>
      <Q eyebrow={eyebrow} title={title} sub={sub} />
      <div className="space-y-3">
        {options.map((o) => (
          <TapCard key={o.v} selected={value === o.v} onClick={() => onPick(o.v)} className="flex items-center gap-4">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-blush/50 text-2xl">{o.e}</div>
            <div>
              <div className="font-semibold">{o.l}</div>
              <div className={`text-sm ${value === o.v ? 'text-cream/70' : 'text-plum/75'}`}>{o.d}</div>
            </div>
          </TapCard>
        ))}
      </div>
    </>
  );
}

function ReadyCard({ picked, goalIds, skinType, startDate }: { picked: ProductId[]; goalIds: GoalId[]; skinType: SkinType; startDate: string }) {
  const base = { productId: picked[0], goalId: goalIds[0], goalIds, skinType, startDate, outdoors: 'sometimes', showerTime: 'morning', routineStyle: 'never-forget', sizeIndex: 0, bottleFill: 1, createdAt: startDate } as Profile;
  const plan = buildPlan(base);
  const longest = Math.max(...picked.map((id) => buildPlan(base, id).totalWeeks));
  const notes = picked.map((id) => PRODUCTS[id].note).filter(Boolean) as string[];
  const rows = [
    { k: goalIds.length > 1 ? 'Goals' : 'Goal', v: goalIds.map((g) => `${GOALS[g].emoji} ${GOALS[g].label}`).join(', ') },
    { k: 'Skin type', v: `${SKIN_TYPES[skinType].emoji} ${SKIN_TYPES[skinType].label}` },
    { k: 'Your timeline', v: `${longest} weeks` },
    { k: 'First changes', v: goalIds.length > 1 ? `from week ${Math.min(...picked.map((id) => buildPlan(base, id).visibleFrom))}, depending on the goal` : `usually weeks ${plan.visibleFrom}–${plan.visibleTo}` },
  ];
  return (
    <div className="pt-2">
      <motion.div initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 200, damping: 12 }} className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-sage text-3xl">
        🌿
      </motion.div>
      <motion.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="text-center text-[30px] leading-tight">
        Your journey is ready
      </motion.h1>
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, type: 'spring', stiffness: 120, damping: 16 }}
        className="mt-6 overflow-hidden rounded-3xl bg-plum p-5 text-cream shadow-soft"
      >
        <div className="text-xs uppercase tracking-widest text-cream/75">Your routine</div>
        <div className="mt-2 space-y-2">
          {picked.map((id) => {
            const p = PRODUCTS[id];
            return (
              <div key={id} className="flex items-center gap-3 rounded-2xl bg-white/10 p-2.5">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/10">
                  <ProductArt shape={p.shape} tint={p.tint} size={32} />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold leading-snug">{p.short}</div>
                  <div className="text-xs text-cream/75">{p.perWeek >= 7 ? 'Every day' : `${p.perWeek}× a week`}</div>
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-3 divide-y divide-white/10">
          {rows.map((r, k) => (
            <motion.div key={r.k} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 + k * 0.08 }} className="flex justify-between gap-4 py-2.5 text-sm">
              <span className="text-cream/75">{r.k}</span>
              <span className="text-right font-medium">{r.v}</span>
            </motion.div>
          ))}
        </div>
      </motion.div>
      {notes.map((n) => (
        <div key={n} className="mt-3 rounded-2xl bg-peach/30 p-3 text-xs leading-relaxed">
          ℹ️ {n}
        </div>
      ))}
      <p className="mt-4 text-center text-xs text-plum/75">Typical ranges based on how these ingredients work. Results vary.</p>
    </div>
  );
}
