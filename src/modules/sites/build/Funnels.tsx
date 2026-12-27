/** Funnels: pages one after the other. Each step is a page of its own that's built, tried and measured; a second version can run against the first. */
import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import type { ID } from '@/types';
import type { Funnel, FunnelStep } from '@/data/office-more';
import { useStore, type StoreState } from '@/store/useStore';
import { newId, nowIso } from '@/store/base';
import { Button } from '@/components/ui/primitives';
import { AREA, copy, Drawer, Field, Find, Head, INPUT, say, stamp, Table } from '../../office/kit';
import { HomeRow, useFolders } from '../../marketing/more/bits';
import { makeFunnel } from './make';
import { MakeNew, upload } from '../more/Kept';
import { Room, type Stage } from './Room';
import { traffic } from '../traffic';

export const BOOK = 'book';
export interface StepNumbers { views: number; went: number; who: ID[] }
/** How many saw each step and how many went on from it, the last three weeks. */
export function funnelNumbers(f: Funnel, s: StoreState): StepNumbers[] {
  const t = traffic(s.pages, s.forms), out: StepNumbers[] = []; f.steps.forEach((x, i) => {
    const p = s.pages.find((q) => q.id === x.pageId), was = out[i - 1]; if (x.pageId === BOOK) { const who = (was?.who ?? []).filter((c) => s.appointments.some((a) => a.contactId === c)); out.push({ views: was?.went ?? 0, went: who.length, who }); return; }
    const other = s.pages.find((q) => q.id === x.other), rows = (p ? t.sent(p).map((r) => r.contactId) : []).filter((c): c is ID => !!c), who = [...new Set([...(was ? rows.filter((c) => was.who.includes(c)) : rows), ...x.in])], seen = p ? t.page(p.id) + (other ? t.page(other.id) : 0) : 0; out.push({ views: was ? Math.max(was.went, who.length) : Math.max(seen, who.length), went: who.length, who });
  }); return out;
}

export function Funnels({ at, setAt, open: edit }: { at: ID | null; setAt: (id: ID | null) => void; open: (id: ID) => void }) {
  const s = useStore(), account = s.account, { dropFrom, addTo, addPage } = useStore.getState(), l = s.funnels, folders = useFolders('funnels', 'funnels'), [find, setFind] = useState(''), [ask, setAsk] = useState<string | null>(null), [name, setName] = useState<string | null>(null), [recent, setRecent] = useState(true), x = l.find((f) => f.id === at);
  const first = (f: Funnel) => s.pages.find((p) => p.id === f.steps[0]?.pageId), copyIt = (f: Funnel) => { const steps = f.steps.map((q) => { const p = s.pages.find((y) => y.id === q.pageId), n = p && addPage({ name: `${p.name}, copy`, blocks: p.blocks, color: p.color, dark: p.dark }); return { ...q, id: newId('fs'), pageId: n?.id ?? q.pageId, other: undefined, in: [] }; }); addTo('funnels', { name: `${f.name}, copy`, at: nowIso(), steps }); say('Cloned'); };
  if (x) return <One f={x} back={() => setAt(null)} edit={edit} />;
  return (
    <div data-tour="sites.funnels"><Head title={<span className="text-[23px]">Funnels</span>} sub="Create and manage funnels to generate leads, appointments and receive payments.">{folders.icon}<Button variant="secondary" className="!border-[#bdb4fe] !text-[#5925dc]" onClick={() => setAsk('')}><Sparkles size={15} />Build with AI</Button><MakeNew label="New funnel" blank={() => setName('')} from={(r) => { const p = addPage({ ...r, name: `${r.name}, new` }); setAt(addTo('funnels', { name: p.name, at: nowIso(), steps: [{ id: newId('fs'), name: 'Opt-in', pageId: p.id, in: [] }] }).id); }} /></Head>
      {folders.layer}<HomeRow home={folders.home} here={folders.open?.name} recent={recent} setRecent={setRecent}><Find value={find} onChange={setFind} label="Search for funnels" /></HomeRow>
      <Table top={find ? [] : folders.top} rows={l.filter((q) => (find || folders.here(q.id)) && q.name.toLowerCase().includes(find.trim().toLowerCase())).sort((a, b) => (recent ? (a.at < b.at ? 1 : -1) : a.name.localeCompare(b.name)))} onRow={(q) => setAt(q.id)} cols={[{ head: 'Name', wide: true, cell: (q) => <span className="text-ink-strong">{q.name}</span> }, { head: 'Last updated', cell: (q) => <span className="text-ink-muted">{stamp(first(q)?.updatedAt ?? q.at)}</span>, hide: 'sm' }, { head: 'Funnel steps', cell: (q) => <span className="text-ink-muted">{q.steps.length} Step{q.steps.length === 1 ? '' : 's'}</span>, hide: 'md' }]} menu={(q) => [{ label: 'Edit', run: () => setAt(q.id) }, { label: 'Clone', run: () => copyIt(q) }, ...folders.menu(q.id), ...(first(q) ? [upload(first(q)!)] : []), { label: 'Share', run: () => copy(`${account.website}${first(q)?.slug ?? ''}`, 'Link copied') }, { label: 'Delete', bad: true, run: () => { dropFrom('funnels', q.id); say('Deleted', 'Its pages stay under Websites.'); } }]} />
      {name !== null && <Drawer open width={420} onClose={() => setName(null)} title="New funnel" foot={<><Button variant="secondary" onClick={() => setName(null)}>Cancel</Button><Button disabled={!name.trim()} onClick={() => { setAt(makeFunnel('', name).id); setName(null); }}>Create</Button></>}><Field label="Funnel name"><input autoFocus className={INPUT} value={name} onChange={(e) => setName(e.target.value)} /></Field></Drawer>}
      {ask !== null && <Drawer open onClose={() => setAsk(null)} title="Build with AI" foot={<Button className="!border-[#6938ef] !bg-[#6938ef]" disabled={!ask.trim()} onClick={() => { const f = makeFunnel(ask); setAsk(null); setAt(f.id); say(`"${f.name}" is built`, 'Two steps: the page with the form, and the thank you.'); }}><Sparkles size={15} />Build it</Button>}><Field label="What is the funnel for?"><textarea autoFocus rows={4} className={AREA} value={ask} onChange={(e) => setAsk(e.target.value)} placeholder={`A free look at ${s.products[1]?.name.toLowerCase() ?? 'the work'}, with a form`} /></Field></Drawer>}
    </div>
  );
}

