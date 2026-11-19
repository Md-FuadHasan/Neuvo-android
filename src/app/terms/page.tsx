import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Logo } from '@/components/icons/logo';
import { Button } from '@/components/ui/button';

export const metadata = {
  title: 'Terms of Service',
  description: 'Terms and conditions governing the use of the NeuvoPay application.',
};

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-card/90 backdrop-blur-md pt-safe">
        <div className="mx-auto max-w-4xl flex h-16 items-center justify-between px-4 sm:px-6">
          <Link href="/">
            <Logo />
          </Link>
          <Button asChild variant="ghost" size="sm" className="min-h-[40px] gap-2">
            <Link href="/">
              <ArrowLeft className="h-4 w-4" />
              Back
            </Link>
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14 space-y-8">
        <div className="space-y-2 border-b border-border pb-6">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">Terms of Service</h1>
          <p className="text-sm text-muted-foreground">
            Effective Date: November 19, 2026 · NeuvoPay by Rubaiyat IT Solution
          </p>
        </div>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">1. Acceptance of Terms</h2>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            By installing, accessing, or using NeuvoPay on Android or the web, you agree to these Terms of Service and our{' '}
            <Link href="/privacy-policy" className="text-primary font-medium hover:underline">
              Privacy Policy
            </Link>
            .
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">2. Informational & Non-Advisory Financial Disclaimer</h2>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            NeuvoPay is a personal bookkeeping and budgeting tool designed strictly for educational and organizational purposes. NeuvoPay is <strong>not</strong> a bank, licensed lender, credit bureau, or certified financial advisor.
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-base text-muted-foreground">
            <li>Any displayed Credit Score is an internal estimate computed solely from data you manually log in the app and does not represent an official FICO, VantageScore, or bureau credit rating.</li>
            <li>Budget blueprints and AI credit coaching suggestions are general informational guidance and should not replace professional financial, tax, or legal advice.</li>
            <li>NeuvoPay does not originate, broker, or disburse personal loans.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">3. User Responsibilities</h2>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            You are responsible for maintaining the confidentiality of your login credentials and for verifying the accuracy of any income, expense, credit purchase, loan, or savings figures you enter or export in PDF reports.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">4. Availability & Offline Sync</h2>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            NeuvoPay supports offline caching so you can view and log records without an internet connection. Offline changes sync automatically to your cloud account once internet connectivity resumes. Clearing browser/app storage before syncing may result in loss of unsynced offline entries.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">5. Termination & Deletion</h2>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            You may stop using NeuvoPay and permanently delete your account and stored data at any time through Settings or via the{' '}
            <Link href="/delete-account" className="text-primary font-medium hover:underline">
              Account Deletion instructions
            </Link>
            .
          </p>
        </section>
      </main>
    </div>
  );
}
