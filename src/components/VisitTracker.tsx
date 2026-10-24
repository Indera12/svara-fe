'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

export default function VisitTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname?.startsWith('/admin')) return;
    const timer = setTimeout(() => {
      void fetch('/api/analytics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: pathname ?? '/' }),
      }).catch(() => undefined);
    }, 600);
    return () => clearTimeout(timer);
  }, [pathname]);

  return null;
}
