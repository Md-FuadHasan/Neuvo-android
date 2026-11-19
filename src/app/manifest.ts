import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'NeuvoPay — Personal Finance',
    short_name: 'NeuvoPay',
    description:
      'Track income, expenses, shop credit, loans, and savings goals with offline sync and smart financial coaching.',
    start_url: '/?source=pwa',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#F6F7FB',
    theme_color: '#5B46F6',
    categories: ['finance', 'productivity'],
    icons: [
      {
        src: '/icons/pwa-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/pwa-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/pwa-maskable-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
    shortcuts: [
      {
        name: 'Dashboard',
        short_name: 'Dashboard',
        description: 'View your live net worth and monthly budget summary',
        url: '/dashboard',
        icons: [{ src: '/icons/pwa-192x192.png', sizes: '192x192', type: 'image/png' }],
      },
      {
        name: 'Log Expense',
        short_name: 'Expenses',
        description: 'Track cash, card, and credit spending',
        url: '/expenses',
        icons: [{ src: '/icons/pwa-192x192.png', sizes: '192x192', type: 'image/png' }],
      },
      {
        name: 'Add Income',
        short_name: 'Income',
        description: 'Record a new income source',
        url: '/income',
        icons: [{ src: '/icons/pwa-192x192.png', sizes: '192x192', type: 'image/png' }],
      },
      {
        name: 'Savings Goals',
        short_name: 'Savings',
        description: 'Check progress on your savings targets',
        url: '/savings',
        icons: [{ src: '/icons/pwa-192x192.png', sizes: '192x192', type: 'image/png' }],
      },
    ],
  };
}
