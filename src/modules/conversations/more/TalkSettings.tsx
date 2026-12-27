/** Conversations, "Conversation settings": how the inbox looks when it opens, and how fast an answer has to go out (SLA). */
import { useState } from 'react';
import { Plus } from 'lucide-react';
import type { Channel, ID } from '@/types';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/primitives';
import { CHANNEL } from '@/components/talk/channels';
import { usePref } from '@/modules/settings/usePref';
import { openLine } from '@/data/hours';
import { cx, fullName } from '@/utils';
import { Box, Dots, INPUT, Pill, say, Switch } from '../../office/kit';
import { Flip, Line, Parts } from '../../marketing/more/bits';
import { howLong, leftOf, leftWords, ORDERS } from './answer';

export const WITHIN: [number, string][] = [[5, '5 minutes'], [15, '15 minutes'], [30, '30 minutes'], [60, '1 hour'], [120, '2 hours'], [240, '4 hours'], [480, '8 hours'], [1440, '1 day']];
export const withinWords = (n: number) => WITHIN.find(([m]) => m === n)?.[1] ?? howLong(n).replace(/ h$/, ' hours').replace(/ min$/, ' minutes');
const WAYS: (Channel | 'any')[] = ['any', 'sms', 'whatsapp', 'email', 'webchat', 'facebook', 'instagram'];
export const wayWord = (c: Channel | 'any') => (c === 'any' ? 'Every channel' : CHANNEL[c].label);

export function TalkSettings() {
  const [part, setPart] = useState<'inbox' | 'sla'>('sla'), s = useStore(), [order, setOrder] = usePref('inbox.sort', 'new'), [first, setFirst] = usePref('inbox.tab', 'all'), [enter, setEnter] = usePref('talk.enter', 'send'), { addTo, changeIn, dropFrom } = s, free = WAYS.filter((w) => !s.answerRules.some((r) => r.channel === w));
  const left = [...leftOf(s).entries()].sort((a, b) => a[1].due - b[1].due), late = left.filter(([, x]) => x.left < 0), name = (id: ID) => { const c = s.contacts.find((x) => x.id === s.conversations.find((v) => v.id === id)?.contactId); return c ? fullName(c) : ''; }, pick = cx(INPUT, '!w-auto');
  return (
    <div data-tour="conversations.settings" className="h-full overflow-y-auto bg-surface p-5"><h1 className="mb-4 text-lg font-semibold text-ink">Conversation settings</h1>
      <Parts label="Conversation settings" list={[['inbox', 'Inbox settings'], ['sla', 'SLA']] as const} at={part} set={setPart} />
      {part === 'inbox' ? <Box className="max-w-[760px] divide-y divide-line">
        <Line title="The inbox opens with" line="The tab that stands there first."><select aria-label="The inbox opens with" value={first} onChange={(e) => setFirst(e.target.value)} className={pick}><option value="all">All</option><option value="unread">Unread</option><option value="recent">Recent</option><option value="starred">Starred</option></select></Line>
        <Line title="Order of the talks" line="Manual messages are the ones a person wrote, not an automation."><select aria-label="Order of the talks" value={order} onChange={(e) => setOrder(e.target.value)} className={pick}>{Object.entries(ORDERS).map(([k, w]) => <option key={k} value={k}>{w}</option>)}</select></Line>
        <Line title="What Enter does in the message box" line={enter === 'line' ? 'Ctrl and Enter send it then.' : 'Shift and Enter make a new line then.'}><select aria-label="What Enter does" value={enter} onChange={(e) => setEnter(e.target.value)} className={pick}><option value="send">Sends the message</option><option value="line">Makes a new line</option></select></Line>
        <Flip id="inbox.autoup" title="Messages an automation sends move the talk to the top" line="Off: only what the customer or a person writes moves it." />
        <Flip id="inbox.read" title="Opening a talk marks it as read" line="Off: it stays unread until somebody answers." />
        <Flip id="inbox.tidy" usual={false} title="Hide the last words in the list" line="When somebody can look over your shoulder." />
        <Flip id="sla.row" usual={false} title="Show the time that's left on every talk" line="From the rule how fast to answer." />
      </Box> : <div className="max-w-[760px] space-y-4">
        <Box title="How fast an answer goes out" right={free.length > 0 && <Button size="sm" onClick={() => { addTo('answerRules', { channel: free[0], minutes: 15, open: true, on: true }); say('One more rule'); }}><Plus size={15} />Add rule</Button>}>
          <div className="divide-y divide-line">{s.answerRules.map((r) => <div key={r.id} data-id={r.id} className="flex flex-wrap items-center gap-3 px-4 py-3.5"><Switch label={`${wayWord(r.channel)}, on or off`} on={r.on} onChange={(on) => changeIn('answerRules', r.id, { on })} />
            <select aria-label="Channel" value={r.channel} onChange={(e) => changeIn('answerRules', r.id, { channel: e.target.value as Channel })} className={pick}>{WAYS.filter((w) => w === r.channel || free.includes(w)).map((w) => <option key={w} value={w}>{wayWord(w)}</option>)}</select><span className="text-sm text-ink-muted">answered within</span>
            <select aria-label="Within" value={r.minutes} onChange={(e) => changeIn('answerRules', r.id, { minutes: Number(e.target.value) })} className={pick}>{[...WITHIN, ...(WITHIN.some(([m]) => m === r.minutes) ? [] : [[r.minutes, withinWords(r.minutes)] as [number, string]])].map(([m, w]) => <option key={m} value={m}>{w}</option>)}</select>
            <label className="flex items-center gap-2 text-sm text-ink-strong"><input type="checkbox" className="tick" checked={r.open} onChange={(e) => changeIn('answerRules', r.id, { open: e.target.checked })} />Only the hours you're open</label><span className="ml-auto"><Dots label={`More for ${wayWord(r.channel)}`} items={[{ label: 'Delete', bad: true, run: () => { dropFrom('answerRules', r.id); say('The rule is gone'); } }]} /></span></div>)}
            {!s.answerRules.length && <p className="px-4 py-10 text-center text-sm text-ink-gray">No rule. Then nobody is late.</p>}</div>
        </Box>
        <p className="text-13 text-ink-gray">You're open {openLine(s.account.hours)}.</p>
        <Box title="Right now" right={<Pill tone={late.length ? 'red' : 'green'}>{late.length ? `${late.length} late` : 'Nobody is late'}</Pill>}>{left.slice(0, 8).map(([id, x]) => <p key={id} data-id={id} className="flex items-center justify-between border-b border-line px-4 py-2.5 text-sm last:border-0"><span className="font-medium text-ink">{name(id)}</span><span className={x.left < 0 ? 'text-bad' : 'text-good'}>{leftWords(x)}</span></p>)}{!left.length && <p className="px-4 py-8 text-center text-sm text-ink-gray">Everybody has an answer.</p>}</Box>
      </div>}
    </div>
  );
}
