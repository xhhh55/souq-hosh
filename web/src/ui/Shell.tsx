'use client';
// إطار الموقع: الشريط الأسود، قائمة المول، التذييل، وشريط الموبايل الزجاجي
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { asset } from '@/lib/base';
import { GROUPS } from '@/lib/catalog';
import { lines, start, useMall, useToast } from '@/lib/engine';
import { Icon, type IconName } from './Icon';
import { Mark, Word } from './Logo';

export const NAV: [string, string][] = [
  ['/market/', 'السوق'],
  ['/stores/', 'المحلات'],
  ['/atelier/', 'الأتيليه'],
  ['/calculator/', 'الحاسبة'],
];

function ToastBar() {
  const t = useToast();
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!t) return;
    setOn(true);
    const h = setTimeout(() => setOn(false), t.act ? 5000 : 2600);
    return () => clearTimeout(h);
  }, [t]);
  return (
    <div className="toast" role="status" data-on={on || undefined}>
      {t ? <span>{t.text}</span> : null}
      {t?.act ? (
        <button
          type="button"
          onClick={() => {
            setOn(false);
            t.act?.run();
          }}
        >
          {t.act.label}
        </button>
      ) : null}
    </div>
  );
}

function Header({ path }: { path: string }) {
  const { acct, notes, home } = useMall();
  const [menu, setMenu] = useState(false);
  useEffect(() => setMenu(false), [path]);
  useEffect(() => {
    document.documentElement.toggleAttribute('data-menu', menu);
    const esc = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') setMenu(false);
    };
    addEventListener('keydown', esc);
    return () => removeEventListener('keydown', esc);
  }, [menu]);
  const n = lines(home).length;
  const link = ([h, t]: [string, string]) => (
    <Link key={h} href={h} aria-current={path === h ? 'page' : undefined}>
      {t}
    </Link>
  );
  return (
    <>
      <header className="top">
        <Link className="brand" href="/home/" aria-label="ZIRU MALL، الرئيسية">
          <Mark />
          <Word />
        </Link>
        <nav className="nav" aria-label="أقسام المول">
          {NAV.map(link)}
          <a href={asset('studio.html')}>الاستوديو</a>
          {link(['/business/', 'للأعمال'])}
        </nav>
        <div className="acts">
          <Link className="ico" href="/market/?find=1" aria-label="بحث">
            <Icon n="find" />
          </Link>
          <Link className="ico me" href="/account/" aria-label={acct ? 'حسابي' : 'دخول'} data-dot={notes.some((x) => !x.read) || undefined}>
            <Icon n="me" />
            <span>{acct?.name ? acct.name.split(' ')[0] : 'دخول'}</span>
          </Link>
          <Link className="ico bag" href="/cart/" aria-label={n ? `السلة، ${n}` : 'السلة'}>
            <Icon n="cart" />
            {n ? <b>{n}</b> : null}
          </Link>
          <button type="button" className="ico burger" aria-expanded={menu} aria-controls="menu" aria-label="القائمة" onClick={() => setMenu(!menu)}>
            <Icon n={menu ? 'x' : 'menu'} />
          </button>
        </div>
      </header>
      <div id="menu" className="menu" hidden={!menu}>
        <nav aria-label="القائمة">
          <div>
            {NAV.map(link)}
            <a href={asset('studio.html')}>الاستوديو</a>
            {link(['/business/', 'للأعمال'])}
          </div>
          <ul>
            {GROUPS.map((g) => (
              <li key={g.k}>
                <Link href={`/market/?g=${g.k}`}>{g.n}</Link>
              </li>
            ))}
            <li>
              <Link href="/orders/">طلباتي</Link>
            </li>
          </ul>
        </nav>
      </div>
    </>
  );
}

const DOCK: [string, string, IconName][] = [
  ['/home/', 'المول', 'home'],
  ['/market/', 'السوق', 'grid'],
  ['studio', 'الاستوديو', 'cam'],
  ['/cart/', 'السلة', 'cart'],
  ['/account/', 'حسابي', 'me'],
];
function Dock({ path }: { path: string }) {
  const { home } = useMall();
  const n = lines(home).length;
  return (
    <nav className="dock" aria-label="تنقل سريع">
      {DOCK.map(([h, t, i]) => {
        const body = (
          <>
            <Icon n={i} />
            <span>{t}</span>
            {i === 'cart' && n ? <b>{n}</b> : null}
          </>
        );
        return h === 'studio' ? (
          <a key={h} href={asset('studio.html')}>
            {body}
          </a>
        ) : (
          <Link key={h} href={h} aria-current={path === h ? 'page' : undefined}>
            {body}
          </Link>
        );
      })}
    </nav>
  );
}

const Footer = () => (
  <footer className="foot">
    <Mark className="fm" />
    <div className="fin">
      <Word />
      <nav aria-label="المول">
        <h2>المول</h2>
        <Link href="/market/">السوق</Link>
        <Link href="/stores/">المحلات</Link>
        <Link href="/calculator/">الحاسبة</Link>
        <Link href="/atelier/">الأتيليه</Link>
        <a href={asset('studio.html')}>الاستوديو</a>
      </nav>
      <nav aria-label="حسابك">
        <h2>حسابك</h2>
        <Link href="/orders/">طلباتي</Link>
        <Link href="/account/">بياناتي</Link>
        <Link href="/account/?t=saved">محفوظاتي</Link>
      </nav>
      <nav aria-label="للأعمال">
        <h2>للأعمال</h2>
        <Link href="/business/">افتح محلك بالمول</Link>
      </nav>
      <p>بغداد، العراق. كل الأسعار بالدينار، والدفع نقداً لكل محل من يوصلك طلبه.</p>
    </div>
  </footer>
);

export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  useEffect(start, []);
  if (path === '/') return <>{children}</>;
  return (
    <>
      <a className="skip" href="#main">
        للمحتوى
      </a>
      <Header path={path} />
      <main id="main">{children}</main>
      <Footer />
      <Dock path={path} />
      <ToastBar />
    </>
  );
}
