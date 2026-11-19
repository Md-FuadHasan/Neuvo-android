'use client';

import { useState, type ReactNode, useEffect } from 'react';
import Link from 'next/link';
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
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { Switch } from '@/components/ui/switch';
import {
  PlusCircle,
  Trash2,
  Moon,
  Sun,
  Smartphone,
  ShieldAlert,
  CheckCircle2,
  FileText,
  ShieldCheck,
} from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useAuth } from '@/hooks/use-auth';
import {
  updateUserProfile,
  deleteAllUserData,
} from '@/lib/firebase/firestore';
import { deleteFirebaseAccount } from '@/lib/firebase/auth';
import { updateProfile as updateFirebaseAuthProfile } from 'firebase/auth';
import type { BankInfo } from '@/lib/types';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { currencies } from '@/lib/currencies';
import { useTheme } from '@/components/providers/theme-provider';
import { usePWAInstall } from '@/hooks/use-pwa-install';
import { PWAInstallButton } from '@/components/pwa/pwa-install-button';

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
  monthlyBudget: z.coerce
    .number()
    .positive('Budget must be a positive number')
    .optional(),
  newBanks: z.array(bankSchema).optional(),
  enableNotifications: z.boolean().default(false),
  theme: z.enum(['light', 'dark']).default('light'),
});

