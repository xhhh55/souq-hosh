'use client';
// حساب المحل: الطلبات، البضاعة (سعر ومخزون ووصف)، والمبيعات. كل محل يشوف طلباته بس (الخادم يمنع غيرها)
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { useAbout } from '@/lib/about';
import { arr, cnt, digits, fmt, latin, num, obj, showPhone, str, when } from '@/lib/base';
import { ABOUT_MAX } from '@/lib/catalog';
import { cleanOrder, STAGES, toast } from '@/lib/engine';
import type { Trade } from '@/lib/live';
import type { Order, Status } from '@/lib/types';
import { Price, Sheet } from './bits';
import { slotText } from './Checkout';
import { Icon } from './Icon';
import { Join } from './Join';
import { Mark, Word } from './Logo';

const NEXT: Partial<Record<Status, [Status, string]>> = { new: ['ok', 'اقبل الطلب'], ok: ['prep', 'بدينا نجهّز'], prep: ['ship', 'طلع للتوصيل'], ship: ['done', 'وصل واستلمنا'] };
const LOGIN: Record<string, string> = { bad: 'الإيميل أو كلمة السر غلط', many: 'محاولات كثيرة، انتظر شوية', noshop: 'هذا الحساب مو مربوط بمحل' };

interface Good {
  id: string;
  n: string;
  u: string;
  p: string;
  st: string;
  /** وصف المحل للمادة */
  ab: string;
  /** صورة السوق، إذا المادة بلا صورة خاصة */
  im: string | null;
}

function Login({ done }: { done: (t: Trade) => void }) {
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const go = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    setBusy(true);
    setErr('');
    try {
      const { Trade } = await import('@/lib/live');
      done(await Trade.login(String(d.get('mail')).trim(), String(d.get('pass'))));
    } catch (x) {
      setErr(LOGIN[(x as { code?: string }).code ?? ''] ?? 'ما صار، تأكد من الاتصال');
      setBusy(false);
    }
  };
  return (
    <form className="auth" onSubmit={(e) => void go(e)}>
      <h2>دخول المحلات</h2>
      <label>
        الإيميل
        <input name="mail" type="email" dir="ltr" autoComplete="username" required maxLength={120} />
      </label>
      <label>
        كلمة السر
        <input name="pass" type="password" dir="ltr" autoComplete="current-password" required minLength={8} maxLength={120} />
      </label>
      {err ? <em role="alert">{err}</em> : null}
      <button className="btn y wide" disabled={busy}>
        {busy ? 'لحظة…' : 'ادخل لمحلك'}
      </button>
    </form>
  );
}

function OrdersTab({ l, set }: { l: Order[]; set: (o: Order, s: Status) => Promise<void> }) {
  const [f, setF] = useState<'open' | 'done' | 'cancel'>('open');
  const [ask, setAsk] = useState<Order | null>(null);
  const list = l.filter((o) => (f === 'open' ? !['done', 'cancel'].includes(o.status) : o.status === f));
  return (
    <>
      <div className="chips" role="group" aria-label="حالة الطلب">
        {(
          [
            ['open', 'المفتوحة'],
            ['done', 'الواصلة'],
            ['cancel', 'الملغية'],
          ] as const
        ).map(([k, t]) => (
          <button type="button" key={k} aria-pressed={f === k} onClick={() => setF(k)}>
            {t}
          </button>
        ))}
      </div>
      {list.length ? null : <p className="note">ماكو طلبات هنا.</p>}
      {list.map((o) => {
        const nx = NEXT[o.status];
        const c = o.cust;
        return (
          <article className="order" key={o.id} data-s={o.status}>
            <header>
              <div>
                <h2>{c?.name || 'زبون'}</h2>
                <p>
                  <bdi dir="ltr">{o.id}</bdi>، {when(o.created)}
                </p>
              </div>
              <small>{o.status === 'cancel' ? 'ملغي' : STAGES.find((s) => s[0] === o.status)?.[1]}</small>
            </header>
            <ul>
              {o.items.map((i) => (
                <li key={i.i + i.r}>
                  <span>{i.n}</span>
                  <span>
                    {fmt(i.q)} {i.u}
                  </span>
                  <b>{fmt(i.p * i.q)}</b>
                </li>
              ))}
            </ul>
            <footer>
              {c ? (
                <p>
                  {slotText(c.day, c.slot)}، {c.addr}
                  {c.floor ? `، الطابق ${c.floor}` : ''}
                  {c.note ? `. ملاحظة: ${c.note}` : ''}
                </p>
              ) : null}
              <Price n={o.total} />
              <div className="prow">
                {nx ? (
                  <button type="button" className="btn y" onClick={() => void set(o, nx[0])}>
                    {nx[1]}
                  </button>
                ) : null}
                {c?.phone ? (
                  <a className="btn k" href={`tel:${digits(c.phone)}`}>
                    اتصل <bdi dir="ltr">{showPhone(digits(c.phone))}</bdi>
                  </a>
                ) : null}
                <button type="button" className="btn k" onClick={() => printBill(o)}>
                  <Icon n="print" />
                  اطبع الفاتورة
                </button>
                {nx ? (
                  <button type="button" className="lnk" onClick={() => setAsk(o)}>
                    اعتذر عن الطلب
                  </button>
                ) : null}
              </div>
            </footer>
          </article>
        );
      })}
      {ask ? (
        <Sheet title="تعتذر عن الطلب؟" close={() => setAsk(null)}>
          <p>الزبون يوصله إشعار بالإلغاء، وما يرجع الطلب مفتوح.</p>
          <button type="button" className="btn y wide" onClick={() => void set(ask, 'cancel').then(() => setAsk(null))}>
            اعتذر والغِ
          </button>
        </Sheet>
      ) : null}
    </>
  );
}

