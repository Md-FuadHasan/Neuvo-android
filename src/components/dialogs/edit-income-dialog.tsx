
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
import { updateTransaction } from '@/lib/firebase/firestore';
import type { Transaction } from '@/lib/types';

export function EditIncomeDialog({ 
    income, 
    onUpdateIncome, 
    children 
}: { 
    income: Transaction; 
    onUpdateIncome: (income: Transaction) => void;
    children: ReactNode;
}) {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState(income.name);
  const [category, setCategory] = useState(income.category);
  const [amount, setAmount] = useState(income.amount.toString());
  const [date, setDate] = useState(income.date);
  const { toast } = useToast();

  const handleSubmit = async () => {
    if (!user) {
        toast({ title: "Error", description: "You must be logged in.", variant: "destructive" });
        return;
    }
    if (!name || !category || !amount || !date) {
        toast({
            title: "Error",
            description: "Please fill out all fields.",
            variant: "destructive",
        });
        return;
    }

    const updatedIncome: Omit<Transaction, 'id' | 'date'> & { id: string; date: Date } = {
        ...income,
        name,
        category,
        amount: parseFloat(amount),
        date: new Date(date),
    };
    
    try {
        await updateTransaction(user.uid, updatedIncome);
        onUpdateIncome({ ...updatedIncome, date: updatedIncome.date.toISOString().split('T')[0] });
        toast({
            title: "Income Updated",
            description: `Income from "${name}" has been updated.`,
        });
        setIsOpen(false);
    } catch (error) {
        toast({
            title: "Error",
            description: "Failed to update income.",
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
          <DialogTitle>Edit Income</DialogTitle>
          <DialogDescription>
            Update the details of your income source. Click save when you're done.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
            <div className="space-y-2">
                <Label htmlFor="name-edit">Name / Source</Label>
                <Input id="name-edit" value={name} onChange={e => setName(e.target.value)} placeholder="e.g., Monthly Salary" />
            </div>
            <div className="space-y-2">
                <Label htmlFor="category-edit">Category</Label>
                <Input id="category-edit" value={category} onChange={e => setCategory(e.target.value)} placeholder="e.g., Salary" />
            </div>
            <div className="space-y-2">
                <Label htmlFor="amount-edit">Amount</Label>
                <Input id="amount-edit" type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="e.g., 5000" />
            </div>
            <div className="space-y-2">
                <Label htmlFor="date-edit">Date</Label>
                <Input id="date-edit" type="date" value={date} onChange={e => setDate(e.target.value)} />
            </div>
        </div>
        <DialogFooter>
          <Button type="button" onClick={handleSubmit}>Save changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
