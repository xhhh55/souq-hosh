'use client';
// البحث: شاشة كاملة تنفتح من أي مكان، والنتائج تطلع وانت تكتب
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { DEPTS, groupOf, GROUPS } from '@/lib/catalog';
import { useMall } from '@/lib/engine';
import { find, type Found } from '@/lib/find';
import { Board, Price, Shot } from './bits';
import { Icon } from './Icon';

let show: ((word: string) => void) | null = null;
export const openFind = (word = ''): void => show?.(word);

/** زر بشكل حقل: يفتح شاشة البحث */
export const Seek = ({ word = '' }: { word?: string }) => (
  <button type="button" className="seek" aria-haspopup="dialog" onClick={() => openFind(word)}>
    <Icon n="find" />
    <span>{word || 'شتحتاج؟'}</span>
  </button>
);

export function Finder() {
  const { cat } = useMall();
  const router = useRouter();
  const path = usePathname();
  const ask = useSearchParams().has('find');
  const [q, setQ] = useState('');
  const box = useRef<HTMLDialogElement>(null);
  const inp = useRef<HTMLInputElement>(null);
  const r = useMemo<Found | null>(() => (q.trim().length > 1 ? find(cat, q, 8) : null), [cat, q]);
  useEffect(() => {
    show = (word) => {
      setQ(word);
      if (!box.current?.open) box.current?.showModal();
      inp.current?.focus();
      requestAnimationFrame(() => inp.current?.select());
    };
    return () => {
      show = null;
    };
  }, []);
  useEffect(() => box.current?.close(), [path]);
  useEffect(() => {
    if (ask) openFind();
  }, [ask]);
  const shut = (): void => box.current?.close();
  return (
    <dialog ref={box} className="finder" aria-label="البحث بالمول">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (!q.trim()) return;
          shut();
          router.push(`/market/?q=${encodeURIComponent(q.trim())}`);
        }}
      >
        <Icon n="find" />
        <input ref={inp} type="search" value={q} maxLength={120} autoComplete="off" enterKeyHint="search" placeholder="شتحتاج؟" aria-label="دوّر بالمول" onChange={(e) => setQ(e.target.value)} />
        <button type="button" className="x" aria-label="سد البحث" onClick={shut}>
          <Icon n="x" />
        </button>
      </form>
      {r ? (
        <div className="sres">
          {r.depts.length || r.shops.length ? (
            <div className="chips">
              {r.depts.map((d) => (
                <Link key={d} href={`/market/?d=${d}`} onClick={shut}>
                  {DEPTS[d]}
                </Link>
              ))}
              {r.shops.slice(0, 3).map((s) => (
                <Link key={s.id} href={`/store/?id=${s.id}`} onClick={shut}>
                  <Icon n="store" />
                  {s.name}
                </Link>
              ))}
            </div>
          ) : null}
          {r.items.length ? (
            <ul>
              {r.items.map((x) => (
                <li key={x.id}>
                  <Link href={`/product/?id=${x.id}`} data-g={groupOf(x.d).k} onClick={shut}>
                    <Shot x={x} sizes="(max-width: 900px) 50vw, 25vw" />
                    <span>{x.n}</span>
                    <Price n={x.p} u={x.u} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p>ما لكينا شي بهذا الوصف. جرّب كلمة ثانية.</p>
          )}
        </div>
      ) : (
        <>
          <Board done={shut} />
          <nav className="names" aria-label="الأقسام">
            {GROUPS.map((g) => (
              <Link key={g.k} href={`/market/?g=${g.k}`} onClick={shut}>
                {g.n}
              </Link>
            ))}
          </nav>
        </>
      )}
    </dialog>
  );
}
