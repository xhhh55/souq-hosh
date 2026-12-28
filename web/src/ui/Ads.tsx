'use client';
// برنر الإعلانات: فيديو لحد دقيقة، رسوم متحركة، وصور ثابتة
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
  const top = Math.max(...h);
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
  const vid = useRef<HTMLVideoElement>(null);
  const bar = useRef<HTMLElement>(null);
  const root = useRef<HTMLElement>(null);
  const seen = useRef(true);
  const a = ads[at % ads.length]!;
  const go = useCallback((n: number) => setAt((v) => (v + n + ads.length) % ads.length), [ads.length]);

  useEffect(() => {
    if (still()) setOn(false);
    const io = new IntersectionObserver(([e]) => (seen.current = !!e?.isIntersecting), { threshold: 0.25 });
    if (root.current) io.observe(root.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    let t = 0;
    let raf = 0;
    let last = performance.now();
    const v = vid.current;
    if (v) v.currentTime = 0;
    const tick = (now: number): void => {
      const run = on && seen.current && !document.hidden;
      let p = 0;
      if (v) {
        if (run && v.paused && !v.ended) v.play().catch(() => undefined);
        if (!run && !v.paused) v.pause();
        /* الإعلان يوگف على الدقيقة حتى لو الفيديو أطول */
        const len = Math.min(MAX_AD, v.duration || MAX_AD);
        p = v.currentTime / len;
        if (v.ended || v.currentTime >= len) return go(1);
      } else {
        if (run) t += (now - last) / 1000;
        p = t / STILL_AD;
        if (t >= STILL_AD) return go(1);
      }
      last = now;
      bar.current?.style.setProperty('--p', String(p));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [at, on, go, a.id]);

  return (
    <section className="ads" ref={root} aria-roledescription="عارض" aria-label="إعلانات المول">
      <div className="stage" key={a.id} data-kind={a.kind}>
        {a.kind === 'video' && a.src ? (
          <video ref={vid} src={a.src} poster={a.poster} muted playsInline preload="auto" onError={() => go(1)} aria-label={a.title} />
        ) : a.kind === 'image' && a.src ? (
          <img src={a.src} alt={a.title} width={1920} height={1080} />
        ) : (
          <Motion a={a} />
        )}
        <Go className="hit" href={a.href} tabIndex={-1} aria-hidden="true" />
      </div>
      <div className="adbar">
        <div className="adt">
          <h2>{a.title}</h2>
          {a.shop ? <p>إعلان من {a.shop}</p> : null}
        </div>
        <Go className="btn y" href={a.href}>
          {a.cta}
        </Go>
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
