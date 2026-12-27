/** Small pieces the AI pages share: the head of a page, the whole window, cards, the chart by days, channels, the field to write in. */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowUp, Search, X } from 'lucide-react';
import { useGo } from '@/components/shell/useGo';
import { NAV } from '@/components/shell/nav';
import { CHANNEL_META } from '@/utils/channels';
import type { AgentSession, Channel, Go } from '@/types';
import { addDays, dayKey, startOfDay } from '@/data/hours';
import type { Span } from '@/modules/payments/components/parts';
import { fieldDay } from '@/modules/payments/lib/words';
import { cx } from '@/utils';

/** Pages that aren't there yet: the menu says `soon`. */
const NOT_YET: string[] = [];
export const stands = (path: string) => { const base = path.split('?')[0]; return !NOT_YET.some((p) => base.startsWith(p)) && !NAV.flatMap((g) => g.pages).some((p) => p.soon && base === p.path.split('?')[0]); };
/** Opens a page, and the record on it. A field service page that isn't built yet leads to the calendar. */
export function useOpen() {
  const go = useGo();
  return (to: Go) => { if (stands(to.path)) go(to.path, to.focus); else if (to.path.startsWith('/field-services')) go('/calendars'); };
}

/** `big`: as the phone agents have it. */
export function Head({ title, line, children, big }: { title: string; line: string; children?: ReactNode; big?: boolean }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
      <div className="min-w-0"><h1 className={cx('text-ink', big ? 'text-[30px] font-medium leading-[38px]' : 'text-2xl font-semibold leading-8')}>{title}</h1><p className={cx('text-ink-muted', big ? 'text-13' : 'mt-2 text-sm')}>{line}</p></div>
      {children && <div className="flex flex-wrap items-center gap-2.5">{children}</div>}
    </div>
  );
}
/** Covers the menu and the top bar too, as the editors in Kleegr do. */
export function Whole({ label, className, children, tour }: { label: string; className?: string; children: ReactNode; tour?: string }) {
  return <section aria-label={label} data-tour={tour} className={cx('absolute inset-0 z-[45] flex min-h-0', !/\bbg-/.test(className ?? '') && 'bg-surface', className)}>{children}</section>;
}

/** `low`: as the phone agents have it. */
export function StatCard({ label, value, line, on, onClick, tour, low }: { label: string; value: string; line?: string; on?: boolean; onClick?: () => void; tour?: string; low?: boolean }) {
  return (
    <button type="button" onClick={onClick} data-tour={tour} aria-pressed={on} className={cx('min-w-0 rounded-lg border bg-surface px-4 text-left shadow-card xl:px-6', low ? 'min-h-[109px] pb-3 pt-2.5' : 'min-h-[154px] py-6', on ? cx('border-[#84adff]', low && '!bg-[#f5f8ff]') : 'border-line hover:border-line-strong')}>
      <span className={cx('block font-medium', low ? 'truncate text-base text-ink-strong' : 'min-h-[20px] text-sm leading-5 text-ink-muted')}>{label}</span>
      <span className={cx('block truncate text-[24px] font-medium text-ink xl:text-[30px]', low ? 'mt-1 leading-9' : 'mt-3 leading-[38px]')}>{value}</span>
      {line && <span className={cx('block truncate text-xs text-ink-muted', low ? 'mt-1.5' : 'mt-3')}>{line}</span>}
    </button>
  );
}

