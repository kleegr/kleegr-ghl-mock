/** The settings of one object, his own or one that everybody has: Details, Associations, and what the window for a new one asks. A new name goes through the whole system. */
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowDown, ArrowLeft, ArrowUp, CodeXml, EllipsisVertical, ExternalLink, Eye, Plus, Settings, Trash2, type LucideIcon } from 'lucide-react';
import type { ID, OwnList } from '@/types';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/primitives';
import { Popover } from '@/modules/dashboard/Popover';
import { icon, ICON_NAMES } from '@/parts/icons';
import { TYPE_NAMES } from '@/parts/OwnList';
import { usePref } from '../settings/usePref';
import { BOX, Sign, Tabs } from '../settings/ui';
import { cx } from '@/utils';
import { say } from '../office/kit';
import { Associations } from './Associations';
import { AddSide, asks } from './Record';
import { labelFrom, manyOf, oneOf, STANDARD, tiesOf } from './tie';

const inner = (w: string) => `custom_objects.${w.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')}`;
const Top = ({ name, onBack, children }: { name: string; onBack: () => void; children?: React.ReactNode }) => <div className="flex items-center gap-2.5"><h1 className="flex min-w-0 flex-1 items-center gap-2.5 text-2xl font-semibold text-ink"><button type="button" aria-label="Back to Objects" onClick={onBack} className="grid h-8 w-8 shrink-0 place-items-center rounded-md hover:bg-surface-hover"><ArrowLeft size={19} /></button><span className="truncate">{name}</span></h1>{children}</div>;
const Info = ({ I, title, line, children }: { I: LucideIcon; title: string; line: string; children?: React.ReactNode }) => <div className="flex items-start gap-3"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-lg border border-line text-ink-strong"><I size={18} /></span><p className="min-w-0 flex-1 text-13 leading-5 text-ink-gray"><b className="block text-base font-semibold text-ink">{title}</b>{line}</p>{children}</div>;
const Code = ({ open, onPress }: { open: boolean; onPress: () => void }) => <button type="button" aria-label="Internal name" title="Internal name" aria-expanded={open} onClick={onPress} className="mt-[26px] grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-line-strong text-ink-strong hover:bg-surface-sunken"><CodeXml size={16} /></button>;
const Lab = ({ name, need, hint, children }: { name: string; need?: boolean; hint?: string; children: React.ReactNode }) => <label className="block min-w-0 flex-1 text-sm font-medium text-ink-strong">{name}{need && <span className="text-bad"> *</span>}<span className="mt-1.5 block font-normal">{children}</span>{hint && <span className="mt-1.5 block text-13 font-normal text-ink-gray">{hint}</span>}</label>;

export function ObjectSettings({ list, onBack, onDelete }: { list: OwnList; onBack: () => void; onDelete: () => void }) {
  const go = useNavigate(), [q, setQ] = useSearchParams(), view = q.get('view') ?? 'details', [menu, setMenu] = useState(false), to = (v: string) => setQ(v === 'details' ? { part: list.id } : { part: list.id, view: v }, { replace: true });
  return (
    <div data-tour="objects.settings" data-id={list.id}>
      <Top name={list.many} onBack={onBack}><button type="button" onClick={() => go(`/lists/${list.id}`)} className="mr-1 text-sm font-semibold text-brand-link hover:underline">Open {list.many}</button><Popover open={menu} setOpen={setMenu} width="w-44" trigger={<Sign label={`More about ${list.many}`} onPress={() => setMenu(!menu)}><EllipsisVertical size={18} /></Sign>}><div className="py-1">{([['Delete', onDelete], ['Add custom fields', () => go(`/settings/fields?of=${list.id}`)]] as const).map(([w, f]) => <button key={w} type="button" onClick={() => { setMenu(false); f(); }} className="flex h-9 w-full items-center px-3 text-sm text-ink-strong hover:bg-surface-sunken">{w}</button>)}</div></Popover></Top>
      <Tabs label={`Settings of ${list.many}`} tabs={[['details', 'Details'], ['associations', 'Associations'], ['form', `Customize fields for add ${list.one}`]]} on={view} onPick={to} />
      {view === 'associations' ? <Associations object={list.id} /> : view === 'form' ? <FormAsks key={`${list.fields.length}`} list={list} /> : <Details key={list.id} list={list} />}
    </div>
  );
}

