/** What only a page can show: a form that can be filled in, hours to pick, a map, the reviews, the way to the other pages. */
import { useMemo } from 'react';
import { MapPin } from 'lucide-react';
import type { ID } from '@/types';
import type { Bit } from '@/data/bits';
import { useStore } from '@/store/useStore';
import { nextOpen } from '@/data/hours';
import { cx } from '@/utils';
import { onColor } from '../../office/kit';
import { FormView } from './FormView';
import { Stars } from '../SiteView';

export interface SlotCtx { color: string; small?: boolean; dark?: boolean; preview?: boolean; onSent?: (contactId: ID) => void; onButton?: (words: string) => void; onPage?: (id: ID) => void; onLink?: (to: string, words: string) => void; here?: ID }
export function Slot({ b, c }: { b: Bit; c: SlotCtx }) {
  const s = useStore();
  if (b.kind === 'form') { const f = s.forms.find((x) => x.id === b.of) ?? s.forms[0]; return f ? <div className="mx-auto max-w-[540px]"><FormView key={f.id} form={f} color={c.color} small={c.small} onSent={c.onSent} preview={c.preview} onLeave={(to) => c.onLink?.(to, '')} /></div> : <p className="text-sm">No form yet.</p>; }
  if (b.kind === 'survey') { const f = s.surveys.find((x) => x.id === b.of) ?? s.surveys[0]; return f ? <div className="mx-auto max-w-[540px]"><FormView key={f.id} form={f} color={c.color} small={c.small} preview={c.preview} send={(v) => { s.answerSurvey('surveys', f.id, v); return ''; }} /></div> : <p className="text-sm">No survey yet.</p>; }
  if (b.kind === 'calendar') return <Hours b={b} c={c} />; if (b.kind === 'map') return <Map color={c.color} />;
  if (b.kind === 'reviews') { const l = s.reviews.filter((r) => r.rating >= 4).slice(0, c.small ? 2 : 3); return <div className={cx('grid gap-4', c.small ? 'grid-cols-1' : 'grid-cols-3')}>{l.map((r) => <div key={r.id} className={cx('rounded-xl border p-5', c.dark ? 'border-white/15 bg-white/5' : 'border-line bg-white text-ink')}><Stars n={r.rating} /><p className="mt-3 text-sm leading-6">{r.text}</p><p className="mt-3 text-13 font-medium opacity-75">{r.author}</p></div>)}</div>; }
  if (b.kind === 'menu') return <nav className={cx('flex flex-wrap gap-x-6 gap-y-2 text-[15px] font-medium', b.align === 'left' ? 'justify-start' : b.align === 'right' ? 'justify-end' : 'justify-center')}>{s.pages.filter((p) => p.published && p.id !== c.here).slice(0, 6).map((p) => <button key={p.id} type="button" onClick={() => (c.onPage ? c.onPage(p.id) : c.onButton?.(p.name))} className="min-h-[36px] hover:underline">{p.name}</button>)}</nav>;
  return null;
}
function Hours({ b, c }: { b: Bit; c: SlotCtx }) {
  const cal = useStore((s) => s.calendars.find((x) => x.id === b.of) ?? s.calendars[0]), hours = useStore((s) => s.account.hours), days = useMemo(() => { const out: number[][] = []; let t = Date.now() + 36e5; while (out.length < 3) { const n = nextOpen(t, hours), d = new Date(n); d.setMinutes(d.getMinutes() > 30 ? 60 : d.getMinutes() ? 30 : 0, 0, 0); out.push([0, 90, 210].map((m) => +d + m * 6e4)); const x = new Date(n); x.setHours(23, 59, 0, 0); t = +x; } return out; }, [hours]);
  return <div className="mx-auto max-w-[620px] rounded-2xl bg-white p-5 text-ink shadow-pop"><p className="mb-3 text-center text-base font-semibold">{cal?.name ?? 'Pick a time'}</p><div className={cx('grid gap-3', c.small ? 'grid-cols-1' : 'grid-cols-3')}>{days.map((l) => <div key={l[0]}><p className="mb-2 text-center text-13 font-medium text-ink-gray">{new Date(l[0]).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</p><div className="space-y-2">{l.map((t) => <button key={t} type="button" onClick={() => c.onButton?.('Book')} className="h-11 w-full rounded-lg border text-sm font-semibold" style={{ borderColor: c.color, color: c.color }}>{new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</button>)}</div></div>)}</div><button type="button" onClick={() => c.onButton?.('Book')} className="mt-4 h-12 w-full rounded-lg text-base font-semibold" style={{ background: c.color, color: onColor(c.color) }}>{b.text || 'Pick a time'}</button></div>;
}
function Map({ color }: { color: string }) { const a = useStore((s) => s.account); return <div className="relative h-[240px] overflow-hidden rounded-xl bg-[#e8eef4] text-ink"><svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden><path d="M-10 190 Q120 150 200 170 T420 120" stroke="#bcd3e8" strokeWidth="26" fill="none" /><g stroke="#fff" strokeWidth="9" fill="none"><path d="M0 60 H400 M0 120 H400 M70 0 V240 M170 0 V240 M285 0 V240 M340 0 L230 240" /></g><g stroke="#fff" strokeWidth="4" fill="none"><path d="M0 90 H400 M120 0 V240 M225 0 V240" /></g><rect x="185" y="70" width="34" height="42" rx="3" fill="#cfe3cf" /></svg><span className="absolute left-1/2 top-[42%] -translate-x-1/2 -translate-y-full" style={{ color }}><MapPin size={42} fill="currentColor" stroke="#fff" /></span><span className="absolute inset-x-3 bottom-3 rounded-lg bg-white px-3 py-2 text-13 font-medium shadow-card">{a.name}<span className="block font-normal text-ink-gray">{a.street}, {a.town}, {a.state} {a.zip}</span></span></div>; }
