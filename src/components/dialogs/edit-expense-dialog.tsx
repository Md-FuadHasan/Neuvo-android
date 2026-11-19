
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { useAuth } from '@/hooks/use-auth';
import { updateTransaction } from '@/lib/firebase/firestore';
import type { Transaction } from '@/lib/types';

export function EditExpenseDialog({ 
    expense, 
    onUpdateExpense, 
    children 
}: { 
    expense: Transaction;
    onUpdateExpense: (expense: Transaction) => void;
    children: ReactNode 
}) {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState(expense.name);
  const [category, setCategory] = useState(expense.category);
  const [amount, setAmount] = useState(expense.amount.toString());
  const [date, setDate] = useState(expense.date);
  const [method, setMethod] = useState(expense.method);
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
    
    const updatedExpense: Omit<Transaction, 'id' | 'date'> & { id: string; date: Date } = {
        ...expense,
        name,
        category,
        amount: parseFloat(amount),
        date: new Date(date),
        method,
    };

    try {
        await updateTransaction(user.uid, updatedExpense);
        onUpdateExpense({ ...updatedExpense, date: updatedExpense.date.toISOString().split('T')[0] });
        toast({
            title: "Expense Updated",
            description: `Expense "${name}" has been updated.`,
        });
        setIsOpen(false);
    } catch (error) {
         toast({
            title: "Error",
            description: "Failed to update expense.",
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
          <DialogTitle>Edit Expense</DialogTitle>
          <DialogDescription>
            Update the details of your expense. Click save when you're done.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
            <div className="space-y-2">
                <Label htmlFor="name-edit">Name</Label>
                <Input id="name-edit" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Coffee" />
            </div>
            <div className="space-y-2">
                <Label htmlFor="category-edit">Category</Label>
                <Input id="category-edit" value={category} onChange={e => setCategory(e.target.value)} placeholder="e.g. Food" />
            </div>
            <div className="space-y-2">
                <Label htmlFor="amount-edit">Amount</Label>
                <Input id="amount-edit" type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="e.g. 4.50" />
            </div>
            <div className="space-y-2">
                <Label htmlFor="date-edit">Date</Label>
                <Input id="date-edit" type="date" value={date} onChange={e => setDate(e.target.value)} />
            </div>
            <div className="space-y-2">
                <Label htmlFor="method-edit">Method</Label>
                <Select onValueChange={(value) => setMethod(value as any)} defaultValue={method}>
                    <SelectTrigger id="method-edit">
                        <SelectValue placeholder="Select a method" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="Card">Card</SelectItem>
                        <SelectItem value="Cash">Cash</SelectItem>
                    </SelectContent>
                </Select>
            </div>
        </div>
        <DialogFooter>
          <Button type="button" onClick={handleSubmit}>Save changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

    
