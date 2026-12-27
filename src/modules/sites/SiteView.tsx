/** The business's own website, the way ITS customers see it. The same view in the editor, on the open page and on the drawn phone. */
import { useWidget, Videos_, Wall } from '../reputation/Wall';
import { CalendarCheck, Clock, MapPin, Phone, Star } from 'lucide-react';
import type { ID, SitePage } from '@/types';
import { FormView, HERE_PHONE, SignBox } from './build/FormView';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import { onColor, usd } from '../office/kit';
import { PhotoArt } from './PhotoArt';
import { lettersOf } from '../build/kit';
import { gone, Rows, type Ctx } from '../build/show';
import { Slot, type SlotCtx } from './build/Slots';

export { FormView, HERE_PHONE, SignBox };
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const hour = (m: number) => new Date(2026, 0, 4, 0, m).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(':00', '');
/** How the parts of a page look: its color, its letters, light or dark. */
export const pageCtx = (page: SitePage, x: SlotCtx & { phone?: boolean; onLink?: (to: string, words: string) => void }): Ctx => ({ look: { color: page.color, ink: page.dark ? '#ffffff' : '#101828', paper: page.dark ? '#111827' : '#ffffff', font: page.font ?? lettersOf(useStore.getState()).text ?? 'Inter', heads: page.font ? undefined : lettersOf(useStore.getState()).heads, link: page.color, dark: page.dark }, phone: x.small, slot: (b) => <Slot b={b} c={{ ...x, color: page.color, dark: page.dark, here: page.id }} />, press: (b) => x.onLink?.(b.to ?? '', b.text ?? '') });

