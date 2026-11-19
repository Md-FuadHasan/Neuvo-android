
'use client';

import { useState, type ReactNode, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Switch } from '@/components/ui/switch';
import { PlusCircle, Trash2, Moon, Sun } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useAuth } from '@/hooks/use-auth';
import { updateUserProfile } from '@/lib/firebase/firestore';
import { updateProfile as updateFirebaseAuthProfile } from 'firebase/auth';
import type { BankInfo } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { currencies } from '@/lib/currencies';

const bankSchema = z.object({
  bankName: z.string().min(1, 'Bank name is required'),
  cardName: z.string().min(1, 'Card name is required'),
});

const formSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email address'),
  mobile: z.string().optional(),
  profession: z.string().optional(),
  currency: z.string().optional(),
  monthlyBudget: z.coerce.number().positive('Budget must be a positive number').optional(),
  newBanks: z.array(bankSchema).optional(),
  enableNotifications: z.boolean().default(false),
  theme: z.enum(['light', 'dark']).default('light'),
});

export function SettingsForm({ header }: { header: ReactNode }) {
  const router = useRouter();
  const { toast } = useToast();
  const { user, profile, refreshProfile } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [savedBanks, setSavedBanks] = useState<BankInfo[]>([]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      email: '',
      mobile: '',
      profession: '',
      currency: 'USD',
      monthlyBudget: 2500,
      newBanks: [],
      enableNotifications: true,
      theme: 'light',
    },
  });
  
  useEffect(() => {
    if (user && profile) {
        form.reset({
            name: profile.displayName || user.displayName || '',
            email: profile.email || user.email || '',
            mobile: profile.mobile || '',
            profession: profile.profession || '',
            currency: profile.currency || 'USD',
            monthlyBudget: profile.monthlyBudget || 2500,
            newBanks: [],
            enableNotifications: profile.enableNotifications || true,
            theme: profile.theme || 'light',
        });
        setSavedBanks(profile.banks || []);
    }
  }, [user, profile, form]);

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'newBanks',
  });

  const handleDeleteSavedBank = (index: number) => {
    setSavedBanks(current => current.filter((_, i) => i !== index));
  }

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    if (!user) {
      toast({ title: "Error", description: "You must be logged in.", variant: "destructive" });
      setIsLoading(false);
      return;
    }

    try {
      if (user.displayName !== values.name) {
        await updateFirebaseAuthProfile(user, { displayName: values.name });
      }
      
      const combinedBanks = [...savedBanks, ...(values.newBanks || [])];

      const profileDataToUpdate = {
        displayName: values.name,
        mobile: values.mobile || '',
        profession: values.profession || '',
        currency: values.currency || 'USD',
        monthlyBudget: values.monthlyBudget,
        banks: combinedBanks,
        profileSetupComplete: true, // Ensure this is set
        enableNotifications: values.enableNotifications,
        theme: values.theme,
      };

      await updateUserProfile(user.uid, profileDataToUpdate);
      await refreshProfile();
      
      form.reset({
        ...form.getValues(),
        newBanks: [],
      });
      setSavedBanks(combinedBanks);

      toast({
        title: 'Settings Saved',
        description: 'Your changes have been saved successfully.',
      });
      
      if (!profile?.profileSetupComplete) {
         router.push('/dashboard');
      }

    } catch (error: any) {
        toast({
          title: 'Save Failed',
          description: error.message,
          variant: 'destructive',
        });
    } finally {
        setIsLoading(false);
    }
  }

  const DeleteButton = ({onClick} : {onClick: () => void}) => (
     <Button
        type="button"
        variant="ghost"
        size="icon"
        className="bg-gradient-to-r from-pink-500 to-red-500 text-white/80 hover:text-white"
        onClick={onClick}
    >
        <Trash2 className="h-4 w-4" />
        <span className="sr-only">Remove</span>
    </Button>
  )

  return (
    <Form {...form}>
      <form id="settings-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {header}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
           <div className="lg:col-span-6 flex flex-col gap-8">
              {/* Personal Information */}
              <Card className="shadow-neumorphic">
                <CardHeader>
                  <CardTitle>Personal Information</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                         <FormLabel>Full Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Full Name" {...field} className="shadow-neumorphic" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                         <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input placeholder="Email Address" {...field} readOnly disabled className="shadow-neumorphic"/>
                        </FormControl>
                         <FormDescription>
                          Your email address cannot be changed.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="mobile"
                    render={({ field }) => (
                      <FormItem>
                         <FormLabel>Mobile</FormLabel>
                        <FormControl>
                          <Input placeholder="Mobile Number" {...field} className="shadow-neumorphic" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="profession"
                    render={({ field }) => (
                      <FormItem>
                         <FormLabel>Profession</FormLabel>
                        <FormControl>
                          <Input placeholder="Profession" {...field} className="shadow-neumorphic" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

               {/* General Settings & API */}
              <Card className="shadow-neumorphic">
                <CardHeader>
                  <CardTitle>General Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="enableNotifications"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4 shadow-neumorphic">
                            <FormLabel>Enable Notifications</FormLabel>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="theme"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4 shadow-neumorphic">
                           <FormLabel>Theme</FormLabel>
                            <FormControl>
                              <Button 
                                type="button"
                                variant="outline" 
                                size="icon"
                                onClick={() => field.onChange(field.value === 'light' ? 'dark' : 'light')}
                                >
                                <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                                <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                                <span className="sr-only">Toggle theme</span>
                              </Button>
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="currency"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Currency</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger className="shadow-neumorphic">
                                <SelectValue placeholder="Select a currency" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {currencies.map((currency) => (
                                <SelectItem key={currency.code} value={currency.code}>
                                  {currency.name} ({currency.code})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                     <FormField
                        control={form.control}
                        name="monthlyBudget"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Monthly Budget</FormLabel>
                            <FormControl>
                              <Input type="number" placeholder="e.g., 2500" {...field} className="shadow-neumorphic" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                  </div>
                </CardContent>
              </Card>
           </div>

          {/* Bank Information */}
          <Card className="flex flex-col h-full lg:col-span-6 shadow-neumorphic">
            <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
              <div className="space-y-1.5">
                <CardTitle>Bank Information</CardTitle>
                <CardDescription>Add your bank and card names.</CardDescription>
              </div>
               <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => append({ bankName: '', cardName: '' })}
              >
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Bank
              </Button>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col p-0">
               <ScrollArea className="flex-1">
                 <div className="overflow-x-auto">
                    <Table>
                    <TableHeader>
                        <TableRow>
                        <TableHead className='px-6'>Bank Name</TableHead>
                        <TableHead className='px-6'>Card Name</TableHead>
                        <TableHead className="text-right px-6">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {savedBanks.map((bank, index) => (
                        <TableRow key={`saved-${index}`}>
                            <TableCell className="font-medium px-6">{bank.bankName}</TableCell>
                            <TableCell className='px-6'>{bank.cardName}</TableCell>
                            <TableCell className="text-right px-6">
                            <DeleteButton onClick={() => handleDeleteSavedBank(index)} />
                            </TableCell>
                        </TableRow>
                        ))}
                        {fields.map((field, index) => (
                        <TableRow key={field.id}>
                            <TableCell className='px-6'>
                            <FormField
                                control={form.control}
                                name={`newBanks.${index}.bankName`}
                                render={({ field }) => (
                                <FormItem>
                                    <FormControl>
                                    <Input placeholder="e.g., Example Bank" {...field} className="shadow-neumorphic" />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                                )}
                            />
                            </TableCell>
                            <TableCell className='px-6'>
                                <FormField
                                control={form.control}
                                name={`newBanks.${index}.cardName`}
                                render={({ field }) => (
                                    <FormItem>
                                    <FormControl>
                                        <Input placeholder="e.g., Visa Debit" {...field} className="shadow-neumorphic"/>
                                    </FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                                />
                            </TableCell>
                            <TableCell className="text-right px-6">
                            <DeleteButton onClick={() => remove(index)} />
                            </TableCell>
                        </TableRow>
                        ))}
                        {savedBanks.length === 0 && fields.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={3} className="text-center text-muted-foreground h-24">
                                    No bank information added.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                    </Table>
                 </div>
               </ScrollArea>
            </CardContent>
          </Card>
        </div>
      </form>
    </Form>
  );
}

    
