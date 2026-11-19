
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
import { addTransaction } from '@/lib/firebase/firestore';

export function AddIncomeDialog({ onAddIncome }: { onAddIncome: (income: any) => void }) {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState('');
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

    const newIncome = { 
        name, 
        category, 
        amount: parseFloat(amount), 
        date: new Date(date), 
        method: 'Card' as const, 
        type: 'Income' as const 
    };
    
    try {
        const newId = await addTransaction(user.uid, newIncome);
        onAddIncome({ ...newIncome, id: newId, date: newIncome.date.toISOString().split('T')[0] });
        toast({
            title: "Income Added",
            description: `Income from "${name}" has been added.`,
        });
        setIsOpen(false);
        setName('');
        setCategory('');
        setAmount('');
        setDate('');
    } catch (error) {
        toast({
            title: "Error",
            description: "Failed to add income.",
            variant: "destructive"
        })
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" /> Add Income
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add New Income</DialogTitle>
          <DialogDescription>
            Enter the details of your new income source. Click save when you're done.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
            <div className="space-y-2">
                <Label htmlFor="name">Name / Source</Label>
                <Input id="name" value={name} onChange={e => setName(e.target.value)} placeholder="e.g., Monthly Salary" />
            </div>
            <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Input id="category" value={category} onChange={e => setCategory(e.target.value)} placeholder="e.g., Salary" />
            </div>
            <div className="space-y-2">
                <Label htmlFor="amount">Amount</Label>
                <Input id="amount" type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="e.g., 5000" />
            </div>
            <div className="space-y-2">
                <Label htmlFor="date">Date</Label>
                <Input id="date" type="date" value={date} onChange={e => setDate(e.target.value)} />
            </div>
        </div>
        <DialogFooter>
          <Button type="button" onClick={handleSubmit}>Save income</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
