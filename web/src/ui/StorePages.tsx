'use client';
import { useSearchParams } from 'next/navigation';
import { useMemo, useState } from 'react';
import { cnt } from '@/lib/base';
import { DEPTS, facade, GROUPS, shopKind } from '@/lib/catalog';
import { useMall } from '@/lib/engine';
import type { DeptKey } from '@/lib/types';
import { Back, Empty, Grid } from './bits';
import { Icon } from './Icon';
import { Front } from './Stores';

export function Stores() {
  const { cat } = useMall();
  const [g, setG] = useState('');
  const set = GROUPS.find((x) => x.k === g);
  const list = set ? cat.shops.filter((s) => s.items.filter((x) => set.l.includes(x.d)).length >= Math.min(3, s.items.length)) : cat.shops;
  return (
    <div className="allst">
      <header className="shead">
        <h1>
          <span lang="en">Stores</span>
          محلات
        </h1>
        <p>{cnt(cat.shops.length, 'محل واحد', 'محلين', 'محلات', 'محل')} ببغداد. كل محل واجهته وبضاعته وأسعاره.</p>
      </header>
      <div className="chips" role="group" aria-label="شنو يبيع">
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
          <Front key={s.id} s={s} eager={i < 4} />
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
  const deps = useMemo(() => [...new Set(s?.items.map((x) => x.d) ?? [])], [s]);
  if (!s) return mode === 'wait' && id ? <p className="load">يفتح المحل…</p> : <Empty title="ما لكينا هذا المحل" text="يمكن غيّر اسمه أو سد. باقي المحلات مفتوحة." href="/stores/" cta="كل المحلات" />;
  const l = cat.items.filter((x) => x.shop.id === s.id && (!d || x.d === d));
  const tel = s.phone.replace(/[^\d+]/g, '');
  return (
    <div className="store">
      <Back />
      <header className="sth">
        <div className="sthf">
          <img src={facade(s)} width={800} height={1200} alt="" fetchPriority="high" />
          <span className="sign">
            <b>{s.name}</b>
          </span>
        </div>
        <div className="stt">
          <h1>{s.name}</h1>
          <p>{shopKind(s)}</p>
          <dl>
            {s.area ? (
              <div>
                <dt>المنطقة</dt>
                <dd>{s.area}</dd>
              </div>
            ) : null}
            {s.hours ? (
              <div>
                <dt>الدوام</dt>
                <dd>{s.hours}</dd>
              </div>
            ) : null}
            {s.phone ? (
              <div>
                <dt>الهاتف</dt>
                <dd>
                  <bdi dir="ltr">{s.phone}</bdi>
                </dd>
              </div>
            ) : null}
          </dl>
          {s.sample ? (
            <p className="demo">محل نموذج حتى تشوف شكل المول. بضاعته وأسعاره ورقمه للعرض.</p>
          ) : tel ? (
            <a className="btn y" href={`tel:${tel}`}>
              <Icon n="bell" />
              اتصل بالمحل
            </a>
          ) : null}
        </div>
      </header>
      {deps.length > 1 ? (
        <div className="chips" role="group" aria-label="أقسام المحل">
          <button type="button" aria-pressed={!d} onClick={() => setD('')}>
            كل البضاعة
          </button>
          {deps.map((k) => (
            <button type="button" key={k} aria-pressed={d === k} onClick={() => setD(k)}>
              {DEPTS[k]}
            </button>
          ))}
        </div>
      ) : null}
      <Grid l={l} />
    </div>
  );
}
