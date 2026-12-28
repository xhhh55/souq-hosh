'use client';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { cnt } from '@/lib/base';
import { DEPTS, groupOf, GROUPS, inSpace, isDept, isSpace, SPACES, uniq } from '@/lib/catalog';
import { useMall } from '@/lib/engine';
import { find } from '@/lib/find';
import type { Offer, SpaceKey } from '@/lib/types';
import { Board, Grid, Scene } from './bits';
import { Icon } from './Icon';
import { Seek } from './Search';

const SORT: [string, string][] = [
  ['', 'بلا ترتيب'],
  ['lo', 'السعر من الأقل'],
  ['hi', 'السعر من الأعلى'],
];
const PAGE = 24;

export function Market() {
  const { cat } = useMall();
  const q = useSearchParams();
  const router = useRouter();
  const word = (q.get('q') ?? '').slice(0, 120);
  const d = q.get('d');
  const s = q.get('s');
  const dept = isDept(d) ? d : null;
  const space = isSpace(s) ? s : null;
  const group = GROUPS.find((g) => g.k === q.get('g')) ?? (dept ? groupOf(dept) : null);
  const [sort, setSort] = useState('');
  const [n, setN] = useState(PAGE);
  const here = q.toString();
  useEffect(() => setN(PAGE), [here, sort]);
  /* التبويب المختار ينشاف وحده بالموبايل */
  useEffect(() => {
    const on = document.querySelector('.market .chips [aria-current]');
    const row = on?.parentElement;
    if (!on || !row) return;
    const a = on.getBoundingClientRect();
    const b = row.getBoundingClientRect();
    row.scrollBy({ left: a.left + a.width / 2 - b.left - b.width / 2 });
  }, [here]);

  const found = useMemo(() => (word ? find(cat, word, 120) : null), [cat, word]);
  const list = useMemo<Offer[]>(() => {
    const l = found
      ? found.items
      : uniq(
          cat,
          cat.items.filter((x) => (space ? inSpace(x, space) : dept ? x.d === dept : group ? group.l.includes(x.d) : true)),
        );
    /* السوق كله بلا اختيار: من كل قسم قطعة بالدور، حتى أول شاشة تبيّن التنوع */
    if (!sort && !word && !space && !group) {
      const by = GROUPS.map((g) => l.filter((x) => g.l.includes(x.d)));
      return Array.from({ length: Math.max(...by.map((b) => b.length)) }, (_, i) => by.map((b) => b[i]))
        .flat()
        .filter((x): x is Offer => !!x);
    }
    if (!sort) return l;
    return [...l].sort((a, b) => (sort === 'lo' ? a.p - b.p : b.p - a.p));
  }, [cat, found, word, space, dept, group, sort]);
  const title = word ? `نتائج «${word}»` : space ? SPACES[space].n : dept ? DEPTS[dept] : group ? group.n : 'السوق';
  const blank = !word && !space && !dept && !group;

  const pills = (l: [string, string, boolean][], label: string) => (
    <nav className="chips" aria-label={label}>
      {l.map(([h, t, on]) => (
        <Link key={h + t} href={h} aria-current={on || undefined}>
          {t}
        </Link>
      ))}
    </nav>
  );
  return (
    <div className="market">
      {group && !word ? (
        <header className="dh" data-g={group.k}>
          <Scene k={group.k} eager />
          <h1>
            {title}
            {dept ? <small>{group.n}</small> : null}
          </h1>
        </header>
      ) : (
        <header className="mh" data-w={word || undefined}>
          <h1>{title}</h1>
          <Seek word={word} />
        </header>
      )}
      {found?.un.length ? <p className="und">فهمنا: {found.un.join('، ')}</p> : null}
      {blank ? <Board /> : null}
      <div className="bar">
        {group && !word
          ? pills([[`/market/?g=${group.k}`, 'الكل', !dept], ...group.l.map((k): [string, string, boolean] => [`/market/?d=${k}`, DEPTS[k], dept === k])], group.n)
          : space || blank
            ? pills(
                (Object.keys(SPACES) as SpaceKey[]).map((k) => [space === k ? '/market/' : `/market/?s=${k}`, SPACES[k].n, space === k]),
                'حسب المكان',
              )
            : null}
        <p aria-live="polite">{cnt(list.length, 'مادة وحدة', 'مادتين', 'مواد', 'مادة')}</p>
        <label>
          <span className="vh">الترتيب</span>
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            {SORT.map(([k, t]) => (
              <option key={k} value={k}>
                {t}
              </option>
            ))}
          </select>
        </label>
      </div>
      {list.length ? (
        <Grid l={list.slice(0, n)} />
      ) : (
        <div className="none">
          <p>ما لكينا شي بهذا الوصف. جرّب كلمة ثانية أو افتح قسم.</p>
          <button type="button" className="btn k" onClick={() => router.push('/market/')}>
            <Icon n="grid" />
            كل الأقسام
          </button>
        </div>
      )}
      {list.length > n ? (
        <button type="button" className="btn k more" onClick={() => setN(n + PAGE)}>
          شوف أكثر
        </button>
      ) : null}
      {blank ? null : (
        <section className="rest" aria-labelledby="rs">
          <h2 id="rs">باقي الأقسام</h2>
          <Board now={group?.k} />
        </section>
      )}
    </div>
  );
}