/** الفاتورة تنبني بعناصر نصية، فما يكدر اسم زبون يدخل كود للصفحة */
function printBill(o: Order): void {
  document.getElementById('bill')?.remove();
  const el = (t: string, x?: string, kids: HTMLElement[] = []): HTMLElement => {
    const e = document.createElement(t);
    if (x) e.textContent = x;
    e.append(...kids);
    return e;
  };
  const row = (tag: string, l: string[]): HTMLElement =>
    el(
      'tr',
      '',
      l.map((v) => el(tag, v)),
    );
  const b = el('section', '', [
    el('h1', o.shopName),
    el('p', `فاتورة ${o.id}، ${when(o.created)}`),
    el('p', [o.cust?.name, o.cust?.phone, o.cust?.addr, o.cust?.floor && `الطابق ${o.cust.floor}`].filter(Boolean).join('، ')),
    el('table', '', [
      row('th', ['المادة', 'الكمية', 'السعر', 'المجموع']),
      ...o.items.map((i) => row('td', [i.n, `${fmt(i.q)} ${i.u}`, fmt(i.p), fmt(i.p * i.q)])),
      row('td', ['التوصيل', '', '', fmt(o.fee)]),
      row('th', ['المجموع بالدينار', '', '', fmt(o.total)]),
    ]),
    el('p', 'ZIRU MALL'),
  ]);
  b.id = 'bill';
  document.body.append(b);
  addEventListener('afterprint', () => b.remove(), { once: true });
  print();
}

/** وصف المادة: يكتبه المحل، أو ياخذ وصف السوق ويعدّل عليه */
function Tell({ x, set }: { x: Good; set: (ab: string) => void }) {
  const mall = useAbout(x.im)?.[0];
  return (
    <div className="tellbox">
      <label>
        وصف {x.n}
        <textarea rows={4} maxLength={ABOUT_MAX} autoFocus placeholder="شنو الخامة؟ وين تنفع؟ وشنو يعرف الزبون قبل ما يشتري؟" value={x.ab} onChange={(e) => set(e.target.value)} />
      </label>
      <small>
        {fmt(x.ab.length)} من {fmt(ABOUT_MAX)} حرف
      </small>
      {x.ab.trim() ? null : mall ? (
        <div>
          <p>
            <b>هسه الزبون يشوف وصف السوق</b>
            {mall}
          </p>
          <button type="button" className="btn" onClick={() => set(mall)}>
            انسخه وعدّل عليه
          </button>
        </div>
      ) : (
        <p>هسه ماكو وصف لهذي المادة عند الزبون.</p>
      )}
    </div>
  );
}

const ETAS = ['نفس اليوم', 'يوم واحد', 'يومين', '3 أيام', '4 أيام', '5 أيام', '6 أيام', 'أسبوع'];
const money = (v: string): string => latin(v).replace(/\D/g, '').slice(0, 9);

