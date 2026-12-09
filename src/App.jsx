import { useState, useRef } from 'react';
import { Sidebar, MobileTopBar } from './components/Sidebar';
import { WelcomeHero } from './components/WelcomeHero';
import { EventForm } from './components/EventForm';
import { AgentCards } from './components/AgentCards';
import { RecentEventsEmptyState } from './components/RecentEventsEmptyState';
import { MyPlansView } from './components/MyPlansView';
import { SettingsView } from './components/SettingsView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Results } from './pages/Results';

export function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [generatedPlans, setGeneratedPlans] = useState([]);
  const [latestPlan, setLatestPlan] = useState(null);
  const [workflowState, setWorkflowState] = useState({
    isProcessing: false,
    currentAgent: null,
  });
  const eventFormRef = useRef(null);

  const handleCreateNewEventClick = () => {
    if (activeTab !== 'overview') {
      setActiveTab('create-event');
      return;
    }

    if (eventFormRef.current) {
      eventFormRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
  };

  const handlePlanGenerated = (planResult) => {
    setLatestPlan(planResult);
    setGeneratedPlans((prev) => [planResult, ...prev]);
    setActiveTab('results');
  };

  const handleSelectPlan = (plan) => {
    setLatestPlan(plan);
    setActiveTab('results');
  };

  const handleToggleTask = (planId, taskId) => {
    const toggleList = (checklist = []) =>
      checklist.map((task) =>
        task.id === taskId
          ? {
              ...task,
              status: task.status === 'completed' ? 'pending' : 'completed',
            }
          : task
      );

    setGeneratedPlans((prev) =>
      prev.map((plan) =>
        plan.id === planId
          ? {
              ...plan,
              workhorse: {
                ...plan.workhorse,
                checklist: toggleList(plan.workhorse?.checklist),
              },
            }
          : plan
      )
    );

    setLatestPlan((prev) =>
      prev && prev.id === planId
        ? {
            ...prev,
            workhorse: {
              ...prev.workhorse,
              checklist: toggleList(prev.workhorse?.checklist),
            },
          }
        : prev
    );
  };

  return (
    <div className="flex min-h-screen bg-[#050816] text-slate-100">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        hasLatestPlan={Boolean(latestPlan)}
        plansCount={generatedPlans.length}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <MobileTopBar onOpenMobile={() => setMobileMenuOpen(true)} />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
          <ErrorBoundary onReset={() => setActiveTab('overview')}>
            {activeTab === 'overview' && (
            <div className="animate-fade-slide-up space-y-8">
              <WelcomeHero
                onCreateEvent={handleCreateNewEventClick}
                hasLatestPlan={Boolean(latestPlan)}
                onViewLatestPlan={() => setActiveTab('results')}
              />
              <EventForm
                ref={eventFormRef}
                onPlanGenerated={handlePlanGenerated}
                onWorkflowProgress={setWorkflowState}
              />
              <AgentCards
                activeAgent={workflowState.currentAgent}
                isProcessing={workflowState.isProcessing}
                lastPlan={latestPlan}
              />
              <RecentEventsEmptyState
                plans={generatedPlans}
                onCreateEvent={handleCreateNewEventClick}
                onSelectPlan={handleSelectPlan}
              />
            </div>
          )}

          {activeTab === 'create-event' && (
            <div className="animate-fade-slide-up space-y-8">
              <div className="rounded-3xl border border-white/10 bg-slate-900/55 p-6 backdrop-blur-xl sm:p-8">
                <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                  Create New Event
                </h1>
                <p className="mt-1 text-sm text-slate-400">
                  Define your event scope, target date, INR budget, and expected
                  guest count.
                </p>
              </div>
              <EventForm
                onPlanGenerated={handlePlanGenerated}
                onWorkflowProgress={setWorkflowState}
              />
              <AgentCards
                activeAgent={workflowState.currentAgent}
                isProcessing={workflowState.isProcessing}
                lastPlan={latestPlan}
              />
            </div>
          )}

          {activeTab === 'my-plans' && (
            <MyPlansView
              plans={generatedPlans}
              onGoToCreate={() => setActiveTab('create-event')}
              onSelectPlan={handleSelectPlan}
            />
          )}

          {activeTab === 'results' && (
            <Results
              plan={latestPlan}
              onBackToOverview={() => setActiveTab('overview')}
              onToggleTask={handleToggleTask}
            />
          )}

            {activeTab === 'settings' && <SettingsView />}
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
}

export default App;
