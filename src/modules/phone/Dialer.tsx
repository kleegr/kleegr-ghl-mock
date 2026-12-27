/**
 * The phone sign on top: numbers, the last calls, the people. A press calls, and somebody picks up, whatever he dialed (src/people/dial.ts). The green button is never dead: with nothing
 * dialed it brings the last number back, and what can't be called says so in one line. Once his finger was on the pad it stays open, also when the page under it changes.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, Clock, Contact2, Delete, Grid3x3, GripHorizontal, ListVideo, Phone as Handset, PhoneIncoming, PhoneMissed, PhoneOutgoing, Search, Settings, Voicemail, X } from 'lucide-react';
import type { Contact } from '@/types';
import { useStore } from '@/store/useStore';
import { Avatar } from '@/components/ui/primitives';
import { phoneWords } from '@/components/talk/channels';
import { callOut, useCall } from '@/people/call';
import { framed } from '@/frame/parts';
import { byNumber, dial, isDialed, lastDialed, likely } from '@/people/dial';
import { cx, fullName, relativeTime } from '@/utils';

const KEYS = [['1', ''], ['2', 'ABC'], ['3', 'DEF'], ['4', 'GHI'], ['5', 'JKL'], ['6', 'MNO'], ['7', 'PQRS'], ['8', 'TUV'], ['9', 'WXYZ'], ['*', ''], ['0', '+'], ['#', '']];
const MOUSE = typeof matchMedia === 'function' && matchMedia('(hover: hover)').matches;
type Part = 'last' | 'people' | 'keys' | 'voice' | 'queue';
const PARTS = [['last', 'Recents', Clock], ['people', 'Contacts', Contact2], ['keys', 'Keypad', Grid3x3], ['voice', 'Voicemail', Voicemail], ['queue', 'Queue', ListVideo]] as const;
const ICON = { inbound: PhoneIncoming, outbound: PhoneOutgoing, missed: PhoneMissed };

export function Dialer() {
  const open = useStore((s) => s.dialerOpen), prefill = useStore((s) => s.dialerPrefill), close = useStore((s) => s.closeDialer), contacts = useStore((s) => s.contacts), calls = useStore((s) => s.calls), numbers = useStore((s) => s.phoneNumbers);
  const [n, setN] = useState(''), [tab, setTab] = useState<Part>('keys'), [from, setFrom] = useState(''), [told, setTold] = useState(''), his = useRef(false), who = byNumber(contacts, n), active = numbers.filter((x) => x.status === 'active');
  const put = (v: string) => { setN(v.slice(0, 40)); setTold(''); }, away = () => { close(); put(''); his.current = false; }, start = (c?: Contact) => { if (!c) return; away(); void callOut(c.id); };
  const call = () => { if (!n.trim()) { const was = lastDialed(); put(was); setTold(was ? 'The last number you called. Press Call again.' : dial('')); return; } const why = dial(n); if (why) setTold(why); else away(); };
  // whoever closed it: the next one finds it empty
  useEffect(() => { if (!open) { setN(''); setTold(''); his.current = false; } }, [open]);
  // the phone sign beside a name calls that person right away
  useEffect(() => { if (!open || !prefill) return; const c = byNumber(contacts, prefill); if (c) start(c); else put(prefill); }, [open, prefill]); // eslint-disable-line react-hooks/exhaustive-deps
  // it never lies over a call, nor over the next page
  const go = useNavigate(), [pick, setPick] = useState(false), [shift, setShift] = useState({ x: 0, y: 0 }), drag = useRef<{ x: number; y: number } | null>(null);
  const { pathname } = useLocation(), at = useRef(pathname); useEffect(() => useCall.subscribe((s, was) => { if (s.call && s.call.id !== was.call?.id && !(s.call.by === 'ai' && s.call.way === 'in') /* his AI picks up: his finger stays on the pad */) away(); }), []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (at.current === pathname) return; at.current = pathname; if (!his.current) away(); }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps
  const found = useMemo(() => likely(contacts, n), [contacts, n]);
  const last = useMemo(() => calls.filter((k, i) => calls.findIndex((x) => x.contactId === k.contactId) === i).slice(0, 12), [calls]);
  if (!open || (prefill && byNumber(contacts, prefill))) return null;
  const list = (l: Contact[]) => l.map((c) => <button type="button" key={c.id} onClick={() => start(c)} className="group flex h-14 w-full items-center gap-3 rounded-lg px-2 text-left hover:bg-surface-sunken"><Avatar name={fullName(c)} size="sm" /><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium text-ink">{fullName(c)}</span><span className="block text-xs text-ink-gray">{phoneWords(c.phone)}</span></span><Handset size={16} className="text-ink-subtle group-hover:text-good" /></button>);
  const mine = active.find((x) => x.id === from) ?? active[0], voices = calls.filter((k) => k.voicemailTranscript), hint = n && !told ? (who ? [who] : found.slice(0, 1)) : [];
  const nothing = (words: string) => <p className="px-6 pt-24 text-center text-sm text-ink-gray">{words}</p>;
  const line = (k: (typeof calls)[number], under: string) => { const c = contacts.find((x) => x.id === k.contactId), I = ICON[k.direction]; return c && <button type="button" key={k.id} onClick={() => start(c)} className="flex min-h-[56px] w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left hover:bg-surface-sunken"><I size={16} className={cx('shrink-0', k.direction === 'missed' ? 'text-bad' : 'text-good')} /><span className="min-w-0 flex-1"><span className={cx('block truncate text-sm font-medium', k.direction === 'missed' ? 'text-bad' : 'text-ink')}>{fullName(c)}</span><span className="line-clamp-2 text-xs text-ink-gray">{under}</span></span><span className="shrink-0 text-xs text-ink-gray">{relativeTime(k.createdAt)}</span></button>; };
  const field = <label className="relative block">{tab === 'people' && <Search size={15} className="absolute left-3 top-3 text-ink-gray" />}<input autoFocus={tab === 'people' ? undefined : MOUSE && !framed()} /* on a glass the keyboard would lie over the keys: it only comes when he touches the line himself */ aria-label="Name or number" value={n} onChange={(e) => put(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') call(); }} placeholder={tab === 'people' ? 'Search contacts' : 'Enter name or number'} className={tab === 'people' ? 'field h-10 pl-9' : 'h-12 w-full bg-transparent px-10 text-center text-xl font-medium text-ink outline-none placeholder:text-base placeholder:font-normal placeholder:text-ink-subtle'} />{n && <button type="button" aria-label="Delete" onClick={() => put(n.slice(0, -1))} className={cx('absolute right-0 grid h-11 w-11 place-items-center text-ink-gray', tab === 'people' ? '-top-0.5' : 'top-0.5')}><Delete size={20} strokeWidth={1.6} /></button>}</label>;
  return (
    <section data-tour="topbar.dialer" aria-label="Dialer" onPointerDown={(e) => { if (e.nativeEvent.isTrusted !== false) his.current = true; }} style={{ transform: `translate(${shift.x}px, ${shift.y}px)` }} className="fixed right-4 top-[56px] z-50 flex h-[min(696px,calc(100%-72px))] w-[356px] flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-pop">
      <div aria-label="Move" onPointerDown={(e) => { drag.current = { x: e.clientX - shift.x, y: e.clientY - shift.y }; e.currentTarget.setPointerCapture?.(e.pointerId); }} onPointerMove={(e) => { if (drag.current) setShift({ x: Math.min(0, e.clientX - drag.current.x), y: Math.max(0, e.clientY - drag.current.y) }); }} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }} className="grid h-6 shrink-0 cursor-move touch-none place-items-center bg-brand-soft text-ink-gray"><GripHorizontal size={16} /></div>
      <div className="relative flex shrink-0 items-start px-4 pb-2 pt-3">
        <button type="button" aria-label="Calling From" aria-expanded={pick} onClick={() => setPick(!pick)} className="min-w-0 flex-1 text-left"><span className="block text-[15px] font-semibold leading-5 text-ink">Calling From</span><span className="mt-0.5 flex items-center gap-1 text-13 text-ink-gray"><span className="truncate">{mine ? `${mine.label} • ${mine.number}` : 'No number yet'}</span><ChevronDown size={14} className="shrink-0" /></span></button>
        <button type="button" aria-label="Phone settings" title="Phone settings" onClick={() => { away(); go('/settings/phones'); }} className="grid h-8 w-8 shrink-0 place-items-center rounded-md text-ink-gray hover:bg-surface-sunken"><Settings size={18} strokeWidth={1.7} /></button>
        {pick && <div role="listbox" className="absolute left-4 right-4 top-[56px] z-10 rounded-lg border border-line bg-surface p-1 shadow-pop">{active.map((x) => <button type="button" role="option" aria-selected={x.id === mine?.id} key={x.id} onClick={() => { setFrom(x.id); setPick(false); }} className={cx('block w-full rounded-md px-3 py-2 text-left text-sm hover:bg-surface-sunken', x.id === mine?.id ? 'font-medium text-brand' : 'text-ink')}>{x.label}<span className="block text-xs font-normal text-ink-gray">{x.number}</span></button>)}</div>}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-4">
        {tab === 'keys' && <div className="flex min-h-full flex-col justify-end pb-3">
          {field}
          <div className="h-14">{hint.length ? list(hint) : told || n ? <p role="status" className="pt-4 text-center text-13 text-ink-gray">{told || (isDialed(n) ? 'Not in your contacts yet' : 'Nobody by that name')}</p> : null}</div>
          {/* a finger between two of them still hits one: the round is what one sees, the square around it is what one presses */}<div className="mx-auto mt-1 grid w-[264px] grid-cols-3">{KEYS.map(([k, sub]) => <button type="button" key={k} aria-label={k} onClick={() => put(n + k)} className="group grid h-[76px] place-items-center"><span className="flex h-16 w-16 flex-col items-center justify-center rounded-full bg-surface-sunken text-xl font-medium leading-6 text-ink group-hover:bg-line group-active:bg-line">{k}{sub && <span className="text-10 font-normal leading-3 text-ink-gray">{sub}</span>}</span></button>)}
            <span /><button type="button" aria-label="Call" data-tour="phone.callButton" onClick={call} className="group grid h-[76px] place-items-center"><span className="grid h-16 w-16 place-items-center rounded-full bg-[#17a34a] text-white group-active:bg-[#12823b]"><Handset size={24} /></span></button><button type="button" aria-label="Close" onClick={away} className="grid h-[76px] place-items-center text-ink-gray"><X size={22} /></button></div>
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
