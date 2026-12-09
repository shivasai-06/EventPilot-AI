import { GoogleGenAI, Type } from '@google/genai';
import { validateEventInput } from '../src/utils/mockData.js';
import { runDemoOrchestration } from '../src/services/eventPlanner.js';

const DEFAULT_GEMINI_MODEL = 'gemini-3.8-flash';
const AGENT_TIMEOUT_MS = 60000;
const WORKFLOW_TIMEOUT_MS = 280000; // Safe inside Vercel Fluid Compute 300s maxDuration
const MAX_REVISION_ATTEMPTS = 2;
const MAX_TRANSIENT_RETRIES = 2;
const INITIAL_RETRY_BACKOFF_MS = 1500;
const MAX_RETRY_DELAY_MS = 15000;

export const maxDuration = 300;

const MASTERMIND_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    strategySummary: { type: Type.STRING },
    scaleTier: { type: Type.STRING },
    objectives: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          title: { type: Type.STRING },
          priority: { type: Type.STRING },
          rationale: { type: Type.STRING },
        },
        required: ['id', 'title', 'priority', 'rationale'],
      },
    },
    subtasks: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          title: { type: Type.STRING },
          category: { type: Type.STRING },
          priority: { type: Type.STRING },
          targetAllocationPct: { type: Type.NUMBER },
          ownerHint: { type: Type.STRING },
        },
        required: ['id', 'title', 'category', 'priority', 'targetAllocationPct'],
      },
    },
    constraints: {
      type: Type.OBJECT,
      properties: {
        maxBudgetInr: { type: Type.NUMBER },
        contingencyReservePct: { type: Type.NUMBER },
        scheduleStartTime: { type: Type.STRING },
        scheduleEndTime: { type: Type.STRING },
        tightBudget: { type: Type.BOOLEAN },
        tightTimeline: { type: Type.BOOLEAN },
        notes: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: ['maxBudgetInr', 'contingencyReservePct', 'notes'],
    },
    workhorseInstructions: { type: Type.ARRAY, items: { type: Type.STRING } },
  },
  required: [
    'strategySummary',
    'objectives',
    'subtasks',
    'constraints',
    'workhorseInstructions',
  ],
};

const WORKHORSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    deliverablesSummary: { type: Type.STRING },
    appliedCorrections: { type: Type.ARRAY, items: { type: Type.STRING } },
    schedule: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          timeSlot: { type: Type.STRING },
          startMinutes: { type: Type.NUMBER },
          endMinutes: { type: Type.NUMBER },
          title: { type: Type.STRING },
          category: { type: Type.STRING },
          owner: { type: Type.STRING },
          notes: { type: Type.STRING },
        },
        required: ['id', 'timeSlot', 'startMinutes', 'endMinutes', 'title', 'category'],
      },
    },
    budgetBreakdown: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          category: { type: Type.STRING },
          allocatedInr: { type: Type.NUMBER },
          estimatedMarketInr: { type: Type.NUMBER },
          percentage: { type: Type.NUMBER },
          rationale: { type: Type.STRING },
        },
        required: ['id', 'category', 'allocatedInr', 'percentage', 'rationale'],
      },
    },
    budgetSummary: {
      type: Type.OBJECT,
      properties: {
        totalBudgetLimitInr: { type: Type.NUMBER },
        totalAllocatedInr: { type: Type.NUMBER },
        contingencyInr: { type: Type.NUMBER },
        remainingBufferInr: { type: Type.NUMBER },
        perGuestAllocatedInr: { type: Type.NUMBER },
      },
      required: ['totalBudgetLimitInr', 'totalAllocatedInr', 'contingencyInr'],
    },
    checklist: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          task: { type: Type.STRING },
          category: { type: Type.STRING },
          priority: { type: Type.STRING },
          dueWindow: { type: Type.STRING },
          status: { type: Type.STRING },
        },
        required: ['id', 'task', 'category', 'priority', 'dueWindow'],
      },
    },
  },
  required: [
    'deliverablesSummary',
    'schedule',
    'budgetBreakdown',
    'budgetSummary',
    'checklist',
  ],
};

const DEVILS_ADVOCATE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    approved: { type: Type.BOOLEAN },
    status: { type: Type.STRING },
    severity: { type: Type.STRING },
    issues: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          code: { type: Type.STRING },
          title: { type: Type.STRING },
          severity: { type: Type.STRING },
          blocking: { type: Type.BOOLEAN },
          details: { type: Type.STRING },
        },
        required: ['id', 'code', 'title', 'severity', 'blocking', 'details'],
      },
    },
    recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
    correctionsRequired: { type: Type.ARRAY, items: { type: Type.STRING } },
  },
  required: ['approved', 'status', 'severity', 'issues', 'recommendations', 'correctionsRequired'],
};

