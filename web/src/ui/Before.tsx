'use client';
// الاستوديو بلقطتين من نفس الكاميرا: البيت هيكل، والبيت كامل. الفاصل ينسحب
import { useRef, useState } from 'react';
import { asset } from '@/lib/base';

export function Before() {
  const [v, setV] = useState(50);
  const box = useRef<HTMLDivElement>(null);
  return (
    <section className="ba" aria-labelledby="ba">
      <header className="hd">
        <h2 id="ba">شوف بيتك قبل ما تشتري</h2>
        <div>
          <p>صوّر غرفتك مثل ما هي، وبدّل أرضيتها وصبغها، ونزّل بيها الأثاث بمقاسه.</p>
          <a className="btn y" href={asset('studio.html')}>
            صوّر غرفتك
          </a>
        </div>
      </header>
      <div className="duoimg" ref={box} style={{ '--v': `${v}%` } as React.CSSProperties}>
        <img src={asset('img/c/raw-w.webp')} width={1920} height={1080} alt="غرفة هيكل: حايط لبخ وأرضية صب" loading="lazy" decoding="async" />
        <img src={asset('img/c/done-w.webp')} width={1920} height={1080} alt="نفس الغرفة بعد الصبغ والأرضية والأثاث" loading="lazy" decoding="async" />
        <input type="range" dir="ltr" min={0} max={100} value={v} aria-label="قبل وبعد" onChange={(e) => setV(+e.target.value)} />
        <i aria-hidden="true" />
      </div>
    </section>
  );
}
