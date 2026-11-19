
'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ReportData, ReportType } from '../page';
import { FileSearch, Loader2 } from 'lucide-react';
import { useDataCache } from '@/hooks/use-data-cache';
import { format } from 'date-fns';

interface ReportDataTableProps {
  data: ReportData | null;
  loading: boolean;
  type: ReportType;
}

function capitalizeFirstLetter(string: string) {
    if (!string) return '';
    return string.replace(/([A-Z])/g, ' $1').replace(/^./, (str) => str.toUpperCase());
}

const headersConfig: Record<ReportType, string[]> = {
    income: ['date', 'name', 'category', 'amount'],
    expenses: ['date', 'name', 'category', 'method', 'amount'],
    savingsGoals: ['deadline', 'name', 'source', 'currentAmount', 'targetAmount'],
    loans: ['dueDate', 'lender', 'borrower', 'amount', 'amountPaid', 'status'],
    purchases: ['dueDate', 'shopName', 'totalDue', 'amountPaid', 'items'],
    all: ['date', 'name', 'type', 'category', 'amount'],
};

export function ReportDataTable({ data, loading, type }: ReportDataTableProps) {
  const { currencySymbol } = useDataCache();

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-10">
        <Loader2 className="h-16 w-16 mb-4 text-primary/30 animate-spin" />
        <p className='text-lg font-semibold'>Fetching Your Data...</p>
        <p className='text-sm'>Please wait while we generate your report.</p>
      </div>
    );
  }

  const hasData = data && Object.values(data).some(arr => arr && arr.length > 0);

  if (!hasData) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-10">
        <FileSearch className="h-16 w-16 mb-4 text-primary/30" />
        <p className='text-lg font-semibold'>No Data to Display</p>
        <p className='text-sm'>Use the controls above to fetch data for the table.</p>
      </div>
    );
  }

  const dataSources = (type === 'all' 
    ? Object.keys(data).flatMap(key => data[key] || [])
    : data?.[type] || []
  ).map(item => ({ ...item, effectiveDate: item.date || item.dueDate || item.deadline }))
   .sort((a, b) => new Date(b.effectiveDate).getTime() - new Date(a.effectiveDate).getTime());

  const headers = headersConfig[type];

  return (
    <ScrollArea className="h-full">
      <div className="p-0">
          <div className="rounded-md">
            <Table>
              <TableHeader>
                <TableRow>
                  {headers.map((header) => (
                    <TableHead key={header} className="font-bold whitespace-nowrap px-4">{capitalizeFirstLetter(header)}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {dataSources.map((doc, index) => (
                  <TableRow key={doc.id || index}>
                    {headers.map((header) => {
                      let cellData = doc[header];
                      if (['amount', 'targetAmount', 'currentAmount', 'totalDue', 'amountPaid'].includes(header) && typeof cellData === 'number') {
                          cellData = `${currencySymbol}${cellData.toFixed(2)}`;
                      }
                      if (['date', 'dueDate', 'deadline'].includes(header) && cellData) {
                          cellData = format(new Date(cellData), 'dd-MM-yyyy');
                      }
                      if (header === 'items' && Array.isArray(cellData)) {
                          cellData = cellData.map(item => `${item.name} (${currencySymbol}${item.amount})`).join(', ');
                      }
                      return (
                        <TableCell key={header} className="whitespace-nowrap text-sm px-4">{cellData}</TableCell>
                      )
                    })}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
      </div>
    </ScrollArea>
  );
}
