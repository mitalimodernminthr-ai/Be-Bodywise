import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, ChevronDown, Gift } from 'lucide-react';
import { useState } from 'react';
import { Button, ProductArt } from '../components/ui';
import { CATEGORIES, GOALS, PRODUCTS, productsIn, type CategoryId, type Product, type ProductId } from '../data/products';
import { useStore } from '../lib/store';

/** Browse every category and product. Before onboarding she can start a journey from here. */
export default function Explore({ onBack, onStart, onRoutine }: { onBack: () => void; onStart?: (id: ProductId) => void; onRoutine?: () => void }) {
  const { state } = useStore();
  const mine = state.profile?.productId;
  const [cat, setCat] = useState<CategoryId>(mine ? PRODUCTS[mine].category : 'hair');
  const [open, setOpen] = useState<ProductId | null>(null);
  const [requested, setRequested] = useState<ProductId[]>([]);
  const list = productsIn(cat);

  return (
    <div className="px-4 pb-12 pt-4">
      <motion.button whileTap={{ scale: 0.9 }} onClick={onBack} className="mb-4 flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-2 text-sm font-medium shadow-card">
        <ArrowLeft size={16} /> Back
      </motion.button>
      <div className="label mb-1">The full range</div>
      <h1 className="text-[28px] leading-tight">Explore all products</h1>
      <p className="mt-1 text-sm text-plum/60">What each one is for, how long it usually takes, and what pairs well.</p>

      {/* Category pills */}
      <div className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {CATEGORIES.map((c) => {
          const active = c.id === cat;
          return (
            <button
              key={c.id}
              onClick={() => {
                setCat(c.id);
                setOpen(null);
              }}
              className={`relative shrink-0 rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${active ? 'text-cream' : 'bg-white/80 text-plum shadow-card'}`}
            >
              {active && <motion.span initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 30 }} className="absolute inset-0 rounded-full bg-plum" />}
              <span className="relative">
                {c.emoji} {c.label}
              </span>
            </button>
          );
        })}
      </div>
        <motion.div key={cat} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.22 }} className="mt-4 space-y-3">
          <div className="text-xs text-plum/55">
            {list.length} {list.length === 1 ? 'product' : 'products'} · {CATEGORIES.find((c) => c.id === cat)!.blurb}
          </div>
          {list.map((p) => (
            <ProductRow
              key={p.id}
              p={p}
              mine={p.id === mine}
              open={open === p.id}
              onToggle={() => setOpen(open === p.id ? null : p.id)}
              onStart={onStart}
              requested={requested.includes(p.id)}
              onRequest={() => setRequested((r) => [...r, p.id])}
              onRoutine={onRoutine}
            />
          ))}
        </motion.div>

      <p className="mt-6 text-center text-[11px] text-plum/50">
        Product details are written in plain language for this concept and may not match the latest packs. Always follow your pack’s directions. Not medical advice.
      </p>
    </div>
  );
}

function ProductRow({
  p,
  mine,
  open,
  onToggle,
  onStart,
  requested,
  onRequest,
  onRoutine,
}: {
  p: Product;
  mine: boolean;
  open: boolean;
  onToggle: () => void;
  onStart?: (id: ProductId) => void;
  requested: boolean;
  onRequest: () => void;
  onRoutine?: () => void;
}) {
  const { notify } = useStore();
  const g = GOALS[p.goals[0]];
  const pair = PRODUCTS[p.pairsWith];
  return (
    <div className={`overflow-hidden rounded-2xl bg-white/90 shadow-card ring-1 ${mine ? 'ring-2 ring-peach' : 'ring-plum/5'}`}>
      <button onClick={onToggle} className="flex w-full items-center gap-3 p-3.5 text-left" aria-expanded={open}>
        <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl" style={{ background: p.tint + '88' }}>
          <ProductArt shape={p.shape} tint={p.tint} size={44} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="font-semibold leading-snug">{p.name}</div>
          <div className="text-xs text-plum/60">{p.oneLiner}</div>
          {mine && <span className="chip mt-1 bg-peach/40 !px-2 !py-0.5 text-[10px]">You’re using this</span>}
        </div>
        <motion.span animate={{ rotate: open ? 180 : 0 }}>
          <ChevronDown size={18} className="text-plum/40" />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}>
            <div className="space-y-3 px-4 pb-4">
              <div className="flex flex-wrap gap-1.5">
                {p.goals.map((id) => (
                  <span key={id} className="chip bg-blush/50 !py-1 text-[11px]">
                    {GOALS[id].emoji} {GOALS[id].label}
                  </span>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <Fact k="Key ingredient" v={p.keyIngredient} />
                <Fact k="How often" v={p.perWeek >= 7 ? 'Every day' : `${p.perWeek}× a week`} />
                <Fact k="First changes" v={`Weeks ${g.visibleFrom}–${Math.min(g.visibleTo, p.totalWeeks)} (${g.label.toLowerCase()})`} />
                <Fact k="Full timeline" v={`${p.totalWeeks} weeks`} />
              </div>
              <p className="text-sm leading-relaxed text-plum/80">{p.science}</p>
              <div className="rounded-xl bg-sage/50 p-3 text-sm text-[#2E4A36]">
                <b>How to use:</b> {p.howToUse}
              </div>
              {p.note && <div className="rounded-xl bg-peach/25 p-3 text-xs leading-relaxed">ℹ️ {p.note}</div>}
              <div className="text-xs text-plum/60">
                <b>Pairs well with:</b> {pair.name}
              </div>
              {onStart ? (
                <Button full onClick={() => onStart(p.id)}>
                  Start my journey with this <ArrowRight size={16} />
                </Button>
              ) : null}
              {!onStart && onRoutine && !mine && (
                <Button full onClick={onRoutine}>
                  Add to my routine <ArrowRight size={16} />
                </Button>
              )}
              {onStart ? null : !mine ? (
                requested ? (
                  <div className="flex items-center gap-2 rounded-xl bg-plum p-3 text-sm text-cream">
                    <Check size={16} /> Sample requested · demo only, nothing was sent
                  </div>
                ) : (
                  <Button
                    full
                    variant="soft"
                    onClick={() => {
                      onRequest();
                      notify('Sample requested! (Demo — nothing was actually sent.)');
                    }}
                  >
                    <Gift size={16} /> Request a free sample
                  </Button>
                )
              ) : null}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Fact({ k, v }: { k: string; v: string }) {
  return (
    <div className="rounded-xl bg-plum/[0.04] p-2.5">
      <div className="text-[10px] font-semibold uppercase tracking-wider text-plum/50">{k}</div>
      <div className="mt-0.5 font-medium leading-snug">{v}</div>
    </div>
  );
}
