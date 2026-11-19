'use client';

import * as React from 'react';
import { MainSidebar } from '@/components/layout/main-sidebar';
import { MobileBottomNav } from '@/components/layout/mobile-bottom-nav';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/use-auth';
import { usePathname, useRouter } from 'next/navigation';
import { Logo } from '@/components/icons/logo';
import { DataProvider } from '@/hooks/use-data-cache';

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = React.useState(false);
  const { user, loading, profileSetupComplete } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  React.useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/signin');
      } else if (profileSetupComplete === false && pathname !== '/settings') {
        router.push('/settings');
      }
    }
  }, [user, loading, profileSetupComplete, router, pathname]);

  const toggleSidebar = () => {
    setIsSidebarCollapsed((prev) => !prev);
  };

  if (
    loading ||
    user === null ||
    (profileSetupComplete === false && pathname !== '/settings')
  ) {
    return (
      <div className="flex h-[100dvh] w-screen items-center justify-center bg-background flex-col gap-4">
        <Logo />
        <p className="text-sm text-muted-foreground">
          Loading your financial workspace...
        </p>
      </div>
    );
  }

  return (
    <DataProvider>
      <div
        className={cn(
          'min-h-[100dvh] md:h-screen w-full bg-background flex flex-col md:grid transition-[grid-template-columns] duration-200 ease-out md:overflow-hidden',
          isSidebarCollapsed
            ? 'md:grid-cols-[76px_1fr]'
            : 'md:grid-cols-[256px_1fr]'
        )}
      >
        <MainSidebar
          isCollapsed={isSidebarCollapsed}
          toggleSidebar={toggleSidebar}
          user={user}
        />
        <main className="flex-1 overflow-y-auto bg-background">
          <div className="mx-auto max-w-7xl px-4 pt-4 pb-24 sm:px-6 md:py-6 lg:px-8 md:pb-8 min-h-full">
            {children}
          </div>
        </main>
        <MobileBottomNav user={user} />
      </div>
    </DataProvider>
  );
}
