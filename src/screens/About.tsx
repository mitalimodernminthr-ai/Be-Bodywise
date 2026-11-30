import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Eye, HeartHandshake, RotateCcw, Timer } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../components/ui';
import { PRODUCTS, SKIN_TYPES, GOALS } from '../data/products';
import { goalsOf, routineOf } from '../lib/calc';
import { useStore } from '../lib/store';


export default function About({ onBack, onRoutine }: { onBack: () => void; onRoutine?: () => void }) {
  const { state, reset, notify } = useStore();
  const [confirm, setConfirm] = useState(false);
  const p = state.profile;

  return (
    <div className="px-5 pb-12 pt-4">
      <motion.button whileTap={{ scale: 0.9 }} onClick={onBack} className="mb-5 flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-2 text-sm font-medium shadow-card">
        <ArrowLeft size={16} /> Back
      </motion.button>

      <div className="label mb-1">Bodywise Journey</div>
      <h1 className="text-[28px] leading-tight">Settings</h1>
      <p className="mt-2 text-[15px] leading-relaxed text-plum/75">Know what to expect, stay consistent, and see your own progress.</p>

      <div className="mt-6 space-y-2">
        {[
          { i: Timer, t: 'Know what to expect', d: 'An honest, week-by-week timeline for your product, goal and skin.' },
          { i: Eye, t: 'See your progress', d: 'Your own weekly ratings and streaks — no fake AI analysis.' },
          { i: HeartHandshake, t: 'Feel good daily', d: 'Tiny wellness check-ins linked to your skin goal.' },
        ].map(({ i: Icon, t, d }) => (
          <div key={t} className="card flex items-start gap-3 p-4">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blush/60">
              <Icon size={18} />
            </div>
            <div>
              <div className="font-semibold">{t}</div>
              <div className="text-sm text-plum/75">{d}</div>
            </div>
          </div>
        ))}
      </div>

      {p && (
        <div className="card mt-6 p-4 text-sm">
          <div className="label mb-2">Your setup</div>
          <div className="space-y-1 text-plum/80">
            {routineOf(p).map((r) => (
              <div key={r.id}>🧴 {PRODUCTS[r.id].name}</div>
            ))}
            {goalsOf(p).map((g) => (
              <div key={g}>
                {GOALS[g].emoji} {GOALS[g].label}
              </div>
            ))}
            <div>{SKIN_TYPES[p.skinType].emoji} {SKIN_TYPES[p.skinType].label} skin</div>
          </div>
          {onRoutine && (
            <button onClick={onRoutine} className="mt-3 w-full rounded-xl bg-plum py-2.5 text-sm font-semibold text-cream">
              Manage my products & goals
            </button>
          )}
        </div>
      )}

      <div className="mt-6 rounded-2xl bg-plum/[0.04] p-4 text-sm leading-relaxed text-plum/75">
        🔒 <b>Your privacy:</b> no login, no server. Everything is stored only in this browser on this device.
      </div>

      <div className="mt-6">
        <AnimatePresence mode="wait">
          {confirm ? (
            <motion.div key="c" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="rounded-2xl bg-[#F9E0DD] p-4">
              <div className="font-semibold text-alert">Delete everything?</div>
              <p className="mt-1 text-sm text-[#7A2A24]">Your logs, check-ins and plan will be removed from this device and you’ll go back to the start screen. This can’t be undone.</p>
              <div className="mt-3 flex gap-2">
                <Button variant="outline" className="flex-1" onClick={() => setConfirm(false)}>
                  Keep my data
                </Button>
                <Button
                  className="flex-1 !bg-alert"
                  onClick={() => {
                    reset();
                    notify('All data cleared. Fresh start ✨');
                    onBack();
                  }}
                >
                  Yes, reset
                </Button>
              </div>
            </motion.div>
          ) : (
            <motion.div key="r" exit={{ opacity: 0 }}>
              <Button variant="outline" full onClick={() => setConfirm(true)}>
                <RotateCcw size={16} /> Reset my data · back to start screen
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <p className="mt-6 text-center text-[11px] text-plum/75">
        An independent concept built for the Mosaic Wellness Builder Challenge. Not an official Bodywise app. Not medical advice.
      </p>
      <p className="mt-2 text-center text-[11px] text-plum/75">App version 4.2</p>
    </div>
  );
}