export function SettingsForm({ header }: { header: ReactNode }) {
  const router = useRouter();
  const { toast } = useToast();
  const { user, profile, refreshProfile } = useAuth();
  const { theme, setTheme } = useTheme();
  const { isInstalled } = usePWAInstall();
  const [isLoading, setIsLoading] = useState(false);
  const [savedBanks, setSavedBanks] = useState<BankInfo[]>([]);

  // Account Deletion state (Play Store mandatory compliance)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [reauthPassword, setReauthPassword] = useState('');
  const [needsPassword, setNeedsPassword] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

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
      theme: theme,
    },
  });

  useEffect(() => {
    if (user && profile) {
      const resolvedTheme = profile.theme || theme || 'light';
      form.reset({
        name: profile.displayName || user.displayName || '',
        email: profile.email || user.email || '',
        mobile: profile.mobile || '',
        profession: profile.profession || '',
        currency: profile.currency || 'USD',
        monthlyBudget: profile.monthlyBudget || 2500,
        newBanks: [],
        enableNotifications: profile.enableNotifications ?? true,
        theme: resolvedTheme,
      });
      setSavedBanks(profile.banks || []);
    }
  }, [user, profile, form, theme]);

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'newBanks',
  });

  const handleDeleteSavedBank = (index: number) => {
    setSavedBanks((current) => current.filter((_, i) => i !== index));
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    if (!user) {
      toast({
        title: 'Error',
        description: 'You must be logged in.',
        variant: 'destructive',
      });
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
        profileSetupComplete: true,
        enableNotifications: values.enableNotifications,
        theme: values.theme,
      };

      setTheme(values.theme);
      await updateUserProfile(user.uid, profileDataToUpdate);
      await refreshProfile();

      form.reset({
        ...form.getValues(),
        newBanks: [],
      });
      setSavedBanks(combinedBanks);

      toast({
        title: 'Settings Saved',
        description: 'Your changes have been saved and synced.',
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

  async function handlePermanentAccountDeletion() {
    if (!user) return;
    if (deleteConfirmText.trim().toUpperCase() !== 'DELETE') {
      toast({
        title: 'Confirmation Required',
        description: 'Please type DELETE to confirm permanent account removal.',
        variant: 'destructive',
      });
      return;
    }

    setIsDeleting(true);
    try {
      // 1. Delete all user financial records & profile document from Firestore
      await deleteAllUserData(user.uid);

      // 2. Permanently delete Firebase Authentication account
      const authResult = await deleteFirebaseAccount(
        reauthPassword ? reauthPassword : undefined
      );

      if (!authResult.success) {
        if (authResult.requiresRecentLogin) {
          setNeedsPassword(true);
        }
        toast({
          title: 'Verification Required',
          description: authResult.error || 'Please verify your credentials to finish deletion.',
          variant: 'destructive',
        });
        setIsDeleting(false);
        return;
      }

      // 3. Clear session cookie and redirect to Sign In
      document.cookie = 'session=; Max-Age=-99999999; path=/;';
      setDeleteDialogOpen(false);
      toast({
        title: 'Account Deleted',
        description: 'Your account and all financial data have been permanently removed.',
      });
      router.replace('/signin');
    } catch (error: any) {
      toast({
        title: 'Deletion Failed',
        description:
          error?.message || 'Unable to delete account right now. Please try again while online.',
        variant: 'destructive',
      });
    } finally {
      setIsDeleting(false);
    }
  }

  const DeleteButton = ({ onClick }: { onClick: () => void }) => (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="min-h-[40px] min-w-[40px] text-destructive hover:bg-destructive/10 hover:text-destructive rounded-xl"
      onClick={onClick}
    >
      <Trash2 className="h-4 w-4" />
      <span className="sr-only">Remove</span>
    </Button>
  );

  return (
    <div className="space-y-6">
      <Form {...form}>
        <form
          id="settings-form"
          onSubmit={form.handleSubmit(onSubmit)}
          className="space-y-6"
        >
          {header}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 flex flex-col gap-6">
              {/* Personal Information */}
              <Card className="shadow-neumorphic rounded-2xl">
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
                          <Input
                            placeholder="Full Name"
                            {...field}
                            className="min-h-[44px]"
                          />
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
                          <Input
                            placeholder="Email Address"
                            {...field}
                            readOnly
                            disabled
                            className="min-h-[44px]"
                          />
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
                          <Input
                            placeholder="Mobile Number"
                            {...field}
                            className="min-h-[44px]"
                          />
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
                          <Input
                            placeholder="Profession"
                            {...field}
                            className="min-h-[44px]"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              {/* General Settings */}
              <Card className="shadow-neumorphic rounded-2xl">
                <CardHeader>
                  <CardTitle>App Preferences</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="enableNotifications"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-xl border border-border p-4">
                          <FormLabel className="cursor-pointer">
                            Notifications
                          </FormLabel>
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
                        <FormItem className="flex flex-row items-center justify-between rounded-xl border border-border p-4">
                          <FormLabel>
                            Theme ({field.value === 'dark' ? 'Dark' : 'Light'})
                          </FormLabel>
                          <FormControl>
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              className="min-h-[44px] min-w-[44px] rounded-xl"
                              onClick={() => {
                                const next =
                                  field.value === 'light' ? 'dark' : 'light';
                                field.onChange(next);
                                setTheme(next);
                              }}
                            >
                              {field.value === 'dark' ? (
                                <Moon className="h-4 w-4" />
                              ) : (
                                <Sun className="h-4 w-4" />
                              )}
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
                          <Select
                            onValueChange={field.onChange}
                            value={field.value}
                          >
                            <FormControl>
                              <SelectTrigger className="min-h-[44px]">
                                <SelectValue placeholder="Select a currency" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {currencies.map((currency) => (
                                <SelectItem
                                  key={currency.code}
                                  value={currency.code}
                                >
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
                            <Input
                              type="number"
                              placeholder="e.g., 2500"
                              {...field}
                              className="min-h-[44px] font-mono tabular-nums"
                            />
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
            <Card className="flex flex-col h-full lg:col-span-6 shadow-neumorphic rounded-2xl">
              <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                <div className="space-y-1">
                  <CardTitle>Bank &amp; Card Labels</CardTitle>
                  <CardDescription>
                    Optional labels to organize your accounts (no card numbers stored).
                  </CardDescription>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="min-h-[40px] rounded-xl"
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
                          <TableHead className="px-6">Bank Name</TableHead>
                          <TableHead className="px-6">Card Label</TableHead>
                          <TableHead className="text-right px-6">
                            Actions
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {savedBanks.map((bank, index) => (
                          <TableRow key={`saved-${index}`}>
                            <TableCell className="font-medium px-6">
                              {bank.bankName}
                            </TableCell>
                            <TableCell className="px-6">
                              {bank.cardName}
                            </TableCell>
                            <TableCell className="text-right px-6">
                              <DeleteButton
                                onClick={() => handleDeleteSavedBank(index)}
                              />
                            </TableCell>
                          </TableRow>
                        ))}
                        {fields.map((field, index) => (
                          <TableRow key={field.id}>
                            <TableCell className="px-6">
                              <FormField
                                control={form.control}
                                name={`newBanks.${index}.bankName`}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormControl>
                                      <Input
                                        placeholder="e.g., City Bank"
                                        {...field}
                                        className="min-h-[44px]"
                                      />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                            </TableCell>
                            <TableCell className="px-6">
                              <FormField
                                control={form.control}
                                name={`newBanks.${index}.cardName`}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormControl>
                                      <Input
                                        placeholder="e.g., Visa Debit"
                                        {...field}
                                        className="min-h-[44px]"
                                      />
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
                            <TableCell
                              colSpan={3}
                              className="text-center text-muted-foreground h-24"
                            >
                              No bank labels added yet.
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

      {/* Android App Installation, Legal & Play Store Account Deletion */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-6 shadow-neumorphic rounded-2xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Smartphone className="h-5 w-5 text-primary" />
              Android App &amp; Offline Sync
            </CardTitle>
            <CardDescription>
              Offline caching is active via IndexedDB so your entries save locally and sync automatically.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {isInstalled ? (
              <div className="flex items-center gap-2.5 rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 px-4 py-3 text-sm font-medium">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>Running in dedicated installed app mode</span>
              </div>
            ) : (
              <PWAInstallButton
                variant="default"
                showManualFallback={true}
                label="Install NeuvoPay on Android"
                className="w-full sm:w-auto rounded-xl"
              />
            )}

            <div className="flex flex-wrap items-center gap-4 pt-1 text-sm text-muted-foreground">
              <Link
                href="/privacy-policy"
                className="inline-flex items-center gap-1.5 hover:text-foreground"
              >
                <ShieldCheck className="h-4 w-4" />
                Privacy Policy
              </Link>
              <Link
                href="/terms"
                className="inline-flex items-center gap-1.5 hover:text-foreground"
              >
                <FileText className="h-4 w-4" />
                Terms of Service
              </Link>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-6 shadow-neumorphic rounded-2xl border-destructive/25">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg text-destructive">
              <ShieldAlert className="h-5 w-5" />
              Account &amp; Data Deletion
            </CardTitle>
            <CardDescription>
              Permanently delete your NeuvoPay account and erase all income, expenses, loans, credit purchases, savings goals, and profile records.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AlertDialog
              open={deleteDialogOpen}
              onOpenChange={(open) => {
                setDeleteDialogOpen(open);
                if (!open) {
                  setDeleteConfirmText('');
                  setReauthPassword('');
                  setNeedsPassword(false);
                }
              }}
            >
              <AlertDialogTrigger asChild>
                <Button
                  type="button"
                  variant="destructive"
                  className="min-h-[44px] rounded-xl gap-2"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete Account &amp; Data
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="rounded-2xl">
                <AlertDialogHeader>
                  <AlertDialogTitle>
                    Permanently delete your account?
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. Every financial record stored under{' '}
                    <strong className="text-foreground">{user?.email}</strong> will be permanently erased.
                  </AlertDialogDescription>
                </AlertDialogHeader>

                <div className="space-y-3 py-2">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="confirm-delete-input"
                      className="text-xs font-medium text-muted-foreground"
                    >
                      Type <strong className="text-foreground">DELETE</strong> to confirm
                    </label>
                    <Input
                      id="confirm-delete-input"
                      value={deleteConfirmText}
                      onChange={(e) => setDeleteConfirmText(e.target.value)}
                      placeholder="DELETE"
                      className="min-h-[44px]"
                    />
                  </div>

                  {needsPassword && (
                    <div className="space-y-1.5">
                      <label
                        htmlFor="reauth-password-input"
                        className="text-xs font-medium text-muted-foreground"
                      >
                        Enter your password to verify identity
                      </label>
                      <Input
                        id="reauth-password-input"
                        type="password"
                        value={reauthPassword}
                        onChange={(e) => setReauthPassword(e.target.value)}
                        placeholder="Current password"
                        className="min-h-[44px]"
                      />
                    </div>
                  )}
                </div>

                <AlertDialogFooter>
                  <AlertDialogCancel
                    disabled={isDeleting}
                    className="min-h-[44px] rounded-xl"
                  >
                    Cancel
                  </AlertDialogCancel>
                  <Button
                    type="button"
                    variant="destructive"
                    disabled={
                      isDeleting ||
                      deleteConfirmText.trim().toUpperCase() !== 'DELETE'
                    }
                    onClick={handlePermanentAccountDeletion}
                    className="min-h-[44px] rounded-xl"
                  >
                    {isDeleting ? 'Deleting...' : 'Confirm Permanent Deletion'}
                  </Button>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
