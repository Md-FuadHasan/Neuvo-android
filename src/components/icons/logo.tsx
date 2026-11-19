import * as React from 'react';
import { cn } from '@/lib/utils';

export function Logo({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0',
        className
      )}
    >
      <img
        src="/icons/pwa-192x192.png"
        alt="NeuvoPay"
        width={32}
        height={32}
        referrerPolicy="no-referrer"
        className="h-8 w-8 rounded-xl object-cover shadow-sm"
      />
      <span className="text-lg font-bold tracking-tight text-foreground">
        Neuvo<span className="text-primary">Pay</span>
      </span>
    </span>
  );
}
