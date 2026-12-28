// أدوات المول: ثلاث بلاطات كبيرة
import Link from 'next/link';
import { Icon } from './Icon';

const L: { k: string; ar: string; t: string; href: string }[] = [
  { k: 'water', ar: 'الحاسبة', t: 'اكتب قياس الغرفة، تطلعلك الكميات وكلفتها من محلات المول.', href: '/calculator/' },
  { k: 'home', ar: 'الأتيليه', t: 'اجمع الخامات والقطع على لوحة وحدة، وشوفهن سوا.', href: '/atelier/' },
  { k: 'pro', ar: 'عندك محل؟', t: 'واجهة باسمك بالمول، ولوحة لطلباتك ومخزونك ومبيعاتك.', href: '/business/' },
];

export const Services = () => (
  <section className="ways" aria-label="أدوات المول">
    {L.map((d) => (
      <Link key={d.k} href={d.href} data-g={d.k}>
        <h2>{d.ar}</h2>
        <p>{d.t}</p>
        <i>
          <Icon n="next" />
        </i>
      </Link>
    ))}
  </section>
);
