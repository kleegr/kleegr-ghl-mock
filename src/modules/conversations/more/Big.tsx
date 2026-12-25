/** Who waits for an answer the longest, big, and his own rule how fast it has to go out. */
import type { Args } from '@/canvas/types';
import { canvas, useCanvas } from '@/canvas/state';
import { useStore } from '@/store/useStore';
import { Face } from '@/components/talk/channels';
import { fullName } from '@/utils';
import { Picks, Sheet } from '../../office/Big';
import { leftOf } from './answer';
import { LeftPill } from './LeftPill';

const to = (piece: string, args: Args) => { if (useCanvas.getState().on) void canvas.show(piece, args).catch(() => undefined); };
export function BigLongest() {
  const s = useStore(), l = [...leftOf(s).entries()].sort((a, b) => a[1].since - b[1].since).slice(0, 4), rule = s.answerRules.find((r) => r.channel === 'any') ?? s.answerRules[0];
  return <Sheet>{l.map(([id]) => { const v = s.conversations.find((x) => x.id === id)!, c = s.contacts.find((x) => x.id === v.contactId), m = s.messages.filter((x) => x.conversationId === id && x.direction === 'inbound' && !x.event).pop(); return c && <button key={id} type="button" data-id={id} data-tour="longest.one" onClick={() => to('talk', { who: c.id })} className="flex min-h-[74px] w-full items-center gap-3 border-b border-line py-2 text-left last:border-0"><Face name={fullName(c)} channel={v.channel} size={32} /><span className="ml-1.5 min-w-0 flex-1"><span className="flex items-center gap-2"><b className="min-w-0 flex-1 truncate text-lg font-medium leading-6">{fullName(c)}</b><LeftPill id={id} big /></span><span className="block truncate text-base leading-6 text-ink-muted">{m?.voice ? 'Voice note' : m?.body}</span></span></button>; })}
    {!l.length && <p className="py-12 text-center text-xl text-ink-muted">Everybody has an answer.</p>}
    <p className="mb-2 mt-4 text-base font-medium text-ink-muted">An answer goes out within</p><Picks of={[['15', '15 min'], ['60', '1 hour'], ['240', '4 hours']] as const} now={String(rule?.minutes ?? '') as '60'} put={(m) => (rule ? s.changeIn('answerRules', rule.id, { minutes: Number(m), on: true }) : s.addTo('answerRules', { channel: 'any', minutes: Number(m), open: true, on: true }))} /></Sheet>;
}
