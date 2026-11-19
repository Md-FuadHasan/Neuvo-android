
'use client';

import { useState, type ReactNode } from 'react';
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
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';
import { updateLoan } from '@/lib/firebase/firestore';
import type { Loan } from '@/lib/types';

export function EditLoanDialog({ 
    loan, 
    onUpdateLoan, 
    children 
}: { 
    loan: Loan; 
    onUpdateLoan: (loan: Loan) => void;
    children: ReactNode;
}) {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [lender, setLender] = useState(loan.lender);
  const [borrower, setBorrower] = useState(loan.borrower);
  const [amount, setAmount] = useState(loan.amount.toString());
  const [amountPaid, setAmountPaid] = useState((loan.amountPaid || 0).toString());
  const [dueDate, setDueDate] = useState(loan.dueDate);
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

    const updatedLoanData: Omit<Loan, 'id' | 'dueDate'> & { id: string; dueDate: Date } = { 
        ...loan,
        lender, 
        borrower, 
        amount: parsedAmount,
        amountPaid: parsedAmountPaid,
        dueDate: new Date(dueDate), 
        status: parsedAmountPaid >= parsedAmount ? 'Paid' : 'Unpaid'
    };

    try {
        await updateLoan(user.uid, updatedLoanData);
        onUpdateLoan({ ...updatedLoanData, dueDate: updatedLoanData.dueDate.toISOString().split('T')[0] });
        toast({
            title: "Loan Updated",
            description: "The loan record has been successfully updated.",
        });
        setIsOpen(false);
    } catch (error) {
        toast({
            title: "Error",
            description: "Failed to update loan.",
            variant: "destructive"
        })
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Loan</DialogTitle>
          <DialogDescription>
            Update the details of your loan record.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
            <div className="space-y-2">
                <Label htmlFor="lender-edit">Lender</Label>
                <Input id="lender-edit" value={lender} onChange={(e) => setLender(e.target.value)} />
            </div>
            <div className="space-y-2">
                <Label htmlFor="borrower-edit">Borrower</Label>
                <Input id="borrower-edit" value={borrower} onChange={(e) => setBorrower(e.target.value)} />
            </div>
            <div className="space-y-2">
                <Label htmlFor="amount-edit">Total Amount</Label>
                <Input id="amount-edit" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} />
            </div>
            <div className="space-y-2">
                <Label htmlFor="amountPaid-edit">Amount Paid</Label>
                <Input id="amountPaid-edit" type="number" value={amountPaid} onChange={(e) => setAmountPaid(e.target.value)} />
            </div>
            <div className="space-y-2">
                <Label htmlFor="dueDate-edit">Due Date</Label>
                <Input id="dueDate-edit" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </div>
        </div>
        <DialogFooter>
          <Button type="button" onClick={handleSubmit}>Save changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
