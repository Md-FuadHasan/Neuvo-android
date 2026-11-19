
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Transaction } from '@/lib/types';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useDataCache } from '@/hooks/use-data-cache';
import { format, parseISO } from 'date-fns';

export function RecentTransactions({ transactions }: { transactions: Transaction[] }) {
  const recentTransactions = transactions.slice(0, 10);
  const { currencySymbol } = useDataCache();

  return (
    <Card className="bg-background rounded-2xl shadow-neumorphic hover:shadow-neumorphic-lifted transition-all duration-200 h-full">
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>Your latest financial movements.</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[268px]">
          <div className="space-y-4">
            {recentTransactions.length > 0 ? (
                recentTransactions.map((transaction) => (
                <div key={transaction.id} className="flex items-center">
                    <div className="flex-1 space-y-1">
                    <p className="text-sm font-medium leading-none">{transaction.name}</p>
                    <p className="text-xs text-muted-foreground">{format(parseISO(transaction.date), 'dd-MM-yyyy')}</p>
                    </div>
                    <div className={cn('text-sm font-medium', transaction.type === 'Income' ? 'text-green-600' : 'text-red-600')}>
                    {transaction.type === 'Income' ? '+' : '-'}
                    {currencySymbol}{transaction.amount.toFixed(2)}
                    </div>
                </div>
                ))
            ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
                    <p>No recent transactions found.</p>
                </div>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
