'use client';
import Link from 'next/link';
import { useRef } from 'react';
import { still } from '@/lib/base';
import { facade, shopKind } from '@/lib/catalog';
import { useMall } from '@/lib/engine';
import type { Shop } from '@/lib/types';
import { Bi } from './bits';
import { Icon } from './Icon';

/** واجهة المحل: صورة وحدة، والاسم ينكتب على اللوحة الفارغة */
export const Front = ({ s, flat, eager }: { s: Shop; flat?: boolean; eager?: boolean }) => {
  const body = (
    <>
      <img src={facade(s)} width={800} height={1200} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" />
      <span className="sign">
        <b>{s.name}</b>
        <small>{shopKind(s)}</small>
      </span>
    </>
  );
  return flat ? (
    <div className="front">{body}</div>
  ) : (
    <Link className="front" href={`/store/?id=${s.id}`}>
      {body}
    </Link>
  );
};

/** شارع المحلات: الواجهات متلاصقة مثل شارع حقيقي */
export function Street() {
  const { cat } = useMall();
  const row = useRef<HTMLDivElement>(null);
  const move = (d: number): void => row.current?.scrollBy({ left: d * row.current.clientWidth * 0.8, behavior: still() ? 'instant' : 'smooth' });
  return (
    <section className="stores" aria-labelledby="st">
      <header className="hd">
        <Bi en="Stores" h={2} id="st">
          محلات
        </Bi>
        <p>امشي بالشارع، وادخل أي محل. كل واجهة وراها بضاعة المحل بأسعاره.</p>
        <div className="arr">
          <button type="button" aria-label="قبل" onClick={() => move(1)}>
            <Icon n="next" />
          </button>
          <button type="button" className="flip" aria-label="بعد" onClick={() => move(-1)}>
            <Icon n="next" />
          </button>
          <Link className="btn k sm" href="/stores/">
            كل المحلات
          </Link>
        </div>
      </header>
      <div className="street" ref={row} tabIndex={0} role="group" aria-label="واجهات المحلات">
        {cat.shops.map((s, i) => (
          <Front key={s.id} s={s} eager={i < 3} />
        ))}
      </div>
    </section>
  );
}