function One({ f, back, edit }: { f: Funnel; back: () => void; edit: (id: ID) => void }) {
  const s = useStore(), { changeIn, addPage, changePage } = useStore.getState(), [add, setAdd] = useState<{ name: string; from: string } | null>(null), put = (steps: FunnelStep[]) => changeIn('funnels', f.id, { steps }), one = (id: ID, x: Partial<FunnelStep>) => put(f.steps.map((q) => (q.id === id ? { ...q, ...x } : q))), stages = f.steps.map((x): Stage => ({ id: x.id, name: x.name, page: s.pages.find((p) => p.id === x.pageId), other: s.pages.find((p) => p.id === x.other), split: x.split, at: x.pageId === BOOK ? '/book' : undefined })), first = stages[0]?.page;
  const make = () => { if (!add?.name.trim()) return; const from = s.pages.find((p) => p.id === add.from), id = add.from === BOOK ? BOOK : (() => { const p = addPage({ name: `${f.name}, ${add.name.trim().toLowerCase()}`, blocks: from ? from.blocks : [{ kind: 'top', title: add.name.trim(), text: '', button: 'Pick a time' }, { kind: 'foot' }], color: from?.color ?? first?.color, dark: from?.dark }); changePage(p.id, { published: true }); return p.id; })(); put([...f.steps, { id: newId('fs'), name: add.name.trim(), pageId: id, in: [] }]); setAdd(null); };
  return <><Room kind="funnel" id={f.id} name={f.name} stages={stages} n={funnelNumbers(f, s)} back={back} edit={edit} rename={(name) => changeIn('funnels', f.id, { name })} stageName={(id, name) => one(id, { name })} add={() => setAdd({ name: '', from: '' })}
    drop={(x) => { put(f.steps.filter((q) => q.id !== x.id)); say('The step is out', 'Its page stays under Websites.'); }} clone={(x) => { if (!x.page) return; const p = addPage({ name: `${x.page.name}, copy`, blocks: x.page.blocks, color: x.page.color, dark: x.page.dark }), i = f.steps.findIndex((q) => q.id === x.id); changePage(p.id, { published: true }); put([...f.steps.slice(0, i + 1), { id: newId('fs'), name: `${x.name}, copy`, pageId: p.id, in: [] }, ...f.steps.slice(i + 1)]); say('Cloned'); }}
    move={(x, by) => { const l = [...f.steps], i = l.findIndex((q) => q.id === x.id); [l[i], l[i + by]] = [l[i + by], l[i]]; put(l); }}
    test={{ start: (x) => { const page = x.page!, p = addPage({ name: `${page.name}, variation`, blocks: page.blocks, color: page.color, dark: page.dark }); changePage(p.id, { published: true }); one(x.id, { other: p.id, split: 50 }); say('A variation is there', 'Change something in it. Half of the visitors get it.'); }, split: (x, split) => one(x.id, { split }), stop: (x, w) => { one(x.id, w === 'control' ? { other: undefined, split: undefined } : { pageId: x.other!.id, other: undefined, split: undefined }); say(w === 'control' ? 'The control stays' : 'The variation is the page now'); } }} />
    {add && <Drawer open width={420} onClose={() => setAdd(null)} title="Add new step" foot={<><Button variant="secondary" onClick={() => setAdd(null)}>Cancel</Button><Button disabled={!add.name.trim()} onClick={make}>Create step</Button></>}><div className="space-y-4"><Field label="Name of the step"><input autoFocus className={INPUT} value={add.name} onChange={(e) => setAdd({ ...add, name: e.target.value })} placeholder="Thank you" /></Field><Field label="Start with"><select className={INPUT} value={add.from} onChange={(e) => setAdd({ ...add, from: e.target.value })}><option value="">An empty page</option><option value={BOOK}>The booking page</option>{s.pages.map((p) => <option key={p.id} value={p.id}>A copy of "{p.name}"</option>)}</select></Field></div></Drawer>}</>;
}
