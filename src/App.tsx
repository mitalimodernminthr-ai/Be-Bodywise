import { AnimatePresence, motion } from 'framer-motion';
import { BarChart3, CalendarHeart, FileHeart, Route, Settings, X } from 'lucide-react';
import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import Tour from './components/Tour';
import { ToastHost } from './components/ui';
import { useStore } from './lib/store';
import About from './screens/About';
import Journey from './screens/Journey';
import Landing from './screens/Landing';
import Onboarding from './screens/Onboarding';
import Today from './screens/Today';
import WhatsNext from './screens/WhatsNext';
import Explore from './screens/Explore';
import Routine from './screens/Routine';
import type { ProductId } from './data/products';

// Chart screens load on demand, so the first screen opens fast.
const Progress = lazy(() => import('./screens/Progress'));
const Report = lazy(() => import('./screens/Report'));

export type Tab = 'today' | 'journey' | 'progress' | 'report';
export type Overlay = null | 'about' | 'next' | 'explore' | 'routine';

const TABS: { id: Tab; label: string; icon: typeof CalendarHeart }[] = [
  { id: 'today', label: 'Today', icon: CalendarHeart },
  { id: 'journey', label: 'Journey', icon: Route },
  { id: 'progress', label: 'Progress', icon: BarChart3 },
  { id: 'report', label: 'Report', icon: FileHeart },
];

export default function App() {
  const { state, patch } = useStore();
  const [onboarding, setOnboarding] = useState(false);
  const [startWith, setStartWith] = useState<ProductId | undefined>();
  const [tab, setTab] = useState<Tab>('today');
  const [overlay, setOverlay] = useState<Overlay>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const inApp = !!state.profile;

  // Scroll to top whenever the screen changes.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [tab, overlay, inApp, onboarding]);

  useEffect(() => {
    if (!state.profile) {
      setTab('today');
      setOverlay(null);
    } else setOnboarding(false);
  }, [state.profile]);

  let screen: ReactNode;
  let key: string;
  if (!inApp && overlay === 'about') {
    key = 'about-pre';
    screen = <About onBack={() => setOverlay(null)} />;
  } else if (!inApp && overlay === 'explore') {
    key = 'explore-pre';
    screen = (
      <Explore
        onBack={() => setOverlay(null)}
        onStart={(id) => {
          setStartWith(id);
          setOverlay(null);
          setOnboarding(true);
        }}
      />
    );
  } else if (!inApp) {
    key = onboarding ? 'onboarding' : 'landing';
    screen = onboarding ? (
      <Onboarding
        key={startWith ?? 'fresh'}
        initialProduct={startWith}
        onExit={() => {
          setOnboarding(false);
          setStartWith(undefined);
        }}
      />
    ) : (
      <Landing
        onStart={() => {
          setStartWith(undefined);
          setOnboarding(true);
        }}
        onExplore={() => setOverlay('explore')}
      />
    );
  } else if (overlay === 'about') {
    key = 'about';
    screen = <About onBack={() => setOverlay(null)} onRoutine={() => setOverlay('routine')} />;
  } else if (overlay === 'routine') {
    key = 'routine';
    screen = <Routine onBack={() => setOverlay(null)} />;
  } else if (overlay === 'next') {
    key = 'next';
    screen = <WhatsNext onBack={() => setOverlay(null)} onExplore={() => setOverlay('explore')} />;
  } else if (overlay === 'explore') {
    key = 'explore';
    screen = <Explore onBack={() => setOverlay('next')} onRoutine={() => setOverlay('routine')} />;
  } else {
    key = tab;
    screen = {
      today: <Today goTo={setTab} onRoutine={() => setOverlay('routine')} />,
      journey: <Journey />,
      progress: <Progress />,
      report: <Report onNext={() => setOverlay('next')} />,
    }[tab];
  }

  const showChrome = inApp && !overlay;

  return (
    <PhoneFrame>
      <ToastHost />
      <div ref={scrollRef} className="no-scrollbar relative h-full overflow-y-auto overflow-x-hidden">
        {showChrome && <Header onAbout={() => setOverlay('about')} />}
        {showChrome && <DemoBanner />}
        {/* Keyed by app/start so going between them (Exit demo, Reset, finishing setup) swaps instantly
            instead of waiting on an exit animation that can stall when the data underneath is cleared. */}
        <AnimatePresence mode="wait" initial={false} key={inApp ? "app" : "start"}>
          <motion.div
            key={key}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className={showChrome ? 'badge-safe-content px-4 pb-32' : ''}
          >
            {/* In-app screens read the profile; ProfileGate stops them rendering the moment data is cleared
                (e.g. Exit demo / Reset), instead of crashing during their exit animation. */}
            <Suspense fallback={<ScreenSkeleton />}>{inApp ? <ProfileGate>{screen}</ProfileGate> : screen}</Suspense>
          </motion.div>
        </AnimatePresence>
      </div>
      {showChrome && <TabBar tab={tab} setTab={setTab} />}
      {showChrome && state.isDemo && !state.tourDone && tab === 'today' && (
        <Tour
          steps={[
            { target: 'log', title: 'Log your day here', body: 'One tap after you use your products. Your streak grows and the ring fills up for the week.' },
            { target: 'tab-journey', title: 'See what to expect', body: 'A week-by-week timeline for each product, plus an honest “Is this normal?” checker.' },
            { target: 'tab-report', title: 'Your refill-moment report', body: 'When a product is about to run out, see your proof — ratings, streaks and consistency — before you decide.' },
          ]}
          onSkip={() => patch({ tourDone: true })}
          onFinish={() => {
            patch({ tourDone: true });
            setTab('report');
          }}
        />
      )}
      <div id="sheet-root" className="pointer-events-none absolute inset-0 z-40" />
    </PhoneFrame>
  );
}

