import Link from 'next/link';
import { ArrowLeft, Trash2, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { Logo } from '@/components/icons/logo';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export const metadata = {
  title: 'Delete Account & Data',
  description: 'Step-by-step instructions to permanently delete your NeuvoPay account and all stored financial data.',
};

export default function DeleteAccountPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-card/90 backdrop-blur-md pt-safe">
        <div className="mx-auto max-w-3xl flex h-16 items-center justify-between px-4 sm:px-6">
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

      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14 space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Delete Your NeuvoPay Account &amp; Data</h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            You can permanently delete your NeuvoPay account and all associated financial data directly inside the app at any time.
          </p>
        </div>

        <Card className="shadow-neumorphic">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Trash2 className="h-5 w-5 text-destructive" />
              How to Delete Your Account Immediately
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm sm:text-base text-muted-foreground">
            <ol className="list-decimal pl-5 space-y-2.5">
              <li>
                Sign in to your NeuvoPay account on Android or the web.
              </li>
              <li>
                Open <strong className="text-foreground">Settings</strong> (from the bottom <em>More</em> menu on mobile or the left sidebar on desktop).
              </li>
              <li>
                Scroll to the <strong className="text-foreground">Account &amp; Data Deletion</strong> section and tap <strong className="text-foreground">Delete Account &amp; Data</strong>.
              </li>
              <li>
                Type <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">DELETE</code> and confirm (you may be asked to re-enter your password or re-verify Google Sign-In for security).
              </li>
            </ol>

            <div className="pt-2 flex flex-wrap gap-3">
              <Button asChild className="min-h-[44px]">
                <Link href="/settings">Open Settings to Delete Account</Link>
              </Button>
              <Button asChild variant="outline" className="min-h-[44px]">
                <Link href="/signin">Sign In First</Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-neumorphic">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              What Data Is Permanently Removed
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground space-y-2">
            <p>Account deletion immediately and permanently erases:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Your Firebase Authentication account and login credentials</li>
              <li>Your user profile (name, email, phone, profession, budget, saved bank/card labels)</li>
              <li>All recorded income transactions, expense transactions, shop credit purchases, loans, savings goals, and saved financial blueprints</li>
            </ul>
            <div className="mt-3 flex items-start gap-2 rounded-xl bg-muted/60 p-3 text-xs">
              <ShieldAlert className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                No financial records are retained after deletion. Deletion is irreversible and cannot be undone.
              </span>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
