'use client';
import Link from 'next/link';
import { useRef } from 'react';
import { asset, still } from '@/lib/base';
import { facade, shopKind } from '@/lib/catalog';
import { useMall } from '@/lib/engine';
import type { Shop } from '@/lib/types';
import { Icon } from './Icon';

/** واجهة المحل: صورة وحدة، والاسم ينكتب على اللوحة الفارغة */
export const Front = ({ s, eager }: { s: Shop; eager?: boolean }) => (
  <Link className="front" href={`/store/?id=${s.id}`}>
    <img src={facade(s)} width={800} height={1200} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" />
    <span className="sign">
      <b>{s.name}</b>
      <small>{shopKind(s)}</small>
    </span>
  </Link>
);

/** المحلات: الواجهات متلاصقة مثل شارع حقيقي */
export function Street() {
  const { cat } = useMall();
  const row = useRef<HTMLDivElement>(null);
  const move = (d: number): void => row.current?.scrollBy({ left: d * row.current.clientWidth * 0.8, behavior: still() ? 'instant' : 'smooth' });
  return (
    <section className="stores" aria-labelledby="st">
      <header className="hd">
        <h2 id="st">المحلات</h2>
        <div className="arr">
          <Link className="btn k" href="/stores/">
            كل المحلات
          </Link>
          <button type="button" aria-label="قبل" onClick={() => move(1)}>
            <Icon n="next" />
          </button>
          <button type="button" className="flip" aria-label="بعد" onClick={() => move(-1)}>
            <Icon n="next" />
          </button>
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

/** الصالة: دعوة وحدة كبيرة */
export const Hall = () => (
  <section className="hall" aria-labelledby="hl">
    <img src={asset('img/h/hall-w.webp')} width={1920} height={1080} alt="صالة المول من جوّا، والمحلات على الجهتين" loading="lazy" decoding="async" />
    <div>
      <h2 id="hl">امشي بالمول</h2>
      <p>صالة كاملة تمشي بيها وتتلفّت، وكل باب يفتح على محله.</p>
      <Link className="btn y big" href="/walk/">
        ادخل الصالة
      </Link>
    </div>
  </section>
);
