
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
import { PlusCircle, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Purchase } from '@/lib/types';
import { Separator } from '../ui/separator';
import { useAuth } from '@/hooks/use-auth';
import { addPurchase } from '@/lib/firebase/firestore';
import { useDataCache } from '@/hooks/use-data-cache';

export function AddPurchaseDialog({ onAddPurchase }: { onAddPurchase: (purchase: Purchase) => void }) {
  const { user } = useAuth();
  const { currencySymbol } = useDataCache();
  const [isOpen, setIsOpen] = useState(false);
  const [shopName, setShopName] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [items, setItems] = useState([{ name: '', amount: '' }]);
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
  
  const calculateTotal = () => {
    return items.reduce((total, item) => total + (parseFloat(item.amount) || 0), 0);
  }

  const handleSubmit = async () => {
     if (!user) {
        toast({ title: "Error", description: "You must be logged in.", variant: "destructive" });
        return;
    }
    const totalDue = calculateTotal();
    if (!shopName || !dueDate || items.some(item => !item.name || !item.amount)) {
        toast({
            title: "Error",
            description: "Please fill out all shop details and item fields.",
            variant: "destructive",
        });
        return;
    }

    const purchaseItems = items.map(item => ({ name: item.name, amount: parseFloat(item.amount) }));
    
    const newPurchaseData = { 
        shopName, 
        totalDue, 
        amountPaid: 0,
        dueDate: new Date(dueDate), 
        items: purchaseItems 
    };

    try {
        const newId = await addPurchase(user.uid, newPurchaseData);
        onAddPurchase({ ...newPurchaseData, id: newId, dueDate: newPurchaseData.dueDate.toISOString().split('T')[0] });
        toast({
            title: "Purchase Added",
            description: `Credit purchase at ${shopName} has been added.`,
        });
        setIsOpen(false);
        setShopName('');
        setDueDate('');
        setItems([{ name: '', amount: '' }]);
    } catch (error) {
         toast({
            title: "Error",
            description: "Failed to add purchase.",
            variant: "destructive"
        })
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" /> Add Purchase
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add New Credit Purchase</DialogTitle>
          <DialogDescription>
            Enter the details for a new purchase made on credit from a local shop.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-6 py-4 max-h-[60vh] overflow-y-auto pr-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
                <Label htmlFor="shopName">Shop Name</Label>
                <Input id="shopName" value={shopName} onChange={(e) => setShopName(e.target.value)} placeholder="e.g., Local Corner Store" />
            </div>
            <div className="space-y-2">
                <Label htmlFor="dueDate">Due Date</Label>
                <Input id="dueDate" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </div>
          </div>

          <Separator />

          <div className="space-y-4">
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
            <span className="font-bold text-xl">{currencySymbol}{calculateTotal().toFixed(2)}</span>
          </div>

        </div>
        <DialogFooter>
          <Button type="button" onClick={handleSubmit} className="w-full">Save Purchase</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
