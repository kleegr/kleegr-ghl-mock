/** The phone sign on top: numbers, the last calls, the people. A press calls, and somebody picks up. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Delete, Phone as Handset, PhoneIncoming, PhoneMissed, PhoneOutgoing, Search, X } from 'lucide-react';
import type { Contact } from '@/types';
import { useStore } from '@/store/useStore';
import { Avatar } from '@/components/ui/primitives';
import { phoneWords } from '@/components/talk/channels';
import { callOut, useCall } from '@/people/call';
import { cx, fullName, relativeTime } from '@/utils';

const KEYS = [['1', ''], ['2', 'ABC'], ['3', 'DEF'], ['4', 'GHI'], ['5', 'JKL'], ['6', 'MNO'], ['7', 'PQRS'], ['8', 'TUV'], ['9', 'WXYZ'], ['*', ''], ['0', '+'], ['#', '']];
const ICON = { inbound: PhoneIncoming, outbound: PhoneOutgoing, missed: PhoneMissed };
const digits = (s: string) => s.replace(/\D/g, '').replace(/^1(?=\d{10})/, '');
export const byNumber = (l: Contact[], n: string) => { const d = digits(n); return d.length >= 7 ? l.find((c) => digits(c.phone).endsWith(d)) : l.find((c) => n.trim() && fullName(c).trim().toLowerCase() === n.trim().toLowerCase()); };

export function Dialer() {
  const open = useStore((s) => s.dialerOpen), prefill = useStore((s) => s.dialerPrefill), close = useStore((s) => s.closeDialer), contacts = useStore((s) => s.contacts), calls = useStore((s) => s.calls), numbers = useStore((s) => s.phoneNumbers);
  const [n, setN] = useState(''), [tab, setTab] = useState<'keys' | 'last' | 'people'>('keys'), [from, setFrom] = useState(''), who = byNumber(contacts, n), active = numbers.filter((x) => x.status === 'active');
  const start = (c?: Contact) => { if (!c) return; close(); setN(''); void callOut(c.id); };
  // the phone sign beside a name calls that person right away
  useEffect(() => { if (!open || !prefill) return; const c = byNumber(contacts, prefill); if (c) start(c); else setN(prefill); }, [open, prefill]); // eslint-disable-line react-hooks/exhaustive-deps
  // it never lies over a call, nor over the next page
  const { pathname } = useLocation(), at = useRef(pathname); useEffect(() => useCall.subscribe((s, was) => { if (s.call && s.call.id !== was.call?.id) { close(); setN(''); } }), []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (at.current === pathname) return; at.current = pathname; close(); setN(''); }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps
  const found = useMemo(() => { const w = n.trim().toLowerCase(), d = digits(n); return contacts.filter((c) => !w || fullName(c).toLowerCase().includes(w) || (d.length > 1 && digits(c.phone).includes(d))); }, [contacts, n]);
  const last = useMemo(() => calls.filter((k, i) => calls.findIndex((x) => x.contactId === k.contactId) === i).slice(0, 12), [calls]);
  if (!open || (prefill && byNumber(contacts, prefill))) return null;
  const list = (l: Contact[]) => l.map((c) => <button type="button" key={c.id} onClick={() => start(c)} className="group flex h-12 w-full items-center gap-3 rounded px-2 text-left hover:bg-surface-sunken"><Avatar name={fullName(c)} size="xs" /><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium text-ink">{fullName(c)}</span><span className="block text-xs text-ink-gray">{phoneWords(c.phone)}</span></span><Handset size={16} className="text-ink-subtle group-hover:text-good" /></button>);
  return (
    <section data-tour="topbar.dialer" aria-label="Dialer" className="animate-pop fixed right-4 top-[52px] z-50 flex w-[320px] flex-col rounded-xl border border-line bg-surface shadow-pop">
      <div className="flex items-center border-b border-line px-4 py-2.5"><b className="text-base font-semibold text-ink">Phone</b><button type="button" aria-label="Close" onClick={close} className="ml-auto grid h-7 w-7 place-items-center rounded text-ink-gray hover:bg-surface-sunken"><X size={17} /></button></div>
      <div className="flex border-b border-line px-2">{([['keys', 'Keypad'], ['last', 'Recent'], ['people', 'Contacts']] as const).map(([id, label]) => <button type="button" key={id} aria-pressed={tab === id} onClick={() => setTab(id)} className={cx('flex-1 border-b-2 py-2 text-sm', tab === id ? 'border-brand font-medium text-brand' : 'border-transparent text-ink-muted hover:text-ink')}>{label}</button>)}</div>
      <div className="p-4">
        {tab !== 'last' && <label className="relative mb-2 block">{tab === 'people' && <Search size={15} className="absolute left-2.5 top-3 text-ink-gray" />}<input autoFocus aria-label="Name or number" value={n} onChange={(e) => setN(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') start(who ?? (found.length === 1 ? found[0] : undefined)); }} placeholder="Name or number" className={cx('field h-10 pr-9', tab === 'people' ? 'pl-8' : 'text-center text-lg font-medium tracking-wide')} />{n && <button type="button" aria-label="Delete" onClick={() => setN(n.slice(0, -1))} className="absolute right-2 top-2.5 text-ink-gray"><Delete size={18} /></button>}</label>}
        {tab === 'keys' && <>
          {n ? <div className="mb-2 min-h-[48px]">{(who ? [who] : found.slice(0, 2)).length ? list(who ? [who] : found.slice(0, 2)) : <p className="py-3 text-center text-13 text-ink-gray">Nobody with this number. Pick somebody from Contacts.</p>}</div> : null}
          <div className="grid grid-cols-3 gap-2">{KEYS.map(([k, sub]) => <button type="button" key={k} onClick={() => setN(n + k)} className="flex h-12 flex-col items-center justify-center rounded-lg border border-line text-lg font-medium text-ink hover:bg-surface-sunken">{k}{sub && <span className="text-10 leading-3 text-ink-subtle">{sub}</span>}</button>)}</div>
          <button type="button" data-tour="phone.callButton" disabled={!who && found.length !== 1} onClick={() => start(who ?? found[0])} className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#17a34a] font-semibold text-white disabled:opacity-40"><Handset size={18} />Call</button></>}
        {tab === 'last' && <div className="max-h-[380px] overflow-y-auto">{last.map((k) => { const c = contacts.find((x) => x.id === k.contactId), I = ICON[k.direction]; return c && <button type="button" key={k.id} onClick={() => start(c)} className="flex h-12 w-full items-center gap-3 rounded px-2 text-left hover:bg-surface-sunken"><I size={16} className={k.direction === 'missed' ? 'text-bad' : 'text-good'} /><span className="min-w-0 flex-1"><span className={cx('block truncate text-sm font-medium', k.direction === 'missed' ? 'text-bad' : 'text-ink')}>{fullName(c)}</span><span className="block text-xs text-ink-gray">{phoneWords(c.phone)}</span></span><span className="text-xs text-ink-gray">{relativeTime(k.createdAt)}</span></button>; })}</div>}
        {tab === 'people' && <div className="max-h-[340px] overflow-y-auto">{list(found.slice(0, 40))}</div>}
      </div>
      <label className="flex items-center gap-2 border-t border-line px-4 py-2.5 text-13 text-ink-gray">Call from<select value={from} onChange={(e) => setFrom(e.target.value)} className="min-w-0 flex-1 bg-transparent font-medium text-ink outline-none">{active.map((x) => <option key={x.id} value={x.id}>{x.label}, {x.number}</option>)}</select></label>
    </section>
  );
}
