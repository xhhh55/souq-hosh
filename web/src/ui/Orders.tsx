'use client';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { arr, fmt, obj, store, when } from '@/lib/base';
import { cancelOrder, orderCust, rate, STAGES, toast, useMall } from '@/lib/engine';
import type { Order } from '@/lib/types';
import { Empty, Price, Sheet } from './bits';
import { slotText } from './Checkout';
import { Icon } from './Icon';

const RT = ['سيئة', 'مو قدها', 'مقبولة', 'زينة', 'ممتازة'];
const RE: Record<string, string> = { twice: 'هاي المادة مقيّمة قبل', gone: 'المحل شال هاي المادة', denied: 'ما نلكى هذا الطلب بجهازك' };

function Rate({ o, id, name, close }: { o: Order; id: string; name: string; close: () => void }) {
  const [n, setN] = useState(0);
  const [t, setT] = useState('');
  const [busy, setBusy] = useState(false);
  return (
    <Sheet title={`شلون طلعت ${name}؟`} close={close}>
      <div className="rate" role="radiogroup" aria-label="التقييم">
        {RT.map((x, i) => (
          <button type="button" key={x} role="radio" aria-checked={n === i + 1} aria-label={x} data-on={i < n || undefined} onClick={() => setN(i + 1)}>
            <Icon n="star" />
          </button>
        ))}
      </div>
      <p className="note">{n ? RT[n - 1] : 'اختار من نجمة لخمس'}</p>
      <label>
        رأيك، اختياري
        <textarea maxLength={300} rows={3} value={t} onChange={(e) => setT(e.target.value)} />
      </label>
      <button
        type="button"
        className="btn y wide"
        disabled={!n || busy}
        onClick={() => {
          setBusy(true);
          rate(o, id, n, t.trim())
            .then(() => toast('وصل تقييمك'))
            .catch((e: unknown) => toast(RE[(e as { code?: string }).code ?? ''] ?? 'ما انرسل، جرّب مرة ثانية'))
            .finally(close);
        }}
      >
        أرسل
      </button>
    </Sheet>
  );
}

function OrderCard({ o }: { o: Order }) {
  const [ask, setAsk] = useState(false);
  const [r, setR] = useState<{ id: string; n: string } | null>(null);
  const at = STAGES.findIndex((s) => s[0] === o.status);
  const c = orderCust(o);
  return (
    <article className="order" data-s={o.status}>
      <header>
        <div>
          <h2>{o.shopName}</h2>
          <p>
            <bdi dir="ltr">{o.id}</bdi>، {when(o.created)}
          </p>
        </div>
        {o.local ? <small>طلب تجربة لمحل نموذج</small> : null}
      </header>
      {o.status === 'cancel' ? (
        <p className="warn">الطلب ملغي</p>
      ) : (
        <ol className="prog">
          {STAGES.map(([k, t], i) => (
            <li key={k} data-on={i <= at || undefined} aria-current={i === at ? 'step' : undefined}>
              {t}
            </li>
          ))}
        </ol>
      )}
      <ul>
        {o.items.map((i) => (
          <li key={i.i + i.r}>
            <span>{i.n}</span>
            <span>
              {fmt(i.q)} {i.u}
            </span>
            <b>{fmt(i.p * i.q)}</b>
            {o.status === 'done' && !o.local ? (
              o.rv[i.i] ? (
                <small>قيّمتها {fmt(o.rv[i.i]!)} من 5</small>
              ) : (
                <button type="button" className="lnk" onClick={() => setR({ id: i.i, n: i.n })}>
                  قيّمها
                </button>
              )
            ) : null}
          </li>
        ))}
      </ul>
      <footer>
        {c ? (
          <p>
            {slotText(c.day, c.slot)}
            {c.addr ? `، ${c.addr}` : ''}
          </p>
        ) : null}
        <Price n={o.total} />
        {o.status === 'new' ? (
          <button type="button" className="btn k sm" onClick={() => setAsk(true)}>
            ألغِ الطلب
          </button>
        ) : null}
      </footer>
      {ask ? (
        <Sheet title="تلغي هذا الطلب؟" close={() => setAsk(false)}>
          <p>المحل راح يشوف إنك لغيته.</p>
          <button
            type="button"
            className="btn y wide"
            onClick={() => {
              cancelOrder(o)
                .then(() => toast('انلغى الطلب'))
                .catch(() => toast('المحل بدأ يجهّزه، اتصل بيه حتى تلغيه'))
                .finally(() => setAsk(false));
            }}
          >
            ألغِ الطلب
          </button>
        </Sheet>
      ) : null}
      {r ? <Rate o={o} id={r.id} name={r.n} close={() => setR(null)} /> : null}
    </article>
  );
}

export function Orders() {
  const { my, orders } = useMall();
  const isNew = useSearchParams().has('new');
  const [bad, setBad] = useState<string[]>([]);
  useEffect(() => {
    if (isNew) setBad(arr(obj(store.get('tsh_last')).bad).map(String));
  }, [isNew]);
  const list = my.map((i) => orders[i]).filter((o): o is Order => !!o);
  if (!list.length) return <Empty title="ما عندك طلبات بعد" text="أول ما تطلب من أي محل، تتابع طلبك من هنا." />;
  const real = list.some((o) => !o.local);
  return (
    <div className="cart">
      <h1>طلباتي</h1>
      {isNew ? (
        <p className="okay" role="status">
          <Icon n="ok" />
          {real ? 'انرسل طلبك. المحل يتصل بيك حتى يأكد الموعد.' : 'هذا طلب تجربة: المحلات نماذج للعرض، فما وصل لأحد.'}
        </p>
      ) : null}
      {bad.length ? <p className="warn">ما انرسل لـ{bad.join('، ')}. موادهم بقت بالسلة.</p> : null}
      {list.map((o) => (
        <OrderCard key={o.id} o={o} />
      ))}
    </div>
  );
}
