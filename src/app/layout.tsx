import '../tokens.css';
import '../App.css';
import './globals.css';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import VisitTracker from '@/components/VisitTracker';
import Providers from '@/components/Providers';

export const metadata: Metadata = {
  title: {
    default: 'Svara | wear.your.voice',
    template: '%s | Svara',
  },
  description:
    'Svara creative studio — premium brand direction, campaign curation, and Instagram-first storytelling.',
  icons: {
    icon: '/svara_icon.jpg',
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <body>
        <Providers>
          {children}
          <VisitTracker />
        </Providers>
      </body>
    </html>
  );
}
