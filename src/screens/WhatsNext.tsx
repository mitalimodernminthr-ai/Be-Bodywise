import confetti from 'canvas-confetti';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, ChevronDown, Gift, LayoutGrid } from 'lucide-react';
import { useState } from 'react';
import { Button, ProductArt, SectionTitle } from '../components/ui';
import { FAQ, GOALS, PRODUCTS, productsForGoal } from '../data/products';
import { goalForProduct, goalsOf, routineOf } from '../lib/calc';
import { useStore } from '../lib/store';

export default function WhatsNext({ onBack, onExplore }: { onBack: () => void; onExplore: () => void }) {
  const { state, patch, notify } = useStore();
  const p = state.profile!;
  const current = PRODUCTS[p.productId];
  // Suggest something she doesn't already use: a pairing first, then anything for her goal.
  const mine = routineOf(p).map((r) => r.id);
  const pairId =
    mine.map((id) => PRODUCTS[id].pairsWith).find((id) => !mine.includes(id)) ??
    goalsOf(p).flatMap((g) => productsForGoal(g)).find((x) => !mine.includes(x.id))?.id ??
    current.pairsWith;
  const next = PRODUCTS[pairId];
  const pairedWith = mine.find((id) => PRODUCTS[id].pairsWith === pairId);
  const whyText = pairedWith ? PRODUCTS[pairedWith].pairWhy : `${next.oneLiner}. It’s made for ${GOALS[goalForProduct(p, pairId)].label.toLowerCase()}, and works alongside what you already use.`;
  const [open, setOpen] = useState<number | null>(0);

  const request = () => {
    if (state.sampleRequested) return;
    patch({ sampleRequested: true });
    confetti({ particleCount: 70, spread: 70, origin: { y: 0.55 }, colors: ['#5B2A4A', '#F4B9A3', '#CFE3D4'] });
    notify('Sample requested! (Demo — nothing was actually sent.)');
  };

  return (
    <div className="px-4 pb-12 pt-4">
      <motion.button whileTap={{ scale: 0.9 }} onClick={onBack} className="mb-4 flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-2 text-sm font-medium shadow-card">
        <ArrowLeft size={16} /> Back
      </motion.button>
      <div className="label mb-1">Picked for your {goalsOf(p).length > 1 ? 'goals' : `${GOALS[p.goalId].label.toLowerCase()} goal`}</div>
      <h1 className="text-[28px] leading-tight">What’s next</h1>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 120, damping: 16 }}
        className="mt-5 overflow-hidden rounded-3xl bg-white shadow-soft ring-1 ring-plum/5"
      >
        <div className="relative grid h-44 place-items-center" style={{ background: `linear-gradient(135deg, ${next.tint}, #FFF8F3)` }}>
          <motion.div animate={{ y: [0, -8, 0], rotate: [0, 3, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}>
            <ProductArt shape={next.shape} tint={next.tint} size={110} />
          </motion.div>
          <span className="absolute left-4 top-4 chip bg-white/80">Pairs with your {PRODUCTS[pairedWith ?? p.productId].short}</span>
        </div>
        <div className="p-5">
          <h2 className="text-2xl leading-tight">{next.name}</h2>
          <p className="mt-1 text-sm text-plum/75">{next.oneLiner}</p>
          <div className="mt-4 rounded-2xl bg-sage/50 p-4">
            <div className="mb-1 text-xs font-bold uppercase tracking-wider text-sage-dark">Why this pairs well</div>
            <p className="text-[15px] leading-relaxed text-[#2E4A36]">{whyText}</p>
          </div>
          <p className="mt-3 text-xs text-plum/75">Tip: introduce one new product at a time and patch-test first.</p>

          <AnimatePresence mode="wait">
            {state.sampleRequested ? (
              <motion.div key="done" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mt-5 flex items-center gap-3 rounded-2xl bg-plum p-4 text-cream">
                <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 12 }} className="grid h-10 w-10 place-items-center rounded-full bg-sage text-sage-dark">
                  <Check size={20} strokeWidth={3} />
                </motion.span>
                <div>
                  <div className="font-semibold">Free sample requested</div>
                  <div className="text-xs text-cream/70">Demo only — no request was actually sent.</div>
                </div>
              </motion.div>
            ) : (
              <motion.div key="btn" exit={{ opacity: 0 }}>
                <Button full className="mt-5" onClick={request}>
                  <Gift size={18} /> Request a free sample
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      <motion.button
        whileTap={{ scale: 0.97 }}
        onClick={onExplore}
        className="card mt-4 flex w-full items-center gap-3 p-4 text-left"
      >
        <div className="grid h-11 w-11 place-items-center rounded-xl bg-blush/60">
          <LayoutGrid size={20} />
        </div>
        <div className="flex-1">
          <div className="font-semibold">Explore all products</div>
          <div className="text-xs text-plum/75">Hair, body, underarm, face & sun, gummies, PCOS</div>
        </div>
        <ArrowRight size={18} className="text-plum/75" />
      </motion.button>

      <div className="mt-8">
        <SectionTitle eyebrow="Honest answers" title="Switching or combining?" />
        <div className="space-y-2">
          {FAQ.map((f, i) => (
            <div key={f.q} className="card overflow-hidden">
              <button onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center justify-between gap-3 p-4 text-left font-medium" aria-expanded={open === i}>
                {f.q}
                <motion.span animate={{ rotate: open === i ? 180 : 0 }}>
                  <ChevronDown size={18} className="text-plum/75" />
                </motion.span>
              </button>
              <AnimatePresence initial={false}>
                {open === i && (
                  <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
                    <p className="px-4 pb-4 text-sm leading-relaxed text-plum/75">{f.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
      <p className="mt-6 text-center text-[11px] text-plum/75">Not medical advice. Consult a dermatologist or doctor for concerns.</p>
    </div>
  );
}
