import { Plus, Sparkles, ArrowRight, ShieldCheck } from 'lucide-react';

export function WelcomeHero({
  onCreateEvent,
  hasLatestPlan = false,
  onViewLatestPlan,
}) {
  return (
    <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#0F1736]/90 via-[#0B1026]/90 to-[#111536]/90 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:p-8 lg:p-10">
      {/* Decorative ambient glows */}
      <div
        className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-violet-600/25 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-cyan-500/15 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
        <div className="max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/10 px-3.5 py-1 text-xs font-medium text-violet-200">
            <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
            <span>Multi-Agent Event Planning Workspace</span>
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
            Plan smarter.{' '}
            <span className="bg-gradient-to-r from-violet-400 via-indigo-300 to-cyan-300 bg-clip-text text-transparent">
              Celebrate bigger.
            </span>
          </h1>

          <p className="max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Your AI-powered event planning team, working together to make every
            event extraordinary.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onCreateEvent}
              className="group inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-[0_10px_30px_rgba(99,102,241,0.4)] transition-all duration-200 hover:-translate-y-0.5 hover:from-violet-500 hover:to-cyan-500 hover:shadow-[0_14px_35px_rgba(56,189,248,0.35)] active:translate-y-0"
            >
              <Plus className="h-4.5 w-4.5" />
              <span>Create New Event</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </button>

            {hasLatestPlan ? (
              <button
                type="button"
                onClick={onViewLatestPlan}
                className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/35 bg-cyan-500/15 px-4 py-3 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/25 hover:text-white"
              >
                <ShieldCheck className="h-4 w-4 text-cyan-300" />
                <span>View Latest Blueprint</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <div className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-xs font-medium text-slate-300">
                <ShieldCheck className="h-4 w-4 text-cyan-400" />
                <span>3 Specialized AI Roles Ready</span>
              </div>
            )}
          </div>
        </div>

        {/* Right-side compact status glass card */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:w-80 lg:grid-cols-1">
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-md">
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
              Active Pipeline
            </p>
            <p className="mt-1 text-lg font-bold text-white">3-Agent Loop</p>
            <p className="mt-0.5 text-xs text-cyan-300">
              Strategy → Build → Audit
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-md">
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
              Currency Support
            </p>
            <p className="mt-1 text-lg font-bold text-white">INR (₹)</p>
            <p className="mt-0.5 text-xs text-slate-400">
              Validated budget brief
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
