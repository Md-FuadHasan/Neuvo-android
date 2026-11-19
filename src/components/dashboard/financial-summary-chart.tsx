
'use client';

import * as React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { Transaction } from '@/lib/types';
import { format, subMonths, startOfMonth, endOfMonth, isWithinInterval, parseISO } from 'date-fns';

type ChartData = {
  name: string;
  income: number;
  expenses: number;
  savings: number;
};

const processData = (transactions: Transaction[], numberOfMonths: number): ChartData[] => {
  const today = new Date();
  const data: ChartData[] = [];
  const monthFormat = "MMM yy";

  // 1. Create a data structure for the last 'numberOfMonths'
  for (let i = numberOfMonths - 1; i >= 0; i--) {
    const targetMonthDate = subMonths(today, i);
    data.push({
      name: format(targetMonthDate, monthFormat),
      income: 0,
      expenses: 0,
      savings: 0,
    });
  }

  // 2. Aggregate transactions into the correct month
  transactions.forEach(transaction => {
    const transactionDate = parseISO(transaction.date);
    const monthKey = format(transactionDate, monthFormat);
    
    const monthIndex = data.findIndex(d => d.name === monthKey);

    if (monthIndex !== -1) {
      if (transaction.type === 'Income') {
        data[monthIndex].income += transaction.amount;
      } else {
        data[monthIndex].expenses += transaction.amount;
      }
    }
  });

  // 3. Calculate savings for each month
  data.forEach(monthData => {
    monthData.savings = monthData.income - monthData.expenses;
  });

  return data;
};

export function FinancialSummaryChart({ transactions }: { transactions: Transaction[] }) {
  const [timeframe, setTimeframe] = React.useState<'6m' | '12m'>('6m');
  const data = processData(transactions, timeframe === '6m' ? 6 : 12);

  return (
    <Card className="bg-background rounded-2xl shadow-neumorphic hover:shadow-neumorphic-lifted transition-all duration-200">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Financial Summary</CardTitle>
        <div className="flex items-center gap-2">
            <Button 
                size="sm" 
                variant={timeframe === '6m' ? 'secondary' : 'ghost'} 
                onClick={() => setTimeframe('6m')}
                className={cn(timeframe === '6m' && 'bg-primary/10 text-primary')}
            >
                6 Months
            </Button>
            <Button 
                size="sm" 
                variant={timeframe === '12m' ? 'secondary' : 'ghost'} 
                onClick={() => setTimeframe('12m')}
                 className={cn(timeframe === '12m' && 'bg-primary/10 text-primary')}
            >
                12 Months
            </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-[265px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{
                top: 5,
                right: 20,
                left: -10,
                bottom: 5,
              }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" tickLine={false} axisLine={false} />
              <YAxis tickLine={false} axisLine={false} tickFormatter={(value) => `$${value/1000}k`} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--background))',
                  borderColor: 'hsl(var(--border))',
                  borderRadius: 'var(--radius)',
                }}
                cursor={{ fill: 'hsl(var(--muted))' }}
              />
              <Legend iconType="circle" wrapperStyle={{ paddingTop: '1rem' }} />
              <Bar dataKey="income" fill="hsl(var(--chart-1))" name="Income" radius={[4, 4, 0, 0]} />
              <Bar dataKey="expenses" fill="hsl(var(--chart-2))" name="Expenses" radius={[4, 4, 0, 0]} />
              <Bar dataKey="savings" fill="hsl(var(--chart-3))" name="Savings" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
