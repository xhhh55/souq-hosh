'use client';
// امشي بالمول: الزبون يوگف بنص الصالة، يتلفّت، يمشي، ويدخل أي محل من واجهته
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { asset, nItems, still } from '@/lib/base';
import { type Catalog, GROUPS, height, look, lookOf, photo, place, shopKind, thumb, uniq } from '@/lib/catalog';
import { useMall } from '@/lib/engine';
import type { Offer, Shop } from '@/lib/types';
import { NODES, PER, slotNode, SLOTS, type Slot, slotSide, Walker, type Ware } from '@/lib/walk';
import { Price, Shot, Sheet } from './bits';
import { Icon, Pict } from './Icon';
import { Mark } from './Logo';

interface Place extends Slot {
  shop?: Shop;
  /** قسم بالسوق، للواجهات العلوية */
  g?: string;
  href: string;
  sub: string;
}
/** شنو يوگف ورا الزجاج: أكبر قطعتين تگعد على الأرض، ومن قسمين إذا أكو */
function wares(l: Offer[], small: boolean): Ware[] {
  const can = l.filter((x) => (x.im || x.ph) && x.st !== 0);
  const rank = (x: Offer): number => (x.im && place(x) !== 'floor' ? -1 : Math.min(130, height(x) ?? 20));
  can.sort((a, b) => rank(b) - rank(a));
  const one = can[0];
  if (!one) return [];
  const two = can.find((x) => x.d !== one.d && rank(x) > 45) ?? can.find((x) => x !== one && x.im !== one.im);
  return [one, two].flatMap((x) =>
    x
      ? [
          {
            src: (small ? thumb : photo)(x),
            h: (height(x) ?? 0) / 100 || null,
            photo: !!x.ph,
          },
        ]
      : [],
  );
}
/** المحلات تتوزع يمين ويسار من الباب لجوّا. الأرضي للمحلات، وفوگ الأقسام لحد ما تمتلي محلات */
function places(cat: Catalog, small: boolean): Place[] {
  const { shops } = cat;
  const l: Place[] = Array.from({ length: SLOTS }, (_, i): Place => {
    if (i < PER * 2)
      return {
        label: 'محل فاضي',
        look: 'new',
        goods: [],
        href: '/business/',
        sub: 'افتح محلك بهذا المكان',
      };
    const k = i < PER * 3 ? PER - 1 - (i % PER) : i % PER;
    const g = GROUPS[k];
    return g
      ? {
          label: g.n,
          look: lookOf(g.l[0]),
          goods: wares(
            uniq(
              cat,
              cat.items.filter((x) => g.l.includes(x.d)),
            ),
            small,
          ),
          g: g.k,
          href: `/market/?g=${g.k}`,
          sub: g.t,
        }
      : {
          label: 'الأتيليه',
          look: 's14',
          goods: [],
          g: 'atelier',
          href: '/atelier/',
          sub: 'اجمع الخامات والقطع على لوحة وحدة',
        };
  });
  shops.slice(0, SLOTS).forEach((s, k) => {
    const n = k % (PER * 2);
    l[(k < PER * 2 ? 0 : PER * 2) + (n % 2 ? 0 : PER) + Math.floor(n / 2)] = {
      label: s.name,
      look: look(s),
      goods: wares(
        cat.items.filter((x) => x.shop.id === s.id),
        small,
      ),
      shop: s,
      href: `/store/?id=${s.id}`,
      sub: shopKind(s),
    };
  });
  return l;
}

const KEEP = 'zm_walk';
interface Spot {
  node: number;
  face: number | null;
}
const last = (): Spot | null => {
  try {
    const v = JSON.parse(sessionStorage.getItem(KEEP) ?? 'null') as Spot | null;
    return v && Number.isInteger(v.node) && v.node >= 0 && v.node < NODES ? v : null;
  } catch {
    return null;
  }
};

