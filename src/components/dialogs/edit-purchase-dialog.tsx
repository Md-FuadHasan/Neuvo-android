
'use client';

import { useState, useMemo, type ReactNode } from 'react';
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
import { PlusCircle, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Purchase } from '@/lib/types';
import { Separator } from '../ui/separator';
import { useAuth } from '@/hooks/use-auth';
import { updatePurchase } from '@/lib/firebase/firestore';
import { useDataCache } from '@/hooks/use-data-cache';

export function EditPurchaseDialog({ 
    purchase, 
    onUpdatePurchase, 
    children 
}: { 
    purchase: Purchase; 
    onUpdatePurchase: (purchase: Purchase) => void;
    children: ReactNode;
}) {
  const { user } = useAuth();
  const { currencySymbol } = useDataCache();
  const [isOpen, setIsOpen] = useState(false);
  const [shopName, setShopName] = useState(purchase.shopName);
  const [dueDate, setDueDate] = useState(purchase.dueDate);
  const [items, setItems] = useState(purchase.items.map(item => ({ name: item.name, amount: item.amount.toString() })));
  const { toast } = useToast();

  const handleItemChange = (index: number, field: 'name' | 'amount', value: string) => {
    const newItems = [...items];
    newItems[index][field] = value;
    setItems(newItems);
  };

  const handleAddItem = () => {
    setItems([...items, { name: '', amount: '' }]);
  };

  const handleRemoveItem = (index: number) => {
    const newItems = items.filter((_, i) => i !== index);
    setItems(newItems);
  };
  
  const totalDue = useMemo(() => {
    return items.reduce((total, item) => total + (parseFloat(item.amount) || 0), 0);
  }, [items]);

  const handleSubmit = async () => {
     if (!user) {
        toast({ title: "Error", description: "You must be logged in.", variant: "destructive" });
        return;
    }
    if (!shopName || !dueDate || items.some(item => !item.name || !item.amount)) {
        toast({
            title: "Error",
            description: "Please fill out all shop details and item fields.",
            variant: "destructive",
        });
        return;
    }

    const purchaseItems = items.map(item => ({ name: item.name, amount: parseFloat(item.amount) }));
    
    const updatedPurchaseData: Omit<Purchase, 'id'| 'dueDate'> & {id: string; dueDate: Date} = { 
        ...purchase,
        shopName, 
        totalDue, 
        dueDate: new Date(dueDate),
        items: purchaseItems 
    };

    try {
        await updatePurchase(user.uid, updatedPurchaseData);
        onUpdatePurchase({ ...updatedPurchaseData, dueDate: updatedPurchaseData.dueDate.toISOString().split('T')[0] });
        toast({
            title: "Purchase Updated",
            description: `Credit purchase at ${shopName} has been updated.`,
        });
        setIsOpen(false);
    } catch (error) {
         toast({
            title: "Error",
            description: "Failed to update purchase.",
            variant: "destructive"
        })
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit Credit Purchase</DialogTitle>
          <DialogDescription>
            Update the details of your credit purchase.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-6 py-4 max-h-[60vh] overflow-y-auto pr-4">
          <div className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="shopName-edit">Shop Name</Label>
                <Input id="shopName-edit" value={shopName} onChange={(e) => setShopName(e.target.value)} />
            </div>
            <div className="space-y-2">
                <Label htmlFor="dueDate-edit">Due Date</Label>
                <Input id="dueDate-edit" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </div>
          </div>

          <Separator />

          <div className="col-span-4 space-y-4">
            <Label className="font-semibold">Items Purchased</Label>
            <div className="space-y-2">
              {items.map((item, index) => (
                <div key={index} className="flex items-center gap-2">
                  <Input 
                    placeholder="Item Name" 
                    value={item.name}
                    onChange={(e) => handleItemChange(index, 'name', e.target.value)}
                    className="flex-1"
                  />
                  <Input 
                    placeholder="Amount" 
                    type="number" 
                    value={item.amount}
                    onChange={(e) => handleItemChange(index, 'amount', e.target.value)}
                    className="w-28"
                  />
                  <Button variant="ghost" size="icon" onClick={() => handleRemoveItem(index)} disabled={items.length === 1} aria-label="Remove item">
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>
            <Button variant="outline" size="sm" onClick={handleAddItem} className="mt-2">
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Another Item
            </Button>
          </div>
           <Separator />
           <div className="flex justify-between items-center mt-4">
             <span className="text-lg font-semibold">Total Due</span>
            <span className="font-bold text-xl">{currencySymbol}{totalDue.toFixed(2)}</span>
          </div>

        </div>
        <DialogFooter>
          <Button type="button" onClick={handleSubmit} className="w-full">Save Changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
