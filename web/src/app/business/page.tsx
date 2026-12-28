import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Business } from '@/ui/Business';

export const metadata: Metadata = { title: 'للأعمال' };

export default function Page() {
  return (
    <Suspense fallback={<p className="load">يفتح…</p>}>
      <Business />
    </Suspense>
  );
}
