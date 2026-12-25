/** Two small windows of a list of customers: "Dynamic columns" (the AI fills them out of a sentence) and "Conditional colors" (whoever fits stands in a color). */
import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import type { AiColumn } from '@/data/more/people';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/primitives';
import { cx, fullName } from '@/utils';
import { Dots, Drawer, Field, Find, INPUT, say, Switch } from '../../office/kit';
import { aiKey, hideColumn, showColumn } from './columns';
import { cellOf, fitting, nameFor, readFor, READY, TINTS } from './reads';

export const ASKS = ['What do they want next?', 'Who has kids?', 'How do they like to be reached?', 'How likely are they to buy?', 'Are they happy with us?', 'What did they say last?'];
export function makeColumn(asks: string, name?: string): AiColumn { const x = useStore.getState().addTo('aiColumns', { name: name?.trim() || nameFor(asks), asks: asks.trim() }); showColumn(aiKey(x.id)); return x; }
export const dropColumn = (id: string) => { useStore.getState().dropFrom('aiColumns', id); hideColumn(aiKey(id)); };

export function AiColumns({ onClose }: { onClose: () => void }) {
  const s = useStore(), [asks, setAsks] = useState(''), [name, setName] = useState(''), [edit, setEdit] = useState<AiColumn | null>(null), some = s.contacts.slice(0, 4), keep = () => { if (!asks.trim()) return; if (edit) s.changeIn('aiColumns', edit.id, { asks: asks.trim(), name: name.trim() || nameFor(asks), said: undefined }); else makeColumn(asks, name); say(edit ? 'Read again' : 'The AI fills the column'); setAsks(''); setName(''); setEdit(null); };
  return (
    <Drawer open onClose={onClose} title="Dynamic columns" foot={<Button onClick={onClose}>Done</Button>}><div data-tour="contacts.aiColumns" className="space-y-4">
      <p className="text-sm text-ink-gray">Say in one sentence what should stand there. The AI reads the talks, the notes and the bills of every customer.</p>
      <Field label="What should it find out?"><textarea rows={2} value={asks} onChange={(e) => setAsks(e.target.value)} placeholder="What do they want next?" className="w-full rounded-md border border-line-strong px-3 py-2 text-sm outline-none focus:border-brand" /></Field>
      <div className="flex flex-wrap gap-1.5">{ASKS.map((w) => <button key={w} type="button" onClick={() => setAsks(w)} className="h-8 rounded-full border border-line-strong px-3 text-13 text-ink-strong hover:bg-surface-sunken">{w}</button>)}</div>
      <Field label="Name of the column"><input value={name} onChange={(e) => setName(e.target.value)} placeholder={asks ? nameFor(asks) : 'Next'} className={INPUT} /></Field>
      {!!asks.trim() && <div className="rounded-lg border border-ai-line bg-ai-soft/40 p-3"><p className="mb-1.5 flex items-center gap-1.5 text-13 font-medium text-ink"><Sparkles size={14} className="text-ai" />It would say</p>{some.map((c) => <p key={c.id} className="flex gap-2 py-0.5 text-13"><b className="w-28 shrink-0 truncate font-medium text-ink">{fullName(c)}</b><span className="truncate text-ink-muted">{readFor(s, asks, c)}</span></p>)}</div>}
      <Button disabled={!asks.trim()} onClick={keep}><Sparkles size={15} />{edit ? 'Save and read again' : 'Add column'}</Button>
      {s.aiColumns.map((x) => <div key={x.id} data-id={x.id} className="flex items-center gap-3 rounded-lg border border-line p-3"><span className="min-w-0 flex-1"><b className="block text-sm font-medium text-ink">{x.name}</b><span className="block truncate text-13 text-ink-gray">{x.asks}</span></span><Dots label={`More for ${x.name}`} items={[{ label: 'Edit', run: () => { setEdit(x); setAsks(x.asks); setName(x.name); } }, { label: 'Hide', run: () => hideColumn(aiKey(x.id)) }, { label: 'Show', run: () => showColumn(aiKey(x.id)) }, { label: 'Delete', bad: true, run: () => { dropColumn(x.id); say('The column is gone'); } }]} /></div>)}
    </div></Drawer>);
}
export function Colors({ onClose }: { onClose: () => void }) {
  const s = useStore(), [words, setWords] = useState(''), [color, setColor] = useState(TINTS[0][0]), n = fitting(s, words).length, used = new Set(s.colorRules.map((r) => r.color));
  const add = () => { if (!words.trim()) return; s.addTo('colorRules', { words: words.trim(), color, on: true }); say(`${n} stand in color`); setWords(''); setColor(TINTS.find(([h]) => h !== color && !used.has(h))?.[0] ?? TINTS[1][0]); };
  return (
    <Drawer open onClose={onClose} title="Conditional colors" foot={<Button onClick={onClose}>Done</Button>}><div data-tour="contacts.colors" className="space-y-4">
      <p className="text-sm text-ink-gray">Whoever fits your words stands in that color. The first rule that fits wins.</p>
      <Field label="Who?"><Find value={words} onChange={setWords} label="owes us, from Monsey, vip" /></Field>
      <div className="flex flex-wrap gap-1.5">{READY.map((w) => <button key={w} type="button" onClick={() => setWords(w)} className="h-8 rounded-full border border-line-strong px-3 text-13 text-ink-strong hover:bg-surface-sunken">{w}</button>)}</div>
      <div role="radiogroup" aria-label="Color" className="flex gap-2">{TINTS.map(([hex, name]) => <button key={hex} type="button" role="radio" aria-checked={color === hex} aria-label={name} title={name} onClick={() => setColor(hex)} className={cx('h-9 w-9 rounded-full border-2', color === hex ? 'border-brand' : 'border-line')} style={{ background: hex }} />)}</div>
      <Button disabled={!n} onClick={add}>{words.trim() ? `Color ${n} ${n === 1 ? 'customer' : 'customers'}` : 'Add rule'}</Button>{!!words.trim() && !n && <p className="text-13 text-bad">Nobody fits these words right now.</p>}
      {s.colorRules.map((r) => <div key={r.id} data-id={r.id} className="flex items-center gap-3 rounded-lg border border-line p-3"><span className="h-6 w-6 shrink-0 rounded-full border border-line" style={{ background: r.color }} /><span className="min-w-0 flex-1"><b className="block truncate text-sm font-medium text-ink">{r.words}</b><span className="text-13 text-ink-gray">{fitting(s, r.words).length} now</span></span><Switch label={r.words} on={r.on} onChange={(on) => s.changeIn('colorRules', r.id, { on })} /><Dots label={`More for ${r.words}`} items={[{ label: 'Delete', bad: true, run: () => { s.dropFrom('colorRules', r.id); say('The color is gone'); } }]} /></div>)}
    </div></Drawer>);
}
/** A cell of such a column on the list. */
export function AiCell({ col, id }: { col: AiColumn; id: string }) { const w = useStore((s) => { const c = s.contacts.find((x) => x.id === id); return c ? cellOf(s, col, c) : ''; }); return <span className={cx('block truncate', w === 'Not said yet' ? 'text-ink-subtle' : 'text-ink')} title={w}>{w}</span>; }
