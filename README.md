# EventPilot AI

**Plan smarter. Celebrate bigger.**

EventPilot AI is a multi-agent event planning SaaS application built with React, Vite, Tailwind CSS, and Google's `@google/genai` SDK. Three specialized AI agents collaborate sequentially—with an automated revision feedback loop—to generate validated INR budgets, chronological run-of-show schedules, interactive checklists, and risk audits.

---

## Architecture: Three Collaborating Agents

1. **MASTERmind** — Analyzes event type, date, guest count, and INR budget constraints; defines prioritized objectives, categorized subtasks, and operational guardrails.
2. **WORKHORSE** — Executes MASTERmind's strategy to generate an INR budget breakdown, minute-indexed chronological schedule, and categorized task checklist with assigned owners.
3. **DEVIL'S ADVOCATE** — Audits WORKHORSE's plan for budget overruns, schedule overlaps, unrealistic per-guest INR estimates, missing critical tasks, and domain risks. If blocking issues are found, it rejects the plan and sends specific corrections back to WORKHORSE (up to **2 revision attempts**).

---

## Execution Modes

- **Demo Mode (Works Out of the Box)**
  - Deterministic JavaScript three-agent engine running locally with zero API credentials required.
  - Supports all 6 event types (`College Fest`, `Workshop`, `Birthday`, `Conference`, `Wedding`, `Other`), dynamic guest/budget scaling, conflict detection, revision loops, and honest unresolved warnings.
- **Live Gemini Mode (`/api/plan`)**
  - Server-side Vercel serverless function ([api/plan.js](api/plan.js)) powered by `@google/genai` (`generateContent` with structured `responseSchema`).
  - Configured for `GEMINI_MODEL=gemini-3.8-flash` (overridable via server environment variable).
  - Bounded transient retries (max 2 retries on HTTP `503`/`429` with exponential backoff and `Retry-After` support), `60s` per-agent timeout, `280s` internal workflow deadline aligned with Vercel Fluid Compute `maxDuration: 300`, and deterministic server-side audit guards.
  - Displays an explicit service error in the UI if Live Gemini fails—never silently mislabeling a live failure as Demo Mode.

---

## Local Setup

### 1. Prerequisites
- **Node.js** 20+ and **npm**
- *(Optional for local `/api/plan` hosting)* **Vercel CLI** (`npm i -g vercel`)

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables (Optional for Demo Mode, Required for Live Gemini)
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

Or enter your Gemini API key securely without echoing it to your terminal or chat using the included PowerShell helper:
```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\set-gemini-key.ps1
```

Environment variables in `.env`:
```env
GEMINI_API_KEY=
GEMINI_MODEL=gemini-3.8-flash
```

> **Security:** `.env` and `.env.*` are excluded by `.gitignore`. `GEMINI_API_KEY` is read strictly on the server inside `api/plan.js` and is never exposed to React or Vite client bundles.

### 4. Run Locally
- **Frontend + Demo Mode (Vite):**
  ```bash
  npm run dev
  ```
- **Frontend + Serverless `/api/plan` (Vercel CLI):**
  ```bash
  vercel dev
  ```
- **Production Build:**
  ```bash
  npm run build
  ```

---

## Deploying to Vercel via GitHub

1. Push this repository to GitHub (verify `.env`, `node_modules`, and `dist` are excluded via `git status`).
2. Import the GitHub repository into **Vercel** (Framework Preset: **Vite**, Build Command: `npm run build`, Output Directory: `dist`).
3. In **Vercel Project Settings → Environment Variables**, add:
   - `GEMINI_API_KEY` = your Google Gemini API key *(Server-side only — do not prefix with `VITE_`)*
   - `GEMINI_MODEL` = `gemini-3.8-flash`
4. Verify **Fluid Compute** is enabled on Vercel so `api/plan.js` supports the `maxDuration: 300` configuration in `vercel.json`.
5. Deploy!
