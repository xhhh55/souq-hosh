'use client';
// صفحة الهبوط: الحوش الأبيض. تدخل من البوابة، وبعدها الدخول وإنشاء الحساب
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { asset, still } from '@/lib/base';
import { mall, wasInside } from '@/lib/engine';
import { Auth } from './Auth';
import { Mark, Word } from './Logo';

type Step = 'out' | 'walk' | 'in';
export function Gate() {
  const router = useRouter();
  const [step, setStep] = useState<Step>('out');
  const [src, setSrc] = useState<string>();
  const vid = useRef<HTMLVideoElement>(null);
  const known = useRef(false);

  useEffect(() => {
    known.current = wasInside();
    router.prefetch('/home/');
    if (still() || (navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
    /* الفيديو ينزل بعد ما تكمل الصفحة، حتى ما يثقّلها */
    const load = (): void => setSrc(asset(`vid/walk-${matchMedia('(max-aspect-ratio: 1/1)').matches ? 't' : 'w'}.mp4`));
    if (document.readyState === 'complete') load();
    else addEventListener('load', load, { once: true });
    return () => removeEventListener('load', load);
  }, [router]);

  const inside = (): void => {
    if (known.current || mall().acct?.name) router.push('/home/');
    else setStep('in');
  };
  const enter = (): void => {
    const v = vid.current;
    if (!v || v.readyState < 2) return inside();
    setStep('walk');
    v.play().catch(inside);
  };
  return (
    <main className="gate" data-step={step}>
      <h1 className="vh">ZIRU MALL</h1>
      <picture>
        <source media="(max-aspect-ratio: 1/1)" srcSet={asset('img/h/court-t.webp')} width={1000} height={1900} />
        <img src={asset('img/h/court-w.webp')} width={1920} height={1080} alt="حوش أبيض بعگود ونخيل، وبوابته شعار زيرو الأصفر" fetchPriority="high" />
      </picture>
      {src ? <video ref={vid} src={src} muted playsInline preload="auto" aria-hidden="true" onEnded={inside} onError={() => setSrc(undefined)} /> : null}
      {step === 'in' ? (
        <section className="inside" aria-label="الدخول وإنشاء الحساب">
          <div className="arch">
            <Mark />
            <Word />
            <Auth guest done={() => router.push('/home/')} />
          </div>
        </section>
      ) : (
        <button type="button" className="btn enter" disabled={step === 'walk'} onClick={enter}>
          ادخل المول
        </button>
      )}
    </main>
  );
}