function Details({ list }: { list: OwnList }) {
  const s = useStore(), go = useNavigate(), first = list.fields[0], was = { one: list.one, many: list.many, first: first?.name ?? '', icon: list.icon ?? 'list', about: list.about ?? '', unique: !!list.unique }, [v, setV] = useState(was), [code, setCode] = useState(false), [pick, setPick] = useState(false), changed = (Object.keys(was) as (keyof typeof was)[]).some((k) => v[k] !== was[k]), I = icon(v.icon);
  const save = () => { s.updateList(list.id, { one: v.one.trim(), many: v.many.trim(), icon: v.icon, about: v.about.trim() || undefined, unique: v.unique || undefined }); if (first && v.first.trim() !== first.name) s.updateListField(list.id, first.id, { name: v.first.trim() }); setV({ ...v, one: v.one.trim(), many: v.many.trim(), first: v.first.trim(), about: v.about.trim() }); say('Changes saved', v.many.trim() !== list.many ? `The menu says ${v.many.trim()} now` : undefined); };
  return (
    <div className="mx-auto mt-10 max-w-[660px]">
      <div className="relative"><Info I={I} title={`${list.many} Info`} line="Update the custom object details and its icon."><Popover open={pick} setOpen={setPick} width="w-[300px]" trigger={<Button size="sm" variant="secondary" onClick={() => setPick(!pick)}>Change icon</Button>}><div role="group" aria-label="Icons" className="grid max-h-60 grid-cols-7 gap-1 overflow-y-auto p-2">{ICON_NAMES.map((n) => { const J = icon(n); return <button key={n} type="button" aria-label={n} aria-pressed={v.icon === n} onClick={() => { setV({ ...v, icon: n }); setPick(false); }} className={cx('grid h-9 w-9 place-items-center rounded', v.icon === n ? 'bg-brand-soft text-brand' : 'text-ink-strong hover:bg-surface-sunken')}><J size={17} /></button>; })}</div></Popover></Info></div>
      <div className="mt-8 flex items-start gap-3"><Lab name="Custom object (singular)" need hint="Example: Car"><input className={BOX} value={v.one} onChange={(e) => setV({ ...v, one: e.target.value })} /></Lab><Lab name="Custom object (plural)" need hint="Example: Cars"><input className={BOX} value={v.many} onChange={(e) => setV({ ...v, many: e.target.value })} /></Lab><Code open={code} onPress={() => setCode(!code)} /></div>
      {code && <p className="mt-3 text-13 text-ink-gray">Internal name: <code className="rounded bg-surface-sunken px-1.5 py-0.5 text-ink">{inner(list.many)}</code></p>}
      {first && <><h2 className="mt-8 text-sm font-semibold text-ink-strong">Primary display field</h2><div className="mt-2 flex items-start gap-3"><Lab name="Name" need hint="Example: VIN number"><input className={BOX} value={v.first} onChange={(e) => setV({ ...v, first: e.target.value })} /></Lab><Lab name="Field type"><input disabled className={cx(BOX, '!bg-surface-sunken !text-ink-gray')} value={first.type === 'text' ? 'Single line text field' : TYPE_NAMES[first.type]} readOnly /></Lab></div>
        <label className="mt-4 flex cursor-pointer items-start gap-2.5"><input type="checkbox" className="tick mt-0.5" checked={v.unique} onChange={(e) => setV({ ...v, unique: e.target.checked })} /><span><span className="block text-sm text-ink-strong">Mark Primary Field as Unique ({s.lists.filter((l) => l.unique).length} of 10)</span><span className="mt-1 block text-13 text-ink-gray">Selecting this option will prevent duplicate values for this field across records.</span></span></label></>}
      <div className="mt-6"><Lab name="Description"><textarea rows={3} maxLength={100} aria-label="Description" className="field !h-auto !rounded-lg !px-3 py-2" value={v.about} placeholder="What it is for" onChange={(e) => setV({ ...v, about: e.target.value })} /></Lab><p className="mt-1 text-right text-13 text-ink-gray">{v.about.length} / 100</p></div>
      <div className="mt-4 flex items-center justify-between border-t border-line pt-4"><button type="button" onClick={() => go(`/settings/fields?of=${list.id}`)} className="flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-ink-strong hover:text-brand-link">Add custom fields<ExternalLink size={14} /></button><Button disabled={!changed || !v.one.trim() || !v.many.trim() || (!!first && !v.first.trim())} onClick={save}>Save changes</Button></div>
    </div>
  );
}

