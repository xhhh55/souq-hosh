'use client';
// مقطع المول: تسع طوابق، بضاعتها واگفة على الرفوف، والمصعد ينقلك بينها
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { still } from '@/lib/base';
import { FLOOR_NAME, floorNo, FLOORS, place, tall, uniq, type Catalog, type Group } from '@/lib/catalog';
import { useMall } from '@/lib/engine';
import type { Offer } from '@/lib/types';
import { Bi, Pic, Plus, Price } from './bits';
import { Icon, Pict } from './Icon';

/** عشر قطع: قطع الواجهة أول، وبعدها من كل قسم بالدور حتى ما يغلب قسم واحد */
function pick(cat: Catalog, g: Group): Offer[] {
  const l = uniq(
    cat,
    cat.items.filter((x) => g.l.includes(x.d)),
  );
  const by = g.l.map((d) => l.filter((x) => x.d === d));
  const turn = Array.from({ length: 12 }, (_, i) => by.map((b) => b[i])).flat();
  const seen = new Set<string>();
  return [...g.c.map((im) => l.find((x) => x.im === im)), ...turn]
    .filter((x): x is Offer => {
      const k = x?.im ?? x?.id;
      if (!x || !k || seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .slice(0, 10);
}

function Floor({ g }: { g: Group }) {
  const { cat } = useMall();
  const l = useMemo(() => pick(cat, g), [cat, g]);
  return (
    <section className="floor" id={`f-${g.k}`} data-f={g.f} data-k={g.k} aria-labelledby={`h-${g.k}`}>
      <header>
        <i>{floorNo(g.f)}</i>
        <Pict n={g.k} />
        <h3 id={`h-${g.k}`}>
          <Link href={`/market/?g=${g.k}`}>{g.n}</Link>
        </h3>
      </header>
      <ul className="shelf" tabIndex={0} aria-label={`رف ${g.n}`}>
        {l.map((x) => (
          <li key={x.id}>
            <Link className={x.ph ? 'on ph' : 'on'} data-p={place(x)} style={{ '--h': tall(x) } as React.CSSProperties} href={`/product/?id=${x.id}`} tabIndex={-1} aria-hidden="true">
              <Pic x={x} />
            </Link>
            <div className="tag">
              <Link href={`/product/?id=${x.id}`}>{x.n}</Link>
              <Price n={x.p} u={x.u} tag />
              <Plus x={x} />
            </div>
          </li>
        ))}
        <li className="all">
          <Link href={`/market/?g=${g.k}`}>
            <Icon n="next" />
            كل {g.n}
          </Link>
        </li>
      </ul>
    </section>
  );
}

export function Floors() {
  const [at, setAt] = useState(FLOORS[0]!.k);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const io = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) setAt((e.target as HTMLElement).dataset.k ?? '');
    }, { rootMargin: '-44% 0px -55%' });
    root.current?.querySelectorAll('.floor').forEach((f) => io.observe(f));
    return () => io.disconnect();
  }, []);
  const now = FLOORS.find((g) => g.k === at) ?? FLOORS[0]!;
  return (
    <section className="mall" aria-labelledby="fl">
      <header className="hd">
        <Bi en="Floors" h={2} id="fl">
          طوابق المول
        </Bi>
        <p>مرتبة مثل شغل البيت: التأسيس بالأرضي، والأثاث فوق، والحديقة على السطح.</p>
      </header>
      <div className="tower" ref={root}>
        <div>
          {FLOORS.map((g) => (
            <Floor key={g.k} g={g} />
          ))}
        </div>
        <nav className="lift" aria-label="المصعد">
          <div>
            <p aria-hidden="true">
              <b key={now.f}>{floorNo(now.f)}</b>
            </p>
            {FLOORS.map((g) => (
              <button
                type="button"
                key={g.k}
                aria-label={`${FLOOR_NAME[g.f]}، ${g.n}`}
                title={g.n}
                aria-current={g.k === at || undefined}
                onClick={() => document.getElementById(`f-${g.k}`)?.scrollIntoView({ behavior: still() ? 'instant' : 'smooth', block: 'start' })}
              >
                {floorNo(g.f)}
              </button>
            ))}
          </div>
        </nav>
      </div>
    </section>
  );
}
