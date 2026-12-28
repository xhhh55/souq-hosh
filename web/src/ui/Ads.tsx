'use client';
// شاشة المول: فيديو لحد دقيقة، رسوم متحركة، وصور ثابتة
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState, type ComponentProps } from 'react';
import { MAX_AD, STILL_AD } from '@/lib/ads';
import { asset, still } from '@/lib/base';
import { height } from '@/lib/catalog';
import { useMall } from '@/lib/engine';
import type { Ad } from '@/lib/types';
import { Pic } from './bits';
import { Icon } from './Icon';
import { Mark } from './Logo';

/** الاستوديو صفحة برّا التطبيق، فرابطه عادي */
const Go = ({ href, ...p }: { href: string } & Omit<ComponentProps<'a'>, 'href'>) => (href.endsWith('.html') ? <a href={asset(href)} {...p} /> : <Link href={href} {...p} />);

/** قطع حقيقية تتجمع قدام الشعار */
function Motion({ a }: { a: Ad }) {
  const h = a.pieces.map((im) => height({ id: '', n: '', d: 'cafe', p: 0, u: '', im, ph: null }) ?? 90);
  const top = Math.max(1, ...h);
  return (
    <div className="motion" aria-hidden="true">
      <Mark />
      {a.pieces.map((im, i) => (
        <span key={im} style={{ '--i': i, '--h': Math.max(0.34, h[i]! / top) } as React.CSSProperties}>
          <Pic x={{ im, ph: null }} big eager />
        </span>
      ))}
    </div>
  );
}

export function Ads() {
  const { ads } = useMall();
  const [at, setAt] = useState(0);
  const [on, setOn] = useState(true);
  /** الفيديو ينشاف بس بعد ما تمشي لقطاته. لحد هذاك الوقت الصورة هي اللي تنشاف */
  const [live, setLive] = useState(false);
  const [film, setFilm] = useState(false);
  const vid = useRef<HTMLVideoElement>(null);
  const bar = useRef<HTMLElement>(null);
  const root = useRef<HTMLElement>(null);
  const seen = useRef(true);
  const a = ads[at % ads.length]!;
  const go = useCallback((n: number) => setAt((v) => (v + n + ads.length) % ads.length), [ads.length]);

  useEffect(() => {
    if (still()) setOn(false);
    else setFilm(!(navigator as { connection?: { saveData?: boolean } }).connection?.saveData);
    const io = new IntersectionObserver(([e]) => (seen.current = !!e?.isIntersecting), { threshold: 0.25 });
    if (root.current) io.observe(root.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    let t = 0;
    let raf = 0;
    let last = performance.now();
    /* الآيفون بوضع توفير الطاقة يرفض التشغيل وحده: نطلبه مرة، وإذا رفض تبقى الصورة بوقتها */
    let can = true;
    let asked = false;
    setLive(false);
    const v = vid.current;
    const tick = (now: number): void => {
      const run = on && seen.current && !document.hidden;
      let p = 0;
      if (v && can && run && v.paused && !v.ended && !asked) {
        asked = true;
        v.play().then(
          () => (asked = false),
          (e: unknown) => {
            asked = false;
            if ((e as DOMException).name !== 'AbortError') can = false;
          },
        );
      }
      if (v && !run && !v.paused) v.pause();
      if (v && can && v.currentTime > 0) {
        if (v.readyState > 1) setLive(true);
        /* الإعلان يوگف على الدقيقة حتى لو الفيديو أطول */
        const len = Math.min(MAX_AD, v.duration || MAX_AD);
        p = v.currentTime / len;
        if (v.ended || v.currentTime >= len) return go(1);
      } else {
        if (run) t += (now - last) / 1000;
        p = v && can ? 0 : t / STILL_AD;
        if (t >= STILL_AD) return go(1);
      }
      last = now;
      bar.current?.style.setProperty('--p', String(p));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [at, on, go, a.id, film]);

  const pic = a.kind === 'image' ? a.src : a.kind === 'video' ? a.poster : null;
  return (
    <section className="ads" ref={root} aria-roledescription="عارض" aria-label="إعلانات المول">
      <div className="screen" key={a.id} data-kind={a.kind}>
        {pic ? <img src={pic} alt={a.title} width={1440} height={810} fetchPriority={at ? 'auto' : 'high'} /> : <Motion a={a} />}
        {a.kind === 'video' && a.src && film ? <video ref={vid} src={a.src} data-live={live || undefined} muted playsInline preload="auto" aria-hidden="true" tabIndex={-1} /> : null}
        <Go className="hit" href={a.href} tabIndex={-1} aria-hidden="true" />
      </div>
      <div className="adt">
        <div key={a.id}>
          <h2>{a.title}</h2>
          {a.shop ? <p>إعلان من {a.shop}</p> : null}
          <Go className="btn y big" href={a.href}>
            {a.cta}
          </Go>
        </div>
        <div className="adc">
          {ads.map((x, i) => (
            <button type="button" key={x.id} aria-label={`إعلان ${i + 1}: ${x.title}`} aria-current={i === at % ads.length || undefined} onClick={() => setAt(i)}>
              <i ref={i === at % ads.length ? bar : undefined} />
            </button>
          ))}
          <button type="button" className="pp" aria-label={on ? 'وقّف الإعلانات' : 'شغّل الإعلانات'} onClick={() => setOn(!on)}>
            <Icon n={on ? 'pause' : 'play'} />
          </button>
        </div>
      </div>
    </section>
  );
}