/** Which fields the window for a new one asks, in which order, and which must be filled in. */
function FormAsks({ list }: { list: OwnList }) {
  const s = useStore(), start = (): string[] => asks(list).map((x) => ('id' in x ? x.id : `tie:${x.tie}`)), [l, setL] = useState(start), [must, setMust] = useState<ID[]>(() => list.fields.filter((f) => f.must).map((f) => f.id)), [pop, setPop] = useState<'tie' | 'field' | null>(null), [look, setLook] = useState(false), ties = tiesOf(s, list.id).filter((t) => !t.field), first = list.fields[0]?.id;
  const usual = list.fields.map((f) => f.id), changed = l.join() !== start().join() || must.join() !== list.fields.filter((f) => f.must).map((f) => f.id).join(), next: OwnList = { ...list, ask: l, fields: list.fields.map((f) => ({ ...f, must: must.includes(f.id) || undefined })) };
  const move = (i: number, by: number) => { const n = [...l]; [n[i], n[i + by]] = [n[i + by], n[i]]; setL(n); }, flip = (id: string) => setL(l.includes(id) ? l.filter((x) => x !== id) : [...l, id]);
  const picks = (kind: 'tie' | 'field', name: string, all: [string, string][]) => <Popover open={pop === kind} setOpen={(v) => setPop(v ? kind : null)} width="w-64" trigger={<Button variant="secondary" onClick={() => setPop(pop === kind ? null : kind)}>{kind === 'tie' ? <Plus size={15} /> : <Settings size={15} />}{name}</Button>}><div className="max-h-64 overflow-y-auto py-1">{all.map(([id, n]) => <button key={id} type="button" disabled={id === first} onClick={() => flip(id)} className="flex min-h-[36px] w-full items-center gap-2.5 px-3 text-left text-sm text-ink-strong hover:bg-surface-sunken disabled:opacity-50"><input type="checkbox" readOnly tabIndex={-1} className="tick pointer-events-none" checked={l.includes(id)} />{n}</button>)}{!all.length && <p className="px-3 py-3 text-13 text-ink-gray">Nothing is tied to {list.many} yet. The tab Associations is where it starts.</p>}</div></Popover>;
  const save = () => { s.updateList(list.id, { ask: l, fields: next.fields }); say('Changes saved', `"Add ${list.one}" asks this from now on`); };
  return (
    <div data-tour="objects.form" className="mt-6">
      <div className="flex flex-wrap items-start justify-between gap-3"><p className="max-w-[520px] text-sm text-ink-muted">Control which fields show up when adding {/^[aeiou]/i.test(list.one) ? 'an' : 'a'} {list.one}. Mark required fields, change their order, or remove them.</p><div className="flex flex-wrap items-center gap-2"><Button variant="secondary" onClick={() => { setL(usual); setMust([]); }}>Reset to default</Button><Button variant="secondary" onClick={() => setLook(true)}><Eye size={15} />Preview</Button>{picks('tie', 'Add associations', ties.map((t) => [`tie:${t.id}`, `${labelFrom(t, list.id)} (${manyOf(s, t.a === list.id ? t.b : t.a)})`]))}{picks('field', 'Manage fields', list.fields.map((f) => [f.id, f.name]))}</div></div>
      <div className="mt-5 overflow-x-auto rounded-lg border border-line"><table className="w-full min-w-[560px] text-sm text-ink-strong"><thead className="bg-surface-sunken text-left text-13 text-ink-gray"><tr>{['Field name', 'Field type', 'Required', 'Order', 'Action'].map((h) => <th key={h} className="h-10 border-b border-line px-4 font-semibold">{h}</th>)}</tr></thead>
        <tbody>{l.map((id, i) => { const f = list.fields.find((x) => x.id === id), t = ties.find((x) => `tie:${x.id}` === id); if (!f && !t) return null; const name = f?.name ?? labelFrom(t!, list.id), fixed = id === first; return <tr key={id} data-id={id} className="[&>td]:border-b [&>td]:border-line [&>td]:px-4 [&>td]:py-2.5"><td className="font-medium text-ink">{name}</td><td className="text-ink-gray">{f ? (f.type === 'text' ? 'Single line' : TYPE_NAMES[f.type]) : 'Association'}</td><td>{f ? <input type="checkbox" aria-label={`${name} is required`} className="tick" disabled={fixed} checked={fixed || must.includes(id)} onChange={() => setMust(must.includes(id) ? must.filter((x) => x !== id) : [...must, id])} /> : null}</td><td><span className="flex"><button type="button" aria-label={`Move ${name} up`} disabled={!i} onClick={() => move(i, -1)} className="grid h-8 w-8 place-items-center text-ink-gray hover:text-ink disabled:text-line-strong"><ArrowUp size={15} /></button><button type="button" aria-label={`Move ${name} down`} disabled={i === l.length - 1} onClick={() => move(i, 1)} className="grid h-8 w-8 place-items-center text-ink-gray hover:text-ink disabled:text-line-strong"><ArrowDown size={15} /></button></span></td><td><Sign bad label={`Take ${name} out`} disabled={fixed} onPress={() => flip(id)}><Trash2 size={15} /></Sign></td></tr>; })}</tbody></table></div>
      <div className="mt-5 flex justify-end gap-3"><Button variant="secondary" disabled={!changed} onClick={() => { setL(start()); setMust(list.fields.filter((f) => f.must).map((f) => f.id)); }}>Cancel</Button><Button disabled={!changed} onClick={save}>Save</Button></div>
      {look && <AddSide preview list={next} onClose={() => setLook(false)} />}
    </div>
  );
}

