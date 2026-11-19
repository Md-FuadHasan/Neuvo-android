'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  LayoutGrid,
  Receipt,
  Landmark,
  Gauge,
  Sparkles,
  FileDown,
  Settings,
  LogOut,
  Moon,
  Sun,
  ShieldCheck,
  FileText,
  ChevronRight,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { User } from 'firebase/auth';
import { cn } from '@/lib/utils';
import { useTheme } from '@/components/providers/theme-provider';
import { signOutFromApp } from '@/lib/firebase/auth';
import { useToast } from '@/hooks/use-toast';
import { PWAInstallButton } from '@/components/pwa/pwa-install-button';
import { Button } from '@/components/ui/button';

const primaryTabs = [
  { href: '/dashboard', label: 'Home', icon: LayoutDashboard },
  { href: '/income', label: 'Income', icon: TrendingUp },
  { href: '/expenses', label: 'Expenses', icon: TrendingDown },
  { href: '/savings', label: 'Savings', icon: PiggyBank },
];

const moreItems = [
  {
    href: '/purchases',
    label: 'Shop Credit',
    description: 'Local store credit & due dates',
    icon: Receipt,
  },
  {
    href: '/loans',
    label: 'Loan Manager',
    description: 'Track borrowed & lent repayments',
    icon: Landmark,
  },
  {
    href: '/credit',
    label: 'Credit Score Coach',
    description: 'Estimated score & AI coaching',
    icon: Gauge,
  },
  {
    href: '/ai-planner',
    label: 'Financial Blueprint',
    description: 'Personalized monthly budget plan',
    icon: Sparkles,
  },
  {
    href: '/reports',
    label: 'PDF Reports',
    description: 'Filter & export statements offline',
    icon: FileDown,
  },
  {
    href: '/settings',
    label: 'Settings & Account',
    description: 'Currency, budget, data & privacy',
    icon: Settings,
  },
];

export function MobileBottomNav({ user }: { user: User }) {
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();
  const { theme, toggleTheme } = useTheme();
  const [moreOpen, setMoreOpen] = useState(false);

  const isMoreRouteActive = moreItems.some((item) => pathname === item.href);

  const handleLogout = async () => {
    setMoreOpen(false);
    try {
      await signOutFromApp();
      toast({
        title: 'Signed Out',
        description: 'You have been signed out of NeuvoPay.',
      });
      router.push('/signin');
    } catch {
      toast({
        title: 'Error',
        description: 'Failed to sign out. Please try again.',
        variant: 'destructive',
      });
    }
  };

  return (
    <>
      <nav
        aria-label="Primary mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-card/95 backdrop-blur-md border-t border-border pb-safe"
      >
        <div className="grid grid-cols-5 h-16 items-center px-1">
          {primaryTabs.map((tab) => {
            const isActive = pathname === tab.href;
            const Icon = tab.icon;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                onClick={() => setMoreOpen(false)}
                className={cn(
                  'relative flex flex-col items-center justify-center min-h-[48px] min-w-[44px] rounded-xl transition-colors duration-150 select-none',
                  isActive
                    ? 'text-primary'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <span
                  className={cn(
                    'relative flex items-center justify-center w-12 h-7 rounded-2xl transition-colors duration-150',
                    isActive && 'bg-primary/12'
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="android-nav-pill"
                      transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                      className="absolute inset-0 rounded-2xl bg-primary/15"
                    />
                  )}
                  <Icon className="relative h-5 w-5" strokeWidth={isActive ? 2.4 : 1.9} />
                </span>
                <span className="text-[11px] font-medium tracking-tight mt-0.5 leading-none whitespace-nowrap">
                  {tab.label}
                </span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            aria-expanded={moreOpen}
            aria-label="Open more tools"
            className={cn(
              'relative flex flex-col items-center justify-center min-h-[48px] min-w-[44px] rounded-xl transition-colors duration-150 select-none',
              moreOpen || isMoreRouteActive
                ? 'text-primary'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <span
              className={cn(
                'relative flex items-center justify-center w-12 h-7 rounded-2xl transition-colors duration-150',
                (moreOpen || isMoreRouteActive) && 'bg-primary/15'
              )}
            >
              <LayoutGrid
                className="h-5 w-5"
                strokeWidth={moreOpen || isMoreRouteActive ? 2.4 : 1.9}
              />
            </span>
            <span className="text-[11px] font-medium tracking-tight mt-0.5 leading-none whitespace-nowrap">
              More
            </span>
          </button>
        </div>
      </nav>

      {/* Material 3 Slide-Up Bottom Sheet */}
      <AnimatePresence>
        {moreOpen && (
          <div className="md:hidden fixed inset-0 z-50 flex flex-col justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={() => setMoreOpen(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-xs"
              aria-hidden="true"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 36 }}
              role="dialog"
              aria-modal="true"
              aria-label="More financial tools"
              className="relative z-10 max-h-[85vh] flex flex-col rounded-t-3xl bg-card border-t border-border shadow-2xl pb-safe"
            >
              {/* Drag Handle */}
              <div className="pt-3 pb-1 flex justify-center">
                <div className="w-10 h-1.5 rounded-full bg-muted-foreground/30" />
              </div>

              <div className="flex items-center justify-between px-5 py-2 border-b border-border">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">
                    {user.displayName || 'NeuvoPay User'}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {user.email}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={toggleTheme}
                    className="min-h-[44px] min-w-[44px] rounded-xl"
                    aria-label="Switch color theme"
                  >
                    {theme === 'dark' ? (
                      <Sun className="h-5 w-5" />
                    ) : (
                      <Moon className="h-5 w-5" />
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => setMoreOpen(false)}
                    className="min-h-[44px] min-w-[44px] rounded-xl"
                    aria-label="Close menu"
                  >
                    <X className="h-5 w-5" />
                  </Button>
                </div>
              </div>

              <div className="overflow-y-auto px-3 py-2 divide-y divide-border/60">
                <div className="space-y-1 pb-2">
                  {moreItems.map((item) => {
                    const Icon = item.icon;
                    const active = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMoreOpen(false)}
                        className={cn(
                          'flex items-center gap-3.5 px-3 py-3 min-h-[56px] rounded-2xl transition-colors',
                          active
                            ? 'bg-primary/10 text-primary'
                            : 'hover:bg-muted/70 text-foreground'
                        )}
                      >
                        <span
                          className={cn(
                            'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                            active
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-muted text-foreground'
                          )}
                        >
                          <Icon className="h-5 w-5" />
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold leading-tight truncate">
                            {item.label}
                          </p>
                          <p className="text-xs text-muted-foreground mt-0.5 truncate">
                            {item.description}
                          </p>
                        </div>
                        <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                      </Link>
                    );
                  })}
                </div>

                <div className="pt-3 pb-2 px-2 space-y-2.5">
                  <PWAInstallButton
                    variant="default"
                    className="w-full justify-center rounded-xl"
                    label="Install NeuvoPay on Android"
                  />

                  <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground px-1">
                    <Link
                      href="/privacy-policy"
                      onClick={() => setMoreOpen(false)}
                      className="inline-flex items-center gap-1.5 py-2 hover:text-foreground"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Privacy Policy
                    </Link>
                    <Link
                      href="/terms"
                      onClick={() => setMoreOpen(false)}
                      className="inline-flex items-center gap-1.5 py-2 hover:text-foreground"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      Terms of Service
                    </Link>
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleLogout}
                    className="w-full min-h-[44px] rounded-xl text-destructive hover:text-destructive border-destructive/20 hover:bg-destructive/5"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Sign Out
                  </Button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
