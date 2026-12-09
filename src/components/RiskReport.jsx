import {
  ShieldCheck,
  AlertTriangle,
  ShieldAlert,
  CheckCircle2,
  Info,
} from 'lucide-react';

const SEVERITY_BADGES = {
  critical: 'border-rose-500/45 bg-rose-500/15 text-rose-300',
  high: 'border-orange-400/45 bg-orange-500/15 text-orange-300',
  medium: 'border-amber-400/40 bg-amber-500/15 text-amber-300',
  low: 'border-sky-400/35 bg-sky-500/15 text-sky-300',
  none: 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300',
};

export function RiskReport({ plan }) {
  if (!plan || !plan.devilsAdvocate || typeof plan.devilsAdvocate !== 'object') {
    return (
      <section
        aria-labelledby="risk-report-heading"
        className="print-card rounded-3xl border border-amber-400/30 bg-slate-900/55 p-6 text-sm text-amber-200 backdrop-blur-xl sm:p-8"
      >
        <h2
          id="risk-report-heading"
          className="text-xl font-bold tracking-tight text-white"
        >
          Devil&apos;s Advocate Risk Report
        </h2>
        <p className="mt-2 text-xs text-amber-200/85">
          Audit report data is missing or malformed. Never treating an unaudited
          plan as approved.
        </p>
      </section>
    );
  }

  const { devilsAdvocate, revisionHistory = [], finalStatus } = plan;
  const currentIssues = Array.isArray(devilsAdvocate.issues)
    ? devilsAdvocate.issues
    : [];
  const recommendations = Array.isArray(devilsAdvocate.recommendations)
    ? devilsAdvocate.recommendations
    : [];
  const correctionsRequired = Array.isArray(devilsAdvocate.correctionsRequired)
    ? devilsAdvocate.correctionsRequired
    : [];

  const isApproved =
    finalStatus === 'approved' && Boolean(devilsAdvocate.approved);

  // Gather issues caught in earlier passes that were resolved in later passes
  const currentCodes = new Set(currentIssues.map((i) => i.code));
  const resolvedIssues = [];
  const seenResolvedCodes = new Set();

  revisionHistory.forEach((entry) => {
    const passIssues = entry?.review?.issues || [];
    passIssues.forEach((issue) => {
      if (!currentCodes.has(issue.code) && !seenResolvedCodes.has(issue.code)) {
        seenResolvedCodes.add(issue.code);
        resolvedIssues.push({
          ...issue,
          resolvedInAttempt: entry.attempt,
        });
      }
    });
  });

  return (
    <section
      aria-labelledby="risk-report-heading"
      className="print-card rounded-3xl border border-white/10 bg-slate-900/55 p-6 shadow-[0_20px_50px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:p-8"
    >
      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-3 border-b border-white/10 pb-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-amber-400/30 bg-amber-500/15 text-amber-300">
            {isApproved ? (
              <ShieldCheck className="h-5 w-5" />
            ) : (
              <ShieldAlert className="h-5 w-5 text-rose-400" />
            )}
          </div>
          <div>
            <h2
              id="risk-report-heading"
              className="text-xl font-bold tracking-tight text-white sm:text-2xl"
            >
              Devil&apos;s Advocate Risk Report
            </h2>
            <p className="text-sm text-slate-400">
              Independent audit of budget limits, schedule overlaps, estimates,
              and event risks.
            </p>
          </div>
        </div>

        <span
          className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${
            isApproved
              ? recommendations.length > 0
                ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-300'
                : 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300'
              : 'border-rose-500/45 bg-rose-500/15 text-rose-300'
          }`}
        >
          {isApproved ? (
            <>
              <CheckCircle2 className="h-3.5 w-3.5" />
              {recommendations.length > 0
                ? 'Approved with Advisory Notes'
                : 'Approved · Zero Blocking Risks'}
            </>
          ) : (
            <>
              <AlertTriangle className="h-3.5 w-3.5" />
              Unresolved Issues · Not Approved
            </>
          )}
        </span>
      </div>

      <div className="space-y-5">
        {/* Unresolved / Current Blocking Issues */}
        {currentIssues.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-rose-300">
              Unresolved Issues ({currentIssues.length})
            </h3>
            {currentIssues.map((issue, idx) => (
              <article
                key={issue.id || `issue-${idx}`}
                className="rounded-2xl border border-rose-500/35 bg-rose-950/25 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-bold text-white">
                    {issue.title}
                  </h4>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase ${
                        SEVERITY_BADGES[issue.severity] || SEVERITY_BADGES.high
                      }`}
                    >
                      {issue.severity}
                    </span>
                    <span className="rounded-full border border-rose-500/40 bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-rose-300">
                      Unresolved
                    </span>
                  </div>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  {issue.details}
                </p>
                {correctionsRequired[idx] && (
                  <p className="mt-2.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs text-amber-200">
                    <strong className="font-semibold">
                      Recommended Correction:
                    </strong>{' '}
                    {correctionsRequired[idx]}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}

        {/* Issues Resolved During Agent Revision Loop */}
        {resolvedIssues.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-300">
              Caught & Resolved During Revision ({resolvedIssues.length})
            </h3>
            {resolvedIssues.map((issue, idx) => (
              <article
                key={`resolved-${issue.id || idx}`}
                className="rounded-2xl border border-emerald-400/25 bg-emerald-950/15 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-bold text-white">
                    {issue.title}
                  </h4>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase ${
                        SEVERITY_BADGES[issue.severity] ||
                        SEVERITY_BADGES.medium
                      }`}
                    >
                      {issue.severity}
                    </span>
                    <span className="rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                      Resolved by Workhorse
                    </span>
                  </div>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  {issue.details}
                </p>
                <p className="mt-2 text-xs text-emerald-300/90">
                  Correction verified in subsequent Devil&apos;s Advocate review
                  pass.
                </p>
              </article>
            ))}
          </div>
        )}

        {/* Domain Risk Advisories & Recommendations */}
        {recommendations.length > 0 && (
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300">
              Event Risk Advisories ({recommendations.length})
            </h3>
            <ul className="space-y-2">
              {recommendations.map((rec, idx) => (
                <li
                  key={`rec-${idx}`}
                  className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs text-slate-300"
                >
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                  <span className="flex-1">{rec}</span>
                  <span className="rounded-full border border-sky-400/30 bg-sky-500/10 px-2 py-0.5 text-[10px] font-semibold text-sky-300">
                    Advisory
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {currentIssues.length === 0 &&
          resolvedIssues.length === 0 &&
          recommendations.length === 0 && (
            <div className="flex items-center gap-3 rounded-2xl border border-emerald-400/25 bg-emerald-500/10 p-4 text-sm text-emerald-200">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
              <span>
                No risk flags or budget/schedule conflicts detected.
              </span>
            </div>
          )}
      </div>
    </section>
  );
}