/** One bar for each day. A finger on a bar tells the day and the number. */
export function DayChart({ title, days, count, unit, until }: { title: string; days: number; count: (day: string) => number; unit: string; /** The last day, today when nothing is said. */ until?: string }) {
  const [at, setAt] = useState<string | null>(null), today = startOfDay(until ? +new Date(`${until}T12:00:00`) : Date.now());
  const list = Array.from({ length: days }, (_, i) => addDays(today, i - days + 1)).map((t) => ({ t, key: dayKey(t), n: count(dayKey(t)) })), top = Math.max(4, ...list.map((d) => d.n)), step = Math.ceil(top / 4), end = step * 4, all = list.reduce((s, d) => s + d.n, 0), now = list.find((d) => d.key === at);
  const name = (t: number) => new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  return (
    <div className="rounded-lg border border-line bg-surface px-6 pb-5 pt-[21px] shadow-card">
      <div className="flex items-baseline justify-between gap-3"><p className="text-base font-medium text-ink">{title}</p><p className="text-13 text-ink-gray">{now ? `${name(now.t)}: ${now.n} ${unit}` : `${all} ${unit} in ${days} days`}</p></div>
      <div className="mt-5 flex h-52">
        <div className="flex w-8 shrink-0 flex-col justify-between pb-6 text-xs text-ink-gray">{[4, 3, 2, 1, 0].map((k) => <span key={k} className="-mt-2 leading-4">{k * step}</span>)}</div>
        <div className="relative min-w-0 flex-1">
          {[0, 1, 2, 3, 4].map((k) => <span key={k} aria-hidden className="absolute inset-x-0 h-px bg-line" style={{ bottom: `calc(24px + ${k * 25}% - ${k * 6}px)` }} />)}
          <div className="absolute inset-0 bottom-6 flex items-end gap-[3px]">
            {list.map((d) => (
              <button key={d.key} type="button" aria-label={`${name(d.t)}: ${d.n} ${unit}`} onMouseEnter={() => setAt(d.key)} onMouseLeave={() => setAt(null)} onClick={() => setAt(at === d.key ? null : d.key)} className="flex h-full min-w-0 flex-1 items-end justify-center">
                <span className={cx('w-full max-w-[26px] rounded-t', at === d.key ? 'bg-brand' : 'bg-[#53b1fd]')} style={{ height: d.n ? `max(4px, ${(d.n / end) * 100}%)` : 0 }} />
              </button>
            ))}
          </div>
          <div className="absolute inset-x-0 bottom-0 flex justify-between text-xs text-ink-gray"><span>{name(list[0].t)}</span><span>{name(list[Math.floor(days / 2)].t)}</span><span>{name(list[days - 1].t)}</span></div>
        </div>
      </div>
    </div>
  );
}

/** A soft round face, no person. The color goes by the name. */
export function Face({ name, size = 40 }: { name: string; size?: number }) {
  const c = ['#9be15d', '#84adff', '#fdb022', '#c4b5fd', '#5eead4', '#fda4af'][[...name].reduce((n, x) => n + x.charCodeAt(0), 0) % 6];
  return <svg width={size} height={size} viewBox="0 0 40 40" className="shrink-0" aria-hidden><path d="M20 4c9.500 0 16 6.400 16 15 0 7.200-4.700 12.700-11.500 14.300-.8 1.900-2.300 3.300-4.900 3.900.8-1.200 1-2.300.8-3.400C10.900 33.600 4 27.600 4 19 4 10.400 10.500 4 20 4z" fill={c} /><ellipse cx="14.500" cy="18" rx="2.200" ry="3.200" fill="#fff" /><ellipse cx="25.500" cy="18" rx="2.200" ry="3.200" fill="#fff" /><path d="M16 25c2.400 2 5.600 2 8 0" stroke="#fff" strokeWidth="1.800" strokeLinecap="round" fill="none" /></svg>;
}

/** The ways in an agent can have. WhatsApp and email aren't open for it, so they don't stand here. */
export const AGENT_CHANNELS: Channel[] = ['sms', 'instagram', 'facebook', 'webchat'];
export const channelName = (c: Channel) => (c === 'webchat' ? 'Website chat' : c === 'call' ? 'Phone' : CHANNEL_META[c].label);
export function ChannelMark({ channel, size = 28 }: { channel: Channel; size?: number }) {
  const m = CHANNEL_META[channel]; return <span title={channelName(channel)} className={cx('grid shrink-0 place-items-center rounded-full', m.badge)} style={{ width: size, height: size }}><m.Icon size={Math.round(size * 0.52)} /><span className="sr-only">{channelName(channel)}</span></span>;
}

