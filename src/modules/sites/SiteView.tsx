/** The business's own website, the way ITS customers see it. The same view in the editor, on the open page and on the drawn phone. */
import { useLive } from '@/people';
import { usePhonesOff } from '@/people/phones';
import { useState } from 'react';
import { CalendarCheck, Check, Clock, MapPin, Phone, Star } from 'lucide-react';
import type { FormDef, ID, SitePage } from '@/types';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import { onColor, usd } from '../office/kit';
import { PhotoArt } from './PhotoArt';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const hour = (m: number) => new Date(2026, 0, 4, 0, m).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(':00', '');
/** Stands in the phone field already: the visitor's own number is never asked for. */
export const HERE_PHONE = '(845) 555-0188';

export function FormView({ form, color, small, onSent, preview, send: own }: { form: FormDef; color: string; small?: boolean; onSent?: (contactId: ID) => void; preview?: boolean; /** Where it goes, when it isn't one of his forms. */ send?: (values: Record<ID, string>) => string }) {
  const off = usePhonesOff(), submit = useStore((s) => s.submitForm), send = (id: ID, x: Record<ID, string>) => (own ? own(x) : submit(id, x)), mine = useLive((x) => x.mine), here = useStore((s) => { const his = s.contacts.find((c) => c.id === mine)?.phone; if (his) return his; for (let i = 88; i < 100; i++) { const n = `(845) 555-01${i}`; if (!s.contacts.some((c) => c.phone === n)) return n; } return HERE_PHONE; });
  const isPhone = (name: string) => /phone|cell/i.test(name), first = () => Object.fromEntries(form.fields.filter((f) => isPhone(f.name)).map((f) => [f.id, here]));
  const [v, setV] = useState<Record<ID, string>>(first), [bad, setBad] = useState<ID[]>([]), [sent, setSent] = useState<string | null>(null), [draw, setDraw] = useState(false);
  const put = (id: ID, x: string) => { setV((o) => ({ ...o, [id]: x })); setBad((b) => b.filter((y) => y !== id)); };
  const go = () => {
    const miss = form.fields.filter((f) => f.must && !(v[f.id] ?? '').trim()).map((f) => f.id); setBad(miss); if (miss.length || preview) return;
    const id = send(form.id, v), name = form.fields.find((f) => /name/i.test(f.name)); setSent((name && v[name.id]?.trim().split(/\s+/)[0]) || ''); onSent?.(id);
  };
  const box = 'w-full rounded-lg border bg-white px-3.5 text-[15px] text-ink outline-none placeholder:text-ink-subtle focus:ring-2 focus:ring-black/10';
  if (sent !== null) return (
    <div className="flex flex-col items-center gap-3 rounded-2xl bg-white px-6 py-12 text-center shadow-pop" data-tour="form.thanks">
      <span className="grid h-14 w-14 place-items-center rounded-full" style={{ background: color, color: onColor(color) }}><Check size={28} /></span>
      <p className="text-xl font-semibold text-ink">{sent ? `Thank you, ${sent}!` : 'Thank you!'}</p><p className="max-w-[340px] text-[15px] leading-6 text-ink-muted">{form.thanks.replace(/^thank you!?\s*/i, '')}</p>
      <button type="button" onClick={() => { setSent(null); setV(first()); }} className="mt-2 text-sm font-medium text-ink-gray underline underline-offset-4">Fill it in again</button>
    </div>
  );
  return (
    <form data-tour="form.fill" data-id={form.id} onSubmit={(e) => { e.preventDefault(); go(); }} className="space-y-4 rounded-2xl bg-white p-5 text-left shadow-pop sm:p-6">
      {form.fields.map((f) => {
        const line = bad.includes(f.id) ? 'border-bad' : 'border-line-strong', val = v[f.id] ?? '', few = f.type === 'choice' && (f.options?.length ?? 0) <= 8;
        return (
          <label key={f.id} className="block" onClick={few || f.type === 'yesno' || f.type === 'signature' ? (e) => { if ((e.target as HTMLElement).tagName !== 'BUTTON' && (e.target as HTMLElement).tagName !== 'INPUT') e.preventDefault(); } : undefined}>
            <span className="mb-1.5 block text-sm font-medium text-ink-strong">{f.name}{f.must && <span className="text-bad"> *</span>}</span>
            {few ? <span className={cx('grid gap-2', small ? 'grid-cols-1' : 'grid-cols-2')}>{f.options!.map((o) => <button key={o} type="button" aria-pressed={val === o} onClick={() => put(f.id, val === o ? '' : o)} style={val === o ? { background: color, borderColor: color, color: onColor(color) } : undefined} className={cx('min-h-[44px] rounded-lg border px-3 py-2 text-left text-sm font-medium', val === o ? '' : `${line} bg-white text-ink-strong hover:bg-surface-sunken`)}>{o}</button>)}</span>
              : f.type === 'choice' ? <select value={val} onChange={(e) => put(f.id, e.target.value)} className={cx(box, line, 'h-11')}><option value="">Pick one</option>{f.options?.map((o) => <option key={o}>{o}</option>)}</select>
              : f.type === 'yesno' ? <span className="flex gap-2">{['Yes', 'No'].map((o) => <button key={o} type="button" aria-pressed={val === o} onClick={() => put(f.id, o)} style={val === o ? { background: color, borderColor: color, color: onColor(color) } : undefined} className={cx('h-11 flex-1 rounded-lg border text-sm font-medium', line)}>{o}</button>)}</span>
              : f.type === 'signature' ? <SignBox value={val} onChange={(x) => put(f.id, x)} bad={bad.includes(f.id)} busy={setDraw} />
              : /more|anything|tell|note|message/i.test(f.name) ? <textarea rows={3} value={val} onChange={(e) => put(f.id, e.target.value)} className={cx(box, line, 'py-2.5 leading-6')} />
              : <input value={val} readOnly={isPhone(f.name)} onChange={(e) => put(f.id, e.target.value)} type={f.type === 'date' ? 'date' : 'text'} inputMode={f.type === 'number' || f.type === 'money' ? 'decimal' : undefined} autoComplete="off" className={cx(box, line, 'h-11', isPhone(f.name) && 'bg-surface-sunken text-ink-muted')} />}
            {isPhone(f.name) && <span className="mt-1 block text-xs text-ink-gray">{off ? 'Filled in already. No need for your own number.' : 'The phone you see on this screen. No need for your own number.'}</span>}
            {bad.includes(f.id) && <span className="mt-1 block text-xs font-medium text-bad">We need this one</span>}
          </label>
        );
      })}
      <button type="submit" disabled={draw} data-tour="form.send" style={{ background: color, color: onColor(color) }} className="h-12 w-full rounded-lg text-base font-semibold hover:opacity-90">{form.button ?? 'Send'}</button>
    </form>
  );
}

