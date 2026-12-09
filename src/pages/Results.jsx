import { ArrowLeft, Printer, Sparkles } from 'lucide-react';
import { EventOverview } from '../components/EventOverview';
import { AgentCollaboration } from '../components/AgentCollaboration';
import { BudgetBreakdown } from '../components/BudgetBreakdown';
import { Schedule } from '../components/Schedule';
import { TaskChecklist } from '../components/TaskChecklist';
import { RiskReport } from '../components/RiskReport';

export function Results({ plan, onBackToOverview, onToggleTask }) {
  if (!plan) {
    return (
      <div className="animate-fade-slide-up rounded-3xl border border-white/10 bg-slate-900/55 p-8 text-center backdrop-blur-xl">
        <Sparkles className="mx-auto h-10 w-10 text-cyan-300" />
        <h1 className="mt-4 text-2xl font-bold text-white">
          No Event Blueprint Selected
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Generate an event blueprint from the Overview or Create Event page
          first.
        </p>
        <button
          type="button"
          onClick={onBackToOverview}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:from-violet-500 hover:to-cyan-500"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Overview</span>
        </button>
      </div>
    );
  }

  const handlePrintBlueprint = () => {
    window.print();
  };

  return (
    <div className="animate-fade-slide-up space-y-6">
      {/* Top Action Bar (hidden on print) */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-white/10 bg-slate-900/60 px-5 py-3.5 backdrop-blur-xl sm:flex-row sm:items-center print:hidden">
        <button
          type="button"
          onClick={onBackToOverview}
          className="inline-flex w-fit items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/10 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Overview</span>
        </button>

        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs text-slate-400">
            Blueprint ID: <code className="text-slate-200">{plan.id}</code>
          </span>
          <button
            type="button"
            onClick={handlePrintBlueprint}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 via-indigo-600 to-cyan-500 px-4 py-2.5 text-sm font-bold text-white shadow-[0_8px_24px_rgba(79,70,229,0.4)] transition hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(34,211,238,0.3)]"
          >
            <Printer className="h-4 w-4" />
            <span>Export Event Blueprint</span>
          </button>
        </div>
      </div>

      {/* Print-Only Brand Header */}
      <div className="hidden border-b border-slate-300 pb-4 print:block">
        <h1 className="text-2xl font-extrabold text-slate-900">
          EventPilot AI — Event Blueprint Export
        </h1>
        <p className="text-xs text-slate-600">
          Generated in {plan.isDemoMode ? 'DEMO MODE' : 'LIVE GEMINI MODE'} ·
          ID: {plan.id}
        </p>
      </div>

      {/* 1. Event Overview */}
      <EventOverview plan={plan} />

      {/* 2. Three-Agent Collaboration Visualization */}
      <AgentCollaboration plan={plan} />

      {/* 3. Financial Budget Breakdown */}
      <BudgetBreakdown
        totalBudgetLimitInr={plan.input?.budgetInr}
        budgetBreakdown={plan.workhorse?.budgetBreakdown}
        budgetSummary={plan.workhorse?.budgetSummary}
      />

      {/* 4. Chronological Schedule */}
      <Schedule schedule={plan.workhorse?.schedule} />

      {/* 5. Interactive Task Checklist */}
      <TaskChecklist
        checklist={plan.workhorse?.checklist}
        onToggleTask={(taskId) => onToggleTask && onToggleTask(plan.id, taskId)}
      />

      {/* 6. Devil's Advocate Risk Report */}
      <RiskReport plan={plan} />
    </div>
  );
}
