'use client';
// قطع مشتركة: بلاطة المنتج، السعر، العداد، النافذة
import Link from 'next/link';
import { useEffect, useRef, type ReactNode } from 'react';
import { asset, fmt, latin } from '@/lib/base';
import { dims, groupOf, GROUPS, photo, shot, shotSet, srcSet, thumb } from '@/lib/catalog';
import { add, inCart, toggleFav, useMall } from '@/lib/engine';
import type { Offer } from '@/lib/types';
import { Icon } from './Icon';

export const Price = ({ n, u }: { n: number; u?: string }) => (
  <span className="price">
    <b>{fmt(Math.round(n))}</b> د.ع{u && u !== 'قطعة' ? <small> / {u}</small> : null}
  </span>
);

export function Pic({ x, big, alt = '', eager }: { x: Pick<Offer, 'im' | 'ph'>; big?: boolean; alt?: string; eager?: boolean }) {
  const [w, h] = dims(x.im);
  return <img src={big ? photo(x) : thumb(x)} srcSet={big ? undefined : srcSet(x)} width={w} height={h} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" />;
}

/** صورة القسم: عريضة للشاشات الكبيرة وطولية للموبايل، ومصوّرة بلون القسم نفسه */
export const Scene = ({ k, eager, tallAt = '(max-width: 640px)', alt = '' }: { k: string; eager?: boolean; tallAt?: string; alt?: string }) => (
  <picture>
    <source media={tallAt} srcSet={asset(`img/c/${k}-t.webp`)} width={1080} height={1440} />
    <img src={asset(`img/c/${k}-w.webp`)} width={1920} height={1080} alt={alt} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'} decoding="async" />
  </picture>
);

export function Fav({ id, name }: { id: string; name: string }) {
  const { fav } = useMall();
  const on = fav.has(id);
  return (
    <button type="button" className="fav" aria-pressed={on} aria-label={`احفظ ${name}`} onClick={() => toggleFav(id)}>
      <Icon n={on ? 'mark' : 'mark0'} />
    </button>
  );
}

export function Plus({ x }: { x: Offer }) {
  const { home } = useMall();
  const n = inCart(x.id, home);
  return (
    <button type="button" className="plus" data-in={n > 0 || undefined} disabled={x.st === 0} aria-label={x.st === 0 ? `${x.n} خلصت` : `أضف ${x.n} للسلة`} onClick={() => add(x.id)}>
      {n > 0 ? <b key={n}>{fmt(n)}</b> : <Icon n="plus" />}
    </button>
  );
}

/** صورة المنتج بمشهدها، تملي مكانها */
export const Shot = ({ x, alt = '', eager, sizes = '(max-width: 900px) 50vw, (max-width: 1180px) 33vw, 25vw' }: { x: Pick<Offer, 'im' | 'ph'>; alt?: string; eager?: boolean; sizes?: string }) => (
  <img src={shot(x, true)} srcSet={shotSet(x)} sizes={sizes} width={864} height={1080} alt={alt} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'} decoding="async" />
);

/** بلاطة: صورة المنتج بمشهد قسمه، والكلام جوّاها على أبيض */
export const Card = ({ x }: { x: Offer }) => (
  <article className="card" data-g={groupOf(x.d).k}>
    <Link className="shot" href={`/product/?id=${x.id}`} tabIndex={-1} aria-hidden="true">
      <Shot x={x} />
    </Link>
    <div>
      <h3>
        <Link href={`/product/?id=${x.id}`}>{x.n}</Link>
      </h3>
      <Price n={x.p} u={x.u} />
      <small>{x.st === 0 ? 'خلصت من المحل' : x.shop.name}</small>
    </div>
    <Plus x={x} />
    <Fav id={x.id} name={x.n} />
  </article>
);
export const Grid = ({ l, children }: { l: Offer[]; children?: ReactNode }) => (
  <div className="cards">
    {children}
    {l.map((x) => (
      <Card key={x.id} x={x} />
    ))}
  </div>
);

/** شريط الأقسام: نفسه بالسوق وبقائمة الموبايل */
export const Board = ({ now, done }: { now?: string; done?: () => void }) => (
  <ul className="board">
    {GROUPS.map((g) => (
      <li key={g.k}>
        <Link onClick={done} href={`/market/?g=${g.k}`} data-g={g.k} aria-current={now === g.k || undefined}>
          <img src={asset(`img/c/${g.k}-s.webp`)} width={480} height={640} alt="" loading="lazy" decoding="async" />
          <b>{g.n}</b>
        </Link>
      </li>
    ))}
  </ul>
);

export function Stepper({ v, set, label, step = 1 }: { v: number; set: (n: number) => void; label: string; step?: number }) {
  return (
    <div className="step" role="group" aria-label={label}>
      <button type="button" aria-label="نقّص" onClick={() => set(Math.max(0, +(v - step).toFixed(2)))}>
        <Icon n="minus" />
      </button>
      <input inputMode="decimal" aria-label={label} value={v} onChange={(e) => set(Math.max(0, Math.min(99999, Number(latin(e.target.value).replace(/[^\d.]/g, '')) || 0)))} />
      <button type="button" aria-label="زيد" onClick={() => set(+(v + step).toFixed(2))}>
        <Icon n="plus" />
      </button>
    </div>
  );
}

export function Sheet({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);
  return (
    <dialog ref={ref} className="sheet" aria-label={title} onClose={close} onClick={(e) => e.target === ref.current && ref.current.close()}>
      <div>
        <header>
          <h2>{title}</h2>
          <button type="button" className="x" aria-label="إغلاق" onClick={() => ref.current?.close()}>
            <Icon n="x" />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}

export const Back = () => (
  <button type="button" className="back" aria-label="رجوع" onClick={() => (history.length > 1 ? history.back() : location.assign(`${process.env.NEXT_PUBLIC_BASE}/home/`))}>
    <Icon n="next" />
  </button>
);

export const Empty = ({ title, text, href = '/market/', cta = 'افتح السوق' }: { title: string; text: string; href?: string; cta?: string }) => (
  <>
    <section className="empty">
      <h1>{title}</h1>
      <p>{text}</p>
      <Link className="btn y" href={href}>
        {cta}
      </Link>
    </section>
    <Board />
  </>
);
