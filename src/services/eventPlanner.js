import {
  EVENT_DOMAIN_PROFILES,
  formatInr,
  formatTimeRange,
  validateEventInput,
} from '../utils/mockData.js';

const MAX_REVISION_ATTEMPTS = 2;
const BACKEND_WORKFLOW_BUDGET_MS = 280000; // Fits within Vercel Fluid Compute 300s maxDuration
const DEFAULT_LIVE_WORKFLOW_TIMEOUT_MS = BACKEND_WORKFLOW_BUDGET_MS + 10000;

function computeLeadTimeDays(eventDateStr) {
  const now = new Date();
  const todayMidnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );
  const [year, month, day] = eventDateStr.split('-').map(Number);
  const targetMidnight = new Date(year, month - 1, day);
  const diffMs = targetMidnight.getTime() - todayMidnight.getTime();
  return Math.max(0, Math.round(diffMs / (1000 * 60 * 60 * 24)));
}

function getScaleTier(guestCount) {
  if (guestCount < 50) return 'Intimate (< 50 guests)';
  if (guestCount <= 200) return 'Mid-Scale (50–200 guests)';
  if (guestCount <= 600) return 'Large-Scale (201–600 guests)';
  return 'Mega-Scale (600+ guests)';
}

function wait(ms) {
  if (!ms || ms <= 0) return Promise.resolve();
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * AGENT 1: MASTERmind
 * Analyzes requirements, sets priorities, decomposes into subtasks,
 * identifies budget/schedule constraints, and produces instructions for Workhorse.
 */
export function runMastermindAgent(eventInput) {
  const validation = validateEventInput(eventInput);
  if (!validation.valid) {
    const firstMsg = Object.values(validation.errors)[0] || 'Invalid event input.';
    const err = new Error(firstMsg);
    err.validationErrors = validation.errors;
    throw err;
  }

  const { eventType, eventDate, budgetInr, guestCount } = validation.normalized;
  const profile =
    EVENT_DOMAIN_PROFILES[eventType] || EVENT_DOMAIN_PROFILES.Other;

  const leadTimeDays = computeLeadTimeDays(eventDate);
  const perGuestBudgetInr = Math.round(budgetInr / guestCount);
  const scaleTier = getScaleTier(guestCount);
  const tightBudget = perGuestBudgetInr < profile.recommendedMinPerGuestInr;
  const severelyUnderfunded = perGuestBudgetInr < profile.hardFloorPerGuestInr;
  const tightTimeline = leadTimeDays <= 14;

  const contingencyReservePct = tightBudget ? 8 : 10;
  const scheduleStartMinutes = profile.defaultStartMinutes;
  const lastTemplate =
    profile.scheduleTemplates[profile.scheduleTemplates.length - 1];
  const scheduleEndMinutes =
    scheduleStartMinutes + lastTemplate.offsetMin + lastTemplate.durationMin;

  const objectives = [
    {
      id: 'obj-1',
      title: `Deliver a ${profile.summaryTone} for ${guestCount.toLocaleString('en-IN')} guests`,
      priority: 'critical',
      rationale: `Calibrated for ${scaleTier} ${eventType} execution on ${eventDate}.`,
    },
    {
      id: 'obj-2',
      title: `Enforce strict ${formatInr(budgetInr)} INR budget ceiling (${formatInr(perGuestBudgetInr)}/guest)`,
      priority: 'critical',
      rationale: tightBudget
        ? `Per-guest budget is below the ${formatInr(profile.recommendedMinPerGuestInr)} market benchmark; prioritize essentials and trim non-critical decor/extras.`
        : 'Healthy per-guest margin allows balanced allocation plus full contingency reserve.',
    },
    {
      id: 'obj-3',
      title: 'Maintain zero-overlap operational run-of-show',
      priority: 'high',
      rationale:
        guestCount >= 200
          ? 'Large guest flow requires explicit buffer between technical setup and check-in.'
          : 'Sequential setup, program blocks, and teardown prevent vendor bottlenecks.',
    },
    {
      id: 'obj-4',
      title: tightTimeline
        ? `Execute rapid-turnaround vendor lock (${leadTimeDays} days remaining)`
        : `Stage milestone lock-ins across ${leadTimeDays}-day runway`,
      priority: tightTimeline ? 'critical' : 'medium',
      rationale: tightTimeline
        ? 'Short lead time increases vendor surge pricing and permit approval risk.'
        : 'Standard lead time supports competitive vendor quotes and rehearsals.',
    },
  ];

  const subtasks = profile.budgetCategories.map((cat, index) => {
    const priority =
      !cat.flexible || index === 0
        ? 'critical'
        : index <= 2
          ? 'high'
          : 'medium';

    return {
      id: `subtask-${cat.id}`,
      title: `Plan & cost ${cat.category}`,
      category: cat.category,
      priority,
      targetAllocationPct: Math.round(cat.weight * 100),
      flexible: cat.flexible,
      ownerHint:
        profile.scheduleTemplates[index % profile.scheduleTemplates.length]
          ?.owner || 'Operations Lead',
    };
  });

  const priorityLevels = subtasks.reduce(
    (acc, task) => {
      acc[task.priority] = (acc[task.priority] || 0) + 1;
      return acc;
    },
    { critical: 0, high: 0, medium: 0 }
  );

  const constraintNotes = [];
  if (tightBudget) {
    constraintNotes.push(
      `Tight per-guest budget (${formatInr(perGuestBudgetInr)} vs recommended ${formatInr(profile.recommendedMinPerGuestInr)}). Avoid unbudgeted AV/decor inflation.`
    );
  }
  if (severelyUnderfunded) {
    constraintNotes.push(
      `CRITICAL: ${formatInr(perGuestBudgetInr)}/guest is below the ${formatInr(profile.hardFloorPerGuestInr)} minimum viable floor for ${eventType}.`
    );
  }
  if (tightTimeline) {
    constraintNotes.push(
      `Compressed ${leadTimeDays}-day timeline: prioritize fast-turnaround permits and single-vendor bundles.`
    );
  }
  if (guestCount >= 250) {
    constraintNotes.push(
      `High crowd volume (${guestCount.toLocaleString('en-IN')} guests): separate soundcheck/rigging from guest arrival.`
    );
  }
  if (constraintNotes.length === 0) {
    constraintNotes.push(
      'Standard budget and timeline parameters; maintain full contingency reserve and zero schedule overlaps.'
    );
  }

  const workhorseInstructions = [
    `Allocate total INR budget across ${profile.budgetCategories.length} categories without exceeding ${formatInr(budgetInr)}.`,
    `Reserve at least ${contingencyReservePct}% (or minimum 5% under tight budget) for Contingency Reserve.`,
    `Build a sequential run-of-show starting at ${formatTimeRange(scheduleStartMinutes, scheduleStartMinutes + 30).split(' – ')[0]} with zero overlapping time windows.`,
    `Scale catering, seating, and registration capacity for ${guestCount.toLocaleString('en-IN')} guests.`,
    `Include all mandatory ${eventType} permits, safety checks, and contingency tasks in the checklist.`,
  ];

  return {
    agent: 'MASTERmind',
    strategySummary: `${scaleTier} ${eventType} blueprint targeting ${formatInr(budgetInr)} total spend (${formatInr(perGuestBudgetInr)}/guest) across ${leadTimeDays} days of preparation.`,
    scaleTier,
    perGuestBudgetInr,
    leadTimeDays,
    objectives,
    subtasks,
    constraints: {
      maxBudgetInr: budgetInr,
      contingencyReservePct,
      scheduleStartTime: formatTimeRange(
        scheduleStartMinutes,
        scheduleStartMinutes + 60
      ).split(' – ')[0],
      scheduleEndTime: formatTimeRange(
        scheduleEndMinutes - 60,
        scheduleEndMinutes
      ).split(' – ')[1],
      tightBudget,
      severelyUnderfunded,
      tightTimeline,
      recommendedMinPerGuestInr: profile.recommendedMinPerGuestInr,
      hardFloorPerGuestInr: profile.hardFloorPerGuestInr,
      notes: constraintNotes,
    },
    priorityLevels,
    workhorseInstructions,
  };
}

function buildBalancedBudget(eventInput, mastermindOutput, profile, forceOptimize = false) {
  const { budgetInr, guestCount } = eventInput;
  const { tightBudget } = mastermindOutput.constraints;

  // Compute realistic unoptimized market estimate based on event type & guest count
  const marketBaseline =
    profile.fixedBaseInr + guestCount * profile.recommendedMinPerGuestInr;

  // On initial unoptimized pass for tight budgets, market estimate can exceed budgetInr
  const useMarketOvershoot =
    !forceOptimize && tightBudget && marketBaseline > budgetInr;

  const targetTotal = useMarketOvershoot
    ? Math.min(marketBaseline, Math.round(budgetInr * 1.18))
    : budgetInr;

  const categories = profile.budgetCategories;
  // When optimizing a tight budget, shift 4% from flexible categories toward catering/ops & keep 6% contingency
  const adjustedWeights = categories.map((cat) => {
    if (!forceOptimize) return cat.weight;
    if (cat.id === 'contingency') return tightBudget ? 0.06 : 0.08;
    if (cat.flexible) return Math.max(0.05, cat.weight - 0.015);
    return cat.weight + 0.02;
  });

  const weightSum = adjustedWeights.reduce((sum, w) => sum + w, 0);
  let runningTotal = 0;

  const breakdown = categories.map((cat, idx) => {
    const normalizedWeight = adjustedWeights[idx] / weightSum;
    const isLast = idx === categories.length - 1;
    const allocatedInr = isLast
      ? Math.max(0, targetTotal - runningTotal)
      : Math.round(targetTotal * normalizedWeight);
    runningTotal += allocatedInr;

    const estimatedMarketInr = Math.round(marketBaseline * cat.weight);
    const percentage =
      targetTotal > 0 ? Math.round((allocatedInr / targetTotal) * 1000) / 10 : 0;

    return {
      id: cat.id,
      category: cat.category,
      allocatedInr,
      estimatedMarketInr,
      percentage,
      flexible: cat.flexible,
      rationale: cat.rationale,
    };
  });

  const totalAllocatedInr = breakdown.reduce((s, item) => s + item.allocatedInr, 0);
  const contingencyItem = breakdown.find((b) => b.id === 'contingency');
  const contingencyInr = contingencyItem ? contingencyItem.allocatedInr : 0;

  return {
    breakdown,
    budgetSummary: {
      totalBudgetLimitInr: budgetInr,
      totalAllocatedInr,
      estimatedMarketTotalInr: marketBaseline,
      contingencyInr,
      contingencyPct:
        totalAllocatedInr > 0
          ? Math.round((contingencyInr / totalAllocatedInr) * 1000) / 10
          : 0,
      remainingBufferInr: budgetInr - totalAllocatedInr,
      perGuestAllocatedInr: Math.round(totalAllocatedInr / guestCount),
    },
  };
}

function buildSchedule(eventInput, profile, injectOverlap = false) {
  const { guestCount } = eventInput;
  const baseStart = profile.defaultStartMinutes;
  const checkInExtraMin = guestCount >= 300 ? 30 : 0;

  let cursorOffset = 0;
  return profile.scheduleTemplates.map((slot, idx) => {
    const extraDuration = idx === 1 ? checkInExtraMin : 0;
    const durationMin = slot.durationMin + extraDuration;

    // Deliberate realistic overlap on initial pass when requested or high-crowd fest
    const overlapShift = injectOverlap && idx === 1 ? -30 : 0;
    const startMinutes = baseStart + cursorOffset + overlapShift;
    const endMinutes = startMinutes + durationMin;

    cursorOffset = startMinutes - baseStart + durationMin;

    return {
      id: `slot-${idx + 1}`,
      timeSlot: formatTimeRange(startMinutes, endMinutes),
      startMinutes,
      endMinutes,
      durationMinutes: durationMin,
      title: slot.title,
      category: slot.category,
      owner: slot.owner,
      notes:
        idx === 1 && guestCount >= 300
          ? `Expanded check-in window for ${guestCount.toLocaleString('en-IN')} guests.`
          : 'Standard operational execution block.',
    };
  });
}

function resolveCategoryOwner(profile, category) {
  const match = profile.scheduleTemplates.find(
    (slot) => slot.category === category
  );
  return match?.owner || 'Operations Lead';
}

function buildChecklist(eventInput, mastermindOutput, profile, omitCriticalTask = false) {
  const { guestCount } = eventInput;
  const tasks = profile.mandatoryTasks.filter((_, idx) =>
    omitCriticalTask ? idx !== 0 : true
  );

  const mapped = tasks.map((item, idx) => ({
    id: `task-${idx + 1}`,
    task: item.task,
    category: item.category,
    priority: item.priority,
    dueWindow: item.dueWindow,
    assignedTo: resolveCategoryOwner(profile, item.category),
    status: 'pending',
  }));

  if (guestCount >= 250 && !omitCriticalTask) {
    const opsCategory =
      profile.budgetCategories.find((c) => c.id === 'ops-permits')?.category ||
      'Operations';
    mapped.push({
      id: `task-crowd-${mapped.length + 1}`,
      task: `Deploy multi-lane entry counters and crowd marshals for ${guestCount.toLocaleString('en-IN')} guests`,
      category: opsCategory,
      priority: 'critical',
      dueWindow: '3 days before event',
      assignedTo: resolveCategoryOwner(profile, opsCategory),
      status: 'pending',
    });
  }

  if (mastermindOutput.constraints.tightBudget && !omitCriticalTask) {
    mapped.push({
      id: `task-cost-${mapped.length + 1}`,
      task: 'Lock fixed-price vendor caps to prevent post-booking budget creep',
      category: 'Contingency Reserve',
      priority: 'high',
      dueWindow: '7 days before event',
      assignedTo: 'Finance & Vendor Lead',
      status: 'pending',
    });
  }

  return mapped;
}

/**
 * AGENT 2: WORKHORSE
 * Executes Mastermind's strategy to produce concrete INR budget breakdown,
 * time-slotted schedule, and actionable checklist. Supports revision feedback.
 */
export function runWorkhorseAgent(
  eventInput,
  mastermindOutput,
  revisionContext = null,
  options = {}
) {
  const { eventType, budgetInr, guestCount } = eventInput;
  const profile =
    EVENT_DOMAIN_PROFILES[eventType] || EVENT_DOMAIN_PROFILES.Other;

  const isRevision = Boolean(revisionContext);
  const attempt = isRevision ? revisionContext.attempt : 1;
  const correctionCodes = new Set(
    (revisionContext?.issues || []).map((issue) => issue.code)
  );

  const shouldSimulateBudgetOvershoot =
    !isRevision && Boolean(options.simulateBudgetConflict);
  const shouldSimulateScheduleConflict =
    !isRevision &&
    (Boolean(options.simulateScheduleConflict) ||
      (options.enableNaturalConflicts !== false &&
        eventType === 'College Fest' &&
        guestCount >= 250));
  const shouldOmitTask = !isRevision && Boolean(options.simulateMissingTask);

  // On revision, force optimization unless caller explicitly tests unresolvable budget
  const forceOptimizeBudget =
    isRevision && !options.forceUnresolvableBudget;

  let budgetResult = buildBalancedBudget(
    eventInput,
    mastermindOutput,
    profile,
    forceOptimizeBudget
  );

  // If explicit simulateBudgetConflict was requested on initial pass, ensure overrun is present
  if (
    shouldSimulateBudgetOvershoot &&
    budgetResult.budgetSummary.totalAllocatedInr <= budgetInr
  ) {
    const overage = Math.max(5000, Math.round(budgetInr * 0.18));
    const adjusted = budgetResult.breakdown.map((item, idx) =>
      idx === 0
        ? { ...item, allocatedInr: item.allocatedInr + overage }
        : item
    );
    const totalAllocatedInr = adjusted.reduce((s, i) => s + i.allocatedInr, 0);
    budgetResult = {
      breakdown: adjusted.map((item) => ({
        ...item,
        percentage: Math.round((item.allocatedInr / totalAllocatedInr) * 1000) / 10,
      })),
      budgetSummary: {
        ...budgetResult.budgetSummary,
        totalAllocatedInr,
        remainingBufferInr: budgetInr - totalAllocatedInr,
        perGuestAllocatedInr: Math.round(totalAllocatedInr / guestCount),
      },
    };
  }

  // If forceUnresolvableBudget is enabled on revision, retain an overrun to verify max-2-revision fallback
  if (isRevision && options.forceUnresolvableBudget) {
    const overage = Math.max(5000, Math.round(budgetInr * 0.12));
    const adjusted = budgetResult.breakdown.map((item, idx) =>
      idx === 0
        ? { ...item, allocatedInr: item.allocatedInr + overage }
        : item
    );
    const totalAllocatedInr = adjusted.reduce((s, i) => s + i.allocatedInr, 0);
    budgetResult = {
      breakdown: adjusted,
      budgetSummary: {
        ...budgetResult.budgetSummary,
        totalAllocatedInr,
        remainingBufferInr: budgetInr - totalAllocatedInr,
        perGuestAllocatedInr: Math.round(totalAllocatedInr / guestCount),
      },
    };
  }

  const schedule = buildSchedule(
    eventInput,
    profile,
    shouldSimulateScheduleConflict
  );

  const checklist = buildChecklist(
    eventInput,
    mastermindOutput,
    profile,
    shouldOmitTask
  );

  const appliedCorrections = [];
  if (isRevision) {
    if (correctionCodes.has('BUDGET_EXCEEDED') && !options.forceUnresolvableBudget) {
      appliedCorrections.push(
        `Rebalanced category weights and trimmed flexible production/decor spend to fit within ${formatInr(budgetInr)}.`
      );
    }
    if (correctionCodes.has('LOW_CONTINGENCY')) {
      appliedCorrections.push(
        `Restored dedicated Contingency Reserve (${formatInr(budgetResult.budgetSummary.contingencyInr)}).`
      );
    }
    if (correctionCodes.has('SCHEDULE_CONFLICT')) {
      appliedCorrections.push(
        'Shifted overlapping check-in and rigging slots sequentially to eliminate timing conflicts.'
      );
    }
    if (correctionCodes.has('MISSING_TASKS')) {
      appliedCorrections.push(
        'Added missing critical permit, safety, and contingency checklist tasks.'
      );
    }
    if (correctionCodes.has('UNREALISTIC_ESTIMATE')) {
      appliedCorrections.push(
        'Compressed variable spend toward essential guest hospitality; flagged market floor gap if budget remains tight.'
      );
    }
  }

  return {
    agent: 'WORKHORSE',
    attempt,
    isRevision,
    appliedCorrections,
    schedule,
    budgetBreakdown: budgetResult.breakdown,
    budgetSummary: budgetResult.budgetSummary,
    checklist,
    deliverablesSummary: `Generated ${schedule.length}-slot run-of-show, ${budgetResult.breakdown.length}-category INR budget (${formatInr(budgetResult.budgetSummary.totalAllocatedInr)}), and ${checklist.length} actionable tasks for ${guestCount.toLocaleString('en-IN')} guests.`,
  };
}

/**
 * AGENT 3: DEVIL'S ADVOCATE
 * Audits Workhorse's output for budget overruns, schedule overlaps,
 * unrealistic per-guest estimates, missing critical tasks, and domain risks.
 */
export function runDevilsAdvocateAgent(
  eventInput,
  mastermindOutput,
  workhorseOutput,
  attemptNumber = 1
) {
  const { eventType, budgetInr, guestCount } = eventInput;
  const profile =
    EVENT_DOMAIN_PROFILES[eventType] || EVENT_DOMAIN_PROFILES.Other;

  const issues = [];
  const recommendations = [];
  const correctionsRequired = [];

  const { totalAllocatedInr, contingencyInr, contingencyPct } =
    workhorseOutput.budgetSummary;
  const budgetDeltaInr = totalAllocatedInr - budgetInr;

  // 1. Total Budget Overrun Check
  if (budgetDeltaInr > 0) {
    issues.push({
      id: 'issue-budget-overrun',
      code: 'BUDGET_EXCEEDED',
      title: 'Allocated budget exceeds user limit',
      severity: 'critical',
      blocking: true,
      details: `Total allocated spend is ${formatInr(totalAllocatedInr)}, exceeding your ${formatInr(budgetInr)} cap by ${formatInr(budgetDeltaInr)}.`,
    });
    correctionsRequired.push(
      `Reduce flexible venue, decor, and entertainment allocations by at least ${formatInr(budgetDeltaInr)} so total spend does not exceed ${formatInr(budgetInr)}.`
    );
  }

  // 2. Contingency Reserve Check
  const minContingencyInr = Math.round(budgetInr * 0.05);
  if (contingencyInr < minContingencyInr) {
    issues.push({
      id: 'issue-low-contingency',
      code: 'LOW_CONTINGENCY',
      title: 'Insufficient contingency buffer',
      severity: 'high',
      blocking: true,
      details: `Contingency reserve is ${formatInr(contingencyInr)} (${contingencyPct}%), below the required 5% safety floor (${formatInr(minContingencyInr)}).`,
    });
    correctionsRequired.push(
      `Allocate at least ${formatInr(minContingencyInr)} (5%) to Contingency Reserve.`
    );
  }

  // 3. Schedule Conflict Detection
  const sortedSchedule = [...workhorseOutput.schedule].sort(
    (a, b) => a.startMinutes - b.startMinutes
  );
  const scheduleConflicts = [];
  for (let i = 0; i < sortedSchedule.length - 1; i++) {
    const current = sortedSchedule[i];
    const next = sortedSchedule[i + 1];
    if (next.startMinutes < current.endMinutes) {
      const overlapMins = current.endMinutes - next.startMinutes;
      scheduleConflicts.push({
        slotA: current.title,
        slotB: next.title,
        overlapMinutes: overlapMins,
      });
    }
  }

  if (scheduleConflicts.length > 0) {
    const conflictSummary = scheduleConflicts
      .map(
        (c) => `"${c.slotA}" overlaps "${c.slotB}" by ${c.overlapMinutes} mins`
      )
      .join('; ');
    issues.push({
      id: 'issue-schedule-conflict',
      code: 'SCHEDULE_CONFLICT',
      title: 'Schedule timing conflict detected',
      severity: 'high',
      blocking: true,
      details: conflictSummary,
    });
    correctionsRequired.push(
      `Resolve schedule overlaps (${conflictSummary}) by shifting start times sequentially.`
    );
  }

  // 4. Unrealistic Cost Estimate Check
  const perGuestBudget = budgetInr / guestCount;
  if (perGuestBudget < profile.hardFloorPerGuestInr) {
    issues.push({
      id: 'issue-unrealistic-estimate',
      code: 'UNREALISTIC_ESTIMATE',
      title: 'Budget below viable per-guest cost floor',
      severity: 'critical',
      blocking: true,
      details: `At ${formatInr(perGuestBudget)}/guest for ${guestCount.toLocaleString('en-IN')} guests, total budget sits below the ${formatInr(profile.hardFloorPerGuestInr)}/guest physical minimum for ${eventType}.`,
    });
    correctionsRequired.push(
      `Either increase total budget toward ${formatInr(guestCount * profile.hardFloorPerGuestInr)} or reduce guest count to preserve catering and safety standards.`
    );
  } else if (perGuestBudget < profile.recommendedMinPerGuestInr) {
    recommendations.push(
      `Per-guest allocation (${formatInr(perGuestBudget)}) is tighter than the ${formatInr(profile.recommendedMinPerGuestInr)} benchmark; negotiate packaged venue+catering rates.`
    );
  }

  // 5. Missing Critical / Mandatory Tasks Check
  const checklistText = workhorseOutput.checklist
    .map((t) => `${t.category} ${t.task}`.toLowerCase())
    .join(' ');
  const missingCritical = profile.mandatoryTasks.filter((reqTask) => {
    if (reqTask.priority !== 'critical') return false;
    const keyword = reqTask.task.toLowerCase().split(' ').slice(0, 3).join(' ');
    return !checklistText.includes(keyword);
  });

  if (missingCritical.length > 0) {
    issues.push({
      id: 'issue-missing-tasks',
      code: 'MISSING_TASKS',
      title: 'Mandatory critical checklist tasks missing',
      severity: 'high',
      blocking: true,
      details: `Missing ${missingCritical.length} critical item(s): ${missingCritical.map((m) => m.task).join('; ')}.`,
    });
    correctionsRequired.push(
      `Add missing critical tasks to checklist: ${missingCritical.map((m) => m.task).join('; ')}.`
    );
  }

  // 6. Event-Specific Risk Recommendations
  profile.domainRisks.forEach((risk) => recommendations.push(risk));
  if (mastermindOutput.constraints.tightTimeline) {
    recommendations.push(
      `Only ${mastermindOutput.leadTimeDays} days until event date — lock primary venue and caterer within 48 hours.`
    );
  }

  const blockingIssues = issues.filter((i) => i.blocking);
  const approved = blockingIssues.length === 0;

  let severity = 'none';
  if (issues.some((i) => i.severity === 'critical')) severity = 'critical';
  else if (issues.some((i) => i.severity === 'high')) severity = 'high';
  else if (issues.length > 0) severity = 'medium';
  else if (recommendations.length > 0) severity = 'low';

  const checklistCoveragePct = Math.round(
    ((profile.mandatoryTasks.length - missingCritical.length) /
      profile.mandatoryTasks.length) *
      100
  );

  return {
    agent: "DEVIL'S ADVOCATE",
    attempt: attemptNumber,
    status: approved ? 'approved' : 'rejected',
    approved,
    severity,
    issues,
    recommendations,
    correctionsRequired,
    auditMetrics: {
      totalAllocatedInr,
      budgetInr,
      budgetDeltaInr,
      scheduleConflictCount: scheduleConflicts.length,
      checklistCoveragePct,
    },
  };
}

function createActivityEvent(agent, stage, message, status = 'completed', meta = {}) {
  return {
    id: `${agent.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    agent,
    stage,
    message,
    status,
    timestamp: new Date().toISOString(),
    ...meta,
  };
}

/**
 * Orchestrates the deterministic Demo Mode workflow:
 * MASTERmind -> WORKHORSE -> DEVIL'S ADVOCATE -> (max 2 revision cycles)
 */
export async function runDemoOrchestration(eventInput, options = {}) {
  const stepDelayMs = options.stepDelayMs ?? 0;
  const onProgress = typeof options.onProgress === 'function' ? options.onProgress : null;
  const activities = [];

  const emit = (agent, stage, message, status = 'in_progress', meta = {}) => {
    const entry = createActivityEvent(agent, stage, message, status, meta);
    activities.push(entry);
    if (onProgress) {
      onProgress({
        currentAgent: agent,
        stage,
        message,
        status,
        attempt: meta.attempt || 1,
        activities: [...activities],
      });
    }
    return entry;
  };

  // Validate upfront
  const validation = validateEventInput(eventInput);
  if (!validation.valid) {
    const err = new Error(
      Object.values(validation.errors)[0] || 'Invalid event parameters.'
    );
    err.validationErrors = validation.errors;
    throw err;
  }
  const normalizedInput = validation.normalized;

  // Step 1: MASTERmind
  emit(
    'MASTERmind',
    'mastermind_planning',
    `Analyzing ${normalizedInput.eventType} requirements for ${normalizedInput.guestCount.toLocaleString('en-IN')} guests (${formatInr(normalizedInput.budgetInr)})...`,
    'in_progress',
    { attempt: 1 }
  );
  await wait(stepDelayMs);

  const mastermind = runMastermindAgent(normalizedInput);
  emit(
    'MASTERmind',
    'mastermind_complete',
    `Strategy ready: ${mastermind.objectives.length} objectives, ${mastermind.subtasks.length} subtasks, and guardrails generated.`,
    'completed',
    { attempt: 1 }
  );

  // Step 2 & 3: WORKHORSE <-> DEVIL'S ADVOCATE loop (initial + max 2 revisions)
  let revisionAttempt = 0;
  let workhorse = null;
  let review = null;
  const revisionHistory = [];

  // Initial execution (attempt 1)
  emit(
    'WORKHORSE',
    'workhorse_execution',
    'Drafting INR budget breakdown, schedule, and operational checklist...',
    'in_progress',
    { attempt: 1 }
  );
  await wait(stepDelayMs);

  workhorse = runWorkhorseAgent(normalizedInput, mastermind, null, options);
  emit(
    'WORKHORSE',
    'workhorse_complete',
    workhorse.deliverablesSummary,
    'completed',
    { attempt: 1 }
  );

  emit(
    "DEVIL'S ADVOCATE",
    'devils_advocate_review',
    'Auditing budget limits, schedule overlaps, estimates, and task coverage...',
    'in_progress',
    { attempt: 1 }
  );
  await wait(stepDelayMs);

  review = runDevilsAdvocateAgent(normalizedInput, mastermind, workhorse, 1);
  revisionHistory.push({
    attempt: 1,
    workhorseSummary: workhorse.deliverablesSummary,
    review,
  });

  emit(
    "DEVIL'S ADVOCATE",
    review.approved ? 'final_review' : 'devils_advocate_rejected',
    review.approved
      ? 'Plan approved on initial audit with zero blocking issues.'
      : `Plan rejected (${review.issues.length} blocking issue${review.issues.length === 1 ? '' : 's'} detected). Sending correction instructions to WORKHORSE.`,
    review.approved ? 'completed' : 'warning',
    { attempt: 1, issuesCount: review.issues.length }
  );

  while (!review.approved && revisionAttempt < MAX_REVISION_ATTEMPTS) {
    revisionAttempt += 1;
    const passNumber = revisionAttempt + 1;

    emit(
      'WORKHORSE',
      'workhorse_corrections',
      `Revision ${revisionAttempt}/${MAX_REVISION_ATTEMPTS}: Applying Devil's Advocate corrections...`,
      'in_progress',
      { attempt: passNumber }
    );
    await wait(stepDelayMs);

    workhorse = runWorkhorseAgent(
      normalizedInput,
      mastermind,
      {
        attempt: passNumber,
        issues: review.issues,
        correctionsRequired: review.correctionsRequired,
        previousOutput: workhorse,
      },
      options
    );

    emit(
      'WORKHORSE',
      'workhorse_corrections_complete',
      `Revision ${revisionAttempt} applied: ${workhorse.appliedCorrections.join(' ')}`,
      'completed',
      { attempt: passNumber }
    );

    emit(
      "DEVIL'S ADVOCATE",
      'final_review',
      `Re-auditing revised plan (Review Pass ${passNumber})...`,
      'in_progress',
      { attempt: passNumber }
    );
    await wait(stepDelayMs);

    review = runDevilsAdvocateAgent(
      normalizedInput,
      mastermind,
      workhorse,
      passNumber
    );
    revisionHistory.push({
      attempt: passNumber,
      workhorseSummary: workhorse.deliverablesSummary,
      appliedCorrections: workhorse.appliedCorrections,
      review,
    });

    emit(
      "DEVIL'S ADVOCATE",
      'final_review_complete',
      review.approved
        ? `Revised plan approved on pass ${passNumber}.`
        : revisionAttempt >= MAX_REVISION_ATTEMPTS
          ? `Max revision attempts (${MAX_REVISION_ATTEMPTS}) reached. ${review.issues.length} unresolved warning(s) reported.`
          : `Pass ${passNumber} still has ${review.issues.length} issue(s); requesting further revision.`,
      review.approved ? 'completed' : 'warning',
      { attempt: passNumber, issuesCount: review.issues.length }
    );
  }

  const unresolvedWarnings = review.approved ? [] : review.issues;

  return {
    id: `plan-${Date.now()}`,
    createdAt: new Date().toISOString(),
    mode: 'demo',
    isDemoMode: true,
    usedGeminiApi: false,
    fallbackReason: options.fallbackReason || null,
    input: normalizedInput,
    mastermind,
    workhorse,
    devilsAdvocate: review,
    revisionCount: revisionAttempt,
    maxRevisionsAllowed: MAX_REVISION_ATTEMPTS,
    revisionHistory,
    finalStatus: review.approved ? 'approved' : 'unresolved_warnings',
    unresolvedWarnings,
    activities,
  };
}

