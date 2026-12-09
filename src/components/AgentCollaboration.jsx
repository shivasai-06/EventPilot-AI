import {
  Brain,
  Settings,
  ShieldCheck,
  ArrowRight,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Activity,
} from 'lucide-react';

export function AgentCollaboration({ plan }) {
  if (!plan || !plan.mastermind || !plan.workhorse || !plan.devilsAdvocate) {
    return (
      <section
        aria-labelledby="collaboration-heading"
        className="print-card rounded-3xl border border-amber-400/30 bg-slate-900/55 p-6 text-sm text-amber-200 backdrop-blur-xl sm:p-8"
      >
        <h2
          id="collaboration-heading"
          className="text-xl font-bold tracking-tight text-white"
        >
          Three-Agent Collaboration Trace
        </h2>
        <p className="mt-2 text-xs text-amber-200/85">
          One or more agent outputs are missing or malformed for this blueprint.
        </p>
      </section>
    );
  }

  const {
    mastermind,
    workhorse,
    devilsAdvocate,
    revisionCount = 0,
    revisionHistory = [],
    activities = [],
    finalStatus,
  } = plan;

  const isApproved =
    finalStatus === 'approved' && Boolean(devilsAdvocate.approved);

  return (
    <section
      aria-labelledby="collaboration-heading"
      className="print-card space-y-6 rounded-3xl border border-white/10 bg-slate-900/55 p-6 shadow-[0_20px_50px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:p-8"
    >
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 border-b border-white/10 pb-4 sm:flex-row sm:items-center">
        <div>
          <h2
            id="collaboration-heading"
            className="text-xl font-bold tracking-tight text-white sm:text-2xl"
          >
            Three-Agent Collaboration Trace
          </h2>
          <p className="text-sm text-slate-400">
            Actual sequential handoffs, revisions, and audit decisions from this
            run.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-200">
            <RefreshCw className="h-3.5 w-3.5" />
            Revisions Executed: {revisionCount}
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
              isApproved
                ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-300'
                : 'border-amber-400/35 bg-amber-500/10 text-amber-300'
            }`}
          >
            {isApproved ? 'Final: Approved' : 'Final: Unresolved Warnings'}
          </span>
        </div>
      </div>

      {/* Three Agent Summary Columns */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* MASTERmind */}
        <article className="rounded-2xl border border-violet-500/30 bg-gradient-to-br from-violet-950/45 to-slate-950/75 p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-violet-400/30 bg-violet-500/15 text-violet-300">
                <Brain className="h-4.5 w-4.5" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-white">
                  MASTERmind
                </h3>
                <p className="text-[11px] text-violet-300">
                  Planning Status: Completed
                </p>
              </div>
            </div>
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </div>

          <div className="mt-4 space-y-2.5 text-xs">
            <p className="font-semibold text-slate-200">
              Objectives ({mastermind.objectives?.length || 0}) & Subtasks (
              {mastermind.subtasks?.length || 0})
            </p>
            <ul className="space-y-1.5 text-slate-300">
              {(mastermind.objectives || []).slice(0, 3).map((obj) => (
                <li key={obj.id} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-400" />
                  <span>{obj.title}</span>
                </li>
              ))}
            </ul>
            <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-[11px] text-slate-400">
              Assigned {(mastermind.subtasks || []).length} categorized
              workstreams to WORKHORSE.
            </div>
          </div>
        </article>

        {/* WORKHORSE */}
        <article className="rounded-2xl border border-sky-500/30 bg-gradient-to-br from-sky-950/45 to-slate-950/75 p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-400/30 bg-sky-500/15 text-cyan-300">
                <Settings className="h-4.5 w-4.5" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-white">WORKHORSE</h3>
                <p className="text-[11px] text-cyan-300">
                  Status:{' '}
                  {workhorse.isRevision
                    ? `Revised (Pass ${workhorse.attempt})`
                    : 'Executed (Pass 1)'}
                </p>
              </div>
            </div>
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </div>

          <div className="mt-4 space-y-2 text-xs text-slate-300">
            <div className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2">
              <span>Schedule generation</span>
              <strong className="text-white">
                {workhorse.schedule?.length || 0} blocks
              </strong>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2">
              <span>Budget generation</span>
              <strong className="text-cyan-300">
                {workhorse.budgetBreakdown?.length || 0} categories
              </strong>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2">
              <span>Checklist generation</span>
              <strong className="text-white">
                {workhorse.checklist?.length || 0} tasks
              </strong>
            </div>
          </div>
        </article>

        {/* DEVIL'S ADVOCATE */}
        <article className="rounded-2xl border border-amber-500/30 bg-gradient-to-br from-rose-950/35 to-slate-950/75 p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-amber-400/30 bg-amber-500/15 text-amber-300">
                <ShieldCheck className="h-4.5 w-4.5" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-white">
                  DEVIL&apos;S ADVOCATE
                </h3>
                <p className="text-[11px] text-amber-300">
                  Final Review: {isApproved ? 'Approved' : 'Issues Remain'}
                </p>
              </div>
            </div>
            {isApproved ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-amber-400" />
            )}
          </div>

          <div className="mt-4 space-y-2 text-xs text-slate-300">
            <div className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2">
              <span>Current blocking issues</span>
              <strong
                className={
                  (devilsAdvocate.issues?.length || 0) > 0
                    ? 'text-rose-300'
                    : 'text-emerald-300'
                }
              >
                {devilsAdvocate.issues?.length || 0}
              </strong>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2">
              <span>Corrections requested</span>
              <strong className="text-white">
                {revisionHistory.reduce(
                  (sum, h) => sum + (h.review?.correctionsRequired?.length || 0),
                  0
                )}
              </strong>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2">
              <span>Final approval status</span>
              <strong
                className={isApproved ? 'text-emerald-300' : 'text-amber-300'}
              >
                {isApproved ? 'Approved' : 'Not Approved'}
              </strong>
            </div>
          </div>
        </article>
      </div>

      {/* Revision Loop Flow Visualization */}
      <div className="rounded-2xl border border-white/10 bg-[#060918]/75 p-5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-300">
          {revisionCount > 0
            ? `Revision Feedback Loop Executed (${revisionCount} Correction Cycle${revisionCount > 1 ? 's' : ''})`
            : 'Single-Pass Pipeline Execution (Zero Revisions Needed)'}
        </h3>

        {revisionCount > 0 ? (
          <div className="mt-4 space-y-4">
            {/* Visual pipeline chain */}
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="rounded-lg border border-sky-400/35 bg-sky-500/15 px-3 py-1.5 text-cyan-200">
                WORKHORSE (Draft 1)
              </span>
              <ArrowRight className="h-4 w-4 text-slate-500" />
              <span className="rounded-lg border border-rose-400/35 bg-rose-500/15 px-3 py-1.5 text-rose-200">
                DEVIL&apos;S ADVOCATE (Rejected)
              </span>
              <ArrowRight className="h-4 w-4 text-slate-500" />
              <span className="rounded-lg border border-amber-400/35 bg-amber-500/15 px-3 py-1.5 text-amber-200">
                CORRECTION
              </span>
              <ArrowRight className="h-4 w-4 text-slate-500" />
              <span className="rounded-lg border border-sky-400/35 bg-sky-500/15 px-3 py-1.5 text-cyan-200">
                WORKHORSE (Revised)
              </span>
              <ArrowRight className="h-4 w-4 text-slate-500" />
              <span
                className={`rounded-lg border px-3 py-1.5 ${
                  isApproved
                    ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200'
                    : 'border-amber-400/35 bg-amber-500/15 text-amber-200'
                }`}
              >
                RE-REVIEW ({isApproved ? 'Approved' : 'Warnings Remain'})
              </span>
            </div>

            {/* Pass-by-pass audit breakdown */}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {revisionHistory.map((step) => (
                <div
                  key={`pass-${step.attempt}`}
                  className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-white">
                      Pass {step.attempt}
                    </span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                        step.review?.approved
                          ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300'
                          : 'border-rose-400/35 bg-rose-500/15 text-rose-300'
                      }`}
                    >
                      {step.review?.approved ? 'Approved' : 'Rejected'}
                    </span>
                  </div>

                  {step.appliedCorrections?.length > 0 && (
                    <p className="mt-2 text-cyan-200/90">
                      <strong>Corrections Applied:</strong>{' '}
                      {step.appliedCorrections.join(' ')}
                    </p>
                  )}

                  {step.review?.issues?.length > 0 ? (
                    <ul className="mt-2 list-disc space-y-1 pl-4 text-rose-200/90">
                      {step.review.issues.map((iss) => (
                        <li key={iss.id}>{iss.title}: {iss.details}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-emerald-300/90">
                      All budget, schedule, and checklist checks passed.
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="rounded-lg border border-violet-400/35 bg-violet-500/15 px-3 py-1.5 text-violet-200">
              MASTERmind
            </span>
            <ArrowRight className="h-4 w-4 text-slate-500" />
            <span className="rounded-lg border border-sky-400/35 bg-sky-500/15 px-3 py-1.5 text-cyan-200">
              WORKHORSE
            </span>
            <ArrowRight className="h-4 w-4 text-slate-500" />
            <span className="rounded-lg border border-emerald-400/35 bg-emerald-500/15 px-3 py-1.5 text-emerald-200">
              DEVIL&apos;S ADVOCATE (Approved Pass 1)
            </span>
          </div>
        )}
      </div>

      {/* Actual Workflow Activity Log */}
      {activities.length > 0 && (
        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
          <h3 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
            <Activity className="h-3.5 w-3.5 text-cyan-400" />
            Workflow Activity Log
          </h3>
          <ul className="space-y-2">
            {activities.map((act) => (
              <li
                key={act.id}
                className="flex items-start gap-2.5 text-xs text-slate-300"
              >
                <span
                  className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                    act.status === 'warning'
                      ? 'bg-amber-400'
                      : 'bg-emerald-400'
                  }`}
                />
                <span>
                  <strong className="text-white">{act.agent}:</strong>{' '}
                  {act.message}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
