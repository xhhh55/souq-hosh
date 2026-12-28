'use client';
// إطار الموقع: الشريط واللافتة المعلّقة، لوحة الطوابق، التذييل، وتبويبات الموبايل
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { asset } from '@/lib/base';
import { lines, start, useMall, useToast } from '@/lib/engine';
import { Board } from './bits';
import { Icon, type IconName } from './Icon';
import { Mark, Word } from './Logo';
import { Search } from './Search';

export const NAV: [string, string][] = [
  ['/walk/', 'امشي بالمول'],
  ['/market/', 'السوق'],
  ['/stores/', 'المحلات'],
  ['/calculator/', 'الحاسبة'],
  ['/atelier/', 'الأتيليه'],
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
        <Search />
        <div className="acts">
          <Link className="ico seek" href="/market/?find=1" aria-label="بحث">
            <Icon n="find" />
          </Link>
          <Link className="ico me" href="/account/" aria-label={acct ? 'حسابي' : 'دخول'} data-dot={notes.some((x) => !x.read) || undefined}>
            <Icon n="me" />
            <span>{acct?.name ? acct.name.split(' ')[0] : 'دخول'}</span>
          </Link>
          <Link className="ico bag" href="/cart/" aria-label={n ? `السلة، ${n}` : 'السلة'}>
            <Icon n="cart" />
            {n ? <b key={n}>{n}</b> : null}
          </Link>
          <button type="button" className="ico burger" aria-expanded={menu} aria-controls="menu" aria-label="القائمة" onClick={() => setMenu(!menu)}>
            <Icon n={menu ? 'x' : 'menu'} />
          </button>
        </div>
      </header>
      <div id="menu" className="menu" hidden={!menu}>
        <nav aria-label="القائمة">
          <Board />
          <div>
            {link(['/walk/', 'امشي بالمول'])}
            {link(['/stores/', 'المحلات'])}
            <a href={asset('studio.html')}>الاستوديو</a>
            {link(['/calculator/', 'الحاسبة'])}
            {link(['/atelier/', 'الأتيليه'])}
            {link(['/orders/', 'طلباتي'])}
            {link(['/business/', 'للأعمال'])}
          </div>
        </nav>
      </div>
    </>
  );
}

const DOCK: [string, string, IconName][] = [
  ['/home/', 'المول', 'home'],
  ['/market/', 'السوق', 'grid'],
  ['/stores/', 'المحلات', 'store'],
  ['/cart/', 'السلة', 'cart'],
  ['/account/', 'حسابي', 'me'],
];
function Dock({ path }: { path: string }) {
  const { home } = useMall();
  const n = lines(home).length;
  return (
    <nav className="dock" aria-label="تنقل سريع">
      {DOCK.map(([h, t, i]) => (
        <Link key={h} href={h} aria-current={path === h ? 'page' : undefined}>
          <i>
            <Icon n={i} />
          </i>
          <span>{t}</span>
          {i === 'cart' && n ? <b key={n}>{n}</b> : null}
        </Link>
      ))}
    </nav>
  );
}

const Footer = () => (
  <footer className="foot">
    <div>
      <Mark />
      <Word />
    </div>
    <nav aria-label="روابط المول">
      <Link href="/market/">السوق</Link>
      <Link href="/stores/">المحلات</Link>
      <a href={asset('studio.html')}>الاستوديو</a>
      <Link href="/calculator/">الحاسبة</Link>
      <Link href="/atelier/">الأتيليه</Link>
      <Link href="/orders/">طلباتي</Link>
      <Link href="/account/?t=saved">محفوظاتي</Link>
      <Link href="/business/">افتح محلك بالمول</Link>
    </nav>
    <p>بغداد، العراق. كل الأسعار بالدينار، والدفع نقداً لكل محل من يوصلك طلبه.</p>
  </footer>
);

/** صفحات بيها شريط شراء خاص، فالتبويبات تنزل عنها */
const BUY = ['/product/', '/checkout/'];

export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  useEffect(start, []);
  const { home } = useMall();
  const buy = BUY.includes(path) || (path === '/cart/' && lines(home).length > 0);
  if (path === '/') return <>{children}</>;
  return (
    <>
      <a className="skip" href="#main">
        للمحتوى
      </a>
      <Header path={path} />
      <main id="main">{children}</main>
      <Footer />
      {buy ? null : <Dock path={path} />}
      <ToastBar />
    </>
  );
}