function parseJsonResponse(rawText, agentName) {
  if (!rawText || typeof rawText !== 'string') {
    throw new Error(`${agentName} returned an empty response.`);
  }
  const trimmed = rawText.trim();
  const stripped = trimmed
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    return JSON.parse(stripped);
  } catch {
    throw new Error(`${agentName} returned invalid JSON output.`);
  }
}

function wait(ms) {
  if (!ms || ms <= 0) return Promise.resolve();
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function extractHttpStatus(err) {
  const direct = err?.status ?? err?.statusCode ?? err?.httpStatus ?? err?.error?.code;
  if (Number.isInteger(direct) && direct >= 100 && direct <= 599) {
    return direct;
  }
  if (typeof err?.message === 'string') {
    try {
      const parsed = JSON.parse(err.message);
      const nestedCode = parsed?.error?.code ?? parsed?.code;
      if (Number.isInteger(nestedCode)) return nestedCode;
    } catch {
      const match = err.message.match(/\b(400|401|403|404|429|500|502|503|504)\b/);
      if (match) return Number(match[1]);
    }
  }
  return null;
}

function isRetryableStatus(status) {
  return status === 503 || status === 429;
}

function parseRetryAfterMs(err) {
  const headers = err?.headers || err?.response?.headers;
  let rawHeader = null;
  if (headers && typeof headers.get === 'function') {
    rawHeader = headers.get('retry-after');
  } else if (headers && typeof headers === 'object') {
    rawHeader = headers['retry-after'] || headers['Retry-After'] || null;
  }
  if (!rawHeader) return null;

  const numericSec = Number(rawHeader);
  if (Number.isFinite(numericSec) && numericSec >= 0) {
    return Math.round(numericSec * 1000);
  }

  const parsedDate = Date.parse(rawHeader);
  if (Number.isFinite(parsedDate)) {
    return Math.max(0, parsedDate - Date.now());
  }
  return null;
}

function sanitizeGeminiError(err, agentName, model) {
  const status = extractHttpStatus(err);

  if (status === 401 || status === 403) {
    const authErr = new Error(
      'Gemini API authentication failed. Please verify your server-side GEMINI_API_KEY.'
    );
    authErr.statusCode = status;
    authErr.errorCode = 'GEMINI_AUTH_ERROR';
    return authErr;
  }

  if (status === 400 || status === 404) {
    const modelErr = new Error(
      `Gemini API rejected the request or model "${model}" (HTTP ${status}).`
    );
    modelErr.statusCode = status;
    modelErr.errorCode = 'GEMINI_BAD_REQUEST';
    return modelErr;
  }

  if (status === 503 || status === 429) {
    const unavailableErr = new Error(
      `Gemini model "${model}" is temporarily unavailable due to ${
        status === 429 ? 'rate limiting' : 'high demand'
      } (HTTP ${status}) during ${agentName}. Please retry shortly or switch to Demo Mode.`
    );
    unavailableErr.statusCode = status;
    unavailableErr.errorCode = 'GEMINI_SERVICE_UNAVAILABLE';
    unavailableErr.retryable = true;
    return unavailableErr;
  }

  if (err?.statusCode === 504 || /timed out/i.test(err?.message || '')) {
    const timeoutErr = new Error(err.message);
    timeoutErr.statusCode = 504;
    timeoutErr.errorCode = 'GEMINI_TIMEOUT';
    return timeoutErr;
  }

  const genericErr = new Error(
    `Gemini request failed during ${agentName}. Please retry or use Demo Mode.`
  );
  genericErr.statusCode = 502;
  genericErr.errorCode = 'GEMINI_UPSTREAM_ERROR';
  return genericErr;
}

async function generateAgentJson({
  ai,
  model,
  agentName,
  systemInstruction,
  prompt,
  responseSchema,
  timeoutMs = AGENT_TIMEOUT_MS,
  workflowDeadlineMs = Date.now() + WORKFLOW_TIMEOUT_MS,
  sleepFn = wait,
}) {
  let attempt = 0;

  while (attempt <= MAX_TRANSIENT_RETRIES) {
    const remainingBudgetMs = workflowDeadlineMs - Date.now();
    if (remainingBudgetMs <= 1000) {
      const budgetErr = new Error(
        `Workflow exceeded serverless execution budget before ${agentName} could complete.`
      );
      budgetErr.statusCode = 504;
      budgetErr.errorCode = 'WORKFLOW_BUDGET_EXCEEDED';
      throw budgetErr;
    }

    const effectiveTimeoutMs = Math.min(timeoutMs, remainingBudgetMs);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), effectiveTimeoutMs);

    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema,
          temperature: 0.25,
          abortSignal: controller.signal,
        },
      });
      return parseJsonResponse(response.text, agentName);
    } catch (err) {
      if (err.name === 'AbortError') {
        const timeoutErr = new Error(
          `${agentName} timed out after ${effectiveTimeoutMs}ms.`
        );
        timeoutErr.statusCode = 504;
        throw timeoutErr;
      }

      const status = extractHttpStatus(err);
      if (isRetryableStatus(status) && attempt < MAX_TRANSIENT_RETRIES) {
        const expDelayMs = INITIAL_RETRY_BACKOFF_MS * Math.pow(2, attempt);
        const jitterMs = Math.floor(Math.random() * 250);
        const retryAfterMs = parseRetryAfterMs(err);
        const targetDelayMs = Math.min(
          MAX_RETRY_DELAY_MS,
          retryAfterMs !== null ? Math.max(expDelayMs, retryAfterMs) : expDelayMs + jitterMs
        );
        const postWaitRemainingMs = workflowDeadlineMs - Date.now() - targetDelayMs;

        if (postWaitRemainingMs > 5000) {
          attempt += 1;
          await sleepFn(targetDelayMs);
          continue;
        }
      }

      throw sanitizeGeminiError(err, agentName, model);
    } finally {
      clearTimeout(timer);
    }
  }
}