function Stock({ t, row, reload }: { t: Trade; row: Record<string, unknown>; reload: () => Promise<void> }) {
  const base = useMemo(() => arr(row.items).map(obj), [row]);
  const first = useMemo<Good[]>(
    () =>
      base.map((x) => ({
        id: str(x.id, 60),
        n: str(x.n, 70),
        u: str(x.u, 14),
        p: String(num(x.p)),
        st: x.st == null ? '' : String(num(x.st)),
        ab: str(x.ab, ABOUT_MAX),
        im: x.ph ? null : str(x.im, 30) || null,
      })),
    [base],
  );
  const [l, setL] = useState(first);
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => setL(first), [first]);
  /** شروط التوصيل: الزبون يشوفها بالمنتج والسلة قبل ما يطلب */
  const way0 = useMemo(() => ({ fee: String(num(row.fee)), min: num(row.min) ? String(num(row.min)) : '', eta: row.eta == null ? '' : String(num(row.eta, 0, 30)) }), [row]);
  const [way, setWay] = useState(way0);
  useEffect(() => setWay(way0), [way0]);
  const moved = way.fee !== way0.fee || way.min !== way0.min || way.eta !== way0.eta;
  const [open, setOpen] = useState<string | null>(null);
  const [bare, setBare] = useState(false);
  const touched = (x: Good, i: number): boolean => x.p !== first[i]?.p || x.st !== first[i]?.st || x.ab.trim() !== first[i]?.ab;
  const changed = l.filter(touched).length + (moved ? 1 : 0);
  const blank = first.filter((x) => !x.ab).length;
  /* كلام مكتوب وبعده ما انحفظ: المتصفح يسأل قبل ما تنسد الصفحة */
  useEffect(() => {
    if (!changed) return;
    const ask = (e: BeforeUnloadEvent): void => e.preventDefault();
    addEventListener('beforeunload', ask);
    return () => removeEventListener('beforeunload', ask);
  }, [changed]);
  const edit = (id: string, k: 'p' | 'st', v: string): void =>
    setL(
      l.map((x) =>
        x.id === id
          ? {
              ...x,
              [k]: latin(v)
                .replace(/[^\d.]/g, '')
                .slice(0, 10),
            }
          : x,
      ),
    );
  const tell = (id: string, ab: string): void => setL(l.map((x) => (x.id === id ? { ...x, ab } : x)));
  const save = async (): Promise<void> => {
    if (l.some((x) => !(Number(x.p) > 0))) return toast('كل مادة لازم إلها سعر');
    setBusy(true);
    /* كل المواد تنرسل كاملة، والمخزون القديم وياها حتى ما ينكتب فوگ طلب وصل هسه */
    /* والوصف ينرسل بس إذا تغيّر، حتى ما يرجّع كلام قديم فوگ تعديل من جهاز ثاني */
    const items = base.map(({ ab: _, ...x }, i) => {
      const g = l[i]!;
      const say = g.ab.trim();
      return { ...x, p: Number(g.p), st0: x.st ?? null, st: g.st === '' ? null : Number(g.st), ...(say === first[i]!.ab ? {} : { ab: say }) };
    });
    try {
      await t.saveShop({ ...row, fee: Number(way.fee) || 0, min: Number(way.min) || 0, ...(way.eta === way0.eta ? {} : { eta: way.eta === '' ? null : Number(way.eta) }), items });
      await reload();
      setOpen(null);
      toast('انحفظت التعديلات');
    } catch (e) {
      console.warn(e);
      toast('ما انحفظت، جرّب مرة ثانية');
    }
    setBusy(false);
  };
  return (
    <section className="stock">
      <div className="bar">
        <label>
          <span className="vh">دوّر بموادك</span>
          <input type="search" placeholder="دوّر بموادك" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <button type="button" className="btn y" disabled={!changed || busy} onClick={() => void save()}>
          {busy ? 'يحفظ…' : changed ? `احفظ ${cnt(changed, 'تعديل واحد', 'تعديلين', 'تعديلات', 'تعديل')}` : 'كلها محفوظة'}
        </button>
      </div>
      <fieldset className="way">
        <legend>التوصيل</legend>
        <label>
          الأجرة، د.ع
          <input inputMode="numeric" dir="ltr" value={way.fee} placeholder="0 يعني مجاني" onChange={(e) => setWay({ ...way, fee: money(e.target.value) })} />
        </label>
        <label>
          يوصل خلال
          <select value={way.eta} onChange={(e) => setWay({ ...way, eta: e.target.value })}>
            <option value="">أتصل بالزبون وأأكده</option>
            {ETAS.map((n, i) => (
              <option key={n} value={i}>
                {n}
              </option>
            ))}
            {Number(way.eta) > 7 ? <option value={way.eta}>{cnt(Number(way.eta), 'يوم', 'يومين', 'أيام', 'يوم')}</option> : null}
          </select>
        </label>
        <label>
          أقل طلب، د.ع
          <input inputMode="numeric" dir="ltr" value={way.min} placeholder="بلا حد" onChange={(e) => setWay({ ...way, min: money(e.target.value) })} />
        </label>
        <p>الزبون يشوفها بصفحة كل مادة وبالسلة، قبل ما يطلب.</p>
      </fieldset>
      {blank ? (
        <div className="chips">
          <button type="button" aria-pressed={bare} onClick={() => setBare(!bare)}>
            {cnt(blank, 'مادة وحدة بلا وصف منك', 'مادتين بلا وصف منك', 'مواد بلا وصف منك', 'مادة بلا وصف منك')}
          </button>
        </div>
      ) : null}
      <table>
        <thead>
          <tr>
            <th scope="col">المادة</th>
            <th scope="col">السعر</th>
            <th scope="col">الباقي</th>
          </tr>
        </thead>
        {l.map((x, i) =>
          x.n.includes(q.trim()) && (!bare || !first[i]?.ab) ? (
            <tbody key={x.id}>
              <tr data-low={x.st !== '' && Number(x.st) <= 5 ? '' : undefined}>
                <th scope="row">
                  {x.n} <small>{x.u}</small>
                  <button type="button" className="tell" aria-expanded={open === x.id} aria-label={`${x.ab ? 'عدّل وصف' : 'اكتب وصف'} ${x.n}`} onClick={() => setOpen(open === x.id ? null : x.id)}>
                    {x.ab ? 'عدّل الوصف' : 'اكتب وصف'}
                  </button>
                </th>
                <td>
                  <input inputMode="numeric" dir="ltr" aria-label={`سعر ${x.n}`} value={x.p} onChange={(e) => edit(x.id, 'p', e.target.value)} />
                </td>
                <td>
                  <input inputMode="numeric" dir="ltr" aria-label={`الباقي من ${x.n}`} placeholder="ما محدد" value={x.st} onChange={(e) => edit(x.id, 'st', e.target.value)} />
                </td>
              </tr>
              {open === x.id ? (
                <tr className="say2">
                  <td colSpan={3}>
                    <Tell x={x} set={(ab) => tell(x.id, ab)} />
                  </td>
                </tr>
              ) : null}
            </tbody>
          ) : null,
        )}
      </table>
    </section>
  );
}