/** كل رابط محل يفتح الصالة من جديد عند بابه */
export function Walk() {
  const want = useSearchParams().get('at');
  return <Hall key={want ?? ''} want={want} />;
}
function Hall({ want }: { want: string | null }) {
  const { cat, mode } = useMall();
  const router = useRouter();
  const l = useMemo(() => places(cat, typeof window !== 'undefined' && matchMedia('(max-width: 900px)').matches), [cat]);
  const now = useRef(l);
  now.current = l;
  const cv = useRef<HTMLCanvasElement>(null);
  const w = useRef<Walker | null>(null);
  const [st, setSt] = useState<'load' | 'in' | 'bad'>('load');
  const [p, setP] = useState(0);
  const [at, setAt] = useState(0);
  const [face, setFace] = useState<number | null>(null);
  const [back, setBack] = useState(false);
  const [busy, setBusy] = useState(false);
  const [list, setList] = useState(false);
  const [used, setUsed] = useState(false);
  const touched = useRef(false);
  touched.current = used;
  const going = useRef(false);
  /** محل مطلوب من الرابط وبعده ما وصل من القاعدة */
  const due = useRef(false);
  const hud = useRef<HTMLDivElement>(null);

  const enter = useCallback(
    (i: number): void => {
      const x = now.current[i];
      if (!x || going.current) return;
      going.current = true;
      try {
        sessionStorage.setItem(KEEP, JSON.stringify({ node: slotNode(i), face: i } satisfies Spot));
      } catch {
        /* مقفول */
      }
      const go = (): void => router.push(x.href);
      if (still() || !w.current) go();
      else void w.current.enter(i).then(go);
    },
    [router],
  );

  useEffect(() => {
    const c = cv.current;
    if (!c) return;
    const back = want ? null : last();
    const aim = want ? now.current.findIndex((x) => x.shop?.id === want) : (back?.face ?? -1);
    due.current = !!want && aim < 0;
    let hover: number | null = null;
    let first = 0;
    let k: Walker;
    try {
      k = new Walker(
        c,
        asset('img/360'),
        {
          load: setP,
          ready: () => {
            setSt('in');
            if (aim >= 0) k.face(aim);
            else if (!still() && !back) first = window.setTimeout(() => touched.current || k.goto(1), 500);
          },
          fail: () => setSt('bad'),
          at: (n, f, b) => {
            setAt(n);
            setFace(f);
            setBack(b);
            k.setHot(hover ?? f);
          },
          hover: (s) => {
            if (s === hover) return;
            hover = s;
            c.style.cursor = s === null ? '' : 'pointer';
            k.setHot(s);
          },
          pick: (h) => {
            setUsed(true);
            if (h.slot !== null) {
              if (k.facing(h.slot)) enter(h.slot);
              else k.face(h.slot);
            } else if (h.node !== null) k.goto(h.node);
          },
          busy: setBusy,
        },
        {
          small: matchMedia('(max-width: 900px)').matches,
          still: still(),
          node: aim >= 0 ? slotNode(aim) : (back?.node ?? 0),
        },
      );
    } catch (e) {
      console.warn(e);
      setSt('bad');
      return;
    }
    w.current = k;
    const font = getComputedStyle(document.body).fontFamily;
    const signs = (): void => k.setSlots(now.current, font);
    void document.fonts.load(`800 86px ${font}`, 'محل').then(signs, signs);
    const key = (e: KeyboardEvent): void => {
      if (e.ctrlKey || e.metaKey || e.altKey || (e.target as Element).closest('input,textarea,select,dialog,[role=tablist]')) return;
      const f = {
        ArrowUp: () => k.step(1),
        ArrowDown: () => k.step(-1),
        ArrowLeft: () => k.turn(-0.6),
        ArrowRight: () => k.turn(0.6),
      }[e.key];
      if (!f) return;
      e.preventDefault();
      setUsed(true);
      f();
    };
    addEventListener('keydown', key);
    router.prefetch('/store/');
    return () => {
      removeEventListener('keydown', key);
      clearTimeout(first);
      w.current = null;
      k.dispose();
    };
  }, [want, router, enter]);
  useEffect(() => {
    if (st !== 'in') return;
    w.current?.setSlots(l, getComputedStyle(document.body).fontFamily);
    const i = due.current ? l.findIndex((x) => x.shop?.id === want) : -1;
    if (i >= 0) {
      due.current = false;
      w.current?.face(i);
    }
  }, [l, st, want]);

  useEffect(() => {
    if (face === null && used && document.activeElement === document.body) hud.current?.querySelector<HTMLButtonElement>('.fwd')?.focus({ preventScroll: true });
  }, [face, used]);
  /* المحل يتوسّط الجزء المكشوف فوگ اللوحة */
  useEffect(() => {
    const h = hud.current;
    if (!h) return;
    const o = new ResizeObserver(() => w.current?.inset(h.offsetHeight));
    o.observe(h);
    return () => o.disconnect();
  }, [st]);

  const act = (f: (k: Walker) => void): void => {
    setUsed(true);
    if (w.current) f(w.current);
  };
  if (st === 'bad')
    return (
      <section className="walk nogl">
        <img src={asset('img/h/hall-w.webp')} width={1920} height={1080} alt="" />
        <div>
          <h1>الصالة ما انفتحت بهذا الجهاز</h1>
          <p>المحلات كلها موجودة بصفحة المحلات، نفس البضاعة ونفس الأسعار.</p>
          <Link className="btn y" href="/stores/">
            كل المحلات
          </Link>
        </div>
      </section>
    );
  const f = face === null ? null : l[face];
  const ends = [at === NODES - 1, at === 0];
  const [ri, li] = back ? [at, PER + at] : [PER + at, at];
  const right = l[ri];
  const left = l[li];
  return (
    <section className="walk" data-st={st} aria-label="صالة المول">
      <h1 className="vh">امشي بالمول</h1>
      <canvas ref={cv} aria-hidden="true" />
      <div className="doors" aria-hidden="true" style={{ '--p': p } as React.CSSProperties}>
        <i>
          <Mark />
        </i>
        <i>
          <Mark />
        </i>
        <b />
      </div>
      <p className="vh" role="status">
        {st === 'load' || mode === 'wait' ? 'الصالة تنفتح' : f ? `گدامك ${f.label}` : `على يمينك ${right?.label}، وعلى يسارك ${left?.label}`}
      </p>
      <Plan at={at} face={face} />
      <button type="button" className="btn guide" onClick={() => setList(true)}>
        <Icon n="find" />
        وين رايح؟
      </button>
      {busy ? <p className="busy">تنفتح باقي الصالة…</p> : null}
      <div className="hud" ref={hud} inert={st !== 'in' || undefined}>
        {f && face !== null ? (
          <Facing key={face} f={f} enter={() => enter(face)} back={() => act((k) => k.look(back ? Math.PI : 0))} />
        ) : (
          <>
            {st === 'in' && !used ? <p className="hint">اسحب حتى تتلفّت، واضغط على أي محل</p> : null}
            {right ? (
              <button type="button" className="to" onClick={() => act((k) => k.face(ri))}>
                <small>على يمينك</small>
                <b>{right.label}</b>
              </button>
            ) : null}
            <div className="legs">
              <button type="button" className="fwd" aria-label="امشي لگدام" disabled={ends[back ? 1 : 0]} onClick={() => act((k) => k.step(1))}>
                <Icon n="next" />
              </button>
              <button type="button" className="bwd" aria-label="ارجع لورا" disabled={ends[back ? 0 : 1]} onClick={() => act((k) => k.step(-1))}>
                <Icon n="next" />
              </button>
            </div>
            {left ? (
              <button type="button" className="to" onClick={() => act((k) => k.face(li))}>
                <small>على يسارك</small>
                <b>{left.label}</b>
              </button>
            ) : null}
          </>
        )}
      </div>
      {list ? <Guide l={l} close={() => setList(false)} go={(i) => act((k) => k.face(i))} /> : null}
    </section>
  );
}

