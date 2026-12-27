/** A page he made, drawn as the visitor gets it: the form really sends, a time really stands on the calendar. In the builder the same page can be pressed on and typed in. */
import { useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, Check, ImagePlus, MapPin, Phone, Star, Trash2 } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { dayKey } from '@/data/hours';
import type { ID, ListField, PageBlock, Product, SitePage } from '@/types';
import { cx } from '@/utils';
import { bookOn, isFresh, money } from './page';

/** Dark letters on a light color, white ones on a dark one. */
const onColor = (hex: string) => { const n = parseInt(hex.slice(1), 16), l = 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255); return l > 165 ? '#101828' : '#ffffff'; };
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], clock = (m: number) => `${((m / 60 + 11) % 12 | 0) + 1}${m % 60 ? `:${String(m % 60).padStart(2, '0')}` : ''} ${m < 720 ? 'AM' : 'PM'}`, hour = (t: number) => clock(new Date(t).getHours() * 60 + new Date(t).getMinutes());

interface Edit { chosen?: ID; choose: (id: ID) => void; change: (id: ID, p: Partial<PageBlock>) => void; move: (id: ID, by: -1 | 1) => void; remove: (id: ID) => void }
interface Look { page: SitePage; ink: string; soft: string; line: string; card: string; on: string; edit?: Edit; toWork: () => void }

export function PageView({ page, edit, mini }: { page: SitePage; edit?: Edit; mini?: boolean }) {
  const s = useStore(), box = useRef<HTMLDivElement>(null), [asked, setAsked] = useState(false), [lit, setLit] = useState(''), dark = !!page.dark, on = onColor(page.color), blocks = mini ? page.blocks.slice(0, 3) : page.blocks, fresh = !mini && isFresh(page);
  const works = page.blocks.find((b) => b.kind === 'booking') ?? page.blocks.find((b) => b.kind === 'form'), wants = (b: PageBlock) => /time|book|appointment|reserve/i.test(b.button ?? '');
  /** To the form, lit up for a moment, and the first field is ready to type: also when it stood there in plain sight already. */
  const show = (at: string) => { const el = box.current?.querySelector<HTMLElement>(at); if (!el) return; el.scrollIntoView({ behavior: 'smooth', block: 'start' }); setLit(el.getAttribute('data-part') ?? ''); window.setTimeout(() => setLit(''), 1600); window.setTimeout(() => el.querySelector<HTMLElement>('input,select,button')?.focus({ preventScroll: true }), 450); };
  const go = (b: PageBlock) => { const to = wants(b) ? page.blocks.find((x) => x.kind === 'booking') : works; if (to) show(`[data-part="${to.id}"]`); else { setAsked(true); window.setTimeout(() => show('[data-part="ask"]'), 60); } };
  const look: Look = { page, edit, on, ink: dark ? '#f5f5f6' : '#101828', soft: dark ? '#a4a7ae' : '#475467', line: dark ? '#2f3340' : '#eaecf0', card: dark ? '#1a1d26' : '#ffffff', toWork: () => works && go(works) };
  const vars = { background: dark ? '#0f1117' : '#ffffff', color: look.ink, containerType: 'inline-size' } as CSSProperties;
  return (
    <div ref={box} style={vars} {...(mini ? { inert: '', 'aria-hidden': true } : {})} data-id={mini ? undefined : page.id} className="min-h-full">
      <header className="flex items-center justify-between gap-3 px-5 py-3 md:px-10" style={{ borderBottom: `1px solid ${look.line}` }}><span className="flex min-w-0 items-center gap-2.5"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-md text-13 font-bold" style={{ background: page.color, color: on }}>{s.account.logoText.slice(0, 2)}</span><span className="truncate text-sm font-semibold">{s.account.name}</span></span><span className="flex shrink-0 items-center gap-1.5 text-13 font-medium"><Phone size={14} />{s.account.phone}</span></header>
      {blocks.map((b, i) => {
        const part = <Part b={b} look={look} press={() => go(b)} />, chosen = edit?.chosen === b.id;
        return (
          <div key={b.id} data-part={b.id} style={fresh ? { animationDelay: `${i * 0.7}s`, animationDuration: '.5s' } : undefined} className={cx('relative scroll-mt-2 transition-shadow duration-300', lit === b.id && 'shadow-[inset_0_0_0_3px_#84adff]', fresh && 'animate-in', edit && 'cursor-pointer', edit && (chosen ? 'outline outline-2 -outline-offset-2 outline-[#7f56d9]' : 'hover:outline hover:outline-1 hover:-outline-offset-1 hover:outline-[#b692f6]'))} onClickCapture={edit ? () => edit.choose(b.id) : undefined}>
            {part}{i === 0 && asked && !page.blocks.some((x) => x.kind === 'booking') && <div data-part="ask" className={cx('transition-shadow duration-300', lit === 'ask' && 'shadow-[inset_0_0_0_3px_#84adff]')}><Section look={look}><Booking b={{ id: `${b.id}_ask`, kind: 'booking', title: 'Pick a time' }} look={look} /></Section></div>}
            {edit && chosen && <Tools b={b} edit={edit} first={i <= 1} last={i >= blocks.length - 1 || blocks[i + 1].kind === 'foot'} />}
          </div>
        );
      })}
    </div>
  );
}