function Sales({ l }: { l: Order[] }) {
  const day = (n: number): number => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - n);
    return d.getTime();
  };
  const sold = l.filter((o) => o.status !== 'cancel');
  const sum = (a: Order[]): number => a.reduce((s, o) => s + o.total - o.fee, 0);
  const days = Array.from({ length: 14 }, (_, i) => {
    const a = day(13 - i);
    const v = sum(sold.filter((o) => o.created >= a && o.created < a + 864e5));
    return { a, v };
  });
  const top = Math.max(1, ...days.map((d) => d.v));
  const best = new Map<string, { q: number; v: number }>();
  for (const o of sold) for (const i of o.items) best.set(i.n, { q: (best.get(i.n)?.q ?? 0) + i.q, v: (best.get(i.n)?.v ?? 0) + i.p * i.q });
  const list = [...best].sort((a, b) => b[1].v - a[1].v).slice(0, 8);
  const short = (t: number): string => new Date(t).toLocaleDateString('ar-IQ-u-nu-latn', { day: 'numeric', month: 'numeric' });
  return (
    <section className="sales">
      <dl className="figs">
        <div>
          <dt>مبيعات اليوم</dt>
          <dd>{fmt(sum(sold.filter((o) => o.created >= day(0))))}</dd>
        </div>
        <div>
          <dt>آخر 7 أيام</dt>
          <dd>{fmt(sum(sold.filter((o) => o.created >= day(6))))}</dd>
        </div>
        <div>
          <dt>آخر 30 يوم</dt>
          <dd>{fmt(sum(sold.filter((o) => o.created >= day(29))))}</dd>
        </div>
      </dl>
      <figure className="bars">
        <figcaption>المبيعات بالدينار، آخر 14 يوم، بلا الملغية وبلا التوصيل</figcaption>
        <ol>
          {days.map((d) => (
            <li key={d.a} tabIndex={0} aria-label={`${short(d.a)}: ${fmt(d.v)}`}>
              <i style={{ blockSize: `${(d.v / top) * 100}%` }} />
              <span>{fmt(d.v)}</span>
              <small>{short(d.a)}</small>
            </li>
          ))}
        </ol>
      </figure>
      <h2>أكثر المواد مبيعاً</h2>
      {list.length ? (
        <table>
          <tbody>
            {list.map(([n, v]) => (
              <tr key={n}>
                <th scope="row">{n}</th>
                <td>{fmt(v.q)}</td>
                <td>
                  <Price n={v.v} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="note">أول ما يوصلك طلب، تطلع أرقامه هنا.</p>
      )}
    </section>
  );
}

function Desk({ t, out }: { t: Trade; out: () => void }) {
  const [tab, setTab] = useState<'orders' | 'stock' | 'sales'>('orders');
  const [l, setL] = useState<Order[]>([]);
  const [row, setRow] = useState<Record<string, unknown> | null>(null);
  const [bad, setBad] = useState(false);
  const shop = useCallback(async () => setRow(await t.catalog()), [t]);
  useEffect(() => {
    let stop = (): void => undefined;
    let dead = false;
    void import('@/lib/live').then(({ poll }) => {
      if (dead) return;
      stop = poll(async () => {
        try {
          setL((await t.orders()).map(cleanOrder).filter((o): o is Order => !!o));
          setBad(false);
        } catch (e) {
          setBad(true);
          throw e;
        }
      }, 20_000);
    });
    shop().catch(() => setBad(true));
    return () => {
      dead = true;
      stop();
    };
  }, [t, shop]);
  const set = async (o: Order, s: Status): Promise<void> => {
    try {
      const n = cleanOrder(await t.status(o.id, s));
      if (n) setL((v) => v.map((x) => (x.id === n.id ? n : x)));
      toast(s === 'cancel' ? 'انلغى الطلب' : 'تحدّث الطلب، والزبون يشوفه');
    } catch {
      toast('ما تحدّث، جرّب مرة ثانية');
    }
  };
  const fresh = l.filter((o) => o.status === 'new').length;
  return (
    <div className="cart desk">
      <header className="bar">
        <h1>{str(row?.name, 50) || 'محلك'}</h1>
        <button
          type="button"
          className="btn k"
          onClick={() => {
            void t.out().finally(out);
          }}
        >
          <Icon n="out" />
          اطلع
        </button>
      </header>
      <div className="track3" role="tablist" aria-label="لوحة المحل">
        {(
          [
            ['orders', 'الطلبات'],
            ['stock', 'البضاعة'],
            ['sales', 'المبيعات'],
          ] as const
        ).map(([k, x]) => (
          <button type="button" key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}>
            {x}
            {k === 'orders' && fresh ? (
              <b>
                {fmt(fresh)}
                <span className="vh"> طلب جديد</span>
              </b>
            ) : null}
          </button>
        ))}
      </div>
      {bad ? <p className="warn">الاتصال مقطوع، نعيد المحاولة وحدنا.</p> : null}
      {tab === 'orders' ? <OrdersTab l={l} set={set} /> : tab === 'sales' ? <Sales l={l} /> : row ? null : <p className="load">يفتح…</p>}
      {/* يبقى مفتوح بالخلفية حتى الكلام المكتوب ما يضيع إذا تنقّل بين التبويبات */}
      {row ? (
        <div hidden={tab !== 'stock'}>
          <Stock t={t} row={row} reload={shop} />
        </div>
      ) : null}
    </div>
  );
}

export function Business() {
  const [t, setT] = useState<Trade | null>(null);
  useEffect(() => {
    if (!Object.keys(localStorage).includes('zm_shop')) return;
    void import('@/lib/live').then(({ Trade }) => Trade.resume().then(setT)).catch(console.warn);
  }, []);
  if (t) return <Desk t={t} out={() => setT(null)} />;
  return (
    <div className="biz">
      <Join />
      <section className="bhero" id="login">
        <div>
          <h2>حساب لمحلك وحده</h2>
          <ul>
            <li>
              <b>الطلبات</b>توصلك أول بأول، وتقبلها وتغيّر حالتها، والزبون يشوف وين وصل طلبه.
            </li>
            <li>
              <b>البضاعة</b>تغيّر السعر والكمية ووصف كل مادة بمكان واحد، واللي يخلص ينوگف بيعه وحده.
            </li>
            <li>
              <b>المبيعات</b>مجموع اليوم والأسبوع والشهر، وأكثر مادة تنباع.
            </li>
            <li>
              <b>الفاتورة</b>تنطبع من نفس الطلب باسم محلك.
            </li>
          </ul>
        </div>
        <div className="desk1">
          <header>
            <Mark />
            <Word />
          </header>
          <Login done={setT} />
        </div>
      </section>
    </div>
  );
}
