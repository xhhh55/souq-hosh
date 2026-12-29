'use client';
// إطار الموقع: الشريط، القائمة، التذييل، وتبويبات الموبايل
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Suspense, useEffect, useState, type ReactNode } from 'react';
import { asset } from '@/lib/base';
import { DEPTS, GROUPS } from '@/lib/catalog';
import { lines, start, useMall, useToast } from '@/lib/engine';
import { Icon, type IconName } from './Icon';
import { Mark, Word } from './Logo';
import { Finder, Seek } from './Search';

const NAV: [string, string][] = [
  ['/market/', 'السوق'],
  ['/stores/', 'المحلات'],
  ['/market/?off=1', 'العروض'],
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

/** الأقسام كلها بفروعها: لوحة تحت الشريط بالحاسبة، وصفحة كاملة بالموبايل */
function Menu({ path, shut }: { path: string; shut: () => void }) {
  return (
    <div id="menu" className="menu">
      <nav aria-label="القائمة">
        <div className="names">
          {NAV.map(([h, t]) => (
            <Link key={h} href={h} aria-current={path === h ? 'page' : undefined} onClick={shut}>
              {t}
            </Link>
          ))}
          <a href={asset('studio.html')}>صوّر غرفتك</a>
          <Link href="/orders/" aria-current={path === '/orders/' ? 'page' : undefined} onClick={shut}>
            طلباتي
          </Link>
          <Link href="/business/" aria-current={path === '/business/' ? 'page' : undefined} onClick={shut}>
            افتح محلك
          </Link>
        </div>
        <ul className="tree">
          {GROUPS.map((g) => (
            <li key={g.k}>
              <Link href={`/market/?g=${g.k}`} onClick={shut}>
                <img src={asset(`img/c/${g.k}-s.webp`)} width={420} height={560} alt="" loading="lazy" decoding="async" />
                <b>{g.n}</b>
              </Link>
              <div>
                {g.l.map((d) => (
                  <Link key={d} href={`/market/?d=${d}`} onClick={shut}>
                    {DEPTS[d]}
                  </Link>
                ))}
              </div>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}

function Header({ path }: { path: string }) {
  const { acct, notes, home, fav } = useMall();
  const [menu, setMenu] = useState(false);
  useEffect(() => setMenu(false), [path]);
  useEffect(() => {
    document.documentElement.toggleAttribute('data-menu', menu);
    if (!menu) return;
    const esc = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') setMenu(false);
    };
    addEventListener('keydown', esc);
    return () => removeEventListener('keydown', esc);
  }, [menu]);
  const n = lines(home).length;
  return (
    <>
      <header className="top">
        <Link className="brand" href="/home/" aria-label="ZIRU MALL، الرئيسية">
          <Mark />
          <Word />
        </Link>
        <button type="button" className="burger" aria-expanded={menu} aria-controls="menu" onClick={() => setMenu(!menu)}>
          <Icon n={menu ? 'x' : 'menu'} />
          <span>الأقسام</span>
        </button>
        <Seek />
        <div className="acts">
          <Link className="ico me" href="/account/" aria-label={acct ? 'حسابي' : 'دخول'} data-dot={notes.some((x) => !x.read) || undefined}>
            <Icon n="me" />
            <span>{acct?.name ? acct.name.split(' ')[0] : 'دخول'}</span>
          </Link>
          <Link className="ico hrt" href="/account/?t=saved" aria-label={fav.size ? `المفضلة، ${fav.size}` : 'المفضلة'}>
            <Icon n={fav.size ? 'heart' : 'heart0'} />
            <span>المفضلة</span>
          </Link>
          <Link className="ico bag" href="/cart/" aria-label={n ? `السلة، ${n}` : 'السلة'}>
            <Icon n="cart" />
            {n ? <b key={n}>{n}</b> : null}
            <span>السلة</span>
          </Link>
        </div>
      </header>
      <nav className="nav" aria-label="أقسام المول">
        {NAV.map(([h, t]) => (
          <Link key={h} href={h} aria-current={path === h ? 'page' : undefined}>
            {t}
          </Link>
        ))}
        <a href={asset('studio.html')}>صوّر غرفتك</a>
        <Link href="/orders/">تابع طلبك</Link>
        <Link href="/business/">افتح محلك</Link>
      </nav>
      {menu ? (
        <>
          <div className="veil" onClick={() => setMenu(false)} />
          <Menu path={path} shut={() => setMenu(false)} />
        </>
      ) : null}
    </>
  );
}

const DOCK: [string, string, IconName][] = [
  ['/home/', 'الرئيسية', 'home'],
  ['/market/', 'الأقسام', 'grid'],
  ['/stores/', 'المحلات', 'store'],
  ['/cart/', 'السلة', 'cart'],
  ['/account/', 'حسابي', 'me'],
];
/** شريط الموبايل: كل شي يم الإبهام، وكل زر مكتوب اسمه */
function Dock({ path }: { path: string }) {
  const { home } = useMall();
  const n = lines(home).length;
  return (
    <nav className="dock" aria-label="تنقل سريع">
      {DOCK.map(([h, t, i]) => (
        <Link key={h} href={h} aria-label={i === 'cart' && n ? `${t}، ${n}` : t} aria-current={path === h ? 'page' : undefined}>
          <i>
            <Icon n={i} />
            {i === 'cart' && n ? <b key={n}>{n}</b> : null}
          </i>
          <span>{t}</span>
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
      <Link href="/market/?off=1">العروض</Link>
    </nav>
    <nav aria-label="جهّز بيتك">
      <h2>جهّز بيتك</h2>
      <Link href="/atelier/">غرف جاهزة</Link>
      <Link href="/calculator/">الحاسبة</Link>
      <a href={asset('studio.html')}>صوّر غرفتك</a>
    </nav>
    <nav aria-label="حسابك">
      <h2>حسابك</h2>
      <Link href="/orders/">طلباتي</Link>
      <Link href="/account/?t=saved">المفضلة</Link>
      <Link href="/business/">افتح محلك بالمول</Link>
    </nav>
    <p>بغداد، العراق. كل الأسعار بالدينار، والدفع نقداً لكل محل من يوصلك طلبه.</p>
    <Word />
  </footer>
);

/** صفحات بيها شريط شراء خاص، فالتبويبات تنزل عنها */
const BUY = ['/product/', '/checkout/'];

/** ذاكرة الموقع: تتسجل بعد ما تخلص الصفحة، حتى ما تزاحم أول تحميل */
function keep(): void {
  if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;
  const go = (): void => void navigator.serviceWorker.register(asset('sw.js'), { scope: asset('') }).catch((e: unknown) => console.warn(e));
  if (document.readyState === 'complete') go();
  else addEventListener('load', go, { once: true });
}

export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  useEffect(start, []);
  useEffect(keep, []);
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
