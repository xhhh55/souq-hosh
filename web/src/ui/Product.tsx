'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { asset, fmt, nShops } from '@/lib/base';
import { canTry, DEPTS, facade, groupOf, height, SPACES, uniq } from '@/lib/catalog';
import { add, useMall } from '@/lib/engine';
import { TIPS } from '@/lib/tips';
import type { SpaceKey } from '@/lib/types';
import { Back, Empty, Fav, Grid, Pic, Price, Stepper } from './bits';
import { Icon } from './Icon';

interface Review {
  id: number;
  name: string;
  stars: number;
  body: string;
  reply: string;
}
const Stars = ({ n }: { n: number }) => (
  <span className="stars" role="img" aria-label={`${n} من 5`}>
    {[1, 2, 3, 4, 5].map((i) => (
      <i key={i} data-on={i <= n || undefined}>
        <Icon n="star" />
      </i>
    ))}
  </span>
);

function Reviews({ id }: { id: string }) {
  const [l, setL] = useState<Review[]>([]);
  useEffect(() => {
    let on = true;
    void import('@/lib/live').then(async ({ Live }) => {
      const v = await Live.open();
      const r = await v.reviews(id);
      if (on) setL(r);
    }, console.warn);
    return () => {
      on = false;
    };
  }, [id]);
  if (!l.length) return null;
  return (
    <section className="revs">
      <h2>شنو گالوا اللي اشتروها</h2>
      <ul>
        {l.map((r) => (
          <li key={r.id}>
            <Stars n={r.stars} />
            <b>{r.name}</b>
            {r.body ? <p>{r.body}</p> : null}
            {r.reply ? <p className="rep">رد المحل: {r.reply}</p> : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Product() {
  const id = useSearchParams().get('id') ?? '';
  const { cat, mode } = useMall();
  const x = cat.byId.get(id);
  const [n, setN] = useState(1);
  useEffect(() => setN(1), [id]);
  if (!x) return mode === 'wait' && id ? <p className="load">يفتح…</p> : <Empty title="ما لكينا هذي المادة" text="يمكن المحل شالها. دوّر على بديل بالسوق." />;
  const others = cat.same(x).filter((y) => y.id !== x.id);
  const h = height(x);
  const fits = x.im ? (Object.keys(SPACES) as SpaceKey[]).filter((k) => SPACES[k].im.includes(x.im!)).slice(0, 4) : [];
  const near = uniq(
    cat,
    cat.items.filter((y) => y.d === x.d && y.im !== x.im),
  ).slice(0, 4);
  const area = x.u === 'م²' || x.u === 'لوح' || x.d === 'paint';
  return (
    <div className="prod">
      <Back />
      <div className="pmain">
        <figure className={x.ph ? 'ph' : undefined}>
          <Pic x={x} big alt={x.n} eager />
          {h ? <figcaption>الارتفاع {h} سم</figcaption> : null}
        </figure>
        <div className="pinfo">
          <Fav id={x.id} name={x.n} />
          <h1>{x.n}</h1>
          <p className="pbig">
            <Price n={x.p} u={x.u} />
          </p>
          {x.st !== undefined ? <p className="left">{x.st === 0 ? 'خلصت من المحل' : `باقي ${fmt(x.st)} ${x.u}`}</p> : null}
          <div className="qrow">
            <Stepper v={n} set={setN} label={`الكمية بال${x.u}`} />
            <span>{x.u}</span>
            <p>
              المجموع <b>{fmt(Math.round(x.p * n))}</b> د.ع
            </p>
          </div>
          <div className="prow">
            <button type="button" className="btn y big" disabled={x.st === 0 || n <= 0} onClick={() => add(x.id, n)}>
              <Icon n="cart" />
              أضف للسلة
            </button>
            {canTry(x) ? (
              <a className="btn k" href={asset('studio.html')} onClick={() => sessionStorage.setItem('tsh_try', x.im ?? '')}>
                <Icon n="cam" />
                جرّبها بصورتك
              </a>
            ) : null}
            {area ? (
              <Link className="btn k" href="/calculator/">
                <Icon n="calc" />
                احسب كم تحتاج
              </Link>
            ) : null}
          </div>
          <Link className="pshop" href={`/store/?id=${x.shop.id}`}>
            <img src={facade(x.shop)} width={800} height={1200} alt="" loading="lazy" />
            <span>
              <b>{x.shop.name}</b>
              <small>{x.shop.area}</small>
            </span>
          </Link>
        </div>
      </div>
      <section className="about">
        <div>
          <h2>قبل ما تشتري</h2>
          <ul>
            {TIPS[x.d].map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
        {fits.length ? (
          <div>
            <h2>يناسب</h2>
            <div className="chips">
              {fits.map((k) => (
                <Link key={k} href={`/market/?s=${k}`}>
                  {SPACES[k].n}
                </Link>
              ))}
              <Link href={`/market/?d=${x.d}`}>كل {DEPTS[x.d]}</Link>
            </div>
          </div>
        ) : null}
      </section>
      {others.length ? (
        <section className="cmp">
          <h2>نفس المادة عند {nShops(others.length + 1)}</h2>
          <table>
            <thead>
              <tr>
                <th scope="col">المحل</th>
                <th scope="col">المنطقة</th>
                <th scope="col">السعر</th>
                <th>
                  <span className="vh">أضف</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {[x, ...others]
                .sort((a, b) => a.p - b.p)
                .map((y) => (
                  <tr key={y.id} data-me={y.id === x.id || undefined}>
                    <th scope="row">
                      <Link href={`/product/?id=${y.id}`}>{y.shop.name}</Link>
                    </th>
                    <td>{y.shop.area}</td>
                    <td>
                      <Price n={y.p} />
                    </td>
                    <td>
                      <button type="button" className="btn k sm" disabled={y.st === 0} aria-label={`أضف من ${y.shop.name}`} onClick={() => add(y.id, n || 1)}>
                        أضف
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </section>
      ) : null}
      <Reviews id={x.id} />
      {near.length ? (
        <section className="near">
          <h2>من {groupOf(x.d).n}</h2>
          <Grid l={near} />
        </section>
      ) : null}
    </div>
  );
}
