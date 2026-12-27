/** Every field on every kind of record: ours, his own ones, and the ones of his lists. A new one stands on the record at once. */
import { useMemo, useState } from 'react';
import { BookUser, Building2, FolderInput, FolderOpen, FolderPlus, Layers, List, ListChecks, Pencil, Plus, Target, Ticket, Trash2, type LucideIcon } from 'lucide-react';
import type { FieldType } from '@/types';
import { useSearchParams } from 'react-router-dom';
import { useStore, type StoreState } from '@/store/useStore';
import { usePagePath } from '@/components/shell/useShell';
import { Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { TYPE_NAMES } from '@/parts/OwnList';
import { dayYear } from '@/components/talk/channels';
import { cx } from '@/utils';
import { BOX, Choose, CopyIt, Find, Grid, Head, key, Line, Sheet, Sieve, Sign } from './ui';
import { usePref } from './usePref';

export interface FieldRow { id: string; name: string; type: FieldType; options?: string[]; folder: string; object: string; objectName: string; key: string; created: string; from: 'Built in' | 'Yours'; rename?: (name: string, options?: string[]) => void; remove?: () => void }
const NAMES: Record<string, [string, LucideIcon, string]> = { customers: ['Contact', BookUser, 'contact'], deals: ['Opportunity', Target, 'opportunity'], companies: ['Company', Building2, 'business'], tasks: ['Task', ListChecks, 'task'], tickets: ['Ticket', Ticket, 'ticket'] };
const OURS: Record<string, [folder: string, fields: [string, FieldType][]][]> = {
  customers: [['Contact', [['First name', 'text'], ['Last name', 'text'], ['Email', 'text'], ['Phone', 'text'], ['Date of birth', 'date'], ['Contact source', 'text'], ['Contact type', 'choice']]], ['General Info', [['Street address', 'text'], ['City', 'text'], ['Postal code', 'text'], ['Time zone', 'choice']]]],
  deals: [['Opportunity Details', [['Opportunity name', 'text'], ['Pipeline', 'choice'], ['Stage', 'choice'], ['Status', 'choice'], ['Value', 'money'], ['Owner', 'choice'], ['Business name', 'text'], ['Opportunity source', 'text'], ['Tags', 'text']]]],
  companies: [['Company Info', [['Company name', 'text'], ['Phone', 'text'], ['Website', 'text'], ['Industry', 'text']]]],
  tasks: [['Task', [['Title', 'text'], ['Due date', 'date'], ['Assigned to', 'choice'], ['Priority', 'choice']]]],
  tickets: [['Ticket', [['Title', 'text'], ['Status', 'choice'], ['Priority', 'choice'], ['Owner', 'choice']]]],
};
const madeAt = (id: string, usual: string) => { const t = Number(id.match(/_new_(\d{12,})_/)?.[1]); return t ? new Date(t).toISOString() : usual; };
const HIDDEN = ['dob', 'type', 'state', 'country', 'timezone', 'followers', 'phone_type', 'second_email', 'second_phone'];
const words = (k: string) => k.replace(/[_-]+/g, ' ').replace(/^./, (c) => c.toUpperCase());

export function allFields(s: StoreState): FieldRow[] {
  const start = s.contacts.reduce((a, c) => (c.createdAt < a ? c.createdAt : a), new Date().toISOString()), out: FieldRow[] = [], folder = (id: string, usual: string) => String(s.prefs.find((p) => p.id === `folder.${id}`)?.value ?? usual);
  Object.entries(OURS).forEach(([object, groups]) => groups.forEach(([g, l]) => l.forEach(([name, type]) => out.push({ id: `${object}.${name}`, name, type, folder: g, object, objectName: NAMES[object][0], key: key(NAMES[object][2], name), created: start, from: 'Built in' }))));
  // what this trade writes down about its customers
  [...new Set(s.contacts.flatMap((c) => Object.keys(c.customFields)))].filter((k) => !HIDDEN.includes(k) && !k.startsWith('dnd ')).forEach((k) => out.push({ id: `customers.own.${k}`, name: words(k), type: 'text', folder: folder(`customers.own.${k}`, 'Additional Info'), object: 'customers', objectName: 'Contact', key: key('contact', k), created: start, from: 'Yours',
    rename: (name) => useStore.setState((x) => ({ contacts: x.contacts.map((c) => (k in c.customFields ? { ...c, customFields: Object.fromEntries(Object.entries(c.customFields).map(([a, b]) => [a === k ? name : a, b])) } : c)) })), remove: () => useStore.setState((x) => ({ contacts: x.contacts.map((c) => (k in c.customFields ? { ...c, customFields: Object.fromEntries(Object.entries(c.customFields).filter(([a]) => a !== k)) } : c)) })) }));
  s.made.filter((m) => m.kind === 'field').forEach((m) => { const object = m.place.replace(/^on:/, ''), l = s.lists.find((x) => x.id === object); out.push({ id: m.id, name: m.name, type: m.field?.type ?? 'text', options: m.field?.options, folder: folder(m.id, 'My fields'), object, objectName: NAMES[object]?.[0] ?? l?.one ?? words(object), key: key(NAMES[object]?.[2] ?? 'record', m.name), created: madeAt(m.id, start), from: 'Yours', rename: (name, options) => s.changeMade(m.id, { name, ...(options && m.field ? { field: { ...m.field, options } } : {}) }), remove: () => s.removeMade(m.id) }); });
  s.lists.forEach((l) => l.fields.forEach((f) => out.push({ id: `${l.id}.${f.id}`, name: f.name, type: f.type, options: f.options, folder: folder(`${l.id}.${f.id}`, l.many), object: l.id, objectName: l.one, key: key(l.one.toLowerCase().replace(/[^a-z0-9]+/g, '_'), f.name), created: madeAt(f.id, start), from: 'Yours', rename: (name, options) => s.updateListField(l.id, f.id, { name, ...(options ? { options } : {}) }), ...(l.fields.length > 1 ? { remove: () => s.removeListField(l.id, f.id) } : {}) })));
  return out.sort((a, b) => (a.from === b.from ? 0 : a.from === 'Yours' ? -1 : 1) || +new Date(b.created) - +new Date(a.created));
}

export function Fields() {
  usePagePath('Custom Fields'); const s = useStore(), all = useMemo(() => allFields(s), [s]), [ask] = useSearchParams(), [on, setOn] = useState(ask.get('of') ?? ''), [tab, setTab] = useState<'fields' | 'folders'>('fields'), [q, setQ] = useState(''), [type, setType] = useState(''), [from, setFrom] = useState(''), [folder, setFolder] = useState(''), [form, setForm] = useState<'new' | FieldRow | null>(null), [move, setMove] = useState<FieldRow | null>(null), [naming, setNaming] = useState(false), [extra, setExtra] = usePref('folders', '');
  const objects = [...new Set(all.map((f) => f.object))], count = (o: string) => all.filter((f) => !o || f.object === o).length, name = (o: string) => all.find((f) => f.object === o)?.objectName ?? '', [more, setMore] = useState(false), shown = more ? objects : objects.slice(0, 6);
  const mine = all.filter((f) => !on || f.object === on), rows = mine.filter((f) => (!type || f.type === type) && (!from || f.from === from) && (!folder || f.folder === folder) && (!q || `${f.name} ${f.key} ${f.folder}`.toLowerCase().includes(q.trim().toLowerCase())));
  const folders = [...new Set([...extra.split('|').filter(Boolean), ...mine.map((f) => f.folder)])].map((x) => ({ id: x, n: mine.filter((f) => f.folder === x).length, of: [...new Set(mine.filter((f) => f.folder === x).map((f) => f.objectName))].join(', ') }));
  const pill = (id: string, label: string, n: number, I: LucideIcon) => <button key={id} aria-pressed={on === id} onClick={() => { setOn(id); setFolder(''); }} className={cx('flex h-11 shrink-0 items-center gap-2.5 rounded-lg border px-4 text-sm font-medium', on === id ? 'border-brand bg-brand-soft text-brand-link' : 'border-line-strong text-ink-strong hover:bg-surface-sunken')}><I size={18} strokeWidth={1.6} />{label}<span className={cx('rounded-full px-2 text-13 leading-5', on === id ? 'bg-brand-line/60' : 'bg-surface-behind')}>{n}</span></button>;
  const side = (id: 'fields' | 'folders', label: string, n: number) => <button role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={cx('flex h-8 items-center gap-2 border-r border-line-strong px-3 text-sm font-medium last:border-0', tab === id ? 'bg-brand-soft text-brand-link' : 'text-ink-strong hover:bg-surface-sunken')}>{label}<span className="rounded-full bg-surface-behind px-1.5 text-13 leading-5">{n}</span></button>;
  return (
    <Sheet>
      <Head title="Custom fields" line="Create and manage custom fields for your objects to capture and organize data" />
      <div className="mt-6 flex flex-wrap gap-2.5">{pill('', 'All', count(''), Layers)}{shown.map((o) => pill(o, name(o), count(o), NAMES[o]?.[1] ?? List))}{objects.length > 6 && <button onClick={() => setMore(!more)} className="h-11 rounded-lg border border-line-strong px-4 text-sm font-medium text-ink-strong hover:bg-surface-sunken">{more ? 'Fewer' : `··· +${objects.length - 6} more`}</button>}</div>
      <section data-tour="settings.configSection" aria-label="Fields" className="mt-4 rounded-lg border border-line p-4">
        <div className="flex flex-wrap items-center justify-between gap-3"><span role="tablist" aria-label="Fields or folders" className="flex overflow-hidden rounded border border-line-strong">{side('fields', 'Fields', mine.length)}{side('folders', 'Folders', folders.length)}</span><span className="flex gap-2.5"><Button variant="secondary" onClick={() => setNaming(true)}><FolderPlus size={16} />Create folder</Button><Button data-tour="settings.addConfig" onClick={() => setForm('new')}><Plus size={16} />Create field</Button></span></div>
        <div className="my-3 flex flex-wrap items-center gap-2">
          {tab === 'fields' && <><Sieve label="Field type" value={type} onPick={setType} options={[...new Set(mine.map((f) => f.type))].map((t): [string, string] => [t, TYPE_NAMES[t]])} /><Sieve label="Source" value={from} onPick={setFrom} options={[['Yours', 'Yours'], ['Built in', 'Built in']]} />{folder && <Sieve label="Folder" value={folder} onPick={setFolder} options={folders.map((x): [string, string] => [x.id, x.id])} />}</>}
          <Find value={q} onChange={setQ} placeholder="Search fields" className="ml-auto !h-8" />
        </div>
        {tab === 'folders' ? <Grid rows={folders.filter((x) => !q || x.id.toLowerCase().includes(q.toLowerCase()))} foot="Folders per page" empty="No folder with that name." high={44} onOpen={(x) => { setFolder(x.id); setTab('fields'); }} cols={[{ name: 'Folder name' }, { name: 'Stands on' }, { name: 'Fields', width: '120px' }]} draw={(x) => [<span key="n" className="flex items-center gap-2 font-medium text-ink"><FolderOpen size={16} className="text-ink-gray" />{x.id}</span>, x.of || 'Empty', x.n]} />
          : <Grid rows={rows} foot="Fields per page" high={44} empty="No field like that." cols={[{ name: 'Field name', width: '20%' }, { name: 'Field type' }, { name: 'Object' }, { name: 'Folder name' }, { name: 'Key' }, { name: 'Created' }, { name: 'Actions', right: true, width: '130px' }]} draw={(f) => [
            <b key="n" className="block truncate font-medium text-ink">{f.name}</b>, TYPE_NAMES[f.type], f.objectName, <span key="d" className="inline-flex max-w-full items-center gap-1.5 truncate rounded-full border border-line-strong px-2.5 text-13 leading-6"><FolderOpen size={13} className="shrink-0" />{f.folder}</span>,
            <span key="k" className="flex items-center gap-2"><code className="truncate text-13">{f.key}</code><CopyIt text={f.key} label={`Copy the key of ${f.name}`} /></span>, <span key="c" className="whitespace-nowrap">{dayYear(f.created)}</span>,
            <span key="a" className="inline-flex"><Sign label={`Edit ${f.name}`} disabled={!f.rename} onPress={() => setForm(f)}><Pencil size={15} /></Sign><Sign label={`Move ${f.name} to a folder`} disabled={f.from === 'Built in'} onPress={() => setMove(f)}><FolderInput size={16} /></Sign><Sign bad label={`Delete ${f.name}`} disabled={!f.remove} onPress={() => { f.remove!(); s.pushToast({ title: `${f.name} is out`, variant: 'success' }); }}><Trash2 size={15} /></Sign></span>,
          ]} />}
      </section>
      {form && <FieldForm it={form === 'new' ? undefined : form} object={on} onClose={() => setForm(null)} />}
      {move && <Folder title={`Move ${move.name}`} folders={folders.map((x) => x.id)} now={move.folder} onClose={() => setMove(null)} onDone={(x) => { s.setPref(`folder.${move.id}`, x); setMove(null); }} />}
      {naming && <Folder title="Create folder" now="" onClose={() => setNaming(false)} onDone={(x) => { setExtra([...extra.split('|').filter(Boolean), x].join('|')); setNaming(false); setTab('folders'); }} />}
    </Sheet>
  );
}
function Folder({ title, folders, now, onClose, onDone }: { title: string; folders?: string[]; now: string; onClose: () => void; onDone: (name: string) => void }) {
  const [v, setV] = useState(now);
  return <Modal open onClose={onClose} size="sm" title={title} footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!v.trim()} onClick={() => onDone(v.trim())}>Save</Button></>}><Line label="Folder">{folders ? <Choose label="Folder" value={v} onChange={setV} options={folders} /> : <input autoFocus className={BOX} value={v} placeholder="House details" onChange={(e) => setV(e.target.value)} />}</Line></Modal>;
}
const KINDS: FieldType[] = ['text', 'choice', 'date', 'money', 'number', 'yesno', 'customer', 'picture', 'signature'];
function FieldForm({ it, object, onClose }: { it?: FieldRow; object: string; onClose: () => void }) {
  const s = useStore(), can: [string, string][] = [['customers', 'Contact'], ['deals', 'Opportunity'], ...s.lists.map((l): [string, string] => [l.id, l.one])], [name, setName] = useState(it?.name ?? ''), [on, setOn] = useState(it?.object ?? (can.some((c) => c[0] === object) ? object : 'customers')), [type, setType] = useState<FieldType>(it?.type ?? 'text'), [opts, setOpts] = useState(it?.options?.join(', ') ?? '');
  const options = type === 'choice' ? opts.split(',').map((x) => x.trim()).filter(Boolean) : undefined, ok = !!name.trim() && (type !== 'choice' || !!it || !!options?.length);
  const save = () => {
    if (it) it.rename!(name.trim(), options); else if (on === 'customers' || on === 'deals') s.addMade({ kind: 'field', name: name.trim(), place: `on:${on}`, field: { type, options } }); else s.addListField(on, { name: name.trim(), type, options });
    s.pushToast({ title: it ? 'Field updated' : `${name.trim()} stands on every ${can.find((c) => c[0] === on)?.[1].toLowerCase()} now`, variant: 'success' }); onClose();
  };
  return (
    <Modal open onClose={onClose} title={it ? `Edit ${it.name}` : 'Create field'} footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!ok} onClick={save}>{it ? 'Save' : 'Create field'}</Button></>}>
      <div className="grid gap-4 sm:grid-cols-2"><Line label="Field name" need wide><input autoFocus className={BOX} value={name} placeholder="Gate code" onChange={(e) => setName(e.target.value)} /></Line>{!it && <><Line label="Object"><Choose label="Object" value={on} onChange={setOn} options={can} /></Line><Line label="Field type"><Choose label="Field type" value={type} onChange={(v) => setType(v as FieldType)} options={KINDS.map((k): [string, string] => [k, TYPE_NAMES[k]])} /></Line></>}{type === 'choice' && <Line label="Choices" hint="With commas between" wide><input className={BOX} value={opts} placeholder="Small, medium, large" onChange={(e) => setOpts(e.target.value)} /></Line>}</div>
    </Modal>
  );
}
