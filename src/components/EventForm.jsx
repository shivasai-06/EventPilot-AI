import { useState, forwardRef } from 'react';
import {
  Calendar,
  IndianRupee,
  Users,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  RotateCcw,
  Tag,
  Info,
  Loader2,
  AlertTriangle,
  Cpu,
} from 'lucide-react';
import { EVENT_TYPES } from '../data/constants';
import {
  formatInr,
  getTodayLocalISO,
  validateEventInput,
} from '../utils/mockData';
import { orchestrateEventPlan } from '../services/eventPlanner';

const INITIAL_FORM = {
  eventType: '',
  eventDate: '',
  budgetInr: '',
  guestCount: '',
};

export const EventForm = forwardRef(function EventForm(
  { onPlanGenerated, onWorkflowProgress },
  ref
) {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [executionMode, setExecutionMode] = useState('demo');
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isProcessing, setIsProcessing] = useState(false);
  const [liveProgress, setLiveProgress] = useState(null);
  const [planResult, setPlanResult] = useState(null);
  const [workflowError, setWorkflowError] = useState(null);

  const todayISO = getTodayLocalISO();
  const formattedBudget = formatInr(formData.budgetInr);

  const updateField = (field, value) => {
    const nextData = { ...formData, [field]: value };
    setFormData(nextData);
    setWorkflowError(null);

    if (touched[field] || errors[field]) {
      const result = validateEventInput(nextData);
      setErrors((prev) => ({ ...prev, [field]: result.errors[field] }));
    }
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const result = validateEventInput(formData);
    setErrors((prev) => ({ ...prev, [field]: result.errors[field] }));
  };

  const runWorkflowWithMode = async (modeOverride = executionMode) => {
    if (isProcessing) return;

    setTouched({
      eventType: true,
      eventDate: true,
      budgetInr: true,
      guestCount: true,
    });

    const validation = validateEventInput(formData);
    setErrors(validation.errors);
    setWorkflowError(null);

    if (!validation.valid) {
      setPlanResult(null);
      return;
    }

    setIsProcessing(true);
    setPlanResult(null);
    setLiveProgress({
      currentAgent: 'MASTERmind',
      stage: 'initializing',
      message:
        modeOverride === 'live'
          ? 'Sending brief to Live Gemini 3-agent backend (/api/plan)...'
          : 'Starting deterministic Demo Mode 3-agent pipeline...',
      activities: [],
    });

    if (onWorkflowProgress) {
      onWorkflowProgress({ isProcessing: true, currentAgent: 'MASTERmind' });
    }

    try {
      const result = await orchestrateEventPlan(validation.normalized, {
        mode: modeOverride,
        stepDelayMs: modeOverride === 'demo' ? 360 : 0,
        onProgress: (progress) => {
          setLiveProgress(progress);
          if (onWorkflowProgress) {
            onWorkflowProgress({
              isProcessing: true,
              currentAgent: progress.currentAgent,
            });
          }
        },
      });

      setPlanResult(result);
      if (onPlanGenerated) {
        onPlanGenerated(result);
      }
    } catch (err) {
      setWorkflowError({
        message: err?.message || 'Unable to complete the planning workflow.',
        isLiveApiError: Boolean(err?.isLiveApiError),
      });
    } finally {
      setIsProcessing(false);
      if (onWorkflowProgress) {
        onWorkflowProgress({ isProcessing: false, currentAgent: null });
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await runWorkflowWithMode(executionMode);
  };

  const handleReset = () => {
    if (isProcessing) return;
    setFormData(INITIAL_FORM);
    setErrors({});
    setTouched({});
    setPlanResult(null);
    setLiveProgress(null);
    setWorkflowError(null);
  };

  const errorCount = Object.values(errors).filter(Boolean).length;
  const activeActivities =
    planResult?.activities || liveProgress?.activities || [];

  return (
    <section
      ref={ref}
      id="event-creation-form"
      aria-labelledby="event-form-heading"
      className="relative overflow-hidden rounded-3xl border border-white/10 bg-slate-900/55 p-6 shadow-[0_20px_50px_rgba(0,0,0,0.4)] backdrop-blur-xl sm:p-8"
    >
      <div className="mb-6 flex flex-col justify-between gap-3 border-b border-white/10 pb-5 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Event Brief Builder</span>
            </div>
            <div
              role="group"
              aria-label="Execution Mode"
              className="inline-flex rounded-full border border-white/10 bg-[#060918]/80 p-0.5 text-[11px] font-semibold"
            >
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => {
                  setExecutionMode('demo');
                  setWorkflowError(null);
                }}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 transition ${
                  executionMode === 'demo'
                    ? 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Cpu className="h-3 w-3" />
                Demo Mode
              </button>
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => {
                  setExecutionMode('live');
                  setWorkflowError(null);
                }}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 transition ${
                  executionMode === 'live'
                    ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-400/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Sparkles className="h-3 w-3" />
                Live Gemini
              </button>
            </div>
          </div>
          <h2
            id="event-form-heading"
            className="mt-1 text-xl font-bold tracking-tight text-white sm:text-2xl"
          >
            Configure Your Event Parameters
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Submit your constraints to run MASTERmind, WORKHORSE, and
            DEVIL&apos;S ADVOCATE.
          </p>
        </div>

        {(formData.eventType ||
          formData.eventDate ||
          formData.budgetInr ||
          formData.guestCount) && (
          <button
            type="button"
            disabled={isProcessing}
            onClick={handleReset}
            className="inline-flex w-fit items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-slate-300 transition hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Form</span>
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {/* 1. Event Type */}
        <div>
          <label className="mb-2.5 flex items-center gap-2 text-sm font-semibold text-slate-200">
            <Tag className="h-4 w-4 text-violet-400" />
            <span>Event Type</span>
            <span className="text-rose-400">*</span>
          </label>

          <div
            role="radiogroup"
            aria-label="Event Type"
            className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6"
          >
            {EVENT_TYPES.map((type) => {
              const selected = formData.eventType === type.value;
              return (
                <button
                  key={type.value}
                  type="button"
                  role="radio"
                  disabled={isProcessing}
                  aria-checked={selected}
                  onClick={() => {
                    setTouched((prev) => ({ ...prev, eventType: true }));
                    updateField('eventType', type.value);
                  }}
                  className={`flex flex-col items-start rounded-xl border p-3 text-left transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-70 ${
                    selected
                      ? 'border-cyan-400/70 bg-gradient-to-br from-violet-600/30 to-cyan-500/20 text-white shadow-[0_0_20px_rgba(56,189,248,0.2)] ring-1 ring-cyan-400/40'
                      : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25 hover:bg-white/[0.06]'
                  }`}
                >
                  <span className="text-sm font-semibold">{type.label}</span>
                  <span className="mt-0.5 text-[11px] text-slate-400">
                    {type.hint}
                  </span>
                </button>
              );
            })}
          </div>

          {errors.eventType && (
            <p
              role="alert"
              className="mt-2 flex items-center gap-1.5 text-xs font-medium text-rose-400"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{errors.eventType}</span>
            </p>
          )}
        </div>

        {/* 2, 3, 4: Date, Budget, Guests */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {/* Event Date */}
          <div>
            <label
              htmlFor="event-date"
              className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-200"
            >
              <Calendar className="h-4 w-4 text-indigo-400" />
              <span>Event Date</span>
              <span className="text-rose-400">*</span>
            </label>
            <input
              id="event-date"
              name="eventDate"
              type="date"
              min={todayISO}
              disabled={isProcessing}
              value={formData.eventDate}
              onChange={(e) => updateField('eventDate', e.target.value)}
              onBlur={() => handleBlur('eventDate')}
              aria-invalid={Boolean(errors.eventDate)}
              className={`w-full rounded-xl border bg-[#060918]/80 px-4 py-3 text-sm text-white [color-scheme:dark] outline-none transition disabled:opacity-60 ${
                errors.eventDate
                  ? 'border-rose-500/70 focus:border-rose-400 focus:ring-2 focus:ring-rose-500/25'
                  : 'border-white/10 focus:border-cyan-400/70 focus:ring-2 focus:ring-cyan-400/20'
              }`}
            />
            {errors.eventDate ? (
              <p
                role="alert"
                className="mt-2 flex items-center gap-1.5 text-xs font-medium text-rose-400"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{errors.eventDate}</span>
              </p>
            ) : (
              <p className="mt-1.5 text-xs text-slate-500">
                Select today or an upcoming date.
              </p>
            )}
          </div>

          {/* Total Budget in INR */}
          <div>
            <label
              htmlFor="event-budget"
              className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-200"
            >
              <IndianRupee className="h-4 w-4 text-cyan-400" />
              <span>Total Budget (INR)</span>
              <span className="text-rose-400">*</span>
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-sm font-semibold text-slate-400">
                ₹
              </span>
              <input
                id="event-budget"
                name="budgetInr"
                type="number"
                min="1000"
                step="500"
                disabled={isProcessing}
                placeholder="e.g. 250000"
                value={formData.budgetInr}
                onChange={(e) => updateField('budgetInr', e.target.value)}
                onBlur={() => handleBlur('budgetInr')}
                aria-invalid={Boolean(errors.budgetInr)}
                className={`w-full rounded-xl border bg-[#060918]/80 py-3 pr-4 pl-8 text-sm text-white placeholder:text-slate-500 outline-none transition disabled:opacity-60 ${
                  errors.budgetInr
                    ? 'border-rose-500/70 focus:border-rose-400 focus:ring-2 focus:ring-rose-500/25'
                    : 'border-white/10 focus:border-cyan-400/70 focus:ring-2 focus:ring-cyan-400/20'
                }`}
              />
            </div>
            {errors.budgetInr ? (
              <p
                role="alert"
                className="mt-2 flex items-center gap-1.5 text-xs font-medium text-rose-400"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{errors.budgetInr}</span>
              </p>
            ) : (
              <p className="mt-1.5 text-xs text-slate-500">
                {formData.budgetInr && Number(formData.budgetInr) > 0
                  ? `Formatted: ${formattedBudget}`
                  : 'Enter total allocated budget in ₹ (min ₹1,000).'}
              </p>
            )}
          </div>

          {/* Number of Guests */}
          <div>
            <label
              htmlFor="event-guests"
              className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-200"
            >
              <Users className="h-4 w-4 text-violet-400" />
              <span>Number of Guests</span>
              <span className="text-rose-400">*</span>
            </label>
            <input
              id="event-guests"
              name="guestCount"
              type="number"
              min="1"
              step="1"
              disabled={isProcessing}
              placeholder="e.g. 250"
              value={formData.guestCount}
              onChange={(e) => updateField('guestCount', e.target.value)}
              onBlur={() => handleBlur('guestCount')}
              aria-invalid={Boolean(errors.guestCount)}
              className={`w-full rounded-xl border bg-[#060918]/80 px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none transition disabled:opacity-60 ${
                errors.guestCount
                  ? 'border-rose-500/70 focus:border-rose-400 focus:ring-2 focus:ring-rose-500/25'
                  : 'border-white/10 focus:border-cyan-400/70 focus:ring-2 focus:ring-cyan-400/20'
              }`}
            />
            {errors.guestCount ? (
              <p
                role="alert"
                className="mt-2 flex items-center gap-1.5 text-xs font-medium text-rose-400"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{errors.guestCount}</span>
              </p>
            ) : (
              <p className="mt-1.5 text-xs text-slate-500">
                Estimated total attendees.
              </p>
            )}
          </div>
        </div>

        {/* Summary validation banner */}
        {errorCount > 0 && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
            <div>
              <p className="font-semibold">
                Please fix {errorCount} {errorCount === 1 ? 'field' : 'fields'}{' '}
                before continuing
              </p>
              <p className="mt-0.5 text-xs text-rose-300/80">
                All four event parameters are required and must pass validation.
              </p>
            </div>
          </div>
        )}

        {/* Workflow runtime error */}
        {workflowError && (
          <div
            role="alert"
            className="flex flex-col justify-between gap-3 rounded-2xl border border-rose-500/35 bg-rose-500/10 p-4 text-sm text-rose-200 sm:flex-row sm:items-center"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
              <div>
                <p className="font-semibold">
                  {workflowError.isLiveApiError
                    ? 'Live Gemini Service Unavailable'
                    : 'Workflow Execution Error'}
                </p>
                <p className="mt-0.5 text-xs text-rose-200/90">
                  {workflowError.message}
                </p>
              </div>
            </div>

            {workflowError.isLiveApiError && (
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => {
                  setExecutionMode('demo');
                  runWorkflowWithMode('demo');
                }}
                className="shrink-0 rounded-xl border border-amber-400/40 bg-amber-500/15 px-3.5 py-2 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/25 hover:text-white"
              >
                Switch to Demo Mode &amp; Generate
              </button>
            )}
          </div>
        )}

        {/* Submit row */}
        <div className="flex flex-col items-stretch justify-between gap-4 border-t border-white/10 pt-5 sm:flex-row sm:items-center">
          <p className="flex items-center gap-2 text-xs text-slate-400">
            <Info className="h-4 w-4 shrink-0 text-indigo-400" />
            <span>
              {executionMode === 'live'
                ? 'Executes 3-agent Live Gemini workflow via /api/plan.'
                : 'Runs deterministic local Demo Mode agents (Gemini API key not required).'}
            </span>
          </p>

          <button
            type="submit"
            disabled={isProcessing}
            className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-violet-600 via-indigo-600 to-cyan-500 px-6 py-3.5 text-sm font-bold text-white shadow-[0_10px_30px_rgba(79,70,229,0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_38px_rgba(34,211,238,0.35)] active:translate-y-0 disabled:cursor-wait disabled:opacity-75 disabled:hover:translate-y-0"
          >
            {isProcessing ? (
              <>
                <Loader2 className="h-4.5 w-4.5 animate-spin" />
                <span>
                  Running {liveProgress?.currentAgent || 'Agents'}...
                </span>
              </>
            ) : (
              <>
                <Sparkles className="h-4.5 w-4.5" />
                <span>Generate Event Blueprint</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Live Processing & Activity Feed */}
      {(isProcessing || planResult) && (
        <div
          role="status"
          className="animate-fade-slide-up mt-6 space-y-4 rounded-2xl border border-white/10 bg-[#060918]/80 p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
            <div className="flex items-center gap-2.5">
              {isProcessing ? (
                <Loader2 className="h-4.5 w-4.5 animate-spin text-cyan-300" />
              ) : planResult?.finalStatus === 'approved' ? (
                <CheckCircle2 className="h-4.5 w-4.5 text-emerald-400" />
              ) : (
                <AlertTriangle className="h-4.5 w-4.5 text-amber-400" />
              )}
              <h3 className="text-sm font-bold text-white">
                {isProcessing
                  ? `Active Stage: ${liveProgress?.currentAgent || 'Orchestrator'}`
                  : planResult?.finalStatus === 'approved'
                    ? 'Three-Agent Blueprint Ready (Approved)'
                    : 'Three-Agent Blueprint Ready (Unresolved Warnings)'}
              </h3>
            </div>

            <span className="rounded-full border border-amber-400/30 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-200">
              {executionMode === 'live'
                ? 'LIVE GEMINI · Server Execution'
                : 'DEMO MODE · Local Execution'}
            </span>
          </div>

          {/* Agent Activity Timeline */}
          <ul className="space-y-2">
            {activeActivities.map((act) => (
              <li
                key={act.id}
                className="flex items-start gap-2.5 text-xs text-slate-300"
              >
                <span
                  className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                    act.status === 'warning'
                      ? 'bg-amber-400'
                      : act.status === 'in_progress'
                        ? 'animate-pulse bg-cyan-400'
                        : 'bg-emerald-400'
                  }`}
                />
                <span>
                  <strong className="font-semibold text-white">
                    {act.agent}:
                  </strong>{' '}
                  {act.message}
                </span>
              </li>
            ))}
          </ul>

          {/* Compact Step 2 Output Summary (Full results UI arrives in Step 3) */}
          {planResult && !isProcessing && (
            <div className="space-y-3 border-t border-white/10 pt-4">
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
                  <p className="text-[11px] text-slate-400">Allocated Spend</p>
                  <p className="text-xs font-semibold text-cyan-300">
                    {formatInr(planResult.workhorse.budgetSummary.totalAllocatedInr)}
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
                  <p className="text-[11px] text-slate-400">Revisions Used</p>
                  <p className="text-xs font-semibold text-white">
                    {planResult.revisionCount} / {planResult.maxRevisionsAllowed}
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
                  <p className="text-[11px] text-slate-400">Schedule Slots</p>
                  <p className="text-xs font-semibold text-white">
                    {planResult.workhorse.schedule.length} blocks
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
                  <p className="text-[11px] text-slate-400">Checklist Tasks</p>
                  <p className="text-xs font-semibold text-white">
                    {planResult.workhorse.checklist.length} tasks
                  </p>
                </div>
              </div>

              {planResult.unresolvedWarnings.length > 0 && (
                <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 text-xs text-amber-200">
                  <p className="font-semibold">
                    Unresolved Warnings Reported by DEVIL&apos;S ADVOCATE:
                  </p>
                  <ul className="mt-1 list-disc space-y-1 pl-4">
                    {planResult.unresolvedWarnings.map((w) => (
                      <li key={w.id}>{w.details}</li>
                    ))}
                  </ul>
                </div>
              )}

              <p className="text-xs text-slate-400">
                Blueprint data is stored in application state (no real Gemini
                API call occurred). The full interactive results dashboard will
                be built in Step 3.
              </p>
            </div>
          )}
        </div>
      )}
    </section>
  );
});
