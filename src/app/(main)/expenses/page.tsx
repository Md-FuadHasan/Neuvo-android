
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useState, useMemo } from "react";
import { AddExpenseDialog } from "@/components/dialogs/add-expense-dialog";
import { Input } from "@/components/ui/input";
import { Search, Edit, Trash2, MoreHorizontal, TrendingDown, Filter } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useDataCache } from "@/hooks/use-data-cache";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { deleteTransaction } from "@/lib/firebase/firestore";
import { EditExpenseDialog } from "@/components/dialogs/edit-expense-dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { format, parseISO, getMonth, getYear } from "date-fns";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Transaction } from "@/lib/types";

export default function ExpensesPage() {
    const { user } = useAuth();
    const { toast } = useToast();
    const { transactions, loading, currencySymbol, addLocalTransaction, updateLocalTransaction, deleteLocalTransaction } = useDataCache();
    const [searchQuery, setSearchQuery] = useState('');
    
    const now = new Date();
    const [selectedMonth, setSelectedMonth] = useState<string>('all');
    const [selectedYear, setSelectedYear] = useState<string>(now.getFullYear().toString());

    const expenseData = useMemo(() => transactions.filter(t => t.type === 'Expense'), [transactions]);
    
    const years = useMemo(() => {
        const expenseYears = new Set(expenseData.map(t => getYear(parseISO(t.date))));
        expenseYears.add(now.getFullYear());
        return Array.from(expenseYears).sort((a,b) => b - a);
    }, [expenseData]);

    const months = useMemo(() => {
        return Array.from({ length: 12 }, (_, i) => ({
          value: i.toString(),
          label: format(new Date(2000, i), 'MMMM'),
        }));
    }, []);

    const filteredData = useMemo(() => {
        return expenseData.filter(transaction => {
            const transactionDate = parseISO(transaction.date);
            const matchesMonth = selectedMonth === 'all' || getMonth(transactionDate).toString() === selectedMonth;
            const matchesYear = selectedYear === 'all' || getYear(transactionDate).toString() === selectedYear;
            const matchesSearch = transaction.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                  transaction.category.toLowerCase().includes(searchQuery.toLowerCase());
            return matchesMonth && matchesYear && matchesSearch;
        });
    }, [expenseData, searchQuery, selectedMonth, selectedYear]);

    const totalExpenses = useMemo(() => {
        return filteredData.reduce((acc, curr) => acc + curr.amount, 0);
    }, [filteredData]);

    const handleDelete = async (transactionId: string) => {
        if (!user) return;
        try {
            await deleteTransaction(user.uid, transactionId, 'Expense');
            deleteLocalTransaction(transactionId);
            toast({ title: "Expense Deleted", description: "The expense has been removed." });
        } catch (error) {
            toast({ title: "Error", description: "Failed to delete expense.", variant: "destructive" });
        }
    }

    return (
        <div className="flex flex-col h-full gap-6">
            <header className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                <div className="flex-1">
                    <h1 className="text-3xl font-bold">Expense Tracker</h1>
                    <p className="text-muted-foreground">Log and categorize your spending.</p>
                </div>
                 <div className="w-full md:w-auto">
                     <Card className="bg-background rounded-xl shadow-neumorphic">
                        <CardContent className="p-3">
                           <div className="flex items-center space-x-4">
                                <div className="p-3 rounded-full bg-gradient-to-br from-orange-400 to-pink-500">
                                    <TrendingDown className="h-5 w-5 text-white"/>
                                </div>
                                <div>
                                    <p className="text-xs text-muted-foreground">Total Expenses</p>
                                    <p className="text-xl font-bold">{currencySymbol}{totalExpenses.toFixed(2)}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </header>
            <Card className="bg-background flex-1 flex flex-col shadow-neumorphic min-h-0">
                 <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 w-full">
                        <div className="flex items-center justify-between w-full">
                           <div className="space-y-1.5">
                                <CardTitle>Expense History</CardTitle>
                                <CardDescription>A list of all your recorded expenses.</CardDescription>
                            </div>
                           <div className="sm:hidden">
                             <AddExpenseDialog onAddExpense={addLocalTransaction} />
                           </div>
                        </div>

                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
                            <div className="flex items-center gap-2 w-full sm:w-auto">
                                <div className="relative w-full sm:w-64">
                                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        type="search"
                                        placeholder="Search by name or category..."
                                        value={searchQuery}
                                        onChange={e => setSearchQuery(e.target.value)}
                                        className="pl-8 w-full shadow-neumorphic"
                                    />
                                </div>
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <Button variant="outline" className="shadow-neumorphic gap-2">
                                            <Filter className="h-4 w-4" />
                                            <span className="hidden sm:inline">Filter</span>
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-4 space-y-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="month-select">Month</Label>
                                            <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                                                <SelectTrigger id="month-select" className="w-full sm:w-[150px] shadow-neumorphic">
                                                    <SelectValue placeholder="Select Month" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="all">All Months</SelectItem>
                                                    {months.map(month => <SelectItem key={month.value} value={month.value}>{month.label}</SelectItem>)}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="year-select">Year</Label>
                                            <Select value={selectedYear} onValueChange={setSelectedYear}>
                                                <SelectTrigger id="year-select" className="w-full sm:w-[120px] shadow-neumorphic">
                                                    <SelectValue placeholder="Select Year" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="all">All Years</SelectItem>
                                                    {years.map(year => <SelectItem key={year} value={year.toString()}>{year}</SelectItem>)}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </PopoverContent>
                                </Popover>
                            </div>
                             <div className="hidden sm:block">
                                <AddExpenseDialog onAddExpense={addLocalTransaction} />
                            </div>
                        </div>
                    </div>
                </CardHeader>
                <div className="flex-1 flex flex-col min-h-0">
                   <div className="flex-1 min-h-0">
                        <CardContent className="p-0 h-full">
                            <div className="relative h-full overflow-auto">
                                <Table className="min-w-full relative border-collapse text-sm">
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead className="whitespace-nowrap px-6 py-1.5">Name</TableHead>
                                            <TableHead className="whitespace-nowrap px-6 py-1.5">Category</TableHead>
                                            <TableHead className="whitespace-nowrap px-6 py-1.5">Method</TableHead>
                                            <TableHead className="whitespace-nowrap px-6 py-1.5">Date</TableHead>
                                            <TableHead className="text-right whitespace-nowrap px-6 py-1.5">Amount</TableHead>
                                            <TableHead className="text-right whitespace-nowrap px-6 py-1.5">Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {loading ? (
                                            Array.from({ length: 10 }).map((_, i) => (
                                                <TableRow key={i}>
                                                    <TableCell className="px-6 py-1"><Skeleton className="h-5 w-24" /></TableCell>
                                                    <TableCell className="px-6 py-1"><Skeleton className="h-5 w-16" /></TableCell>
                                                    <TableCell className="px-6 py-1"><Skeleton className="h-5 w-16" /></TableCell>
                                                    <TableCell className="px-6 py-1"><Skeleton className="h-5 w-20" /></TableCell>
                                                    <TableCell className="text-right px-6 py-1"><Skeleton className="h-5 w-16 ml-auto" /></TableCell>
                                                    <TableCell className="text-right px-6 py-1"><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                                                </TableRow>
                                            ))
                                        ) : filteredData.length > 0 ? (
                                            filteredData.map(transaction => (
                                                <TableRow key={transaction.id}>
                                                    <TableCell className="font-medium whitespace-nowrap px-6 py-1">{transaction.name}</TableCell>
                                                    <TableCell className="whitespace-nowrap px-6 py-1">{transaction.category}</TableCell>
                                                    <TableCell className="whitespace-nowrap px-6 py-1"><Badge variant="outline">{transaction.method}</Badge></TableCell>
                                                    <TableCell className="whitespace-nowrap px-6 py-1">{format(parseISO(transaction.date), 'dd-MM-yyyy')}</TableCell>
                                                    <TableCell className="text-right whitespace-nowrap text-red-600 px-6 py-1">-{currencySymbol}{transaction.amount.toFixed(2)}</TableCell>
                                                    <TableCell className="text-right px-6 py-1">
                                                        <DropdownMenu>
                                                            <DropdownMenuTrigger asChild>
                                                                <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                                                                    <MoreHorizontal className="h-4 w-4" />
                                                                    <span className="sr-only">Actions</span>
                                                                </Button>
                                                            </DropdownMenuTrigger>
                                                            <DropdownMenuContent align="end">
                                                                <EditExpenseDialog expense={transaction} onUpdateExpense={updateLocalTransaction}>
                                                                    <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                                                                        <Edit className="mr-2 h-4 w-4" /> Edit
                                                                    </DropdownMenuItem>
                                                                </EditExpenseDialog>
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
                                                                                This will permanently delete the expense "{transaction.name}".
                                                                            </AlertDialogDescription>
                                                                        </AlertDialogHeader>
                                                                        <AlertDialogFooter>
                                                                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                                            <AlertDialogAction onClick={() => handleDelete(transaction.id)}>Delete</AlertDialogAction>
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
                                                    No expenses found for the selected period.
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </div>
                        </CardContent>
                    </div>
                </div>
            </Card>
        </div>
    )
}
