'use client';
// طلب انضمام: صاحب المحل يكتب اسمه ويشوفه على واجهته، ورقمه يوصل لإدارة المول بس
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { phone as readPhone, showPhone, store } from '@/lib/base';
import { GROUPS, lookOf } from '@/lib/catalog';
import { askJoin } from '@/lib/engine';
import { AREAS } from './Auth';
import { Shopfront } from './Services';

const FAIL: Record<string, string> = { many: 'انرسلت طلبات كثيرة من هنا. جرّب بعد ساعة', bad: 'تأكد من المعلومات وأرسلها مرة ثانية' };
const BLANK = { name: '', area: '', phone: '', sells: [] as string[] };
type K = keyof typeof BLANK;

export function Join() {
  const [f, setF] = useState(BLANK);
  const [err, setErr] = useState<Partial<Record<K | 'all', string>>>({});
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<{ name: string; phone: string; sells: string[] } | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const head = useRef<HTMLHeadingElement>(null);
  /* الاسم المكتوب بالرئيسية يجي وياه */
  useEffect(() => {
    const v = store.get('zm_name');
    if (typeof v === 'string') setF((x) => ({ ...x, name: v.slice(0, 40) }));
  }, []);
  useEffect(() => {
    if (sent) head.current?.focus();
  }, [sent]);
  /* الخانة اللي ينكتب بيها ينشال تنبيهها */
  const fine = (k: K): void => setErr(({ [k]: _, all: __, ...rest }) => rest);
  const put = (k: K, v: string): void => {
    setF({ ...f, [k]: v });
    fine(k);
    if (k === 'name') store.set('zm_name', v);
  };
  const flip = (k: string): void => {
    setF({ ...f, sells: f.sells.includes(k) ? f.sells.filter((x) => x !== k) : [...f.sells, k] });
    fine('sells');
  };

  /* آخر قسم اختاره هو اللي يرسم البناية */
  const last = f.sells.at(-1) ?? sent?.sells.at(-1);
  const trade = lookOf(GROUPS.find((g) => g.k === last)?.l[0]);

  const send = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    if (busy) return;
    const p = readPhone(f.phone);
    const name = f.name.trim();
    const area = f.area.trim();
    const bad: typeof err = {
      ...(name.length < 2 && { name: 'اكتب اسم المحل' }),
      ...(area.length < 2 && { area: 'اكتب المنطقة' }),
      ...(!p && { phone: 'الرقم لازم 11 رقم ويبدي بـ07' }),
      ...(!f.sells.length && { sells: 'اختار قسم واحد على الأقل' }),
    };
    setErr(bad);
    const first = Object.keys(bad)[0];
    if (first) {
      form.current?.querySelector<HTMLElement>(first === 'sells' ? '.chips button' : `[name=${first}]`)?.focus();
      return;
    }
    setBusy(true);
    try {
      await askJoin({ name, area, phone: p!, sells: f.sells });
      setSent({ name, phone: p!, sells: f.sells });
    } catch (x) {
      setErr({ all: FAIL[(x as { code?: string }).code ?? ''] ?? 'ما انرسل. تأكد من الاتصال وجرّب مرة ثانية' });
    }
    setBusy(false);
  };

  const field = (k: 'name' | 'area' | 'phone', t: string, extra: React.InputHTMLAttributes<HTMLInputElement>) => (
    <label>
      {t}
      <input name={k} value={f[k]} aria-invalid={!!err[k] || undefined} aria-describedby={err[k] ? `j-${k}` : undefined} onChange={(e) => put(k, e.target.value)} {...extra} />
      {err[k] ? (
        <em id={`j-${k}`} role="alert">
          {err[k]}
        </em>
      ) : null}
    </label>
  );

  return (
    <section className="jn">
      <header>
        <h1>محلك بالمول</h1>
        <p>
          واجهة باسمك بشارع المحلات، وطلباتك توصلك لحسابك. <a href="#login">عندك حساب؟ ادخل</a>
        </p>
      </header>
      <div className="t-mine" aria-hidden="true">
        <Shopfront t={f.name.trim() || sent?.name || 'اسم محلك هنا'} k={trade} sizes="(max-width:900px) 100vw, 50vw" />
      </div>
      {sent ? (
        <div className="sent">
          <h2 ref={head} tabIndex={-1}>
            وصل طلب {sent.name}
          </h2>
          <p>
            إدارة المول تتصل بيك على <bdi dir="ltr">{showPhone(sent.phone)}</bdi>. من تتفقون، ينفتح محلك ويوصلك حساب الدخول.
          </p>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setF({ ...BLANK, phone: sent.phone });
              setSent(null);
            }}
          >
            عندي محل ثاني
          </button>
        </div>
      ) : (
        <form ref={form} onSubmit={(e) => void send(e)} noValidate>
          <div className="fields">
            {field('name', 'اسم المحل', { autoComplete: 'organization', maxLength: 40 })}
            {field('area', 'المنطقة', { list: 'areas3', autoComplete: 'address-level2', maxLength: 40 })}
            <datalist id="areas3">
              {AREAS.map((a) => (
                <option key={a} value={a} />
              ))}
            </datalist>
          </div>
          {field('phone', 'الموبايل', { type: 'tel', inputMode: 'tel', autoComplete: 'tel', dir: 'ltr', maxLength: 20, placeholder: '0770 000 0000' })}
          <fieldset aria-describedby={err.sells ? 'j-sells' : undefined}>
            <legend>شتبيع؟</legend>
            <div className="chips">
              {GROUPS.map((g) => (
                <button type="button" key={g.k} aria-pressed={f.sells.includes(g.k)} onClick={() => flip(g.k)}>
                  {g.n}
                </button>
              ))}
            </div>
            {err.sells ? (
              <em id="j-sells" role="alert">
                {err.sells}
              </em>
            ) : null}
          </fieldset>
          {err.all ? (
            <em className="all" role="alert">
              {err.all}
            </em>
          ) : null}
          <button className="btn y wide" disabled={busy}>
            {busy ? 'ينرسل…' : 'ارسل الطلب'}
          </button>
          <p className="und">رقمك يوصل لإدارة المول بس، وما ينعرض بالموقع.</p>
        </form>
      )}
    </section>
  );
}