function Tools({ b, edit, first, last }: { b: PageBlock; edit: Edit; first: boolean; last: boolean }) {
  const btn = 'grid h-7 w-7 place-items-center rounded text-white hover:bg-white/20 disabled:opacity-40'; if (b.kind === 'top') return null;
  return <div className="absolute right-2 top-2 z-10 flex gap-0.5 rounded-md bg-[#7f56d9] p-0.5" role="toolbar" aria-label="This part">{([['Up', first, () => edit.move(b.id, -1), ArrowUp], ['Down', last, () => edit.move(b.id, 1), ArrowDown], ['Take out', false, () => edit.remove(b.id), Trash2]] as const).map(([label, off, act, Icon]) => <button key={label} type="button" aria-label={label} title={label} disabled={off} onClick={(e) => { e.stopPropagation(); act(); }} className={btn}><Icon size={14} /></button>)}</div>;
}

const Section = ({ look, children, tint }: { look: Look; children: ReactNode; tint?: boolean }) => <section className="px-5 py-9 md:px-10 md:py-12" style={tint ? { background: look.page.dark ? '#141722' : '#f9fafb' } : undefined}><div className="mx-auto max-w-[860px]">{children}</div></section>;

/** A text on the page. With Visual edits on it's typed over right there. */
function Words({ b, k, look, as, className, style, hint }: { b: PageBlock; k: 'title' | 'text' | 'button'; look: Look; as?: 'h1' | 'h2' | 'p' | 'span'; className?: string; style?: CSSProperties; hint?: string }) {
  const Tag = as ?? 'p', v = b[k] ?? ''; if (!look.edit) return v ? <Tag className={className} style={style}>{v}</Tag> : null;
  const save = (e: { currentTarget: HTMLElement }) => { const said = e.currentTarget.innerText, t = (k === 'text' ? said.replace(/[ \t\u00a0]+/g, ' ').replace(/\n{3,}/g, '\n\n') : said.replace(/\s+/g, ' ')).trim(); if (t !== v) look.edit!.change(b.id, { [k]: t }); };
  return <Tag key={v} role="textbox" aria-label={hint ?? { title: 'Title', text: 'Text', button: 'Button' }[k]} tabIndex={0} contentEditable suppressContentEditableWarning onBlur={save} onKeyDown={(e) => { if (e.key === 'Enter' && k !== 'text') { e.preventDefault(); (e.currentTarget as HTMLElement).blur(); } }} className={cx(className, 'cursor-text rounded-sm outline-none focus:ring-2 focus:ring-[#9e77ed]', !v && 'min-w-24 opacity-60 empty:before:content-[attr(data-hint)]')} data-hint={hint ?? 'Type here'} style={style}>{v}</Tag>;
}
function Press({ b, look, onClick, inverted }: { b: PageBlock; look: Look; onClick: () => void; inverted?: boolean }) {
  const style = b.buttonColor ? { background: b.buttonColor, color: onColor(b.buttonColor) } : inverted ? { background: look.on, color: look.page.color } : { background: look.page.color, color: look.on }, cls = 'inline-flex min-h-11 items-center justify-center rounded-lg px-6 py-2.5 text-base font-semibold'; if (look.edit) return <span className={cls} style={style}><Words b={b} k="button" look={look} as="span" /></span>;
  return /^call\b/i.test(b.button ?? '') ? <a href={`tel:${look.page.id && b.button!.replace(/[^\d+]/g, '')}`} className={cls} style={style}>{b.button}</a> : <button type="button" onClick={onClick} data-tour={inverted ? 'page.button' : undefined} className={cls} style={style}>{b.button}</button>;
}

