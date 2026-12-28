import type { Metadata } from 'next';
import { Ads } from '@/ui/Ads';
import { Floors } from '@/ui/Floors';
import { Services } from '@/ui/Services';
import { Spin } from '@/ui/Spin';
import { Street } from '@/ui/Stores';

export const metadata: Metadata = { title: 'المول' };

export default function Home() {
  return (
    <>
      <h1 className="vh">ZIRU MALL</h1>
      <Ads />
      <Street />
      <Floors />
      <Spin />
      <Services />
    </>
  );
}
