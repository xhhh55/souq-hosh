'use client';
// المشهد المثبّت: كلمة ضخمة، وقدامها القطعة مصوّرة من كل زاوية تدور ويا السكرول أو بالسحب
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { asset, still } from '@/lib/base';
import { height, photo } from '@/lib/catalog';
import { add, useMall } from '@/lib/engine';
import { Price } from './bits';

interface Scene {
  id: string;
  word: string;
  im: string;
  text: string;
  /** أول شي ينتبهله الزبون */
  spec: string;
  href: string;
  /** عرض القطعة نسبة لارتفاعها */
  r: number;
  /** قياس الخط نسبة لعرض الشاشة، حتى كل كلمة تملي نفس العرض */
  f: number;
}
const N = 24;
export const SCENES: Scene[] = [
  { id: 's9p45', word: 'قنفات', im: 'sofa4', text: 'جلد وقماش على خشب محفور، بثلاث مقاعد ومخادها وياها. قطعة كبيرة، فقيس الحايط قبل ما تطلبها.', spec: 'ثلاث مقاعد', href: '/market/?d=decor', r: 2.05, f: 30 },
  { id: 's6p0', word: 'أبواب', im: 'door', text: 'باب غرف داخلي وياه الچرچوبة، وسطحه ينصبغ بأي لون. قيس الفتحة من ثلاث أماكن وخذ أصغر رقم.', spec: 'وياه الچرچوبة', href: '/market/?d=wood', r: 0.5, f: 34 },
  { id: 's3p18', word: 'إنارة', im: 'chand2', text: 'ثريا شمعات بأذرع محفورة. تنزل 85 سم من السقف، فتناسب الصالات والمداخل العالية.', spec: 'للسقوف العالية', href: '/market/?d=light', r: 0.75, f: 36 },
  { id: 's6p4', word: 'مطابخ', im: 'kitchen', text: 'أكريليك أخضر بلا مسكات، وسطح فاتح ينظف بمسحة. السعر للمتر الطولي، فقيس حايطك أول.', spec: 'السعر للمتر الطولي', href: '/market/?d=kitchen', r: 1.02, f: 29 },
  { id: 's15p5', word: 'صالونات', im: 'barber2', text: 'كرسي حلاقة كلاسيك منجّد أسود وأطرافه ذهبية، بمسند راس ومسند قدم. يخلي الكرسي نفسه ديكور المحل.', spec: 'مسند راس وقدم', href: '/market/?d=salon', r: 0.55, f: 22 },
];
const frame = (im: string, i: number): string => asset(`img/t/${im}_${String(i).padStart(2, '0')}.webp`);

function Turn({ s, spin, live }: { s: Scene; spin: number; live: boolean }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const pics = useRef<HTMLImageElement[]>([]);
  const [ready, setReady] = useState(0);
  useEffect(() => {
    if (!live || pics.current.length) return;
    /* الزاوية الوسطى أول، والباقي بعدها */
    const order = Array.from({ length: N }, (_, i) => i).sort((a, b) => Math.abs(a - N / 2) - Math.abs(b - N / 2));
    for (const i of order) {
      const im = new Image();
      im.src = frame(s.im, i);
      im.onload = () => setReady((n) => n + 1);
      /* إذا ما وصلت صور الدوران، صورة المنتج تاخذ مكانها */
      if (i === N / 2)
        im.onerror = () => {
          const f = new Image();
          f.src = photo({ im: s.im });
          f.onload = () => setReady((n) => n + 1);
          pics.current[i] = f;
        };
      pics.current[i] = im;
    }
  }, [live, s.im]);
  useEffect(() => {
    const c = cv.current;
    if (!c) return;
    const want = Math.max(0, Math.min(N - 1, Math.round(spin * (N - 1))));
    let best: HTMLImageElement | undefined;
    for (let d = 0; d < N && !best; d++) best = [pics.current[want - d], pics.current[want + d]].find((p) => p?.complete && p.naturalWidth > 0);
    if (!best) return;
    if (c.width !== best.naturalWidth) {
      c.width = best.naturalWidth;
      c.height = best.naturalHeight;
    }
    const g = c.getContext('2d');
    g?.clearRect(0, 0, c.width, c.height);
    g?.drawImage(best, 0, 0);
  }, [spin, ready]);
  return <canvas ref={cv} width={760} height={760} aria-hidden="true" />;
}

