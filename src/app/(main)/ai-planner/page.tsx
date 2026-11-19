import { AiPlannerClient } from './components/ai-planner-client';

export default function AIPlannerPage() {
  return (
    <div className="space-y-6 flex flex-col h-full">
      <header>
        <h1 className="text-3xl font-bold">Financial Blueprint</h1>
        <p className="text-muted-foreground">
          Let our intelligent engine analyze your spending and create a personalized budget plan.
        </p>
      </header>
      <div className="flex-1 min-h-0">
        <AiPlannerClient />
      </div>
    </div>
  );
}
