
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PlusCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';
import { addLoan } from '@/lib/firebase/firestore';
import type { Loan } from '@/lib/types';

export function AddLoanDialog({ onAddLoan }: { onAddLoan: (loan: any) => void }) {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [lender, setLender] = useState('');
  const [borrower, setBorrower] = useState('');
  const [amount, setAmount] = useState('');
  const [amountPaid, setAmountPaid] = useState('0');
  const [dueDate, setDueDate] = useState('');
  const { toast } = useToast();

  const handleSubmit = async () => {
    if (!user) {
        toast({ title: "Error", description: "You must be logged in.", variant: "destructive" });
        return;
    }
    if (!lender || !borrower || !amount || !dueDate) {
        toast({
            title: "Error",
            description: "Please fill out all fields.",
            variant: "destructive",
        });
        return;
    }
    
    const parsedAmount = parseFloat(amount);
    const parsedAmountPaid = parseFloat(amountPaid);

    const newLoanData: Omit<Loan, 'id' | 'dueDate'> & { dueDate: Date } = { 
        lender, 
        borrower, 
        amount: parsedAmount,
        amountPaid: parsedAmountPaid, 
        dueDate: new Date(dueDate), 
        status: parsedAmountPaid >= parsedAmount ? 'Paid' : 'Unpaid'
    };

    try {
        const newId = await addLoan(user.uid, newLoanData);
        onAddLoan({ ...newLoanData, id: newId, dueDate: newLoanData.dueDate.toISOString().split('T')[0] });
        toast({
            title: "Loan Added",
            description: "The new loan has been successfully recorded.",
        });
        setIsOpen(false);
        setLender('');
        setBorrower('');
        setAmount('');
        setAmountPaid('0');
        setDueDate('');
    } catch (error) {
        toast({
            title: "Error",
            description: "Failed to add loan.",
            variant: "destructive"
        })
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" /> Add Loan
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add New Loan</DialogTitle>
          <DialogDescription>
            Record a new loan, either borrowed or lent.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
            <div className="space-y-2">
                <Label htmlFor="lender">Lender</Label>
                <Input id="lender" value={lender} onChange={(e) => setLender(e.target.value)} placeholder="e.g., Bank of Example or 'Me'" />
            </div>
            <div className="space-y-2">
                <Label htmlFor="borrower">Borrower</Label>
                <Input id="borrower" value={borrower} onChange={(e) => setBorrower(e.target.value)} placeholder="e.g., John Doe or 'Me'"/>
            </div>
            <div className="space-y-2">
                <Label htmlFor="amount">Amount</Label>
                <Input id="amount" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="e.g., 500" />
            </div>
            <div className="space-y-2">
                <Label htmlFor="amountPaid">Amount Paid (Optional)</Label>
                <Input id="amountPaid" type="number" value={amountPaid} onChange={(e) => setAmountPaid(e.target.value)} placeholder="e.g., 100" />
            </div>
            <div className="space-y-2">
                <Label htmlFor="dueDate">Due Date</Label>
                <Input id="dueDate" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </div>
        </div>
        <DialogFooter>
          <Button type="button" onClick={handleSubmit}>Save loan</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