/** Signing with the finger. Kept as a line, like on papers. */
export function SignBox({ value, onChange, bad, busy }: { value: string; onChange: (path: string) => void; bad?: boolean; busy?: (on: boolean) => void }) {
  const [line, setLine] = useState('');
  const at = (e: React.PointerEvent<SVGSVGElement>) => { const b = e.currentTarget.getBoundingClientRect(); return `${Math.round(((e.clientX - b.left) / b.width) * 300)} ${Math.round(((e.clientY - b.top) / b.height) * 90)}`; };
  return (
    <span className={cx('relative block overflow-hidden rounded-lg border bg-white', bad ? 'border-bad' : 'border-line-strong')}>
      <svg viewBox="0 0 300 90" className="block w-full touch-none" aria-label="Sign here" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); busy?.(true); setLine(`${value} M ${at(e)}`); }} onPointerMove={(e) => line && setLine((l) => `${l} L ${at(e)}`)} onPointerUp={() => { if (line) onChange(line.trim()); setLine(''); busy?.(false); }}>
        <line x1="20" y1="72" x2="280" y2="72" stroke="#d0d5dd" /><path d={line || value || 'M 0 0'} fill="none" stroke="#101828" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {value ? <button type="button" onClick={() => onChange('')} className="absolute right-2 top-2 rounded border border-line bg-white px-2 py-0.5 text-xs text-ink-muted">Clear</button> : !line && <span className="pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 text-sm text-ink-subtle">Sign here with your finger</span>}
    </span>
  );
}

