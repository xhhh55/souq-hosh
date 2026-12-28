'use client';
// قطع مشتركة: اللافتة، بطاقة السعر، الرف، العداد، النافذة
import Link from 'next/link';
import { useEffect, useRef, type ReactNode } from 'react';
import { fmt, latin } from '@/lib/base';
import { dims, floorNo, FLOORS, photo, place, srcSet, tall, thumb } from '@/lib/catalog';
import { add, inCart, toggleFav, useMall } from '@/lib/engine';
import type { Offer } from '@/lib/types';
import { Icon, Pict } from './Icon';

/** عنوان بلغتين مثل لافتات المولات: العربي كبير، والإنگليزي جواه */
export const Bi = ({ en, children, h = 1, id }: { en: string; children: ReactNode; h?: 1 | 2; id?: string }) => {
  const H = h === 1 ? 'h1' : 'h2';
  return (
    <H className="bi" id={id}>
      {children}
      <span lang="en" dir="ltr">
        {en}
      </span>
    </H>
  );
};

/** السعر. tag: بطاقة صفرة مقصوصة مايل */
export const Price = ({ n, u, tag }: { n: number; u?: string; tag?: boolean }) => (
  <span className={tag ? 'price tkt' : 'price'}>
    <b>{fmt(Math.round(n))}</b> د.ع{u && u !== 'قطعة' ? <small> / {u}</small> : null}
  </span>
);

export function Pic({ x, big, alt = '', eager }: { x: Pick<Offer, 'im' | 'ph'>; big?: boolean; alt?: string; eager?: boolean }) {
  const [w, h] = dims(x.im);
  return <img src={big ? photo(x) : thumb(x)} srcSet={big ? undefined : srcSet(x)} width={w} height={h} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" />;
}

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

/** القطعة واگفة على الرف بارتفاعها، والمعلّقة تتدلى من السقف */
const Stage = ({ x }: { x: Offer }) => (
  <Link className={x.ph ? 'shot ph' : 'shot'} data-p={place(x)} style={{ '--h': tall(x) } as React.CSSProperties} href={`/product/?id=${x.id}`} tabIndex={-1} aria-hidden="true">
    <Pic x={x} />
  </Link>
);

export const Card = ({ x }: { x: Offer }) => (
  <article className="card">
    <Stage x={x} />
    <h3>
      <Link href={`/product/?id=${x.id}`}>{x.n}</Link>
    </h3>
    <Price n={x.p} u={x.u} tag />
    <small>{x.st === 0 ? 'خلصت من المحل' : x.shop.name}</small>
    <Plus x={x} />
    <Fav id={x.id} name={x.n} />
  </article>
);
export const Grid = ({ l }: { l: Offer[] }) => (
  <div className="cards">
    {l.map((x) => (
      <Card key={x.id} x={x} />
    ))}
  </div>
);

/** لوحة الطوابق: نفسها بالسوق وبقائمة الموبايل */
export const Board = ({ now }: { now?: string }) => (
  <ul className="board">
    {FLOORS.map((g) => (
      <li key={g.k}>
        <Link href={`/market/?g=${g.k}`} aria-current={now === g.k || undefined}>
          <i>{floorNo(g.f)}</i>
          <Pict n={g.k} />
          <b>{g.n}</b>
          <small>{g.t}</small>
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
  <button type="button" className="back" onClick={() => (history.length > 1 ? history.back() : location.assign(`${process.env.NEXT_PUBLIC_BASE}/home/`))}>
    <Icon n="next" />
    رجوع
  </button>
);

export const Empty = ({ title, text, href = '/market/', cta = 'افتح السوق' }: { title: string; text: string; href?: string; cta?: string }) => (
  <section className="empty">
    <h1>{title}</h1>
    <p>{text}</p>
    <Link className="btn y" href={href}>
      {cta}
    </Link>
  </section>
);
