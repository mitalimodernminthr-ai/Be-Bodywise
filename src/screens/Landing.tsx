import { motion } from 'framer-motion';
import { ArrowRight, Eye, HeartHandshake, Sparkles, Timer } from 'lucide-react';
import { useState } from 'react';
import { DEMO_PRESETS } from '../data/products';
import { Sheet } from '../components/ui';
import { Button } from '../components/ui';
import { useStore } from '../lib/store';

const HEADLINE = ['See', 'your', 'glow-up,', 'one', 'week', 'at', 'a', 'time.'];

const CHIPS = [
  { icon: Timer, text: 'Know what to expect' },
  { icon: Eye, text: 'See your progress' },
  { icon: HeartHandshake, text: 'Feel good daily' },
];

export default function Landing({ onStart, onExplore }: { onStart: () => void; onExplore: () => void }) {
  const { loadDemo } = useStore();
  const [demoOpen, setDemoOpen] = useState(false);

  return (
    <div className="relative flex min-h-full flex-col px-6 pt-10">
      {/* soft floating blobs (clipped so they never cause sideways scrolling) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <motion.div
        className="absolute -right-24 -top-20 h-72 w-72 rounded-full bg-blush/70 blur-2xl"
        animate={{ x: [0, -20, 0], y: [0, 20, 0] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute -left-28 top-64 h-64 w-64 rounded-full bg-sage/60 blur-2xl"
        animate={{ x: [0, 24, 0], y: [0, -16, 0] }}
        transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
      />

      </div>
      <div className="relative">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mb-10 flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-plum">
            <div className="h-4 w-4 rounded-full border-[3px] border-peach" />
          </div>
          <span className="font-serif text-lg">Bodywise Journey</span>
        </motion.div>

        <HeroArt />

        <h1 className="mt-8 text-[40px] leading-[1.05] tracking-tight">
          {HEADLINE.map((w, i) => (
            <motion.span
              key={i}
              className={`mr-[0.25em] inline-block ${w.startsWith('glow') ? 'italic text-[#9E4A63]' : ''}`}
              initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ delay: 0.15 + i * 0.07, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
              {w}
            </motion.span>
          ))}
        </h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }} className="mt-4 text-[15px] leading-relaxed text-plum/75">
          Your results + wellness companion for Bodywise — hair, body, face, gummies and more. Know what’s normal, stay consistent, and arrive at your refill with proof.
        </motion.p>

        <div className="mt-5 flex flex-wrap gap-2">
          {CHIPS.map(({ icon: Icon, text }, i) => (
            <motion.span
              key={text}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.95 + i * 0.1, type: 'spring', stiffness: 400, damping: 20 }}
              className="chip bg-white/80 text-plum shadow-card"
            >
              <Icon size={14} className="text-[#9E4A63]" /> {text}
            </motion.span>
          ))}
        </div>
      </div>

      {/* Main buttons stay pinned at the bottom, above the strip Netlify's badge uses on phones */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.2 }}
        className="badge-safe sticky bottom-0 z-10 -mx-6 mt-auto space-y-3 bg-gradient-to-t from-cream via-cream to-cream/0 px-6 pt-8"
      >
        <Button full onClick={onStart} className="py-4 text-base">
          Start my journey <ArrowRight size={18} />
        </Button>
        <Button
          full
          variant="outline"
          className="py-4 text-base"
          onClick={() => setDemoOpen(true)}
        >
          <Sparkles size={18} className="text-[#9E4A63]" /> Try the demo
        </Button>
        <button onClick={onExplore} className="mx-auto block text-sm font-semibold text-[#9E4A63] underline decoration-peach decoration-2 underline-offset-4">
          Explore all Bodywise products →
        </button>
        <p className="text-center text-[11px] text-plum/75">No login. Everything stays on your phone.</p>
      </motion.div>

      <Sheet open={demoOpen} onClose={() => setDemoOpen(false)} title="Which demo?">
        <p className="mb-3 text-sm text-plum/75">Each one loads 8 weeks of clearly-labelled sample data. You can reset anytime.</p>
        <div className="space-y-2.5">
          {DEMO_PRESETS.map((d, k) => (
            <motion.button
              key={d.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: k * 0.05 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                setDemoOpen(false);
                // No toast here: the guided tour starts right away and the "sample data" strip stays visible.
                loadDemo(d.id);
              }}
              className="flex w-full items-center gap-3 rounded-2xl bg-white p-3 text-left shadow-card ring-1 ring-plum/5"
            >
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-blush/60 text-2xl">{d.emoji}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{d.label}</span>
                <span className="block text-xs text-plum/75">{d.blurb}</span>
              </span>
              <ArrowRight size={16} className="text-plum/75" />
            </motion.button>
          ))}
        </div>
      </Sheet>
    </div>
  );
}

function HeroArt() {
  // An abstract "weeks" illustration: 12 dots filling into a ring.
  const dots = Array.from({ length: 12 });
  return (
    <div className="relative mx-auto h-40 w-40">
      <motion.div
        className="absolute inset-4 rounded-full bg-gradient-to-br from-peach to-blush"
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 120, damping: 14 }}
      />
      <motion.div className="absolute inset-12 rounded-full bg-cream" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3, type: 'spring' }} />
      <div className="absolute inset-0 grid place-items-center font-serif text-3xl">✿</div>
      {dots.map((_, i) => {
        const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
        const x = 50 + Math.cos(a) * 48;
        const y = 50 + Math.sin(a) * 48;
        return (
          <motion.span
            key={i}
            className="absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{ left: `${x}%`, top: `${y}%` }}
            initial={{ scale: 0, backgroundColor: '#F6D5D0' }}
            animate={{ scale: 1, backgroundColor: i < 8 ? '#5B2A4A' : '#F6D5D0' }}
            transition={{ delay: 0.4 + i * 0.08, type: 'spring', stiffness: 400, damping: 15 }}
          />
        );
      })}
    </div>
  );
}
