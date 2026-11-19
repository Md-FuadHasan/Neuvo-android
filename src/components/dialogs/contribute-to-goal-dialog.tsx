
'use client';

import { useState, type ReactNode, useEffect } from 'react';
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
import { processSavingsContribution } from '@/lib/firebase/firestore';
import { useDataCache } from '@/hooks/use-data-cache';

export function ContributeToGoalDialog({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { savingsGoals, processContribution } = useDataCache();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedGoalId, setSelectedGoalId] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState('');
  const [method, setMethod] = useState<'Cash' | 'Card'>('Card');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen) {
        setDate(new Date().toISOString().split('T')[0]);
        setSelectedGoalId('');
        setAmount('');
        setMethod('Card');
    }
  }, [isOpen]);

  const activeGoals = savingsGoals.filter(g => g.currentAmount < g.targetAmount);

  const handleSubmit = async () => {
    if (!user) {
        toast({ title: "Error", description: "You must be logged in.", variant: "destructive" });
        return;
    }
    if (!selectedGoalId || !amount || !date) {
        toast({
            title: "Error",
            description: "Please select a goal and fill out all fields.",
            variant: "destructive",
        });
        return;
    }
    
    const contributionAmount = parseFloat(amount);
    const selectedGoal = activeGoals.find(g => g.id === selectedGoalId);
    if (!selectedGoal) {
         toast({ title: "Error", description: "Selected goal not found.", variant: "destructive" });
        return;
    }
    if (contributionAmount > selectedGoal.targetAmount - selectedGoal.currentAmount) {
         toast({ title: "Error", description: "Contribution amount exceeds the remaining amount for this goal.", variant: "destructive" });
        return;
    }

    setIsSubmitting(true);
    try {
        const result = await processSavingsContribution(
            user.uid, 
            selectedGoalId, 
            contributionAmount, 
            new Date(date), 
            method
        );
        processContribution(result);

        toast({
            title: "Contribution Successful",
            description: `Your contribution to "${selectedGoal.name}" has been recorded.`,
        });
        setIsOpen(false);
    } catch (error: any) {
         toast({
            title: "Error",
            description: error.message || "Failed to process contribution.",
            variant: "destructive"
        })
    } finally {
        setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Contribute to Savings Goal</DialogTitle>
          <DialogDescription>
            Select a goal and add funds to it. This will be recorded as an expense.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
            <div className="space-y-2">
                <Label htmlFor="goal">Savings Goal</Label>
                 <Select onValueChange={setSelectedGoalId} value={selectedGoalId}>
                    <SelectTrigger id="goal">
                        <SelectValue placeholder="Select a goal to contribute to" />
                    </SelectTrigger>
                    <SelectContent>
                        {activeGoals.length > 0 ? (
                            activeGoals.map(goal => (
                                <SelectItem key={goal.id} value={goal.id}>{goal.name}</SelectItem>
                            ))
                        ) : (
                            <SelectItem value="none" disabled>No active goals found</SelectItem>
                        )}
                    </SelectContent>
                </Select>
            </div>
            <div className="space-y-2">
                <Label htmlFor="amount">Amount</Label>
                <Input id="amount" type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="e.g. 100.00" />
            </div>
             <div className="space-y-2">
                <Label htmlFor="date">Date</Label>
                <Input id="date" type="date" value={date} onChange={e => setDate(e.target.value)} />
            </div>
            <div className="space-y-2">
                <Label htmlFor="method">Payment Method</Label>
                <Select onValueChange={(value) => setMethod(value as any)} defaultValue={method}>
                    <SelectTrigger id="method">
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
          <Button type="button" onClick={handleSubmit} disabled={isSubmitting || activeGoals.length === 0}>
            {isSubmitting ? 'Saving...' : 'Save Contribution'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
