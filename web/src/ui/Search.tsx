'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { DEPTS } from '@/lib/catalog';
import { useMall } from '@/lib/engine';
import { find, fmtQ, type Found } from '@/lib/find';
import { Pic } from './bits';
import { Icon } from './Icon';

const TRY = ['ضوه هادي لكافيه', 'أرضية حمام ما تنزلق', 'كرسي مريح للدراسة', 'قنفة أقل من 700 ألف'];

/** البحث بالوصف: النتائج تطلع وانت تكتب */
export function Search({ hints, start = '', focus }: { hints?: boolean; start?: string; focus?: boolean }) {
  const { cat } = useMall();
  const router = useRouter();
  const [q, setQ] = useState(start);
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLFormElement>(null);
  const r = useMemo<Found | null>(() => (q.trim().length > 1 ? find(cat, q, 6) : null), [cat, q]);
  useEffect(() => {
    const out = (e: PointerEvent): void => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', out);
    return () => document.removeEventListener('pointerdown', out);
  }, []);
  const inp = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (focus) inp.current?.focus({ preventScroll: true });
  }, [focus]);
  const go = (v: string): void => {
    setOpen(false);
    router.push(`/market/?q=${encodeURIComponent(v)}`);
  };
  return (
    <form
      ref={box}
      className="search"
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        if (q.trim()) go(q.trim());
      }}
      onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
    >
      <div className="sbox">
        <Icon n="find" />
        <input
          ref={inp}
          type="search"
          value={q}
          maxLength={120}
          autoComplete="off"
          enterKeyHint="search"
          placeholder="شتحتاج؟"
          aria-label="دوّر بالمول"
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
        />
        <button className="btn y">دوّر</button>
      </div>
      {open && r ? (
        <div className="sres">
          {r.items.length ? (
            <ul>
              {r.items.map((x) => (
                <li key={x.id}>
                  <Link href={`/product/?id=${x.id}`} onClick={() => setOpen(false)}>
                    <Pic x={x} />
                    <span>{x.n}</span>
                    <b>{fmtQ(x.p)} د.ع</b>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p>ما لكينا شي بهذا الوصف. جرّب كلمة ثانية.</p>
          )}
          {r.depts.length || r.shops.length ? (
            <div className="chips">
              {r.depts.map((d) => (
                <Link key={d} href={`/market/?d=${d}`} onClick={() => setOpen(false)}>
                  {DEPTS[d]}
                </Link>
              ))}
              {r.shops.slice(0, 3).map((s) => (
                <Link key={s.id} href={`/store/?id=${s.id}`} onClick={() => setOpen(false)}>
                  <Icon n="store" />
                  {s.name}
                </Link>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
      {hints ? (
        <div className="hints">
          <span>مثلاً</span>
          {TRY.map((t) => (
            <button type="button" key={t} onClick={() => go(t)}>
              {t}
            </button>
          ))}
        </div>
      ) : null}
    </form>
  );
}
