'use client';
import Link from 'next/link';
import { fmt, nItems, nShops } from '@/lib/base';
import { groupOf } from '@/lib/catalog';
import { applySaving, byShop, saver, setQty, toast, useMall } from '@/lib/engine';
import { Empty, Price, Shot, Stepper } from './bits';
import { Icon } from './Icon';

export function Cart() {
  useMall();
  const g = byShop();
  if (!g.length) return <Empty title="سلتك فارغة" text="افتح السوق أو امشي بشارع المحلات، وأي شي يعجبك ضيفه هنا." />;
  const sub = g.reduce((a, b) => a + b.sub, 0);
  const fee = g.reduce((a, b) => a + b.shop.fee, 0);
  const cut = saver();
  return (
    <div className="cart">
      <h1>السلة</h1>
      <div className="two">
        <div>
          {cut ? (
            <section className="save">
              <div>
                <h2>توفّر {fmt(cut.save)} د.ع</h2>
                <p>{cut.after < cut.before ? `نفس المواد من ${nShops(cut.after)} بدل ${nShops(cut.before)}، والتوصيل محسوب.` : 'نفس المواد من محلات أرخص، والتوصيل محسوب.'}</p>
                <details>
                  <summary>شوف التبديلات</summary>
                  <ul>
                    {cut.swaps.map((s) => (
                      <li key={s.from.id}>
                        {s.to.n}: من {s.from.shop.name} إلى {s.to.shop.name}، {fmt(s.to.p * s.q)} بدل {fmt(s.from.p * s.q)}
                      </li>
                    ))}
                  </ul>
                </details>
              </div>
              <button
                type="button"
                className="btn k"
                onClick={() => {
                  applySaving(cut);
                  toast(`وفّرت ${fmt(cut.save)} د.ع`);
                }}
              >
                بدّلها
              </button>
            </section>
          ) : null}
          {g.map((b) => (
            <section className="basket" key={b.shop.id}>
              <header>
                <h2>
                  <Link href={`/store/?id=${b.shop.id}`}>{b.shop.name}</Link>
                </h2>
                <b>{fmt(b.sub)}</b>
              </header>
              <ul>
                {b.l.map(({ x, q, s }) => (
                  <li key={s.id + x.id}>
                    <Link href={`/product/?id=${x.id}`} className="bp" data-g={groupOf(x.d).k} tabIndex={-1} aria-hidden="true">
                      <Shot x={x} sizes="200px" />
                    </Link>
                    <div>
                      <Link href={`/product/?id=${x.id}`}>{x.n}</Link>
                      <Price n={x.p} u={x.u} />
                      {x.st !== undefined && q > x.st ? <em>باقي {fmt(x.st)} بس</em> : null}
                    </div>
                    <Stepper v={q} label={`كمية ${x.n}`} set={(n) => setQty(s.id, x.id, n)} />
                    <b className="lt">{fmt(Math.round(x.p * q))}</b>
                    <button
                      type="button"
                      className="x"
                      aria-label={`شيل ${x.n}`}
                      onClick={() => {
                        setQty(s.id, x.id, 0);
                        toast(`انشالت ${x.n}`);
                      }}
                    >
                      <Icon n="trash" />
                    </button>
                  </li>
                ))}
              </ul>
              {b.shop.min && b.sub < b.shop.min ? <p className="warn">باقي {fmt(b.shop.min - b.sub)} د.ع لأقل طلب عند هذا المحل، وممكن يعتذر.</p> : null}
            </section>
          ))}
        </div>
        <aside className="sum">
          <h2>المجموع</h2>
          <dl>
            <div>
              <dt>{nItems(g.reduce((a, b) => a + b.l.length, 0))}</dt>
              <dd>{fmt(sub)}</dd>
            </div>
            <div>
              <dt>توصيل {nShops(g.length)}</dt>
              <dd>{fee ? fmt(fee) : 'مجاني'}</dd>
            </div>
          </dl>
          <div className="payup">
            <p className="tot">
              <Price n={sub + fee} />
            </p>
            <Link className="btn y wide" href="/checkout/">
              كمّل الطلب
            </Link>
          </div>
          <p className="note">تدفع نقداً لكل محل من يوصلك طلبه.</p>
        </aside>
      </div>
    </div>
  );
}
