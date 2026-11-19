'use client';

import React, { useState } from 'react';
import { Download, Smartphone, Share, PlusSquare, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { usePWAInstall } from '@/hooks/use-pwa-install';
import { cn } from '@/lib/utils';

interface PWAInstallButtonProps {
  variant?: 'default' | 'outline' | 'ghost' | 'secondary';
  size?: 'default' | 'sm' | 'lg' | 'icon';
  className?: string;
  label?: string;
  showManualFallback?: boolean;
}

export function PWAInstallButton({
  variant = 'outline',
  size = 'default',
  className,
  label = 'Install App',
  showManualFallback = false,
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  if (!isInstallable && !isIOS && !showManualFallback) {
    return null;
  }

  return (
    <>
      <Button
        type="button"
        variant={variant}
        size={size}
        onClick={handleClick}
        className={cn('whitespace-nowrap shrink-0 gap-2 min-h-[44px]', className)}
      >
        {isAndroid || isInstallable ? (
          <Download className="h-4 w-4" />
        ) : (
          <Smartphone className="h-4 w-4" />
        )}
        <span>{isIOS ? 'Add to Home Screen' : label}</span>
      </Button>

      <Dialog open={showGuide} onOpenChange={setShowGuide}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Smartphone className="h-5 w-5 text-primary" />
              Install NeuvoPay on Your Device
            </DialogTitle>
            <DialogDescription>
              Run NeuvoPay full-screen like a dedicated native app with offline access.
            </DialogDescription>
          </DialogHeader>

          {isIOS ? (
            <ol className="space-y-3 text-sm text-muted-foreground py-2">
              <li className="flex items-start gap-3">
                <Share className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                <span>
                  Tap the <strong className="text-foreground">Share</strong> icon in the Safari toolbar.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <PlusSquare className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                <span>
                  Scroll down and tap{' '}
                  <strong className="text-foreground">Add to Home Screen</strong>.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 mt-0.5 shrink-0" />
                <span>
                  Tap <strong className="text-foreground">Add</strong> to launch NeuvoPay directly from your home screen.
                </span>
              </li>
            </ol>
          ) : (
            <ol className="space-y-3 text-sm text-muted-foreground py-2">
              <li className="flex items-start gap-3">
                <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                <span>
                  Open the browser menu (<strong className="text-foreground">⋮</strong>) in Chrome or Edge.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Download className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                <span>
                  Select <strong className="text-foreground">Install app</strong> or{' '}
                  <strong className="text-foreground">Add to Home screen</strong>.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Smartphone className="h-4 w-4 text-emerald-600 mt-0.5 shrink-0" />
                <span>
                  NeuvoPay will appear in your Android app drawer with full offline support.
                </span>
              </li>
            </ol>
          )}

          <Button
            type="button"
            onClick={() => setShowGuide(false)}
            className="w-full min-h-[44px]"
          >
            Got it
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
