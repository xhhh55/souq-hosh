'use client';
// قطعة وحدة تنشاف من كل جهة: صور حقيقية من 24 زاوية، بالسحب أو بالمسطرة
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { asset, still } from '@/lib/base';
import { height, photo } from '@/lib/catalog';
import { useMall } from '@/lib/engine';
import { Bi, Plus, Price } from './bits';

const N = 24;
interface Piece {
  id: string;
  tab: string;
  im: string;
  text: string;
}
const PIECES: Piece[] = [
  { id: 's9p45', tab: 'قنفة', im: 'sofa4', text: 'جلد وقماش على خشب محفور، بثلاث مقاعد ومخادها وياها. قطعة كبيرة، فقيس الحايط قبل ما تطلبها.' },
  { id: 's15p5', tab: 'كرسي حلاقة', im: 'barber2', text: 'كلاسيك منجّد أسود وأطرافه ذهبية، بمسند راس ومسند قدم. الكرسي نفسه يصير ديكور المحل.' },
  { id: 's3p18', tab: 'ثريا', im: 'chand2', text: 'ثريا شمعات بأذرع محفورة. تنزل 85 سم من السقف، فتناسب الصالات والمداخل العالية.' },
  { id: 's6p4', tab: 'مطبخ', im: 'kitchen', text: 'أكريليك أخضر بلا مسكات، وسطح فاتح ينظف بمسحة. السعر للمتر الطولي، فقيس حايطك أول.' },
  { id: 's6p0', tab: 'باب', im: 'door', text: 'باب غرف داخلي وياه الچرچوبة، وسطحه ينصبغ بأي لون. قيس الفتحة من ثلاث أماكن وخذ أصغر رقم.' },
];
const frame = (im: string, i: number): string => asset(`img/t/${im}_${String(i).padStart(2, '0')}.webp`);

export function Spin() {
  const { cat } = useMall();
  const [k, setK] = useState(0);
  const [at, setAt] = useState(N / 2);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(0);
  const root = useRef<HTMLElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const pics = useRef<HTMLImageElement[]>([]);
  const grab = useRef<number | null>(null);
  const touched = useRef(false);
  const s = PIECES[k]!;
  const x = cat.byId.get(s.id);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e?.isIntersecting && setNear(true), { rootMargin: '1200px' });
    if (root.current) io.observe(root.current);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!near) return;
    let on = true;
    const up = (): void => void (on && setReady((n) => n + 1));
    /* الزاوية الوسطى أول، والباقي بعدها */
    const order = Array.from({ length: N }, (_, i) => i).sort((a, b) => Math.abs(a - N / 2) - Math.abs(b - N / 2));
    pics.current = [];
    for (const i of order) {
      const im = new Image();
      im.onload = up;
      /* إذا ما وصلت صور الدوران، صورة المنتج تاخذ مكانها */
      if (i === N / 2)
        im.onerror = () => {
          const f = new Image();
          f.onload = up;
          f.src = photo({ im: s.im });
          pics.current[i] = f;
        };
      im.src = frame(s.im, i);
      pics.current[i] = im;
    }
    return () => {
      on = false;
    };
  }, [near, s.im]);

  /* لفة وحدة هادية أول ما توصل الصور، وتوگف. أي لمسة توقّفها */
  useEffect(() => {
    if (ready < N || touched.current || still()) return;
    const t0 = performance.now();
    let raf = requestAnimationFrame(function run(t) {
      const p = Math.min(1, (t - t0) / 2600);
      if (touched.current) return;
      setAt(N / 2 + Math.round(Math.sin(p * Math.PI * 2) * (N / 2 - 1)));
      if (p < 1) raf = requestAnimationFrame(run);
      else touched.current = true;
    });
    return () => cancelAnimationFrame(raf);
  }, [ready]);

  useEffect(() => {
    const c = cv.current;
    if (!c) return;
    let best: HTMLImageElement | undefined;
    for (let d = 0; d < N && !best; d++) best = [pics.current[at - d], pics.current[at + d]].find((p) => p?.complete && p.naturalWidth > 0);
    if (!best) return;
    if (c.width !== best.naturalWidth || c.height !== best.naturalHeight) {
      c.width = best.naturalWidth;
      c.height = best.naturalHeight;
    }
    const g = c.getContext('2d');
    g?.clearRect(0, 0, c.width, c.height);
    g?.drawImage(best, 0, 0);
  }, [at, ready, k]);

  const turn = useCallback((n: number) => {
    touched.current = true;
    setAt(Math.max(0, Math.min(N - 1, n)));
  }, []);
  const h = x ? height(x) : null;
  return (
    <section className="spin" ref={root} aria-labelledby="sp">
      <div
        className="turn"
        onPointerDown={(e) => {
          grab.current = e.clientX - at * 14;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => grab.current !== null && turn(Math.round((e.clientX - grab.current) / 14))}
        onPointerUp={() => (grab.current = null)}
        onPointerCancel={() => (grab.current = null)}
      >
        <canvas ref={cv} width={760} height={760} data-hang={s.im === 'chand2' || undefined} aria-hidden="true" />
      </div>
      <div className="side">
        <Bi en="All around" h={2} id="sp">
          شوفها من كل جهة
        </Bi>
        <div className="line" role="group" aria-label="اختار قطعة">
          {PIECES.map((p, i) => (
            <button
              type="button"
              key={p.id}
              aria-pressed={i === k}
              onClick={() => {
                touched.current = true;
                setAt(N / 2);
                setK(i);
              }}
            >
              {p.tab}
            </button>
          ))}
        </div>
        {x ? (
          <div className="say" key={s.id}>
            <h3>
              <Link href={`/product/?id=${x.id}`}>{x.n}</Link>
            </h3>
            <p>{s.text}</p>
            <small>
              {x.shop.name}
              {h ? `، ارتفاعها ${h} سم` : ''}
            </small>
            <div className="pay">
              <Price n={x.p} u={x.u} tag />
              <Plus x={x} />
            </div>
          </div>
        ) : null}
        <label className="dial">
          دوّرها
          <input type="range" dir="ltr" min={0} max={N - 1} value={at} onChange={(e) => turn(+e.target.value)} />
        </label>
      </div>
    </section>
  );
}
