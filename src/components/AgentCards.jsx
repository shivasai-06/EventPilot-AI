import { Brain, Settings, ShieldCheck, CheckCircle2, Loader2 } from 'lucide-react';
import { AGENT_PROFILES } from '../data/constants';

const AGENT_ICONS = {
  Brain,
  Settings,
  ShieldCheck,
};

export function AgentCards({ activeAgent = null, isProcessing = false, lastPlan = null }) {
  return (
    <section aria-labelledby="ai-team-heading" className="space-y-4">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            id="ai-team-heading"
            className="text-xl font-bold tracking-tight text-white sm:text-2xl"
          >
            Your AI Event Planning Team
          </h2>
          <p className="text-sm text-slate-400">
            Three specialized agents collaborate sequentially to craft, build,
            and stress-test every blueprint.
          </p>
        </div>
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-200">
          <span
            className={`h-2 w-2 rounded-full ${
              isProcessing ? 'animate-pulse bg-cyan-300' : 'bg-cyan-400'
            }`}
          />
          {isProcessing
            ? `Running: ${activeAgent || 'Orchestrator'}`
            : 'Demo Mode Engine · Active'}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {AGENT_PROFILES.map((agent) => {
          const Icon = AGENT_ICONS[agent.iconName] || Brain;
          const { theme } = agent;
          const isCurrent = isProcessing && activeAgent === agent.name;

          return (
            <article
              key={agent.id}
              className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border p-6 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 shadow-[0_12px_36px_rgba(0,0,0,0.35)] ${
                theme.cardBorder
              } ${theme.cardBg} ${
                isCurrent ? 'ring-2 ring-cyan-400/60 -translate-y-1' : ''
              }`}
            >
              {/* Top gradient accent bar */}
              <div
                className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${theme.accentBar}`}
                aria-hidden="true"
              />

              {/* Subtle ambient corner glow */}
              <div
                className={`pointer-events-none absolute -top-12 -right-12 h-32 w-32 rounded-full blur-2xl transition-opacity duration-300 group-hover:opacity-100 opacity-70 ${theme.glow}`}
                aria-hidden="true"
              />

              <div className="relative space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl border transition-transform duration-300 group-hover:scale-105 ${theme.iconWrapper}`}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <span
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold tracking-wide ${theme.badgeClass}`}
                  >
                    {agent.badge}
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-extrabold tracking-tight text-white">
                    {agent.name}
                  </h3>
                  <p className="text-xs font-medium text-slate-400">
                    {agent.role}
                  </p>
                </div>

                <p className="text-sm leading-relaxed text-slate-300">
                  {agent.description}
                </p>
              </div>

              <div className="relative mt-6 border-t border-white/10 pt-4">
                <ul className="space-y-2">
                  {agent.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2 text-xs text-slate-300"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 flex items-center justify-between text-[11px] font-medium text-slate-400">
                  {isCurrent ? (
                    <span className="inline-flex items-center gap-1.5 text-cyan-300">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Processing current stage...
                    </span>
                  ) : lastPlan ? (
                    <span className="inline-flex items-center gap-1.5 text-emerald-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      Completed (Demo Mode)
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5">
                      <span className={`h-1.5 w-1.5 rounded-full ${theme.dotColor}`} />
                      Ready · Demo Mode
                    </span>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
