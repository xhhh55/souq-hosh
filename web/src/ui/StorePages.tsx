'use client';
import { useSearchParams } from 'next/navigation';
import { useMemo, useState } from 'react';
import { asset, cnt, nItems } from '@/lib/base';
import { DEPTS, groupOf, GROUPS, look, shopKind } from '@/lib/catalog';
import { useMall } from '@/lib/engine';
import type { DeptKey } from '@/lib/types';
import { Back, Empty, Grid } from './bits';
import { Icon } from './Icon';
import { Front, NightButton } from './Stores';

const PAGE = 24;

export function Stores() {
  const { cat } = useMall();
  const [g, setG] = useState('');
  const set = GROUPS.find((x) => x.k === g);
  const list = set ? cat.shops.filter((s) => s.items.filter((x) => set.l.includes(x.d)).length >= Math.min(3, s.items.length)) : cat.shops;
  return (
    <div className="allst">
      <header className="hd">
        <h1>
          المحلات <small>{cnt(cat.shops.length, 'محل واحد', 'محلين', 'محلات', 'محل')}</small>
        </h1>
        <NightButton />
      </header>
      <div className="line" role="group" aria-label="شنو يبيع">
        <button type="button" aria-pressed={!g} onClick={() => setG('')}>
          الكل
        </button>
        {GROUPS.map((x) => (
          <button type="button" key={x.k} aria-pressed={g === x.k} onClick={() => setG(x.k)}>
            {x.n}
          </button>
        ))}
      </div>
      <div className="wallst">
        {list.map((s, i) => (
          <Front key={s.id} s={s} i={i} eager={i < 4} sizes="(max-width:640px) 50vw, (max-width:1280px) 34vw, 26vw" />
        ))}
      </div>
    </div>
  );
}

export function Store() {
  const id = useSearchParams().get('id') ?? '';
  const { cat, mode } = useMall();
  const s = cat.shops.find((x) => x.id === id);
  const [d, setD] = useState<DeptKey | ''>('');
  const [n, setN] = useState(PAGE);
  const see = (k: DeptKey | ''): void => {
    setD(k);
    setN(PAGE);
  };
  const deps = useMemo(() => [...new Set(s?.items.map((x) => x.d) ?? [])], [s]);
  if (!s) return mode === 'wait' && id ? <p className="load">يفتح المحل…</p> : <Empty title="ما لكينا هذا المحل" text="يمكن غيّر اسمه أو سد. باقي المحلات مفتوحة." href="/stores/" cta="كل المحلات" />;
  /* المحلات اللي بعده بالصف، وآخر الشارع يرجع لأوله */
  const at = cat.shops.indexOf(s);
  const near = [...cat.shops.slice(at + 1), ...cat.shops.slice(0, at)].slice(0, 4);
  const l = cat.items.filter((x) => x.shop.id === s.id && (!d || x.d === d));
  const m = new Map<string, number>();
  for (const x of s.items) m.set(groupOf(x.d).k, (m.get(groupOf(x.d).k) ?? 0) + 1);
  const hue = [...m].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'base';
  const tel = s.phone.replace(/[^\d+]/g, '');
  return (
    <div className="store">
      <header className="sth" data-g={hue}>
        <div className="stt">
          <Back />
          <h1>{s.name}</h1>
          <p>
            {shopKind(s)}، {nItems(s.items.length)}
          </p>
          {s.sample ? (
            <p className="demo">محل نموذج حتى تشوف شكل المول. بضاعته وأسعاره ورقمه للعرض.</p>
          ) : tel ? (
            <a className="btn y" href={`tel:${tel}`}>
              <Icon n="bell" />
              اتصل بالمحل
            </a>
          ) : null}
        </div>
        {/* من جوّا: المحل من داخله */}
        <img src={asset(`img/360/in-${look(s)}.webp`)} width={1024} height={951} alt="" fetchPriority="high" />
      </header>
      {deps.length > 1 ? (
        <div className="line" role="group" aria-label="أقسام المحل">
          <button type="button" aria-pressed={!d} onClick={() => see('')}>
            كل البضاعة
          </button>
          {deps.map((k) => (
            <button type="button" key={k} aria-pressed={d === k} onClick={() => see(k)}>
              {DEPTS[k]}
            </button>
          ))}
        </div>
      ) : null}
      <Grid l={l.slice(0, n)} />
      {l.length > n ? (
        <button type="button" className="btn k more" onClick={() => setN(n + PAGE)}>
          شوف أكثر
        </button>
      ) : null}
      {near.length ? (
        <section className="nbr" aria-labelledby="nr">
          <header className="hd">
            <h2 id="nr">جيرانه بالشارع</h2>
            <NightButton />
          </header>
          <div className="street">
            {near.map((x, i) => (
              <Front key={x.id} s={x} i={i} sizes="(max-width:900px) 60vw, 25vw" />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
