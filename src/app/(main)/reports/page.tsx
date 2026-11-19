
'use client';

import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { FileDown, Loader2 } from 'lucide-react';
import { ReportDataTable } from './components/report-data-table';
import { generatePdf } from './components/pdf-generator';
import { useDataCache } from '@/hooks/use-data-cache';
import type { Transaction, SavingsGoal, Loan, Purchase } from '@/lib/types';
import { subMonths, isWithinInterval, parseISO } from 'date-fns';
import { useAuth } from '@/hooks/use-auth';

export type ReportType =
  | 'all'
  | 'income'
  | 'expenses'
  | 'savingsGoals'
  | 'loans'
  | 'purchases';

export type Timeframe = '3m' | '6m' | '12m' | '24m';

const timeframes: {value: Timeframe, label: string}[] = [
    { value: '3m', label: 'Last 3 Months' },
    { value: '6m', label: 'Last 6 Months' },
    { value: '12m', label: 'Last 12 Months' },
    { value: '24m', label: 'Last 2 Years' },
];

export type ReportData = {
  [key: string]: any[];
};

export default function ReportsPage() {
  const { toast } = useToast();
  const { profile } = useAuth();
  const [reportType, setReportType] = useState<ReportType>('all');
  const [timeframe, setTimeframe] = useState<Timeframe>('6m');
  const [isGenerating, setIsGenerating] = useState(false);
  const [reportData, setReportData] = useState<ReportData | null>(null);

  const { transactions, savingsGoals, loans, purchases, loading: dataIsLoading } = useDataCache();

  const handleGenerateReport = () => {
    setIsGenerating(true);

    const now = new Date();
    let monthsToSubtract = 3;
    if (timeframe === '6m') monthsToSubtract = 6;
    if (timeframe === '12m') monthsToSubtract = 12;
    if (timeframe === '24m') monthsToSubtract = 24;
    const startDate = subMonths(now, monthsToSubtract);
    const dateRange = { start: startDate, end: now };

    const getDateFromItem = (item: any): Date => {
        const dateField = item.dueDate || item.deadline || item.date;
        return parseISO(dateField);
    }
    
    const filteredData: ReportData = {};
    
    const allDataSources: { key: ReportType; data: any[]; } = {
        income: { data: transactions.filter(t => t.type === 'Income') },
        expenses: { data: transactions.filter(t => t.type === 'Expense') },
        savingsGoals: { data: savingsGoals },
        loans: { data: loans },
        purchases: { data: purchases },
        all: { data: [] } // 'all' is a special case handled below
    };

    if (reportType === 'all') {
      Object.keys(allDataSources).forEach(key => {
        if (key === 'all') return;
        const source = allDataSources[key as keyof typeof allDataSources];
        filteredData[key] = source.data.filter((item: any) => {
            try {
                return isWithinInterval(getDateFromItem(item), dateRange)
            } catch (e) {
                return false;
            }
        });
      });
    } else {
      const source = allDataSources[reportType];
      filteredData[reportType] = source.data.filter((item: any) => {
           try {
                return isWithinInterval(getDateFromItem(item), dateRange)
            } catch (e) {
                return false;
            }
      });
    }

    setReportData(filteredData);
    
    const hasData = Object.values(filteredData).some(arr => arr.length > 0);
    if (!hasData) {
      toast({
          title: 'No Data Found',
          description: 'There is no data available for the selected criteria.',
      });
    } else {
      toast({
          title: 'Report Generated',
          description: 'Your data is now displayed in the table below.',
      });
    }

    setIsGenerating(false);
  };

  const handleDownloadReport = async () => {
    if (!reportData) {
        toast({
            title: 'No Report Data',
            description: 'Please generate a report before downloading.',
            variant: 'destructive',
        });
        return;
    }

    const hasData = Object.values(reportData).some(arr => arr && arr.length > 0);
    if (!hasData) {
        toast({
            title: 'Empty Report',
            description: 'There is no data to download for the selected criteria.',
            variant: 'destructive',
        });
        return;
    }

    const timeframeLabel = timeframes.find(t => t.value === timeframe)?.label || '';
    const reportName = reportType === 'all' ? 'Comprehensive Financial' : (reportType.charAt(0).toUpperCase() + reportType.slice(1));
    const reportTitle = `${reportName} Report (${timeframeLabel})`;
    const fileName = `${reportType}-report-${timeframe}`;
    
    try {
        await generatePdf(reportData, reportType, reportTitle, fileName, profile?.currency || 'USD');
    } catch (error) {
        console.error("Error downloading PDF:", error);
        toast({
            title: 'Download Failed',
            description: 'There was a problem creating the PDF file.',
            variant: 'destructive',
        })
    }
  };

  return (
    <div className="flex flex-col gap-6 h-full">
      <header>
        <h1 className="text-3xl font-bold">Report Generator</h1>
        <p className="text-muted-foreground">
          Filter and view your financial data, then download as a PDF.
        </p>
      </header>
      <Card className="shadow-neumorphic">
        <CardHeader>
          <CardTitle>Report Controls</CardTitle>
          <CardDescription>
            Select the data type and timeframe, then click 'View Data' to populate the table below.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Select value={reportType} onValueChange={(v) => setReportType(v as ReportType)}>
            <SelectTrigger className="md:col-span-1 shadow-neumorphic">
              <SelectValue placeholder="Report Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Comprehensive Report</SelectItem>
              <SelectItem value="income">Income</SelectItem>
              <SelectItem value="expenses">Expenses</SelectItem>
              <SelectItem value="savingsGoals">Savings Goals</SelectItem>
              <SelectItem value="loans">Loans</SelectItem>
              <SelectItem value="purchases">Purchases</SelectItem>
            </SelectContent>
          </Select>
          <Select value={timeframe} onValueChange={(v) => setTimeframe(v as Timeframe)}>
            <SelectTrigger className="md:col-span-1 shadow-neumorphic">
              <SelectValue placeholder="Timeframe" />
            </SelectTrigger>
            <SelectContent>
              {timeframes.map((t) => (
                <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={handleGenerateReport} disabled={isGenerating || dataIsLoading} className="md:col-span-1">
            {(isGenerating || dataIsLoading) ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Fetching...</> : 'View Data'}
          </Button>
           <Button onClick={handleDownloadReport} disabled={!reportData || isGenerating} className="md:col-span-1">
              <FileDown className="mr-2 h-4 w-4" />
              Download as PDF
          </Button>
        </CardContent>
      </Card>

      <Card className="flex-1 flex flex-col shadow-neumorphic min-h-0">
          <CardHeader>
              <CardTitle>Data View</CardTitle>
              <CardDescription>
                  Your filtered data is displayed below. Use the download button above to export.
              </CardDescription>
          </CardHeader>
          <CardContent className="flex-1 p-0 overflow-hidden">
            <ReportDataTable data={reportData} loading={isGenerating || dataIsLoading} type={reportType} />
          </CardContent>
      </Card>
    </div>
  );
}
