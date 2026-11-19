
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useState, useMemo } from "react";
import { AddPurchaseDialog } from "@/components/dialogs/add-purchase-dialog";
import { Input } from "@/components/ui/input";
import { DollarSign, Search, Edit, Trash2, MoreHorizontal, Receipt } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { MarkAsPaidDialog } from "@/components/dialogs/mark-as-paid-dialog";
import { useDataCache } from "@/hooks/use-data-cache";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { deletePurchase as deletePurchaseFromDb } from "@/lib/firebase/firestore";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { EditPurchaseDialog } from "@/components/dialogs/edit-purchase-dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { format, parseISO, isPast } from "date-fns";

type FilterType = 'unpaid' | 'paid' | 'all';

export default function PurchasesPage() {
    const { user } = useAuth();
    const { toast } = useToast();
    const { purchases, loading, currencySymbol, addLocalPurchase, updateLocalPurchase, deleteLocalPurchase } = useDataCache();
    const [searchQuery, setSearchQuery] = useState('');
    const [filter, setFilter] = useState<FilterType>('unpaid');

    const filteredData = useMemo(() => {
        return purchases
            .filter(purchase => {
                if (filter === 'paid') return (purchase.amountPaid || 0) >= purchase.totalDue;
                if (filter === 'unpaid') return (purchase.amountPaid || 0) < purchase.totalDue;
                return true;
            })
            .filter(purchase => {
                return purchase.shopName.toLowerCase().includes(searchQuery.toLowerCase());
            });
    }, [purchases, searchQuery, filter]);
    
    const totalPurchases = useMemo(() => {
        return filteredData.reduce((acc, curr) => acc + curr.totalDue, 0);
    }, [filteredData]);

    const handleDelete = async (purchaseId: string) => {
        if (!user) return;
        try {
            await deletePurchaseFromDb(user.uid, purchaseId);
            deleteLocalPurchase(purchaseId);
            toast({ title: "Purchase Deleted", description: "The purchase record has been removed." });
        } catch (error) {
            toast({ title: "Error", description: "Failed to delete purchase.", variant: "destructive" });
        }
    }
    
    return (
        <div className="flex flex-col h-full gap-6">
            <header className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold">Shop Credit Tracker</h1>
                    <p className="text-muted-foreground">Manage items purchased on credit from local stores.</p>
                </div>
                 <div className="w-full md:w-auto">
                     <Card className="bg-background rounded-xl shadow-neumorphic">
                        <CardContent className="p-3">
                           <div className="flex items-center space-x-4">
                                <div className="p-3 rounded-full bg-gradient-to-br from-teal-400 to-emerald-500">
                                    <Receipt className="h-5 w-5 text-white" />
                                </div>
                                <div>
                                    <p className="text-xs text-muted-foreground">Total Credit</p>
                                    <p className="text-xl font-bold">{currencySymbol}{totalPurchases.toFixed(2)}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </header>
            <Card className="bg-background flex-1 flex flex-col shadow-neumorphic min-h-0">
                 <CardHeader className="flex flex-col gap-4">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div className="flex-1">
                            <CardTitle>Credit History</CardTitle>
                            <CardDescription>All your outstanding balances with local shops.</CardDescription>
                        </div>
                    </div>
                    <div className="flex flex-col sm:flex-row items-center gap-4">
                        <div className="relative w-full sm:w-auto flex-1">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                type="search"
                                placeholder="Search by shop name..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-8 w-full shadow-neumorphic"
                            />
                        </div>
                        <div className="flex items-center gap-2 self-stretch sm:self-center">
                            <div className="flex items-center gap-2 border rounded-lg p-1 bg-muted shadow-neumorphic h-full">
                                <Button 
                                    variant={filter === 'unpaid' ? 'secondary' : 'ghost'} 
                                    onClick={() => setFilter('unpaid')} 
                                    className={cn("h-full text-xs sm:text-sm sm:h-8 px-2 sm:px-3", filter === 'unpaid' && "bg-background shadow-inner font-semibold")}
                                >
                                    Unpaid
                                </Button>
                                <Button 
                                    variant={filter === 'paid' ? 'secondary' : 'ghost'} 
                                    onClick={() => setFilter('paid')} 
                                    className={cn("h-full text-xs sm:text-sm sm:h-8 px-2 sm:px-3", filter === 'paid' && "bg-background shadow-inner font-semibold")}
                                >
                                    Paid
                                </Button>
                                <Button 
                                    variant={filter === 'all' ? 'secondary' : 'ghost'} 
                                    onClick={() => setFilter('all')} 
                                    className={cn("h-full text-xs sm:text-sm sm:h-8 px-2 sm:px-3", filter === 'all' && "bg-background shadow-inner font-semibold")}
                                >
                                    All
                                </Button>
                            </div>
                             <div className="sm:ml-auto">
                                <AddPurchaseDialog onAddPurchase={addLocalPurchase} />
                            </div>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="flex-1 overflow-auto p-0">
                    <Table className="relative">
                        <TableHeader>
                            <TableRow>
                                <TableHead className="whitespace-nowrap px-6 py-1.5">Shop Name</TableHead>
                                <TableHead className="whitespace-nowrap px-6 py-1.5">Due Date</TableHead>
                                <TableHead className="whitespace-nowrap px-6 py-1.5">Total Due</TableHead>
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
                                        <TableCell className="px-6 py-1"><Skeleton className="h-5 w-32" /></TableCell>
                                        <TableCell className="px-6 py-1"><Skeleton className="h-5 w-20" /></TableCell>
                                        <TableCell className="px-6 py-1"><Skeleton className="h-5 w-16" /></TableCell>
                                        <TableCell className="px-6 py-1"><Skeleton className="h-5 w-16" /></TableCell>
                                        <TableCell className="px-6 py-1"><Skeleton className="h-5 w-16" /></TableCell>
                                        <TableCell className="px-6 py-1"><Skeleton className="h-6 w-14" /></TableCell>
                                        <TableCell className="text-right px-6 py-1"><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                                    </TableRow>
                                ))
                            ) : filteredData.length > 0 ? (
                                filteredData.map(purchase => {
                                    const amountPaid = purchase.amountPaid || 0;
                                    const isPaid = amountPaid >= purchase.totalDue;
                                    const remainingDue = purchase.totalDue - amountPaid;
                                    const dueDate = parseISO(purchase.dueDate);
                                    const isOverdue = !isPaid && isPast(dueDate) && !isPaid;

                                    return (
                                        <TableRow key={purchase.id}>
                                            <TableCell className="font-medium whitespace-nowrap px-6 py-1">{purchase.shopName}</TableCell>
                                            <TableCell className={cn("whitespace-nowrap px-6 py-1", isOverdue && "text-destructive font-semibold")}>
                                                {format(dueDate, 'dd-MM-yyyy')}
                                            </TableCell>
                                            <TableCell className="font-medium whitespace-nowrap px-6 py-1">{currencySymbol}{purchase.totalDue.toFixed(2)}</TableCell>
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
                                                            item={purchase}
                                                            type="purchase"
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
                                                            <EditPurchaseDialog purchase={purchase} onUpdatePurchase={updateLocalPurchase}>
                                                                <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                                                                    <Edit className="mr-2 h-4 w-4" /> Edit
                                                                </DropdownMenuItem>
                                                            </EditPurchaseDialog>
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
                                                                            This will permanently delete the purchase from "{purchase.shopName}".
                                                                        </AlertDialogDescription>
                                                                    </AlertDialogHeader>
                                                                    <AlertDialogFooter>
                                                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                                        <AlertDialogAction onClick={() => handleDelete(purchase.id)}>Delete</AlertDialogAction>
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
                                    <TableCell colSpan={7} className="h-24 text-center">
                                        No purchases found for the selected filter.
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
