'use client';

import Link from 'next/link';
import { WifiOff, RefreshCw, LayoutDashboard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/icons/logo';

export default function OfflinePage() {
  return (
    <div className="min-h-[100dvh] bg-background text-foreground flex flex-col items-center justify-center p-6 text-center">
      <div className="max-w-sm w-full space-y-6">
        <div className="flex justify-center">
          <Logo />
        </div>

        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-500/12 text-amber-600 dark:text-amber-400">
          <WifiOff className="h-8 w-8" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight">You are offline</h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            This page has not been cached yet, but your saved NeuvoPay dashboard,
            transactions, loans, and goals remain available locally.
          </p>
        </div>

        <div className="flex flex-col gap-3 pt-2">
          <Button
            type="button"
            onClick={() => window.location.reload()}
            className="w-full min-h-[48px] rounded-xl gap-2"
          >
            <RefreshCw className="h-4 w-4" />
            Try Again
          </Button>
          <Button
            asChild
            variant="outline"
            className="w-full min-h-[48px] rounded-xl gap-2"
          >
            <Link href="/dashboard">
              <LayoutDashboard className="h-4 w-4" />
              Open Cached Dashboard
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
