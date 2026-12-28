import type { Metadata } from 'next';
import { Ads } from '@/ui/Ads';
import { BigWord } from '@/ui/BigWord';
import { Directory } from '@/ui/Directory';
import { Search } from '@/ui/Search';
import { Stages } from '@/ui/Stages';
import { Street } from '@/ui/Stores';

export const metadata: Metadata = { title: 'المول' };

export default function Home() {
  return (
    <>
      <h1 className="vh">ZIRU MALL</h1>
      <Ads />
      <div className="findbar">
        <Search hints />
      </div>
      <Street />
      <BigWord />
      <Directory />
      <Stages />
    </>
  );
}
