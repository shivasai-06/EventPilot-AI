import { useState } from 'react';
import {
  CheckSquare,
  Square,
  Clock,
  User,
  CheckCircle2,
  Filter,
} from 'lucide-react';

const PRIORITY_STYLES = {
  critical: 'border-rose-400/35 bg-rose-500/15 text-rose-300',
  high: 'border-amber-400/35 bg-amber-500/15 text-amber-300',
  medium: 'border-sky-400/35 bg-sky-500/15 text-sky-300',
};

export function TaskChecklist({ checklist = [], onToggleTask }) {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const tasks = Array.isArray(checklist)
    ? checklist.filter((t) => t && typeof t.task === 'string')
    : [];
  const categories = [
    'All',
    ...Array.from(new Set(tasks.map((t) => t.category).filter(Boolean))),
  ];

  const filteredTasks =
    selectedCategory === 'All'
      ? tasks
      : tasks.filter((t) => t.category === selectedCategory);

  const completedCount = tasks.filter((t) => t.status === 'completed').length;
  const totalCount = tasks.length;
  const progressPct =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <section
      aria-labelledby="checklist-heading"
      className="print-card rounded-3xl border border-white/10 bg-slate-900/55 p-6 shadow-[0_20px_50px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:p-8"
    >
      <div className="mb-6 flex flex-col justify-between gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-center">
        <div>
          <h2
            id="checklist-heading"
            className="text-xl font-bold tracking-tight text-white sm:text-2xl"
          >
            Interactive Task Checklist
          </h2>
          <p className="text-sm text-slate-400">
            Track execution readiness across categories, owners, and deadlines.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-xs font-medium text-slate-400">
              {completedCount} of {totalCount} completed
            </p>
            <p className="text-lg font-extrabold text-cyan-300">
              {progressPct}%
            </p>
          </div>
          <div className="h-11 w-11 rounded-xl border border-cyan-400/30 bg-cyan-500/10 flex items-center justify-center text-cyan-300 font-bold text-xs">
            {completedCount}/{totalCount}
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-5 space-y-2">
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-violet-500 via-indigo-400 to-cyan-400 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {totalCount > 0 && progressPct === 100 && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-300"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>All execution tasks completed! Event readiness is at 100%.</span>
          </div>
        )}
      </div>

      {/* Category Filters */}
      {categories.length > 2 && (
        <div className="mb-5 flex flex-wrap items-center gap-2 print:hidden">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 mr-1">
            <Filter className="h-3.5 w-3.5" />
            Filter:
          </span>
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                  active
                    ? 'border-cyan-400/60 bg-cyan-500/15 text-cyan-200'
                    : 'border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/25 hover:text-slate-200'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      )}

      {/* Tasks List */}
      {tasks.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-white/15 p-6 text-center text-sm text-slate-400">
          No tasks were generated in this checklist.
        </p>
      ) : filteredTasks.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-white/15 p-6 text-center text-sm text-slate-400">
          No tasks match this category filter.
        </p>
      ) : (
        <ul className="space-y-3">
          {filteredTasks.map((task) => {
            const isCompleted = task.status === 'completed';
            const priorityClass =
              PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.medium;

            return (
              <li key={task.id}>
                <button
                  type="button"
                  onClick={() => onToggleTask && onToggleTask(task.id)}
                  aria-pressed={isCompleted}
                  className={`group flex w-full items-start gap-3.5 rounded-2xl border p-4 text-left transition ${
                    isCompleted
                      ? 'border-emerald-400/25 bg-emerald-950/20'
                      : 'border-white/10 bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.05]'
                  }`}
                >
                  <span className="mt-0.5 shrink-0">
                    {isCompleted ? (
                      <CheckSquare className="h-5 w-5 text-emerald-400" />
                    ) : (
                      <Square className="h-5 w-5 text-slate-400 group-hover:text-cyan-300" />
                    )}
                  </span>

                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <p
                        className={`text-sm font-semibold transition ${
                          isCompleted
                            ? 'text-slate-400 line-through'
                            : 'text-white'
                        }`}
                      >
                        {task.task}
                      </p>

                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold uppercase ${priorityClass}`}
                        >
                          {task.priority}
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                            isCompleted
                              ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300'
                              : 'border-slate-500/30 bg-slate-800/70 text-slate-300'
                          }`}
                        >
                          {isCompleted ? 'Completed' : 'Pending'}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
                      <span className="text-violet-300">{task.category}</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-indigo-400" />
                        {task.dueWindow}
                      </span>
                      <span className="inline-flex items-center gap-1 text-cyan-300/90">
                        <User className="h-3.5 w-3.5" />
                        {task.assignedTo || 'Operations Lead'}
                      </span>
                    </div>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
