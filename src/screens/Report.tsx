import confetti from 'canvas-confetti';
import { toPng } from 'html-to-image';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Download, Lock, RefreshCw, Sparkles } from 'lucide-react';
import { useRef, useState } from 'react';
import { Line, LineChart, ResponsiveContainer, YAxis } from 'recharts';
import { Button, CountUp, Disclaimer, ProductArt, Sheet } from '../components/ui';
import { GOALS, PRODUCTS } from '../data/products';
import { allBottles, bestStreak, buildPlan, goalsOf, ratingFor, routineOf, streakInfo, totals, weekNumber, weekStats } from '../lib/calc';
import { prettyDate } from '../lib/dates';
import { useStore } from '../lib/store';

export default function Report({ onNext }: { onNext: () => void }) {
  const { state, notify, patch } = useStore();
  const p = state.profile!;
  const bottles = allBottles(state);
  const b = bottles.reduce((a, x) => (x.daysLeft < a.daysLeft ? x : a), bottles[0]);
  const unlocked = b.daysLeft <= 7 || state.isDemo;
  // Refill whatever is about to run out (or the soonest one).
  const toRefill = bottles.filter((x) => x.daysLeft <= 7).map((x) => x.id);
  const refillIds = toRefill.length ? toRefill : [b.id];
  const [reorder, setReorder] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const download = async () => {
    if (!cardRef.current) return;
    setSaving(true);
    try {
      const opts = { pixelRatio: 2, backgroundColor: '#FFF8F3', cacheBust: true };
      let url: string;
      try {
        url = await toPng(cardRef.current, opts);
      } catch {
        url = await toPng(cardRef.current, { ...opts, skipFonts: true });
      }
      const a = document.createElement('a');
      a.href = url;
      a.download = 'my-bodywise-progress-report.png';
      a.click();
      notify('Report saved as an image 📸');
    } catch {
      notify('Couldn’t create the image on this browser. Try a screenshot instead.', { error: true });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5 pt-1">
      <div>
        <div className="label mb-1">The refill moment</div>
        <h1 className="text-[28px] leading-tight">Your progress report</h1>
      </div>

      <BottleCountdown daysLeft={b.daysLeft} pct={b.pctLeft} endDate={b.endDate} used={b.used} total={b.total} container={`${PRODUCTS[b.id].short}`} />
      {bottles.length > 1 && (
        <div className="card divide-y divide-plum/5 px-4 py-1">
          {bottles.map((x) => (
            <div key={x.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
              <span className="min-w-0 truncate">{PRODUCTS[x.id].short}</span>
              <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${x.daysLeft <= 7 ? 'bg-peach/60' : 'bg-sage/60'}`}>~{x.daysLeft} days left</span>
            </div>
          ))}
        </div>
      )}

      {unlocked ? (
        <>
          <motion.div initial={{ opacity: 0, y: 30, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 120, damping: 16, delay: 0.1 }}>
            <ReportCard innerRef={cardRef} />
          </motion.div>

          <div className="space-y-3">
            <Button
              full
              className="py-4 text-base"
              onClick={() => {
                setReorder(refillIds.map((id) => PRODUCTS[id].short).join(' + '));
                const refills = { ...(state.refills ?? {}) };
                for (const id of refillIds) refills[id] = (refills[id] ?? (id === p.productId ? state.reorders : 0)) + 1;
                patch({ refills });
              }}
            >
              <RefreshCw size={18} /> Continue my journey
            </Button>
            <div className="grid grid-cols-2 gap-3">
              <Button variant="outline" onClick={onNext}>
                <Sparkles size={16} className="text-[#B5657A]" /> What’s next
              </Button>
              <Button variant="outline" onClick={download} disabled={saving}>
                <Download size={16} /> {saving ? 'Saving…' : 'Download'}
              </Button>
            </div>
          </div>
        </>
      ) : (
        <LockedReport daysLeft={b.daysLeft} onNext={onNext} container={PRODUCTS[b.id].container} />
      )}

      <Disclaimer />
      <Sheet open={!!reorder} onClose={() => setReorder(null)}>
        <ReorderSuccess productName={reorder ?? ''} onDone={() => setReorder(null)} />
      </Sheet>
    </div>
  );
}

function BottleCountdown({ daysLeft, pct, endDate, used, total, container }: { daysLeft: number; pct: number; endDate: string; used: number; total: number; container: string }) {
  const low = daysLeft <= 7;
  return (
    <div className={`card flex items-center gap-4 overflow-hidden p-4 ${low ? 'ring-2 ring-peach' : ''}`}>
      <div className="relative h-24 w-14 shrink-0">
        <svg viewBox="0 0 56 96" className="absolute inset-0 h-full w-full">
          <defs>
            <clipPath id="bottleClip">
              <path d="M20 4h16v12l8 10v62a6 6 0 0 1-6 6H18a6 6 0 0 1-6-6V26l8-10z" />
            </clipPath>
          </defs>
          <path d="M20 4h16v12l8 10v62a6 6 0 0 1-6 6H18a6 6 0 0 1-6-6V26l8-10z" fill="#FFF" stroke="#5B2A4A" strokeOpacity=".25" strokeWidth="2" />
          <g clipPath="url(#bottleClip)">
            <motion.rect
              x="0"
              width="56"
              height="96"
              fill={low ? '#F4B9A3' : '#CFE3D4'}
              initial={{ y: 96 }}
              animate={{ y: 96 - Math.max(0.04, pct) * 80 }}
              transition={{ type: 'spring', stiffness: 50, damping: 14 }}
            />
            <motion.path
              d="M0 0 q7 -4 14 0 t14 0 t14 0 t14 0 v6 h-56z"
              fill={low ? '#F4B9A3' : '#CFE3D4'}
              initial={{ y: 96 }}
              animate={{ y: 96 - Math.max(0.04, pct) * 80 - 4, x: [0, -14, 0] }}
              transition={{ y: { type: 'spring', stiffness: 50, damping: 14 }, x: { duration: 2.5, repeat: Infinity, ease: 'linear' } }}
            />
          </g>
          <rect x="18" y="0" width="20" height="8" rx="2" fill="#5B2A4A" />
        </svg>
      </div>
      <div className="flex-1">
        <div className="text-sm text-plum/60">{container} runs out in</div>
        <div className="font-serif text-[34px] leading-none">
          ~<CountUp to={daysLeft} /> <span className="text-lg">{daysLeft === 1 ? 'day' : 'days'}</span>
        </div>
        <div className="mt-1 text-xs text-plum/55">
          Around {prettyDate(endDate, { day: 'numeric', month: 'long' })} · {used} of ~{total} uses so far, based on your real usage.
        </div>
      </div>
    </div>
  );
}

function LockedReport({ daysLeft, onNext, container }: { daysLeft: number; onNext: () => void; container: string }) {
  return (
    <div className="relative overflow-hidden rounded-3xl">
      <div className="pointer-events-none space-y-3 p-5 opacity-60 blur-[3px]">
        <div className="skeleton h-8 w-2/3 rounded-lg" />
        <div className="grid grid-cols-3 gap-2">
          <div className="skeleton h-16 rounded-xl" />
          <div className="skeleton h-16 rounded-xl" />
          <div className="skeleton h-16 rounded-xl" />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="skeleton aspect-square rounded-xl" />
          <div className="skeleton aspect-square rounded-xl" />
        </div>
        <div className="skeleton h-20 rounded-xl" />
      </div>
      <div className="absolute inset-0 grid place-items-center bg-cream/40 p-6 text-center">
        <div>
          <motion.div animate={{ rotate: [0, -8, 8, 0] }} transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 2 }} className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-plum text-cream shadow-soft">
            <Lock size={22} />
          </motion.div>
          <div className="font-serif text-xl">Unlocks in ~{Math.max(1, daysLeft - 7)} days</div>
          <p className="mx-auto mt-1 max-w-[260px] text-sm text-plum/65">
            When your {container} has about a week left, your full progress report unlocks — so you can decide what’s next with proof, not guesswork.
          </p>
          <button onClick={onNext} className="mt-3 text-sm font-semibold text-[#B5657A] underline underline-offset-4">
            Peek at what’s next
          </button>
        </div>
      </div>
    </div>
  );
}

function ReportCard({ innerRef }: { innerRef: React.RefObject<HTMLDivElement> }) {
  const { state } = useStore();
  const p = state.profile!;
  const plan = buildPlan(p);
  const routine = routineOf(p);
  const week = weekNumber(p);
  const t = totals(state);
  const streak = streakInfo(state);
  const best = streak.unit === 'day' ? Math.max(streak.value, bestStreak(state.logs)) : streak.value;
  const photos = state.checkins.filter((c) => c.photo);
  const first = photos[0];
  const latest = photos[photos.length - 1];
  const ratings = state.checkins.map((c) => ({ w: c.week, r: c.rating }));
  const firstR = ratings[0]?.r;
  const lastR = ratings[ratings.length - 1]?.r;
  const ws = weekStats(state);
  const sleeps = ws.map((w) => w.avgSleep).filter((x): x is number => x !== null);
  const waters = ws.map((w) => w.avgWater).filter((x): x is number => x !== null);
  const checkinDays = ws.reduce((a, w) => a + w.checkinDays, 0);
  const left = plan.visibleTo - week;
  const position =
    week > plan.totalWeeks
      ? `You’ve completed the typical ${plan.totalWeeks}-week range — consistent use helps you keep your results.`
      : left > 0
        ? `You’re at week ${week} of ${plan.totalWeeks} — the biggest changes usually show up in the next ${left} ${left === 1 ? 'week' : 'weeks'}.`
        : `You’re at week ${week} of ${plan.totalWeeks} — right in the window where the biggest changes usually show.`;

  return (
    <div ref={innerRef} className="overflow-hidden rounded-3xl bg-cream shadow-soft ring-1 ring-plum/10">
      <div className="relative overflow-hidden bg-gradient-to-br from-plum via-plum-light to-[#B5657A] p-5 text-cream">
        <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-peach/30 blur-xl" />
        <div className="relative flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-white/15">
            <ProductArt shape={plan.product.shape} tint={plan.product.tint} size={38} />
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-cream/70">My Bodywise Progress Report</div>
            <div className="font-serif text-xl leading-tight">{routine.length > 1 ? routine.map((r) => PRODUCTS[r.id].short).join(' + ') : plan.product.short}</div>
            <div className="text-xs text-cream/70">{goalsOf(p).map((g) => `${GOALS[g].emoji} ${GOALS[g].label}`).join(' · ')}</div>
          </div>
        </div>
        {state.isDemo && <div className="relative mt-3 inline-block rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-semibold">SAMPLE DATA</div>}
      </div>

      <div className="space-y-4 p-5">
        <div className="grid grid-cols-3 gap-2 text-center">
          {[
            { v: t.used, l: 'days used' },
            { v: t.consistency, l: 'consistency', s: '%' },
            { v: best, l: streak.unit === 'day' ? 'best streak' : 'week streak' },
          ].map((x) => (
            <div key={x.l} className="rounded-2xl bg-white p-3 shadow-card">
              <div className="font-serif text-2xl">
                <CountUp to={x.v} suffix={x.s ?? ''} />
              </div>
              <div className="text-[10px] font-semibold uppercase tracking-wider text-plum/55">{x.l}</div>
            </div>
          ))}
        </div>

        {first && latest && first !== latest ? (
          <div className="grid grid-cols-2 gap-2">
            {[first, latest].map((c, i) => (
              <div key={c.week} className="relative overflow-hidden rounded-2xl">
                <img src={c.photo} alt={`Week ${c.week}`} className="aspect-square w-full object-cover" />
                <span className={`absolute left-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-bold ${i === 0 ? 'bg-plum/80 text-cream' : 'bg-white/90 text-plum'}`}>
                  {i === 0 ? `Before · W${c.week}` : `Now · W${c.week}`}
                </span>
              </div>
            ))}
          </div>
        ) : plan.product.photoHint !== null ? (
          <div className="rounded-2xl bg-blush/40 p-3 text-center text-xs text-plum/60">Add photos in Progress to see before / now here.</div>
        ) : null}

        {ratings.length >= 2 && (
          <div className="rounded-2xl bg-white p-3 shadow-card">
            <div className="flex items-center justify-between">
              <div className="text-xs font-semibold text-plum/60">Your self-rating{goalsOf(p).length > 1 ? ` · ${GOALS[p.goalId].label}` : ''}</div>
              <div className="font-serif text-lg">
                {firstR} <ArrowRight size={14} className="inline" /> {lastR}
                <span className="text-xs text-plum/50">/5</span>
              </div>
            </div>
            <div className="h-14">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={ratings} margin={{ top: 6, right: 6, left: 6, bottom: 4 }}>
                  <YAxis hide domain={[1, 5]} />
                  <Line type="monotone" dataKey="r" stroke="#B5657A" strokeWidth={2} dot={{ r: 3, fill: '#B5657A', strokeWidth: 0 }} isAnimationActive={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            {goalsOf(p).length > 1 && (
              <div className="mt-2 space-y-1 border-t border-plum/5 pt-2">
                {goalsOf(p)
                  .slice(1)
                  .map((g) => {
                    const rs = state.checkins.map((c) => ratingFor(c, g, p.goalId)).filter((x): x is number => x !== null);
                    if (rs.length < 2) return null;
                    return (
                      <div key={g} className="flex items-center justify-between text-xs">
                        <span className="text-plum/60">
                          {GOALS[g].emoji} {GOALS[g].label}
                        </span>
                        <span className="font-serif text-sm">
                          {rs[0]} <ArrowRight size={11} className="inline" /> {rs[rs.length - 1]}
                          <span className="text-[10px] text-plum/50">/5</span>
                        </span>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          <div className="rounded-2xl bg-sage/50 p-2.5">
            <div className="font-serif text-lg">{sleeps.length ? (sleeps.reduce((a, b) => a + b, 0) / sleeps.length).toFixed(1) : '–'}h</div>
            <div className="text-plum/60">avg sleep</div>
          </div>
          <div className="rounded-2xl bg-[#DCEBF2] p-2.5">
            <div className="font-serif text-lg">{waters.length ? (waters.reduce((a, b) => a + b, 0) / waters.length).toFixed(1) : '–'}</div>
            <div className="text-plum/60">glasses/day</div>
          </div>
          <div className="rounded-2xl bg-blush/50 p-2.5">
            <div className="font-serif text-lg">{checkinDays}</div>
            <div className="text-plum/60">check-ins</div>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-3 shadow-card">
          <div className="mb-2 flex gap-0.5">
            {Array.from({ length: plan.totalWeeks }, (_, i) => (
              <div
                key={i}
                className={`h-2 flex-1 rounded-full ${i < week ? 'bg-plum' : i + 1 >= plan.visibleFrom && i + 1 <= plan.visibleTo ? 'bg-sage' : 'bg-blush'}`}
              />
            ))}
          </div>
          <p className="text-sm leading-relaxed">{position}</p>
        </div>

        <p className="text-center text-[10px] text-plum/45">
          Bodywise Journey · Typical ranges, results vary · Not medical advice
        </p>
      </div>
    </div>
  );
}

function ReorderSuccess({ productName, onDone }: { productName: string; onDone: () => void }) {
  const [step, setStep] = useState(0);
  return (
    <div className="pb-2 text-center">
      <AnimatePresence mode="wait">
        {step === 0 ? (
          <motion.div key="a" exit={{ opacity: 0, scale: 0.9 }}>
            <div className="relative mx-auto my-4 h-40 w-28">
              <motion.div
                className="absolute inset-x-0 bottom-0 overflow-hidden rounded-[22px] border-4 border-plum/20 bg-white"
                style={{ height: 120 }}
              >
                <motion.div
                  className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-peach to-blush"
                  initial={{ height: '6%' }}
                  animate={{ height: '100%' }}
                  transition={{ duration: 1.4, ease: 'easeInOut' }}
                  onAnimationComplete={() => {
                    confetti({ particleCount: 100, spread: 90, origin: { y: 0.6 }, colors: ['#5B2A4A', '#F4B9A3', '#F6D5D0', '#CFE3D4'] });
                    setStep(1);
                  }}
                />
              </motion.div>
              <div className="absolute left-1/2 top-2 h-8 w-12 -translate-x-1/2 rounded-lg bg-plum" />
            </div>
            <div className="font-serif text-xl">Refilling your journey…</div>
          </motion.div>
        ) : (
          <motion.div key="b" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 14 }}>
            <motion.div initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 300, damping: 12 }} className="mx-auto my-4 grid h-24 w-24 place-items-center rounded-full bg-sage text-5xl">
              🌿
            </motion.div>
            <h3 className="text-2xl">Your journey continues!</h3>
            <p className="mx-auto mt-2 max-w-[280px] text-sm text-plum/70">
              Your {productName} refill is on its way. Your streak, photos and timeline carry on — no fresh start needed.
            </p>
            <p className="mt-3 text-[11px] text-plum/45">Demo only — no real order was placed.</p>
            <Button full className="mt-5" onClick={onDone}>
              Back to my report
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
