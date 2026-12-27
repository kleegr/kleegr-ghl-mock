/** One talk an agent had, word by word: a call or a chat. A call that just came in plays line by line. */
import { useEffect, useState } from 'react';
import { CalendarCheck, Check, ListChecks, SkipForward } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { useStore } from '@/store/useStore';
import type { AgentSession } from '@/types';
import { cx } from '@/utils';
import { nameOf } from './askRead';
import { WriteUp } from './more/WriteUp';
import { atHour, channelName, Drawer, onDate, useBottom, useOpen } from './parts';

export interface Said { who: 'them' | 'us'; text: string }
/** How long a line takes to say, so somebody can read along. */
export const lineMs = (text: string) => Math.min(6500, 900 + text.length * 48);
export const clockOf = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;

export function Lines({ lines, us, them }: { lines: Said[]; us: string; them: string }) {
  return <ol className="space-y-3">{lines.map((l, i) => <li key={i} className={cx('animate-in flex flex-col', l.who === 'us' ? 'items-start' : 'items-end')}><span className="mb-1 text-xs font-medium text-ink-gray">{l.who === 'us' ? us : them}</span><span className={cx('max-w-[88%] whitespace-pre-line rounded-lg px-3 py-2 text-sm leading-[21px] text-ink', l.who === 'us' ? 'bg-brand-soft' : 'bg-[#f2f4f7]')}>{l.text}</span></li>)}</ol>;
}

export function TalkDrawer({ session, onClose, play }: { session: AgentSession; onClose: () => void; play?: boolean }) {
  const s = useStore(), open = useOpen(), call = s.calls.find((c) => c.id === session.callId), agent = [...s.chatAgents, ...s.voiceAgents].find((a) => a.id === session.agentId)?.name ?? 'AI', who = nameOf(s, session.contactId);
  const lines: Said[] = call || session.lines ? (call?.lines ?? session.lines ?? []).map((l) => ({ who: l.who === 'us' ? 'us' : 'them', text: 'en' in l && l.en ? `${l.text}\n(${l.en})` : l.text })) : s.messages.filter((m) => m.conversationId === session.conversationId && !m.event).sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt)).map((m) => ({ who: m.direction === 'outbound' ? 'us' : 'them', text: m.body }));
  const [shown, setShown] = useState(play ? 1 : lines.length), box = useBottom(shown);
  useEffect(() => { if (shown >= lines.length) return; const t = window.setTimeout(() => setShown((n) => n + 1), lineMs(lines[shown - 1]?.text ?? '')); return () => window.clearTimeout(t); }, [shown, lines.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const over = shown >= lines.length, talk = s.conversations.find((c) => c.id === session.conversationId) ?? s.conversations.find((c) => c.contactId === session.contactId);
  return (
    <Drawer title={`${agent} and ${who}`} line={`${channelName(session.channel)}, ${onDate(session.at)}, ${atHour(session.at)}, ${session.minutes} min`} onClose={onClose}
      foot={<><Button variant="secondary" className="rounded-lg" onClick={() => open({ path: '/contacts', focus: ['contact', session.contactId] })}>Open {who.split(' ')[0]}</Button>{talk && <Button className="rounded-lg" onClick={() => open({ path: '/conversations', focus: ['conversation', talk.id] })}>Open in the inbox</Button>}</>}>
      <div ref={box}>
        {over && (call?.summary || session.did.length > 0) && (
          <div className="mb-4 rounded-lg border border-line bg-surface-sunken p-3.5">
            {call?.summary && <><p className="text-13 font-semibold text-ink-strong">Summary</p><p className="mt-1 text-sm text-ink-muted">{call.summary}</p></>}
            {session.did.length > 0 && <ul className={cx('space-y-1', call?.summary && 'mt-3')}>{session.did.map((d) => <li key={d} className="flex items-start gap-2 text-sm text-ink"><span className="mt-0.5 text-good">{/book/i.test(d) ? <CalendarCheck size={15} /> : /list|to do|task/i.test(d) ? <ListChecks size={15} /> : <Check size={15} />}</span>{d}</li>)}</ul>}
          </div>
        )}
        {over && call && <WriteUp callId={call.id} />}
        {!over && <button type="button" onClick={() => setShown(lines.length)} className="mb-3 inline-flex items-center gap-1.5 text-13 font-medium text-brand-link hover:underline"><SkipForward size={14} />Show all of it</button>}
        <Lines lines={lines.slice(0, shown)} us={agent} them={who} />
        {!lines.length && <p className="py-8 text-center text-sm text-ink-gray">This talk isn't in the inbox any more.</p>}
      </div>
    </Drawer>
  );
}
