'use client';
// إطار الموقع: الشريط، القائمة، التذييل، وتبويبات الموبايل
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Suspense, useEffect, useState, type ReactNode } from 'react';
import { asset } from '@/lib/base';
import { lines, start, useMall, useToast } from '@/lib/engine';
import { Board } from './bits';
import { Icon, type IconName } from './Icon';
import { Mark, Word } from './Logo';
import { Finder, openFind, Seek } from './Search';

const NAV: [string, string][] = [
  ['/market/', 'السوق'],
  ['/stores/', 'المحلات'],
  ['/walk/', 'امشي بالمول'],
];
const TOOLS: [string, string][] = [
  ['/calculator/', 'الحاسبة'],
  ['/atelier/', 'الأتيليه'],
  ['/business/', 'للأعمال'],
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

/** الشريط شفاف فوگ شاشة الإعلانات، ويصير أبيض أول ما تنزل */
function useOver(path: string): boolean {
  const [over, setOver] = useState(true);
  useEffect(() => {
    const on = (): void => setOver(scrollY < 24);
    on();
    addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, []);
  return path === '/home/' && over;
}

function Header({ path }: { path: string }) {
  const { acct, notes, home } = useMall();
  const [menu, setMenu] = useState(false);
  const over = useOver(path);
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
      <header className="top" data-over={(over && !menu) || undefined}>
        <Link className="brand" href="/home/" aria-label="ZIRU MALL، الرئيسية">
          <Mark />
          <Word />
        </Link>
        <nav className="nav" aria-label="أقسام المول">
          {NAV.map(link)}
          <a href={asset('studio.html')}>الاستوديو</a>
          {TOOLS.map(link)}
        </nav>
        <Seek />
        <div className="acts">
          <button type="button" className="ico seek1" aria-label="بحث" aria-haspopup="dialog" onClick={() => openFind()}>
            <Icon n="find" />
          </button>
          <Link className="ico me" href="/account/" aria-label={acct ? 'حسابي' : 'دخول'} data-dot={notes.some((x) => !x.read) || undefined}>
            <Icon n="me" />
            {acct?.name ? <span>{acct.name.split(' ')[0]}</span> : null}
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
          <div className="names">
            {NAV.map(link)}
            <a href={asset('studio.html')}>الاستوديو</a>
            {TOOLS.map(link)}
            {link(['/orders/', 'طلباتي'])}
          </div>
          <Board />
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
/** جزيرة سودة عايمة: المختار بس ينكتب اسمه */
function Dock({ path }: { path: string }) {
  const { home } = useMall();
  const n = lines(home).length;
  return (
    <nav className="dock" aria-label="تنقل سريع">
      {DOCK.map(([h, t, i]) => (
        <Link key={h} href={h} aria-label={i === 'cart' && n ? `${t}، ${n}` : t} aria-current={path === h ? 'page' : undefined}>
          <Icon n={i} />
          <span>{t}</span>
          {i === 'cart' && n ? <b key={n}>{n}</b> : null}
        </Link>
      ))}
    </nav>
  );
}

const Footer = () => (
  <footer className="foot">
    <nav aria-label="تسوّق">
      <h2>تسوّق</h2>
      <Link href="/market/">السوق</Link>
      <Link href="/stores/">المحلات</Link>
      <Link href="/walk/">امشي بالمول</Link>
    </nav>
    <nav aria-label="جهّز بيتك">
      <h2>جهّز بيتك</h2>
      <a href={asset('studio.html')}>الاستوديو</a>
      <Link href="/calculator/">الحاسبة</Link>
      <Link href="/atelier/">الأتيليه</Link>
    </nav>
    <nav aria-label="حسابك">
      <h2>حسابك</h2>
      <Link href="/orders/">طلباتي</Link>
      <Link href="/account/?t=saved">محفوظاتي</Link>
      <Link href="/business/">افتح محلك بالمول</Link>
    </nav>
    <p>بغداد، العراق. كل الأسعار بالدينار، والدفع نقداً لكل محل من يوصلك طلبه.</p>
    <Word />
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
      <Suspense>
        <Finder />
      </Suspense>
      <ToastBar />
    </>
  );
}
