import { motion } from 'framer-motion';
import { ArrowRight, ClipboardCheck, Lock, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Button, EmptyArt, Pills, SectionTitle, Sheet } from '../components/ui';
import { GOALS, type GoalId } from '../data/products';
import { goalsOf, insights, ratingFor, weekNumber, weekStats } from '../lib/calc';
import { todayKey } from '../lib/dates';
import { useStore } from '../lib/store';

const AXIS = { fontSize: 11, fill: '#5B2A4ABF' };
const GRID = '#5B2A4A14';

export default function Progress() {
  const { state } = useStore();
  const p = state.profile!;
  const week = weekNumber(p);
  const [sheet, setSheet] = useState(false);

  const hasBaseline = state.checkins.some((c) => c.week === 0);
  const thisWeekDone = state.checkins.some((c) => c.week === week);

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
      <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-plum to-plum-light p-5 text-cream shadow-soft">
        <div className="flex items-start gap-4">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/15">
            <ClipboardCheck size={22} />
          </div>
          <div className="flex-1">
            <div className="font-serif text-xl leading-tight">
              {!hasBaseline ? 'Your week 0 check-in' : thisWeekDone ? `Week ${week} check-in done ✓` : `Week ${week} check-in`}
            </div>
            <p className="mt-1 text-sm text-cream/75">
              {!hasBaseline
                ? 'Rate where you’re starting today — this becomes your “before”.'
                : thisWeekDone
                  ? 'Nice. You can change it anytime this week.'
                  : `One quick rating${goals.length > 1 ? ' per goal' : ''}. Takes 10 seconds.`}
            </p>
          </div>
        </div>
        <Button variant="soft" full className="mt-4 bg-cream text-plum hover:bg-white" onClick={() => setSheet(true)}>
          {thisWeekDone ? 'Update check-in' : 'Check in now'} <ArrowRight size={18} />
        </Button>
      </div>

      {/* Then vs now — from her own ratings */}
      <ThenVsNow />

      {/* Charts */}
      <ChartCard title="Consistency per week" sub="% of your target you hit each week" empty={stats.length === 0}>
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
        emptyText="Two weekly check-ins and your trend line appears here."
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
            <Line type="monotone" dataKey="rating" stroke="#9E4A63" strokeWidth={2} dot={{ r: 4, fill: '#9E4A63', stroke: '#fff', strokeWidth: 2 }} activeDot={{ r: 6 }} animationDuration={1100} />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Wellness by week" sub="Weekly averages from your check-ins" empty={chartData.every((d) => d.sleep === null && d.water === null)} emptyText="Log a few wellness check-ins on Today to see this.">
        <div className="grid grid-cols-2 gap-3">
          <MiniChart data={chartData} k="sleep" label="Sleep (hrs)" color="#5B2A4A" domain={[4, 10]} />
          <MiniChart data={chartData} k="water" label="Water (glasses)" color="#2F6E8E" domain={[0, 8]} />
        </div>
      </ChartCard>

      {/* Insights */}
      <div>
        <SectionTitle eyebrow="From your own data" title="Insights" right={<Sparkles size={18} className="text-[#9E4A63]" />} />
        {ins.needWeeks > 0 ? (
          <div className="card p-5 text-center">
            <div className="relative mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-blush/60">
              <Lock size={20} />
            </div>
            <div className="font-serif text-lg">
              {ins.needWeeks} more {ins.needWeeks === 1 ? 'week' : 'weeks'} to your first insights
            </div>
            <p className="mx-auto mt-1 max-w-[260px] text-sm text-plum/75">We only show patterns your own data really supports — no guesses. Keep logging and they’ll appear here.</p>
            <div className="mt-4 space-y-2" aria-hidden="true">
              <div className="skeleton h-12 rounded-xl" />
              <div className="skeleton h-12 rounded-xl" />
            </div>
          </div>
        ) : ins.items.length === 0 ? (
          <div className="card p-4 text-sm text-plum/75">No clear patterns yet — your weeks look fairly similar. That’s useful to know too.</div>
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
            <p className="px-1 text-[11px] text-plum/75">Patterns in your own logs, not medical conclusions.</p>
          </div>
        )}
      </div>

      <CheckinSheet open={sheet} onClose={() => setSheet(false)} defaultWeek={hasBaseline ? week : 0} />
    </div>
  );
}