export const MODES = [{ id: 'off', label: 'Off', line: 'The agent doesn\'t reply. Turn it on when you\'re ready.' }, { id: 'suggest', label: 'Suggestive', line: 'It writes the answer, and a person presses send.' }, { id: 'auto', label: 'Auto-pilot', line: 'It answers by itself, right away.' }] as const;
export type Mode = (typeof MODES)[number]['id'];
export function ModePill({ mode }: { mode: Mode }) {
  return <span className={cx('inline-flex h-7 items-center rounded-full px-2.5 text-sm font-medium', mode === 'auto' ? 'bg-good-soft text-good' : mode === 'suggest' ? 'bg-brand-soft text-brand-link' : 'bg-[#f2f4f7] text-ink-muted')}>{MODES.find((m) => m.id === mode)?.label}</span>;
}
/** Two or three words beside each other, one is chosen. */
export function Switch<T extends string>({ label, value, options, onChange, tour }: { label: string; value: T; options: readonly { id: T; label: string }[]; onChange: (v: T) => void; tour?: string }) {
  return (
    <div role="radiogroup" aria-label={label} data-tour={tour} className="inline-flex shrink-0 overflow-hidden rounded-md border border-line-strong bg-surface">
      {options.map((o, i) => <button key={o.id} type="button" role="radio" aria-checked={value === o.id} onClick={() => onChange(o.id)} className={cx('h-9 px-3 text-13 font-medium', i > 0 && 'border-l border-line-strong', value === o.id ? 'bg-brand-soft text-brand-link' : 'text-ink-strong hover:bg-surface-sunken')}>{o.label}</button>)}
    </div>
  );
}
export function OnOff({ on, onChange, label, tour }: { on: boolean; onChange: (on: boolean) => void; label: string; tour?: string }) {
  return <button type="button" role="switch" aria-checked={on} aria-label={label} data-tour={tour} onClick={() => onChange(!on)} className={cx('relative h-6 w-11 shrink-0 rounded-full transition-colors', on ? 'bg-brand' : 'bg-line-strong')}><span className={cx('absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-xs transition-[left]', on ? 'left-[22px]' : 'left-0.5')} /></button>;
}

export function SearchBox({ value, onChange, label, className, tour }: { value: string; onChange: (v: string) => void; label: string; className?: string; tour?: string }) {
  return <label className={cx('relative block', className)}><Search size={15} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-gray" /><input value={value} onChange={(e) => onChange(e.target.value)} placeholder={label} aria-label={label} data-tour={tour} className="field h-9 rounded-lg pl-8" /></label>;
}
/** A small menu on its button. `up`: over it, for a button at the bottom of the window. */
export function Menu({ label, face, className, up, right, width = 'w-44', children }: { label: string; face: ReactNode; className?: string; up?: boolean; right?: boolean; width?: string; children: (close: () => void) => ReactNode }) {
  const [open, setOpen] = useState(false), box = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!open) return; const out = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); }, key = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); }; document.addEventListener('mousedown', out); document.addEventListener('keydown', key); return () => { document.removeEventListener('mousedown', out); document.removeEventListener('keydown', key); }; }, [open]);
  return <div ref={box} className="relative"><button type="button" aria-label={label} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)} className={className}>{face}</button>{open && <div className={cx('animate-in absolute z-40 overflow-hidden rounded-lg border border-line bg-surface shadow-pop', up ? 'bottom-[calc(100%+6px)]' : 'top-[calc(100%+6px)]', right ? 'right-0' : 'left-0', width)}>{children(() => setOpen(false))}</div>}</div>;
}
export const MenuRow = ({ children, onClick, bad }: { children: ReactNode; onClick: () => void; bad?: boolean }) => <button type="button" onClick={onClick} className={cx('block w-full px-3.5 py-2 text-left text-sm hover:bg-surface-sunken', bad ? 'text-bad' : 'text-ink')}>{children}</button>;

