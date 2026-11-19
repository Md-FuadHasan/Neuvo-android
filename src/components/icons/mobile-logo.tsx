import * as React from 'react';
import { cn } from '@/lib/utils';

export function MobileLogo({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 select-none whitespace-nowrap shrink-0',
        className
      )}
    >
      <img
        src="/icons/pwa-192x192.png"
        alt="NeuvoPay"
        width={28}
        height={28}
        referrerPolicy="no-referrer"
        className="h-7 w-7 rounded-lg object-cover shadow-sm"
      />
      <span className="text-base font-bold tracking-tight text-foreground">
        Neuvo<span className="text-primary">Pay</span>
      </span>
    </span>
  );
}