/** Week 0 rating vs latest rating, per goal. */
function ThenVsNow() {
  const { state } = useStore();
  const p = state.profile!;
  const goals = goalsOf(p);
  const rows = goals.map((g) => {
    const rs = state.checkins.map((c) => ({ w: c.week, r: ratingFor(c, g, p.goalId) })).filter((x): x is { w: number; r: number } => x.r !== null);
    return { g, first: rs[0], last: rs[rs.length - 1], n: rs.length };
  });
  const any = rows.some((r) => r.n >= 2);
  return (
    <div className="card p-4">
      <SectionTitle eyebrow="Your ratings" title="Then vs now" />
      {!any ? (
        <div className="py-4 text-center">
          <EmptyArt emoji="🌱" />
          <p className="mx-auto mt-3 max-w-[270px] text-sm text-plum/75">
            {state.checkins.length === 0 ? 'Do your week 0 check-in — it becomes your “before”.' : 'Check in again next week and your “then vs now” appears here.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {rows
            .filter((r) => r.n >= 2)
            .map(({ g, first, last }) => {
              const diff = last.r - first.r;
              return (
                <div key={g}>
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="font-medium">
                      {GOALS[g].emoji} {GOALS[g].label}
                    </span>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${diff > 0 ? 'bg-sage text-sage-dark' : 'bg-plum/5 text-plum/75'}`}>
                      {diff > 0 ? `+${diff}` : diff === 0 ? 'steady' : diff}
                    </span>
                  </div>
                  {[
                    { label: `Week ${first.w}`, v: first.r, cls: 'bg-blush' },
                    { label: `Week ${last.w} · now`, v: last.r, cls: 'bg-plum' },
                  ].map((b, k) => (
                    <div key={k} className="mb-1 flex items-center gap-2">
                      <span className="w-[86px] shrink-0 text-xs text-plum/75">{b.label}</span>
                      <div className="h-3 flex-1 overflow-hidden rounded-full bg-plum/[0.06]">
                        <motion.div className={`h-full rounded-full ${b.cls}`} initial={{ width: 0 }} animate={{ width: `${(b.v / 5) * 100}%` }} transition={{ duration: 0.9, delay: k * 0.15, ease: [0.22, 1, 0.36, 1] }} />
                      </div>
                      <span className="w-8 shrink-0 text-right text-xs font-semibold">{b.v}/5</span>
                    </div>
                  ))}
                </div>
              );
            })}
          <p className="text-[11px] text-plum/75">Your own eye on your own progress — rated each week.</p>
        </div>
      )}
    </div>
  );
}

function ChartCard({ title, sub, empty, emptyText, children, top }: { title: string; sub: string; empty: boolean; emptyText?: string; children: React.ReactNode; top?: React.ReactNode }) {
  return (
    <div className="card p-4">
      <div className="mb-2">
        <div className="font-serif text-lg leading-tight">{title}</div>
        <div className="text-xs text-plum/75">{sub}</div>
      </div>
      {top}
      {empty ? <div className="grid h-28 place-items-center rounded-xl bg-plum/[0.03] px-6 text-center text-sm text-plum/75">{emptyText ?? 'No data yet.'}</div> : children}
    </div>
  );
}

function MiniChart({ data, k, label, color, domain }: { data: Record<string, unknown>[]; k: string; label: string; color: string; domain: [number, number] }) {
  return (
    <div>
      <div className="mb-1 text-[11px] font-semibold text-plum/75">{label}</div>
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
  const cw = weekNumber(p);
  const [week, setWeek] = useState(defaultWeek);
  const existing = state.checkins.find((c) => c.week === defaultWeek);
  const goals = goalsOf(p);
  const ratingsOf = (c?: typeof existing) => Object.fromEntries(goals.map((g) => [g, (c && ratingFor(c, g, p.goalId)) ?? 3])) as Record<GoalId, number>;
  const [ratings, setRatings] = useState<Record<GoalId, number>>(ratingsOf(existing));

  const save = () => {
    const ok = saveCheckin({ week, rating: ratings[p.goalId] ?? ratings[goals[0]], ratings, date: todayKey() });
    if (ok) {
      notify(week === 0 ? 'Your “before” is saved. Now, one week at a time 🌱' : `Week ${week} check-in saved ✓`);
      onClose();
    }
  };

  return (
    <>
      <label className="mb-4 flex items-center gap-2 text-sm">
        <span className="text-plum/75">Checking in for</span>
        <select
          value={week}
          onChange={(e) => {
            const w = Number(e.target.value);
            setWeek(w);
            setRatings(ratingsOf(state.checkins.find((c) => c.week === w)));
          }}
          className="rounded-lg bg-white px-2 font-semibold ring-1 ring-plum/10"
        >
          {Array.from({ length: cw + 1 }, (_, i) => (
            <option key={i} value={i}>
              Week {i}
              {i === 0 ? ' (before)' : ''}
            </option>
          ))}
        </select>
      </label>

      {/* One rating per goal */}
      <div className="space-y-5">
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
                    aria-pressed={rating === n}
                    className={`h-12 flex-1 rounded-xl font-serif text-xl transition-colors ${rating === n ? 'bg-plum text-cream shadow-soft' : n < rating ? 'bg-peach/60' : 'bg-white ring-1 ring-plum/10'}`}
                  >
                    {n}
                  </motion.button>
                ))}
              </div>
              <div className="mt-1.5 flex justify-between text-[11px] text-plum/75">
                <span>{gl.ratingLow}</span>
                <span>{gl.ratingHigh}</span>
              </div>
            </div>
          );
        })}
      </div>

      <Button full className="mt-6" onClick={save}>
        Save check-in
      </Button>
      <p className="mt-2 text-center text-[11px] text-plum/75">No AI analysis — your progress is your own eye and your own ratings.</p>
    </>
  );
}
