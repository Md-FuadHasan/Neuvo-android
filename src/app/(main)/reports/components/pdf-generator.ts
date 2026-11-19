
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { ReportData, ReportType } from '../page';
import { format } from 'date-fns';
import { getCurrencySymbol } from '@/lib/currencies';
import { Transaction } from '@/lib/types';

declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: any) => jsPDF;
  }
}

let totalPages = 1;

function getHeaders(collectionName: string): string[] {
    const standardHeaders: Record<string, string[]> = {
        income: ['date', 'name', 'category', 'amount'],
        expenses: ['date', 'name', 'category', 'method', 'amount'],
        savingsGoals: ['deadline', 'name', 'source', 'currentAmount', 'targetAmount'],
        loans: ['dueDate', 'lender', 'borrower', 'amount', 'amountPaid', 'status'],
        purchases: ['dueDate', 'shopName', 'totalDue', 'amountPaid', 'items'],
        all: ['date', 'name', 'type', 'category', 'amount'],
    };
    return standardHeaders[collectionName] || [];
}

function capitalizeFirstLetter(string: string) {
    if (!string) return '';
    return string.replace(/([A-Z])/g, ' $1').replace(/^./, (str) => str.toUpperCase());
}

function addHeader(doc: jsPDF, title: string) {
    doc.setFontSize(20);
    doc.setTextColor(40);
    doc.setFont('helvetica', 'bold');
    doc.text(title, doc.internal.pageSize.getWidth() / 2, 22, { align: 'center' });
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.setFont('helvetica', 'normal');
    doc.text(`Report generated on: ${format(new Date(), 'dd-MM-yyyy')}`, doc.internal.pageSize.getWidth() / 2, 28, { align: 'center' });
}

function addFooter(doc: jsPDF) {
    for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text(
            `Page ${i} of ${totalPages}`,
            doc.internal.pageSize.getWidth() / 2,
            doc.internal.pageSize.getHeight() - 10,
            { align: 'center' }
        );
        doc.text(
            'NeuvoPay by Rubaiyat IT Solution',
            doc.internal.pageSize.getWidth() - 20,
            doc.internal.pageSize.getHeight() - 10,
            { align: 'right' }
        )
    }
}

function addSummaryTable(doc: jsPDF, yPos: number, title: string, headers: string[], data: any[][]): number {
    if (data.length === 0) return yPos;

    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text(title, 14, yPos);
    yPos += 8;

    doc.autoTable({
        head: [headers],
        body: data,
        startY: yPos,
        theme: 'striped',
        headStyles: { fillColor: [41, 128, 185], textColor: 255, fontStyle: 'bold' },
        styles: { cellPadding: 2.5, fontSize: 10 },
        columnStyles: {
            0: { halign: 'left', fontStyle: 'bold' },
            1: { halign: 'left' }
        }
    });

    return (doc as any).lastAutoTable.finalY + 15;
}


