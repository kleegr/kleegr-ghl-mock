/** For the ticked customers: put them into an automation, ask them for a review, let the AI answer or keep it quiet, ask for calls on WhatsApp. */
import { useState } from 'react';
import { Bot, Star, Workflow } from 'lucide-react';
import type { ID } from '@/types';
import { useStore } from '@/store/useStore';
import { logBulk } from '@/components/BulkLog';
import { cx } from '@/utils';
import { Drawer, say } from '../../office/kit';
import { aiFor, askWa } from './switches';

const many = (n: number) => `${n} contact${n === 1 ? '' : 's'}`;
/** Puts them into one automation, whoever wants no messages stays out. Says how many. */
export function intoFlow(flow: ID, ids: ID[]): number { const s = useStore.getState(), l = ids.filter((id) => s.contacts.some((c) => c.id === id && !c.dnd)); l.forEach((id) => useStore.getState().tryWorkflow(flow, id, { real: true })); return l.length; }
export function askReview(ids: ID[]): number { const s = useStore.getState(), l = ids.filter((id) => s.contacts.some((c) => c.id === id && !c.dnd)); l.forEach((id) => useStore.getState().requestReview(id)); return l.length; }
export function MoreForThem({ ids }: { ids: ID[] }) {
  const flows = useStore((s) => s.workflows), [open, setOpen] = useState<'flow' | 'ai' | null>(null), key = 'flex items-center gap-1.5 rounded border border-line-strong bg-surface px-2.5 py-1 text-13 font-semibold text-ink hover:bg-surface-sunken', row = 'flex h-11 w-full items-center gap-2.5 rounded-lg border border-line px-3 text-left text-sm font-medium text-ink hover:border-line-strong';
  const done = (title: string, n: number) => { logBulk('contacts', title, n); say(`${title}: ${many(n)}`); setOpen(null); };
  return <>
    <button type="button" onClick={() => setOpen('flow')} className={key}><Workflow size={14} />Trigger automation</button>
    <button type="button" onClick={() => done('Send review request', askReview(ids))} className={key}><Star size={14} />Send review request</button>
    <button type="button" onClick={() => setOpen('ai')} className={key}><Bot size={14} />AI answers</button>
    {open === 'flow' && <Drawer open width={440} onClose={() => setOpen(null)} title={`Which automation for ${many(ids.length)}?`}><div className="space-y-1.5">{flows.map((w) => <button key={w.id} type="button" onClick={() => done('Trigger automation', intoFlow(w.id, ids))} className={row}><Workflow size={16} className="text-ink-gray" /><span className="min-w-0 flex-1 truncate">{w.name}</span><span className={cx('text-13', w.status === 'published' ? 'text-good' : 'text-ink-gray')}>{w.status === 'published' ? 'Runs' : 'Draft'}</span></button>)}</div></Drawer>}
    {open === 'ai' && <Drawer open width={420} onClose={() => setOpen(null)} title={`Who answers ${many(ids.length)}?`}><div className="space-y-1.5"><button type="button" onClick={() => { aiFor(ids, true); done('AI answers', ids.length); }} className={row}>The AI, right away</button><button type="button" onClick={() => { aiFor(ids, false); done('Only a person answers', ids.length); }} className={row}>Only a person</button><button type="button" onClick={() => { askWa(ids); done('Ask for WhatsApp calls', ids.length); }} className={row}>Ask them for calls on WhatsApp</button></div></Drawer>}
  </>;
}
