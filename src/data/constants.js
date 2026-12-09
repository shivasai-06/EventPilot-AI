export const NAV_ITEMS = [
  {
    id: 'overview',
    label: 'Overview',
    description: 'Command center & team',
  },
  {
    id: 'create-event',
    label: 'Create Event',
    description: 'Configure event brief',
  },
  {
    id: 'my-plans',
    label: 'My Plans',
    description: 'Saved blueprints',
  },
  {
    id: 'settings',
    label: 'Settings',
    description: 'Workspace preferences',
  },
];

export const EVENT_TYPES = [
  { value: 'College Fest', label: 'College Fest', hint: 'Cultural & tech fests' },
  { value: 'Workshop', label: 'Workshop', hint: 'Hands-on learning' },
  { value: 'Birthday', label: 'Birthday', hint: 'Private celebrations' },
  { value: 'Conference', label: 'Conference', hint: 'Summits & keynotes' },
  { value: 'Wedding', label: 'Wedding', hint: 'Multi-day ceremonies' },
  { value: 'Other', label: 'Other', hint: 'Custom gathering' },
];

export const AGENT_PROFILES = [
  {
    id: 'mastermind',
    name: 'MASTERmind',
    role: 'Strategy & Architecture',
    iconName: 'Brain',
    description:
      'Breaks the event into actionable steps and creates strategy.',
    badge: 'Phase 01 · Strategist',
    theme: {
      cardBorder: 'border-violet-500/25 hover:border-violet-400/55',
      cardBg:
        'bg-gradient-to-br from-violet-950/50 via-slate-900/70 to-slate-950/80',
      glow: 'bg-violet-600/20',
      iconWrapper:
        'bg-violet-500/15 text-violet-300 border-violet-400/30 shadow-[0_0_24px_rgba(139,92,246,0.28)]',
      badgeClass: 'bg-violet-500/15 text-violet-300 border-violet-400/25',
      accentBar: 'from-violet-500 via-fuchsia-500 to-purple-400',
      dotColor: 'bg-violet-400',
    },
    highlights: ['Milestone roadmap', 'Budget allocation', 'Vendor sequencing'],
  },
  {
    id: 'workhorse',
    name: 'WORKHORSE',
    role: 'Execution & Deliverables',
    iconName: 'Settings',
    description: 'Executes planning tasks and creates deliverables.',
    badge: 'Phase 02 · Builder',
    theme: {
      cardBorder: 'border-sky-500/25 hover:border-cyan-400/55',
      cardBg:
        'bg-gradient-to-br from-sky-950/50 via-slate-900/70 to-slate-950/80',
      glow: 'bg-sky-500/20',
      iconWrapper:
        'bg-sky-500/15 text-cyan-300 border-cyan-400/30 shadow-[0_0_24px_rgba(56,189,248,0.28)]',
      badgeClass: 'bg-sky-500/15 text-cyan-300 border-cyan-400/25',
      accentBar: 'from-blue-500 via-sky-400 to-cyan-300',
      dotColor: 'bg-cyan-400',
    },
    highlights: ['Run-of-show schedule', 'Task checklists', 'Resource briefs'],
  },
  {
    id: 'devils-advocate',
    name: "DEVIL'S ADVOCATE",
    role: 'Quality & Risk Audit',
    iconName: 'ShieldCheck',
    description:
      'Reviews the plan, identifies mistakes and requests corrections.',
    badge: 'Phase 03 · Auditor',
    theme: {
      cardBorder: 'border-amber-500/25 hover:border-rose-400/55',
      cardBg:
        'bg-gradient-to-br from-rose-950/35 via-slate-900/70 to-slate-950/80',
      glow: 'bg-amber-500/15',
      iconWrapper:
        'bg-amber-500/15 text-amber-300 border-amber-400/30 shadow-[0_0_24px_rgba(245,158,11,0.24)]',
      badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-400/25',
      accentBar: 'from-amber-400 via-orange-500 to-rose-500',
      dotColor: 'bg-amber-400',
    },
    highlights: ['Budget stress-test', 'Logistics gaps', 'Contingency checks'],
  },
];
