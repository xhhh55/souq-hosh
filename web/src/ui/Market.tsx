'use client';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { cnt } from '@/lib/base';
import { DEPTS, groupOf, GROUPS, inSpace, isDept, isSpace, SPACES, uniq } from '@/lib/catalog';
import { useMall } from '@/lib/engine';
import { find } from '@/lib/find';
import type { Offer, SpaceKey } from '@/lib/types';
import { Grid, Pic } from './bits';
import { Icon } from './Icon';
import { Search } from './Search';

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

  const found = useMemo(() => (word ? find(cat, word, 120) : null), [cat, word]);
  const list = useMemo<Offer[]>(() => {
    const l = found
      ? found.items
      : uniq(
          cat,
          cat.items.filter((x) => (space ? inSpace(x, space) : dept ? x.d === dept : group ? group.l.includes(x.d) : true)),
        );
    if (!sort) return l;
    return [...l].sort((a, b) => (sort === 'lo' ? a.p - b.p : b.p - a.p));
  }, [cat, found, space, dept, group, sort]);
  const title = word ? `نتائج «${word}»` : space ? SPACES[space].n : dept ? DEPTS[dept] : group ? group.n : 'السوق';
  const blank = !word && !space && !dept && !group;

  return (
    <div className="market">
      <header className="mh">
        <h1>{title}</h1>
        <Search start={word} key={word} hints={q.has('find')} />
      </header>
      {found?.un.length ? <p className="und">فهمنا: {found.un.join('، ')}</p> : null}
      {blank ? (
        <nav className="groups" aria-label="الأقسام">
          {GROUPS.map((g) => (
            <Link key={g.k} href={`/market/?g=${g.k}`}>
              <span className="gp">
                {g.c.map((im) => (
                  <Pic key={im} x={{ im, ph: null }} />
                ))}
              </span>
              <b>{g.n}</b>
              <small>{g.t}</small>
            </Link>
          ))}
        </nav>
      ) : (
        <nav className="line" aria-label="الأقسام">
          <Link href="/market/">كل السوق</Link>
          {GROUPS.map((g) => (
            <Link key={g.k} href={`/market/?g=${g.k}`} aria-current={group?.k === g.k || undefined}>
              {g.n}
            </Link>
          ))}
        </nav>
      )}
      {group && !word ? (
        <div className="chips">
          {group.l.map((k) => (
            <Link key={k} href={dept === k ? `/market/?g=${group.k}` : `/market/?d=${k}`} aria-current={dept === k || undefined}>
              {DEPTS[k]}
            </Link>
          ))}
        </div>
      ) : null}
      {space || blank ? (
        <div className="chips" role="group" aria-label="حسب المكان">
          {(Object.keys(SPACES) as SpaceKey[]).map((k) => (
            <Link key={k} href={space === k ? '/market/' : `/market/?s=${k}`} aria-current={space === k || undefined}>
              {SPACES[k].n}
            </Link>
          ))}
        </div>
      ) : null}
      <div className="bar">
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
    </div>
  );
}
