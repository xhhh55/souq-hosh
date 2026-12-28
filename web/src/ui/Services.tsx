// لوحة الاتجاهات: خدمات المول
import Link from 'next/link';
import { asset } from '@/lib/base';
import { Bi } from './bits';
import { Icon, Pict } from './Icon';

const L: { k: string; en: string; ar: string; t: string; href: string; ext?: boolean }[] = [
  { k: 'studio', en: 'Studio', ar: 'الاستوديو', t: 'صوّر غرفتك، ونزّل بيها الأرضية والأثاث بمقاسهم.', href: 'studio.html', ext: true },
  { k: 'calc', en: 'Calculator', ar: 'الحاسبة', t: 'اكتب قياس الغرفة، تطلعلك الكميات وكلفتها من محلات المول.', href: '/calculator/' },
  { k: 'atelier', en: 'Atelier', ar: 'الأتيليه', t: 'اجمع الخامات والقطع على لوحة وحدة قبل ما تشتري.', href: '/atelier/' },
  { k: 'business', en: 'Business', ar: 'للأعمال', t: 'عندك محل؟ واجهة باسمك، وطلبات ومخزون ومبيعات بمكان واحد.', href: '/business/' },
];

export const Services = () => (
  <section className="ways" aria-labelledby="sv">
    <Bi en="Services" h={2} id="sv">
      خدمات المول
    </Bi>
    <ul>
      {L.map((d) => {
        const body = (
          <>
            <i>
              <Icon n="next" />
            </i>
            <Pict n={d.k} />
            <b>
              {d.ar}
              <span lang="en" dir="ltr">
                {d.en}
              </span>
            </b>
            <small>{d.t}</small>
          </>
        );
        return <li key={d.k}>{d.ext ? <a href={asset(d.href)}>{body}</a> : <Link href={d.href}>{body}</Link>}</li>;
      })}
    </ul>
  </section>
);
