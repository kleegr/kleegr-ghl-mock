/** The points of a customer, and where they come from. */
import { Flame, Minus, Plus } from 'lucide-react';
import type { Contact } from '@/types';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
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
