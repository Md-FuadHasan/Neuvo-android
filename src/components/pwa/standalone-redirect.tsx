'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';

/**
 * When launched as an installed Android PWA or Google Play Trusted Web Activity (TWA),
 * bypass the marketing landing page and route straight into the authenticated app or Sign In.
 */
export function StandaloneRedirect() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading) return;

    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      window.matchMedia('(display-mode: fullscreen)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone ===
        true ||
      document.referrer.startsWith('android-app://') ||
      window.location.search.includes('source=pwa');

    if (isStandalone) {
      router.replace(user ? '/dashboard' : '/signin');
    }
  }, [user, loading, router]);

  return null;
}
