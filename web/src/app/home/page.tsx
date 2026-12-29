import type { Metadata } from 'next';
import { Ads } from '@/ui/Ads';
import { Depts, Wall } from '@/ui/Depts';
import { Film } from '@/ui/Film';
import { Services } from '@/ui/Services';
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
      <Film />
      <Street />
      <Wall />
      <Hall />
      <Services />
    </>
  );
}
