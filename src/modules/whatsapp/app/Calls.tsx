/** The calls that came and went through WhatsApp. */
import { useMemo, useState } from 'react';
import { PhoneIncoming, PhoneMissed, PhoneOutgoing } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { cx, fullName } from '@/utils';
import { callOn } from './CallPop';
import { chip } from './ChatList';
import { Face, Find, GreenButton, Ico, length, listTime, Round } from './pieces';
import { useWa } from './state';

export function Calls() {
  const calls = useStore((s) => s.calls), contacts = useStore((s) => s.contacts), users = useStore((s) => s.users), [q, setQ] = useState(''), [only, setOnly] = useState<'all' | 'missed'>('all'), set = useWa((s) => s.set), t = q.trim().toLowerCase(), who = useMemo(() => new Map(contacts.map((c) => [c.id, c])), [contacts]);
  const l = calls.filter((c) => c.wa && who.has(c.contactId) && (only === 'all' || c.direction === 'missed') && (!t || fullName(who.get(c.contactId)!).toLowerCase().includes(t))).sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  return (
    <div data-tour="whatsapp.calls" className="flex h-full min-h-0 flex-col bg-white">
      <div className="shrink-0 px-4 pb-1 pt-3"><div className="flex h-11 items-center gap-2"><h2 className="flex-1 text-[22px] font-semibold text-[#111b21]">Calls</h2><GreenButton className="h-10 px-4" onClick={() => set({ pop: { kind: 'newcall' } })}><Ico d="call" size={18} />New call</GreenButton></div><div className="mt-1.5"><Find value={q} onChange={setQ} placeholder="Search a name" /></div><div role="tablist" aria-label="Which calls" className="flex gap-2 pb-1.5 pt-2.5">{(['all', 'missed'] as const).map((x) => <button type="button" role="tab" aria-selected={only === x} key={x} onClick={() => setOnly(x)} className={chip(only === x)}>{x === 'all' ? 'All' : 'Missed'}</button>)}</div></div>
      <div className="min-h-0 flex-1 overflow-y-auto pb-20 md:pb-2">{l.map((c) => { const p = who.get(c.contactId)!, missed = c.direction === 'missed', out = c.direction === 'outbound', I = missed ? PhoneMissed : out ? PhoneOutgoing : PhoneIncoming, by = c.ai ? 'AI' : users.find((u) => u.id === c.answeredBy)?.name.split(' ')[0]; return (
        <div key={c.id} data-id={c.id} className="flex items-center gap-[14px] px-4 py-2.5 hover:bg-[#f5f6f6]"><button type="button" onClick={() => useWa.getState().go(useStore.getState().waChatWith(p.id))} className="flex min-w-0 flex-1 items-center gap-[14px] text-left"><Face who={p} size={48} /><span className="min-w-0 flex-1"><span className={cx('block truncate text-[17px]', missed ? 'text-[#ea0038]' : 'text-[#111b21]')}>{fullName(p)}</span><span className="flex items-center gap-1.5 text-[14px] text-[#667781]"><I size={15} className={missed ? 'text-[#ea0038]' : 'text-[#1daa61]'} /><span className="truncate">{listTime(c.createdAt)}{missed ? '' : ` · ${length(c.durationSec)}${by ? ` · ${by}` : ''}`}</span></span></span></button><Round label={`Call ${fullName(p)}`} onClick={() => void callOn(p.id)} className="text-[#1daa61]"><Ico d="call" /></Round></div>
      ); })}{!l.length && <p className="px-8 pt-14 text-center text-[15px] text-[#667781]">{only === 'missed' ? 'No missed calls' : 'No calls yet'}</p>}</div>
    </div>
  );
}
