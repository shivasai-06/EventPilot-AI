import { useState } from 'react';
import { Settings, Bell, IndianRupee, Shield, Check } from 'lucide-react';

export function SettingsView() {
  const [strictValidation, setStrictValidation] = useState(true);
  const [auditReminders, setAuditReminders] = useState(true);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = () => {
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="animate-fade-slide-up space-y-6">
      <div className="rounded-3xl border border-white/10 bg-slate-900/55 p-6 backdrop-blur-xl sm:p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-indigo-400/30 bg-indigo-500/15 text-indigo-300">
            <Settings className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white">
              Workspace Settings
            </h1>
            <p className="text-sm text-slate-400">
              Manage regional defaults and planning preferences for EventPilot
              AI.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="space-y-5 rounded-3xl border border-white/10 bg-slate-900/55 p-6 backdrop-blur-xl">
          <h2 className="text-base font-bold text-white">
            Regional & Currency Defaults
          </h2>

          <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyan-500/15 text-cyan-300">
                <IndianRupee className="h-4.5 w-4.5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">
                  Default Budget Currency
                </p>
                <p className="text-xs text-slate-400">
                  Indian Rupee (INR · ₹) active across all event forms
                </p>
              </div>
            </div>
            <span className="rounded-lg border border-cyan-400/30 bg-cyan-500/10 px-2.5 py-1 text-xs font-semibold text-cyan-300">
              INR (₹)
            </span>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-500/15 text-violet-300">
                <Shield className="h-4.5 w-4.5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">
                  Strict Brief Validation
                </p>
                <p className="text-xs text-slate-400">
                  Prevent past dates and enforce minimum INR budget rules
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={strictValidation}
              onClick={() => setStrictValidation((v) => !v)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border transition-colors ${
                strictValidation
                  ? 'border-cyan-400/50 bg-gradient-to-r from-violet-600 to-cyan-500'
                  : 'border-white/15 bg-slate-800'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                  strictValidation ? 'translate-x-5' : 'translate-x-0.5'
                } mt-0.5`}
              />
            </button>
          </div>
        </div>

        <div className="flex flex-col justify-between space-y-5 rounded-3xl border border-white/10 bg-slate-900/55 p-6 backdrop-blur-xl">
          <div className="space-y-5">
            <h2 className="text-base font-bold text-white">
              Agent & Notification Preferences
            </h2>

            <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/15 text-amber-300">
                  <Bell className="h-4.5 w-4.5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">
                    Devil&apos;s Advocate Risk Alerts
                  </p>
                  <p className="text-xs text-slate-400">
                    Highlight plan corrections automatically in Step 2
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={auditReminders}
                onClick={() => setAuditReminders((v) => !v)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border transition-colors ${
                  auditReminders
                    ? 'border-cyan-400/50 bg-gradient-to-r from-violet-600 to-cyan-500'
                    : 'border-white/15 bg-slate-800'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                    auditReminders ? 'translate-x-5' : 'translate-x-0.5'
                  } mt-0.5`}
                />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-white/10 pt-4">
            <span className="text-xs text-slate-400">
              {savedNotice
                ? 'Preferences updated for this session.'
                : 'Step 1 local UI preferences'}
            </span>
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:from-violet-500 hover:to-cyan-500"
            >
              {savedNotice && <Check className="h-4 w-4" />}
              <span>{savedNotice ? 'Saved' : 'Save Preferences'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