export function BigWord() {
  const { cat } = useMall();
  const root = useRef<HTMLElement>(null);
  const [p, setP] = useState(0);
  const [near, setNear] = useState(false);
  const [drag, setDrag] = useState(0);
  const grab = useRef<number | null>(null);
  const flat = useRef(false);

  const read = useCallback(() => {
    const e = root.current;
    if (!e) return;
    const r = e.getBoundingClientRect();
    if (r.top < innerHeight * 1.5 && r.bottom > -innerHeight) setNear(true);
    const len = r.height - innerHeight;
    setP(Math.max(0, Math.min(SCENES.length - 0.0001, (-r.top / Math.max(1, len)) * SCENES.length)));
  }, []);
  useEffect(() => {
    flat.current = still();
    let raf = 0;
    const on = (): void => {
      raf ||= requestAnimationFrame(() => {
        raf = 0;
        read();
      });
    };
    on();
    addEventListener('scroll', on, { passive: true });
    addEventListener('resize', on);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('scroll', on);
      removeEventListener('resize', on);
    };
  }, [read]);

  const at = Math.floor(p);
  const t = p - at;
  useEffect(() => setDrag(0), [at]);
  const jump = (i: number): void => {
    const e = root.current;
    if (!e) return;
    const len = e.offsetHeight - innerHeight;
    scrollTo({ top: e.getBoundingClientRect().top + scrollY + (len * (i + 0.5)) / SCENES.length, behavior: flat.current ? 'instant' : 'smooth' });
  };
  return (
    <section ref={root} className="big" style={{ '--n': SCENES.length } as React.CSSProperties} aria-label="من كل قسم قطعة">
      <div className="pin">
        {SCENES.map((s, i) => {
          const x = cat.byId.get(s.id);
          const shown = i === at;
          const h = x ? height(x) : null;
          return (
            <div key={s.id} className="scene" data-on={shown || undefined} aria-hidden={!shown} inert={!shown} style={{ '--t': shown ? t : i < at ? 1 : 0, '--r': s.r, '--f': s.f } as React.CSSProperties}>
              <p className="bw" aria-hidden="true">
                {s.word}
              </p>
              <div
                className="obj"
                onPointerDown={(e) => {
                  grab.current = e.clientX;
                  e.currentTarget.setPointerCapture(e.pointerId);
                }}
                onPointerMove={(e) => {
                  if (grab.current === null) return;
                  setDrag((d) => Math.max(-1, Math.min(1, d + (e.clientX - grab.current!) / 420)));
                  grab.current = e.clientX;
                }}
                onPointerUp={() => (grab.current = null)}
                onPointerCancel={() => (grab.current = null)}
              >
                <Turn s={s} live={near && Math.abs(i - at) < 2} spin={Math.max(0, Math.min(1, t + drag))} />
                {s.im === 'chand2' ? null : <i className="shade" />}
              </div>
              {x ? (
                <>
                  <div className="call a">
                    <h3>
                      <Link href={`/product/?id=${x.id}`}>{x.n}</Link>
                    </h3>
                    <p>{s.text}</p>
                  </div>
                  <div className="call b">
                    <span>{s.spec}</span>
                    {h ? <span>ارتفاعها {h} سم</span> : null}
                  </div>
                  <div className="call c">
                    <Link href={`/store/?id=${x.shop.id}`}>{x.shop.name}</Link>
                    <span>{x.shop.area}</span>
                  </div>
                  <div className="buy">
                    <Price n={x.p} u={x.u} />
                    <button type="button" className="btn y" onClick={() => add(x.id)}>
                      أضفها للسلة
                    </button>
                    <Link className="btn o" href={s.href}>
                      كل ال{s.word}
                    </Link>
                  </div>
                </>
              ) : null}
            </div>
          );
        })}
        <ol className="idx">
          {SCENES.map((s, i) => (
            <li key={s.id}>
              <button type="button" aria-current={i === at || undefined} onClick={() => jump(i)}>
                {s.word}
              </button>
            </li>
          ))}
        </ol>
        <p className="tip" aria-hidden="true">
          اسحب القطعة حتى تدور
        </p>
      </div>
    </section>
  );
}
