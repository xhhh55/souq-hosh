// الشارع يعتم وينور حسب ساعة بغداد، والزر يقلبه بإيد الزائر
import { useSyncExternalStore } from 'react';

/** بغداد ثابتة على توقيت +3 طول السنة: ليل من السادسة العصر للسادسة الصبح */
export const dark = (now = Date.now()): boolean => {
  const h = (Math.floor(now / 36e5) + 3) % 24;
  return h >= 18 || h < 6;
};
let pick: boolean | null = null;
const L = new Set<() => void>();
const sub = (f: () => void): (() => void) => {
  L.add(f);
  const t = window.setInterval(f, 60_000);
  return () => {
    L.delete(f);
    window.clearInterval(t);
  };
};
export const flipNight = (): void => {
  pick = !(pick ?? dark());
  for (const f of L) f();
};
/** `null` قبل ما تشتغل الصفحة: الساعة ما تنعرف وقت البناء */
export const useNight = (): boolean | null =>
  useSyncExternalStore<boolean | null>(
    sub,
    () => pick ?? dark(),
    () => null,
  );