/** Press or Enter sends. Shift and Enter is a new line. */
export function TalkField({ label, placeholder, onSend, tour, disabled, rows = 1, className, children, start = '', mentions, idle, above, tail, ready }: { /** Over the words, like what was added to them. */ above?: ReactNode; /** Beside Send, and it may change the words. */ tail?: (words: string, set: (w: string) => void) => ReactNode; /** It can go without a word. */ ready?: boolean; mentions?: string[]; /** Stands where Send is as long as nothing is written. */ idle?: ReactNode; label: string; placeholder: string; onSend: (words: string) => void; tour?: string; disabled?: boolean; rows?: number; className?: string; children?: ReactNode; start?: string }) {
  const [words, setWords] = useState(start), box = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { const b = box.current; if (!b) return; b.style.height = 'auto'; b.style.height = `${Math.min(160, Math.max(b.scrollHeight, rows * 22 + 4))}px`; }, [words, rows]);
  const asked = mentions && words.match(/@([\w' ]{0,24})$/)?.[1], found = asked === undefined || asked === null ? [] : mentions!.filter((m) => m.toLowerCase().split(' ').some((x) => x.startsWith(asked.trim().toLowerCase()))).slice(0, 6);
  const send = () => { const w = words.trim(); if ((!w && !ready) || disabled) return; setWords(''); onSend(w); };
  return (
    <form onSubmit={(e) => { e.preventDefault(); send(); }} className={cx('relative rounded-[20px] border border-line-strong bg-surface shadow-[0_4px_16px_-6px_rgb(16_24_40/0.12)] focus-within:border-brand-line', className)}>
      {found.length > 0 && <ul className="absolute bottom-full left-3 z-20 mb-1 w-64 rounded-lg border border-line bg-surface p-1 shadow-pop">{found.map((m) => <li key={m}><button type="button" onClick={() => { setWords(words.replace(/@[\w' ]*$/, `${m} `)); box.current?.focus(); }} className="block w-full truncate rounded px-2.5 py-1.5 text-left text-sm text-ink hover:bg-surface-sunken">{m}</button></li>)}</ul>}
      {above}
      <label className="block px-4 pt-3"><span className="sr-only">{label}</span><textarea ref={box} value={words} rows={rows} data-tour={tour} onChange={(e) => setWords(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (found.length && asked) setWords(words.replace(/@[\w' ]*$/, `${found[0]} `)); else send(); } }} placeholder={placeholder} className="block w-full resize-none bg-transparent text-sm leading-[22px] text-ink outline-none placeholder:text-ink-gray" /></label>
      <div className="flex items-center gap-2 px-3 pb-2.5 pt-1"><div className="flex min-w-0 flex-1 items-center gap-2">{children}</div>{tail?.(words, setWords)}{idle && !words.trim() && !ready ? idle : <button type="submit" disabled={(!words.trim() && !ready) || disabled} aria-label="Send" className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand text-white hover:bg-brand-link disabled:bg-brand-off"><ArrowUp size={17} /></button>}</div>
    </form>
  );
}
export const Pill = ({ children, onClick, icon, tour }: { children: ReactNode; onClick: () => void; icon?: ReactNode; tour?: string }) => <button type="button" onClick={onClick} data-tour={tour} className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-line-strong bg-surface px-3 py-1 text-left text-13 font-medium text-ink-strong hover:bg-surface-sunken">{icon}{children}</button>;
export const Chip = ({ children, onRemove, label }: { children: ReactNode; onRemove?: () => void; label?: string }) => <span className="inline-flex min-h-7 max-w-full items-center gap-1.5 rounded-md bg-[#f2f4f7] px-2 py-1 text-13 text-ink-strong"><span className="min-w-0">{children}</span>{onRemove && <button type="button" onClick={onRemove} aria-label={label ?? 'Take out'} className="shrink-0 rounded text-ink-gray hover:text-ink"><X size={13} /></button>}</span>;

/** A panel from the right. Closes with X, Escape and a press beside it. */
export function Drawer({ title, line, onClose, children, foot }: { title: string; line?: string; onClose: () => void; children: ReactNode; foot?: ReactNode }) {
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [onClose]);
  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={title}>
      <button aria-label="Close" tabIndex={-1} className="absolute inset-0 cursor-default bg-ink/40" onClick={onClose} />
      <section className="animate-side absolute inset-y-0 right-0 flex w-[500px] max-w-full flex-col bg-surface shadow-pop">
        <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4"><div className="min-w-0"><h2 className="truncate text-base font-semibold text-ink">{title}</h2>{line && <p className="mt-0.5 text-13 text-ink-gray">{line}</p>}</div><button type="button" onClick={onClose} aria-label="Close" className="grid h-8 w-8 shrink-0 place-items-center rounded-md text-ink-gray hover:bg-surface-sunken"><X size={18} /></button></div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {foot && <div className="flex justify-end gap-2.5 border-t border-line px-5 py-3">{foot}</div>}
      </section>
    </div>
  );
}
/** Keeps a list that grows at its end in view. */
export function useBottom(dep: unknown) { const ref = useRef<HTMLDivElement>(null); useEffect(() => { const el = ref.current; if (el) el.scrollTop = el.scrollHeight; }, [dep]); return ref; }

// ── counted out of the talks ──────────────────────────────────────────────
/** Two halves on grey, the chosen one is white. */
export function Two<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: readonly (readonly [T, string])[]; onChange: (v: T) => void }) {
  return <div role="tablist" aria-label={label} className="flex h-10 shrink-0 rounded bg-[#f2f4f7] p-[3px]">{options.map(([id, l]) => <button key={id} type="button" role="tab" aria-selected={value === id} onClick={() => onChange(id)} className={cx('w-[109px] rounded text-sm font-semibold text-ink', value === id && 'border border-line bg-surface')}>{l}</button>)}</div>;
}
/** From the first of the month until today. In the first week of a month: the last thirty days. */
export const thisMonth = (): Span => { const d = new Date(), first = d.getDate() > 7 ? new Date(d.getFullYear(), d.getMonth(), 1) : new Date(addDays(startOfDay(+d), -29)); return { from: fieldDay(first.toISOString()), to: fieldDay(d.toISOString()) }; };
export const daysOf = (v: Span) => { const end = v.to || fieldDay(new Date().toISOString()), from = v.from || fieldDay(new Date(addDays(startOfDay(+new Date(`${end}T12:00:00`)), -29)).toISOString()); return { days: Math.max(1, Math.min(92, Math.round((+new Date(`${end}T12:00:00`) - +new Date(`${from}T12:00:00`)) / 864e5) + 1)), until: end }; };
export const RANGES = [{ value: '7', label: 'Last 7 days' }, { value: '30', label: 'Last 30 days' }, { value: '90', label: 'Last 90 days' }];
export const inDays = (l: AgentSession[], days: number) => { const from = addDays(startOfDay(Date.now()), 1 - days); return l.filter((x) => +new Date(x.at) >= from); };
export const booked = (x: AgentSession) => x.did.filter((d) => /^book/i.test(d)).length;
export const handed = (x: AgentSession) => (x.did.some((d) => /hand|message|passed/i.test(d)) ? 1 : 0);
export const onDate = (iso: string) => new Date(iso).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
export const atHour = (iso: string) => new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
/** As the lists of agents write a day: 18 Dec 2026, 03.51 PM. */
export const dayFirst = (iso: string) => { const d = new Date(iso); return `${String(d.getDate()).padStart(2, '0')} ${d.toLocaleDateString('en-US', { month: 'short' })} ${d.getFullYear()}, ${d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }).replace(':', '.')}`; };
export const TH = 'h-9 whitespace-nowrap border-b border-line bg-surface-sunken px-3 text-left text-13 font-semibold text-ink-muted';
export const TD = 'border-b border-line px-3 py-2.5 align-middle text-sm text-ink';
