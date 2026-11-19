import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Target,
  WifiOff,
  Wallet,
  TrendingUp,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/icons/logo';
import { PWAInstallButton } from '@/components/pwa/pwa-install-button';
import { StandaloneRedirect } from '@/components/pwa/standalone-redirect';

const features = [
  {
    icon: Wallet,
    title: 'Unified Money Tracking',
    description:
      'Log cash, card, and local shop credit in seconds with clear monthly trends and clean tabular ledgers.',
  },
  {
    icon: WifiOff,
    title: 'Offline-First on Android',
    description:
      'Keep adding expenses, repayments, and savings goals with zero signal. Everything syncs automatically once back online.',
  },
  {
    icon: Sparkles,
    title: 'Blueprint & Credit Coach',
    description:
      'Turn spending history into a practical monthly budget allocation and receive structured credit health coaching.',
  },
  {
    icon: ShieldCheck,
    title: 'Private & Play Store Ready',
    description:
      'Per-user encrypted cloud isolation, transparent privacy policy, and instant in-app account and data deletion.',
  },
];

const androidHighlights = [
  {
    icon: Smartphone,
    title: 'Android 10 to Latest & Beyond',
    description:
      'Built as a modern installable PWA and Trusted Web Activity (TWA) with Material 3 bottom navigation and adaptive launcher icons.',
  },
  {
    icon: TrendingUp,
    title: 'Loans & Local Shop Credit',
    description:
      'Track partial installments for borrowed loans and neighborhood store credit with atomic balance updates.',
  },
  {
    icon: Target,
    title: 'Visual Savings Goals & PDF Export',
    description:
      'Set target deadlines, contribute directly from your ledger, and generate clean PDF financial statements offline.',
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {/* Automatically route installed Android PWA / TWA users straight to Dashboard or Sign In */}
      <StandaloneRedirect />

      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 border-b border-border/80 bg-background/90 backdrop-blur-md pt-safe">
        <div className="mx-auto max-w-7xl flex h-16 items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <Link href="/" className="whitespace-nowrap shrink-0">
            <Logo />
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground">
            <a
              href="#features"
              className="hover:text-foreground transition-colors whitespace-nowrap shrink-0"
            >
              Features
            </a>
            <a
              href="#android"
              className="hover:text-foreground transition-colors whitespace-nowrap shrink-0"
            >
              Android App
            </a>
            <Link
              href="/privacy-policy"
              className="hover:text-foreground transition-colors whitespace-nowrap shrink-0"
            >
              Privacy
            </Link>
            <Link
              href="/signin"
              className="hover:text-foreground transition-colors whitespace-nowrap shrink-0"
            >
              Sign In
            </Link>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              asChild
              className="min-h-[40px] rounded-xl px-4 whitespace-nowrap shrink-0"
            >
              <Link href="/signup">Get Started</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Split Section */}
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-sm font-semibold text-primary">
                Personal Finance · Built for Android &amp; Web
              </p>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground text-balance leading-[1.08]">
                Financial clarity that works everywhere, even offline.
              </h1>

              <p className="text-base sm:text-lg text-muted-foreground max-w-xl leading-relaxed">
                Track income, expenses, local shop credit, loans, and savings goals in one fast Android-ready workspace with instant local caching and cloud sync.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                <Button
                  size="lg"
                  asChild
                  className="min-h-[48px] rounded-xl px-6 text-base font-semibold whitespace-nowrap shrink-0"
                >
                  <Link href="/signup">
                    Create Free Account
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>

                <PWAInstallButton
                  variant="outline"
                  size="lg"
                  showManualFallback={true}
                  label="Install Android App"
                  className="min-h-[48px] rounded-xl px-6 text-base font-medium"
                />
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  Free to use
                </span>
                <span aria-hidden="true">·</span>
                <span>Android 10 to latest</span>
                <span aria-hidden="true">·</span>
                <span>Offline IndexedDB sync</span>
              </div>
            </div>

            <div className="lg:col-span-6 relative min-h-[260px] sm:min-h-[360px] rounded-3xl overflow-hidden border border-border bg-card shadow-neumorphic">
              <Image
                src="/images/neuvopay-hero.jpg"
                alt="NeuvoPay personal finance dashboard on an Android smartphone"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                referrerPolicy="no-referrer"
                className="object-cover"
              />
            </div>
          </div>
        </section>

        {/* Core Capabilities */}
        <section
          id="features"
          className="border-t border-border bg-card/50 py-16 sm:py-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl space-y-2 mb-12">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-balance">
                Everything you need to stay ahead of every dollar
              </h2>
              <p className="text-muted-foreground text-base">
                Designed for daily speed on mobile screens and full analytical clarity on desktop.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {features.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-2xl bg-card p-6 shadow-neumorphic flex flex-col gap-4"
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="space-y-1.5">
                      <h3 className="text-base font-semibold text-foreground">
                        {item.title}
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Android-First Architecture Highlight */}
        <section id="android" className="py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-5 space-y-4">
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-balance">
                  Crafted for one-handed Android use
                </h2>
                <p className="text-muted-foreground leading-relaxed">
                  Install NeuvoPay straight to your home screen or package it via Google Play Trusted Web Activity. Enjoy thumb-zone navigation, light and dark mode synced with your Android status bar, and reliable offline persistence.
                </p>
                <div className="pt-2 flex flex-wrap gap-3">
                  <Button asChild className="min-h-[44px] rounded-xl">
                    <Link href="/signin">Sign In to Workspace</Link>
                  </Button>
                </div>
              </div>

              <div className="lg:col-span-7 divide-y divide-border rounded-2xl bg-card shadow-neumorphic">
                {androidHighlights.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="flex items-start gap-4 p-5 sm:p-6">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-base font-semibold text-foreground">
                          {item.title}
                        </h3>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-card/60">
        <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-center justify-between gap-4 px-4 py-8 sm:px-6 lg:px-8">
          <p className="text-xs sm:text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} NeuvoPay by Rubaiyat IT Solution. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-5 text-xs sm:text-sm text-muted-foreground">
            <Link href="/privacy-policy" className="hover:text-foreground transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-foreground transition-colors">
              Terms of Service
            </Link>
            <Link href="/delete-account" className="hover:text-foreground transition-colors">
              Delete Account
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
