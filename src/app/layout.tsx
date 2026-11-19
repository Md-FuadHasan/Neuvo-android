import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { AuthProvider } from '@/hooks/use-auth';
import { ThemeProvider } from '@/components/providers/theme-provider';
import { OfflineIndicator } from '@/components/pwa/offline-indicator';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-mono',
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F6F7FB' },
    { media: '(prefers-color-scheme: dark)', color: '#0B0F1A' },
  ],
};

export const metadata: Metadata = {
  title: {
    default: 'NeuvoPay — Personal Finance',
    template: '%s · NeuvoPay',
  },
  description:
    'Your modern Android personal finance app for tracking income, expenses, shop credit, loans, savings goals, and credit health — online or offline.',
  applicationName: 'NeuvoPay',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'NeuvoPay',
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/icons/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  openGraph: {
    title: 'NeuvoPay — Personal Finance',
    description:
      'Track income, expenses, shop credit, loans, and savings goals with offline sync and smart financial coaching.',
    type: 'website',
    siteName: 'NeuvoPay',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${plusJakartaSans.variable} ${jetbrainsMono.variable} font-sans antialiased bg-background text-foreground selection:bg-primary/20`}
        suppressHydrationWarning
      >
        <ThemeProvider>
          <AuthProvider>
            <OfflineIndicator />
            {children}
            <Toaster />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
