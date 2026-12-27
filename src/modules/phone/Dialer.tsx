/** The phone sign on top: numbers, the last calls, the people. A press calls, and somebody picks up. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, Clock, Contact2, Delete, Grid3x3, GripHorizontal, ListVideo, Phone as Handset, PhoneIncoming, PhoneMissed, PhoneOutgoing, Search, Settings, Voicemail, X } from 'lucide-react';
import type { Contact } from '@/types';
import { useStore } from '@/store/useStore';
import { Avatar } from '@/components/ui/primitives';
import { phoneWords } from '@/components/talk/channels';
import { callOut, useCall } from '@/people/call';
import { cx, fullName, relativeTime } from '@/utils';

const KEYS = [['1', ''], ['2', 'ABC'], ['3', 'DEF'], ['4', 'GHI'], ['5', 'JKL'], ['6', 'MNO'], ['7', 'PQRS'], ['8', 'TUV'], ['9', 'WXYZ'], ['*', ''], ['0', '+'], ['#', '']];
type Part = 'last' | 'people' | 'keys' | 'voice' | 'queue';
const PARTS = [['last', 'Recents', Clock], ['people', 'Contacts', Contact2], ['keys', 'Keypad', Grid3x3], ['voice', 'Voicemail', Voicemail], ['queue', 'Queue', ListVideo]] as const;
const ICON = { inbound: PhoneIncoming, outbound: PhoneOutgoing, missed: PhoneMissed };
const digits = (s: string) => s.replace(/\D/g, '').replace(/^1(?=\d{10})/, '');
export const byNumber = (l: Contact[], n: string) => { const d = digits(n); return d.length >= 7 ? l.find((c) => digits(c.phone).endsWith(d)) : l.find((c) => n.trim() && fullName(c).trim().toLowerCase() === n.trim().toLowerCase()); };

export function Dialer() {
  const open = useStore((s) => s.dialerOpen), prefill = useStore((s) => s.dialerPrefill), close = useStore((s) => s.closeDialer), contacts = useStore((s) => s.contacts), calls = useStore((s) => s.calls), numbers = useStore((s) => s.phoneNumbers);
  const [n, setN] = useState(''), [tab, setTab] = useState<Part>('keys'), [from, setFrom] = useState(''), who = byNumber(contacts, n), active = numbers.filter((x) => x.status === 'active');
  const start = (c?: Contact) => { if (!c) return; close(); setN(''); void callOut(c.id); };
  // the phone sign beside a name calls that person right away
  useEffect(() => { if (!open || !prefill) return; const c = byNumber(contacts, prefill); if (c) start(c); else setN(prefill); }, [open, prefill]); // eslint-disable-line react-hooks/exhaustive-deps
  // it never lies over a call, nor over the next page
  const go = useNavigate(), [pick, setPick] = useState(false), [shift, setShift] = useState({ x: 0, y: 0 }), drag = useRef<{ x: number; y: number } | null>(null);
  const { pathname } = useLocation(), at = useRef(pathname); useEffect(() => useCall.subscribe((s, was) => { if (s.call && s.call.id !== was.call?.id) { close(); setN(''); } }), []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (at.current === pathname) return; at.current = pathname; close(); setN(''); }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps
  const found = useMemo(() => { const w = n.trim().toLowerCase(), d = digits(n); return contacts.filter((c) => !w || fullName(c).toLowerCase().includes(w) || (d.length > 1 && digits(c.phone).includes(d))); }, [contacts, n]);
  const last = useMemo(() => calls.filter((k, i) => calls.findIndex((x) => x.contactId === k.contactId) === i).slice(0, 12), [calls]);
  if (!open || (prefill && byNumber(contacts, prefill))) return null;
  const list = (l: Contact[]) => l.map((c) => <button type="button" key={c.id} onClick={() => start(c)} className="group flex h-14 w-full items-center gap-3 rounded-lg px-2 text-left hover:bg-surface-sunken"><Avatar name={fullName(c)} size="sm" /><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium text-ink">{fullName(c)}</span><span className="block text-xs text-ink-gray">{phoneWords(c.phone)}</span></span><Handset size={16} className="text-ink-subtle group-hover:text-good" /></button>);
  const mine = active.find((x) => x.id === from) ?? active[0], voices = calls.filter((k) => k.voicemailTranscript), hint = n ? (who ? [who] : found.slice(0, 1)) : [];
  const nothing = (words: string) => <p className="px-6 pt-24 text-center text-sm text-ink-gray">{words}</p>;
  const line = (k: (typeof calls)[number], under: string) => { const c = contacts.find((x) => x.id === k.contactId), I = ICON[k.direction]; return c && <button type="button" key={k.id} onClick={() => start(c)} className="flex min-h-[56px] w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left hover:bg-surface-sunken"><I size={16} className={cx('shrink-0', k.direction === 'missed' ? 'text-bad' : 'text-good')} /><span className="min-w-0 flex-1"><span className={cx('block truncate text-sm font-medium', k.direction === 'missed' ? 'text-bad' : 'text-ink')}>{fullName(c)}</span><span className="line-clamp-2 block text-xs text-ink-gray">{under}</span></span><span className="shrink-0 text-xs text-ink-gray">{relativeTime(k.createdAt)}</span></button>; };
  const field = <label className="relative block">{tab === 'people' && <Search size={15} className="absolute left-3 top-3 text-ink-gray" />}<input autoFocus aria-label="Name or number" value={n} onChange={(e) => setN(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') start(who ?? (found.length === 1 ? found[0] : undefined)); }} placeholder={tab === 'people' ? 'Search contacts' : 'Enter name or number'} className={tab === 'people' ? 'field h-10 pl-9' : 'h-12 w-full bg-transparent px-10 text-center text-xl font-medium text-ink outline-none placeholder:text-base placeholder:font-normal placeholder:text-ink-subtle'} />{n && <button type="button" aria-label="Delete" onClick={() => setN(n.slice(0, -1))} className={cx('absolute right-2 text-ink-gray', tab === 'people' ? 'top-2.5' : 'top-3.5')}><Delete size={20} strokeWidth={1.6} /></button>}</label>;
  return (
    <section data-tour="topbar.dialer" aria-label="Dialer" style={{ transform: `translate(${shift.x}px, ${shift.y}px)` }} className="fixed right-4 top-[56px] z-50 flex h-[min(696px,calc(100%-72px))] w-[356px] flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-pop">
      <div aria-label="Move" onPointerDown={(e) => { drag.current = { x: e.clientX - shift.x, y: e.clientY - shift.y }; e.currentTarget.setPointerCapture?.(e.pointerId); }} onPointerMove={(e) => { if (drag.current) setShift({ x: Math.min(0, e.clientX - drag.current.x), y: Math.max(0, e.clientY - drag.current.y) }); }} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }} className="grid h-6 shrink-0 cursor-move touch-none place-items-center bg-brand-soft text-ink-gray"><GripHorizontal size={16} /></div>
      <div className="relative flex shrink-0 items-start px-4 pb-2 pt-3">
        <button type="button" aria-label="Calling From" aria-expanded={pick} onClick={() => setPick(!pick)} className="min-w-0 flex-1 text-left"><span className="block text-[15px] font-semibold leading-5 text-ink">Calling From</span><span className="mt-0.5 flex items-center gap-1 text-13 text-ink-gray"><span className="truncate">{mine ? `${mine.label} • ${mine.number}` : 'No number yet'}</span><ChevronDown size={14} className="shrink-0" /></span></button>
        <button type="button" aria-label="Phone settings" title="Phone settings" onClick={() => { close(); go('/settings/phones'); }} className="grid h-8 w-8 shrink-0 place-items-center rounded-md text-ink-gray hover:bg-surface-sunken"><Settings size={18} strokeWidth={1.7} /></button>
        {pick && <div role="listbox" className="absolute left-4 right-4 top-[56px] z-10 rounded-lg border border-line bg-surface p-1 shadow-pop">{active.map((x) => <button type="button" role="option" aria-selected={x.id === mine?.id} key={x.id} onClick={() => { setFrom(x.id); setPick(false); }} className={cx('block w-full rounded-md px-3 py-2 text-left text-sm hover:bg-surface-sunken', x.id === mine?.id ? 'font-medium text-brand' : 'text-ink')}>{x.label}<span className="block text-xs font-normal text-ink-gray">{x.number}</span></button>)}</div>}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-4">
        {tab === 'keys' && <div className="flex min-h-full flex-col justify-end pb-3">
          {field}
          <div className="h-14">{hint.length ? list(hint) : n ? <p className="pt-4 text-center text-13 text-ink-gray">Nobody with this number. Pick somebody from Contacts.</p> : null}</div>
          <div className="mx-auto mt-2 grid w-[264px] grid-cols-3 justify-items-center gap-y-3">{KEYS.map(([k, sub]) => <button type="button" key={k} onClick={() => setN(n + k)} className="flex h-16 w-16 flex-col items-center justify-center rounded-full bg-surface-sunken text-xl font-medium leading-6 text-ink hover:bg-line">{k}{sub && <span className="text-10 font-normal leading-3 text-ink-gray">{sub}</span>}</button>)}
            <span /><button type="button" aria-label="Call" data-tour="phone.callButton" disabled={!who && found.length !== 1} onClick={() => start(who ?? found[0])} className="grid h-16 w-16 place-items-center rounded-full bg-[#17a34a] text-white disabled:opacity-50"><Handset size={24} /></button><button type="button" aria-label="Close" onClick={close} className="grid h-16 w-16 place-items-center rounded-full text-ink-gray hover:bg-surface-sunken"><X size={22} /></button></div>
        </div>}
        {tab === 'last' && (last.length ? last.map((k) => line(k, phoneWords(contacts.find((x) => x.id === k.contactId)?.phone ?? ''))) : nothing('No calls yet.'))}
        {tab === 'people' && <><div className="sticky top-0 bg-surface pb-2">{field}</div>{found.length ? list(found.slice(0, 40)) : nothing('Nobody by that name.')}</>}
        {tab === 'voice' && (voices.length ? voices.slice(0, 20).map((k) => line(k, k.voicemailTranscript ?? '')) : nothing('No voicemail. The AI picked up every call.'))}
        {tab === 'queue' && nothing('Nobody is waiting on the line.')}
      </div>
      <div className="grid shrink-0 grid-cols-5 border-t border-line px-1 py-2">{PARTS.map(([id, label, I]) => <button type="button" key={id} aria-pressed={tab === id} onClick={() => setTab(id)} className={cx('flex h-[52px] flex-col items-center justify-center gap-1 rounded-xl text-10', tab === id ? 'bg-surface-sunken font-medium text-ink' : 'text-ink-gray hover:text-ink')}><I size={18} strokeWidth={1.7} />{label}</button>)}</div>
    </section>
  );
}
