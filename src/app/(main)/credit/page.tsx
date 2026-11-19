'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import { Bot, Lightbulb, WifiOff, RefreshCw, Info } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { CircularProgress } from '@/components/dashboard/circular-progress';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useDataCache } from '@/hooks/use-data-cache';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { useOnlineStatus } from '@/hooks/use-online-status';

type AdviceTip = {
  title: string;
  content: string;
};

type State = {
  message: string;
  data: {
    analysis: string;
    tips: AdviceTip[];
  } | null;
};

const calculateCreditScore = (
  transactions: any[],
  loans: any[],
  savingsGoals: any[]
): number => {
  if (transactions.length === 0 && loans.length === 0) return 580;

  const totalIncome = transactions
    .filter((t) => t.type === 'Income')
    .reduce((acc, t) => acc + t.amount, 0);
  const totalExpenses = transactions
    .filter((t) => t.type === 'Expense')
    .reduce((acc, t) => acc + t.amount, 0);

  const paidLoans = loans.filter((l) => l.status === 'Paid').length;
  const unpaidLoans = loans.filter((l) => l.status === 'Unpaid').length;

  const totalSavings = savingsGoals.reduce((acc, g) => acc + g.currentAmount, 0);

  let score = 300;

  const debtToIncomeRatio = totalIncome > 0 ? totalExpenses / totalIncome : 1;
  if (debtToIncomeRatio < 0.3) score += 150;
  else if (debtToIncomeRatio < 0.5) score += 100;
  else if (debtToIncomeRatio < 0.7) score += 50;

  const loanRepaymentRatio = loans.length > 0 ? paidLoans / loans.length : 1;
  if (loanRepaymentRatio >= 0.9) score += 150;
  else if (loanRepaymentRatio >= 0.7) score += 100;
  else if (loanRepaymentRatio >= 0.5) score += 50;
  score -= unpaidLoans * 10;

  if (totalSavings > totalIncome * 0.2) score += 100;
  else if (totalSavings > totalIncome * 0.1) score += 50;

  if (transactions.length > 20) score += 50;
  if (transactions.length > 50) score += 50;

  return Math.max(300, Math.min(850, Math.round(score)));
};

