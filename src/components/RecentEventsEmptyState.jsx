import {
  CalendarX2,
  Plus,
  CheckCircle2,
  AlertTriangle,
  Calendar,
  IndianRupee,
  Users,
  ArrowRight,
} from 'lucide-react';
import { formatInr } from '../utils/mockData';

export function RecentEventsEmptyState({
  plans = [],
  onCreateEvent,
  onSelectPlan,
}) {
  return (
    <section aria-labelledby="recent-events-heading" className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2
            id="recent-events-heading"
            className="text-xl font-bold tracking-tight text-white sm:text-2xl"
          >
            Recent Events
          </h2>
          <p className="text-sm text-slate-400">
            Generated blueprint runs stored in workspace state for Step 3.
          </p>
        </div>
      </div>

      {plans.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-white/15 bg-slate-900/40 px-6 py-14 text-center backdrop-blur-xl">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-indigo-400/25 bg-indigo-500/10 text-indigo-300 shadow-[0_0_25px_rgba(99,102,241,0.2)]">
            <CalendarX2 className="h-7 w-7" />
          </div>

          <h3 className="mt-4 text-lg font-bold text-white">
            No events planned yet
          </h3>
          <p className="mt-1.5 max-w-md text-sm text-slate-400">
            Configure your event type, date, budget in INR, and guest count
            above to run the three-agent planning workflow.
          </p>

          <button
            type="button"
            onClick={onCreateEvent}
            className="mt-6 inline-flex items-center gap-2 rounded-xl border border-violet-400/35 bg-violet-500/15 px-4 py-2.5 text-sm font-semibold text-violet-200 transition hover:bg-violet-500/25 hover:text-white"
          >
            <Plus className="h-4 w-4" />
            <span>Start Your First Event</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {plans.map((plan) => (
            <article
              key={plan.id}
              className="rounded-2xl border border-white/10 bg-slate-900/55 p-5 backdrop-blur-xl"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-white">
                    {plan.input.eventType}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {plan.isDemoMode ? 'DEMO MODE' : 'LIVE GEMINI'} ·{' '}
                    {plan.revisionCount} revision
                    {plan.revisionCount === 1 ? '' : 's'}
                  </p>
                </div>
                {plan.finalStatus === 'approved' ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                    <CheckCircle2 className="h-3 w-3" />
                    Approved
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                    <AlertTriangle className="h-3 w-3" />
                    Warnings
                  </span>
                )}
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2.5 text-xs">
                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5">
                  <span className="flex items-center gap-1 text-slate-400">
                    <Calendar className="h-3 w-3 text-indigo-400" />
                    Date
                  </span>
                  <p className="mt-0.5 font-semibold text-white">
                    {plan.input.eventDate}
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5">
                  <span className="flex items-center gap-1 text-slate-400">
                    <IndianRupee className="h-3 w-3 text-cyan-400" />
                    Allocated
                  </span>
                  <p className="mt-0.5 font-semibold text-cyan-300">
                    {formatInr(plan.workhorse.budgetSummary.totalAllocatedInr)}
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5">
                  <span className="flex items-center gap-1 text-slate-400">
                    <Users className="h-3 w-3 text-violet-400" />
                    Guests
                  </span>
                  <p className="mt-0.5 font-semibold text-white">
                    {plan.input.guestCount.toLocaleString('en-IN')}
                  </p>
                </div>
              </div>

              {onSelectPlan && (
                <button
                  type="button"
                  onClick={() => onSelectPlan(plan)}
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-indigo-400/30 bg-indigo-500/10 px-3.5 py-2 text-xs font-semibold text-indigo-200 transition hover:bg-indigo-500/20 hover:text-white"
                >
                  <span>Open Full Blueprint</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
