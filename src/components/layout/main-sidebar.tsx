'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  TrendingUp,
  TrendingDown,
  Receipt,
  Landmark,
  PiggyBank,
  Sparkles,
  Menu,
  Settings,
  LogOut,
  ChevronLeft,
  FileDown,
  Gauge,
  Moon,
  Sun,
} from 'lucide-react';
import React from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/icons/logo';
import { MobileLogo } from '@/components/icons/mobile-logo';
import { Separator } from '@/components/ui/separator';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { signOutFromApp } from '@/lib/firebase/auth';
import type { User } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';
import { useTheme } from '@/components/providers/theme-provider';
import { PWAInstallButton } from '@/components/pwa/pwa-install-button';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/income', label: 'Income', icon: TrendingUp },
  { href: '/expenses', label: 'Expenses', icon: TrendingDown },
  { href: '/purchases', label: 'Shop Credit', icon: Receipt },
  { href: '/loans', label: 'Loan Manager', icon: Landmark },
  { href: '/savings', label: 'Savings Goals', icon: PiggyBank },
  { href: '/credit', label: 'Credit Score', icon: Gauge },
  { href: '/ai-planner', label: 'Financial Blueprint', icon: Sparkles },
  { href: '/reports', label: 'Reports', icon: FileDown },
];

const routeTitles: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/income': 'Income',
  '/expenses': 'Expenses',
  '/purchases': 'Shop Credit',
  '/loans': 'Loan Manager',
  '/savings': 'Savings Goals',
  '/credit': 'Credit Score',
  '/ai-planner': 'Financial Blueprint',
  '/reports': 'Reports',
  '/settings': 'Settings',
};

const settingsNav = { href: '/settings', label: 'Settings', icon: Settings };

