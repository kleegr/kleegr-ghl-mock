/** What stands on a customer besides the fields: the points and where they come from, whether the AI answers here, and the yes for calls on WhatsApp. */
import { useState } from 'react';
import { Bot, Flame, MessageCircle, Minus, Plus } from 'lucide-react';
import type { Contact } from '@/types';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import { say, Switch } from '../../office/kit';
import { aiFor, aiOn, askWa, waYes } from './switches';
import { EVENTS, heat, scoreOn, scores, signed } from './score';

const HEAT = { green: 'bg-good-soft text-good', orange: 'bg-warn-soft text-warn', gray: 'bg-[#f2f4f7] text-ink-muted' };
export function Points({ contact, big }: { contact: Contact; big?: boolean }) { const n = useStore((s) => (scoreOn(s) ? scores(s).get(contact.id)?.total ?? 0 : null)); return n === null ? null : <span data-tour="contacts.score" className={cx('inline-flex shrink-0 items-center gap-1 rounded-full font-semibold tabular-nums', big ? 'h-9 px-3.5 text-lg' : 'h-5 px-2 text-xs', HEAT[heat(n)])}><Flame size={big ? 18 : 11} />{n}</span>; }
/** Where they come from, line by line, and two buttons to give or take some by hand. */
export function Why({ contact, big }: { contact: Contact; big?: boolean }) {
  const x = useStore((s) => scores(s).get(contact.id)), give = (n: number) => { const s = useStore.getState(), c = s.contacts.find((q) => q.id === contact.id); if (c) s.updateContact(c.id, { customFields: { ...c.customFields, leadScore: (Number(c.customFields.leadScore ?? 0) || 0) + n } }); }; if (!x) return null;
  const row = cx('flex items-center justify-between border-b border-line last:border-0', big ? 'min-h-[48px] text-lg' : 'py-1.5 text-13'), key = cx('grid place-items-center rounded-full border border-line-strong text-ink-strong hover:bg-surface-sunken', big ? 'h-12 w-12' : 'h-6 w-6');
  return <div>{x.parts.map((p) => <p key={p.rule.id} className={row}><span className="text-ink-strong">{EVENTS[p.rule.when][0]}{p.times > 1 && <span className="text-ink-gray"> × {p.times}</span>}</span><b className={cx('font-semibold tabular-nums', p.points < 0 ? 'text-bad' : 'text-good')}>{signed(p.points)}</b></p>)}
    <p className={row}><span className="text-ink-strong">By hand</span><span className="flex items-center gap-2"><button type="button" aria-label="5 points less" onClick={() => give(-5)} className={key}><Minus size={big ? 20 : 12} /></button><b className="min-w-8 text-center font-semibold tabular-nums text-ink">{x.hand}</b><button type="button" aria-label="5 points more" onClick={() => give(5)} className={key}><Plus size={big ? 20 : 12} /></button></span></p></div>;
}
export function OnCard({ contact }: { contact: Contact }) {
  const [open, setOpen] = useState(false), points = useStore(scoreOn), ai = useStore((s) => aiOn(s, contact.id)), wa = waYes(contact), first = contact.firstName || contact.lastName, line = 'flex min-h-7 items-center gap-2 text-13 text-ink-strong';
  return (
    <div className="mt-3 border-t border-line pt-2.5" data-tour="contacts.onCard">
      {points && <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className={cx(line, 'w-full')}><Flame size={14} className="text-ink-gray" />Engagement score<span className="ml-auto"><Points contact={contact} /></span></button>}{points && open && <div className="mb-1 rounded bg-surface-sunken px-2.5"><Why contact={contact} /></div>}
      <p className={line}><Bot size={14} className="text-ink-gray" />AI answers {first}<span className="ml-auto"><Switch label={`AI answers ${first}`} on={ai} onChange={(on) => { aiFor([contact.id], on); say(on ? `The AI answers ${first} again` : `Only a person answers ${first}`); }} /></span></p>
      {!!contact.phone && <p className={line}><MessageCircle size={14} className="text-ink-gray" />Calls on WhatsApp<span className="ml-auto">{wa === 'yes' ? <span className="font-medium text-good">Allowed</span> : wa === 'asked' ? <span className="text-ink-gray">Asked</span> : <button type="button" onClick={() => { askWa([contact.id]); say(`${first} was asked`); }} className="font-medium text-brand-link hover:underline">Ask for permission</button>}</span></p>}
    </div>
  );
}
