import {
  FolderKanban,
  Plus,
  CheckCircle2,
  AlertTriangle,
  IndianRupee,
  Users,
  Calendar,
  ArrowRight,
} from 'lucide-react';
import { formatInr } from '../utils/mockData';

export function MyPlansView({ plans = [], onGoToCreate, onSelectPlan }) {
  return (
    <div className="animate-fade-slide-up space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-white/10 bg-slate-900/55 p-6 backdrop-blur-xl sm:flex-row sm:items-center sm:p-8">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            My Event Plans
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Generated multi-agent blueprints stored in workspace state for Step
            3 visualization.
          </p>
        </div>

        <button
          type="button"
          onClick={onGoToCreate}
          className="inline-flex w-fit items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:from-violet-500 hover:to-cyan-500"
        >
          <Plus className="h-4 w-4" />
          <span>Create New Event</span>
        </button>
      </div>

      {plans.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-white/15 bg-slate-900/40 px-6 py-16 text-center backdrop-blur-xl">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-400/25 bg-cyan-500/10 text-cyan-300">
            <FolderKanban className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-white">
            No saved event plans yet
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-slate-400">
            Generate your first event blueprint using the three-agent workflow
            to see it listed here.
          </p>
          <button
            type="button"
            onClick={onGoToCreate}
            className="mt-6 inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            <Plus className="h-4 w-4" />
            <span>Create Event Blueprint</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {plans.map((plan) => (
            <article
              key={plan.id}
              className="rounded-2xl border border-white/10 bg-slate-900/60 p-6 backdrop-blur-xl"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-white">
                    {plan.input.eventType}
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {plan.isDemoMode ? 'DEMO MODE' : 'LIVE GEMINI'} ·{' '}
                    {plan.revisionCount} revision
                    {plan.revisionCount === 1 ? '' : 's'}
                  </p>
                </div>
                {plan.finalStatus === 'approved' ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
                    <CheckCircle2 className="h-3 w-3" />
                    Approved
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-300">
                    <AlertTriangle className="h-3 w-3" />
                    Unresolved Warnings
                  </span>
                )}
              </div>

              <div className="mt-5 grid grid-cols-3 gap-3 text-xs">
                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                  <span className="flex items-center gap-1 text-slate-400">
                    <Calendar className="h-3.5 w-3.5 text-indigo-400" />
                    Date
                  </span>
                  <p className="mt-1 font-semibold text-white">
                    {plan.input.eventDate}
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                  <span className="flex items-center gap-1 text-slate-400">
                    <IndianRupee className="h-3.5 w-3.5 text-cyan-400" />
                    Allocated
                  </span>
                  <p className="mt-1 font-semibold text-cyan-300">
                    {formatInr(plan.workhorse.budgetSummary.totalAllocatedInr)}
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                  <span className="flex items-center gap-1 text-slate-400">
                    <Users className="h-3.5 w-3.5 text-violet-400" />
                    Guests
                  </span>
                  <p className="mt-1 font-semibold text-white">
                    {plan.input.guestCount.toLocaleString('en-IN')}
                  </p>
                </div>
              </div>

              {onSelectPlan && (
                <button
                  type="button"
                  onClick={() => onSelectPlan(plan)}
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-400/30 bg-cyan-500/10 px-4 py-2.5 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/20 hover:text-white"
                >
                  <span>Open Full Blueprint</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
