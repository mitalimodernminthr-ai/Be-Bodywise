import { AnimatePresence, motion } from 'framer-motion';
import { Camera, ImagePlus, Lock, Sparkles, Trash2 } from 'lucide-react';
import { useRef, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import BeforeAfter from '../components/BeforeAfter';
import { Button, EmptyArt, SectionTitle, Sheet } from '../components/ui';
import { GOALS, PRODUCTS } from '../data/products';
import { goalsOf, insights, ratingFor, routineOf, weekNumber, weekStats } from '../lib/calc';
import type { GoalId } from '../data/products';
import { Pills } from '../components/ui';
import { todayKey } from '../lib/dates';
import { resizeImage } from '../lib/image';
import { useStore } from '../lib/store';
import type { WeekCheckin } from '../lib/types';

const AXIS = { fontSize: 11, fill: '#5B2A4A99' };
const GRID = '#5B2A4A14';

export default function Progress() {
  const { state } = useStore();
  const p = state.profile!;
  const week = weekNumber(p);
  // Photos follow the first product in her routine that has a photo guide.
  const product = PRODUCTS[routineOf(p).find((r) => PRODUCTS[r.id].photoHint !== null)?.id ?? p.productId];
  const usesPhotos = product.photoHint !== null;
  const [sheet, setSheet] = useState(false);
  const [viewer, setViewer] = useState<WeekCheckin | null>(null);

  const hasBaseline = state.checkins.some((c) => c.week === 0);
  const thisWeekDone = state.checkins.some((c) => c.week === week);
  const photos = state.checkins.filter((c) => c.photo);
  const first = photos[0];
  const latest = photos[photos.length - 1];

  const stats = weekStats(state);
  const chartData = stats.map((s) => ({
    name: `W${s.week}`,
    consistency: s.consistency,
    sleep: s.avgSleep !== null ? Math.round(s.avgSleep * 10) / 10 : null,
    water: s.avgWater !== null ? Math.round(s.avgWater * 10) / 10 : null,
  }));
  const goals = goalsOf(p);
  const [chartGoal, setChartGoal] = useState<GoalId>(goals[0]);
  const ratingData = state.checkins
    .map((c) => ({ name: `W${c.week}`, rating: ratingFor(c, chartGoal, p.goalId) }))
    .filter((d) => d.rating !== null);
  const ins = insights(state);

  return (
    <div className="space-y-5 pt-1">
      <div>
        <div className="label mb-1">Your own evidence</div>
        <h1 className="text-[28px] leading-tight">Progress</h1>
      </div>

      {/* Check-in CTA */}
      <motion.div layout className="overflow-hidden rounded-2xl bg-gradient-to-br from-plum to-plum-light p-5 text-cream shadow-soft">
        <div className="flex items-start gap-4">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/15">
            <Camera size={22} />
          </div>
          <div className="flex-1">
            <div className="font-serif text-xl leading-tight">
              {!hasBaseline ? (usesPhotos ? 'Take your week 0 photo' : 'Your week 0 check-in') : thisWeekDone ? `Week ${week} check-in done ✓` : `Week ${week} check-in`}
            </div>
            <p className="mt-1 text-sm text-cream/75">
              {!hasBaseline
                ? usesPhotos
                  ? 'Your “before” — the most valuable photo you’ll take. Future you will thank you.'
                  : 'Rate where you’re starting today, so you can see how far you’ve come.'
                : thisWeekDone
                  ? 'You can update it anytime this week.'
                  : usesPhotos ? 'A photo + a quick rating. Takes 30 seconds.' : 'One quick rating. Takes 5 seconds.'}
            </p>
          </div>
        </div>
        <Button variant="soft" full className="mt-4 bg-cream text-plum hover:bg-white" onClick={() => setSheet(true)}>
          <ImagePlus size={18} /> {thisWeekDone ? 'Update check-in' : 'Check in now'}
        </Button>
      </motion.div>

      {/* Before / Now */}
      {!usesPhotos ? (
        <div className="card p-4 text-sm leading-relaxed text-plum/70">
          📈 For {product.short}, changes are something you <b>feel</b> rather than see — so your weekly rating and wellness logs are your evidence here, not photos.
        </div>
      ) : (
      <div className="card p-4">
        <SectionTitle eyebrow="Drag to compare" title="Before / Now" />
        {first && latest && first !== latest ? (
          <>
            <BeforeAfter before={first.photo!} after={latest.photo!} beforeLabel={`Week ${first.week}`} afterLabel={`Week ${latest.week} · now`} />
            {(first.sample || latest.sample) && <p className="mt-2 text-center text-[11px] text-plum/50">Sample illustrations — not real photos.</p>}
          </>
        ) : (
          <div className="py-6 text-center">
            <EmptyArt emoji="📸" />
            <p className="mx-auto mt-3 max-w-[260px] text-sm text-plum/65">
              {photos.length === 0 ? 'Add your first photo to start your before/now comparison.' : 'One more photo in a later week and your comparison appears here.'}
            </p>
          </div>
        )}
      </div>
      )}

      {/* Gallery */}
      {photos.length > 0 && (
        <div>
          <SectionTitle eyebrow="Photo timeline" title="Week by week" />
          <div className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2">
            {photos.map((c, i) => (
              <motion.button
                key={c.week}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setViewer(c)}
                className="w-28 shrink-0 snap-start"
              >
                <img src={c.photo} alt={`Week ${c.week}`} className="aspect-square w-full rounded-2xl object-cover shadow-card" />
                <div className="mt-1.5 flex items-center justify-between px-1 text-xs">
                  <span className="font-semibold">Week {c.week}</span>
                  <span className="text-plum/55">{c.rating}/5</span>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      )}

      {/* Charts */}
      <ChartCard title="Consistency per week" sub="% of days you used it" empty={stats.length === 0}>
        <ResponsiveContainer width="100%" height={170}>
          <BarChart data={chartData} margin={{ top: 8, right: 4, left: -24, bottom: 0 }} barCategoryGap="28%">
            <CartesianGrid vertical={false} stroke={GRID} />
            <XAxis dataKey="name" tick={AXIS} axisLine={false} tickLine={false} />
            <YAxis domain={[0, 100]} ticks={[0, 50, 100]} tick={AXIS} axisLine={false} tickLine={false} />
            <Tooltip cursor={{ fill: '#F6D5D055' }} content={<Tip unit="%" series="Consistency" />} />
            <Bar dataKey="consistency" fill="#5B2A4A" radius={[4, 4, 0, 0]} maxBarSize={26} animationDuration={900} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard
        title="Your self-rating"
        sub={GOALS[chartGoal].ratingQuestion}
        empty={ratingData.length < 2}
        emptyText="Two check-ins and your trend line appears."
        top={
          goals.length > 1 ? (
            <div className="mb-2">
              <Pills<GoalId> layoutId="chart-goal" value={chartGoal} onChange={setChartGoal} options={goals.map((g) => ({ value: g, label: `${GOALS[g].emoji}` }))} />
            </div>
          ) : null
        }
      >
        <ResponsiveContainer width="100%" height={170}>
          <LineChart data={ratingData} margin={{ top: 10, right: 10, left: -24, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke={GRID} />
            <XAxis dataKey="name" tick={AXIS} axisLine={false} tickLine={false} />
            <YAxis domain={[1, 5]} ticks={[1, 3, 5]} tick={AXIS} axisLine={false} tickLine={false} />
            <Tooltip cursor={{ stroke: '#5B2A4A33', strokeWidth: 1 }} content={<Tip unit="/5" series="Rating" />} />
            <Line type="monotone" dataKey="rating" stroke="#B5657A" strokeWidth={2} dot={{ r: 4, fill: '#B5657A', stroke: '#fff', strokeWidth: 2 }} activeDot={{ r: 6 }} animationDuration={1100} />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Wellness by week" sub="Weekly averages from your check-ins" empty={chartData.every((d) => d.sleep === null && d.water === null)} emptyText="Log a few wellness check-ins on Today to see this.">
        <div className="grid grid-cols-2 gap-3">
          <MiniChart data={chartData} k="sleep" label="Sleep (hrs)" color="#5B2A4A" domain={[4, 10]} />
          <MiniChart data={chartData} k="water" label="Water (glasses)" color="#3E7FA0" domain={[0, 8]} />
        </div>
      </ChartCard>

      {/* Insights */}
      <div>
        <SectionTitle eyebrow="From your own data" title="Insights" right={<Sparkles size={18} className="text-[#B5657A]" />} />
        {ins.needWeeks > 0 ? (
          <div className="card p-5 text-center">
            <div className="relative mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-blush/60">
              <Lock size={20} />
            </div>
            <div className="font-serif text-lg">
              Need {ins.needWeeks} more {ins.needWeeks === 1 ? 'week' : 'weeks'} of data
            </div>
            <p className="mx-auto mt-1 max-w-[260px] text-sm text-plum/60">We only show patterns your data actually supports. Keep logging and they’ll appear here.</p>
            <div className="mt-4 space-y-2">
              <div className="skeleton h-12 rounded-xl" />
              <div className="skeleton h-12 rounded-xl" />
            </div>
          </div>
        ) : ins.items.length === 0 ? (
          <div className="card p-4 text-sm text-plum/65">No clear patterns yet — your weeks look fairly similar. That’s useful to know too.</div>
        ) : (
          <div className="space-y-3">
            {ins.items.map((it, i) => (
              <motion.div key={it.title} initial={{ opacity: 0, x: -12 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06 }} className="card flex gap-3 p-4">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blush/60 text-xl">{it.icon}</div>
                <div>
                  <div className="font-semibold">{it.title}</div>
                  <p className="text-sm leading-relaxed text-plum/75">{it.body}</p>
                </div>
              </motion.div>
            ))}
            <p className="px-1 text-[11px] text-plum/45">Patterns in your own logs, not medical conclusions. No photo analysis — only your ratings and check-ins.</p>
          </div>
        )}
      </div>

      <CheckinSheet open={sheet} onClose={() => setSheet(false)} defaultWeek={hasBaseline ? week : 0} />
      <PhotoViewer c={viewer} onClose={() => setViewer(null)} />
    </div>
  );
}

function ChartCard({ title, sub, empty, emptyText, children, top }: { title: string; sub: string; empty: boolean; emptyText?: string; children: React.ReactNode; top?: React.ReactNode }) {
  return (
    <div className="card p-4">
      <div className="mb-2">
        <div className="font-serif text-lg leading-tight">{title}</div>
        <div className="text-xs text-plum/55">{sub}</div>
      </div>
      {top}
      {empty ? <div className="grid h-28 place-items-center rounded-xl bg-plum/[0.03] px-6 text-center text-sm text-plum/50">{emptyText ?? 'No data yet.'}</div> : children}
    </div>
  );
}

function MiniChart({ data, k, label, color, domain }: { data: Record<string, unknown>[]; k: string; label: string; color: string; domain: [number, number] }) {
  return (
    <div>
      <div className="mb-1 text-[11px] font-semibold text-plum/60">{label}</div>
      <ResponsiveContainer width="100%" height={120}>
        <LineChart data={data} margin={{ top: 6, right: 6, left: -30, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke={GRID} />
          <XAxis dataKey="name" tick={{ ...AXIS, fontSize: 9 }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
          <YAxis domain={domain} tick={{ ...AXIS, fontSize: 9 }} axisLine={false} tickLine={false} tickCount={3} />
          <Tooltip cursor={{ stroke: '#5B2A4A33' }} content={<Tip series={label} />} />
          <Line type="monotone" dataKey={k} stroke={color} strokeWidth={2} dot={{ r: 3, fill: color, stroke: '#fff', strokeWidth: 1.5 }} connectNulls animationDuration={1000} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

function Tip({ active, payload, label, unit = '', series }: { active?: boolean; payload?: { value: number | null }[]; label?: string; unit?: string; series?: string }) {
  const v = payload?.[0]?.value;
  if (!active || v === null || v === undefined) return null;
  return (
    <div className="rounded-xl bg-plum px-3 py-2 text-xs text-cream shadow-soft">
      <div className="font-semibold">{label?.replace('W', 'Week ')}</div>
      <div>
        {series ? `${series}: ` : ''}
        {v}
        {unit}
      </div>
    </div>
  );
}

function CheckinSheet({ open, onClose, defaultWeek }: { open: boolean; onClose: () => void; defaultWeek: number }) {
  return (
    <Sheet open={open} onClose={onClose} title="Weekly check-in">
      <CheckinForm onClose={onClose} defaultWeek={defaultWeek} />
    </Sheet>
  );
}

function CheckinForm({ onClose, defaultWeek }: { onClose: () => void; defaultWeek: number }) {
  const { state, saveCheckin, notify } = useStore();
  const p = state.profile!;
  // Photos follow the first product in her routine that has a photo guide.
  const product = PRODUCTS[routineOf(p).find((r) => PRODUCTS[r.id].photoHint !== null)?.id ?? p.productId];
  const cw = weekNumber(p);
  const [week, setWeek] = useState(defaultWeek);
  const existing = state.checkins.find((c) => c.week === defaultWeek);
  const [photo, setPhoto] = useState<string | undefined>(existing?.photo);
  const goals = goalsOf(p);
  const ratingsOf = (c?: typeof existing) => Object.fromEntries(goals.map((g) => [g, (c && ratingFor(c, g, p.goalId)) ?? 3])) as Record<GoalId, number>;
  const [ratings, setRatings] = useState<Record<GoalId, number>>(ratingsOf(existing));
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);


  const onFile = async (f?: File) => {
    if (!f) return;
    setBusy(true);
    try {
      setPhoto(await resizeImage(f));
    } catch (e) {
      notify((e as Error).message, { error: true });
    } finally {
      setBusy(false);
    }
  };

  const save = () => {
    const ok = saveCheckin({ week, rating: ratings[p.goalId] ?? ratings[goals[0]], ratings, photo, date: todayKey() });
    if (ok) {
      notify(week === 0 ? 'Your “before” is saved. Day by day, now. 🌱' : `Week ${week} check-in saved ✓`);
      onClose();
    }
  };

  return (
    <>
      <div className="mb-3 flex items-center gap-2 text-sm">
        <span className="text-plum/60">Logging for</span>
        <select
          value={week}
          onChange={(e) => {
            const w = Number(e.target.value);
            const ex = state.checkins.find((c) => c.week === w);
            setWeek(w);
            setPhoto(ex?.photo);
            setRatings(ratingsOf(ex));
          }} className="rounded-lg bg-white px-2 py-1 font-semibold ring-1 ring-plum/10">
          {Array.from({ length: cw + 1 }, (_, i) => (
            <option key={i} value={i}>
              Week {i}
              {i === 0 ? ' (before)' : ''}
            </option>
          ))}
        </select>
      </div>

      {/* Photo with guided overlay */}
      {product.photoHint !== null && (
      <>
      <button onClick={() => fileRef.current?.click()} className="relative block aspect-square w-full overflow-hidden rounded-2xl bg-blush/40">
        {photo ? (
          <img src={photo} alt="Your check-in" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <div className="absolute inset-0 grid place-items-center">
            <div className="text-center text-plum/60">
              {busy ? <div className="skeleton mx-auto h-10 w-10 rounded-full" /> : <ImagePlus size={32} className="mx-auto" />}
              <div className="mt-2 text-sm font-semibold">{busy ? 'Preparing photo…' : 'Tap to add a photo'}</div>
            </div>
          </div>
        )}
        {/* guide overlay */}
        <div className="pointer-events-none absolute inset-[12%] rounded-[50%] border-2 border-dashed border-white/90 shadow-[0_0_0_999px_rgba(91,42,74,0.18)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
          <span className="rounded-full bg-plum/80 px-3 py-1 text-[11px] font-semibold text-cream">{product.photoHint}</span>
        </div>
      </button>
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
      <div className="mt-2 flex justify-between text-xs text-plum/55">
        <span>Photos stay on this phone only.</span>
        {photo && (
          <button onClick={() => setPhoto(undefined)} className="font-semibold underline">
            Remove photo
          </button>
        )}
      </div>
      </>
      )}

      {/* One rating per goal */}
      <div className={product.photoHint !== null ? 'mt-5 space-y-5' : 'mt-1 space-y-5'}>
        {goals.map((g) => {
          const gl = GOALS[g];
          const rating = ratings[g];
          return (
            <div key={g}>
              {goals.length > 1 && (
                <div className="label mb-1">
                  {gl.emoji} {gl.label}
                </div>
              )}
              <div className="font-serif text-lg leading-tight">{gl.ratingQuestion}</div>
              <div className="mt-3 flex justify-between gap-2">
                {[1, 2, 3, 4, 5].map((n) => (
                  <motion.button
                    key={n}
                    whileTap={{ scale: 0.85 }}
                    onClick={() => setRatings((r) => ({ ...r, [g]: n }))}
                    animate={{ scale: rating === n ? 1.08 : 1 }}
                    aria-label={`${gl.label}: ${n} of 5`}
                    className={`h-12 flex-1 rounded-xl font-serif text-xl transition-colors ${rating === n ? 'bg-plum text-cream shadow-soft' : n < rating ? 'bg-peach/60' : 'bg-white ring-1 ring-plum/10'}`}
                  >
                    {n}
                  </motion.button>
                ))}
              </div>
              <div className="mt-1.5 flex justify-between text-[11px] text-plum/50">
                <span>{gl.ratingLow}</span>
                <span>{gl.ratingHigh}</span>
              </div>
            </div>
          );
        })}
      </div>

      <Button full className="mt-6" onClick={save} disabled={busy}>
        Save check-in
      </Button>
      <p className="mt-2 text-center text-[11px] text-plum/45">No AI analysis — your progress is your own eye{product.photoHint !== null ? ' and your own photos' : ' and your own ratings'}.</p>
    </>
  );
}

function PhotoViewer({ c, onClose }: { c: WeekCheckin | null; onClose: () => void }) {
  const { saveCheckin, notify } = useStore();
  const [confirm, setConfirm] = useState(false);
  return (
    <Sheet open={!!c} onClose={() => { setConfirm(false); onClose(); }} title={c ? `Week ${c.week}` : ''}>
      {c && (
        <>
          <img src={c.photo} alt={`Week ${c.week}`} className="w-full rounded-2xl" />
          <div className="mt-3 flex items-center justify-between">
            <span className="text-sm">
              Self-rating: <b>{c.rating}/5</b>
              {c.sample && <span className="ml-2 chip bg-peach/40 !py-0.5">Sample</span>}
            </span>
            <AnimatePresence mode="wait">
              {confirm ? (
                <motion.button
                  key="c"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  onClick={() => {
                    if (saveCheckin({ ...c, photo: undefined })) notify('Photo deleted. Your rating is kept.');
                    setConfirm(false);
                    onClose();
                  }}
                  className="rounded-xl bg-alert px-3 py-2 text-sm font-semibold text-white"
                >
                  Tap again to delete
                </motion.button>
              ) : (
                <motion.button key="d" onClick={() => setConfirm(true)} className="flex items-center gap-1 rounded-xl bg-plum/5 px-3 py-2 text-sm font-medium">
                  <Trash2 size={14} /> Delete photo
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        </>
      )}
    </Sheet>
  );
}
