import { motion } from 'framer-motion';
import { ArrowLeft, Check, Plus, Star, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { ProductArt } from '../components/ui';
import { CATEGORIES, GOAL_GROUPS, GOALS, PRODUCTS, productsIn, type CategoryId, type GoalId, type ProductId } from '../data/products';
import { goalsOf, productWeek, routineOf } from '../lib/calc';
import { prettyDate, todayKey } from '../lib/dates';
import { useStore } from '../lib/store';
import type { RoutineItem } from '../lib/types';

/**
 * "My products": add, remove or switch products and goals at any time.
 * Nothing resets — logs, photos and check-ins stay. A product added later gets its own week 1.
 */
export default function Routine({ onBack }: { onBack: () => void }) {
  const { state, setProfile, notify } = useStore();
  const p = state.profile!;
  const routine = routineOf(p);
  const goals = goalsOf(p);
  const [cat, setCat] = useState<CategoryId>(PRODUCTS[p.productId].category);
  const [confirmRemove, setConfirmRemove] = useState<ProductId | null>(null);
  const [editGoals, setEditGoals] = useState(false);

  const save = (products: RoutineItem[], goalIds: GoalId[], msg: string) => {
    const main = products[0];
    const ok = setProfile({
      ...p,
      products,
      productId: main.id,
      sizeIndex: main.sizeIndex,
      bottleFill: main.bottleFill,
      goalIds,
      goalId: goalIds[0],
    });
    if (ok) notify(msg);
  };

  const add = (id: ProductId) => {
    const prod = PRODUCTS[id];
    // If none of her goals fit this product, add the product's first goal.
    const nextGoals = prod.goals.some((g) => goals.includes(g)) ? goals : [...goals, prod.goals[0]];
    save([...routine, { id, sizeIndex: 0, bottleFill: 1, startDate: todayKey() }], nextGoals, `${prod.short} added — today is its day 1 ✨`);
  };

  const remove = (id: ProductId) => {
    if (routine.length === 1) return;
    save(
      routine.filter((r) => r.id !== id),
      goals,
      `${PRODUCTS[id].short} removed. Your past logs stay.`,
    );
    setConfirmRemove(null);
  };

  const makeMain = (id: ProductId) => {
    const item = routine.find((r) => r.id === id)!;
    save([item, ...routine.filter((r) => r.id !== id)], goals, `${PRODUCTS[id].short} is now your main product`);
  };

  const toggleGoal = (g: GoalId) => {
    if (goals.includes(g) && goals.length === 1) return notify('Keep at least one goal.', { error: true });
    const next = goals.includes(g) ? goals.filter((x) => x !== g) : [...goals, g];
    save(routine, next, goals.includes(g) ? `${GOALS[g].label} removed from your goals` : `${GOALS[g].label} added to your goals`);
  };

  return (
    <div className="px-4 pb-12 pt-4">
      <motion.button whileTap={{ scale: 0.9 }} onClick={onBack} className="mb-4 flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-2 text-sm font-medium shadow-card">
        <ArrowLeft size={16} /> Back
      </motion.button>
      <div className="label mb-1">Use different products anytime</div>
      <h1 className="text-[28px] leading-tight">My products</h1>
      <p className="mt-1 text-sm text-plum/60">Add, remove or switch products whenever you like. Your streak, photos and check-ins stay.</p>

      {/* Current routine */}
      <div className="mt-5 space-y-2.5">
        {routine.map((r, k) => {
            const prod = PRODUCTS[r.id];
            const week = productWeek(p, r.id);
            const addedLater = r.startDate && r.startDate !== p.startDate;
            return (
              <motion.div
                key={r.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`overflow-hidden rounded-2xl bg-white p-3 shadow-card ring-1 ${k === 0 ? 'ring-2 ring-peach' : 'ring-plum/5'}`}
              >
                <div className="flex items-center gap-3">
                  <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl" style={{ background: prod.tint + '88' }}>
                    <ProductArt shape={prod.shape} tint={prod.tint} size={38} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold leading-snug">{prod.name}</div>
                    <div className="text-xs text-plum/55">
                      Week {week}
                      {addedLater ? ` · added ${prettyDate(r.startDate!)}` : ''} · {prod.perWeek >= 7 ? 'every day' : `${prod.perWeek}× a week`}
                    </div>
                    {k === 0 && <span className="chip mt-1 bg-peach/40 !px-2 !py-0.5 text-[10px]">Main product</span>}
                  </div>
                </div>
                <div className="mt-2.5 flex gap-2">
                  {k !== 0 && (
                    <button onClick={() => makeMain(r.id)} className="flex items-center gap-1 rounded-lg bg-plum/5 px-2.5 py-1.5 text-xs font-semibold">
                      <Star size={12} /> Make main
                    </button>
                  )}
                  {routine.length > 1 &&
                    (confirmRemove === r.id ? (
                      <button onClick={() => remove(r.id)} className="flex items-center gap-1 rounded-lg bg-alert px-2.5 py-1.5 text-xs font-semibold text-white">
                        Tap again to remove
                      </button>
                    ) : (
                      <button onClick={() => setConfirmRemove(r.id)} className="flex items-center gap-1 rounded-lg bg-plum/5 px-2.5 py-1.5 text-xs font-semibold">
                        <Trash2 size={12} /> Remove / switch
                      </button>
                    ))}
                </div>
              </motion.div>
            );
          })}
        {routine.length === 1 && <p className="px-1 text-xs text-plum/55">To switch products, add the new one below first, then remove the old one.</p>}
      </div>

      {/* Goals */}
      <div className="mt-6">
        <div className="mb-2 flex items-center justify-between">
          <div className="label">My goals</div>
          <button onClick={() => setEditGoals((e) => !e)} className="text-xs font-semibold text-[#B5657A]">
            {editGoals ? 'Done' : 'Edit goals'}
          </button>
        </div>
        {!editGoals ? (
          <div className="flex flex-wrap gap-1.5">
            {goals.map((g, k) => (
              <span key={g} className={`chip ${k === 0 ? 'bg-plum text-cream' : 'bg-blush/60'}`}>
                {GOALS[g].emoji} {GOALS[g].label}
              </span>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {GOAL_GROUPS.map((grp) => (
              <div key={grp.label}>
                <div className="mb-1.5 text-[11px] font-semibold text-plum/50">
                  {grp.emoji} {grp.label}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {grp.goals.map((g) => {
                    const on = goals.includes(g);
                    return (
                      <motion.button
                        key={g}
                        whileTap={{ scale: 0.92 }}
                        onClick={() => toggleGoal(g)}
                        className={`chip transition-colors ${on ? 'bg-plum text-cream' : 'bg-white text-plum shadow-card'}`}
                      >
                        {on && <Check size={12} />} {GOALS[g].emoji} {GOALS[g].label}
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add products */}
      <div className="mt-7">
        <div className="label mb-2">Add a product</div>
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
          {CATEGORIES.map((c) => {
            const active = c.id === cat;
            return (
              <button
                key={c.id}
                onClick={() => setCat(c.id)}
                className={`relative shrink-0 rounded-full px-3.5 py-2 text-sm font-medium ${active ? 'text-cream' : 'bg-white/80 text-plum shadow-card'}`}
              >
                {active && <motion.span initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 30 }} className="absolute inset-0 rounded-full bg-plum" />}
                <span className="relative">
                  {c.emoji} {c.label}
                </span>
              </button>
            );
          })}
        </div>
          <motion.div key={cat} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.2 }} className="mt-3 space-y-2.5">
            {productsIn(cat).map((prod) => {
              const inRoutine = routine.some((r) => r.id === prod.id);
              return (
                <div key={prod.id} className="flex items-center gap-3 rounded-2xl bg-white/90 p-3 shadow-card ring-1 ring-plum/5">
                  <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl" style={{ background: prod.tint + '88' }}>
                    <ProductArt shape={prod.shape} tint={prod.tint} size={34} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold leading-snug">{prod.name}</div>
                    <div className="text-xs text-plum/55">{prod.oneLiner}</div>
                  </div>
                  {inRoutine ? (
                    <span className="flex shrink-0 items-center gap-1 rounded-lg bg-sage/70 px-2.5 py-1.5 text-xs font-semibold text-sage-dark">
                      <Check size={12} /> Added
                    </span>
                  ) : (
                    <motion.button
                      whileTap={{ scale: 0.9 }}
                      onClick={() => add(prod.id)}
                      className="flex shrink-0 items-center gap-1 rounded-lg bg-plum px-2.5 py-1.5 text-xs font-semibold text-cream"
                    >
                      <Plus size={12} /> Add
                    </motion.button>
                  )}
                </div>
              );
            })}
          </motion.div>
      </div>
      <p className="mt-6 text-center text-[11px] text-plum/50">Introduce one new product at a time and patch-test first.</p>
    </div>
  );
}
