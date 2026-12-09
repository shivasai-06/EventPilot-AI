import {
  LayoutDashboard,
  PlusCircle,
  FolderKanban,
  Settings,
  X,
  Menu,
  Layers,
  FileCheck2,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { NAV_ITEMS } from '../data/constants';

const ICON_MAP = {
  overview: LayoutDashboard,
  'create-event': PlusCircle,
  'my-plans': FolderKanban,
  settings: Settings,
};

export function Sidebar({
  activeTab,
  onSelectTab,
  mobileOpen,
  onCloseMobile,
  hasLatestPlan = false,
  plansCount = 0,
}) {
  const handleNavClick = (tabId) => {
    onSelectTab(tabId);
    onCloseMobile();
  };

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-white/10 bg-[#070B1E]/95 backdrop-blur-2xl transition-transform duration-300 ease-out lg:static lg:translate-x-0 print:hidden ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Primary Navigation"
      >
        {/* Brand header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <BrandLogo />
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation links */}
        <div className="flex-1 overflow-y-auto px-4 py-6">
          <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
            Workspace
          </p>
          <nav className="space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = ICON_MAP[item.id] || LayoutDashboard;
              const isActive = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`group flex w-full items-center gap-3.5 rounded-xl px-3.5 py-3 text-left transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-violet-600/25 via-indigo-600/20 to-cyan-500/15 text-white ring-1 ring-violet-400/35 shadow-[0_8px_24px_rgba(99,102,241,0.18)]'
                      : 'text-slate-400 hover:bg-white/[0.05] hover:text-slate-100'
                  }`}
                >
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
                      isActive
                        ? 'bg-gradient-to-br from-violet-500 to-cyan-400 text-white shadow-md shadow-indigo-500/30'
                        : 'bg-white/[0.04] text-slate-400 group-hover:bg-white/[0.08] group-hover:text-white'
                    }`}
                  >
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-semibold">
                        {item.label}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {item.id === 'my-plans' && plansCount > 0 && (
                          <span className="rounded-full bg-indigo-500/20 px-1.5 py-0.5 text-[10px] font-bold text-indigo-200">
                            {plansCount}
                          </span>
                        )}
                        {isActive && (
                          <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.9)]" />
                        )}
                      </div>
                    </div>
                    <p className="truncate text-xs text-slate-500 group-hover:text-slate-400">
                      {item.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </nav>

          {hasLatestPlan && (
            <div className="mt-6 border-t border-white/10 pt-5">
              <p className="mb-2.5 px-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                Active Output
              </p>
              <button
                type="button"
                onClick={() => handleNavClick('results')}
                className={`group flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition ${
                  activeTab === 'results'
                    ? 'bg-gradient-to-r from-violet-600/25 to-cyan-500/20 text-white ring-1 ring-cyan-400/40'
                    : 'border border-white/10 bg-white/[0.03] text-cyan-200 hover:bg-white/[0.08]'
                }`}
              >
                <FileCheck2 className="h-4.5 w-4.5 shrink-0 text-cyan-300" />
                <span className="truncate">Latest Blueprint</span>
              </button>
            </div>
          )}
        </div>

        {/* Step Status Footer */}
        <div className="border-t border-white/10 p-4">
          <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-slate-900/90 to-indigo-950/40 p-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-300 ring-1 ring-indigo-400/25">
                <Layers className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-white">
                  Step 4 · QA & Polish
                </p>
                <p className="text-[11px] text-cyan-300">
                  Demo Mode Active
                </p>
              </div>
            </div>
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-4/5 rounded-full bg-gradient-to-r from-violet-500 to-cyan-400" />
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

export function MobileTopBar({ onOpenMobile }) {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/10 bg-[#070B1E]/85 px-4 py-3.5 backdrop-blur-xl lg:hidden print:hidden">
      <BrandLogo />
      <button
        type="button"
        onClick={onOpenMobile}
        className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2 text-sm font-medium text-slate-200 transition hover:bg-white/10"
        aria-label="Open navigation menu"
      >
        <Menu className="h-4.5 w-4.5" />
        <span>Menu</span>
      </button>
    </header>
  );
}
