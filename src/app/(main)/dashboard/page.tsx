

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
import { format, parseISO, startOfMonth, endOfMonth, isWithinInterval, subMonths } from 'date-fns';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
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
import type { Transaction, Loan, Purchase } from '@/lib/types';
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
  const isPositiveChange = (isPositiveTrend && percentage >= 0) || (!isPositiveTrend && percentage < 0);
  
  return (
    <Card className="bg-background rounded-2xl shadow-neumorphic hover:shadow-neumorphic-lifted transition-all duration-200">
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-4">
            <div className={`p-3 rounded-lg ${iconBg}`}>
              <Icon className="h-6 w-6 text-white" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">{title}</p>
              <p className="text-2xl font-bold">{value}</p>
            </div>
          </div>
           {percentage !== 0 && (
            <div
                className={`flex items-center space-x-1 text-sm font-medium ${
                isPositiveChange ? 'text-green-500' : 'text-red-500'
                }`}
            >
                <Arrow className="h-4 w-4" />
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
    onClick: onClick,
    className: cn(onClick && "cursor-pointer"),
  };

  const content = (
      <div className="flex items-center space-x-4 p-2 rounded-lg hover:bg-background/80">
        <div className="p-3 bg-primary/10 rounded-full shadow-neumorphic">
          <Icon className="h-5 w-5 text-primary" />
        </div>
        <div>
          <p className="font-semibold">{title}</p>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
      </div>
  );

  if (href) {
    return <Link href={href} {...commonProps}>{content}</Link>;
  }

  return <div {...commonProps}>{content}</div>;
};

export default function DashboardPage() {
  const { user, profile } = useAuth();
  const { transactions, savingsGoals, loans, purchases, loading, currencySymbol } = useDataCache();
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
    totalCurrentSavings,
    totalTargetSavings,
    savingsProgress,
  } = React.useMemo(() => {
    if (!currentDate) return {
        totalIncome: 0, totalExpenses: 0, totalPayables: 0,
        incomeChange: 0, expensesChange: 0, payablesChange: 0,
        netWorth: 0, upcomingLoan: null, relevantSavingsGoal: null,
        monthlyBudget: 0, budgetSpent: 0, topSpendingCategory: null,
        totalCurrentSavings: 0, totalTargetSavings: 0, savingsProgress: 0,
    };
    
    // --- MONTHLY DATA FOR PERCENTAGE CHANGE ---
    const startOfCurrentMonth = startOfMonth(currentDate);
    const endOfCurrentMonth = endOfMonth(currentDate);
    const startOfLastMonth = startOfMonth(subMonths(currentDate, 1));
    const endOfLastMonth = endOfMonth(subMonths(currentDate, 1));

    const currentMonthTransactions = transactions.filter(t => isWithinInterval(new Date(t.date), { start: startOfCurrentMonth, end: endOfCurrentMonth }));
    const lastMonthTransactions = transactions.filter(t => isWithinInterval(new Date(t.date), { start: startOfLastMonth, end: endOfLastMonth }));
    
    const currentMonthIncome = currentMonthTransactions.filter(t => t.type === 'Income').reduce((acc, t) => acc + t.amount, 0);
    const lastMonthIncome = lastMonthTransactions.filter(t => t.type === 'Income').reduce((acc, t) => acc + t.amount, 0);

    const currentMonthExpenses = currentMonthTransactions.filter(t => t.type === 'Expense').reduce((acc, t) => acc + t.amount, 0);
    const lastMonthExpensesTotal = lastMonthTransactions.filter(t => t.type === 'Expense').reduce((acc, t) => acc + t.amount, 0);
    
    const currentMonthNewPayables = [
        ...loans.filter(l => isWithinInterval(new Date(l.dueDate), { start: startOfCurrentMonth, end: endOfCurrentMonth })),
        ...purchases.filter(p => isWithinInterval(new Date(p.dueDate), { start: startOfCurrentMonth, end: endOfCurrentMonth })),
    ].reduce((acc, item) => acc + ('amount' in item ? item.amount : item.totalDue), 0);
    
    const lastMonthNewPayables = [
        ...loans.filter(l => isWithinInterval(new Date(l.dueDate), { start: startOfLastMonth, end: endOfLastMonth })),
        ...purchases.filter(p => isWithinInterval(new Date(p.dueDate), { start: startOfLastMonth, end: endOfLastMonth })),
    ].reduce((acc, item) => acc + ('amount' in item ? item.amount : item.totalDue), 0);
    
    // --- OVERALL TOTALS FOR CARD DISPLAY ---
    const totalIncome = transactions.filter((t) => t.type === 'Income').reduce((acc, t) => acc + t.amount, 0);
    const totalExpenses = transactions.filter((t) => t.type === 'Expense').reduce((acc, t) => acc + t.amount, 0);
    
    const totalCurrentSavings = savingsGoals.reduce((acc, g) => acc + g.currentAmount, 0);
    const totalTargetSavings = savingsGoals.reduce((acc, g) => acc + g.targetAmount, 0);
    const savingsProgress = totalTargetSavings > 0 ? (totalCurrentSavings / totalTargetSavings) * 100 : 0;
    
    const outstandingLoans = loans.filter((l) => l.status === 'Unpaid').reduce((acc, l) => acc + (l.amount - (l.amountPaid || 0)), 0);
    const outstandingPurchases = purchases.filter(p => (p.amountPaid || 0) < p.totalDue).reduce((acc, p) => acc + (p.totalDue - (p.amountPaid || 0)), 0);
    const totalPayables = outstandingLoans + outstandingPurchases;
    
    // --- CALCULATIONS ---
    const netWorth = totalIncome - totalExpenses + totalCurrentSavings - totalPayables;
    const incomeChange = calculatePercentageChange(currentMonthIncome, lastMonthIncome);
    const expensesChange = calculatePercentageChange(currentMonthExpenses, lastMonthExpensesTotal);
    const payablesChange = calculatePercentageChange(currentMonthNewPayables, lastMonthNewPayables);
    
    const budget = profile?.monthlyBudget || (lastMonthExpensesTotal > 0 ? lastMonthExpensesTotal : 2500);
    
    const spendingByCategory = currentMonthTransactions.filter(t => t.type === 'Expense').reduce((acc, t) => {
        acc[t.category] = (acc[t.category] || 0) + t.amount;
        return acc;
    }, {} as Record<string, number>);

    const topSpendingCategory = Object.keys(spendingByCategory).length > 0
        ? Object.entries(spendingByCategory).sort((a, b) => b[1] - a[1])[0][0]
        : null;

    const upcomingLoan = loans.filter((l) => l.status === 'Unpaid').sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())[0];
    const relevantSavingsGoal = savingsGoals.filter(g => g.currentAmount < g.targetAmount).sort((a,b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())[0];
    
    return {
        totalIncome, totalExpenses, totalPayables,
        incomeChange, expensesChange, payablesChange,
        netWorth, upcomingLoan, relevantSavingsGoal,
        monthlyBudget: budget, budgetSpent: currentMonthExpenses, topSpendingCategory,
        totalCurrentSavings, totalTargetSavings, savingsProgress
    };
  }, [transactions, savingsGoals, loans, purchases, currentDate, profile]);

  const budgetProgress = monthlyBudget > 0 ? (budgetSpent / monthlyBudget) * 100 : 0;
  
  if (loading) {
    return (
      <div className="flex flex-col gap-6 h-full mb-8">
        <header className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
          <div>
            <Skeleton className="h-9 w-72 mb-2" />
            <Skeleton className="h-5 w-96" />
          </div>
          <Skeleton className="h-10 w-full sm:w-[280px] rounded-md" />
        </header>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="flex flex-col gap-6">
            <Skeleton className="h-[130px] rounded-2xl" />
            <Skeleton className="h-[130px] rounded-2xl" />
          </div>
          <Skeleton className="h-[284px] rounded-2xl" />
        </div>
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6"><Skeleton className="h-[325px] rounded-2xl" /></div>
          <div className="lg:col-span-3"><Skeleton className="h-[268px] rounded-2xl" /></div>
          <div className="lg:col-span-3"><Skeleton className="h-[268px] rounded-2xl" /></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 flex flex-col mb-8 pb-8">
      <header className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            Financial Dashboard
          </h1>
          <p className="text-muted-foreground">
            Welcome back, {user?.displayName || 'User'}! Here's your financial overview.
          </p>
        </div>
        <div
          className={cn(
            'w-full md:w-auto justify-start text-left font-normal flex items-center gap-2 p-2 rounded-md bg-gradient-to-r from-primary to-accent text-primary-foreground'
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {currentDate ? format(currentDate, 'MMMM do, yyyy') : <span>Loading date...</span>}
        </div>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Income"
          value={`${currencySymbol}${totalIncome.toFixed(2)}`}
          percentage={incomeChange}
          icon={TrendingUp}
          iconBg="bg-blue-400"
          isPositiveTrend={true}
        />
        <StatCard
          title="Total Expenses"
          value={`${currencySymbol}${totalExpenses.toFixed(2)}`}
          percentage={expensesChange}
          icon={TrendingDown}
          iconBg="bg-orange-400"
          isPositiveTrend={false}
        />
        <Card className="bg-background rounded-2xl shadow-neumorphic hover:shadow-neumorphic-lifted transition-all duration-200">
             <CardContent className="p-4 flex items-center gap-4">
                <div className={`p-3 rounded-lg bg-teal-400`}>
                    <PiggyBank className="h-6 w-6 text-white" />
                </div>
                <div className="flex-1">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-sm text-muted-foreground">Savings Target</p>
                            <p className="text-xl font-bold">{currencySymbol}{totalTargetSavings.toFixed(2)}</p>
                        </div>
                         <p className="text-sm font-medium text-teal-500">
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
          iconBg="bg-pink-400"
          isPositiveTrend={false}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="flex flex-col gap-6">
          <Card className="bg-background rounded-2xl shadow-neumorphic hover:shadow-neumorphic-lifted transition-all duration-200">
             <CardContent className="p-6 flex flex-col justify-center h-full">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-muted-foreground">Net Worth</p>
                  <p className="text-3xl font-bold text-green-600">
                    {currencySymbol}{netWorth.toFixed(2)}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Great job! Keep building your wealth.
                  </p>
                </div>
                <div className="p-3 bg-gradient-to-br from-green-400 to-blue-500 rounded-full cursor-pointer shadow-neumorphic hover:shadow-neumorphic-lifted transition-transform">
                  <DollarSign className="h-6 w-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-background rounded-2xl shadow-neumorphic hover:shadow-neumorphic-lifted transition-all duration-200">
            <CardContent className="p-6 flex flex-col justify-center h-full">
              <div className="flex justify-between items-center mb-2">
                <div>
                  <p className="text-muted-foreground">Monthly Budget</p>
                  <p className="text-2xl font-bold">
                    {currencySymbol}{budgetSpent.toFixed(2)} /{' '}
                    <span className="text-muted-foreground">
                      {currencySymbol}{monthlyBudget.toFixed(2)}
                    </span>
                  </p>
                </div>
                <div className="p-3 bg-gradient-to-br from-primary to-accent rounded-full cursor-pointer shadow-neumorphic hover:shadow-neumorphic-lifted transition-transform">
                  <Banknote className="h-6 w-6 text-white" />
                </div>
              </div>
              <Progress value={budgetProgress} className="h-3" />
            </CardContent>
          </Card>
        </div>
        <Card className="bg-background rounded-2xl shadow-neumorphic hover:shadow-neumorphic-lifted transition-all duration-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="text-accent h-6 w-6" />
              <span>AI Suggestions</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {upcomingLoan && (
              <div className="flex items-center gap-4 p-4 rounded-lg bg-gradient-to-r from-primary to-accent">
                <Lightbulb className="h-8 w-8 text-yellow-300 flex-shrink-0" />
                <p className="text-primary-foreground">
                  Don't forget! Your loan of{' '}
                  <span className="font-bold">
                    {currencySymbol}{(upcomingLoan.amount - (upcomingLoan.amountPaid || 0)).toFixed(2)}
                  </span>{' '}
                  to{' '}
                  <span className="font-bold">{upcomingLoan.lender}</span> is
                  due on{' '}
                  <span className="font-bold">{format(new Date(upcomingLoan.dueDate), 'dd-MM-yyyy')}</span>.
                </p>
              </div>
            )}
            {relevantSavingsGoal && (
                <p className="text-muted-foreground">
                Consider allocating an extra 5% of your income towards your{' '}
                <span className="font-medium text-foreground">'{relevantSavingsGoal.name}'</span> savings goal to reach it faster.
                </p>
            )}
            {topSpendingCategory && (
                <p className="text-muted-foreground">
                Your spending on <span className="font-medium text-foreground">'{topSpendingCategory}'</span> is a bit high this month. Try the{' '}
                <Link
                    href="/ai-planner"
                    className="text-primary hover:underline font-medium"
                >
                    AI Planner
                </Link>{' '}
                for a budget review.
                </p>
            )}
             {!upcomingLoan && !relevantSavingsGoal && !topSpendingCategory && (
                <p className="text-muted-foreground text-center p-4">
                    You're on top of things! No immediate suggestions.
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
          <Card className="bg-background rounded-2xl shadow-neumorphic hover:shadow-neumorphic-lifted transition-all duration-200 h-full">
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <QuickAction
                icon={CircleDollarSign}
                title="Add Income"
                description="Record new income source"
                href="/income"
              />
              <QuickAction
                icon={ArrowLeftRight}
                title="Log Expense"
                description="Track your spending"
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
                description="Plan for the future"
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
