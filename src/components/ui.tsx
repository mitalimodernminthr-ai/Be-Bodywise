import { animate, AnimatePresence, motion, useDragControls, useMotionValue, useTransform, type HTMLMotionProps } from 'framer-motion';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { DISCLAIMER, type Shape } from '../data/products';
import { useStore } from '../lib/store';

// ---------------------------------------------------------------------
// Buttons
// ---------------------------------------------------------------------
type BtnProps = HTMLMotionProps<'button'> & { variant?: 'primary' | 'soft' | 'ghost' | 'outline'; full?: boolean };

export function Button({ variant = 'primary', full, className = '', children, ...rest }: BtnProps) {
  const styles = {
    primary: 'bg-plum text-cream shadow-soft hover:bg-plum-light',
    soft: 'bg-blush/70 text-plum hover:bg-blush',
    ghost: 'bg-transparent text-plum hover:bg-plum/5',
    outline: 'bg-white/70 text-plum ring-1 ring-plum/15 hover:bg-white',
  }[variant];
  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      whileHover={{ y: -1 }}
      transition={{ type: 'spring', stiffness: 500, damping: 25 }}
      className={`inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-[15px] font-semibold transition-colors disabled:opacity-40 ${styles} ${full ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {children}
    </motion.button>
  );
}

export function TapCard({ selected, compact, className = '', children, ...rest }: Omit<HTMLMotionProps<'button'>, 'children'> & { selected?: boolean; compact?: boolean; children?: ReactNode }) {
  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 500, damping: 28 }}
      className={`relative w-full rounded-2xl p-4 text-left transition-all ${
        selected ? 'bg-plum text-cream shadow-soft' : 'bg-white/85 text-plum shadow-card ring-1 ring-plum/5 hover:ring-plum/20'
      } ${className}`}
      {...rest}
    >
      {children}
      <AnimatePresence>
        {selected && !compact && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            className="absolute right-3 top-3 grid h-6 w-6 place-items-center rounded-full bg-peach text-plum"
          >
            <CheckCircle2 size={16} />
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

// ---------------------------------------------------------------------
// Pills selector
// ---------------------------------------------------------------------
export function Pills<T extends string | number>({
  options,
  value,
  onChange,
  layoutId,
}: {
  options: { value: T; label: ReactNode }[];
  value: T | undefined;
  onChange: (v: T) => void;
  layoutId: string;
}) {
  return (
    <div className="flex gap-1 rounded-2xl bg-plum/5 p-1">
      {options.map((o) => (
        <button
          key={String(o.value)}
          onClick={() => onChange(o.value)}
          className={`relative flex-1 rounded-xl px-2 py-2 text-sm font-medium transition-colors ${value === o.value ? 'text-cream' : 'text-plum/75'}`}
        >
          {value === o.value && (
            <motion.span key={`${layoutId}-${String(o.value)}`} initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 30 }} className="absolute inset-0 rounded-xl bg-plum" />
          )}
          <span className="relative">{o.label}</span>
        </button>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------
// Animated progress ring
// ---------------------------------------------------------------------
export function ProgressRing({
  value,
  size = 200,
  stroke = 14,
  color = '#5B2A4A',
  track = '#F6D5D0',
  children,
}: {
  value: number; // 0–1
  size?: number;
  stroke?: number;
  color?: string;
  track?: string;
  children?: ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - Math.min(1, Math.max(0, value))) }}
          transition={{ type: 'spring', stiffness: 60, damping: 16 }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  );
}

// ---------------------------------------------------------------------
// Count-up number
// ---------------------------------------------------------------------
export function CountUp({ to, suffix = '', duration = 1.1, decimals = 0 }: { to: number; suffix?: string; duration?: number; decimals?: number }) {
  const mv = useMotionValue(0);
  const text = useTransform(mv, (v) => v.toFixed(decimals) + suffix);
  useEffect(() => {
    const ctl = animate(mv, to, { duration, ease: [0.22, 1, 0.36, 1] });
    return () => ctl.stop();
  }, [to, duration, mv]);
  return <motion.span>{text}</motion.span>;
}

// ---------------------------------------------------------------------
// Toast / banner (fixed to the visible phone screen)
// ---------------------------------------------------------------------
export function ToastHost() {
  const { toast } = useStore();
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-50 flex justify-center px-4 pt-3">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            role={toast.error ? 'alert' : 'status'}
            initial={{ y: -60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -60, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className={`pointer-events-auto flex max-w-sm items-start gap-2 rounded-2xl px-4 py-3 text-sm font-medium shadow-soft ${
              toast.error ? 'bg-alert text-white' : 'bg-sage text-sage-dark'
            }`}
          >
            {toast.error ? <AlertCircle size={18} className="mt-0.5 shrink-0" /> : <CheckCircle2 size={18} className="mt-0.5 shrink-0" />}
            <span>{toast.text}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ---------------------------------------------------------------------
// Misc
// ---------------------------------------------------------------------
export function Disclaimer() {
  return <p className="mt-6 px-2 text-center text-[11px] leading-relaxed text-plum/75">{DISCLAIMER}</p>;
}

export function SectionTitle({ eyebrow, title, right }: { eyebrow?: string; title: ReactNode; right?: ReactNode }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-2">
      <div>
        {eyebrow && <div className="label mb-1">{eyebrow}</div>}
        <h2 className="text-xl leading-tight">{title}</h2>
      </div>
      {right}
    </div>
  );
}

export function Sheet({ open, onClose, children, title, footer }: { open: boolean; onClose: () => void; children: ReactNode; title?: string; footer?: ReactNode }) {
  // Rendered into the phone frame (not the scrolling page) so it always appears on the visible screen.
  const host = typeof document !== 'undefined' ? document.getElementById('sheet-root') : null;
  // Drag-to-close only from the handle/header — so swiping inside the list scrolls it normally on phones.
  const controls = useDragControls();
  const ui = (
    <AnimatePresence>
      {open && (
        <motion.div className="pointer-events-auto absolute inset-0 z-40 flex items-end" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-plum/30 backdrop-blur-[2px]" onClick={onClose} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
            drag="y"
            dragListener={false}
            dragControls={controls}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, info) => info.offset.y > 120 && onClose()}
            // Framer sets touch-action on draggable elements, which blocks finger-scrolling inside.
            // Allow normal scrolling here; only the handle (touch-none) starts a drag.
            style={{ touchAction: 'auto' }}
            className="relative flex max-h-[88%] w-full flex-col rounded-t-[28px] bg-cream shadow-2xl"
          >
            {/* Handle + title: the only place that drags the sheet */}
            <div className="shrink-0 cursor-grab touch-none px-5 pt-3 active:cursor-grabbing" onPointerDown={(e) => controls.start(e)}>
              <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-plum/20" />
              <div className="mb-2 flex items-center justify-between gap-3">
                {title && <h3 className="text-xl leading-tight">{title}</h3>}
                <button onClick={onClose} onPointerDown={(e) => e.stopPropagation()} aria-label="Close" className="ml-auto grid h-11 w-11 shrink-0 place-items-center rounded-full bg-plum/5">
                  <X size={18} />
                </button>
              </div>
            </div>
            {/* Scrollable content */}
            <div className={`min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 ${footer ? 'pb-4' : 'pb-8'}`}>{children}</div>
            {/* Pinned action — always visible, never scrolled away */}
            {footer && <div className="shrink-0 border-t border-plum/5 bg-cream px-5 pb-[max(20px,env(safe-area-inset-bottom))] pt-3">{footer}</div>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
  return host ? createPortal(ui, host) : ui;
}

/** Simple illustrated product shapes (no real brand imagery). */
export function ProductArt({ shape, tint = '#F6D5D0', size = 56 }: { shape: Shape; tint?: string; size?: number }) {
  const s = size;
  const common = { width: s, height: s, viewBox: '0 0 64 64' };
  switch (shape) {
    case 'rollon':
      return (
        <svg {...common}>
          <rect x="22" y="6" width="20" height="14" rx="6" fill="#5B2A4A" />
          <rect x="18" y="18" width="28" height="40" rx="12" fill={tint} stroke="#5B2A4A" strokeOpacity=".25" />
          <circle cx="32" cy="20" r="6" fill="#fff" opacity=".8" />
          <rect x="24" y="32" width="16" height="12" rx="3" fill="#fff" opacity=".7" />
        </svg>
      );
    case 'tube':
      return (
        <svg {...common}>
          <path d="M20 6h24l-2 40H22z" fill={tint} stroke="#5B2A4A" strokeOpacity=".25" />
          <rect x="24" y="46" width="16" height="12" rx="3" fill="#5B2A4A" />
          <circle cx="32" cy="22" r="6" fill="#F4B9A3" />
          <path d="M24 32h16" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'pump':
      return (
        <svg {...common}>
          <path d="M30 4h10v4h-6v6h-4z" fill="#5B2A4A" />
          <rect x="27" y="12" width="10" height="8" rx="2" fill="#5B2A4A" />
          <rect x="18" y="20" width="28" height="40" rx="8" fill={tint} stroke="#5B2A4A" strokeOpacity=".25" />
          <rect x="24" y="32" width="16" height="14" rx="3" fill="#fff" opacity=".75" />
        </svg>
      );
    case 'dropper':
      return (
        <svg {...common}>
          <rect x="28" y="2" width="8" height="10" rx="4" fill="#5B2A4A" />
          <rect x="25" y="11" width="14" height="8" rx="2" fill="#5B2A4A" />
          <rect x="18" y="19" width="28" height="40" rx="9" fill={tint} stroke="#5B2A4A" strokeOpacity=".25" />
          <path d="M32 26 q6 8 0 14 q-6 -6 0 -14z" fill="#fff" opacity=".8" />
          <rect x="24" y="44" width="16" height="8" rx="2" fill="#fff" opacity=".6" />
        </svg>
      );
    case 'gummies':
      return (
        <svg {...common}>
          <rect x="16" y="8" width="32" height="10" rx="4" fill="#5B2A4A" />
          <rect x="14" y="16" width="36" height="42" rx="10" fill={tint} stroke="#5B2A4A" strokeOpacity=".25" />
          <circle cx="25" cy="32" r="5" fill="#F4B9A3" />
          <circle cx="37" cy="30" r="5" fill="#D98BA0" />
          <circle cx="31" cy="42" r="5" fill="#CFE3D4" />
          <circle cx="23.5" cy="30.5" r="1.5" fill="#fff" opacity=".8" />
        </svg>
      );
    case 'capsules':
      return (
        <svg {...common}>
          <rect x="16" y="8" width="32" height="10" rx="4" fill="#5B2A4A" />
          <rect x="14" y="16" width="36" height="42" rx="8" fill={tint} stroke="#5B2A4A" strokeOpacity=".25" />
          <g transform="rotate(-30 32 36)">
            <rect x="22" y="31" width="20" height="10" rx="5" fill="#fff" />
            <path d="M32 31 h5 a5 5 0 0 1 0 10 h-5z" fill="#5B2A4A" opacity=".75" />
          </g>
        </svg>
      );
    case 'stick':
      return (
        <svg {...common}>
          <path d="M26 6 h12 v10 h-12z" fill="#D98BA0" />
          <rect x="24" y="16" width="16" height="10" rx="2" fill="#5B2A4A" opacity=".85" />
          <rect x="22" y="26" width="20" height="32" rx="5" fill={tint} stroke="#5B2A4A" strokeOpacity=".25" />
          <rect x="26" y="34" width="12" height="14" rx="3" fill="#fff" opacity=".7" />
        </svg>
      );
    case 'jar':
      return (
        <svg {...common}>
          <rect x="12" y="18" width="40" height="10" rx="4" fill="#5B2A4A" />
          <rect x="14" y="26" width="36" height="28" rx="8" fill={tint} stroke="#5B2A4A" strokeOpacity=".25" />
          <rect x="22" y="34" width="20" height="10" rx="3" fill="#fff" opacity=".75" />
        </svg>
      );
    case 'bottle':
      return (
        <svg {...common}>
          <rect x="26" y="4" width="12" height="10" rx="3" fill="#5B2A4A" />
          <path d="M22 14h20l4 10v30a6 6 0 0 1-6 6H24a6 6 0 0 1-6-6V24z" fill={tint} stroke="#5B2A4A" strokeOpacity=".25" />
          <circle cx="32" cy="38" r="8" fill="#fff" opacity=".75" />
          <circle cx="28" cy="36" r="2" fill="#CFE3D4" />
          <circle cx="35" cy="40" r="1.6" fill="#CFE3D4" />
        </svg>
      );
  }
}

/** Soft blob illustration for empty states. */
export function EmptyArt({ emoji = '🌱' }: { emoji?: string }) {
  return (
    <div className="relative mx-auto h-24 w-24">
      <motion.svg viewBox="0 0 100 100" className="absolute inset-0" animate={{ rotate: 360 }} transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}>
        <path d="M50 6c18 0 38 12 40 32s-10 42-30 48S14 82 9 62 22 6 50 6z" fill="#F6D5D0" />
      </motion.svg>
      <div className="absolute inset-0 grid place-items-center text-4xl">{emoji}</div>
    </div>
  );
}

export function useMounted() {
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  return m;
}
