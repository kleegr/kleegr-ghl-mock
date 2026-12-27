/** How the parts look: in an email, on a page, in a pop-up. The same view in the builder and at the customer. */
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { ChevronDown, Facebook, Globe, Instagram, Linkedin, Music2, Play, Youtube } from 'lucide-react';
import { merged, type Bit, type Known, type Row } from '@/data/bits';
import { useStore } from '@/store/useStore';
import { usePref } from '@/modules/settings/usePref';
import { cx } from '@/utils';
import { onColor, usd } from '../office/kit';
import { Shot } from './Shot';

export interface Dress { mail?: boolean; color: string; ink: string; paper: string; font: string; link: string; dark?: boolean }
export interface Ctx { look: Dress; phone?: boolean; who?: Known; press?: (b: Bit) => void; /** Forms, calendars, reviews: a page knows how to show them. */ slot?: (b: Bit) => ReactNode; off?: () => void }
export const SOCIAL: Record<string, [string, string, React.ElementType]> = { facebook: ['Facebook', '#1877f2', Facebook], instagram: ['Instagram', '#d62976', Instagram], linkedin: ['LinkedIn', '#0a66c2', Linkedin], youtube: ['YouTube', '#ff0000', Youtube], tiktok: ['TikTok', '#111111', Music2], website: ['Website', '#475467', Globe] };
/** The size a kind has as long as he doesn't pick one. */
export const sizeOf = (b: Bit, mail?: boolean, phone?: boolean) => { const n = b.size ?? (b.kind === 'head' ? (mail ? 26 : 44) : b.kind === 'sub' ? (mail ? 19 : 22) : b.kind === 'button' ? (mail ? 15 : 17) : b.kind === 'foot' ? 12 : mail ? 15 : 17); return phone && n > 26 ? Math.max(24, Math.round(n * 0.68)) : n; };
export const padOf = (b: Bit) => b.pad ?? (b.kind === 'space' ? 0 : b.kind === 'line' ? 12 : 8);
const JUSTIFY = { left: 'flex-start', center: 'center', right: 'flex-end' };

export const wordStyle = (b: Bit, c: Ctx): CSSProperties => ({ fontSize: sizeOf(b, c.look.mail, c.phone), lineHeight: b.kind === 'head' ? 1.18 : 1.55, fontWeight: (b.bold ?? b.kind === 'head') ? 700 : b.kind === 'sub' ? 500 : 400, fontStyle: b.italic ? 'italic' : undefined, textDecoration: b.under ? 'underline' : undefined, color: b.color ?? c.look.ink, textAlign: b.align ?? 'left', fontFamily: b.font ?? c.look.font, letterSpacing: b.space ? `${b.space}px` : undefined, background: b.bg, borderRadius: b.bg ? b.round ?? 6 : undefined, padding: b.bg ? '10px 14px' : undefined });
function Timer({ id, color }: { id?: string; color: string }) {
  const t = useStore((s) => s.timers.find((x) => x.id === id) ?? s.timers[0]), [now, tick] = useState(Date.now()); useEffect(() => { const i = setInterval(() => tick(Date.now()), 1000); return () => clearInterval(i); }, []);
  const s = Math.max(0, Math.floor(((t ? +new Date(t.ends) : now) - now) / 1000)), bg = t?.color ?? color; return <span className="inline-flex gap-1.5">{([[Math.floor(s / 86400), 'days'], [Math.floor(s / 3600) % 24, 'hours'], [Math.floor(s / 60) % 60, 'min'], [s % 60, 'sec']] as const).map(([n, w]) => <span key={w} className="grid min-w-[52px] place-items-center rounded-md px-1.5 py-2" style={{ background: bg, color: onColor(bg) }}><b className="text-xl font-bold tabular-nums leading-6">{String(n).padStart(2, '0')}</b><span className="text-[10px] opacity-90">{w}</span></span>)}</span>;
}
function Faq({ b, c }: { b: Bit; c: Ctx }) { const [at, setAt] = useState(0); return <div className="divide-y" style={{ borderColor: '#eaecf0' }}>{(b.items ?? []).map((x, i) => <div key={i} className="py-3"><button type="button" aria-expanded={at === i} onClick={() => setAt(at === i ? -1 : i)} className="flex w-full items-center gap-3 text-left text-base font-semibold" style={{ color: b.color ?? c.look.ink }}><span className="flex-1">{x.q}</span><ChevronDown size={18} className={cx('shrink-0 transition-transform', at === i && 'rotate-180')} /></button>{at === i && <p className="mt-2 whitespace-pre-wrap text-[15px] leading-6 opacity-80" style={{ color: c.look.ink }}>{x.a}</p>}</div>)}</div>; }
/** The line under every email: who it's from, and the way out. */
export function Foot({ b, c }: { b?: Bit; c: Ctx }) {
  const a = useStore((s) => s.account), [foot] = usePref('mail.foot', `${a.name}, ${a.town}. ${a.phone}`), [off] = usePref('mail.stop', true), [word] = usePref('mail.stopWords', 'Unsubscribe');
  return <p style={{ fontSize: b?.size ?? 12, color: b?.color ?? '#667085', textAlign: b?.align ?? 'center', lineHeight: 1.6 }} className="whitespace-pre-wrap">{merged(b?.text || foot, c.who, a)}{off && <> <button type="button" data-tour="mail.unsubscribe" onClick={c.off} className="underline">{word}</button></>}</p>;
}