/**
 * Primary frontend service entry point.
 * Supports Demo Mode (default when no live backend key is active)
 * and Live Gemini Mode via POST /api/plan with automatic safe fallback.
 */
export async function orchestrateEventPlan(eventInput, options = {}) {
  const validation = validateEventInput(eventInput);
  if (!validation.valid) {
    const err = new Error(
      Object.values(validation.errors)[0] || 'Please fix form validation errors.'
    );
    err.validationErrors = validation.errors;
    throw err;
  }

  const requestedMode = options.mode || 'demo';

  if (requestedMode === 'live') {
    const controller = new AbortController();
    const timeoutMs = options.timeoutMs ?? DEFAULT_LIVE_WORKFLOW_TIMEOUT_MS;
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch('/api/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validation.normalized),
        signal: controller.signal,
      });

      clearTimeout(timer);

      if (response.ok) {
        const data = await response.json();
        if (data && !data.fallbackToDemo && data.usedGeminiApi) {
          return {
            ...data,
            mode: 'live',
            isDemoMode: false,
            usedGeminiApi: true,
          };
        }
        if (data && data.fallbackToDemo) {
          // Server explicitly reported GEMINI_API_KEY is not configured
          return runDemoOrchestration(validation.normalized, {
            ...options,
            fallbackReason:
              data.fallbackReason ||
              'GEMINI_API_KEY not configured on server; executed deterministic Demo Mode.',
          });
        }
        const invalidErr = new Error(
          'Live Gemini endpoint returned an unexpected response format.'
        );
        invalidErr.isLiveApiError = true;
        throw invalidErr;
      }

      let errorBody = null;
      try {
        errorBody = await response.json();
      } catch {
        errorBody = null;
      }

      if (options.allowDemoFallbackOnNetworkError) {
        return runDemoOrchestration(validation.normalized, {
          ...options,
          fallbackReason: `Live API returned HTTP ${response.status}; executed deterministic Demo Mode.`,
        });
      }

      const apiErr = new Error(
        errorBody?.error ||
          `Live Gemini API failed with HTTP ${response.status}. Please retry or switch to Demo Mode.`
      );
      apiErr.statusCode = response.status;
      apiErr.errorCode = errorBody?.errorCode || 'LIVE_API_ERROR';
      apiErr.retryable =
        Boolean(errorBody?.retryable) ||
        response.status === 503 ||
        response.status === 429;
      apiErr.isLiveApiError = true;
      throw apiErr;
    } catch (err) {
      clearTimeout(timer);
      if (err?.isLiveApiError) {
        throw err;
      }
      if (options.allowDemoFallbackOnNetworkError) {
        return runDemoOrchestration(validation.normalized, {
          ...options,
          fallbackReason:
            err.name === 'AbortError'
              ? 'Live API timed out; executed deterministic Demo Mode.'
              : 'Live API endpoint unavailable locally; executed deterministic Demo Mode.',
        });
      }
      const networkErr = new Error(
        err.name === 'AbortError'
          ? 'Live Gemini request timed out before completing. Please retry or switch to Demo Mode.'
          : 'Unable to reach Live Gemini backend (/api/plan). Ensure the serverless API is running or switch to Demo Mode.'
      );
      networkErr.statusCode = err.name === 'AbortError' ? 504 : 503;
      networkErr.errorCode =
        err.name === 'AbortError' ? 'LIVE_API_TIMEOUT' : 'LIVE_API_UNREACHABLE';
      networkErr.retryable = true;
      networkErr.isLiveApiError = true;
      throw networkErr;
    }
  }

  return runDemoOrchestration(validation.normalized, options);
}

export { validateEventInput, formatInr };
