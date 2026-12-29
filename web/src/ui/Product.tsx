'use client';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useAbout } from '@/lib/about';
import { asset, fmt, nShops } from '@/lib/base';
import { canTry, canTurn, DEPTS, facade, groupOf, height, SPACES, uniq } from '@/lib/catalog';
import { add, inCart, reviews, useMall } from '@/lib/engine';
import { TIPS } from '@/lib/tips';
import type { Offer, SpaceKey } from '@/lib/types';
import { Back, Empty, Fav, Grid, Price, Shot, Stepper } from './bits';
import { Icon } from './Icon';
import { InRoom } from './InRoom';

/* المجسم ومحرّكه ينزلون بس من يضغط الزبون */
const Turn = dynamic(() => import('./Turn'), { ssr: false });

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
    reviews(id).then((r) => on && setL(r), console.warn);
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
  const { cat, home, mode } = useMall();
  const x = cat.byId.get(id);
  const [n, setN] = useState(1);
  const [live, setLive] = useState(false);
  const [bad, setBad] = useState(false);
  /* محل حاط صورته الخاصة: وصف صورتنا ما ينطبق على بضاعته */
  const about = useAbout(x?.ph ? null : (x?.im ?? null));
  const say = x?.ab ?? about?.[0];
  useEffect(() => {
    setN(1);
    setLive(false);
    setBad(false);
  }, [id]);
  if (!x) return mode === 'wait' && id ? <p className="load">يفتح…</p> : <Empty title="ما لكينا هذي المادة" text="يمكن المحل شالها. دوّر على بديل بالسوق." />;
  const others = cat.same(x).filter((y) => y.id !== x.id);
  const h = height(x);
  const g = groupOf(x.d);
  const fits = x.im ? (Object.keys(SPACES) as SpaceKey[]).filter((k) => SPACES[k].im.includes(x.im!)).slice(0, 4) : [];
  /* المواد اللي تكمّلها، من أرخص محل */
  const need = (about?.[1] ?? [])
    .map((im) => cat.items.filter((y) => y.im === im).sort((a, b) => a.p - b.p)[0])
    .filter((y): y is Offer => !!y)
    .slice(0, 4);
  const near = uniq(
    cat,
    cat.items.filter((y) => y.d === x.d && y.im !== x.im && !need.some((z) => z.im === y.im)),
  ).slice(0, 4);
  const area = x.u === 'م²' || x.u === 'لوح' || x.d === 'paint';
  const have = inCart(x.id, home);
  const best = others.length ? Math.min(...others.map((y) => y.p)) : 0;
  const pay = (
    <button type="button" className="btn y big" disabled={x.st === 0 || n <= 0} onClick={() => add(x.id, n)}>
      <Icon n="cart" />
      أضف للسلة
    </button>
  );
  return (
    <div className="prod">
      <div className="pmain" data-g={g.k}>
        <Back />
        <figure>
          <Shot x={x} alt={x.n} eager sizes="(max-width: 900px) 100vw, 56vw" />
          {live ? (
            <Turn
              x={x}
              fail={() => {
                setLive(false);
                setBad(true);
              }}
            />
          ) : null}
          {canTurn(x) ? (
            <div className="ways3">
              <button type="button" className="btn" aria-pressed={live} disabled={bad} onClick={() => setLive(!live)}>
                <Icon n={live ? 'img' : 'rot'} />
                {live ? 'رجّع الصورة' : bad ? 'المجسم ما يشتغل بهذا الجهاز' : 'دوّرها 3D'}
              </button>
              <InRoom x={x} />
            </div>
          ) : null}
        </figure>
        <div className="pinfo">
          <div className="phead">
            <h1>{x.n}</h1>
            <Fav id={x.id} name={x.n} />
          </div>
          <Price n={x.p} u={x.u} />
          {best > x.p ? <p className="less">أقل سعر بين {nShops(others.length + 1)} بالمول</p> : null}
          {say ? <p className="lead">{say}</p> : null}
          {h ? <p className="tallis">الارتفاع {h} سم</p> : null}
          {x.st !== undefined ? <p className="left">{x.st === 0 ? 'خلصت من المحل' : `باقي ${fmt(x.st)} ${x.u}`}</p> : null}
          <div className="buy">
            <div className="qrow">
              <Stepper v={n} set={setN} label={`الكمية بال${x.u}`} />
              <p>
                <small>
                  {fmt(n)} {x.u}
                </small>
                <b>{fmt(Math.round(x.p * n))}</b> د.ع
              </p>
            </div>
            {pay}
          </div>
          {have ? (
            <p className="have" role="status">
              <Icon n="ok" />
              <span>
                {fmt(have)} {x.u} بسلتك
              </span>
              <Link href="/cart/">افتح السلة</Link>
            </p>
          ) : null}
          <div className="prow">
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
            <Icon n="next" />
          </Link>
        </div>
      </div>
      <div className="duo">
        <section>
          <h2>قبل ما تشتري</h2>
          <ul className="tips">
            {TIPS[x.d].map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          {fits.length ? (
            <div className="chips">
              <span>تناسب</span>
              {fits.map((k) => (
                <Link key={k} href={`/market/?s=${k}`}>
                  {SPACES[k].n}
                </Link>
              ))}
            </div>
          ) : null}
        </section>
        {others.length ? (
          <section className="cmp">
            <h2>نفس المادة عند {nShops(others.length + 1)}</h2>
            <table>
              <thead className="vh">
                <tr>
                  <th scope="col">المحل</th>
                  <th scope="col">السعر</th>
                  <th scope="col">أضف</th>
                </tr>
              </thead>
              <tbody>
                {[x, ...others]
                  .sort((a, b) => a.p - b.p)
                  .map((y) => (
                    <tr key={y.id} data-me={y.id === x.id || undefined}>
                      <th scope="row">
                        <Link href={`/product/?id=${y.id}`}>{y.shop.name}</Link>
                        <small>{y.shop.area}</small>
                      </th>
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
      </div>
      {need.length ? (
        <section className="near">
          <h2>تحتاج وياها</h2>
          <Grid l={need} />
        </section>
      ) : null}
      <Reviews id={x.id} />
      {near.length ? (
        <section className="near">
          <h2>
            <Link href={`/market/?d=${x.d}`}>بعد من {DEPTS[x.d]}</Link>
          </h2>
          <Grid l={near} />
        </section>
      ) : null}
      <div className="buybar">
        <Price n={x.p * (n || 1)} />
        {pay}
      </div>
    </div>
  );
}