export default function CreditPage() {
  const { transactions, loans, savingsGoals, loading: dataLoading } = useDataCache();
  const { isOnline } = useOnlineStatus();
  const { toast } = useToast();
  const [state, setState] = useState<State>({ message: '', data: null });
  const [isPending, setIsPending] = useState(false);
  const [animatedScore, setAnimatedScore] = useState(300);

  const creditScore = useMemo(
    () => calculateCreditScore(transactions, loans, savingsGoals),
    [transactions, loans, savingsGoals]
  );

  useEffect(() => {
    if (!dataLoading && creditScore) {
      const animationDuration = 900;
      const startScore = 300;
      const endScore = creditScore;
      let startTime: number | null = null;
      let frameId = 0;

      const animate = (currentTime: number) => {
        if (!startTime) startTime = currentTime;
        const progress = Math.min((currentTime - startTime) / animationDuration, 1);
        const currentAnimatedScore = Math.floor(
          progress * (endScore - startScore) + startScore
        );
        setAnimatedScore(currentAnimatedScore);

        if (progress < 1) {
          frameId = requestAnimationFrame(animate);
        }
      };

      frameId = requestAnimationFrame(animate);
      return () => cancelAnimationFrame(frameId);
    }
  }, [creditScore, dataLoading]);

  const fetchAdvice = useCallback(async () => {
    if (!isOnline) {
      setState({
        message: 'Connect to the internet to load personalized AI coaching.',
        data: null,
      });
      setIsPending(false);
      return;
    }

    setIsPending(true);
    try {
      const res = await fetch('/api/credit-advice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ creditScore }),
      });
      const result = (await res.json()) as State;

      if (!res.ok || result.message !== 'success') {
        toast({
          title: 'Credit Coach Unavailable',
          description: result.message || 'Could not load coaching tips right now.',
          variant: 'destructive',
        });
      }
      setState(result);
    } catch {
      setState({
        message: 'Network error while contacting the Credit Coach. Tap retry to try again.',
        data: null,
      });
    } finally {
      setIsPending(false);
    }
  }, [creditScore, isOnline, toast]);

  useEffect(() => {
    if (!dataLoading) {
      fetchAdvice();
    }
  }, [dataLoading, fetchAdvice]);

  const scoreTier = useMemo(() => {
    if (creditScore >= 800) return { label: 'Excellent', color: 'text-emerald-600 dark:text-emerald-400' };
    if (creditScore >= 740) return { label: 'Very Good', color: 'text-emerald-500' };
    if (creditScore >= 670) return { label: 'Good', color: 'text-amber-600 dark:text-amber-400' };
    if (creditScore >= 580) return { label: 'Fair', color: 'text-orange-600 dark:text-orange-400' };
    return { label: 'Needs Attention', color: 'text-destructive' };
  }, [creditScore]);

  const isLoading = dataLoading || isPending;

  return (
    <div className="space-y-6 flex flex-col h-full">
      <header>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Credit Score</h1>
        <p className="text-sm sm:text-base text-muted-foreground">
          Estimated financial health score computed locally from your logged activity.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-0">
        <Card className="lg:col-span-1 bg-card shadow-neumorphic rounded-2xl flex flex-col">
          <CardHeader className="items-center text-center">
            <CardTitle>Estimated Score</CardTitle>
            <CardDescription>Computed offline from your NeuvoPay ledger.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center gap-4">
            {dataLoading ? (
              <div className="flex flex-col items-center gap-4">
                <Skeleton className="w-48 h-48 rounded-full" />
                <Skeleton className="h-8 w-32" />
              </div>
            ) : (
              <>
                <div className="font-mono tabular-nums">
                  <CircularProgress
                    progress={(animatedScore / 850) * 100}
                    score={animatedScore}
                  />
                </div>
                <div className={`text-xl font-bold ${scoreTier.color}`}>
                  {scoreTier.label}
                </div>
              </>
            )}
          </CardContent>
          <CardFooter className="flex-col gap-3 text-center">
            {state.data && !isLoading && (
              <p className="text-sm text-muted-foreground leading-relaxed">
                {state.data.analysis}
              </p>
            )}
            <div className="flex items-start gap-2 rounded-xl bg-muted/60 p-3 text-left text-xs text-muted-foreground">
              <Info className="h-4 w-4 shrink-0 mt-0.5 text-primary" />
              <span>
                Internal estimate based solely on data you enter in NeuvoPay. This is not an official credit bureau report.
              </span>
            </div>
          </CardFooter>
        </Card>

        <Card className="lg:col-span-2 bg-card flex flex-col shadow-neumorphic rounded-2xl">
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-amber-500" />
                AI Credit Coach
              </CardTitle>
              <CardDescription>
                Prioritized, educational recommendations based on your score tier.
              </CardDescription>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={fetchAdvice}
              disabled={isLoading || !isOnline}
              className="min-h-[40px] rounded-xl gap-2 shrink-0"
            >
              <RefreshCw className={`h-4 w-4 ${isPending ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </CardHeader>

          <CardContent className="flex-1 p-4 sm:p-6 pt-0 overflow-hidden">
            <ScrollArea className="h-full pr-2">
              {!isOnline ? (
                <div className="flex flex-col items-center justify-center py-12 text-center space-y-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/12 text-amber-600">
                    <WifiOff className="h-6 w-6" />
                  </div>
                  <p className="font-semibold text-foreground">
                    Offline — Your score is still calculated locally
                  </p>
                  <p className="text-sm text-muted-foreground max-w-sm">
                    Reconnect to the internet and tap Refresh to fetch personalized coaching tips.
                  </p>
                </div>
              ) : isLoading ? (
                <div className="space-y-3">
                  <Skeleton className="h-14 w-full rounded-xl" />
                  <Skeleton className="h-14 w-full rounded-xl" />
                  <Skeleton className="h-14 w-full rounded-xl" />
                  <Skeleton className="h-14 w-full rounded-xl" />
                </div>
              ) : state.data && state.data.tips.length > 0 ? (
                <Accordion type="single" collapsible defaultValue="item-0" className="w-full">
                  {state.data.tips.map((tip, index) => (
                    <AccordionItem value={`item-${index}`} key={index}>
                      <AccordionTrigger className="text-left min-h-[48px] hover:no-underline">
                        <span className="font-semibold text-sm sm:text-base">
                          {tip.title}
                        </span>
                      </AccordionTrigger>
                      <AccordionContent className="text-sm text-muted-foreground leading-relaxed">
                        {tip.content}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground text-center space-y-3">
                  <Bot className="h-10 w-10 text-muted-foreground/70" />
                  <p className="text-sm max-w-md">
                    {state.message || 'Could not generate advice at this time.'}
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={fetchAdvice}
                    className="min-h-[44px] rounded-xl gap-2"
                  >
                    <RefreshCw className="h-4 w-4" />
                    Try Again
                  </Button>
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