/** گدام الواجهة: شنو يبيع المحل، قبل ما يدخل */
function Facing({ f, enter, back }: { f: Place; enter: () => void; back: () => void }) {
  const { cat } = useMall();
  const go = useRef<HTMLButtonElement>(null);
  /* زر «على يمينك» راح من تحت الكيبورد، فالتركيز ينتقل لزر الدخول */
  useEffect(() => {
    if (document.activeElement === document.body) go.current?.focus({ preventScroll: true });
  }, []);
  const goods = useMemo((): Offer[] => {
    const { shop } = f;
    if (shop) return cat.items.filter((x) => x.shop.id === shop.id);
    const g = GROUPS.find((x) => x.k === f.g);
    return uniq(
      cat,
      cat.items.filter((x) => g?.l.includes(x.d)),
    );
  }, [cat, f]);
  return (
    <div className="facing">
      <div className="who">
        <h2>{f.label}</h2>
        <p>
          {f.sub}
          {f.shop ? `، ${nItems(f.shop.items.length)}` : ''}
        </p>
      </div>
      {goods.length ? (
        <ul>
          {goods.slice(0, 4).map((x) => (
            <li key={x.id}>
              <Link href={`/product/?id=${x.id}`} aria-label={x.n}>
                <Shot x={x} sizes="200px" />
              </Link>
              <Price n={x.p} />
            </li>
          ))}
        </ul>
      ) : null}
      <div className="prow">
        <button type="button" className="btn y" ref={go} onClick={enter}>
          {f.shop ? 'ادخل المحل' : f.g ? 'افتح القسم' : 'افتح محلك هنا'}
        </button>
        <button type="button" className="lnk" onClick={back}>
          كمّل المشي
        </button>
      </div>
    </div>
  );
}

