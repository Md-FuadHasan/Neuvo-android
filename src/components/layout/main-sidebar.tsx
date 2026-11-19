
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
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
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import React from 'react';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Logo } from '@/components/icons/logo';
import { MobileLogo } from '@/components/icons/mobile-logo';
import { Separator } from '@/components/ui/separator';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { signOutFromApp } from '@/lib/firebase/auth';
import type { User } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/income', label: 'Income', icon: TrendingUp },
  { href: '/expenses', label: 'Expenses', icon: TrendingDown },
  { href: '/purchases', label: 'Credit Purchases', icon: Receipt },
  { href: '/loans', label: 'Loan Manager', icon: Landmark },
  { href: '/savings', label: 'Savings Goals', icon: PiggyBank },
  { href: '/credit', label: 'Credit Score', icon: Gauge },
  { href: '/ai-planner', label: 'AI Budget Planner', icon: Sparkles },
  { href: '/reports', label: 'Reports', icon: FileDown },
];

const settingsNav = { href: '/settings', label: 'Settings', icon: Settings }

const NavLink = ({ item, pathname, isCollapsed }: { item: typeof navItems[0]; pathname: string, isCollapsed: boolean }) => {
  const isActive = pathname === item.href;

  if (isCollapsed) {
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
             <Link href={item.href} passHref>
                <Button
                    variant={isActive ? 'secondary' : 'ghost'}
                    className={cn('w-full justify-center h-10', {
                    'bg-primary/10 text-primary': isActive,
                    })}
                    asChild={false}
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
    <Link href={item.href} passHref>
      <Button
        variant={isActive ? 'secondary' : 'ghost'}
        className={cn('w-full justify-start h-10', {
          'bg-primary/10 text-primary': isActive,
        })}
        asChild={false}
      >
        <item.icon className="mr-3 h-5 w-5" />
        {item.label}
      </Button>
    </Link>
  );
};

function SidebarContent({ isCollapsed, toggleSidebar, user }: { isCollapsed: boolean, toggleSidebar: () => void, user: User }) {
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();

  const handleLogout = async () => {
    try {
        await signOutFromApp();
        toast({ title: 'Logged Out', description: 'You have been successfully logged out.'});
        router.push('/');
    } catch (error: any) {
        toast({ title: 'Error', description: 'Failed to log out.', variant: 'destructive'});
    }
  };

  return (
    <div className="flex h-full flex-col">
       <div className={cn("p-4 flex items-center h-16", isCollapsed ? "justify-center" : "justify-between")}>
        {!isCollapsed && (
            <Link href="/dashboard" className="flex items-center space-x-2">
            <Logo />
            </Link>
        )}
        <Button variant="ghost" size="icon" className="hidden md:flex" onClick={toggleSidebar}>
          {isCollapsed ? <Menu className="h-6 w-6" /> : <ChevronLeft className="h-6 w-6" />}
          <span className="sr-only">Toggle sidebar</span>
        </Button>
      </div>
      <nav className="flex-grow space-y-1 p-4 pt-0">
        {navItems.map((item) => (
          <NavLink key={item.href} item={item} pathname={pathname} isCollapsed={isCollapsed} />
        ))}
      </nav>
      
      <div className="mt-auto">
        <div className={cn("p-4 border-t", isCollapsed && "p-2")}>
            {isCollapsed ? (
                <div className='space-y-2'>
                    <NavLink item={settingsNav} pathname={pathname} isCollapsed={isCollapsed} />
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button variant="ghost" size="icon" onClick={handleLogout} className="w-full">
                                    <LogOut className="h-5 w-5" />
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent side="right">
                                <p>Logout</p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                </div>
            ) : (
                <>
                <NavLink item={settingsNav} pathname={pathname} isCollapsed={isCollapsed} />
                <Separator className='my-2' />
                <div className="flex w-full items-center justify-between">
                    <div className="space-y-1">
                        <p className="font-semibold text-sm">{user.displayName || 'Demo User'}</p>
                        <p className="text-xs text-muted-foreground">{user.email}</p>
                    </div>
                    <Button variant="ghost" size="icon" onClick={handleLogout}>
                        <LogOut className="h-5 w-5" />
                    </Button>
                </div>
                </>
            )}
        </div>
        {!isCollapsed && (
             <>
                <Separator />
                <div className="p-4 text-xs text-muted-foreground space-y-1">
                    <p>Build with love</p>
                    <p>Copyright @ Rubaiyat IT Solution</p>
                    <p>App Version: 1.0.0.1</p>
                </div>
            </>
        )}
      </div>
    </div>
  );
}

export function MainSidebar({ isCollapsed, toggleSidebar, user }: { isCollapsed: boolean, toggleSidebar: () => void, user: User }) {
  return (
    <>
      <aside className="hidden md:flex flex-col border-r bg-background shadow-neumorphic">
        <SidebarContent isCollapsed={isCollapsed} toggleSidebar={toggleSidebar} user={user} />
      </aside>
      <header className="md:hidden sticky top-0 z-40 flex h-16 items-center gap-4 border-b bg-background px-4 shadow-neumorphic">
        <Link href="/dashboard">
            <MobileLogo />
        </Link>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="shadow-neumorphic ml-auto">
              <Menu className="h-6 w-6" />
              <span className="sr-only">Open menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-64 bg-background">
             <SheetHeader>
                <SheetTitle className="sr-only">Main Menu</SheetTitle>
            </SheetHeader>
            <SidebarContent isCollapsed={false} toggleSidebar={() => {}} user={user} />
          </SheetContent>
        </Sheet>
      </header>
    </>
  );
}