export async function generatePdf(
  reportData: ReportData,
  reportType: ReportType,
  title: string,
  fileName: string,
  currencyCode: string
): Promise<void> {
  const doc = new jsPDF({
    orientation: 'p',
    unit: 'mm',
    format: 'a4'
  });

  const currencySymbol = currencyCode === 'SAR' ? 'SAR ' : getCurrencySymbol(currencyCode);
  let yPos = 40;

  addHeader(doc, title);

  // --- Main Financial Summary (for comprehensive reports) ---
  if (reportType === 'all' || reportType === 'income' || reportType === 'expenses') {
    const allTransactions: Transaction[] = [
        ...(reportData.income || []), 
        ...(reportData.expenses || []),
        ...(reportData.all || [])
    ];
    const totalIncome = allTransactions.filter(t => t.type === 'Income').reduce((sum, item) => sum + item.amount, 0);
    const totalExpenses = allTransactions.filter(t => t.type === 'Expense').reduce((sum, item) => sum + item.amount, 0);
    const netFlow = totalIncome - totalExpenses;

    const summaryData = [];
    if (totalIncome > 0) {
        summaryData.push(['Total Income', `${currencySymbol}${totalIncome.toFixed(2)}`]);
    }
    if (totalExpenses > 0) {
        summaryData.push(['Total Expenses', `${currencySymbol}${totalExpenses.toFixed(2)}`]);
    }
    if (totalIncome > 0 || totalExpenses > 0) {
        summaryData.push(['Net Cash Flow', `${currencySymbol}${netFlow.toFixed(2)}`]);
    }
    
    if (summaryData.length > 0) {
        yPos = addSummaryTable(doc, yPos, 'Financial Summary', ['Metric', 'Amount'], summaryData);
    }
  }

  // --- Detailed Categorical Summaries ---
  if (reportType === 'expenses' || reportType === 'all') {
    const expenses = (reportData.expenses || (reportData.all || []).filter(t => t.type === 'Expense'));
    if (expenses.length > 0) {
        // By Category
        const byCategory = expenses.reduce((acc, item) => {
            acc[item.category] = (acc[item.category] || 0) + item.amount;
            return acc;
        }, {} as Record<string, number>);
        const categoryData = Object.entries(byCategory).map(([key, val]) => [key, `${currencySymbol}${val.toFixed(2)}`]);
        yPos = addSummaryTable(doc, yPos, 'Expenses by Category', ['Category', 'Total Amount'], categoryData);

        // By Method
        const byMethod = expenses.reduce((acc, item) => {
            acc[item.method] = (acc[item.method] || 0) + item.amount;
            return acc;
        }, {} as Record<string, number>);
        const methodData = Object.entries(byMethod).map(([key, val]) => [key, `${currencySymbol}${val.toFixed(2)}`]);
        yPos = addSummaryTable(doc, yPos, 'Expenses by Method', ['Method', 'Total Amount'], methodData);
    }
  }


  // --- Main Data Table Section ---
  const drawTableFor = (collectionName: keyof ReportData, friendlyTitle: string) => {
    const documents = reportData[collectionName];
    if (!documents || documents.length === 0) return;

    if (yPos > 240) { // Check for page break before drawing title
        doc.addPage();
        yPos = 20; // Reset yPos for new page
    }
    
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text(friendlyTitle, 14, yPos);
    yPos += 10;

    const headers = getHeaders(collectionName as ReportType);
    const body = documents.map((docItem: any) =>
      headers.map((header) => {
          let value = docItem[header];
          if (['amount', 'targetAmount', 'currentAmount', 'totalDue', 'amountPaid'].includes(header)) {
            return `${currencySymbol}${Number(value).toFixed(2)}`;
          }
           if (['date', 'dueDate', 'deadline'].includes(header) && value) {
            try {
                return format(new Date(value), 'dd-MM-yyyy');
            } catch {
                return value; // return original value if formatting fails
            }
          }
          if (header === 'items' && Array.isArray(value)) {
              return value.map(item => `${item.name} (${currencySymbol}${item.amount.toFixed(2)})`).join(', ');
          }
          return value;
      })
    );

     doc.autoTable({
      head: [headers.map(h => capitalizeFirstLetter(h))],
      body,
      startY: yPos,
      theme: 'striped',
      headStyles: { fillColor: [41, 128, 185], textColor: 255, fontStyle: 'bold' },
      styles: { cellPadding: 2.5, fontSize: 9 },
      pageBreak: 'auto',
    });

    yPos = (doc as any).lastAutoTable.finalY + 15;
  }

  if (reportType === 'all') {
    drawTableFor('income', 'Income Transactions');
    drawTableFor('expenses', 'Expense Transactions');
    drawTableFor('savingsGoals', 'Savings Goals');
    drawTableFor('loans', 'Loans');
    drawTableFor('purchases', 'Purchases');
  } else {
    drawTableFor(reportType, `${capitalizeFirstLetter(reportType)} Transactions`);
  }

  totalPages = doc.internal.getNumberOfPages();
  addFooter(doc);
  doc.save(`${fileName}.pdf`);
}
