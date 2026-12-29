'use client';
import Link from 'next/link';
import { useCallback, useRef, useState, type CSSProperties } from 'react';
import { still } from '@/lib/base';
import { facade, front, shopKind, signOf } from '@/lib/catalog';
import { useMall } from '@/lib/engine';
import { flipNight, useNight } from '@/lib/night';
import type { Shop } from '@/lib/types';
import { Icon } from './Icon';

/** الاسم الطويل يصغر حتى يبقى جوّا اللافتة، والحرف اللاتيني أعرض من العربي */
const fit = (t: string): number => {
  const wide = (x: string): number => x.length * (/[a-z]/i.test(x) ? 1.35 : 1);
  const n = wide(t);
  return Math.min(1, n > 30 ? 0.56 : n > 22 ? 0.66 : n > 16 ? 0.78 : 1, 10 / Math.max(10, ...t.split(/\s+/).map(wide)));
};

/** البناية: صورتها بالنهار وفوقها صورتها بالليل، والاسم ينكتب على لافتتها بخطها. ما ينزل من النت غير الصورة اللي تنشاف */
export function Building({ k, name, kind, eager, sizes, i = 0 }: { k: string; name: string; kind?: string; eager?: boolean; sizes: string; i?: number }) {
  const night = useNight();
  const [day, setDay] = useState(false);
  const [moon, setMoon] = useState(false);
  /* الصورة ممكن تخلص قبل ما تشتغل الصفحة، فما نعتمد على onLoad وحده */
  const got = useCallback((im: HTMLImageElement | null) => {
    if (im?.complete && im.naturalWidth) setDay(true);
  }, []);
  const { font, ink, lit } = signOf(k);
  const [one, two] = (kind ?? '').split('، ');
  const on = night ? moon : moon && !day;
  const set = (n: boolean): { src: string; srcSet: string; sizes: string } => ({ src: facade(k, n), srcSet: `${facade(k, n, 's')} 450w, ${facade(k, n, 'm')} 680w, ${facade(k, n)} 900w`, sizes });
  return (
    <>
      {/* قبل ما تنعرف الساعة تنتظر، حتى الزائر بالليل ما ينزل شارع كامل بالنهار */}
      {night !== false && !day && !eager ? null : (
        <img key={k} ref={got} {...set(false)} width={900} height={1350} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" onLoad={() => setDay(true)} />
      )}
      {night || moon ? (
        <img key={`${k}n`} className="moon" data-on={on || undefined} {...set(true)} width={900} height={1350} alt="" loading="lazy" decoding="async" onLoad={() => setMoon(true)} />
      ) : null}
      <span className="sign" data-f={font || undefined} data-neon={(lit && on) || undefined} style={{ '--ink': (on && lit) || ink, '--i': i % 6, '--fit': fit(name) } as CSSProperties}>
        <b>{name}</b>
        {kind ? (
          <small>
            {one}
            {two ? <i>، {two}</i> : null}
          </small>
        ) : null}
      </span>
    </>
  );
}

/** محل بالشارع، وبابه رابط */
export function Front({ s, i, eager, sizes }: { s: Shop; i: number; eager?: boolean; sizes: string }) {
  const { cat } = useMall();
  return (
    <Link className="front" href={`/store/?id=${s.id}`} style={{ '--i': i % 6 } as CSSProperties}>
      <Building k={front(cat.shops, s)} name={s.name} kind={shopKind(s)} eager={eager} sizes={sizes} i={i} />
    </Link>
  );
}

export function NightButton() {
  const night = useNight();
  return (
    <button type="button" className="btn ngt" onClick={flipNight} aria-label={night ? 'خلي الشارع نهار' : 'خلي الشارع ليل'}>
      <Icon n={night ? 'sun' : 'moon'} />
      {night ? 'نهار' : 'ليل'}
    </button>
  );
}

/** قطعة من الشارع خلف نموذج الدخول، منظر بس */
export function Backdrop() {
  const { cat } = useMall();
  return (
    <div className="bkd" aria-hidden="true">
      {cat.shops.slice(0, 5).map((s, i) => (
        <div className="front" key={s.id} style={{ '--i': i } as CSSProperties}>
          <Building k={front(cat.shops, s)} name={s.name} sizes="(max-width:900px) 34vw, 560px" i={i} />
        </div>
      ))}
    </div>
  );
}

/** المحلات: البنايات متلاصقة مثل شارع حقيقي */
export function Street() {
  const { cat } = useMall();
  const row = useRef<HTMLDivElement>(null);
  const move = (d: number): void => row.current?.scrollBy({ left: d * row.current.clientWidth * 0.8, behavior: still() ? 'instant' : 'smooth' });
  return (
    <section className="stores" aria-labelledby="st">
      <header className="hd">
        <h2 id="st">المحلات</h2>
        <div className="arr">
          <Link className="btn k" href="/stores/">
            كل المحلات
          </Link>
          <NightButton />
          <button type="button" aria-label="قبل" onClick={() => move(1)}>
            <Icon n="next" />
          </button>
          <button type="button" className="flip" aria-label="بعد" onClick={() => move(-1)}>
            <Icon n="next" />
          </button>
        </div>
      </header>
      <div className="street" ref={row} tabIndex={0} role="group" aria-label="واجهات المحلات">
        {cat.shops.map((s, i) => (
          <Front key={s.id} s={s} i={i} eager={i < 3} sizes="(max-width:900px) 76vw, clamp(280px, 27vw, 460px)" />
        ))}
      </div>
    </section>
  );
}
