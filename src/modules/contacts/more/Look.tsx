/** Columns of the list that the AI fills out of a sentence. */
import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import type { AiColumn } from '@/data/more/people';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/primitives';
import { cx, fullName } from '@/utils';
import { Dots, Drawer, Field, INPUT, say } from '../../office/kit';
import { aiKey, hideColumn, showColumn } from './columns';
import { cellOf, nameFor, readFor } from './reads';

export const ASKS = ['What do they want next?', 'Who has kids?', 'How do they like to be reached?', 'How likely are they to buy?', 'Are they happy with us?', 'What did they say last?'];
export function makeColumn(asks: string, name?: string): AiColumn { const x = useStore.getState().addTo('aiColumns', { name: name?.trim() || nameFor(asks), asks: asks.trim() }); showColumn(aiKey(x.id)); return x; }
export const dropColumn = (id: string) => { useStore.getState().dropFrom('aiColumns', id); hideColumn(aiKey(id)); };

export function AiColumns({ onClose }: { onClose: () => void }) {
  const s = useStore(), [asks, setAsks] = useState(''), [name, setName] = useState(''), [edit, setEdit] = useState<AiColumn | null>(null), some = s.contacts.slice(0, 4), keep = () => { if (!asks.trim()) return; if (edit) s.changeIn('aiColumns', edit.id, { asks: asks.trim(), name: name.trim() || nameFor(asks), said: undefined }); else makeColumn(asks, name); say(edit ? 'Read again' : 'The AI fills the column'); setAsks(''); setName(''); setEdit(null); };
  return (
    <Drawer open onClose={onClose} title="Ask the AI" foot={<Button onClick={onClose}>Done</Button>}><div data-tour="contacts.aiColumns" className="space-y-4">
      <p className="text-sm text-ink-gray">Say in one sentence what should stand there. The AI reads the talks, the notes and the bills of every customer.</p>
      <Field label="What should it find out?"><textarea rows={2} value={asks} onChange={(e) => setAsks(e.target.value)} placeholder="What do they want next?" className="w-full rounded-md border border-line-strong px-3 py-2 text-sm outline-none focus:border-brand" /></Field>
      <div className="flex flex-wrap gap-1.5">{ASKS.map((w) => <button key={w} type="button" onClick={() => setAsks(w)} className="h-8 rounded-full border border-line-strong px-3 text-13 text-ink-strong hover:bg-surface-sunken">{w}</button>)}</div>
      <Field label="Name of the column"><input value={name} onChange={(e) => setName(e.target.value)} placeholder={asks ? nameFor(asks) : 'Next'} className={INPUT} /></Field>
      {!!asks.trim() && <div className="rounded-lg border border-ai-line bg-ai-soft/40 p-3"><p className="mb-1.5 flex items-center gap-1.5 text-13 font-medium text-ink"><Sparkles size={14} className="text-ai" />It would say</p>{some.map((c) => <p key={c.id} className="flex gap-2 py-0.5 text-13"><b className="w-28 shrink-0 truncate font-medium text-ink">{fullName(c)}</b><span className="truncate text-ink-muted">{readFor(s, asks, c)}</span></p>)}</div>}
      <Button disabled={!asks.trim()} onClick={keep}><Sparkles size={15} />{edit ? 'Save and read again' : 'Add column'}</Button>
      {s.aiColumns.map((x) => <div key={x.id} data-id={x.id} className="flex items-center gap-3 rounded-lg border border-line p-3"><span className="min-w-0 flex-1"><b className="block text-sm font-medium text-ink">{x.name}</b><span className="block truncate text-13 text-ink-gray">{x.asks}</span></span><Dots label={`More for ${x.name}`} items={[{ label: 'Edit', run: () => { setEdit(x); setAsks(x.asks); setName(x.name); } }, { label: 'Hide', run: () => hideColumn(aiKey(x.id)) }, { label: 'Show', run: () => showColumn(aiKey(x.id)) }, { label: 'Delete', bad: true, run: () => { dropColumn(x.id); say('The column is gone'); } }]} /></div>)}
    </div></Drawer>);
}
/** A cell of such a column on the list. */
export function AiCell({ col, id }: { col: AiColumn; id: string }) { const w = useStore((s) => { const c = s.contacts.find((x) => x.id === id); return c ? cellOf(s, col, c) : ''; }); return <span className={cx('block truncate', w === 'Not said yet' ? 'text-ink-subtle' : 'text-ink')} title={w}>{w}</span>; }
