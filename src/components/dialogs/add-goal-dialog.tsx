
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
import type { SavingsGoal } from '@/lib/types';
import { useAuth } from '@/hooks/use-auth';
import { addSavingsGoal } from '@/lib/firebase/firestore';

export function AddGoalDialog({ onAddGoal }: { onAddGoal: (goal: SavingsGoal) => void }) {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState('');
  const [source, setSource] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentAmount, setCurrentAmount] = useState('0');
  const [deadline, setDeadline] = useState('');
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
    
    const newGoalData = { 
        name,
        source, 
        targetAmount: parseFloat(targetAmount), 
        currentAmount: parseFloat(currentAmount), 
        deadline: new Date(deadline)
    };

    try {
        const newId = await addSavingsGoal(user.uid, newGoalData);
        onAddGoal({ ...newGoalData, id: newId, deadline: newGoalData.deadline.toISOString().split('T')[0] });
        toast({
            title: "Goal Added",
            description: `Your new savings goal "${name}" has been added.`,
        });
        setIsOpen(false);
        setName('');
        setSource('');
        setTargetAmount('');
        setCurrentAmount('0');
        setDeadline('');
    } catch (error) {
        toast({
            title: "Error",
            description: "Failed to add savings goal.",
            variant: "destructive"
        })
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" /> Add Goal
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add New Savings Goal</DialogTitle>
          <DialogDescription>
            Set a new financial goal. You can do it!
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
            <div className="space-y-2">
                <Label htmlFor="name">Goal Name</Label>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Vacation Fund" />
            </div>
             <div className="space-y-2">
                <Label htmlFor="source">Source</Label>
                <Input id="source" value={source} onChange={(e) => setSource(e.target.value)} placeholder="e.g., Salary" />
            </div>
            <div className="space-y-2">
                <Label htmlFor="targetAmount">Target Amount</Label>
                <Input id="targetAmount" type="number" value={targetAmount} onChange={(e) => setTargetAmount(e.target.value)} placeholder="e.g., 5000" />
            </div>
            <div className="space-y-2">
                <Label htmlFor="currentAmount">Current Amount (Optional)</Label>
                <Input id="currentAmount" type="number" value={currentAmount} onChange={(e) => setCurrentAmount(e.target.value)} placeholder="e.g., 1500"/>
            </div>
            <div className="space-y-2">
                <Label htmlFor="deadline">Deadline</Label>
                <Input id="deadline" type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
            </div>
        </div>
        <DialogFooter>
          <Button type="button" onClick={handleSubmit}>Save goal</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
