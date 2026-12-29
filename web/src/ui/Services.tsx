'use client';
// أدوات المول تشتغل بمكانها: الأرضية تنحسب وتنزل بالسلة، واسم المحل يطلع على واجهته
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { fmt, obj, qty, store } from '@/lib/base';
import { plan, RULES } from '@/lib/calc';
import { texture } from '@/lib/catalog';
import { add, toast, useMall } from '@/lib/engine';
import { Icon } from './Icon';
import { Building } from './Stores';

const FLOORS: [string, string][] = [
  ['parq_oak', 'باركيه بلوط'],
  ['porc_grey', 'بورسلين رمادي'],
  ['terrazzo', 'تيرازو'],
  ['marble_carrara', 'مرمر كرارة'],
  ['cotto', 'كوتّو'],
];
const LMAX = 8;
const WMAX = 6;

function Calc() {
  const { cat } = useMall();
  const router = useRouter();
  const [l, setL] = useState(5);
  const [w, setW] = useState(4);
  const [im, setIm] = useState('parq_oak');
  const rows = useMemo(() => plan(cat, { l, w, h: 3, doors: 1, wins: 1 }, { floor: im, wall: '', ceil: '' }, RULES), [cat, l, w, im]);
  const sum = rows.reduce((s, x) => s + x.q * x.offers[0]!.p, 0);
  const side = (t: string, v: number, max: number, set: (n: number) => void) => (
    <label>
      <span>{t}</span>
      <input type="range" min={2} max={max} step={0.5} value={v} aria-valuetext={`${fmt(v)} متر`} onChange={(e) => set(Number(e.target.value))} />
      <b>{fmt(v)} م</b>
    </label>
  );
  return (
    <section className="t-calc" aria-labelledby="tc">
      <h2 id="tc">
        <Link href="/calculator/">الحاسبة</Link>
      </h2>
      {/* مسقط الغرفة بمقياسه، والخامة بحجمها الحقيقي: البلاطة تغطي 1.6 متر */}
      <div className="plan" aria-hidden="true">
        <i
          style={{
            inlineSize: `${(l / LMAX) * 100}%`,
            blockSize: `${(w / WMAX) * 100}%`,
            backgroundImage: `url(${texture(im)})`,
            backgroundSize: `${(1.6 / l) * 100}% ${(1.6 / w) * 100}%`,
          }}
        >
          <b>{fmt(l * w)} م²</b>
        </i>
      </div>
      <div className="mat5" role="group" aria-label="خامة الأرضية">
        {FLOORS.map(([k, n]) => (
          <button type="button" key={k} aria-label={n} aria-pressed={im === k} onClick={() => setIm(k)} style={{ backgroundImage: `url(${texture(k, true)})` }} />
        ))}
        <span>{FLOORS.find(([k]) => k === im)?.[1]}</span>
      </div>
      <div className="rng">
        {side('الطول', l, LMAX, setL)}
        {side('العرض', w, WMAX, setW)}
      </div>
      <footer>
        <p aria-live="polite">
          <small>تحتاج، ويا {RULES.waste}% هدر للقص</small>
          <b>{qty(rows[0]?.q ?? 0, rows[0]?.offers[0]?.u ?? 'م²')}</b>
          <small>
            {fmt(sum)} د.ع{rows.length > 1 ? '، ويا مواد تركيبها' : ''}
          </small>
        </p>
        <button
          type="button"
          className="btn y"
          disabled={!rows.length}
          onClick={() => {
            for (const x of rows) add(x.offers[0]!.id, x.q, true);
            toast('الأرضية ومواد تركيبها صارت بالسلة', { label: 'افتح السلة', run: () => router.push('/cart/') });
          }}
        >
          <Icon n="cart" />
          أضف الكمية للسلة
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            const s = obj(store.get('zm_calc'));
            store.set('zm_calc', { r: { h: 3, doors: 1, wins: 1, ...obj(s.r), l, w }, k: { ...obj(s.k), floor: im } });
            router.push('/calculator/');
          }}
        >
          احسب الغرفة كلها
        </button>
      </footer>
    </section>
  );
}

/** واجهة محل جديد: الاسم على لافتتها، والبناية تتبدل حسب شيبيع */
export const Shopfront = ({ t, k = 'new', sizes }: { t: string; k?: string; sizes: string }) => (
  <div className="front" data-k={k}>
    <Building key={k} k={k} name={t} sizes={sizes} />
  </div>
);

export function Mine() {
  const router = useRouter();
  const [n, setN] = useState('');
  useEffect(() => {
    const v = store.get('zm_name');
    if (typeof v === 'string') setN(v.slice(0, 28));
  }, []);
  const save = (v: string): void => {
    setN(v);
    store.set('zm_name', v);
  };
  return (
    <section className="t-mine" aria-labelledby="tm">
      <Shopfront t={n.trim() || 'عندك محل؟'} sizes="(max-width:900px) 100vw, 40vw" />
      <h2 id="tm" className="vh">
        عندك محل؟
      </h2>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          router.push('/business/');
        }}
      >
        <input value={n} maxLength={28} onChange={(e) => save(e.target.value)} placeholder="اكتب اسم محلك" aria-label="اسم محلك" autoComplete="organization" enterKeyHint="done" />
        <button className="btn y">
          افتحه بالمول
          <Icon n="next" />
        </button>
      </form>
    </section>
  );
}

export const Services = () => (
  <div className="tools2">
    <Calc />
    <Mine />
  </div>
);
