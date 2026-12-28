'use client';
// صفحة الهبوط: بوابة المول الكبيرة. الأبواب تنفتح وتدخل، وبعدها الدخول وإنشاء الحساب
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { asset, still } from '@/lib/base';
import { mall, wasInside } from '@/lib/engine';
import { Auth } from './Auth';
import { Mark, Word } from './Logo';

type Step = 'out' | 'walk' | 'in';
/** ورا البوابة الصالة نفسها. الجهاز اللي يوفّر بالنت أو يوقّف الحركة يروح للرئيسية */
const lean = (): boolean => still() || !!(navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
export function Gate() {
  const router = useRouter();
  const [step, setStep] = useState<Step>('out');
  const [src, setSrc] = useState<string>();
  const vid = useRef<HTMLVideoElement>(null);
  const known = useRef(false);
  const watch = useRef(0);
  /** الفيديو ينشاف بس بعد أول لقطة تتحرك، ولحد هذاك الوقت صورة البوابة هي اللي تنشاف */
  const [live, setLive] = useState(false);

  useEffect(() => {
    known.current = wasInside();
    router.prefetch(lean() ? '/home/' : '/walk/');
    if (lean()) return;
    /* الفيديو ينزل بعد ما تكمل الصفحة، حتى ما يثقّلها */
    const load = (): void => setSrc(asset(`vid/walk-${matchMedia('(max-aspect-ratio: 1/1)').matches ? 't' : 'w'}.mp4`));
    if (document.readyState === 'complete') load();
    else addEventListener('load', load, { once: true });
    return () => {
      removeEventListener('load', load);
      clearInterval(watch.current);
    };
  }, [router]);

  const hall = (): void => router.push(lean() ? '/home/' : '/walk/');
  const inside = (): void => {
    clearInterval(watch.current);
    if (known.current || mall().acct?.name) hall();
    else setStep('in');
  };
  const enter = (): void => {
    const v = vid.current;
    if (!v || v.error) return inside();
    setStep('walk');
    /* الآيفون ما ينزّل الفيديو إلا بعد الضغطة، فننتظره. وإذا علگ 4 ثواني ندخل بدونه */
    let last = 0;
    let idle = 0;
    watch.current = window.setInterval(() => {
      if (v.currentTime !== last) {
        last = v.currentTime;
        idle = 0;
      } else if ((idle += 1) > 15 || v.error) inside();
    }, 250);
    v.play().catch(inside);
  };
  return (
    <main className="gate" data-step={step}>
      <h1 className="vh">ZIRU MALL</h1>
      <picture>
        <source media="(max-aspect-ratio: 1/1)" srcSet={asset('img/h/mall-t.webp')} width={1000} height={1900} />
        <img src={asset('img/h/mall-w.webp')} width={1920} height={1080} alt="بوابة مول كبيرة من الحجر الأبيض، اسمها ZIRU MALL، وأبوابها الزجاج عليها شعار زيرو الأصفر" fetchPriority="high" />
      </picture>
      {src ? (
        <video
          ref={vid}
          src={src}
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          data-live={live || undefined}
          onTimeUpdate={(e) => e.currentTarget.currentTime > 0 && setLive(true)}
          onEnded={inside}
          onError={() => setSrc(undefined)}
        />
      ) : null}
      {step === 'in' ? (
        <section className="inside" aria-label="الدخول وإنشاء الحساب">
          <picture>
            <source media="(max-aspect-ratio: 1/1)" srcSet={asset('img/h/hall-t.webp')} width={640} height={1216} />
            <img src={asset('img/h/hall-w.webp')} width={1280} height={720} alt="" />
          </picture>
          <div className="desk1">
            <header>
              <Mark />
              <Word />
            </header>
            <Auth guest done={hall} />
          </div>
        </section>
      ) : (
        /* رابط حقيقي: إذا انضغط قبل ما يكمل السكربت بالنت الضعيف، يدخل للمول وما يضيع */
        <a
          className="btn enter"
          href={asset('home/')}
          onClick={(e) => {
            e.preventDefault();
            enter();
          }}
        >
          ادخل المول
        </a>
      )}
    </main>
  );
}
