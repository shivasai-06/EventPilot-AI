import {
  IndianRupee,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
} from 'lucide-react';
import { formatInr } from '../utils/mockData';

const BAR_GRADIENTS = [
  'from-violet-500 to-indigo-400',
  'from-blue-500 to-cyan-400',
  'from-indigo-500 to-sky-400',
  'from-fuchsia-500 to-violet-400',
  'from-cyan-500 to-emerald-400',
  'from-amber-400 to-orange-400',
];

export function BudgetBreakdown({ totalBudgetLimitInr, budgetBreakdown, budgetSummary }) {
  const items = Array.isArray(budgetBreakdown)
    ? budgetBreakdown.filter((item) => item && typeof item === 'object')
    : [];
  const totalBudget = Number(totalBudgetLimitInr) || 0;
  const totalAllocated = items.reduce(
    (sum, item) => sum + (Number(item.allocatedInr) || 0),
    0
  );
  const remainingAmount = totalBudget - totalAllocated;
  const isOverBudget = remainingAmount < 0;
  const utilizationPct =
    totalBudget > 0 ? Math.round((totalAllocated / totalBudget) * 1000) / 10 : 0;

  const contingencyInr = Number(budgetSummary?.contingencyInr) || 0;
  const contingencyPct =
    totalAllocated > 0
      ? Math.round((contingencyInr / totalAllocated) * 1000) / 10
      : 0;

  let healthLabel = 'Healthy · Within Budget';
  let healthClass =
    'border-emerald-400/35 bg-emerald-500/10 text-emerald-300';
  let HealthIcon = CheckCircle2;

  if (isOverBudget) {
    healthLabel = 'Overspent · Exceeds Limit';
    healthClass = 'border-rose-500/45 bg-rose-500/15 text-rose-300';
    HealthIcon = ShieldAlert;
  } else if (contingencyPct < 5 || remainingAmount === 0 && totalBudget > 0 && contingencyInr === 0) {
    healthLabel = 'Tight · Low Buffer';
    healthClass = 'border-amber-400/35 bg-amber-500/10 text-amber-300';
    HealthIcon = AlertTriangle;
  }

  return (
    <section
      aria-labelledby="budget-heading"
      className="print-card rounded-3xl border border-white/10 bg-slate-900/55 p-6 shadow-[0_20px_50px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:p-8"
    >
      <div className="mb-6 flex flex-col justify-between gap-3 border-b border-white/10 pb-4 sm:flex-row sm:items-center">
        <div>
          <h2
            id="budget-heading"
            className="text-xl font-bold tracking-tight text-white sm:text-2xl"
          >
            INR Budget Breakdown
          </h2>
          <p className="text-sm text-slate-400">
            Category-wise financial allocation, utilization, and reserve health.
          </p>
        </div>

        <span
          className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${healthClass}`}
        >
          <HealthIcon className="h-3.5 w-3.5" />
          {healthLabel}
        </span>
      </div>

      {/* Overspending Warning Banner */}
      {isOverBudget && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-3 rounded-2xl border border-rose-500/45 bg-rose-500/15 p-4 text-sm text-rose-200"
        >
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
          <div>
            <p className="font-bold text-white">
              Budget Overrun Warning: Exceeds Cap by{' '}
              {formatInr(Math.abs(remainingAmount))}
            </p>
            <p className="mt-0.5 text-xs text-rose-200/90">
              Allocated expenses ({formatInr(totalAllocated)}) are{' '}
              {utilizationPct}% of your {formatInr(totalBudget)} budget limit.
              Remaining balance is negative.
            </p>
          </div>
        </div>
      )}

      {/* Top Financial KPIs */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <p className="text-xs font-medium text-slate-400">Total Budget</p>
          <p className="mt-1.5 flex items-center gap-1 text-xl font-extrabold text-white">
            <IndianRupee className="h-4.5 w-4.5 text-indigo-400" />
            {formatInr(totalBudget).replace('₹', '')}
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <p className="text-xs font-medium text-slate-400">
            Total Allocated ({utilizationPct}%)
          </p>
          <p
            className={`mt-1.5 text-xl font-extrabold ${
              isOverBudget ? 'text-rose-300' : 'text-cyan-300'
            }`}
          >
            {formatInr(totalAllocated)}
          </p>
        </div>

        <div
          className={`rounded-2xl border p-4 ${
            isOverBudget
              ? 'border-rose-500/45 bg-rose-500/10'
              : 'border-white/10 bg-white/[0.03]'
          }`}
        >
          <p className="text-xs font-medium text-slate-400">Remaining Amount</p>
          <p
            className={`mt-1.5 text-xl font-extrabold ${
              isOverBudget ? 'text-rose-300' : 'text-emerald-300'
            }`}
          >
            {isOverBudget
              ? `-${formatInr(Math.abs(remainingAmount))}`
              : formatInr(remainingAmount)}
          </p>
          {isOverBudget && (
            <p className="mt-0.5 text-[11px] font-semibold text-rose-300">
              Overspent — adjustment needed
            </p>
          )}
        </div>
      </div>

      {/* Category Rows */}
      {items.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-white/15 p-6 text-center text-sm text-slate-400">
          No budget categories available.
        </p>
      ) : (
        <div className="space-y-4">
          {items.map((item, idx) => {
            const allocated = Number(item.allocatedInr) || 0;
            const sharePct =
              totalAllocated > 0
                ? Math.round((allocated / totalAllocated) * 1000) / 10
                : 0;
            const barWidth = Math.min(100, Math.max(0, sharePct));
            const gradient = isOverBudget && idx === 0
              ? 'from-rose-500 to-orange-400'
              : BAR_GRADIENTS[idx % BAR_GRADIENTS.length];

            return (
              <div
                key={item.id || `${item.category}-${idx}`}
                className="rounded-2xl border border-white/10 bg-white/[0.03] p-4"
              >
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                  <div>
                    <h3 className="text-sm font-bold text-white">
                      {item.category || 'Uncategorized Expense'}
                    </h3>
                    {item.rationale && (
                      <p className="mt-0.5 text-xs text-slate-400">
                        {item.rationale}
                      </p>
                    )}
                  </div>

                  <div className="flex items-baseline gap-3 tabular-nums sm:text-right">
                    <span className="text-base font-extrabold text-white">
                      {formatInr(allocated)}
                    </span>
                    <span className="rounded-md border border-white/10 bg-white/[0.05] px-2 py-0.5 text-xs font-semibold text-cyan-300">
                      {sharePct}%
                    </span>
                  </div>
                </div>

                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r transition-all duration-500 ${gradient}`}
                    style={{ width: `${barWidth}%` }}
                  />
                </div>

                {Number(item.estimatedMarketInr) > 0 && (
                  <p className="mt-2 text-[11px] text-slate-400">
                    Market benchmark: {formatInr(item.estimatedMarketInr)}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
