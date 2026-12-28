'use client';
// الأقسام بترتيب شغل البيت، من الأساس لحد الأثاث
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { DEPTS, GROUPS, uniq } from '@/lib/catalog';
import { useMall } from '@/lib/engine';
import { Grid, Pic } from './bits';

export function Stages() {
  const { cat } = useMall();
  const [k, setK] = useState(GROUPS[1]!.k);
  const g = GROUPS.find((x) => x.k === k)!;
  const list = useMemo(() => {
    const l = uniq(
      cat,
      cat.items.filter((x) => g.l.includes(x.d)),
    );
    /* قطعتين من كل قسم بالدور، حتى ما يغلب قسم واحد */
    const by = g.l.map((d) => l.filter((x) => x.d === d));
    return Array.from({ length: 12 }, (_, i) => by.map((b) => b[i]))
      .flat()
      .filter((x) => !!x)
      .slice(0, 8);
  }, [cat, g]);
  return (
    <section className="stages" aria-labelledby="sg">
      <h2 id="sg">الأقسام بترتيب الشغل</h2>
      <p>من الأساس لحد الأثاث. اختار المرحلة اللي واصلها.</p>
      <div className="track" role="tablist" aria-label="مراحل الشغل">
        {GROUPS.map((x) => (
          <button type="button" key={x.k} role="tab" aria-selected={x.k === k} aria-controls="sgp" onClick={() => setK(x.k)}>
            <Pic x={{ im: x.c[0]!, ph: null }} />
            <span>{x.n}</span>
          </button>
        ))}
      </div>
      <div id="sgp" role="tabpanel" aria-label={g.n}>
        <div className="chips">
          {g.l.map((d) => (
            <Link key={d} href={`/market/?d=${d}`}>
              {DEPTS[d]}
            </Link>
          ))}
        </div>
        <Grid l={list} />
        <Link className="btn k" href={`/market/?g=${g.k}`}>
          كل {g.n}
        </Link>
      </div>
    </section>
  );
}
