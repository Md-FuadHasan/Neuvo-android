'use client';

import Link from 'next/link';
import * as React from 'react';
import {
  ArrowUp,
  ArrowDown,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Landmark,
  DollarSign,
  Calendar as CalendarIcon,
  CircleDollarSign,
  ArrowLeftRight,
  Target,
  Sparkles,
  Lightbulb,
  Banknote,
  Gift,
} from 'lucide-react';
import {
  format,
  startOfMonth,
  endOfMonth,
  isWithinInterval,
  subMonths,
} from 'date-fns';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { FinancialSummaryChart } from '@/components/dashboard/financial-summary-chart';
import { RecentTransactions } from '@/components/dashboard/recent-transactions';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/use-auth';
import { Skeleton } from '@/components/ui/skeleton';
import { useDataCache } from '@/hooks/use-data-cache';
import { ContributeToGoalDialog } from '@/components/dialogs/contribute-to-goal-dialog';

const calculatePercentageChange = (current: number, previous: number): number => {
  if (previous === 0) {
    return current > 0 ? 100 : 0;
  }
  return ((current - previous) / previous) * 100;
};

const StatCard = ({
  title,
  value,
  percentage,
  icon,
  iconBg,
  isPositiveTrend,
}: {
  title: string;
  value: string;
  percentage: number;
  icon: React.ElementType;
  iconBg: string;
  isPositiveTrend: boolean;
}) => {
  const Icon = icon;
  const Arrow = percentage >= 0 ? ArrowUp : ArrowDown;
  const isPositiveChange =
    (isPositiveTrend && percentage >= 0) ||
    (!isPositiveTrend && percentage < 0);

  return (
    <Card className="bg-card rounded-2xl shadow-neumorphic hover:shadow-neumorphic-lifted transition-shadow duration-200">
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className={cn('p-2.5 rounded-xl shrink-0', iconBg)}>
              <Icon className="h-5 w-5 text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground truncate">
                {title}
              </p>
              <p className="text-xl sm:text-2xl font-bold font-mono tabular-nums tracking-tight truncate">
                {value}
              </p>
            </div>
          </div>
          {percentage !== 0 && (
            <div
              className={cn(
                'flex items-center gap-0.5 text-xs font-semibold font-mono tabular-nums shrink-0',
                isPositiveChange
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-destructive'
              )}
            >
              <Arrow className="h-3.5 w-3.5" />
              <span>{Math.abs(percentage).toFixed(0)}%</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

const QuickAction = ({
  icon,
  title,
  description,
  href,
  onClick,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  href?: string;
  onClick?: () => void;
}) => {
  const Icon = icon;
  const commonProps = {
    onClick,
    className: cn('block', onClick && 'cursor-pointer'),
  };

  const content = (
    <div className="flex items-center gap-3.5 p-2.5 min-h-[56px] rounded-xl hover:bg-muted/70 transition-colors">
      <div className="p-2.5 bg-primary/10 rounded-xl shrink-0">
        <Icon className="h-5 w-5 text-primary" />
      </div>
      <div className="min-w-0">
        <p className="font-semibold text-sm text-foreground leading-tight">
          {title}
        </p>
        <p className="text-xs text-muted-foreground truncate mt-0.5">
          {description}
        </p>
      </div>
    </div>
  );

  if (href) {
    return (
      <Link href={href} {...commonProps}>
        {content}
      </Link>
    );
  }

  return <div {...commonProps}>{content}</div>;
};

export default function DashboardPage() {
  const { user, profile } = useAuth();
  const {
    transactions,
    savingsGoals,
    loans,
    purchases,
    loading,
    currencySymbol,
  } = useDataCache();
  const [currentDate, setCurrentDate] = React.useState<Date | null>(null);

  React.useEffect(() => {
    setCurrentDate(new Date());
  }, []);

  const {
    totalIncome,
    totalExpenses,
    totalPayables,
    incomeChange,
    expensesChange,
    payablesChange,
    netWorth,
    upcomingLoan,
    relevantSavingsGoal,
    monthlyBudget,
    budgetSpent,
    topSpendingCategory,
    totalTargetSavings,
    savingsProgress,
  } = React.useMemo(() => {
    if (!currentDate)
      return {
        totalIncome: 0,
        totalExpenses: 0,
        totalPayables: 0,
        incomeChange: 0,
        expensesChange: 0,
        payablesChange: 0,
        netWorth: 0,
        upcomingLoan: null,
        relevantSavingsGoal: null,
        monthlyBudget: 0,
        budgetSpent: 0,
        topSpendingCategory: null,
        totalTargetSavings: 0,
        savingsProgress: 0,
      };

    const startOfCurrentMonth = startOfMonth(currentDate);
    const endOfCurrentMonth = endOfMonth(currentDate);
    const startOfLastMonth = startOfMonth(subMonths(currentDate, 1));
    const endOfLastMonth = endOfMonth(subMonths(currentDate, 1));

    const currentMonthTransactions = transactions.filter((t) =>
      isWithinInterval(new Date(t.date), {
        start: startOfCurrentMonth,
        end: endOfCurrentMonth,
      })
    );
    const lastMonthTransactions = transactions.filter((t) =>
      isWithinInterval(new Date(t.date), {
        start: startOfLastMonth,
        end: endOfLastMonth,
      })
    );

    const currentMonthIncome = currentMonthTransactions
      .filter((t) => t.type === 'Income')
      .reduce((acc, t) => acc + t.amount, 0);
    const lastMonthIncome = lastMonthTransactions
      .filter((t) => t.type === 'Income')
      .reduce((acc, t) => acc + t.amount, 0);

    const currentMonthExpenses = currentMonthTransactions
      .filter((t) => t.type === 'Expense')
      .reduce((acc, t) => acc + t.amount, 0);
    const lastMonthExpensesTotal = lastMonthTransactions
      .filter((t) => t.type === 'Expense')
      .reduce((acc, t) => acc + t.amount, 0);

    const currentMonthNewPayables = [
      ...loans.filter((l) =>
        isWithinInterval(new Date(l.dueDate), {
          start: startOfCurrentMonth,
          end: endOfCurrentMonth,
        })
      ),
      ...purchases.filter((p) =>
        isWithinInterval(new Date(p.dueDate), {
          start: startOfCurrentMonth,
          end: endOfCurrentMonth,
        })
      ),
    ].reduce((acc, item) => acc + ('amount' in item ? item.amount : item.totalDue), 0);

    const lastMonthNewPayables = [
      ...loans.filter((l) =>
        isWithinInterval(new Date(l.dueDate), {
          start: startOfLastMonth,
          end: endOfLastMonth,
        })
      ),
      ...purchases.filter((p) =>
        isWithinInterval(new Date(p.dueDate), {
          start: startOfLastMonth,
          end: endOfLastMonth,
        })
      ),
    ].reduce((acc, item) => acc + ('amount' in item ? item.amount : item.totalDue), 0);

    const totalIncome = transactions
      .filter((t) => t.type === 'Income')
      .reduce((acc, t) => acc + t.amount, 0);
    const totalExpenses = transactions
      .filter((t) => t.type === 'Expense')
      .reduce((acc, t) => acc + t.amount, 0);

    const totalCurrentSavings = savingsGoals.reduce(
      (acc, g) => acc + g.currentAmount,
      0
    );
    const totalTargetSavings = savingsGoals.reduce(
      (acc, g) => acc + g.targetAmount,
      0
    );
    const savingsProgress =
      totalTargetSavings > 0
        ? Math.min(100, (totalCurrentSavings / totalTargetSavings) * 100)
        : 0;

    const outstandingLoans = loans
      .filter((l) => l.status === 'Unpaid')
      .reduce((acc, l) => acc + (l.amount - (l.amountPaid || 0)), 0);
    const outstandingPurchases = purchases
      .filter((p) => (p.amountPaid || 0) < p.totalDue)
      .reduce((acc, p) => acc + (p.totalDue - (p.amountPaid || 0)), 0);
    const totalPayables = outstandingLoans + outstandingPurchases;

    const netWorth =
      totalIncome - totalExpenses + totalCurrentSavings - totalPayables;
    const incomeChange = calculatePercentageChange(
      currentMonthIncome,
      lastMonthIncome
    );
    const expensesChange = calculatePercentageChange(
      currentMonthExpenses,
      lastMonthExpensesTotal
    );
    const payablesChange = calculatePercentageChange(
      currentMonthNewPayables,
      lastMonthNewPayables
    );

    const budget =
      profile?.monthlyBudget ||
      (lastMonthExpensesTotal > 0 ? lastMonthExpensesTotal : 2500);

    const spendingByCategory = currentMonthTransactions
      .filter((t) => t.type === 'Expense')
      .reduce((acc, t) => {
        acc[t.category] = (acc[t.category] || 0) + t.amount;
        return acc;
      }, {} as Record<string, number>);

    const topSpendingCategory =
      Object.keys(spendingByCategory).length > 0
        ? Object.entries(spendingByCategory).sort((a, b) => b[1] - a[1])[0][0]
        : null;

    const upcomingLoan = loans
      .filter((l) => l.status === 'Unpaid')
      .sort(
        (a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
      )[0];
    const relevantSavingsGoal = savingsGoals
      .filter((g) => g.currentAmount < g.targetAmount)
      .sort(
        (a, b) =>
          new Date(a.deadline).getTime() - new Date(b.deadline).getTime()
      )[0];

    return {
      totalIncome,
      totalExpenses,
      totalPayables,
      incomeChange,
      expensesChange,
      payablesChange,
      netWorth,
      upcomingLoan,
      relevantSavingsGoal,
      monthlyBudget: budget,
      budgetSpent: currentMonthExpenses,
      topSpendingCategory,
      totalTargetSavings,
      savingsProgress,
    };
  }, [transactions, savingsGoals, loans, purchases, currentDate, profile]);

  const budgetProgress =
    monthlyBudget > 0 ? Math.min(100, (budgetSpent / monthlyBudget) * 100) : 0;

  if (loading) {
    return (
      <div className="flex flex-col gap-6 h-full mb-8">
        <header className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
          <div>
            <Skeleton className="h-8 w-56 mb-2" />
            <Skeleton className="h-4 w-72" />
          </div>
          <Skeleton className="h-10 w-44 rounded-xl" />
        </header>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-2xl" />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="flex flex-col gap-6">
            <Skeleton className="h-[130px] rounded-2xl" />
            <Skeleton className="h-[130px] rounded-2xl" />
          </div>
          <Skeleton className="h-[284px] rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 flex flex-col">
      <header className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Financial Dashboard
          </h1>
          <p className="text-sm text-muted-foreground">
            Welcome back, {user?.displayName || 'User'} · Here is your live overview.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-muted-foreground bg-card border border-border px-3.5 py-2 rounded-xl self-start sm:self-auto whitespace-nowrap shrink-0">
          <CalendarIcon className="h-4 w-4 text-primary" />
          {currentDate ? format(currentDate, 'MMMM do, yyyy') : 'Today'}
        </div>
      </header>

      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Income"
          value={`${currencySymbol}${totalIncome.toFixed(2)}`}
          percentage={incomeChange}
          icon={TrendingUp}
          iconBg="bg-emerald-600"
          isPositiveTrend={true}
        />
        <StatCard
          title="Total Expenses"
          value={`${currencySymbol}${totalExpenses.toFixed(2)}`}
          percentage={expensesChange}
          icon={TrendingDown}
          iconBg="bg-amber-500"
          isPositiveTrend={false}
        />
        <Card className="bg-card rounded-2xl shadow-neumorphic hover:shadow-neumorphic-lifted transition-shadow duration-200">
          <CardContent className="p-4 flex items-center gap-3.5">
            <div className="p-2.5 rounded-xl bg-teal-600 shrink-0">
              <PiggyBank className="h-5 w-5 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-start gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-muted-foreground truncate">
                    Savings Target
                  </p>
                  <p className="text-xl font-bold font-mono tabular-nums truncate">
                    {currencySymbol}
                    {totalTargetSavings.toFixed(2)}
                  </p>
                </div>
                <p className="text-xs font-semibold font-mono tabular-nums text-teal-600 dark:text-teal-400">
                  {savingsProgress.toFixed(0)}%
                </p>
              </div>
              <Progress value={savingsProgress} className="h-2 mt-2" />
            </div>
          </CardContent>
        </Card>
        <StatCard
          title="Total Payables"
          value={`${currencySymbol}${totalPayables.toFixed(2)}`}
          percentage={payablesChange}
          icon={Landmark}
          iconBg="bg-rose-600"
          isPositiveTrend={false}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="flex flex-col gap-6">
          <Card className="bg-card rounded-2xl shadow-neumorphic">
            <CardContent className="p-5 sm:p-6 flex flex-col justify-center h-full">
              <div className="flex justify-between items-start gap-4">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">
                    Estimated Net Worth
                  </p>
                  <p
                    className={cn(
                      'text-2xl sm:text-3xl font-bold font-mono tabular-nums mt-1',
                      netWorth >= 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-destructive'
                    )}
                  >
                    {currencySymbol}
                    {netWorth.toFixed(2)}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Income minus expenses plus savings, net of unpaid payables.
                  </p>
                </div>
                <div className="p-3 bg-emerald-600/12 text-emerald-600 dark:text-emerald-400 rounded-xl shrink-0">
                  <DollarSign className="h-5 w-5" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card rounded-2xl shadow-neumorphic">
            <CardContent className="p-5 sm:p-6 flex flex-col justify-center h-full">
              <div className="flex justify-between items-center gap-4 mb-3">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-muted-foreground">
                    Monthly Budget Spent
                  </p>
                  <p className="text-xl sm:text-2xl font-bold font-mono tabular-nums mt-0.5 truncate">
                    {currencySymbol}
                    {budgetSpent.toFixed(2)}{' '}
                    <span className="text-muted-foreground text-base font-normal">
                      / {currencySymbol}
                      {monthlyBudget.toFixed(2)}
                    </span>
                  </p>
                </div>
                <div className="p-3 bg-primary/12 text-primary rounded-xl shrink-0">
                  <Banknote className="h-5 w-5" />
                </div>
              </div>
              <Progress value={budgetProgress} className="h-2.5" />
            </CardContent>
          </Card>
        </div>

        <Card className="bg-card rounded-2xl shadow-neumorphic">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Sparkles className="text-primary h-5 w-5" />
              <span>Smart Insights</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {upcomingLoan && (
              <div className="flex items-start gap-3.5 p-4 rounded-xl bg-primary/10 border border-primary/20">
                <Lightbulb className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <p className="text-foreground leading-relaxed">
                  Upcoming loan balance of{' '}
                  <span className="font-bold font-mono tabular-nums">
                    {currencySymbol}
                    {(
                      upcomingLoan.amount - (upcomingLoan.amountPaid || 0)
                    ).toFixed(2)}
                  </span>{' '}
                  to <span className="font-semibold">{upcomingLoan.lender}</span>{' '}
                  is due on{' '}
                  <span className="font-semibold font-mono tabular-nums">
                    {format(new Date(upcomingLoan.dueDate), 'dd-MM-yyyy')}
                  </span>
                  .
                </p>
              </div>
            )}
            {relevantSavingsGoal && (
              <p className="text-muted-foreground leading-relaxed">
                Allocating an extra 5% of monthly income toward your{' '}
                <span className="font-semibold text-foreground">
                  &ldquo;{relevantSavingsGoal.name}&rdquo;
                </span>{' '}
                savings goal will help you hit your target ahead of schedule.
              </p>
            )}
            {topSpendingCategory && (
              <p className="text-muted-foreground leading-relaxed">
                Highest spending this month is in{' '}
                <span className="font-semibold text-foreground">
                  {topSpendingCategory}
                </span>
                . Review your{' '}
                <Link
                  href="/ai-planner"
                  className="text-primary hover:underline font-semibold"
                >
                  Financial Blueprint
                </Link>{' '}
                for category targets.
              </p>
            )}
            {!upcomingLoan && !relevantSavingsGoal && !topSpendingCategory && (
              <p className="text-muted-foreground text-center py-6">
                Everything is on track. Add income, expenses, or goals to unlock live insights.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <FinancialSummaryChart transactions={transactions} />
        </div>
        <div className="lg:col-span-3">
          <Card className="bg-card rounded-2xl shadow-neumorphic h-full">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1">
              <QuickAction
                icon={CircleDollarSign}
                title="Add Income"
                description="Record a new income source"
                href="/income"
              />
              <QuickAction
                icon={ArrowLeftRight}
                title="Log Expense"
                description="Track cash, card, or credit"
                href="/expenses"
              />
              <ContributeToGoalDialog>
                <QuickAction
                  icon={Gift}
                  title="Contribute to Goal"
                  description="Add funds to a savings goal"
                />
              </ContributeToGoalDialog>
              <QuickAction
                icon={Target}
                title="Set Savings Goal"
                description="Plan a new financial target"
                href="/savings"
              />
            </CardContent>
          </Card>
        </div>
        <div className="lg:col-span-3">
          <RecentTransactions transactions={transactions} />
        </div>
      </div>
    </div>
  );
}