export function SiteView({ page, small, onSent, onButton, onPage, preview, picked, onPick }: { page: SitePage; /** In the editor the menu on top opens the other page there. */ onPage?: (id: ID) => void; small?: boolean; onSent?: (contactId: ID) => void; onButton?: (words: string) => void; preview?: boolean; picked?: ID | null; onPick?: (block: ID) => void }) {
  const account = useStore((s) => s.account), products = useStore((s) => s.products), reviews = useStore((s) => s.reviews), forms = useStore((s) => s.forms), pages = useStore((s) => s.pages);
  const color = page.color || account.color, on = onColor(color), dark = !!page.dark, ground = dark ? 'bg-[#111827] text-white' : 'bg-white text-ink', soft = dark ? 'text-white/75' : 'text-ink-muted', card = dark ? 'border-white/15 bg-white/5' : 'border-line bg-white', pad = small ? 'px-5 py-10' : 'px-10 py-14';
  const services = products.filter((p) => p.kind === 'service').slice(0, 6), good = reviews.filter((r) => r.rating >= 4).slice(0, 3), stars = reviews.length ? reviews.reduce((n, r) => n + r.rating, 0) / reviews.length : 5;
  const others = pages.filter((p) => p.published && p.id !== page.id).slice(0, 3);
  return (
    <div className={cx('min-h-full', ground)} data-id={page.id}>
      <div className={cx('flex items-center justify-between gap-4 border-b', dark ? 'border-white/10' : 'border-line', small ? 'px-5 py-3' : 'px-10 py-4')}>
        <span className="flex min-w-0 items-center gap-2.5"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-sm font-bold" style={{ background: color, color: on }}>{account.logoText}</span><span className="truncate text-[15px] font-semibold">{account.name}</span></span>
        {!small && <span className={cx('flex items-center gap-6 text-sm font-medium', soft)}>{others.map((p) => <button key={p.id} type="button" onClick={() => (onPage ? onPage(p.id) : onButton?.(p.name))} className="hover:underline">{p.name}</button>)}<span className="flex items-center gap-1.5"><Phone size={14} />{account.phone}</span></span>}
      </div>
      {page.blocks.map((b) => {
        const form = b.kind === 'form' ? forms.find((f) => f.id === b.formId) ?? forms[0] : undefined;
        const title = b.title && <h2 className={cx('font-semibold tracking-tight', small ? 'text-2xl' : 'text-[28px] leading-9')}>{b.title}</h2>;
        const inner = (() => {
          switch (b.kind) {
            case 'top': return <div style={{ background: `linear-gradient(135deg, ${color}, ${color}dd)`, color: on }} className={small ? 'px-5 py-12' : 'px-10 py-20'}>{b.price !== undefined && b.priceUp && <p className={cx('mb-2 font-bold', small ? 'text-4xl' : 'text-[52px] leading-[58px]')}>{usd(b.price)}</p>}<h1 className={cx('max-w-[640px] font-semibold tracking-tight', small ? (b.size === 'huge' ? 'text-[44px] leading-[48px]' : b.size ? 'text-4xl' : 'text-3xl') : b.size === 'huge' ? '!max-w-[900px] text-[76px] leading-[82px]' : b.size ? '!max-w-[800px] text-[58px] leading-[64px]' : 'text-[44px] leading-[52px]')}>{b.title}</h1>{b.price !== undefined && !b.priceUp && <p className={cx('mt-3 font-bold', small ? 'text-4xl' : 'text-[52px] leading-[58px]')}>{usd(b.price)}</p>}{b.text && <p className="mt-4 max-w-[560px] text-lg leading-7 opacity-90">{b.text}</p>}{b.button && <button type="button" onClick={() => onButton?.(b.button!)} style={b.buttonColor ? { background: b.buttonColor, color: onColor(b.buttonColor) } : undefined} className="mt-7 h-12 rounded-lg bg-white px-6 text-base font-semibold text-ink shadow-pop">{b.button}</button>}</div>;
            case 'text': return <div className={pad}>{title}<p className={cx('mt-3 max-w-[680px] whitespace-pre-line text-base leading-7', soft)}>{b.text}</p></div>;
            case 'services': return <div className={pad}>{title}<div className={cx('mt-6 grid gap-4', small ? 'grid-cols-1' : 'grid-cols-3')}>{(b.serviceIds ? products.filter((p) => b.serviceIds!.includes(p.id)) : services).map((s) => <div key={s.id} className={cx('rounded-xl border p-5', card)}><p className="text-base font-semibold">{s.name}</p>{s.about && <p className={cx('mt-1.5 text-sm leading-5', soft)}>{s.about}</p>}{b.prices !== false && <p className="mt-3 text-sm font-semibold" style={{ color: dark ? '#fff' : color }}>{s.price ? `From ${usd(s.price)}` : 'No charge'}</p>}</div>)}</div></div>;
            case 'photo': return <div className={small ? 'px-5 py-6' : 'px-10 py-8'}>{b.src ? <img src={b.src} alt={b.title ?? ''} className="max-h-[460px] w-full rounded-xl object-cover" /> : <PhotoArt words={`${b.title ?? ''} ${account.trade}`} color={color} />}{b.title && <p className={cx('mt-2 text-sm', soft)}>{b.title}</p>}</div>;
            case 'hours': return <div className={cx(pad, dark ? 'bg-white/5' : 'bg-surface-sunken')}>{title}<div className={cx('mt-5 grid gap-6', small ? 'grid-cols-1' : 'grid-cols-2')}><div className="space-y-1.5 text-[15px]">{DAYS.map((d, i) => { const h = account.hours[i]; return <p key={d} className="flex max-w-[320px] justify-between"><span className={soft}>{d}</span><span className="font-medium">{h ? `${hour(h[0])} to ${hour(h[1])}` : 'Closed'}</span></p>; })}</div><div className={cx('space-y-2.5 text-[15px]', soft)}><p className="flex items-center gap-2"><MapPin size={16} />{account.street}, {account.town}, {account.state} {account.zip}</p><p className="flex items-center gap-2"><Phone size={16} />{account.phone}</p><p className="flex items-center gap-2"><Clock size={16} />Texts are answered the same day</p></div></div></div>;
            case 'reviews': return <div className={pad}>{title}<p className={cx('mt-2 flex items-center gap-2 text-sm', soft)}><Stars n={Math.round(stars)} />{stars.toFixed(1)} from {reviews.length} reviews</p><div className={cx('mt-5 grid gap-4', small ? 'grid-cols-1' : 'grid-cols-3')}>{good.map((r) => <div key={r.id} className={cx('rounded-xl border p-5', card)}><Stars n={r.rating} /><p className="mt-3 text-sm leading-6">{r.text}</p><p className={cx('mt-3 text-13 font-medium', soft)}>{r.author}</p></div>)}</div></div>;
            case 'form': return <div className={pad} style={{ background: dark ? undefined : `${color}12` }}><div className={cx('mx-auto', small ? '' : 'max-w-[520px]')}>{title && <div className="mb-2 text-center">{title}</div>}{b.text && <p className={cx('mb-5 text-center text-base leading-6', soft)}>{b.text}</p>}{form ? <FormView key={form.id} form={form} color={color} small={small} onSent={onSent} preview={preview} /> : <p className={soft}>No form yet.</p>}</div></div>;
            case 'booking': return <div className={cx(pad, 'text-center')}>{title}<p className={cx('mx-auto mt-2 max-w-[460px] text-base', soft)}>{b.text ?? 'Pick a day and an hour. You get a text right away.'}</p><button type="button" onClick={() => onButton?.('Book')} style={{ background: color, color: on }} className="mt-6 inline-flex h-12 items-center gap-2 rounded-lg px-6 text-base font-semibold"><CalendarCheck size={18} />{b.button ?? 'Pick a time'}</button></div>;
            case 'button': return <div className={cx(small ? 'px-5 py-6' : 'px-10 py-8', 'text-center')}><button type="button" onClick={() => onButton?.(b.button ?? b.title ?? '')} style={{ background: color, color: on }} className="h-12 rounded-lg px-6 text-base font-semibold">{b.button ?? b.title}</button></div>;
            case 'foot': return <div className={cx('border-t text-sm', dark ? 'border-white/10' : 'border-line', soft, small ? 'px-5 py-6' : 'px-10 py-8')}>{b.text ?? `${account.name}, ${account.street}, ${account.town}. ${account.phone}`}</div>;
          }
        })();
        return onPick ? <div key={b.id} data-id={b.id} onClickCapture={(e) => { e.preventDefault(); e.stopPropagation(); onPick(b.id); }} className={cx('cursor-pointer outline outline-2 -outline-offset-2', picked === b.id ? 'outline-brand' : 'outline-transparent hover:outline-brand-line')}>{inner}</div> : <div key={b.id} data-id={b.id}>{inner}</div>;
      })}
    </div>
  );
}

export function Stars({ n, size = 15 }: { n: number; size?: number }) {
  return <span className="inline-flex" aria-label={`${n} stars`}>{[1, 2, 3, 4, 5].map((i) => <Star key={i} size={size} className={i <= n ? 'fill-[#fdb022] text-[#fdb022]' : 'text-line-strong'} />)}</span>;
}
