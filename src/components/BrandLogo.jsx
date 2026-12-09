import { Sparkles } from 'lucide-react';

export function BrandLogo({ compact = false }) {
  return (
    <div className="flex items-center gap-3 select-none">
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 via-indigo-500 to-cyan-400 p-[1px] shadow-[0_0_25px_rgba(99,102,241,0.45)]">
        <div className="flex h-full w-full items-center justify-center rounded-[11px] bg-[#070B1E]/90 backdrop-blur-sm">
          <Sparkles className="h-5 w-5 text-cyan-300" />
        </div>
      </div>

      {!compact && (
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <span className="text-base font-bold tracking-tight text-white">
              EventPilot
            </span>
            <span className="rounded-md bg-gradient-to-r from-violet-500/25 to-cyan-500/25 px-1.5 py-0.5 text-[10px] font-semibold tracking-wider text-cyan-300 ring-1 ring-cyan-400/30">
              AI
            </span>
          </div>
          <span className="text-[11px] font-medium text-slate-400">
            PromptWars Edition
          </span>
        </div>
      )}
    </div>
  );
}
