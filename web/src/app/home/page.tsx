import type { Metadata } from 'next';
import { Ads } from '@/ui/Ads';
import { Before } from '@/ui/Before';
import { Depts, Wall } from '@/ui/Depts';
import { Services } from '@/ui/Services';
import { Spin } from '@/ui/Spin';
import { Hall, Street } from '@/ui/Stores';
import { Seek } from '@/ui/Search';

export const metadata: Metadata = { title: 'المول' };

export default function Home() {
  return (
    <>
      <h1 className="vh">ZIRU MALL</h1>
      <Ads />
      <div className="seekrow">
        <Seek />
      </div>
      <Depts />
      <Street />
      <Wall />
      <Hall />
      <Before />
      <Spin />
      <Services />
    </>
  );
}