/** Contacts, Opportunities and Tickets: their names, and what belongs to them. */
export function StandardObject({ id, I, onBack }: { id: ID; I: LucideIcon; onBack: () => void }) {
  const s = useStore(), go = useNavigate(), [, usualOne, usualMany] = STANDARD.find((x) => x[0] === id)!, [q, setQ] = useSearchParams(), view = q.get('view') === 'associations' ? 'associations' : 'details', one0 = oneOf(s, id), many0 = manyOf(s, id), [one, setOne] = usePref(`${id}.one`, one0), [a, setA] = useState(one), [b, setB] = useState(many0), [code, setCode] = useState(false), changed = a.trim() !== one || b.trim() !== many0;
  const save = () => { setOne(a.trim()); if (a.trim() !== one0) s.callIt(usualOne, a.trim()); if (b.trim() !== many0) s.callIt(usualMany, b.trim()); say('Changes saved', `It says ${b.trim()} everywhere now`); };
  return (
    <div data-tour="objects.settings" data-id={id}>
      <Top name={many0} onBack={onBack} />
      <Tabs label={`Settings of ${many0}`} tabs={[['details', 'Details'], ['associations', 'Associations']]} on={view} onPick={(v) => setQ(v === 'details' ? { part: id } : { part: id, view: v }, { replace: true })} />
      {view === 'associations' ? <Associations object={id} /> : <div className="mx-auto mt-10 max-w-[660px]">
        <Info I={I} title={`${usualMany} Info`} line="When you rename a module, the module still works the same - only its name changes. The new name will reflect across the platform." />
        <div className="mt-8 flex items-start gap-3"><Lab name="Object name (singular)" need><input className={BOX} value={a} onChange={(e) => setA(e.target.value)} /></Lab><Lab name="Object name (plural)" need><input className={BOX} value={b} onChange={(e) => setB(e.target.value)} /></Lab><Code open={code} onPress={() => setCode(!code)} /></div>
        {code && <p className="mt-3 text-13 text-ink-gray">Internal name: <code className="rounded bg-surface-sunken px-1.5 py-0.5 text-ink">{usualOne.toLowerCase()}</code></p>}
        <div className="mt-8 flex items-center justify-between border-t border-line pt-4"><button type="button" onClick={() => go(`/settings/fields?of=${id === 'contacts' ? 'customers' : id}`)} className="flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-ink-strong hover:text-brand-link">Add custom fields<ExternalLink size={14} /></button><Button disabled={!changed || !a.trim() || !b.trim()} onClick={save}>Save changes</Button></div>
      </div>}
    </div>
  );
}
