
'use client';

import { useState, type ReactNode, useEffect, useMemo } from 'react';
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
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';
import type { Loan, Purchase, Transaction } from '@/lib/types';
import { processLoanPayment, processPurchasePayment } from '@/lib/firebase/firestore';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Input } from '../ui/input';
import { useDataCache } from '@/hooks/use-data-cache';

type MarkAsPaidDialogProps = {
    item: Loan | Purchase;
    type: 'loan' | 'purchase';
    children: ReactNode;
}

export function MarkAsPaidDialog({ item, type, children }: MarkAsPaidDialogProps) {
  const { user } = useAuth();
  const { currencySymbol, updateLocalLoan, updateLocalPurchase, addLocalTransaction } = useDataCache();
  const [isOpen, setIsOpen] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'Card'>('Card');
  const [paymentDate, setPaymentDate] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen) {
        setPaymentDate(new Date().toISOString().split('T')[0]);
    }
  }, [isOpen]);
  
  const isPurchase = type === 'purchase';
  const purchaseItem = isPurchase ? (item as Purchase) : null;
  const loanItem = !isPurchase ? (item as Loan) : null;

  const remainingDue = useMemo(() => {
    if (isPurchase && purchaseItem) {
        return purchaseItem.totalDue - (purchaseItem.amountPaid || 0);
    }
    if (!isPurchase && loanItem) {
        return loanItem.amount - (loanItem.amountPaid || 0);
    }
    return 0;
  }, [item, isPurchase, loanItem, purchaseItem]);

  const handleSubmit = async () => {
     if (!user) {
        toast({ title: "Error", description: "You must be logged in.", variant: "destructive" });
        return;
    }
    const amount = parseFloat(paymentAmount);
    if (isNaN(amount) || amount <= 0) {
         toast({ title: "Error", description: "Please enter a valid payment amount.", variant: "destructive" });
         return;
    }
     if (amount > remainingDue) {
        toast({ title: "Error", description: `Payment cannot exceed the remaining balance of ${currencySymbol}${remainingDue.toFixed(2)}.`, variant: "destructive" });
        return;
    }
    if (!paymentDate) {
        toast({ title: "Error", description: "Please select a payment date.", variant: "destructive" });
        return;
    }

    setIsSubmitting(true);
    try {
        const selectedDate = new Date(paymentDate);
        let newExpense: Omit<Transaction, 'id' | 'date'> & {date: string};
        let newExpenseId: string;

        if (isPurchase) {
            const result = await processPurchasePayment(user.uid, item.id, amount, paymentMethod, selectedDate);
            updateLocalPurchase(result.updatedPurchase);
            newExpenseId = result.newExpenseId;
            newExpense = {
                name: `Installment for: ${result.updatedPurchase.shopName}`,
                category: 'Credit Purchase',
                type: 'Expense',
                amount: amount,
                date: paymentDate,
                method: paymentMethod
            }
        } else {
            const result = await processLoanPayment(user.uid, item.id, amount, paymentMethod, selectedDate);
            updateLocalLoan(result.updatedLoan);
            newExpenseId = result.newExpenseId;
             newExpense = {
                name: `Loan Payment to ${result.updatedLoan.lender}`,
                category: 'Loan',
                type: 'Expense',
                amount: amount,
                date: paymentDate,
                method: paymentMethod
            }
        }
        
        addLocalTransaction({...newExpense, id: newExpenseId });

        toast({ title: "Success", description: `Payment of ${currencySymbol}${amount.toFixed(2)} has been recorded.` });
        
        setIsOpen(false);
        setPaymentAmount('');
    } catch (error: any) {
        toast({
            title: "Error",
            description: error.message || `Failed to process payment.`,
            variant: "destructive"
        })
    } finally {
        setIsSubmitting(false);
    }
  };

  const name = isPurchase ? purchaseItem?.shopName : loanItem?.lender;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Make a Payment</DialogTitle>
           <DialogDescription>
             You are making a payment for your {type} from <span className="font-bold">{name}</span>. The remaining balance is <span className="font-bold">{currencySymbol}{remainingDue.toFixed(2)}</span>.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
            <div className="space-y-2">
                <Label htmlFor="payment-amount">Payment Amount</Label>
                <Input 
                    id="payment-amount"
                    type="number"
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(e.target.value)}
                    placeholder={`e.g., 50.00`}
                />
            </div>
            <div className="space-y-2">
                <Label htmlFor="payment-date">Payment Date</Label>
                <Input 
                    id="payment-date"
                    type="date"
                    value={paymentDate}
                    onChange={(e) => setPaymentDate(e.target.value)}
                />
            </div>
            <div className="space-y-2">
                <Label htmlFor="method">Payment Method</Label>
                <Select onValueChange={(value) => setPaymentMethod(value as any)} defaultValue={paymentMethod}>
                    <SelectTrigger id="method">
                        <SelectValue placeholder="Select a payment method" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="Card">Card</SelectItem>
                        <SelectItem value="Cash">Cash</SelectItem>
                    </SelectContent>
                </Select>
            </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => setIsOpen(false)} disabled={isSubmitting}>Cancel</Button>
          <Button type="button" onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? 'Processing...' : 'Confirm Payment'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

    