const NavLink = ({
  item,
  pathname,
  isCollapsed,
}: {
  item: (typeof navItems)[0];
  pathname: string;
  isCollapsed: boolean;
}) => {
  const isActive = pathname === item.href;

  if (isCollapsed) {
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Link href={item.href}>
              <Button
                variant={isActive ? 'secondary' : 'ghost'}
                className={cn('w-full justify-center h-10 rounded-xl', {
                  'bg-primary/12 text-primary font-semibold': isActive,
                })}
                aria-label={item.label}
              >
                <item.icon className="h-5 w-5" />
              </Button>
            </Link>
          </TooltipTrigger>
          <TooltipContent side="right">
            <p>{item.label}</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  return (
    <Link href={item.href}>
      <Button
        variant={isActive ? 'secondary' : 'ghost'}
        className={cn(
          'w-full justify-start h-10 rounded-xl whitespace-nowrap shrink-0',
          {
            'bg-primary/12 text-primary font-semibold': isActive,
          }
        )}
      >
        <item.icon className="mr-3 h-4 w-4 shrink-0" />
        <span className="truncate">{item.label}</span>
      </Button>
    </Link>
  );
};

function SidebarContent({
  isCollapsed,
  toggleSidebar,
  user,
}: {
  isCollapsed: boolean;
  toggleSidebar: () => void;
  user: User;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();
  const { theme, toggleTheme } = useTheme();

  const handleLogout = async () => {
    try {
      await signOutFromApp();
      toast({
        title: 'Signed Out',
        description: 'You have been successfully signed out.',
      });
      router.push('/signin');
    } catch {
      toast({
        title: 'Error',
        description: 'Failed to sign out.',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="flex h-full flex-col bg-card">
      <div
        className={cn(
          'px-4 flex items-center h-16 border-b border-border/60',
          isCollapsed ? 'justify-center' : 'justify-between'
        )}
      >
        {!isCollapsed && (
          <Link href="/dashboard" className="flex items-center">
            <Logo />
          </Link>
        )}
        <Button
          variant="ghost"
          size="icon"
          className="hidden md:flex rounded-xl"
          onClick={toggleSidebar}
          aria-label="Toggle sidebar"
        >
          {isCollapsed ? (
            <Menu className="h-5 w-5" />
          ) : (
            <ChevronLeft className="h-5 w-5" />
          )}
        </Button>
      </div>

      <nav className="flex-grow space-y-1 p-3 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.href}
            item={item}
            pathname={pathname}
            isCollapsed={isCollapsed}
          />
        ))}
      </nav>

      <div className="mt-auto border-t border-border/60">
        {!isCollapsed && (
          <div className="px-3 pt-3">
            <PWAInstallButton
              variant="outline"
              size="sm"
              className="w-full justify-center rounded-xl text-xs"
              label="Install Android App"
            />
          </div>
        )}

        <div className={cn('p-3', isCollapsed && 'p-2')}>
          {isCollapsed ? (
            <div className="space-y-2">
              <NavLink
                item={settingsNav}
                pathname={pathname}
                isCollapsed={isCollapsed}
              />
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleTheme}
                className="w-full rounded-xl"
                aria-label="Toggle theme"
              >
                {theme === 'dark' ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleLogout}
                className="w-full rounded-xl"
                aria-label="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-1">
                <div className="flex-1">
                  <NavLink
                    item={settingsNav}
                    pathname={pathname}
                    isCollapsed={isCollapsed}
                  />
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggleTheme}
                  className="rounded-xl shrink-0"
                  aria-label="Toggle light and dark theme"
                >
                  {theme === 'dark' ? (
                    <Sun className="h-4 w-4" />
                  ) : (
                    <Moon className="h-4 w-4" />
                  )}
                </Button>
              </div>
              <Separator className="my-2.5" />
              <div className="flex w-full items-center justify-between gap-2 px-1">
                <div className="min-w-0">
                  <p className="font-semibold text-sm truncate">
                    {user.displayName || 'NeuvoPay User'}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {user.email}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleLogout}
                  className="rounded-xl shrink-0"
                  aria-label="Sign out"
                >
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            </>
          )}
        </div>

        {!isCollapsed && (
          <div className="px-4 py-2.5 border-t border-border/60 text-[11px] text-muted-foreground flex items-center justify-between">
            <span>© Rubaiyat IT</span>
            <div className="flex items-center gap-2.5">
              <Link href="/privacy-policy" className="hover:text-foreground">
                Privacy
              </Link>
              <Link href="/terms" className="hover:text-foreground">
                Terms
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function MainSidebar({
  isCollapsed,
  toggleSidebar,
  user,
}: {
  isCollapsed: boolean;
  toggleSidebar: () => void;
  user: User;
}) {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const pageTitle = routeTitles[pathname] || 'NeuvoPay';

  return (
    <>
      {/* Desktop / Tablet Sidebar */}
      <aside className="hidden md:flex flex-col border-r border-border bg-card">
        <SidebarContent
          isCollapsed={isCollapsed}
          toggleSidebar={toggleSidebar}
          user={user}
        />
      </aside>

      {/* Compact Android Material 3 Top App Bar (56px + safe-area top) */}
      <header className="md:hidden sticky top-0 z-30 flex min-h-[56px] pt-safe items-center justify-between gap-3 border-b border-border bg-card/92 backdrop-blur-md px-4">
        <Link href="/dashboard" className="flex items-center gap-2 min-w-0">
          {pathname === '/dashboard' ? (
            <MobileLogo />
          ) : (
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src="/icons/pwa-192x192.png"
                alt="NeuvoPay"
                width={26}
                height={26}
                referrerPolicy="no-referrer"
                className="h-6 w-6 rounded-md object-cover shrink-0"
              />
              <span className="text-base font-semibold tracking-tight text-foreground truncate">
                {pageTitle}
              </span>
            </div>
          )}
        </Link>

        <div className="flex items-center gap-1 shrink-0">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            className="min-h-[44px] min-w-[44px] rounded-xl"
            aria-label="Toggle color theme"
          >
            {theme === 'dark' ? (
              <Sun className="h-5 w-5" />
            ) : (
              <Moon className="h-5 w-5" />
            )}
          </Button>
          <Link
            href="/settings"
            aria-label="Account settings"
            className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-xl text-foreground hover:bg-muted transition-colors"
          >
            <Settings className="h-5 w-5" />
          </Link>
        </div>
      </header>
    </>
  );
}
