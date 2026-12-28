import type { Ad } from './types';
import { asset } from './base';

/** أطول إعلان فيديو: دقيقة وحدة */
export const MAX_AD = 60;
/** الصورة والحركة تبقى هذا الوقت قبل ما يجي اللي بعدها */
export const STILL_AD = 7;

/** صورة قسم بمقاسين */
const scene = (k: string): { src: string; tall: string } => ({ src: asset(`img/c/${k}-w.webp`), tall: asset(`img/c/${k}-t.webp`) });

/** إعلانات المول نفسه: فيديو، حركة، وصورة ثابتة. إعلانات المحلات تجي من لوحة الإدارة وتنعرض قبلها */
export const HOUSE_ADS: Ad[] = [
  {
    id: 'zero',
    kind: 'video',
    title: 'بيتك كامل، من\u00a0مكان\u00a0واحد',
    href: '/market/',
    cta: 'افتح السوق',
    src: asset('vid/sun-w.mp4'),
    tallSrc: asset('vid/sun-t.mp4'),
    poster: scene('zero').src,
    tall: scene('zero').tall,
    ink: 'k',
    pieces: [],
  },
  { id: 'home', kind: 'image', title: 'لوّن الصالة بلون واحد', href: '/market/?g=home', cta: 'شوف الأثاث', ...scene('home'), ink: 'w', pieces: [] },
  {
    id: 'walk',
    kind: 'video',
    title: 'امشي بالمول وأنت بمكانك',
    href: '/walk/',
    cta: 'ادخل الصالة',
    src: asset('vid/hall.mp4'),
    poster: asset('vid/hall.webp'),
    pieces: [],
  },
  { id: 'tile', kind: 'image', title: 'مرمر وكاشي وباركيه', href: '/market/?g=surface', cta: 'شوف الأرضيات', ...scene('surface'), ink: 'w', pieces: [] },
  {
    id: 'cafe',
    kind: 'motion',
    title: 'كافيهك جاهز من الماكنة للكرسي',
    href: '/market/?s=cafe',
    cta: 'جهّز كافيهك',
    src: null,
    pieces: ['coffeebar', 'espresso', 'stool4', 'menub'],
    shop: 'محمصة للتجهيزات',
  },
  { id: 'yard', kind: 'image', title: 'الحديقة صارت صالة ثانية', href: '/market/?g=yard', cta: 'شوف الجلسات', ...scene('yard'), ink: 'k', pieces: [] },
];