export function BitView({ b, c, words }: { b: Bit; c: Ctx; /** In the builder: what stands in the place of the words while he writes. */ words?: ReactNode }) {
  const a = useStore((s) => s.account), goods = useStore((s) => s.products), t = merged(b.text ?? '', c.who, a), press = () => c.press?.(b), align = b.align ?? (b.kind === 'button' && c.look.mail ? 'left' : ['text', 'head', 'sub', 'list'].includes(b.kind) ? 'left' : 'center'), row: CSSProperties = { display: 'flex', justifyContent: JUSTIFY[align] };
  switch (b.kind) {
    case 'text': case 'head': case 'sub': { const st = wordStyle(b, c); if (words) return <div style={st}>{words}</div>; const T = b.kind === 'head' ? 'h2' : 'p'; return <T style={st} className="whitespace-pre-wrap">{b.to ? <button type="button" onClick={press} style={{ textAlign: st.textAlign }} className="w-full">{t}</button> : t || <span className="opacity-40">Text</span>}</T>; }
    case 'list': { const st = wordStyle(b, c); return words ? <div style={st}>{words}</div> : <ul style={st} className="space-y-1.5">{t.split('\n').filter(Boolean).map((x, i) => <li key={i} className="flex gap-2.5"><span style={{ color: b.bg ? undefined : c.look.color }} className="font-bold">✓</span><span className="flex-1">{x}</span></li>)}</ul>; }
    case 'image': return <div style={row}><button type="button" tabIndex={b.to ? 0 : -1} aria-label={b.alt || 'Picture'} onClick={press} className={cx('block overflow-hidden', !b.to && 'cursor-default')} style={{ width: `${b.wide ?? 100}%`, borderRadius: b.round ?? 8 }}><Shot src={b.src} color={c.look.color} height={b.high ?? (c.phone ? 170 : c.look.mail ? 210 : 280)} alt={b.alt} /></button></div>;
    case 'video': return <div style={row}><button type="button" aria-label={b.alt || 'Video'} onClick={press} className="relative block overflow-hidden" style={{ width: `${b.wide ?? 100}%`, borderRadius: b.round ?? 8 }}><Shot src={b.src} color={c.look.color} height={b.high ?? (c.phone ? 190 : 300)} /><span className="absolute inset-0 grid place-items-center"><span className="grid h-16 w-16 place-items-center rounded-full bg-white/95 shadow-pop" style={{ color: c.look.color }}><Play size={28} fill="currentColor" /></span></span></button></div>;
    case 'button': { const bg = b.bg ?? c.look.color, st: CSSProperties = { background: bg, color: b.color ?? onColor(bg), borderRadius: b.round ?? 6, fontSize: sizeOf(b, c.look.mail, c.phone), fontWeight: (b.bold ?? true) ? 600 : 400, fontFamily: b.font ?? c.look.font, padding: `${b.tall ?? 12}px 24px`, width: b.wide === 100 ? '100%' : undefined, textAlign: 'center' }; return <div style={row}>{words ? <div style={{ ...st, minWidth: 120 }}>{words}</div> : <button type="button" data-bitbutton="" onClick={press} style={st}>{t || 'Button'}</button>}</div>; }
    case 'line': return <div style={row}><span style={{ width: `${b.wide ?? 100}%`, borderTop: `${b.high ?? 1}px solid ${b.color ?? '#d0d5dd'}` }} /></div>;
    case 'space': return <div style={{ height: b.tall ?? 32 }} />;
    case 'logo': return <div style={row}><span className="flex items-center gap-2.5"><span className="grid place-items-center rounded-lg font-bold" style={{ width: b.size ?? 42, height: b.size ?? 42, background: c.look.color, color: onColor(c.look.color), fontSize: (b.size ?? 42) / 2.7 }}>{a.logoText}</span>{b.text !== '-' && <b style={{ color: b.color ?? c.look.ink, fontFamily: c.look.font }} className="text-[17px]">{b.text || a.name}</b>}</span></div>;
    case 'social': return <div style={{ ...row, gap: 10 }}>{(b.on ?? ['facebook', 'instagram', 'website']).filter((k) => SOCIAL[k]).map((k) => { const [n, col, I] = SOCIAL[k]; return <span key={k} title={n} aria-label={n} className="grid place-items-center text-white" style={{ width: b.size ?? 34, height: b.size ?? 34, background: b.bg ?? col, borderRadius: b.round ?? 99 }}><I size={(b.size ?? 34) * 0.52} /></span>; })}</div>;
    case 'timer': return <div style={row}><Timer id={b.of} color={c.look.color} /></div>;
    case 'product': { const p = goods.find((x) => x.id === b.of) ?? goods[0]; return !p ? null : <div className="overflow-hidden rounded-xl border border-line bg-white text-ink"><Shot src={p.name} color={c.look.color} height={150} /><div className="p-4"><p className="text-base font-semibold">{p.name}</p>{p.about && <p className="mt-1 line-clamp-2 text-sm text-ink-muted">{p.about}</p>}<p className="mt-2 flex items-center justify-between"><b className="text-lg">{p.price ? usd(p.price) : 'Ask us'}</b><button type="button" onClick={press} className="rounded-md px-4 py-2 text-sm font-semibold" style={{ background: c.look.color, color: onColor(c.look.color) }}>{b.text || (p.price ? 'Buy now' : 'Ask for a price')}</button></p></div></div>; }
    case 'code': return <iframe title="Your code" sandbox="" srcDoc={`<body style="margin:0;font:15px Arial;color:#101828">${b.text || '<p style="color:#667085">Your code shows here.</p>'}</body>`} className="block w-full border-0" style={{ height: b.tall ?? 90 }} />;
    case 'foot': return <Foot b={b} c={c} />;
    case 'faq': return <Faq b={b} c={c} />;
    case 'progress': return <div className="overflow-hidden rounded-full" style={{ background: `${b.bg ?? c.look.color}26` }}><div className="py-1.5 text-center text-13 font-semibold" style={{ width: `${b.wide ?? 60}%`, background: b.bg ?? c.look.color, color: onColor(b.bg ?? c.look.color) }}>{t || `${b.wide ?? 60}%`}</div></div>;
    default: return <>{c.slot?.(b) ?? <p className="rounded-lg border border-dashed border-line-strong py-8 text-center text-sm text-ink-gray">{b.kind}</p>}</>;
  }
}
export const gone = (x: { hide?: 'phone' | 'computer' }, phone?: boolean) => x.hide === (phone ? 'phone' : 'computer');
/** All of it, for whoever reads it. */
export function Rows({ rows, c }: { rows: Row[]; c: Ctx }) {
  return <>{rows.filter((r) => !gone(r, c.phone)).map((r) => <div key={r.id} style={{ background: r.bg, padding: r.full ? 0 : `${r.pad ?? 8}px ${c.phone ? 18 : c.look.mail ? 28 : 40}px` }}><div style={gridOf(r, c.phone)}>{r.cols.map((col, i) => <div key={i} className="min-w-0">{col.filter((b) => !gone(b, c.phone)).map((b) => <div key={b.id} data-id={b.id} style={{ padding: b.kind === 'part' ? 0 : `${padOf(b)}px 0` }}><BitView b={b} c={c} /></div>)}</div>)}</div></div>)}</>;
}
export const gridOf = (r: Row, phone?: boolean): CSSProperties => ({ display: 'grid', gap: 20, alignItems: 'start', gridTemplateColumns: phone && !r.side ? '1fr' : (r.share ?? r.cols.map(() => 1)).map((n) => `minmax(0,${n}fr)`).join(' ') });
