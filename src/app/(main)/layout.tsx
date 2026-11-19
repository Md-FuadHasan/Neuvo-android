
'use client';

import * as React from 'react';
import { MainSidebar } from '@/components/layout/main-sidebar';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/use-auth';
import { usePathname, useRouter } from 'next/navigation';
import { Logo } from '@/components/icons/logo';
import { DataProvider } from '@/hooks/use-data-cache';

// Add this function to fetch the idToken before making a server action call
async function fetchWithAuth(url: string, options: RequestInit = {}) {
  const idToken = (window as any).__ID_TOKEN__;
  const headers = new Headers(options.headers);
  if (idToken) {
    headers.set('Authorization', `Bearer ${idToken}`);
  }
  return fetch(url, { ...options, headers });
}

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
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };
  
  if (loading || user === null || (profileSetupComplete === false && pathname !== '/settings')) {
    return (
        <div className="flex h-screen w-screen items-center justify-center bg-background flex-col gap-4">
            <Logo />
            <div className="text-muted-foreground">Loading your financial dashboard...</div>
        </div>
    )
  }

  return (
    <DataProvider>
      <div
        className={cn(
          'h-screen w-full bg-background grid transition-[grid-template-columns] duration-300 ease-in-out overflow-hidden',
          isSidebarCollapsed ? 'md:grid-cols-[80px_1fr]' : 'md:grid-cols-[256px_1fr]'
        )}
      >
        <MainSidebar isCollapsed={isSidebarCollapsed} toggleSidebar={toggleSidebar} user={user} />
        <main className="flex-1 overflow-auto bg-gray-50 dark:bg-gray-900/50">
          <div className="p-4 sm:p-6 lg:p-8 h-full">
            {children}
          </div>
        </main>
      </div>
    </DataProvider>
  );
}
