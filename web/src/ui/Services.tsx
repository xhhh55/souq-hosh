'use client';
// أدوات المول تشتغل بمكانها: الأرضية تنحسب، واللوحة تتبدل، واسم المحل يطلع على واجهته
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { arr, asset, fmt, obj, store } from '@/lib/base';
import { from, SETS, untouched } from '@/lib/board';
import { plan, RULES } from '@/lib/calc';
import { photo } from '@/lib/catalog';
import { useMall } from '@/lib/engine';
import { Icon } from './Icon';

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
    <section className="t-calc" data-g="water" aria-labelledby="tc">
      <h2 id="tc">
        <Link href="/calculator/">الحاسبة</Link>
      </h2>
      {/* مسقط الغرفة بمقياسه، والخامة بحجمها الحقيقي: البلاطة تغطي 1.6 متر */}
      <div className="plan" aria-hidden="true">
        <i
          style={{
            inlineSize: `${(l / LMAX) * 100}%`,
            blockSize: `${(w / WMAX) * 100}%`,
            backgroundImage: `url(${asset(`img/x/${im}.webp`)})`,
            backgroundSize: `${(1.6 / l) * 100}% ${(1.6 / w) * 100}%`,
          }}
        >
          <b>{fmt(l * w)} م²</b>
        </i>
      </div>
      <div className="mat5" role="group" aria-label="خامة الأرضية">
        {FLOORS.map(([k, n]) => (
          <button type="button" key={k} aria-label={n} aria-pressed={im === k} onClick={() => setIm(k)} style={{ backgroundImage: `url(${asset(`img/x/${k}.webp`)})` }} />
        ))}
        <span>{FLOORS.find(([k]) => k === im)?.[1]}</span>
      </div>
      <div className="rng">
        {side('الطول', l, LMAX, setL)}
        {side('العرض', w, WMAX, setW)}
      </div>
      <footer>
        <p aria-live="polite">
          <b>{fmt(sum)}</b> د.ع
          <small>{rows.length > 1 ? 'الأرضية ومواد تركيبها' : 'الأرضية'}</small>
        </p>
        <button
          type="button"
          className="btn k"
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

function Board3() {
  const router = useRouter();
  const [at, setAt] = useState(0);
  const s = SETS[at]!;
  return (
    <section className="t-board" data-g="home" aria-labelledby="ta">
      <h2 id="ta">
        <Link href="/atelier/">الأتيليه</Link>
      </h2>
      <div className="mini" key={at} role="img" aria-label={`لوحة ${s.n}`}>
        {s.b.map(([k, im, x, y, w], i) => {
          const css = { left: `${x * 100}%`, top: `${y * 150}%`, width: `${w * 100}%`, animationDelay: `${i * 70}ms` };
          return k === 'mat' ? (
            <i key={im} style={{ ...css, backgroundImage: `url(${asset(`img/x/${im}.webp`)})` }} />
          ) : (
            <img key={im} src={photo({ im })} alt="" loading="lazy" decoding="async" style={css} />
          );
        })}
      </div>
      <div className="line" role="group" aria-label="لوحات جاهزة">
        {SETS.map((x, i) => (
          <button type="button" key={x.n} aria-pressed={i === at} onClick={() => setAt(i)}>
            {x.n}
          </button>
        ))}
      </div>
      <footer>
        <p>خامات وقطع من المحلات على لوحة وحدة، حتى تشوف شنو يلوگ لشنو.</p>
        <button
          type="button"
          className="btn w"
          onClick={() => {
            if (untouched(arr(store.get('zm_board')).map(obj))) store.set('zm_board', from(s));
            router.push('/atelier/');
          }}
        >
          افتح اللوحة
        </button>
      </footer>
    </section>
  );
}

/** الواجهة الفارغة، والاسم ينكتب عليها */
export function Mine({ go }: { go?: boolean }) {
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
      <div className="front">
        <img src={asset('img/f/new.webp')} width={800} height={1200} alt="" loading="lazy" decoding="async" />
        <p className="sign">
          <b>{n.trim() || (go ? 'عندك محل؟' : 'اسم محلك هنا')}</b>
        </p>
      </div>
      <h2 id="tm" className="vh">
        {go ? 'عندك محل؟' : 'جرّب واجهتك'}
      </h2>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (go) router.push('/business/');
          else (document.activeElement as HTMLElement | null)?.blur();
        }}
      >
        <input value={n} maxLength={28} onChange={(e) => save(e.target.value)} placeholder="اكتب اسم محلك" aria-label="اسم محلك" autoComplete="organization" enterKeyHint="done" />
        {go ? (
          <button className="btn k">
            افتحه بالمول
            <Icon n="next" />
          </button>
        ) : null}
      </form>
    </section>
  );
}

export const Services = () => (
  <div className="tools3">
    <Calc />
    <Board3 />
    <Mine go />
  </div>
);
