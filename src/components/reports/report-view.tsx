
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ReportData } from './actions';

interface ReportViewProps {
  data: ReportData;
}

export function ReportView({ data }: ReportViewProps) {
  return (
    <ScrollArea className="h-[calc(100vh-400px)]">
      <div className="space-y-8 p-6">
        {Object.entries(data).map(([collectionName, documents]) => {
          if (documents.length === 0) {
            return null;
          }

          const headers = Object.keys(documents[0]);

          return (
            <div key={collectionName}>
              <h3 className="text-xl font-semibold mb-4 text-primary">
                {collectionName.charAt(0).toUpperCase() + collectionName.slice(1)}
              </h3>
              <div className="rounded-md border shadow-neumorphic">
                <Table>
                  <TableHeader>
                    <TableRow>
                      {headers.map((header) => (
                        <TableHead key={header} className="font-bold">{header.charAt(0).toUpperCase() + header.slice(1)}</TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {documents.map((doc, index) => (
                      <TableRow key={index}>
                        {headers.map((header) => {
                          const cellData = doc[header];
                          // Handle arrays (like 'items' in purchases) gracefully
                          const displayData = Array.isArray(cellData) 
                            ? cellData.map(item => `${item.name} (${item.amount})`).join(', ')
                            : typeof cellData === 'object' && cellData !== null 
                            ? JSON.stringify(cellData)
                            : cellData;
                          
                          return (
                            <TableCell key={header} className="whitespace-nowrap">{displayData}</TableCell>
                          )
                        })}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          );
        })}
      </div>
    </ScrollArea>
  );
}