export function SiteView({ page, small, onSent, onButton, onPage, onLink, preview, picked, onPick, bare }: { /** Only this one section, without the head of the site: for the builder. */ bare?: boolean; /** A part of the page is pressed that leads somewhere. */ onLink?: (to: string, words: string) => void; page: SitePage; /** In the editor the menu on top opens the other page there. */ onPage?: (id: ID) => void; small?: boolean; onSent?: (contactId: ID) => void; onButton?: (words: string) => void; preview?: boolean; picked?: ID | null; onPick?: (block: ID) => void }) {
  const account = useStore((s) => s.account), products = useStore((s) => s.products), reviews = useStore((s) => s.reviews), forms = useStore((s) => s.forms), pages = useStore((s) => s.pages);
  const color = page.color || account.color, on = onColor(color), dark = !!page.dark, ground = dark ? 'bg-[#111827] text-white' : 'bg-white text-ink', soft = dark ? 'text-white/75' : 'text-ink-muted', card = dark ? 'border-white/15 bg-white/5' : 'border-line bg-white', pad = small ? 'px-5 py-10' : 'px-10 py-14';
  const services = products.filter((p) => p.kind === 'service').slice(0, 6), good = reviews.filter((r) => r.rating >= 4).slice(0, 3), stars = reviews.length ? reviews.reduce((n, r) => n + r.rating, 0) / reviews.length : 5;
  const wall = useWidget(), brands = useStore((s) => s.brands), own = lettersOf({ brands }), text = own.text, heads = page.font ? undefined : own.heads;
  const others = pages.filter((p) => p.published && p.id !== page.id).slice(0, 3);
  return (
    <div className={cx(!bare && 'min-h-full', ground, heads && '[&_h1]:[font-family:var(--heads)] [&_h2]:[font-family:var(--heads)]')} data-id={page.id} style={{ fontFamily: page.font ?? text, background: page.ground, ...(heads ? { ['--heads' as string]: heads } : {}) }}>
      {!bare && <div className={cx('flex items-center justify-between gap-4 border-b', dark ? 'border-white/10' : 'border-line', small ? 'px-5 py-3' : 'px-10 py-4')}>
        <span className="flex min-w-0 items-center gap-2.5"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-sm font-bold" style={{ background: color, color: on }}>{account.logoText}</span><span className="truncate text-[15px] font-semibold">{account.name}</span></span>
        {!small && <span className={cx('flex items-center gap-6 text-sm font-medium', soft)}>{others.map((p) => <button key={p.id} type="button" onClick={() => (onPage ? onPage(p.id) : onButton?.(p.name))} className="hover:underline">{p.name}</button>)}<span className="flex items-center gap-1.5"><Phone size={14} />{account.phone}</span></span>}
      </div>}
      {page.blocks.filter((b) => !gone(b, small)).map((b) => {
        const form = b.kind === 'form' ? forms.find((f) => f.id === b.formId) ?? forms[0] : undefined;
        const title = b.title && <h2 className={cx('font-semibold tracking-tight', small ? 'text-2xl' : 'text-[28px] leading-9')}>{b.title}</h2>;
        const inner = (() => {
          switch (b.kind) {
            case 'rows': return <Rows rows={b.rows ?? []} c={pageCtx({ ...page, color }, { color, small, preview, onSent, onButton, onPage, onLink })} />;
            case 'top': return <div style={{ background: b.bg ?? `linear-gradient(135deg, ${color}, ${color}dd)`, color: b.bg ? onColor(b.bg) : on }} className={small ? 'px-5 py-12' : 'px-10 py-20'}>{b.price !== undefined && b.priceUp && <p className={cx('mb-2 font-bold', small ? 'text-4xl' : 'text-[52px] leading-[58px]')}>{usd(b.price)}</p>}<h1 className={cx('max-w-[640px] font-semibold tracking-tight', small ? (b.size === 'huge' ? 'text-[44px] leading-[48px]' : b.size ? 'text-4xl' : 'text-3xl') : b.size === 'huge' ? '!max-w-[900px] text-[76px] leading-[82px]' : b.size ? '!max-w-[800px] text-[58px] leading-[64px]' : 'text-[44px] leading-[52px]')}>{b.title}</h1>{b.price !== undefined && !b.priceUp && <p className={cx('mt-3 font-bold', small ? 'text-4xl' : 'text-[52px] leading-[58px]')}>{usd(b.price)}</p>}{b.text && <p className="mt-4 max-w-[560px] text-lg leading-7 opacity-90">{b.text}</p>}{b.button && <button type="button" onClick={() => onButton?.(b.button!)} style={b.buttonColor ? { background: b.buttonColor, color: onColor(b.buttonColor) } : undefined} className="mt-7 h-12 rounded-lg bg-white px-6 text-base font-semibold text-ink shadow-pop">{b.button}</button>}</div>;
            case 'text': return <div className={pad}>{title}<p className={cx('mt-3 max-w-[680px] whitespace-pre-line text-base leading-7', soft)}>{b.text}</p></div>;
            case 'services': return <div className={pad}>{title}<div className={cx('mt-6 grid gap-4', small ? 'grid-cols-1' : 'grid-cols-3')}>{(b.serviceIds ? products.filter((p) => b.serviceIds!.includes(p.id)) : services).map((s) => <div key={s.id} className={cx('rounded-xl border p-5', card)}><p className="text-base font-semibold">{s.name}</p>{s.about && <p className={cx('mt-1.5 text-sm leading-5', soft)}>{s.about}</p>}{b.prices !== false && <p className="mt-3 text-sm font-semibold" style={{ color: dark ? '#fff' : color }}>{s.price ? `From ${usd(s.price)}` : 'No charge'}</p>}</div>)}</div></div>;
            case 'photo': return <div className={small ? 'px-5 py-6' : 'px-10 py-8'}>{b.src ? <img src={b.src} alt={b.title ?? ''} className="max-h-[460px] w-full rounded-xl object-cover" /> : <PhotoArt words={`${b.title ?? ''} ${account.trade}`} color={color} />}{b.title && <p className={cx('mt-2 text-sm', soft)}>{b.title}</p>}</div>;
            case 'hours': return <div className={cx(pad, dark ? 'bg-white/5' : 'bg-surface-sunken')}>{title}<div className={cx('mt-5 grid gap-6', small ? 'grid-cols-1' : 'grid-cols-2')}><div className="space-y-1.5 text-[15px]">{DAYS.map((d, i) => { const h = account.hours[i]; return <p key={d} className="flex max-w-[320px] justify-between"><span className={soft}>{d}</span><span className="font-medium">{h ? `${hour(h[0])} to ${hour(h[1])}` : 'Closed'}</span></p>; })}</div><div className={cx('space-y-2.5 text-[15px]', soft)}><p className="flex items-center gap-2"><MapPin size={16} />{account.street}, {account.town}, {account.state} {account.zip}</p><p className="flex items-center gap-2"><Phone size={16} />{account.phone}</p><p className="flex items-center gap-2"><Clock size={16} />Texts are answered the same day</p></div></div></div>;
            case 'reviews': return <div className={pad} data-tour="site.reviews">{title}{wall ? <div className="mt-4"><Wall w={{ ...wall, dark: wall.dark && !dark }} small={small} color={color} write={onLink ? () => onLink('/review', 'Write a review') : undefined} /></div> : <><p className={cx('mt-2 flex items-center gap-2 text-sm', soft)}><Stars n={Math.round(stars)} />{stars.toFixed(1)} from {reviews.length} reviews</p><div className={cx('mt-5 grid gap-4', small ? 'grid-cols-1' : 'grid-cols-3')}>{good.map((r) => <div key={r.id} className={cx('rounded-xl border p-5', card)}><Stars n={r.rating} /><p className="mt-3 text-sm leading-6">{r.text}</p><p className={cx('mt-3 text-13 font-medium', soft)}>{r.author}</p></div>)}</div></>}<Videos_ small={small} color={color} dark={dark} /></div>;
            case 'form': return <div className={pad} style={{ background: dark ? undefined : `${color}12` }}><div className={cx('mx-auto', small ? '' : 'max-w-[520px]')}>{title && <div className="mb-2 text-center">{title}</div>}{b.text && <p className={cx('mb-5 text-center text-base leading-6', soft)}>{b.text}</p>}{form ? <FormView key={form.id} form={form} color={color} small={small} onSent={onSent} preview={preview} onLeave={(to) => onLink?.(to, '')} /> : <p className={soft}>No form yet.</p>}</div></div>;
            case 'booking': return <div className={cx(pad, 'text-center')}>{title}<p className={cx('mx-auto mt-2 max-w-[460px] text-base', soft)}>{b.text ?? 'Pick a day and an hour. You get a text right away.'}</p><button type="button" onClick={() => onButton?.('Book')} style={{ background: color, color: on }} className="mt-6 inline-flex h-12 items-center gap-2 rounded-lg px-6 text-base font-semibold"><CalendarCheck size={18} />{b.button ?? 'Pick a time'}</button></div>;
            case 'button': return <div className={cx(small ? 'px-5 py-6' : 'px-10 py-8', 'text-center')}><button type="button" onClick={() => onButton?.(b.button ?? b.title ?? '')} style={{ background: color, color: on }} className="h-12 rounded-lg px-6 text-base font-semibold">{b.button ?? b.title}</button></div>;
            case 'foot': return <div className={cx('border-t text-sm', dark ? 'border-white/10' : 'border-line', soft, small ? 'px-5 py-6' : 'px-10 py-8')}>{b.text ?? `${account.name}, ${account.street}, ${account.town}. ${account.phone}`}</div>;
          }
        })();
        const st = { background: b.kind === 'top' ? undefined : b.bg, textAlign: b.align, paddingTop: b.pad, paddingBottom: b.pad };
        return onPick ? <div key={b.id} data-id={b.id} style={st} onClickCapture={(e) => { e.preventDefault(); e.stopPropagation(); onPick(b.id); }} className={cx('cursor-pointer outline outline-2 -outline-offset-2', picked === b.id ? 'outline-brand' : 'outline-transparent hover:outline-brand-line')}>{inner}</div> : <div key={b.id} data-id={b.id} style={st}>{inner}</div>;
      })}
    </div>
  );
}

export function Stars({ n, size = 15 }: { n: number; size?: number }) {
  return <span className="inline-flex" aria-label={`${n} stars`}>{[1, 2, 3, 4, 5].map((i) => <Star key={i} size={size} className={i <= n ? 'fill-[#fdb022] text-[#fdb022]' : 'text-line-strong'} />)}</span>;
}