function Part({ b, look, press }: { b: PageBlock; look: Look; press: () => void }) {
  const s = useStore(), { page } = look, h2 = 'text-[22px] font-bold leading-7 md:text-[26px] md:leading-8';
  switch (b.kind) {
    case 'top': { const price = b.price !== undefined && <p className={cx('font-extrabold', b.size === 'huge' ? 'text-[60px] leading-[64px]' : 'text-[42px] leading-[46px]')}>{money(b.price)}</p>; return <section className="px-5 py-12 text-center md:px-10 md:py-16" style={{ background: page.color, color: look.on }}><div className="mx-auto flex max-w-[760px] flex-col items-center gap-4">{b.priceUp && price}<Words b={b} k="title" look={look} as="h1" className={cx('font-extrabold', b.size === 'huge' ? 'text-[44px] leading-[48px] md:text-[72px] md:leading-[76px]' : b.size === 'big' ? 'text-[38px] leading-[42px] md:text-[56px] md:leading-[60px]' : 'text-[30px] leading-9 md:text-[40px] md:leading-[46px]')} />{!b.priceUp && price}<Words b={b} k="text" look={look} className="max-w-[560px] text-base leading-7 opacity-90 md:text-lg" />{(b.button || (look.edit && b.button !== undefined)) && <Press b={b} look={look} onClick={press} inverted />}</div></section>; }
    case 'text': return <Section look={look}><Words b={b} k="title" look={look} as="h2" className={cx(h2, 'mb-2')} hint="Title" /><Words b={b} k="text" look={look} className="whitespace-pre-line text-base leading-7" style={{ color: look.soft }} /></Section>;
    case 'photo': return b.src ? <Section look={look}><img src={b.src} alt={b.title ?? ''} className="max-h-[420px] w-full rounded-xl object-cover" />{look.edit && <Picture b={b} look={look} again />}</Section> : look.edit ? <Section look={look}><Picture b={b} look={look} /></Section> : null;
    case 'services': { const l = b.serviceIds ? s.products.filter((p) => b.serviceIds!.includes(p.id)) : s.products.filter((p) => p.kind !== 'product').slice(0, 9), book = page.blocks.some((x) => x.kind === 'booking' || x.kind === 'form'); return <Section look={look} tint><Words b={b} k="title" look={look} as="h2" className={h2} /><div className="mt-5 grid gap-3 sm:grid-cols-2 md:grid-cols-3">{l.map((p) => <div key={p.id} className="flex flex-col rounded-xl p-4" style={{ background: look.card, border: `1px solid ${look.line}` }}><p className="text-base font-semibold">{p.name}</p>{p.about && <p className="mt-1 text-sm leading-5" style={{ color: look.soft }}>{p.about}</p>}<div className="mt-auto flex items-end justify-between gap-2 pt-3">{b.prices === false ? <span /> : <span className="text-lg font-bold">{p.price ? <>{money(p.price)}{p.type === 'recurring' && <span className="text-13 font-medium" style={{ color: look.soft }}> a month</span>}</> : <span className="text-sm font-semibold" style={{ color: look.soft }}>Price on request</span>}</span>}{book && !look.edit && <button type="button" onClick={look.toWork} className="text-sm font-semibold underline underline-offset-2">Ask for it</button>}</div></div>)}</div></Section>; }
    case 'reviews': { const l = s.reviews.filter((r) => r.rating >= 4 && r.text).slice(0, 3); return l.length ? <Section look={look}><Words b={b} k="title" look={look} as="h2" className={h2} /><div className="mt-5 grid gap-3 md:grid-cols-3">{l.map((r) => <figure key={r.id} className="rounded-xl p-4" style={{ background: look.card, border: `1px solid ${look.line}` }}><div className="flex gap-0.5" role="img" aria-label={`${r.rating} stars`}>{Array.from({ length: r.rating }, (_, i) => <Star key={i} size={15} className="fill-[#fdb022] text-[#fdb022]" />)}</div><blockquote className="mt-2 text-sm leading-[22px]">{r.text}</blockquote><figcaption className="mt-2 text-13" style={{ color: look.soft }}>{r.author}</figcaption></figure>)}</div></Section> : null; }
    case 'hours': return <Section look={look} tint><Words b={b} k="title" look={look} as="h2" className={h2} /><dl className="mt-4 max-w-[380px]">{DAYS.map((d, i) => { const h = s.account.hours[i]; return <div key={d} className="flex justify-between py-1.5 text-sm" style={{ borderBottom: `1px solid ${look.line}` }}><dt>{d}</dt><dd style={{ color: look.soft }}>{h ? `${clock(h[0])} to ${clock(h[1])}` : 'Closed'}</dd></div>; })}</dl></Section>;
    case 'booking': return <Section look={look}><Words b={b} k="title" look={look} as="h2" className={h2} /><Booking b={b} look={look} bare /></Section>;
    case 'form': return <Section look={look}><Words b={b} k="title" look={look} as="h2" className={h2} /><Form b={b} look={look} /></Section>;
    case 'button': return <Section look={look}><div className="text-center"><Press b={b} look={look} onClick={press} /></div></Section>;
    case 'foot': return <footer className="px-5 py-7 md:px-10" style={{ borderTop: `1px solid ${look.line}` }}><div className="mx-auto flex max-w-[860px] flex-wrap justify-between gap-3 text-sm" style={{ color: look.soft }}><span className="font-semibold" style={{ color: look.ink }}>{s.account.name}</span><span className="flex items-center gap-1.5"><MapPin size={14} />{s.account.street}, {s.account.town}, {s.account.state} {s.account.zip}</span><span className="flex items-center gap-1.5"><Phone size={14} />{s.account.phone}</span></div></footer>;
  }
}

