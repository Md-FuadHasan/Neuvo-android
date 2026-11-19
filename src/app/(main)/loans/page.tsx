
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DollarSign, Search, Edit, Trash2, MoreHorizontal, Landmark, Filter } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useState, useMemo } from "react";
import { AddLoanDialog } from "@/components/dialogs/add-loan-dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { MarkAsPaidDialog } from "@/components/dialogs/mark-as-paid-dialog";
import { useDataCache } from "@/hooks/use-data-cache";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { deleteLoan as deleteLoanFromDb } from "@/lib/firebase/firestore";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { EditLoanDialog } from "@/components/dialogs/edit-loan-dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { format, parseISO, getMonth, getYear } from "date-fns";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Loan } from "@/lib/types";

export default function LoansPage() {
    const { user } = useAuth();
    const { toast } = useToast();
    const { loans, loading, currencySymbol, addLocalLoan, updateLocalLoan, deleteLocalLoan, addLocalTransaction } = useDataCache();
    const [searchQuery, setSearchQuery] = useState('');
    
    const now = new Date();
    const [selectedMonth, setSelectedMonth] = useState<string>('all');
    const [selectedYear, setSelectedYear] = useState<string>(now.getFullYear().toString());

    const years = useMemo(() => {
        const loanYears = new Set(loans.map(t => getYear(parseISO(t.dueDate))));
        loanYears.add(now.getFullYear());
        return Array.from(loanYears).sort((a,b) => b - a);
    }, [loans]);

    const months = useMemo(() => {
        return Array.from({ length: 12 }, (_, i) => ({
          value: i.toString(),
          label: format(new Date(2000, i), 'MMMM'),
        }));
    }, []);

    const filteredData = useMemo(() => {
        return loans.filter(loan => {
            const loanDate = parseISO(loan.dueDate);
            const matchesMonth = selectedMonth === 'all' || getMonth(loanDate).toString() === selectedMonth;
            const matchesYear = selectedYear === 'all' || getYear(loanDate).toString() === selectedYear;
            const matchesSearch = loan.lender.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                  loan.borrower.toLowerCase().includes(searchQuery.toLowerCase());
            return matchesMonth && matchesYear && matchesSearch;
        });
    }, [loans, searchQuery, selectedMonth, selectedYear]);

     const totalLoanAmount = useMemo(() => {
        return filteredData.reduce((acc, curr) => acc + curr.amount, 0);
    }, [filteredData]);

    const handleDelete = async (loanId: string) => {
        if (!user) return;
        try {
            await deleteLoanFromDb(user.uid, loanId);
            deleteLocalLoan(loanId);
            toast({ title: "Loan Deleted", description: "The loan record has been removed." });
        } catch (error) {
            toast({ title: "Error", description: "Failed to delete loan.", variant: "destructive" });
        }
    }

    return (
        <div className="flex flex-col h-full gap-6">
            <header className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                <div className="flex-1">
                    <h1 className="text-3xl font-bold">Loan Manager</h1>
                    <p className="text-muted-foreground">Track money borrowed and lent.</p>
                </div>
                <div className="w-full md:w-auto">
                     <Card className="bg-background rounded-xl shadow-neumorphic">
                        <CardContent className="p-3">
                           <div className="flex items-center space-x-4">
                                <div className="p-3 rounded-full bg-gradient-to-br from-pink-400 to-red-500">
                                    <Landmark className="h-5 w-5 text-white" />
                                </div>
                                <div>
                                    <p className="text-xs text-muted-foreground">Total Loans</p>
                                    <p className="text-xl font-bold">{currencySymbol}{totalLoanAmount.toFixed(2)}</p>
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
                                <CardTitle>Loan History</CardTitle>
                                <CardDescription>A record of all your loans.</CardDescription>
                            </div>
                           <div className="sm:hidden">
                             <AddLoanDialog onAddLoan={addLocalLoan} />
                           </div>
                        </div>
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
                            <div className="flex items-center gap-2 w-full sm:w-auto">
                                <div className="relative w-full sm:w-64">
                                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        type="search"
                                        placeholder="Search by lender or borrower..."
                                        value={searchQuery}
                                        onChange={e => setSearchQuery(e.target.value)}
                                        className="pl-8 w-full shadow-neumorphic"
                                    />
                                </div>
                               <Popover>
                                    <PopoverTrigger asChild>
                                        <Button variant="outline" className="shadow-neumorphic gap-2">
                                            <Filter className="h-4 w-4" />
                                            <span className="hidden sm:inline">Filter Date</span>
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
                                <AddLoanDialog onAddLoan={addLocalLoan} />
                            </div>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="flex-1 overflow-auto p-0">
                    <Table className="relative">
                        <TableHeader>
                            <TableRow>
                                <TableHead className="whitespace-nowrap px-6 py-1.5">Lender</TableHead>
                                <TableHead className="whitespace-nowrap px-6 py-1.5">Borrower</TableHead>
                                <TableHead className="whitespace-nowrap px-6 py-1.5">Due Date</TableHead>
                                <TableHead className="whitespace-nowrap px-6 py-1.5">Total Amount</TableHead>
                                <TableHead className="whitespace-nowrap px-6 py-1.5">Amount Paid</TableHead>
                                <TableHead className="whitespace-nowrap px-6 py-1.5">Remaining</TableHead>
                                <TableHead className="whitespace-nowrap px-6 py-1.5">Status</TableHead>
                                <TableHead className="text-right whitespace-nowrap px-6 py-1.5">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                Array.from({ length: 10 }).map((_, i) => (
                                    <TableRow key={i}>
                                        <TableCell className="px-6 py-1"><Skeleton className="h-5 w-24" /></TableCell>
                                        <TableCell className="px-6 py-1"><Skeleton className="h-5 w-24" /></TableCell>
                                        <TableCell className="px-6 py-1"><Skeleton className="h-5 w-20" /></TableCell>
                                        <TableCell className="px-6 py-1"><Skeleton className="h-5 w-16" /></TableCell>
                                        <TableCell className="px-6 py-1"><Skeleton className="h-5 w-16" /></TableCell>
                                        <TableCell className="px-6 py-1"><Skeleton className="h-5 w-16" /></TableCell>
                                        <TableCell className="px-6 py-1"><Skeleton className="h-5 w-16" /></TableCell>
                                        <TableCell className="text-right px-6 py-1"><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                                    </TableRow>
                                ))
                            ) : filteredData.length > 0 ? (
                                filteredData.map(loan => {
                                    const amountPaid = loan.amountPaid || 0;
                                    const isPaid = amountPaid >= loan.amount;
                                    const remainingDue = loan.amount - amountPaid;
                                    return (
                                        <TableRow key={loan.id}>
                                            <TableCell className="font-medium whitespace-nowrap px-6 py-1">{loan.lender}</TableCell>
                                            <TableCell className="font-medium whitespace-nowrap px-6 py-1">{loan.borrower}</TableCell>
                                            <TableCell className="whitespace-nowrap px-6 py-1">{format(parseISO(loan.dueDate), 'dd-MM-yyyy')}</TableCell>
                                            <TableCell className="font-medium whitespace-nowrap px-6 py-1">{currencySymbol}{loan.amount.toFixed(2)}</TableCell>
                                            <TableCell className="font-medium text-green-600 whitespace-nowrap px-6 py-1">{currencySymbol}{amountPaid.toFixed(2)}</TableCell>
                                            <TableCell className="font-medium text-red-600 whitespace-nowrap px-6 py-1">{currencySymbol}{remainingDue.toFixed(2)}</TableCell>
                                            <TableCell className="px-6 py-1">
                                                <Badge variant={isPaid ? 'default' : 'destructive'} className={cn(isPaid && 'bg-green-500')}>
                                                    {isPaid ? 'Paid' : 'Unpaid'}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-right px-6 py-1">
                                                <div className="flex justify-end items-center gap-2">
                                                    {!isPaid && (
                                                        <MarkAsPaidDialog
                                                            item={loan}
                                                            type="loan"
                                                        >
                                                            <Button size="sm" variant="outline" className="h-7 px-2">
                                                                <DollarSign className="mr-1.5 h-3.5 w-3.5" />
                                                                Pay
                                                            </Button>
                                                        </MarkAsPaidDialog>
                                                    )}
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                            <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                                                                <MoreHorizontal className="h-4 w-4" />
                                                                <span className="sr-only">Actions</span>
                                                            </Button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="end">
                                                            <EditLoanDialog loan={loan} onUpdateLoan={updateLocalLoan}>
                                                                <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                                                                    <Edit className="mr-2 h-4 w-4" /> Edit
                                                                </DropdownMenuItem>
                                                            </EditLoanDialog>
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
                                                                            This will permanently delete this loan record.
                                                                        </AlertDialogDescription>
                                                                    </AlertDialogHeader>
                                                                    <AlertDialogFooter>
                                                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                                        <AlertDialogAction onClick={() => handleDelete(loan.id)}>Delete</AlertDialogAction>
                                                                    </AlertDialogFooter>
                                                                </AlertDialogContent>
                                                            </AlertDialog>
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    )
                                })
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={8} className="h-24 text-center">
                                        No loans found for the selected period.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    )
}
