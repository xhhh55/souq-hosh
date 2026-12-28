'use client';
// دليل المول: خمس بوابات بشكل قوس الشعار
import Link from 'next/link';
import { asset } from '@/lib/base';

const DOORS: { en: string; ar: string; t: string; href: string; im: string; ext?: boolean }[] = [
  { en: 'Market', ar: 'السوق', t: 'المحلات والمنتجات ومقارنة الأسعار والسلة', href: '/market/', im: 'img/r/beit_t.webp' },
  { en: 'Calculator', ar: 'الحاسبة', t: 'الكميات والمساحات وتكاليف التشطيب', href: '/calculator/', im: 'img/r/asas_t.webp' },
  { en: 'Atelier', ar: 'الأتيليه', t: 'الخامات ولوحات التصميم والتنسيق', href: '/atelier/', im: 'img/r/sabugh_t.webp' },
  { en: 'Studio', ar: 'الاستوديو', t: 'صوّر غرفتك وجرّب المنتجات بيها', href: 'studio.html', im: 'img/r/fadi_t.webp', ext: true },
  { en: 'Business', ar: 'للأعمال', t: 'حسابات المحلات والمخزون والطلبات والمبيعات', href: '/business/', im: 'img/r/mahal_t.webp' },
];

export const Directory = () => (
  <section className="dir" aria-labelledby="dr">
    <h2 id="dr">وين تريد تروح؟</h2>
    <div className="doors">
      {DOORS.map((d) => {
        const body = (
          <>
            <span className="dim">
              <img src={asset(d.im)} width={960} height={1440} alt="" loading="lazy" />
            </span>
            <span className="dn">
              <span lang="en" dir="ltr">
                {d.en}
              </span>
              <b>{d.ar}</b>
              <small>{d.t}</small>
            </span>
          </>
        );
        return d.ext ? (
          <a key={d.en} href={asset(d.href)}>
            {body}
          </a>
        ) : (
          <Link key={d.en} href={d.href}>
            {body}
          </Link>
        );
      })}
    </div>
  </section>
);
