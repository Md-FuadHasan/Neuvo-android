
'use client';

import { useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { SavingsGoal } from "@/lib/types";
import { AddGoalDialog } from "@/components/dialogs/add-goal-dialog";
import { EditGoalDialog } from "@/components/dialogs/edit-goal-dialog";
import { Button } from "@/components/ui/button";
import { Trash2, Edit, Search, MoreHorizontal, PiggyBank, Target } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/use-auth";
import { deleteSavingsGoal as deleteGoalFromDb } from "@/lib/firebase/firestore";
import { Skeleton } from "@/components/ui/skeleton";
import { useDataCache } from "@/hooks/use-data-cache";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { format, parseISO } from "date-fns";
import { GoalProgressCircle } from "@/components/savings/goal-progress-circle";

export default function SavingsPage() {
    const { user } = useAuth();
    const { savingsGoals, loading, currencySymbol, addLocalSavingsGoal, updateLocalSavingsGoal, deleteLocalSavingsGoal } = useDataCache();
    const [searchQuery, setSearchQuery] = useState('');
    const { toast } = useToast();

    const handleUpdateGoal = (updatedGoal: SavingsGoal) => {
        updateLocalSavingsGoal(updatedGoal);
        toast({
            title: "Goal Updated",
            description: `"${updatedGoal.name}" has been updated.`
        });
    };

    const handleDeleteGoal = async (goalId: string) => {
        if (!user) return;
        try {
            await deleteGoalFromDb(user.uid, goalId);
            deleteLocalSavingsGoal(goalId);
            toast({
                title: "Goal Deleted",
                description: "The savings goal has been removed.",
                variant: "destructive"
            })
        } catch (error) {
             toast({
                title: "Error",
                description: "Failed to delete savings goal.",
                variant: "destructive"
            })
        }
    };

    const filteredGoals = useMemo(() => {
        return savingsGoals.filter(goal =>
            goal.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            goal.source.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [savingsGoals, searchQuery]);
    
    const totalCurrentSavings = useMemo(() => {
        return savingsGoals.reduce((acc, curr) => acc + curr.currentAmount, 0);
    }, [savingsGoals]);

    const totalTargetSavings = useMemo(() => {
        return savingsGoals.reduce((acc, curr) => acc + curr.targetAmount, 0);
    }, [savingsGoals]);

    return (
        <div className="flex flex-col h-full gap-6">
            <header className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold">Savings Goals</h1>
                    <p className="text-muted-foreground">Create and track progress towards your financial goals.</p>
                </div>
                <div className="grid grid-cols-2 gap-4 w-full md:w-auto">
                    <Card className="bg-background rounded-xl shadow-neumorphic">
                        <CardContent className="p-3">
                           <div className="flex items-center space-x-4">
                                <div className="p-3 rounded-full bg-gradient-to-br from-blue-400 to-green-500">
                                    <PiggyBank className="h-5 w-5 text-white" />
                                </div>
                                <div>
                                    <p className="text-xs text-muted-foreground">Total Saved</p>
                                    <p className="text-xl font-bold">{currencySymbol}{totalCurrentSavings.toFixed(2)}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                     <Card className="bg-background rounded-xl shadow-neumorphic">
                        <CardContent className="p-3">
                           <div className="flex items-center space-x-4">
                                <div className="p-3 rounded-full bg-gradient-to-br from-teal-400 to-emerald-500">
                                    <Target className="h-5 w-5 text-white" />
                                </div>
                                <div>
                                    <p className="text-xs text-muted-foreground">Total Target</p>
                                    <p className="text-xl font-bold">{currencySymbol}{totalTargetSavings.toFixed(2)}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </header>
            <Card className="bg-background flex-1 flex flex-col shadow-neumorphic min-h-0">
                <CardHeader className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                        <CardTitle>Your Goals</CardTitle>
                        <CardDescription>A list of all your savings goals.</CardDescription>
                    </div>
                     <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
                         <div className="relative w-full sm:w-64">
                           <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                           <Input
                                type="search"
                                placeholder="Search by goal or source..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-8 w-full shadow-neumorphic"
                            />
                        </div>
                        <AddGoalDialog onAddGoal={addLocalSavingsGoal} />
                    </div>
                </CardHeader>
                <CardContent className="flex-1 p-0 overflow-hidden">
                    <div className="relative h-full overflow-auto">
                        <Table className="min-w-full relative border-collapse text-sm">
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="whitespace-nowrap px-6 py-1.5">Goal</TableHead>
                                    <TableHead className="whitespace-nowrap px-6 py-1.5">Source</TableHead>
                                    <TableHead className="whitespace-nowrap px-6 py-1.5 min-w-[250px]">Progress</TableHead>
                                    <TableHead className="whitespace-nowrap px-6 py-1.5">Deadline</TableHead>
                                    <TableHead className="whitespace-nowrap px-6 py-1.5 text-center">Target Achieved</TableHead>
                                    <TableHead className="text-right whitespace-nowrap px-6 py-1.5">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {loading ? (
                                    Array.from({ length: 10 }).map((_, i) => (
                                        <TableRow key={i}>
                                            <TableCell className="px-6 py-1"><Skeleton className="h-5 w-32" /></TableCell>
                                            <TableCell className="px-6 py-1"><Skeleton className="h-5 w-20" /></TableCell>
                                            <TableCell className="px-6 py-1"><Skeleton className="h-5 w-full" /></TableCell>
                                            <TableCell className="px-6 py-1"><Skeleton className="h-5 w-24" /></TableCell>
                                            <TableCell className="px-6 py-1"><div className="flex justify-center"><Skeleton className="h-10 w-10 rounded-full" /></div></TableCell>
                                            <TableCell className="text-right px-6 py-1"><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                                        </TableRow>
                                    ))
                                ) : filteredGoals.length > 0 ? (
                                    filteredGoals.map((goal) => (
                                        <TableRow key={goal.id}>
                                            <TableCell className="font-medium whitespace-nowrap px-6 py-1">{goal.name}</TableCell>
                                            <TableCell className="px-6 py-1"><Badge variant="outline">{goal.source}</Badge></TableCell>
                                            <TableCell className="px-6 py-1">
                                                <div className="text-sm">
                                                    <span className="font-bold text-foreground">{currencySymbol}{goal.currentAmount.toLocaleString()}</span>
                                                    <span className="text-muted-foreground"> of {currencySymbol}{goal.targetAmount.toLocaleString()}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="whitespace-nowrap px-6 py-1">{format(parseISO(goal.deadline), 'dd-MM-yyyy')}</TableCell>
                                            <TableCell className="px-6 py-1">
                                                <div className="flex justify-center">
                                                    <GoalProgressCircle currentAmount={goal.currentAmount} targetAmount={goal.targetAmount} />
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-right px-6 py-1">
                                                 <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                                                            <MoreHorizontal className="h-4 w-4" />
                                                            <span className="sr-only">Actions</span>
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <EditGoalDialog goal={goal} onUpdateGoal={handleUpdateGoal}>
                                                            <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                                                                <Edit className="mr-2 h-4 w-4" /> Edit
                                                            </DropdownMenuItem>
                                                        </EditGoalDialog>
                                                        <AlertDialog>
                                                            <AlertDialogTrigger asChild>
                                                                <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="text-destructive focus:text-destructive">
                                                                    <Trash2 className="mr-2 h-4 w-4" /> Delete
                                                                </DropdownMenuItem>
                                                            </AlertDialogTrigger>
                                                            <AlertDialogContent>
                                                                <AlertDialogHeader>
                                                                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                                                    <AlertDialogDescription>
                                                                        This action cannot be undone. This will permanently delete your
                                                                        savings goal "{goal.name}".
                                                                    </AlertDialogDescription>
                                                                </AlertDialogHeader>
                                                                <AlertDialogFooter>
                                                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                                    <AlertDialogAction onClick={() => handleDeleteGoal(goal.id)}>
                                                                        Continue
                                                                    </AlertDialogAction>
                                                                </AlertDialogFooter>
                                                            </AlertDialogContent>
                                                        </AlertDialog>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                     <TableRow>
                                        <TableCell colSpan={6} className="h-24 text-center">
                                            No savings goals found.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
