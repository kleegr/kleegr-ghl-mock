/** Content AI: everything the AI wrote, wherever it wrote it, in one list. Again in other words, copy, use, delete. */
import { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Check, Copy, PenLine, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import type { Written, WrittenFor } from '@/data/more/ai';
import { usePagePath } from '@/components/shell/useShell';
import { Button } from '@/components/ui/primitives';
import { SelectField } from '@/components/ui/SelectField';
import { useStore } from '@/store/useStore';
import type { ID } from '@/types';
import { cx } from '@/utils';
import { AREA, copy, Drawer, Field, INPUT, Pill, say, Table } from '../../office/kit';
import { PhotoArt } from '../../sites/PhotoArt';
import { atHour, Head, onDate, SearchBox } from '../parts';
import { again, countOf, draw, FOR, numberOf, takeOver, writeNew } from './written';

export const byNew = (l: Written[]) => [...l].sort((a, b) => +new Date(b.at) - +new Date(a.at));
export function Content() {
  const s = useStore(), nav = useNavigate(), [params, setParams] = useSearchParams(), type: Written['type'] = params.get('tab') === 'image' ? 'picture' : 'text', [of, setOf] = useState<WrittenFor | 'all'>('all'), [q, setQ] = useState(''), [open, setOpen] = useState<ID | null>(null), [make, setMake] = useState(false), color = s.account.color; usePagePath('Content AI');
  const all = byNew(s.written.filter((x) => x.type === type)), l = all.filter((x) => (of === 'all' || x.for === of) && `${x.ask} ${x.text}`.toLowerCase().includes(q.trim().toLowerCase())), x = s.written.find((y) => y.id === open), words = s.written.reduce((n, y) => n + countOf(y), 0);
  const use = (id: ID) => { const r = takeOver(id); if (r) { say(r.did); setOpen(null); nav(r.path); } };
  return (
    <div className="p-6" data-tour="content.page">
      <Head title="Content AI" line={`${s.written.length} pieces so far, ${words.toLocaleString('en-US')} words. What the AI writes in posts, emails, pages and answers comes in here by itself.`}><Button onClick={() => setMake(true)} data-tour="content.new"><Sparkles size={15} />Write with AI</Button></Head>
      <div className="mt-5 flex gap-6 border-b border-line" role="tablist">{([['text', 'Text'], ['image', 'Image']] as const).map(([id, label]) => { const on = (type === 'picture') === (id === 'image'); return <button key={id} type="button" role="tab" aria-selected={on} data-tour={`content.${id}`} onClick={() => setParams(id === 'image' ? { tab: 'image' } : {}, { replace: true })} className={cx('-mb-px border-b-2 pb-2.5 text-sm font-semibold', on ? 'border-brand text-brand-link' : 'border-transparent text-ink-muted hover:text-ink')}>{label}</button>; })}</div>
      <div className="mb-4 mt-4 flex flex-wrap items-center gap-2" data-tour="content.kinds">{([['all', 'All'], ...Object.entries(FOR)] as [WrittenFor | 'all', string][]).map(([k, w]) => <button key={k} type="button" aria-pressed={of === k} onClick={() => setOf(k)} className={cx('h-8 rounded-full border px-3 text-13 font-medium', of === k ? 'border-brand bg-brand-soft/60 text-brand-link' : 'border-line-strong text-ink-muted hover:bg-surface-sunken')}>{w}</button>)}<SearchBox label="Search content" value={q} onChange={setQ} className="ml-auto" /></div>
      <Table<Written> rows={l} onRow={(y) => setOpen(y.id)} empty={q || of !== 'all' ? 'Nothing like that' : 'Nothing written yet'} menu={(y) => [{ label: 'Open', run: () => setOpen(y.id) }, { label: y.type === 'picture' ? 'Draw it again' : 'Write it again', run: () => { again(y.id); } }, ...(y.type === 'text' ? [{ label: 'Copy', run: () => copy(y.text) }] : []), { label: 'Delete', bad: true, run: () => s.dropFrom('written', y.id) }]} cols={[
        { head: 'Content', wide: true, cell: (y) => (y.type === 'picture' ? <span className="flex items-center gap-3"><span className="block w-[84px] shrink-0 overflow-hidden rounded-md"><PhotoArt words={y.text} color={color} height={52} /></span><span className="text-sm font-medium text-ink">{y.ask}</span></span> : <span className="block min-w-[220px]"><span className="block text-sm font-medium text-ink">{y.ask}</span><span className="line-clamp-1 block text-13 text-ink-gray">{y.text.replace(/\n+/g, ' ')}</span></span>) },
        { head: 'Date', cell: (y) => <span className="whitespace-nowrap">{onDate(y.at)}<span className="block text-13 text-ink-gray">{atHour(y.at)}</span></span> }, { head: 'Variation Count', hide: 'md', cell: (y) => y.ways }, { head: 'Transaction ID', hide: 'lg', cell: (y) => <span className="whitespace-nowrap tabular-nums text-ink-gray">{numberOf(y)}</span> }, ...(type === 'text' ? [{ head: 'Total Words Count', hide: 'md' as const, cell: (y: Written) => countOf(y) }] : []), { head: 'Type', cell: (y) => <Pill>{FOR[y.for]}</Pill> },
      ]} />
      {x && <One x={x} onClose={() => setOpen(null)} onUse={() => use(x.id)} />}{make && <New picture={type === 'picture'} onClose={(id) => { setMake(false); if (id) setOpen(id); }} />}
    </div>
  );
}
function One({ x, onClose, onUse }: { x: Written; onClose: () => void; onUse: () => void }) {
  const s = useStore(), color = s.account.color;
  return <Drawer open width={560} tour="content.one" onClose={onClose} title={x.ask} foot={<><Button variant="secondary" className="mr-auto !text-bad" onClick={() => { s.dropFrom('written', x.id); onClose(); }}><Trash2 size={14} />Delete</Button>{x.type === 'text' && <Button variant="secondary" onClick={() => copy(x.text)}><Copy size={14} />Copy</Button>}<Button variant="secondary" onClick={() => again(x.id)} data-tour="content.again"><RotateCcw size={14} />{x.type === 'picture' ? 'Draw it again' : 'Write it again'}</Button><Button onClick={onUse} data-tour="content.use"><Check size={14} />{x.used ? 'Use it once more' : 'Use it'}</Button></>}>
    {x.type === 'picture' ? <div className="overflow-hidden rounded-lg" key={x.ways}><PhotoArt words={`${x.text}${x.ways % 2 ? '' : ' close up'}`} color={color} height={300} /></div> : <textarea rows={14} aria-label="The words" data-tour="content.words" value={x.text} onChange={(e) => s.changeIn('written', x.id, { text: e.target.value })} className={AREA} />}
    <dl className="mt-4 grid grid-cols-2 gap-3 text-13">{([['Written for', FOR[x.for]], ['Date', `${onDate(x.at)}, ${atHour(x.at)}`], ['Ways it was written', String(x.ways)], ...(x.type === 'text' ? [['Words', String(countOf(x))]] : []), ['Transaction ID', numberOf(x)], ['In use', x.used ? 'Yes' : 'Not yet']] as [string, string][]).map(([k, v]) => <div key={k}><dt className="text-ink-gray">{k}</dt><dd className="font-medium text-ink">{v}</dd></div>)}</dl>
  </Drawer>;
}
function New({ picture, onClose }: { picture: boolean; onClose: (id?: ID) => void }) {
  const products = useStore((s) => s.products), [kind, setKind] = useState<WrittenFor>('post'), [about, setAbout] = useState(''), go = () => { const w = about.trim(); if (w) onClose((picture ? draw(w, kind) : writeNew(kind, w)).id); };
  return <Drawer open width={460} tour="content.make" onClose={() => onClose()} title={picture ? 'A picture from AI' : 'Write with AI'} foot={<Button disabled={!about.trim()} onClick={go} data-tour="content.go"><PenLine size={14} />{picture ? 'Draw it' : 'Write it'}</Button>}><div className="space-y-5"><Field label="What is it for"><SelectField label="What is it for" className="w-full" value={kind} onChange={(v) => setKind(v as WrittenFor)} options={Object.entries(FOR).map(([value, label]) => ({ value, label }))} /></Field><Field label="What about"><input autoFocus value={about} onChange={(e) => setAbout(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && go()} data-tour="content.about" className={INPUT} /></Field><div className="!mt-2 flex flex-wrap gap-1.5">{products.filter((p) => p.kind === 'service').slice(0, 5).map((p) => <button key={p.id} type="button" onClick={() => setAbout(p.name)} className="h-8 rounded-full border border-line-strong px-3 text-13 text-ink-muted hover:bg-surface-sunken">{p.name}</button>)}</div></div></Drawer>;
}
