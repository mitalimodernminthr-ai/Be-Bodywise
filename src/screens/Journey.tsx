import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, ChevronDown, FlaskConical, MapPin, OctagonAlert, Stethoscope } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Disclaimer, ProductArt, SectionTitle } from '../components/ui';
import { checkSymptom, MAINTENANCE, PRODUCTS, SKIN_TYPES, SYMPTOMS, TIMELINE_LABEL, type ProductId, type SymptomId } from '../data/products';
import { buildPlan, phaseForWeek, productWeek, routineOf, type Plan } from '../lib/calc';
import { useStore } from '../lib/store';
import type { Profile } from '../lib/types';

export default function Journey() {
  const { state } = useStore();
  const p = state.profile!;
  const routine = routineOf(p);
  const [sel, setSel] = useState<ProductId>(routine[0].id);
  const plan = buildPlan(p, sel);
  // Products added later count weeks from the day they were added.
  const week = productWeek(p, sel);
  const shownWeek = Math.min(week, plan.totalWeeks);
  const [open, setOpen] = useState<number | null>(shownWeek);
  const hereRef = useRef<HTMLDivElement>(null);

  return (
    <div className="space-y-5 pt-1">
      <div>
        <div className="label mb-1">Your personalised timeline</div>
        <h1 className="text-[28px] leading-tight">What to expect, and when</h1>
      </div>

      {/* One tab per product in her routine */}
      {routine.length > 1 && (
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
          {routine.map((r) => {
            const active = r.id === sel;
            return (
              <button
                key={r.id}
                onClick={() => {
                  setSel(r.id);
                  setOpen(Math.min(productWeek(p, r.id), buildPlan(p, r.id).totalWeeks));
                }}
                className={`relative shrink-0 rounded-full px-3.5 py-2 text-sm font-medium ${active ? 'text-cream' : 'bg-white/80 text-plum shadow-card'}`}
              >
                {active && <motion.span initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 30 }} className="absolute inset-0 rounded-full bg-plum" />}
                <span className="relative">{PRODUCTS[r.id].short}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Summary */}
      <div className="card overflow-hidden p-4">
        <div className="flex items-center gap-3">
          <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl" style={{ background: plan.product.tint + '88' }}>
            <ProductArt shape={plan.product.shape} tint={plan.product.tint} size={44} />
          </div>
          <div className="min-w-0">
            <div className="truncate font-semibold">{plan.product.name}</div>
            <div className="text-sm text-plum/60">
              {plan.goal.emoji} {plan.goal.label} · {SKIN_TYPES[p.skinType].label} skin
            </div>
          </div>
        </div>
        <div className="mt-4">
          <div className="mb-1.5 flex justify-between text-xs font-medium">
            <span>{week > plan.totalWeeks ? `Week ${week} · past the ${plan.totalWeeks}-week timeline` : `Week ${week} of ${plan.totalWeeks}`}</span>
            <span className="text-plum/55">
              visible change usually weeks {plan.visibleFrom}–{plan.visibleTo}
            </span>
          </div>
          <div className="relative h-3 overflow-hidden rounded-full bg-blush/60">
            <div
              className="absolute inset-y-0 bg-sage"
              style={{ left: `${((plan.visibleFrom - 1) / plan.totalWeeks) * 100}%`, width: `${((plan.visibleTo - plan.visibleFrom + 1) / plan.totalWeeks) * 100}%` }}
            />
            <motion.div
              className="absolute inset-y-0 left-0 rounded-full bg-plum"
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(1, week / plan.totalWeeks) * 100}%` }}
              transition={{ type: 'spring', stiffness: 60, damping: 15 }}
            />
          </div>
        </div>
        <button
          onClick={() => hereRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
          className="mt-3 flex items-center gap-1 text-xs font-semibold text-[#B5657A]"
        >
          <MapPin size={13} /> Jump to “You are here”
        </button>
      </div>

      {plan.offset > 0 || p.skinType === 'acne' ? (
        <div className="rounded-2xl bg-peach/25 p-4 text-sm leading-relaxed ring-1 ring-peach/40">
          <b>Adjusted for your skin:</b> {plan.skinNote}
        </div>
      ) : null}

      <NormalChecker plan={plan} week={shownWeek} p={p} />

      {/* Timeline */}
      <div>
        <SectionTitle eyebrow="Week by week" title="Your timeline" />
        <div className="relative pl-7">
          <div className="absolute bottom-4 left-[11px] top-4 w-0.5 rounded bg-blush" />
          <motion.div
            className="absolute left-[11px] top-4 w-0.5 rounded bg-plum"
            initial={{ height: 0 }}
            animate={{ height: `${Math.min(1, (shownWeek - 0.5) / plan.totalWeeks) * 100}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
          />
          <div className="space-y-3">
            {Array.from({ length: plan.totalWeeks }, (_, k) => k + 1).map((w) => (
              <WeekItem
                key={w}
                w={w}
                plan={plan}
                p={p}
                current={w === shownWeek}
                past={w < shownWeek}
                open={open === w}
                onToggle={() => setOpen(open === w ? null : w)}
                hereRef={w === shownWeek ? hereRef : undefined}
              />
            ))}
          </div>
        </div>
      </div>

      <AfterTimeline plan={plan} week={week} />

      <p className="text-center text-xs italic text-plum/55">{TIMELINE_LABEL}</p>
      <Disclaimer />
    </div>
  );
}

function AfterTimeline({ plan, week }: { plan: Plan; week: number }) {
  const m = MAINTENANCE[plan.product.kind];
  const past = week > plan.totalWeeks;
  return (
    <div className={`overflow-hidden rounded-2xl ${past ? 'bg-white shadow-soft ring-2 ring-peach' : 'bg-white/80 shadow-card ring-1 ring-plum/5'}`}>
      <div className="bg-gradient-to-br from-sage to-[#E7F0E4] p-4">
        {past && (
          <span className="mb-2 inline-flex items-center gap-1 rounded-full bg-plum px-2.5 py-1 text-[11px] font-semibold text-cream">
            <MapPin size={11} /> You are here
          </span>
        )}
        <div className="label text-sage-dark/80">After week {plan.totalWeeks}</div>
        <div className="font-serif text-xl leading-tight text-[#2E4A36]">{m.title}: how to continue, and why</div>
      </div>
      <div className="space-y-3 p-4 text-sm leading-relaxed">
        <div>
          <div className="mb-1 font-semibold">Why keep going?</div>
          <p className="text-plum/80">{m.why}</p>
        </div>
        <div>
          <div className="mb-1 font-semibold">How to continue</div>
          <ul className="space-y-1 text-plum/80">
            {m.how.map((h) => (
              <li key={h} className="flex gap-2">
                <span className="text-sage-dark">→</span>
                <span>{h}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl bg-blush/40 p-3">
          <div className="mb-1 font-semibold">The advantage</div>
          <ul className="space-y-1 text-plum/80">
            {m.advantage.map((a) => (
              <li key={a} className="flex gap-2">
                <span>✓</span>
                <span>{a}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-xs text-plum/55">The app keeps counting your weeks after week {plan.totalWeeks}, so your streak, photos and report carry on.</p>
      </div>
    </div>
  );
}

function weekGoalLine(plan: Plan, w: number): string {
  const g = plan.goal.label.toLowerCase();
  if (w < plan.visibleFrom) return `Visible change for ${g} isn’t expected yet — usually from week ${plan.visibleFrom}.`;
  if (w <= plan.visibleTo) return `You’re in the usual window where changes for ${g} start to show.`;
  return `Most of the visible change for ${g} usually shows by now. From here it’s about keeping it.`;
}

function WeekItem({
  w,
  plan,
  p,
  current,
  past,
  open,
  onToggle,
  hereRef,
}: {
  w: number;
  plan: Plan;
  p: Profile;
  current: boolean;
  past: boolean;
  open: boolean;
  onToggle: () => void;
  hereRef?: React.RefObject<HTMLDivElement>;
}) {
  const ph = phaseForWeek(plan, w);
  const firstOfPhase = ph.from === w;
  const purge = p.skinType === 'acne' && plan.product.isAcid && w >= 2 && w <= 6;
  const patch = (p.skinType === 'sensitive' || p.skinType === 'dry') && w === 1;
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open && !current) ref.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [open, current]);

  return (
    <div ref={hereRef ?? ref} className="relative scroll-mt-24">
      {/* node */}
      <div className="absolute -left-7 top-4 grid h-6 w-6 place-items-center">
        {current ? (
          <>
            <motion.span className="absolute h-6 w-6 rounded-full bg-peach" animate={{ scale: [1, 1.8], opacity: [0.7, 0] }} transition={{ duration: 1.6, repeat: Infinity }} />
            <span className="relative h-5 w-5 rounded-full border-4 border-cream bg-plum shadow" />
          </>
        ) : (
          <span className={`h-3.5 w-3.5 rounded-full border-2 ${past ? 'border-plum bg-plum' : 'border-blush bg-cream'}`} />
        )}
      </div>

      {current && (
        <motion.div initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} className="mb-1.5 inline-flex items-center gap-1 rounded-full bg-plum px-2.5 py-1 text-[11px] font-semibold text-cream">
          <MapPin size={11} /> You are here
        </motion.div>
      )}

      <div className={`overflow-hidden rounded-2xl transition-shadow ${current ? 'bg-white shadow-soft ring-2 ring-peach' : 'bg-white/75 shadow-card ring-1 ring-plum/5'}`}>
        <button onClick={onToggle} className="flex w-full items-center gap-3 px-4 py-3.5 text-left" aria-expanded={open}>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className={`font-serif text-lg ${past ? 'text-plum/60' : ''}`}>Week {w}</span>
              {firstOfPhase && <span className="chip bg-blush/60 !px-2 !py-0.5 text-[10px]">{ph.title}</span>}
              {w >= plan.visibleFrom && w <= plan.visibleTo && <span className="h-1.5 w-1.5 rounded-full bg-sage-dark/60" title="Usual window for visible change" />}
            </div>
            {!open && <div className="line-clamp-1 text-xs text-plum/55">{ph.expected}</div>}
          </div>
          <motion.span animate={{ rotate: open ? 180 : 0 }}>
            <ChevronDown size={18} className="text-plum/40" />
          </motion.span>
        </button>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}>
              <div className="space-y-3 px-4 pb-4">
                <div>
                  <div className="label mb-1">What’s expected this week</div>
                  <p className="text-[15px] leading-relaxed">{ph.expected}</p>
                  <p className="mt-2 text-sm text-plum/65">{weekGoalLine(plan, w)}</p>
                </div>
                {patch && (
                  <div className="rounded-xl bg-peach/25 p-3 text-sm">🧪 <b>Patch-test first:</b> apply a little on a small area and wait 24 hrs. Then ease in — every other day this week.</div>
                )}
                {purge && (
                  <div className="rounded-xl bg-peach/25 p-3 text-sm">🫧 <b>Possible purging:</b> with acne-prone skin, a few extra bumps can appear as pores clear. It usually settles within a few weeks. Painful or spreading breakouts aren’t purging — consult a dermatologist.</div>
                )}
                <div className="grid grid-cols-1 gap-2">
                  <div className="rounded-xl bg-sage/50 p-3">
                    <div className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sage-dark">
                      <CheckCircle2 size={14} /> Normal
                    </div>
                    <ul className="space-y-0.5 text-sm text-[#2E4A36]">
                      {ph.normal.map((n) => (
                        <li key={n}>• {n}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-xl bg-[#F9E0DD] p-3">
                    <div className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-alert">
                      <OctagonAlert size={14} /> Not normal — stop & consult a dermatologist
                    </div>
                    <ul className="space-y-0.5 text-sm text-[#7A2A24]">
                      {ph.notNormal.map((n) => (
                        <li key={n}>• {n}</li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="rounded-xl bg-gradient-to-br from-[#F3EAF6] to-blush/40 p-3">
                  <div className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-plum/70">
                    <FlaskConical size={14} /> Why it works · {plan.product.keyIngredient}
                  </div>
                  <p className="text-sm leading-relaxed text-plum/85">{plan.product.science}</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function NormalChecker({ plan, week, p }: { plan: Plan; week: number; p: Profile }) {
  const [sym, setSym] = useState<SymptomId | null>(null);
  const res = sym ? checkSymptom(sym, plan.product, plan.goal, week, p.skinType) : null;
  const style = res
    ? {
        normal: { bg: 'bg-sage/70', fg: 'text-[#2E4A36]', icon: <CheckCircle2 size={18} /> },
        watch: { bg: 'bg-[#FBEBD3]', fg: 'text-[#7A4A12]', icon: <AlertTriangle size={18} /> },
        stop: { bg: 'bg-[#F9E0DD]', fg: 'text-[#7A2A24]', icon: <Stethoscope size={18} /> },
      }[res.verdict]
    : null;

  return (
    <div className="card p-4">
      <SectionTitle eyebrow={`For week ${week} · ${SKIN_TYPES[p.skinType].label} skin`} title="Is this normal?" />
      <div className="flex flex-wrap gap-2">
        {SYMPTOMS[plan.product.kind].map((s) => (
          <motion.button
            key={s.id}
            whileTap={{ scale: 0.9 }}
            onClick={() => setSym(sym === s.id ? null : s.id)}
            className={`chip text-sm transition-colors ${sym === s.id ? 'bg-plum text-cream' : 'bg-blush/50 text-plum'}`}
          >
            <span>{s.emoji}</span> {s.label}
          </motion.button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        {res && style && (
          <motion.div
            key={sym}
            initial={{ opacity: 0, y: 8, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className={`mt-3 rounded-xl p-3 ${style.bg} ${style.fg}`}>
              <div className="mb-1 flex items-center gap-1.5 font-semibold">
                {style.icon} {res.title}
              </div>
              <p className="text-sm leading-relaxed">{res.body}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {!res && <p className="mt-3 text-xs text-plum/50">Tap what you’re noticing for an instant, honest answer.</p>}
    </div>
  );
}
