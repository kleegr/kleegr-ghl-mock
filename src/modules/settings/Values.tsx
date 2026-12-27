/** Words that stand in many places and get changed in one: the phone number, the hours, this month's offer. */
import { useState } from 'react';
import { EllipsisVertical, FolderPlus, Plus, Folder, KeyRound, Tag, Type } from 'lucide-react';
import { valueOfCustom, type CustomValue } from '@/data/settings';
import { useStore } from '@/store/useStore';
import { usePagePath } from '@/components/shell/useShell';
import { Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { Popover } from '@/modules/dashboard/Popover';
import { BOX, Choose, CopyIt, Find, Grid, Head, key, Line, Sheet, Sign, Tabs } from './ui';
import { usePref } from './usePref';

export function Values() {
  const [tab, setTab] = useState<'all' | 'folders'>('all'); usePagePath('Custom Values', [{ id: 'all', label: 'All values' }, { id: 'folders', label: 'Folders' }], tab, (t) => setTab(t as 'all'));
  const s = useStore(), [q, setQ] = useState(''), [folder, setFolder] = useState(''), [open, setOpen] = useState(''), [form, setForm] = useState<'new' | CustomValue | null>(null), [extra, setExtra] = usePref('valueFolders', ''), [naming, setNaming] = useState(''), [asking, setAsking] = useState(false);
  const folders = [...new Set([...extra.split('|').filter(Boolean), ...s.customValues.map((v) => v.folder).filter(Boolean)])], rows = s.customValues.filter((v) => (!folder || v.folder === folder) && (!q || `${v.name} ${valueOfCustom(v, s.account)}`.toLowerCase().includes(q.trim().toLowerCase())));
  return (
    <Sheet>
      <Head title="Custom values" line="Add, edit and delete your custom values."><Button variant="secondary" size="lg" onClick={() => { setNaming(''); setAsking(true); }}><FolderPlus size={16} />Add folder</Button><Button size="lg" data-tour="settings.addConfig" onClick={() => setForm('new')}><Plus size={16} />Add custom value</Button></Head>
      <Tabs label="Custom values" tabs={[['all', 'All values'], ['folders', 'Folders']]} on={tab} onPick={(t) => { setTab(t); setFolder(''); }} />
      <section data-tour="settings.configSection" aria-label="Values" className="mt-4 rounded-lg border border-line p-4">
        <div className="mb-3 flex items-center justify-between gap-3">{folder ? <button onClick={() => setFolder('')} className="text-sm font-medium text-brand-link hover:underline">Folder: {folder}, show all</button> : <span />}<Find value={q} onChange={setQ} placeholder="Search values" className="!h-8" /></div>
        {tab === 'folders' ? <Grid rows={folders.map((id) => ({ id }))} empty="No folders yet." high={44} onOpen={(x) => { setFolder(x.id); setTab('all'); }} cols={[{ name: 'Folder' }, { name: 'Values', width: '140px' }]} draw={(x) => [<b key="n" className="font-medium text-ink">{x.id}</b>, s.customValues.filter((v) => v.folder === x.id).length]} />
          : <Grid rows={rows} empty="No value like that." high={42} bulk={['Delete', (ids) => { ids.forEach((id) => s.removeCustomValue(id)); s.pushToast({ title: `${ids.length === 1 ? 'One value is' : `${ids.length} values are`} out`, variant: 'success' }); }]} cols={[{ name: 'Name', width: '20%', icon: Tag }, { name: 'Folder', width: '14%', icon: Folder }, { name: 'Key', width: '29%', icon: KeyRound }, { name: 'Value', icon: Type }, { name: 'More', right: true, width: '46px', blank: true }]} draw={(v) => [
            <b key="n" className="block truncate font-medium text-ink">{v.name}</b>, v.folder, <span key="k" className="flex items-center gap-2"><code className="truncate text-13">{key('custom_values', v.name)}</code><CopyIt text={key('custom_values', v.name)} label={`Copy the key of ${v.name}`} /></span>, <button key="v" onClick={() => setForm(v)} title="Change" className="block w-full truncate text-left hover:text-brand-link">{valueOfCustom(v, s.account)}</button>,
            <Popover key="m" open={open === v.id} setOpen={(x) => setOpen(x ? v.id : '')} width="w-40" trigger={<Sign label={`More about ${v.name}`} onPress={() => setOpen(open === v.id ? '' : v.id)}><EllipsisVertical size={16} /></Sign>}><div className="py-1 text-left">{([['Edit', () => setForm(v)], ['Delete', () => { s.removeCustomValue(v.id); s.pushToast({ title: `${v.name} is out`, variant: 'success' }); }]] as [string, () => void][]).map(([w, f]) => <button key={w} onClick={() => { setOpen(''); f(); }} className="flex h-9 w-full items-center px-3 text-sm text-ink-strong hover:bg-surface-sunken">{w}</button>)}</div></Popover>,
          ]} />}
      </section>
      {form && <ValueForm it={form === 'new' ? undefined : form} folders={folders} onClose={() => setForm(null)} />}
      <Modal open={asking} onClose={() => setAsking(false)} size="sm" title="Add folder" footer={<><Button variant="secondary" onClick={() => setAsking(false)}>Cancel</Button><Button disabled={!naming.trim()} onClick={() => { setExtra([...extra.split('|').filter(Boolean), naming.trim()].join('|')); setAsking(false); setTab('folders'); }}>Add</Button></>}><Line label="Name"><input autoFocus className={BOX} value={naming} onChange={(e) => setNaming(e.target.value)} /></Line></Modal>
    </Sheet>
  );
}
function ValueForm({ it, folders, onClose }: { it?: CustomValue; folders: string[]; onClose: () => void }) {
  const s = useStore(), [name, setName] = useState(it?.name ?? ''), [value, setValue] = useState(it ? valueOfCustom(it, s.account) : ''), [folder, setFolder] = useState(it?.folder ?? '');
  const save = () => { const x = { name: name.trim(), value: value.trim(), folder }; if (it) s.updateCustomValue(it.id, { ...x, value: it.of && x.value === valueOfCustom(it, s.account) ? it.value : x.value }); else s.addCustomValue(x); s.pushToast({ title: it ? 'Value updated' : `${x.name} is added`, variant: 'success' }); onClose(); };
  return <Modal open onClose={onClose} title={it ? `Edit ${it.name}` : 'Add custom value'} footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!name.trim()} onClick={save}>Save</Button></>}><div className="space-y-4"><Line label="Name" need><input autoFocus={!it} className={BOX} value={name} placeholder="This month's offer" onChange={(e) => setName(e.target.value)} /></Line><Line label="Value"><input autoFocus={!!it} className={BOX} value={value} onChange={(e) => setValue(e.target.value)} /></Line><Line label="Folder"><Choose label="Folder" value={folder} onChange={setFolder} options={[['', 'None'], ...folders.map((f): [string, string] => [f, f])]} /></Line>{name.trim() && <p className="text-13 text-ink-gray">In texts and emails: <code>{key('custom_values', name)}</code></p>}</div></Modal>;
}