function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-full w-full items-center justify-center sm:p-6">
      <div className="relative h-full w-full max-w-[420px] overflow-hidden bg-cream sm:h-[min(880px,calc(100vh-48px))] sm:rounded-[40px] sm:shadow-[0_30px_80px_-20px_rgba(91,42,74,0.35)] sm:ring-8 sm:ring-white/70">
        {children}
      </div>
    </div>
  );
}

function Header({ onAbout }: { onAbout: () => void }) {
  return (
    <div className="sticky top-0 z-20 flex items-center justify-between bg-cream/85 px-4 pb-2 pt-4 backdrop-blur-md">
      <div className="flex items-center gap-2">
        <div className="grid h-8 w-8 place-items-center rounded-xl bg-plum">
          <div className="h-3.5 w-3.5 rounded-full border-[3px] border-peach" />
        </div>
        <span className="font-serif text-lg">Bodywise Journey</span>
      </div>
      <motion.button
        whileTap={{ scale: 0.9, rotate: -10 }}
        onClick={onAbout}
        aria-label="Settings"
        className="grid h-10 w-10 place-items-center rounded-full bg-white/80 shadow-card"
      >
        <Settings size={18} />
      </motion.button>
    </div>
  );
}

function DemoBanner() {
  const { state, patch, reset, notify } = useStore();
  return (
    <AnimatePresence>
      {state.isDemo && !state.demoBannerDismissed && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="overflow-hidden px-4"
        >
          <div className="mb-3 flex items-center gap-3 rounded-2xl bg-peach/40 px-4 py-2.5 text-sm">
            <span className="text-base">✨</span>
            <span className="flex-1">
              You’re viewing <b>sample data</b>.
            </span>
            <button
              onClick={() => {
                reset();
                notify('Demo closed — back to the start ✨');
              }}
              className="rounded-full bg-plum px-3 text-xs font-semibold text-cream"
            >
              Exit demo
            </button>
            <button aria-label="Hide this banner" onClick={() => patch({ demoBannerDismissed: true })} className="grid h-7 w-7 place-items-center rounded-full bg-white/60">
              <X size={14} />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function TabBar({ tab, setTab }: { tab: Tab; setTab: (t: Tab) => void }) {
  return (
    <nav className="badge-safe absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-cream via-cream/95 to-transparent px-3 pt-3">
      <div className="flex rounded-[26px] bg-white/90 p-1.5 shadow-soft ring-1 ring-plum/5 backdrop-blur-md">
        {TABS.map(({ id, label, icon: Icon }) => {
          const active = tab === id;
          return (
            <motion.button
              key={id}
              data-tour={`tab-${id}`}
              whileTap={{ scale: 0.9 }}
              onClick={() => setTab(id)}
              className="relative flex flex-1 flex-col items-center gap-0.5 rounded-[20px] py-2"
              aria-current={active ? 'page' : undefined}
            >
              {active && (
                <motion.span layoutId="tab-pill" className="absolute inset-0 rounded-[20px] bg-blush/70" transition={{ type: 'spring', stiffness: 500, damping: 35 }} />
              )}
              <Icon size={20} className={`relative transition-colors ${active ? 'text-plum' : 'text-plum/75'}`} strokeWidth={active ? 2.4 : 2} />
              <span className={`relative text-[11px] font-semibold ${active ? 'text-plum' : 'text-plum/75'}`}>{label}</span>
            </motion.button>
          );
        })}
      </div>
    </nav>
  );
}

function ProfileGate({ children }: { children: ReactNode }) {
  const { state } = useStore();
  return state.profile ? <>{children}</> : null;
}

function ScreenSkeleton() {
  return (
    <div className="space-y-4 pt-2" aria-label="Loading">
      <div className="skeleton h-8 w-1/2 rounded-lg" />
      <div className="skeleton h-40 rounded-2xl" />
      <div className="skeleton h-56 rounded-2xl" />
    </div>
  );
}
