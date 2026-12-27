/** One customer after the other: who, why, the last words, then call or send, write what came of it, and the next one stands there. The same for the page and for the empty screen (`big`). */
import { useState } from 'react';
import { ChevronLeft, ChevronRight, PhoneCall, Send, SkipForward } from 'lucide-react';
import type { ID } from '@/types';
import type { Turn } from '@/data/more/people';
import { useStore } from '@/store/useStore';
import { Avatar } from '@/components/ui/primitives';
import { phoneWords } from '@/components/talk/channels';
import { callOut, useCall } from '@/people/call';
import { cx } from '@/utils';
import { AREA, Pill, say } from '../../office/kit';
import { CAME, done, go, nowIn, send, skip, useRound, waiting, WAY, whoIs } from './turns';

/** What the two said last. */
const lastOf = (s: ReturnType<typeof useStore.getState>, id: ID) => { const v = new Set(s.conversations.filter((x) => x.contactId === id).map((x) => x.id)); return s.messages.filter((m) => v.has(m.conversationId) && !m.event && !m.draft && m.channel !== 'call' && m.body).sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))[0]; };

export function Round({ big, only }: { big?: boolean; only?: Turn }) {
  const s = useStore(), r = useRound(), x = only ? { turn: only, i: 0 } : nowIn(s, r), t = x?.turn, left = waiting(s).length, n = r.ids.length; if (!t) return <p className={cx('text-center text-ink-muted', big ? 'px-5 py-16 text-xl' : 'py-16 text-sm')}>{left ? `That was the last one. ${left} still wait on the list.` : 'Everybody is called and answered.'}</p>;
  return <One key={t.id} t={t} big={big} at={only ? '' : `${x!.i + 1} of ${n}`} s={s} />;
}
function One({ t, big, at, s }: { t: Turn; big?: boolean; at: string; s: ReturnType<typeof useStore.getState> }) {
  const c = s.contacts.find((q) => q.id === t.contactId), m = lastOf(s, t.contactId), [note, setNote] = useState(''), [words, setWords] = useState(t.words ?? `Hi ${c?.firstName || c?.lastName}, `), on = useCall((q) => q.call?.contactId === t.contactId && q.call.state !== 'over'), whose = s.users.find((u) => u.id === t.by); if (!c) return null; const nav = 'grid place-items-center rounded-full text-ink-gray hover:bg-surface-sunken', call = t.way === 'call';
  const end = (came: string) => { done(t, came, note); say(`${whoIs(s, t)}: ${came.toLowerCase()}`, /again/.test(came) ? 'It stands on tomorrow\'s list.' : undefined); };
  const press = cx('flex w-full items-center justify-center gap-2.5 font-semibold text-white', big ? 'h-14 rounded-xl text-lg' : 'h-11 rounded-lg text-base', call ? 'bg-[#079455] active:bg-[#067647]' : 'bg-[#6d28d9] active:bg-[#5b21b6] disabled:opacity-40');
  return (
    <div data-id={t.id} data-tour="manual.one" className={cx('text-ink', big && 'bg-surface p-5')}>
      {at && <p className="mb-3 flex items-center justify-between"><button type="button" aria-label="The one before" disabled={at.startsWith('1 ')} onClick={() => go(-1)} className={cx(nav, 'disabled:opacity-30', big ? 'h-11 w-11' : 'h-8 w-8')}><ChevronLeft size={big ? 26 : 18} /></button><span className={cx('font-medium text-ink-gray', big ? 'text-base' : 'text-13')}>{at}</span><button type="button" aria-label="The next one" onClick={() => go(1)} className={cx(nav, big ? 'h-11 w-11' : 'h-8 w-8')}><ChevronRight size={big ? 26 : 18} /></button></p>}
      <p className="flex items-center gap-4"><Avatar name={whoIs(s, t)} size={big ? 'lg' : 'md'} /><span className="min-w-0 flex-1"><b className={cx('block truncate font-semibold', big ? 'text-2xl leading-8' : 'text-lg')}>{whoIs(s, t)}</b><span className={cx('block text-ink-muted', big ? 'text-lg leading-6' : 'text-sm')}>{t.way === 'email' ? c.email : phoneWords(c.phone)}</span></span>{!big && <Pill tone={call ? 'green' : 'purple'}>{WAY[t.way]}</Pill>}</p>
      <p className={cx('mt-4 rounded-xl bg-surface-sunken', big ? 'p-4 text-lg leading-7' : 'p-3.5 text-sm')}>{t.why}{!big && <span className="mt-1 block text-13 text-ink-gray">{t.from}{whose ? `, ${whose.name}` : ''}</span>}</p>
      {m && call && <p className={cx('mt-3 text-ink-muted', big ? 'line-clamp-2 text-base leading-6' : 'line-clamp-2 text-sm')}>{m.direction === 'inbound' ? 'Last wrote' : 'You wrote last'}: "{m.body}"</p>}
      {call ? <>
        <button type="button" disabled={on} data-tour="manual.call" onClick={() => void callOut(t.contactId, { about: t.why })} className={cx(press, 'mt-4', on && 'opacity-60')}><PhoneCall size={big ? 22 : 17} />{on ? 'On the phone' : `Call ${c.firstName || c.lastName}`}</button>
        {!big && <textarea aria-label="What came of it" rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="What came of it, in a few words" className={cx(AREA, 'mt-3')} />}
        <div className={cx('grid grid-cols-2', big ? 'mt-3 gap-2.5' : 'mt-3 gap-2')}>{CAME.call.map((w) => <button key={w} type="button" onClick={() => end(w)} className={cx('rounded-lg border border-line-strong bg-surface font-medium text-ink-strong hover:bg-surface-sunken active:bg-brand-soft', big ? 'min-h-[52px] px-2 text-base leading-5' : 'h-9 px-2 text-13')}>{w === 'Call again tomorrow' && big ? 'Again tomorrow' : w}</button>)}</div>
      </> : <>
        <textarea aria-label="The words" rows={big ? 4 : 3} value={words} onChange={(e) => setWords(e.target.value)} className={cx(AREA, 'mt-4', big && '!text-lg !leading-7')} />
        <button type="button" data-tour="manual.send" disabled={!words.trim()} onClick={() => { send(t, words.trim()); say(`Sent to ${whoIs(s, t)}`); }} className={cx(press, 'mt-3')}><Send size={big ? 20 : 16} />Send</button>
      </>}
      <button type="button" onClick={() => skip(t)} className={cx('flex w-full items-center justify-center gap-2 font-medium text-ink-gray hover:text-ink', big ? 'mt-1.5 h-12 text-base' : 'mt-2 h-9 text-13')}><SkipForward size={big ? 18 : 14} />Skip</button>
    </div>
  );
}
