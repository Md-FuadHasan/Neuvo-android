
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { ReportData } from '@/app/(main)/reports/actions';

declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: any) => jsPDF;
  }
}

function getHeaders(collectionName: string, documents: any[]): string[] {
    if (documents.length === 0) return [];
    
    // Define standard headers to ensure consistent column order
    const standardHeaders: { [key: string]: string[] } = {
        income: ['name', 'category', 'date', 'amount'],
        expenses: ['name', 'category', 'date', 'method', 'amount'],
        savings: ['name', 'source', 'deadline', 'currentAmount', 'targetAmount'],
        loans: ['lender', 'borrower', 'dueDate', 'amount', 'amountPaid', 'status'],
        purchases: ['shopName', 'dueDate', 'totalDue', 'amountPaid', 'items']
    };

    // Use standard headers if available, otherwise get from first document
    let headers = standardHeaders[collectionName] || Object.keys(documents[0]);
    
    // For income/expenses, filter out 'type' as it's redundant
    if (collectionName === 'income' || collectionName === 'expenses') {
        headers = headers.filter(h => h !== 'type' && h !== 'method');
        if (collectionName === 'expenses') {
          headers.splice(3, 0, 'method');
        }
    }

    return headers;
}

export async function generatePdf(
  data: ReportData,
  title: string,
  fileName: string
): Promise<void> {
  const doc = new jsPDF({
    orientation: 'p',
    unit: 'mm',
    format: 'a4'
  });

  let yPos = 20;

  doc.setFontSize(18);
  doc.text(title, 14, yPos);
  yPos += 15;

  for (const [collectionName, documents] of Object.entries(data)) {
    if (documents.length === 0) continue;

    const headers = getHeaders(collectionName, documents);
    const body = documents.map((docItem) =>
      headers.map((header) => {
          const value = docItem[header];
          if (Array.isArray(value)) {
              return value.map(item => `${item.name} (${item.amount})`).join('; ');
          }
          if (typeof value === 'object' && value !== null) {
              return JSON.stringify(value);
          }
          return value;
      })
    );
    
    const collectionTitle = collectionName.charAt(0).toUpperCase() + collectionName.slice(1);
    doc.setFontSize(14);
    doc.text(collectionTitle, 14, yPos);
    yPos += 8;

    doc.autoTable({
      head: [headers.map(h => h.charAt(0).toUpperCase() + h.slice(1))], // Capitalize headers
      body,
      startY: yPos,
      theme: 'grid',
      headStyles: { fillColor: [75, 75, 75] }, // Dark grey header
      didDrawPage: (data) => {
        // Reset yPos for the new page
        yPos = data.cursor?.y ? data.cursor.y + 10 : 20;
      },
    });

    // Get the final Y position from the drawn table to correctly position the next one
    yPos = (doc as any).lastAutoTable.finalY + 15;
    
    // Check if there is enough space for the next table, if not, add a new page
    if (yPos > 250) {
        doc.addPage();
        yPos = 20;
    }
  }

  doc.save(fileName);
}