function enforceDeterministicAuditGuards(eventInput, workhorseOutput, llmReview) {
  const issues = Array.isArray(llmReview.issues) ? [...llmReview.issues] : [];
  const correctionsRequired = Array.isArray(llmReview.correctionsRequired)
    ? [...llmReview.correctionsRequired]
    : [];
  const recommendations = Array.isArray(llmReview.recommendations)
    ? [...llmReview.recommendations]
    : [];

  const breakdownSum = (workhorseOutput.budgetBreakdown || []).reduce(
    (sum, item) => sum + (Number(item.allocatedInr) || 0),
    0
  );
  const totalAllocatedInr = Math.max(
    breakdownSum,
    Number(workhorseOutput.budgetSummary?.totalAllocatedInr) || 0
  );

  if (totalAllocatedInr > eventInput.budgetInr) {
    const alreadyFlagged = issues.some((i) => i.code === 'BUDGET_EXCEEDED');
    if (!alreadyFlagged) {
      const delta = totalAllocatedInr - eventInput.budgetInr;
      issues.push({
        id: 'guard-budget-overrun',
        code: 'BUDGET_EXCEEDED',
        title: 'Allocated budget exceeds user limit',
        severity: 'critical',
        blocking: true,
        details: `Allocated INR ${totalAllocatedInr} exceeds limit INR ${eventInput.budgetInr} by INR ${delta}.`,
      });
      correctionsRequired.push(
        `Reduce total budget allocation by INR ${delta} to stay within INR ${eventInput.budgetInr}.`
      );
    }
  }

  const sorted = [...(workhorseOutput.schedule || [])].sort(
    (a, b) => a.startMinutes - b.startMinutes
  );
  let conflictCount = 0;
  for (let i = 0; i < sorted.length - 1; i++) {
    if (sorted[i + 1].startMinutes < sorted[i].endMinutes) {
      conflictCount += 1;
      const alreadyFlagged = issues.some((x) => x.code === 'SCHEDULE_CONFLICT');
      if (!alreadyFlagged) {
        issues.push({
          id: `guard-schedule-${i}`,
          code: 'SCHEDULE_CONFLICT',
          title: 'Schedule timing overlap detected',
          severity: 'high',
          blocking: true,
          details: `"${sorted[i].title}" overlaps with "${sorted[i + 1].title}".`,
        });
        correctionsRequired.push(
          `Shift "${sorted[i + 1].title}" to start at or after ${sorted[i].endMinutes} minutes.`
        );
      }
    }
  }

  const hasBlocking = issues.some((i) => i.blocking);
  const approved = Boolean(llmReview.approved) && !hasBlocking;

  return {
    agent: "DEVIL'S ADVOCATE",
    status: approved ? 'approved' : 'rejected',
    approved,
    severity: hasBlocking ? llmReview.severity || 'high' : llmReview.severity || 'low',
    issues,
    recommendations,
    correctionsRequired,
    auditMetrics: {
      totalAllocatedInr,
      budgetInr: eventInput.budgetInr,
      budgetDeltaInr: totalAllocatedInr - eventInput.budgetInr,
      scheduleConflictCount: conflictCount,
    },
  };
}

