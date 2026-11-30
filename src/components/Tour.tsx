import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useEffect, useLayoutEffect, useState } from 'react';
import { createPortal } from 'react-dom';

export interface TourStep {
  target: string; // value of a data-tour="" attribute
  title: string;
  body: string;
}

interface Rect {
  top: number;
  left: number;
  width: number;
  height: number;
}

/**
 * A short spotlight tour. Highlights one element at a time inside the phone frame,
 * with a tooltip beside it. Rendered into #sheet-root so it always sits on the visible screen.
 */
export default function Tour({ steps, onFinish, onSkip }: { steps: TourStep[]; onFinish: () => void; onSkip: () => void }) {
  const [i, setI] = useState(0);
  const [rect, setRect] = useState<Rect | null>(null);
  const [frameH, setFrameH] = useState(0);
  const host = document.getElementById('sheet-root');
  const step = steps[i];

  // Measure the target relative to the phone frame; re-measure on resize/scroll.
  useLayoutEffect(() => {
    const measure = () => {
      const el = document.querySelector<HTMLElement>(`[data-tour="${step.target}"]`);
      const frame = host?.getBoundingClientRect();
      if (!el || !frame) return setRect(null);
      const r = el.getBoundingClientRect();
      setFrameH(frame.height);
      setRect({ top: r.top - frame.top, left: r.left - frame.left, width: r.width, height: r.height });
    };
    const el = document.querySelector<HTMLElement>(`[data-tour="${step.target}"]`);
    // Bring the target into view (it might be inside the scrolling page).
    el?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    measure();
    const t = window.setTimeout(measure, 380);
    window.addEventListener('resize', measure);
    document.addEventListener('scroll', measure, true);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('resize', measure);
      document.removeEventListener('scroll', measure, true);
    };
  }, [step.target, host]);

  // Escape skips the tour.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onSkip();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onSkip]);

  if (!host) return null;
  const pad = 8;
  const below = rect ? rect.top + rect.height / 2 < frameH / 2 : true;
  const last = i === steps.length - 1;

  return createPortal(
    <div className="pointer-events-auto absolute inset-0 z-50" role="dialog" aria-modal="true" aria-label={`Quick tour, step ${i + 1} of ${steps.length}`}>
      {/* Dim everything except the spotlight */}
      {rect ? (
        <motion.div
          className="absolute rounded-3xl"
          initial={false}
          animate={{ top: rect.top - pad, left: rect.left - pad, width: rect.width + pad * 2, height: rect.height + pad * 2 }}
          transition={{ type: 'spring', stiffness: 260, damping: 30 }}
          style={{ boxShadow: '0 0 0 9999px rgba(43, 18, 35, 0.62)' }}
        >
          <motion.div
            className="absolute inset-0 rounded-3xl ring-4 ring-peach"
            animate={{ opacity: [1, 0.35, 1] }}
            transition={{ duration: 1.6, repeat: Infinity }}
          />
        </motion.div>
      ) : (
        <div className="absolute inset-0 bg-[rgba(43,18,35,0.62)]" />
      )}

      {/* Tooltip */}
      <AnimatePresence mode="wait">
        <motion.div
          key={i}
          initial={{ opacity: 0, y: below ? -8 : 8, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="absolute inset-x-4 rounded-3xl bg-cream p-5 shadow-2xl"
          style={rect ? (below ? { top: rect.top + rect.height + pad + 14 } : { bottom: frameH - rect.top + pad + 14 }) : { top: '35%' }}
        >
          <div className="label mb-1">
            Quick tour · {i + 1} of {steps.length}
          </div>
          <div className="font-serif text-xl leading-tight">{step.title}</div>
          <p className="mt-1.5 text-[15px] leading-relaxed text-plum/75">{step.body}</p>
          <div className="mt-4 flex items-center justify-between gap-3">
            <button onClick={onSkip} className="rounded-xl px-2 text-sm font-semibold text-plum/75 underline underline-offset-4">
              Skip tour
            </button>
            <div className="flex items-center gap-1.5" aria-hidden="true">
              {steps.map((_, k) => (
                <span key={k} className={`h-1.5 rounded-full transition-all ${k === i ? 'w-5 bg-plum' : 'w-1.5 bg-plum/25'}`} />
              ))}
            </div>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => (last ? onFinish() : setI(i + 1))}
              className="flex items-center gap-1.5 rounded-xl bg-plum px-4 text-sm font-semibold text-cream"
            >
              {last ? 'Show me' : 'Next'} <ArrowRight size={16} />
            </motion.button>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>,
    host,
  );
}
