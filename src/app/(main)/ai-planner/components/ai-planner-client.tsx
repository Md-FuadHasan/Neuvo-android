'use client';

import React from 'react';
import {
  Sparkles,
  Bot,
  PieChart as PieChartIcon,
  Info,
  DollarSign,
  PiggyBank,
  Landmark,
  Wallet,
} from 'lucide-react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import {
  generateBudgetBlueprint,
  type BudgetBlueprint,
} from '@/lib/financial-engine';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useDataCache } from '@/hooks/use-data-cache';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/hooks/use-auth';
import { useOnlineStatus } from '@/hooks/use-online-status';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from 'recharts';

type State = {
  message: string;
  data: BudgetBlueprint | null;
};

const COLORS = [
  'hsl(var(--chart-1))',
  'hsl(var(--chart-2))',
  'hsl(var(--chart-3))',
  'hsl(var(--chart-4))',
  'hsl(var(--chart-5))',
  'hsl(var(--primary))',
  'hsl(var(--accent))',
];

export function AiPlannerClient() {
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const { isOnline } = useOnlineStatus();
  const {
    transactions,
    savingsGoals,
    loans,
    purchases,
    loading: dataIsLoading,
    currencySymbol,
  } = useDataCache();
  const [state, setState] = React.useState<State | null>(null);
  const [isPending, setIsPending] = React.useState(false);

  async function handleGeneratePlan() {
    if (!user || !profile) {
      toast({
        title: 'Authentication Error',
        description: 'You must be signed in to generate a blueprint.',
        variant: 'destructive',
      });
      return;
    }

    if (dataIsLoading) {
      toast({
        title: 'Please wait',
        description: 'Data is still loading. Try again in a moment.',
      });
      return;
    }

    setIsPending(true);
    setState(null);

    try {
      // Deterministic blueprint runs locally so it works 100% offline on Android!
      const result = generateBudgetBlueprint({
        transactions,
        savingsGoals,
        loans: loans.filter((l) => l.status === 'Unpaid'),
        purchases: purchases.filter((p) => (p.amountPaid || 0) < p.totalDue),
        currency: currencySymbol,
      });

      if (!result) {
        const message =
          'Not enough data yet. Please add at least one income and one expense entry first.';
        toast({
          title: 'More Data Needed',
          description: message,
          variant: 'destructive',
        });
        setState({ message, data: null });
        return;
      }

      // Persist blueprint via Firestore (automatically queued offline by IndexedDB persistence)
      try {
        const blueprintRef = collection(
          db,
          `users/${user.uid}/financialBlueprints`
        );
        await addDoc(blueprintRef, {
          ...result,
          generatedAt: serverTimestamp(),
        });
      } catch (saveError) {
        console.warn('Blueprint generated locally; cloud save queued/deferred:', saveError);
      }

      setState({ message: 'success', data: result });
      toast({
        title: 'Blueprint Ready',
        description: isOnline
          ? 'Your personalized budget blueprint has been saved.'
          : 'Generated offline. It will sync to the cloud when you reconnect.',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error?.message || 'An unexpected error occurred.',
        variant: 'destructive',
      });
    } finally {
      setIsPending(false);
    }
  }

  const isLoading = isPending || dataIsLoading;

  const renderResult = () => {
    if (isLoading) {
      return (
        <div className="flex flex-col items-center justify-center text-center p-8 space-y-3">
          <Bot className="h-12 w-12 text-primary" />
          <h3 className="text-lg font-semibold">Analyzing your ledger...</h3>
          <p className="text-sm text-muted-foreground">
            Calculating category averages, debt allocations, and savings targets.
          </p>
          <Skeleton className="h-4 w-3/4 mt-2" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      );
    }

    if (!state?.data) {
      return (
        <Card className="flex flex-col items-center justify-center text-center p-6 sm:p-10 shadow-neumorphic rounded-2xl bg-card">
          <CardHeader className="items-center">
            <div className="bg-primary/10 p-4 rounded-2xl">
              <Sparkles className="h-10 w-10 text-primary" />
            </div>
            <CardTitle className="mt-4">Ready for your Financial Blueprint?</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm sm:text-base text-muted-foreground max-w-md mx-auto leading-relaxed">
              Analyze your recorded income, expenses, unpaid loans, and savings goals to build a tailored monthly budget plan — even while offline.
            </p>
            {state?.message && state.message !== 'success' && (
              <p className="text-xs text-destructive">{state.message}</p>
            )}
          </CardContent>
          <CardFooter>
            <Button
              size="lg"
              onClick={handleGeneratePlan}
              disabled={isLoading}
              className="min-h-[48px] px-6 rounded-xl text-base font-semibold"
            >
              <Sparkles className="mr-2 h-5 w-5" />
              Generate My Blueprint
            </Button>
          </CardFooter>
        </Card>
      );
    }

    const { data } = state;
    const chartData = data.budgetBreakdown
      .filter((item) => item.recommendedAmount > 0)
      .map((item) => ({
        name: item.category,
        value: Number(item.recommendedAmount.toFixed(2)),
      }));

    return (
      <div className="space-y-6 pb-6">
        <Card className="shadow-neumorphic rounded-2xl bg-card">
          <CardHeader>
            <CardTitle>Your Financial Blueprint</CardTitle>
            <CardDescription className="leading-relaxed">
              {data.summary}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
              <div className="flex flex-col gap-1.5 p-4 rounded-xl bg-muted/50">
                <DollarSign className="h-5 w-5 text-emerald-600" />
                <span className="text-xs text-muted-foreground">Avg. Monthly Income</span>
                <span className="text-lg sm:text-xl font-bold font-mono tabular-nums">
                  {currencySymbol}
                  {data.monthlyIncome.toFixed(2)}
                </span>
              </div>
              <div className="flex flex-col gap-1.5 p-4 rounded-xl bg-muted/50">
                <Wallet className="h-5 w-5 text-amber-600" />
                <span className="text-xs text-muted-foreground">Expense Budget</span>
                <span className="text-lg sm:text-xl font-bold font-mono tabular-nums">
                  {currencySymbol}
                  {data.totalBudget.toFixed(2)}
                </span>
              </div>
              <div className="flex flex-col gap-1.5 p-4 rounded-xl bg-muted/50">
                <Landmark className="h-5 w-5 text-destructive" />
                <span className="text-xs text-muted-foreground">Debt Repayment</span>
                <span className="text-lg sm:text-xl font-bold font-mono tabular-nums">
                  {currencySymbol}
                  {data.amountForDebt.toFixed(2)}
                </span>
              </div>
              <div className="flex flex-col gap-1.5 p-4 rounded-xl bg-muted/50">
                <PiggyBank className="h-5 w-5 text-primary" />
                <span className="text-xs text-muted-foreground">Target Savings</span>
                <span className="text-lg sm:text-xl font-bold font-mono tabular-nums">
                  {currencySymbol}
                  {data.amountForSavings.toFixed(2)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <Card className="lg:col-span-3 shadow-neumorphic rounded-2xl bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <PieChartIcon className="h-5 w-5 text-primary" />
                Budget Breakdown
              </CardTitle>
              <CardDescription>
                Recommended monthly allocation compared with your actual average.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-80 pr-3">
                <div className="divide-y divide-border">
                  {data.budgetBreakdown.map((item) => (
                    <div
                      key={item.category}
                      className="py-3 flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-sm text-foreground">
                          {item.category}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {item.comment}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-sm font-semibold font-mono tabular-nums text-foreground">
                          {currencySymbol}
                          {item.recommendedAmount.toFixed(2)}
                          <span className="font-sans font-normal text-xs text-muted-foreground">
                            {' '}
                            / target
                          </span>
                        </p>
                        <p className="text-xs font-mono tabular-nums text-muted-foreground">
                          {currencySymbol}
                          {item.actualAmount.toFixed(2)}
                          <span className="font-sans"> avg actual</span>
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2 shadow-neumorphic rounded-2xl bg-card flex flex-col">
            <CardHeader className="text-center pb-2">
              <CardTitle className="text-lg">Visual Breakdown</CardTitle>
            </CardHeader>
            <CardContent className="flex-1 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      borderColor: 'hsl(var(--border))',
                      borderRadius: 'var(--radius)',
                    }}
                    formatter={(value: number) => `${currencySymbol}${value.toFixed(2)}`}
                  />
                  <Pie
                    data={chartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    labelLine={false}
                    label={({
                      cx,
                      cy,
                      midAngle,
                      innerRadius,
                      outerRadius,
                      percent,
                    }) => {
                      const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
                      const x = cx + radius * Math.cos(-midAngle * (Math.PI / 180));
                      const y = cy + radius * Math.sin(-midAngle * (Math.PI / 180));
                      return percent > 0.05 ? (
                        <text
                          x={x}
                          y={y}
                          fill="white"
                          fontSize={12}
                          textAnchor="middle"
                          dominantBaseline="central"
                        >
                          {`${(percent * 100).toFixed(0)}%`}
                        </text>
                      ) : null;
                    }}
                  >
                    {chartData.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        <Alert className="rounded-2xl bg-card shadow-neumorphic">
          <Info className="h-4 w-4 text-primary" />
          <AlertTitle className="text-base font-semibold">
            Top Recommendations
          </AlertTitle>
          <AlertDescription>
            <ul className="list-disc pl-5 space-y-1.5 mt-2 text-sm text-muted-foreground">
              {data.topRecommendations.map((tip, index) => (
                <li key={index}>{tip}</li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-muted-foreground">
              For informational budgeting purposes only — not licensed financial advice.
            </p>
          </AlertDescription>
        </Alert>

        <div className="flex justify-center">
          <Button
            size="lg"
            variant="outline"
            onClick={handleGeneratePlan}
            disabled={isLoading}
            className="min-h-[48px] px-6 rounded-xl"
          >
            <Sparkles className="mr-2 h-4 w-4" />
            Regenerate Blueprint
          </Button>
        </div>
      </div>
    );
  };

  return <div className="h-full">{renderResult()}</div>;
}
