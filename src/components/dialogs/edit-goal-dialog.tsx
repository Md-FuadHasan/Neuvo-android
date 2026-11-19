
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
import type { SavingsGoal } from '@/lib/types';
import { useAuth } from '@/hooks/use-auth';
import { updateSavingsGoal } from '@/lib/firebase/firestore';

export function EditGoalDialog({ 
    goal, 
    onUpdateGoal,
    children 
}: { 
    goal: SavingsGoal; 
    onUpdateGoal: (goal: SavingsGoal) => void;
    children: ReactNode;
}) {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState(goal.name);
  const [source, setSource] = useState(goal.source);
  const [targetAmount, setTargetAmount] = useState(goal.targetAmount.toString());
  const [currentAmount, setCurrentAmount] = useState(goal.currentAmount.toString());
  const [deadline, setDeadline] = useState(goal.deadline);
  const { toast } = useToast();

  const handleSubmit = async () => {
     if (!user) {
        toast({ title: "Error", description: "You must be logged in.", variant: "destructive" });
        return;
    }
    if (!name || !source || !targetAmount || !deadline) {
        toast({
            title: "Error",
            description: "Please fill out all required fields.",
            variant: "destructive",
        });
        return;
    }
    
    const updatedGoalData: Omit<SavingsGoal, 'id' | 'deadline'> & { id: string; deadline: Date } = { 
        ...goal,
        name,
        source,
        targetAmount: parseFloat(targetAmount), 
        currentAmount: parseFloat(currentAmount), 
        deadline: new Date(deadline)
    };

    try {
        await updateSavingsGoal(user.uid, updatedGoalData);
        onUpdateGoal({ ...updatedGoalData, deadline: updatedGoalData.deadline.toISOString().split('T')[0] });
        setIsOpen(false);
    } catch (error) {
        toast({
            title: "Error",
            description: "Failed to update savings goal.",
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
          <DialogTitle>Edit Savings Goal</DialogTitle>
          <DialogDescription>
            Update the details of your savings goal.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
            <div className="space-y-2">
                <Label htmlFor="name-edit">Goal Name</Label>
                <Input id="name-edit" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-2">
                <Label htmlFor="source-edit">Source</Label>
                <Input id="source-edit" value={source} onChange={(e) => setSource(e.target.value)} />
            </div>
            <div className="space-y-2">
                <Label htmlFor="targetAmount-edit">Target Amount</Label>
                <Input id="targetAmount-edit" type="number" value={targetAmount} onChange={(e) => setTargetAmount(e.target.value)} />
            </div>
            <div className="space-y-2">
                <Label htmlFor="currentAmount-edit">Current Amount</Label>
                <Input id="currentAmount-edit" type="number" value={currentAmount} onChange={(e) => setCurrentAmount(e.target.value)} />
            </div>
            <div className="space-y-2">
                <Label htmlFor="deadline-edit">Deadline</Label>
                <Input id="deadline-edit" type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
            </div>
        </div>
        <DialogFooter>
          <Button type="button" onClick={handleSubmit}>Save changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