export async function executeLiveGeminiWorkflow(eventInput, env = process.env) {
  const validation = validateEventInput(eventInput);
  if (!validation.valid) {
    const err = new Error(
      Object.values(validation.errors)[0] || 'Invalid event input.'
    );
    err.statusCode = 400;
    err.validationErrors = validation.errors;
    throw err;
  }

  const normalizedInput = validation.normalized;
  const apiKey = env?.GEMINI_API_KEY?.trim();
  const model = env?.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;

  if (!apiKey) {
    const demoResult = await runDemoOrchestration(normalizedInput, {
      fallbackReason:
        'GEMINI_API_KEY is not configured on the server; executed deterministic Demo Mode.',
    });
    return {
      ...demoResult,
      fallbackToDemo: true,
    };
  }

  const ai = new GoogleGenAI({ apiKey });
  const workflowDeadlineMs =
    Date.now() + (Number(env?.GEMINI_WORKFLOW_TIMEOUT_MS) || WORKFLOW_TIMEOUT_MS);
  const activities = [];
  const pushActivity = (agent, stage, message, status = 'completed', meta = {}) => {
    activities.push({
      id: `${agent.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${Date.now()}`,
      agent,
      stage,
      message,
      status,
      timestamp: new Date().toISOString(),
      ...meta,
    });
  };

  // 1. MASTERmind Gemini call
  const mastermind = await generateAgentJson({
    ai,
    model,
    agentName: 'MASTERmind',
    systemInstruction:
      'You are MASTERmind, a senior Indian event strategist. Analyze the event requirements, set priorities, break down subtasks by category, identify INR budget and schedule constraints, and write actionable instructions for WORKHORSE.',
    prompt: `Create a structured strategy JSON for this event:\n${JSON.stringify(normalizedInput)}`,
    responseSchema: MASTERMIND_SCHEMA,
    workflowDeadlineMs,
  });
  mastermind.agent = 'MASTERmind';
  pushActivity(
    'MASTERmind',
    'mastermind_complete',
    'Generated event strategy, subtasks, and INR guardrails via Gemini.'
  );

  // 2 & 3. WORKHORSE <-> DEVIL'S ADVOCATE loop (max 2 revisions)
  let revisionAttempt = 0;
  let workhorse = null;
  let review = null;
  const revisionHistory = [];

  workhorse = await generateAgentJson({
    ai,
    model,
    agentName: 'WORKHORSE',
    systemInstruction:
      'You are WORKHORSE, an event operations executor. Produce a realistic INR budget breakdown (whose sum MUST NOT exceed maxBudgetInr), a conflict-free time schedule using integer startMinutes/endMinutes from midnight, and an actionable checklist.',
    prompt: `Event Input:\n${JSON.stringify(normalizedInput)}\n\nMASTERmind Strategy:\n${JSON.stringify(mastermind)}`,
    responseSchema: WORKHORSE_SCHEMA,
    workflowDeadlineMs,
  });
  workhorse.agent = 'WORKHORSE';
  workhorse.attempt = 1;
  workhorse.isRevision = false;
  pushActivity('WORKHORSE', 'workhorse_complete', workhorse.deliverablesSummary);

  const initialLlmReview = await generateAgentJson({
    ai,
    model,
    agentName: "DEVIL'S ADVOCATE",
    systemInstruction:
      "You are DEVIL'S ADVOCATE, a strict event auditor. Never rubber-stamp a plan. Check if budget exceeds total limit, check for startMinutes/endMinutes schedule overlaps, check unrealistic INR per-guest estimates, missing critical tasks, and domain risks.",
    prompt: `Event Input:\n${JSON.stringify(normalizedInput)}\n\nMASTERmind Strategy:\n${JSON.stringify(mastermind)}\n\nWORKHORSE Output:\n${JSON.stringify(workhorse)}`,
    responseSchema: DEVILS_ADVOCATE_SCHEMA,
    workflowDeadlineMs,
  });
  review = enforceDeterministicAuditGuards(normalizedInput, workhorse, initialLlmReview);
  review.attempt = 1;
  revisionHistory.push({
    attempt: 1,
    workhorseSummary: workhorse.deliverablesSummary,
    review,
  });
  pushActivity(
    "DEVIL'S ADVOCATE",
    review.approved ? 'final_review_complete' : 'devils_advocate_rejected',
    review.approved
      ? 'Approved initial Gemini plan.'
      : `Rejected initial plan (${review.issues.length} issue(s)); sending corrections to WORKHORSE.`,
    review.approved ? 'completed' : 'warning'
  );

  while (!review.approved && revisionAttempt < MAX_REVISION_ATTEMPTS) {
    revisionAttempt += 1;
    const passNumber = revisionAttempt + 1;

    workhorse = await generateAgentJson({
      ai,
      model,
      agentName: 'WORKHORSE',
      systemInstruction:
        "You are WORKHORSE revising your event plan based on DEVIL'S ADVOCATE corrections. Fix all budget overruns, resolve all schedule overlaps, add missing tasks, and list appliedCorrections.",
      prompt: `Event Input:\n${JSON.stringify(normalizedInput)}\n\nMASTERmind Strategy:\n${JSON.stringify(mastermind)}\n\nPrevious WORKHORSE Plan:\n${JSON.stringify(workhorse)}\n\nDEVIL'S ADVOCATE Corrections Required:\n${JSON.stringify(review)}`,
      responseSchema: WORKHORSE_SCHEMA,
      workflowDeadlineMs,
    });
    workhorse.agent = 'WORKHORSE';
    workhorse.attempt = passNumber;
    workhorse.isRevision = true;
    pushActivity(
      'WORKHORSE',
      'workhorse_corrections_complete',
      `Revision ${revisionAttempt} completed.`
    );

    const nextLlmReview = await generateAgentJson({
      ai,
      model,
      agentName: "DEVIL'S ADVOCATE",
      systemInstruction:
        "You are DEVIL'S ADVOCATE re-auditing WORKHORSE's revised plan. Verify every prior issue was fixed and check for new conflicts.",
      prompt: `Event Input:\n${JSON.stringify(normalizedInput)}\n\nMASTERmind Strategy:\n${JSON.stringify(mastermind)}\n\nRevised WORKHORSE Plan:\n${JSON.stringify(workhorse)}`,
      responseSchema: DEVILS_ADVOCATE_SCHEMA,
      workflowDeadlineMs,
    });
    review = enforceDeterministicAuditGuards(normalizedInput, workhorse, nextLlmReview);
    review.attempt = passNumber;
    revisionHistory.push({
      attempt: passNumber,
      workhorseSummary: workhorse.deliverablesSummary,
      appliedCorrections: workhorse.appliedCorrections || [],
      review,
    });
    pushActivity(
      "DEVIL'S ADVOCATE",
      'final_review_complete',
      review.approved
        ? `Approved revised plan on pass ${passNumber}.`
        : `Pass ${passNumber} reported ${review.issues.length} remaining issue(s).`,
      review.approved ? 'completed' : 'warning'
    );
  }

  return {
    id: `plan-${Date.now()}`,
    createdAt: new Date().toISOString(),
    mode: 'live',
    model,
    isDemoMode: false,
    usedGeminiApi: true,
    fallbackToDemo: false,
    input: normalizedInput,
    mastermind,
    workhorse,
    devilsAdvocate: review,
    revisionCount: revisionAttempt,
    maxRevisionsAllowed: MAX_REVISION_ATTEMPTS,
    revisionHistory,
    finalStatus: review.approved ? 'approved' : 'unresolved_warnings',
    unresolvedWarnings: review.approved ? [] : review.issues,
    activities,
  };
}

function sendJson(res, statusCode, payload) {
  if (typeof res.status === 'function' && typeof res.json === 'function') {
    return res.status(statusCode).json(payload);
  }
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}

async function readRequestBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') return JSON.parse(req.body);

  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON request body.'));
      }
    });
    req.on('error', reject);
  });
}

/**
 * Serverless API handler (Vercel / Node HTTP compatible)
 * POST /api/plan
 */
export {
  generateAgentJson,
  extractHttpStatus,
  isRetryableStatus,
  parseRetryAfterMs,
  sanitizeGeminiError,
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, {
      error: 'Method not allowed. Use POST /api/plan.',
    });
  }

  try {
    const body = await readRequestBody(req);
    const result = await executeLiveGeminiWorkflow(body, process.env);
    return sendJson(res, 200, result);
  } catch (err) {
    const statusCode = err.statusCode || 500;
    return sendJson(res, statusCode, {
      error: err.message || 'Failed to generate event plan.',
      errorCode: err.errorCode || 'PLAN_GENERATION_FAILED',
      retryable: Boolean(err.retryable),
      validationErrors: err.validationErrors || null,
    });
  }
}
