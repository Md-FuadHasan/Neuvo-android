import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Logo } from '@/components/icons/logo';
import { Button } from '@/components/ui/button';

export const metadata = {
  title: 'Privacy Policy',
  description: 'How NeuvoPay collects, stores, protects, and deletes your personal finance data.',
};

export default function PrivacyPolicyPage() {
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
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">Privacy Policy</h1>
          <p className="text-sm text-muted-foreground">
            Effective Date: November 19, 2026 · Operated by Rubaiyat IT Solution
          </p>
        </div>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">1. Information We Collect</h2>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            NeuvoPay collects only the information you actively enter to manage your personal finances:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-base text-muted-foreground">
            <li>Account credentials and profile details (name, email address, optional mobile number, profession, preferred currency, monthly budget, and user-entered bank/card labels).</li>
            <li>Financial records you log manually, including income entries, expenses, shop credit purchases, loan balances, savings goals, and generated budget blueprints.</li>
            <li>App preferences such as Light/Dark theme and notification settings.</li>
          </ul>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            NeuvoPay does <strong>not</strong> connect to live bank accounts, does <strong>not</strong> collect credit card numbers, PINs, or CVVs, and does <strong>not</strong> access official credit bureau files.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">2. How Your Data Is Stored & Synced</h2>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            Your financial records are stored in Google Firebase (Cloud Firestore & Firebase Authentication) isolated strictly under your authenticated user account via Firestore Security Rules. To deliver seamless offline functionality on Android, NeuvoPay also stores an encrypted local cache in your device&apos;s IndexedDB storage that synchronizes automatically when your device reconnects to the internet.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">3. AI Credit Coaching Processing</h2>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            When you visit the Credit Score Coach screen while online, NeuvoPay sends only your numeric estimated score (300–850) to our server-side Gemini AI coaching endpoint to generate general educational tips. Personally identifiable information, transaction names, and account credentials are not included in credit coaching requests.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">4. Data Sharing & Advertising</h2>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            We do not sell, rent, or trade your personal or financial information to third parties, data brokers, or advertisers. Data is processed exclusively by our core cloud infrastructure providers (Google Firebase and Google Gemini API) to operate the service.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">5. Account & Data Deletion</h2>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            You have complete control over your data. You can permanently delete your account and all associated financial records (income, expenses, shop credit, loans, savings goals, blueprints, and profile) at any time directly inside the app via{' '}
            <Link href="/settings" className="text-primary font-medium hover:underline">
              Settings → Delete Account &amp; Data
            </Link>
            , or review full deletion steps on our{' '}
            <Link href="/delete-account" className="text-primary font-medium hover:underline">
              Account Deletion page
            </Link>
            .
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">6. Contact Us</h2>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            If you have questions about this Privacy Policy or data protection practices, please contact Rubaiyat IT Solution via our support channel listed on the Google Play Store listing for NeuvoPay.
          </p>
        </section>
      </main>
    </div>
  );
}
