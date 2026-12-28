import type { Ad } from './types';
import { asset } from './base';

/** أطول إعلان فيديو: دقيقة وحدة */
export const MAX_AD = 60;
/** الصورة والحركة تبقى هذا الوقت قبل ما يجي اللي بعدها */
export const STILL_AD = 7;

/** إعلانات المول نفسه: فيديو، حركة، وصورة ثابتة. إعلانات المحلات تجي من لوحة الإدارة وتنعرض قبلها */
export const HOUSE_ADS: Ad[] = [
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
  {
    id: 'ziru',
    kind: 'video',
    title: 'كل محلات التجهيز بمكان واحد',
    href: '/stores/',
    cta: 'ادخل المحلات',
    src: asset('vid/ziru.mp4'),
    poster: asset('vid/ziru.webp'),
    pieces: [],
  },
  {
    id: 'tile',
    kind: 'video',
    title: 'قاشاني يلبس حمامك',
    href: '/product/?id=s1p9',
    cta: 'شوف القاشاني',
    src: asset('vid/adtile.mp4'),
    poster: asset('vid/adtile.webp'),
    pieces: [],
    shop: 'بيت الكاشي',
  },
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
  {
    id: 'paint',
    kind: 'video',
    title: 'لوّنها بيوم واحد',
    href: '/product/?id=s2p7',
    cta: 'شوف الصبغ',
    src: asset('vid/adpaint.mp4'),
    poster: asset('vid/adpaint.webp'),
    pieces: [],
    shop: 'أصباغ النخبة',
  },
  {
    id: 'hall',
    kind: 'image',
    title: 'صالة كاملة، وكل قطعة بسعرها',
    href: '/market/?s=living',
    cta: 'شوف القطع',
    src: asset('img/r/beit_w.webp'),
    pieces: [],
    shop: 'معرض البيت للأثاث',
  },
];