/** His own picture, from his computer. Made smaller on the way in. */
function Picture({ b, look, again }: { b: PageBlock; look: Look; again?: boolean }) {
  const take = (file?: File) => { if (!file) return; const img = new Image(), url = URL.createObjectURL(file); img.onload = () => { const k = Math.min(1, 1400 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d')?.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); look.edit?.change(b.id, { src: c.toDataURL('image/jpeg', 0.82) }); }; img.src = url; };
  return <label className={cx('flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed text-sm font-medium', again ? 'mt-3 h-10' : 'h-44 flex-col')} style={{ borderColor: look.line, color: look.soft }}><ImagePlus size={again ? 16 : 24} />{again ? 'Take another picture' : 'Your picture goes here. Press to pick it.'}<input type="file" accept="image/*" className="sr-only" onChange={(e) => take(e.target.files?.[0])} /></label>;
}

const fieldStyle = (look: Look) => ({ background: look.card, color: look.ink, border: `1px solid ${look.page.dark ? '#434858' : '#d0d5dd'}` });
const FIELD = 'mt-1 block h-11 w-full rounded-lg px-3 text-base outline-none focus:ring-2 focus:ring-[#84adff]';
function Send({ look, children, disabled }: { look: Look; children: ReactNode; disabled?: boolean }) { return <button type="submit" disabled={disabled} className="inline-flex min-h-11 items-center rounded-lg px-6 text-base font-semibold disabled:opacity-50" style={{ background: look.page.color, color: look.on }}>{children}</button>; }
const Done = ({ look, title, line }: { look: Look; title: string; line: string }) => <div role="status" className="animate-in mt-4 flex items-start gap-3 rounded-xl p-4" style={{ background: look.card, border: `1px solid ${look.line}` }}><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full" style={{ background: look.page.color, color: look.on }}><Check size={17} /></span><div><p className="text-base font-semibold">{title}</p><p className="mt-0.5 text-sm" style={{ color: look.soft }}>{line}</p></div></div>;

function Form({ b, look }: { b: PageBlock; look: Look }) {
  const form = useStore((s) => s.forms.find((f) => f.id === b.formId)), submit = useStore((s) => s.submitForm), [v, setV] = useState<Record<string, string>>({}), [sent, setSent] = useState(false), fields: ListField[] = b.fields ?? form?.fields ?? [], ready = fields.every((f) => !f.must || v[f.id]?.trim());
  if (sent) return <Done look={look} title="It's in" line={form?.thanks ?? 'Thank you! You\'ll hear from us today.'} />;
  return (
    <form data-tour="page.form" className="mt-4 grid max-w-[520px] gap-4" onSubmit={(e) => { e.preventDefault(); if (form && ready && !look.edit) { submit(form.id, v); setSent(true); } }}>
      {fields.map((f) => <label key={f.id} className="block text-sm font-medium">{f.name}{f.must && <span aria-hidden> *</span>}{f.type === 'choice' ? <select value={v[f.id] ?? ''} onChange={(e) => setV({ ...v, [f.id]: e.target.value })} className={FIELD} style={fieldStyle(look)}><option value="">Choose one</option>{f.options?.map((o) => <option key={o}>{o}</option>)}</select> : <input value={v[f.id] ?? ''} required={f.must} disabled={!!look.edit} type={f.type === 'date' ? 'date' : /phone/i.test(f.name) ? 'tel' : /mail/i.test(f.name) ? 'email' : f.type === 'number' ? 'number' : 'text'} onChange={(e) => setV({ ...v, [f.id]: e.target.value })} className={FIELD} style={fieldStyle(look)} />}</label>)}
      <div><Send look={look} disabled={!ready && !look.edit}>Send</Send></div>
    </form>
  );
}

function Booking({ b, look, bare }: { b: PageBlock; look: Look; bare?: boolean }) {
  const s = useStore(), all = s.products.filter((p) => (b.serviceIds ? b.serviceIds.includes(p.id) : p.kind !== 'product')).slice(0, 8), [service, setService] = useState<Product | undefined>(all.length === 1 ? all[0] : undefined), minutes = service?.minutes ?? 45, free = useMemo(() => s.freeTimes(undefined, 40, minutes, 6), [s.appointments, minutes]); // eslint-disable-line react-hooks/exhaustive-deps
  const days = [...new Set(free.map((t) => dayKey(t)))].slice(0, 6), [day, setDay] = useState<string | null>(null), [at, setAt] = useState<number | null>(null), [who, setWho] = useState({ name: '', phone: '' }), [done, setDone] = useState<string | null>(null), now = day && days.includes(day) ? day : days[0], ready = at !== null && who.name.trim() && who.phone.replace(/\D/g, '').length > 6 && (service || !all.length);
  if (done) return <Done look={look} title="You're booked" line={done} />;
  const pick = (on: boolean): CSSProperties => (on ? { background: look.page.color, color: look.on, border: `1px solid ${look.page.color}` } : fieldStyle(look));
  return (
    <form data-tour="page.booking" className={cx('max-w-[620px] space-y-4', bare && 'mt-4')} onSubmit={(e) => { e.preventDefault(); if (!ready || look.edit) return; bookOn(look.page, { ...who, at: at!, service }); setDone(`${service ? `${service.name}, ` : ''}${new Date(at!).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} at ${hour(at!)}. We sent you a text with the time.`); }}>
      {!bare && <h2 className="text-[22px] font-bold">{b.title}</h2>}
      {all.length > 1 && <label className="block text-sm font-medium">What is it for?<select value={service?.id ?? ''} onChange={(e) => { setService(all.find((p) => p.id === e.target.value)); setAt(null); }} className={FIELD} style={fieldStyle(look)}><option value="">Choose one</option>{all.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>}
      {days.length ? <><div role="radiogroup" aria-label="Day" className="flex flex-wrap gap-2">{days.map((d) => { const t = free.find((x) => dayKey(x) === d)!; return <button key={d} type="button" role="radio" aria-checked={d === now} onClick={() => { setDay(d); setAt(null); }} className="rounded-lg px-3.5 py-2 text-center text-sm font-medium" style={pick(d === now)}><span className="block">{new Date(t).toLocaleDateString('en-US', { weekday: 'short' })}</span><span className="block text-xs opacity-80">{new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span></button>; })}</div>
        <div role="radiogroup" aria-label="Time" className="flex flex-wrap gap-2">{free.filter((t) => dayKey(t) === now).map((t) => <button key={t} type="button" role="radio" aria-checked={t === at} onClick={() => setAt(t)} className="h-11 rounded-lg px-4 text-sm font-medium" style={pick(t === at)}>{hour(t)}</button>)}</div></> : <p className="text-sm" style={{ color: look.soft }}>Nothing is free in the next two weeks. Call us: {s.account.phone}</p>}
      <div className="grid gap-4 sm:grid-cols-2"><label className="block text-sm font-medium">Name<input value={who.name} disabled={!!look.edit} onChange={(e) => setWho({ ...who, name: e.target.value })} className={FIELD} style={fieldStyle(look)} /></label><label className="block text-sm font-medium">Phone<input type="tel" value={who.phone} disabled={!!look.edit} onChange={(e) => setWho({ ...who, phone: e.target.value })} className={FIELD} style={fieldStyle(look)} /></label></div>
      <Send look={look} disabled={!ready && !look.edit}>Book it</Send>
    </form>
  );
}
