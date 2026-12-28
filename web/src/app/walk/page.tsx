import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Walk } from '@/ui/Walk';

const description = 'صالة ZIRU MALL من جوّا: امشي بين المحلات، تلفّت، وادخل أي محل من واجهته.';
export const metadata: Metadata = {
  title: 'امشي بالمول',
  description,
  openGraph: { type: 'website', title: 'امشي بالمول', description, locale: 'ar_IQ', siteName: 'ZIRU MALL', images: [{ url: 'https://xhhh55.github.io/souq-hosh/walk.jpg', width: 1200, height: 630 }] },
};

export default function Page() {
  return (
    <Suspense fallback={<p className="load">يفتح…</p>}>
      <Walk />
    </Suspense>
  );
}
