import {
  Calendar,
  Users,
  IndianRupee,
  Wallet,
  TrendingUp,
  CheckCircle2,
  AlertTriangle,
  Cpu,
  Sparkles,
} from 'lucide-react';
import { formatInr } from '../utils/mockData';

function formatReadableDate(isoDate) {
  if (!isoDate || typeof isoDate !== 'string') return '—';
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  return new Date(y, m - 1, d).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function EventOverview({ plan }) {
  if (!plan || !plan.input) {
    return (
      <section
        aria-labelledby="blueprint-overview-heading"
        className="print-card rounded-3xl border border-amber-400/30 bg-slate-900/55 p-6 text-sm text-amber-200 backdrop-blur-xl sm:p-8"
      >
        <h1 id="blueprint-overview-heading" className="text-xl font-bold text-white">
          Event Overview Unavailable
        </h1>
        <p className="mt-2 text-xs text-amber-200/85">
          Event overview data is missing or malformed. Please regenerate the
          blueprint.
        </p>
      </section>
    );
  }

  const { input, mastermind, workhorse = {}, devilsAdvocate } = plan;
  const breakdown = Array.isArray(workhorse?.budgetBreakdown)
    ? workhorse.budgetBreakdown.filter(Boolean)
    : [];
  const totalBudget = Number(input.budgetInr) || 0;
  const totalAllocated = breakdown.reduce(
    (sum, item) => sum + (Number(item.allocatedInr) || 0),
    0
  );
  const estimatedExpenditure =
    Number(workhorse?.budgetSummary?.estimatedMarketTotalInr) || totalAllocated;
  const remainingBalance = totalBudget - totalAllocated;
  const isOverBudget = remainingBalance < 0;
  const isApproved =
    plan.finalStatus === 'approved' && Boolean(devilsAdvocate?.approved);

  return (
    <section
      aria-labelledby="blueprint-overview-heading"
      className="print-card relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#0F1736]/90 via-[#0B1026]/90 to-[#111536]/90 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:p-8"
    >
      <div
        className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-violet-600/20 blur-3xl print:hidden"
        aria-hidden="true"
      />

      {/* Header row */}
      <div className="relative flex flex-col justify-between gap-4 border-b border-white/10 pb-6 lg:flex-row lg:items-center">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/30 bg-violet-500/10 px-3 py-1 text-xs font-semibold text-violet-200">
              <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
              Event Blueprint
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-200">
              <Cpu className="h-3 w-3" />
              {plan.isDemoMode ? 'DEMO MODE' : 'LIVE GEMINI'}
            </span>
            {mastermind?.scaleTier && (
              <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-slate-300">
                {mastermind.scaleTier}
              </span>
            )}
          </div>

          <h1
            id="blueprint-overview-heading"
            className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl lg:text-4xl"
          >
            {input.eventType || 'Custom Event'} Blueprint
          </h1>

          {mastermind?.strategySummary && (
            <p className="max-w-3xl text-sm leading-relaxed text-slate-300">
              {mastermind.strategySummary}
            </p>
          )}
        </div>

        {/* Review Approval Status */}
        <div
          className={`flex shrink-0 items-center gap-3 rounded-2xl border px-4 py-3 ${
            isApproved
              ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-200'
              : 'border-amber-400/40 bg-amber-500/10 text-amber-200'
          }`}
        >
          {isApproved ? (
            <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-400" />
          ) : (
            <AlertTriangle className="h-6 w-6 shrink-0 text-amber-400" />
          )}
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider opacity-80">
              Review Status
            </p>
            <p className="text-sm font-bold text-white">
              {isApproved
                ? "Approved by Devil's Advocate"
                : 'Unresolved Warnings'}
            </p>
          </div>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="relative mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
            <Calendar className="h-4 w-4 text-indigo-400" />
            <span>Event Date</span>
          </div>
          <p className="mt-2 text-lg font-bold tabular-nums text-white">
            {formatReadableDate(input.eventDate)}
          </p>
          <p className="mt-0.5 text-xs text-slate-400">
            {mastermind?.leadTimeDays !== undefined
              ? `${mastermind.leadTimeDays} days away`
              : input.eventDate}
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
            <Users className="h-4 w-4 text-violet-400" />
            <span>Guest Count</span>
          </div>
          <p className="mt-2 text-lg font-bold tabular-nums text-white">
            {Number(input.guestCount || 0).toLocaleString('en-IN')}
          </p>
          <p className="mt-0.5 text-xs tabular-nums text-slate-400">
            {formatInr(totalAllocated / Math.max(1, Number(input.guestCount) || 1))}
            /guest allocated
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
            <Wallet className="h-4 w-4 text-cyan-400" />
            <span>Allocated Budget</span>
          </div>
          <p className="mt-2 text-lg font-bold tabular-nums text-cyan-300">
            {formatInr(totalAllocated)}
          </p>
          <p className="mt-0.5 text-xs tabular-nums text-slate-400">
            Limit: {formatInr(totalBudget)}
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
            <TrendingUp className="h-4 w-4 text-sky-400" />
            <span>Est. Expenditure</span>
          </div>
          <p className="mt-2 text-lg font-bold tabular-nums text-white">
            {formatInr(estimatedExpenditure)}
          </p>
          <p className="mt-0.5 text-xs text-slate-400">
            Market baseline estimate
          </p>
        </div>

        <div
          className={`rounded-2xl border p-4 sm:col-span-2 lg:col-span-1 ${
            isOverBudget
              ? 'border-rose-500/40 bg-rose-500/10'
              : 'border-white/10 bg-white/[0.04]'
          }`}
        >
          <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
            <IndianRupee
              className={`h-4 w-4 ${
                isOverBudget ? 'text-rose-400' : 'text-emerald-400'
              }`}
            />
            <span>Remaining Balance</span>
          </div>
          <p
            className={`mt-2 text-lg font-bold tabular-nums ${
              isOverBudget ? 'text-rose-300' : 'text-emerald-300'
            }`}
          >
            {isOverBudget
              ? `-${formatInr(Math.abs(remainingBalance))}`
              : formatInr(remainingBalance)}
          </p>
          <p
            className={`mt-0.5 text-xs tabular-nums ${
              isOverBudget ? 'font-semibold text-rose-300' : 'text-slate-400'
            }`}
          >
            {isOverBudget
              ? `Over budget by ${formatInr(Math.abs(remainingBalance))}`
              : 'Within target cap'}
          </p>
        </div>
      </div>
    </section>
  );
}
