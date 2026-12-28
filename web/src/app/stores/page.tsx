import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Stores } from '@/ui/StorePages';

export const metadata: Metadata = { title: 'المحلات' };

export default function Page() {
  return (
    <Suspense fallback={<p className="load">يفتح…</p>}>
      <Stores />
    </Suspense>
  );
}