/** خارطة صغيرة: كل عگد محل، والأصفر مكانك */
const Plan = ({ at, face }: { at: number; face: number | null }) => (
  <div className="plan" aria-hidden="true">
    {[1, -1].map((s) => (
      <span key={s}>
        {Array.from({ length: PER }, (_, i) => {
          const n = (s > 0 ? PER : 0) + i;
          return <i key={i} data-on={(face === null ? i === at : face % (PER * 2) === n) || undefined} />;
        })}
      </span>
    ))}
  </div>
);

/** دليل المول: يختار المحل، والصالة تمشّيه لحد بابه */
function Guide({ l, close, go }: { l: Place[]; close: () => void; go: (i: number) => void }) {
  const [q, setQ] = useState('');
  const box = useRef<HTMLDivElement>(null);
  const rows = l.map((x, i) => ({ x, i })).filter(({ x }) => (x.shop || x.g) && `${x.label} ${x.sub}`.includes(q.trim()));
  const seen = new Set<string>();
  /* من الباب لجوّا، واليمين قبل اليسار */
  rows.sort((a, b) => Math.floor(a.i / (PER * 2)) - Math.floor(b.i / (PER * 2)) || (a.i % PER) - (b.i % PER) || b.i - a.i);
  const show = rows.filter(({ x }) => !seen.has(x.label) && seen.add(x.label));
  const pick = (i: number): void => {
    box.current?.closest('dialog')?.close();
    go(i);
  };
  return (
    <Sheet title="وين رايح؟" close={close}>
      <div className="dir" ref={box}>
        <label>
          اسم المحل أو شنو تريد
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="كاشي، قنفات، نخلة" />
        </label>
        <ul>
          {show.map(({ x, i }) => (
            <li key={i}>
              <button type="button" onClick={() => pick(i)}>
                {x.g ? <Pict n={x.g} /> : <Icon n="store" />}
                <b>{x.label}</b>
                <small>{x.sub}</small>
                <span>{i >= PER * 2 ? 'فوگ' : slotSide(i) > 0 ? 'يمين' : 'يسار'}</span>
              </button>
            </li>
          ))}
        </ul>
        {show.length ? null : <p>ماكو محل بهذا الاسم.</p>}
      </div>
    </Sheet>
  );
}
