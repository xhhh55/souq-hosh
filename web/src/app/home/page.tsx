import type { Metadata } from 'next';
import { Ads } from '@/ui/Ads';
import { Depts, Wall } from '@/ui/Depts';
import { Film } from '@/ui/Film';
import { Services } from '@/ui/Services';
import { Rooms } from '@/ui/Room';
import { Facts } from '@/ui/Trust';
import { Show } from '@/ui/Show';
import { Street } from '@/ui/Stores';

export const metadata: Metadata = { title: 'المول' };

export default function Home() {
  return (
    <>
      <h1 className="vh">ZIRU MALL</h1>
      <Ads />
      <Facts />
      <Street />
      <Show />
      <Depts />
      <Rooms head />
      <Film />
      <Wall />
      <Services />
    </>
  );
}
