'use client';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useAbout } from '@/lib/about';
import { asset, fmt, nShops, qty } from '@/lib/base';
import { box, canTry, canTurn, DEPTS, facade, front, height, SPACES, uniq } from '@/lib/catalog';
import { add, inCart, reviews, useMall } from '@/lib/engine';
import { TIPS } from '@/lib/tips';
import type { Offer, SpaceKey } from '@/lib/types';
import { cut, nRates } from '@/lib/trust';
import { Back, Badge, Empty, Fav, Grid, Live, Price, Shot, Stars, Stepper } from './bits';
import { Need } from './Need';
import { note, Seen } from './Shelf';
import { Icon } from './Icon';
import { InRoom } from './InRoom';
import { Ship, ShopRate } from './Trust';

/* المجسم ومحرّكه ينزلون بس من يضغط الزبون */
const Turn = dynamic(() => import('./Turn'), { ssr: false });

interface Review {
  id: number;
  name: string;
  stars: number;
  body: string;
  reply: string;
}
function Reviews({ x }: { x: Offer }) {
  const id = x.id;
  const [l, setL] = useState<Review[]>([]);
  useEffect(() => {
    let on = true;
    reviews(id).then((r) => on && setL(r), console.warn);
    return () => {
      on = false;
    };
  }, [id]);
  const all = Math.max(l.length, x.rn ?? 0);
  return (
    <section className="revs" id="revs">
      <header>
        <h2>تقييم اللي اشتروها</h2>
        {l.length && x.rn ? (
          <>
            <p className="big">
              <b>{fmt(Math.round((x.r ?? 0) * 10) / 10)}</b>
              <Stars r={x.r ?? 0} />
              <small>{nRates(all)}</small>
            </p>
            {/* توزيع آخر التقييمات */}
            <ol className="dist" aria-label="توزيع النجوم">
              {[5, 4, 3, 2, 1].map((n) => {
                const k = l.filter((r) => r.stars === n).length;
                return (
                  <li key={n}>
                    <span>{n}</span>
                    <i style={{ '--p': k / l.length } as React.CSSProperties} />
                    <small>{fmt(k)}</small>
                  </li>
                );
              })}
            </ol>
          </>
        ) : (
          <p>بعدها ما عليها تقييم. التقييم ينفتح لكل واحد يشتريها، من صفحة طلباته بعد ما توصله.</p>
        )}
      </header>
      <ul>
        {l.map((r) => (
          <li key={r.id}>
            <Stars r={r.stars} />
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
  /** 0 صورة الاستوديو، 1 بمكانها */
  const [pic, setPic] = useState(0);
  /* محل حاط صورته الخاصة: وصف صورتنا ما ينطبق على بضاعته */
  const about = useAbout(x?.ph ? null : (x?.im ?? null));
  const say = x?.ab ?? about?.[0];
  useEffect(() => {
    setN(1);
    setLive(false);
    setBad(false);
    setPic(0);
  }, [id]);
  const real = !!x;
  useEffect(() => {
    if (real) note(id);
  }, [id, real]);
  if (!x) return mode === 'wait' && id ? <p className="load">يفتح…</p> : <Empty title="ما لكينا هذي المادة" text="يمكن المحل شالها. دوّر على بديل بالسوق." />;
  const others = cat.same(x).filter((y) => y.id !== x.id);
  const h = height(x);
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
  const b = box(x);
  const g2 = !x.ph && !!x.im;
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
      <div className="pmain">
        <figure>
          <Back />
          <Badge x={x} />
          {pic ? <Live x={x} alt={`${x.n} بمكانها`} eager sizes="(max-width: 900px) 100vw, 56vw" /> : <Shot x={x} alt={x.n} eager sizes="(max-width: 900px) 100vw, 56vw" />}
          {live ? (
            <Turn
              x={x}
              fail={() => {
                setLive(false);
                setBad(true);
              }}
            />
          ) : null}
          {g2 && !live ? (
            <div className="thumbs" role="group" aria-label="صور المنتج">
              <button type="button" aria-pressed={!pic} aria-label="القطعة وحدها" onClick={() => setPic(0)}>
                <Shot x={x} sizes="72px" />
              </button>
              <button type="button" aria-pressed={!!pic} aria-label="القطعة بمكانها" onClick={() => setPic(1)}>
                <Live x={x} sizes="72px" />
              </button>
            </div>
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
          {x.rn ? (
            <a className="rlink" href="#revs">
              <Stars r={x.r ?? 0} n={x.rn} />
            </a>
          ) : null}
          <Price n={x.p} u={x.u} was={x.w} />
          {cut(x) ? <p className="less">توفّر {fmt(x.w! - x.p)} د.ع على السعر القديم</p> : null}
          {best > x.p ? <p className="less">أقل سعر بين {nShops(others.length + 1)} بالمول</p> : null}
          {say ? <p className="lead">{say}</p> : null}
          {b && b[2] > 3 ? (
            <dl className="dim3">
              <div>
                <dt>العرض</dt>
                <dd>{fmt(b[0])} سم</dd>
              </div>
              <div>
                <dt>العمق</dt>
                <dd>{fmt(b[1])} سم</dd>
              </div>
              <div>
                <dt>الارتفاع</dt>
                <dd>{fmt(b[2])} سم</dd>
              </div>
            </dl>
          ) : h ? (
            <p className="tallis">الارتفاع {h} سم</p>
          ) : null}
          {x.st !== undefined ? <p className="left">{x.st === 0 ? 'خلصت من المحل' : `باقي ${qty(x.st, x.u)}`}</p> : null}
          <Need x={x} set={setN} />
          <div className="buy">
            <div className="qrow">
              <Stepper v={n} set={setN} label={`الكمية بال${x.u}`} />
              <p>
                <small>{qty(n, x.u)}</small>
                <b>{fmt(Math.round(x.p * n))}</b> د.ع
              </p>
            </div>
            {pay}
          </div>
          {have ? (
            <p className="have" role="status">
              <Icon n="ok" />
              <span>{qty(have, x.u)} بسلتك</span>
              <Link href="/cart/">افتح السلة</Link>
            </p>
          ) : null}
          <div className="prow">
            {canTry(x) ? (
              <a className="btn" href={asset('studio.html')} onClick={() => sessionStorage.setItem('tsh_try', x.im ?? '')}>
                <Icon n="cam" />
                جرّبها بصورتك
              </a>
            ) : null}
          </div>
          <Link className="pshop" href={`/store/?id=${x.shop.id}`}>
            <img src={facade(front(cat.shops, x.shop), false, 's')} width={450} height={675} alt="" loading="lazy" />
            <span>
              <b>{x.shop.name}</b>
              <small>
                {x.shop.area}
                {x.shop.sample ? '، محل نموذج للعرض' : ''}
              </small>
              <ShopRate s={x.shop} />
            </span>
            <Icon n="next" />
          </Link>
          <Ship s={x.shop} sub={x.p * n} />
          <p className="paid">
            <Icon n="cash" />
            تدفع نقداً من توصلك، بعد ما تشوفها.
          </p>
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
      </div>
      {need.length ? (
        <section className="near">
          <h2>تحتاج وياها</h2>
          <Grid l={need} />
        </section>
      ) : null}
      <Reviews x={x} />
      {near.length ? (
        <section className="near">
          <h2>
            <Link href={`/market/?d=${x.d}`}>بعد من {DEPTS[x.d]}</Link>
          </h2>
          <Grid l={near} />
        </section>
      ) : null}
      <Seen skip={x.id} />
      <div className="buybar">
        <Price n={x.p * (n || 1)} />
        {pay}
      </div>
    </div>
  );
}
