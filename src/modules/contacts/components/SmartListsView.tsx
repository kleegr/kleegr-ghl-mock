/** "Manage smart lists": his lists in their order, and how the lists look. */
import { useState } from 'react';
import { ArrowLeft, Copy, ExternalLink, GripVertical, Info, Pencil, Pin, PinOff, Search, Trash2, X } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/primitives';
import { Choose } from '@/components/ui/Pop';
import { cx } from '@/utils';
import { useContactsModule } from '../context';
import { onList, useList } from '../list';
import { Rows } from './Top';

export function SmartListsView({ settings }: { settings: boolean }) {
  const store = useStore(), { lists, open, change, remove, copy, move, height, striped, first, prefer } = useList(), { setView } = useContactsModule();
  const [q, setQ] = useState(''), [kind, setKind] = useState<'' | 'own' | 'ready'>(''), [edit, setEdit] = useState<{ id: string; name: string } | null>(null), [held, setHeld] = useState<string | null>(null), [look, setLook] = useState({ height, striped, first });
  const rows = lists.filter((l) => l.id !== 'all' && l.name.toLowerCase().includes(q.trim().toLowerCase()) && (!kind || (kind === 'own') === !!l.own)), changed = look.height !== height || look.striped !== striped || look.first !== first, last = look.first === 'last', sign = 'grid h-8 w-8 place-items-center rounded text-ink-gray hover:bg-[#f2f4f7] hover:text-ink';
  const rename = () => { if (edit?.name.trim()) change(edit.id, { name: edit.name.trim() }); setEdit(null); }, dot = (on: boolean) => <i aria-hidden className={cx('h-4 w-4 shrink-0 rounded-full border', on ? 'border-[5px] border-brand' : 'border-line-strong')} />;
  return (
    <div data-tour="contacts.lists" className="flex h-full flex-col bg-surface-sunken p-4 sm:p-5">
      <h1 className="flex shrink-0 items-center gap-2 text-xl font-bold text-ink"><button type="button" onClick={() => setView('contacts')} aria-label="Back to all contacts" className="grid h-8 w-8 place-items-center rounded text-ink-strong hover:bg-[#f2f4f7]"><ArrowLeft size={18} /></button>Manage smart lists</h1>
      <div className="mt-4 flex min-h-0 flex-1 flex-col rounded-lg border border-line bg-surface">
        <div role="tablist" className="flex h-11 shrink-0 items-end gap-5 border-b border-line px-5">{([[false, 'Your smart lists', 'smart-lists'], [true, 'Smart lists settings', 'list-settings']] as const).map(([v, name, to]) => <button key={name} type="button" role="tab" aria-selected={settings === v} onClick={() => setView(to)} className={cx('-mb-px h-10 border-b-2 text-sm font-medium', settings === v ? 'border-brand text-brand-link' : 'border-transparent text-ink-gray hover:text-ink')}>{name}</button>)}</div>
        {!settings ? <>
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 px-5 py-3"><span className="flex h-8 items-center gap-2 rounded-lg border border-line px-2.5 text-13 text-ink-muted">Type<select aria-label="Type" value={kind} onChange={(e) => setKind(e.target.value as typeof kind)} className="cursor-pointer appearance-none rounded bg-[#f2f4f7] px-1.5 text-13 font-medium text-ink outline-none"><option value="">All</option><option value="own">Made here</option><option value="ready">Ready made</option></select>{kind && <button type="button" onClick={() => setKind('')} aria-label="All kinds"><X size={13} /></button>}</span>
            <label className="flex h-9 w-[240px] items-center gap-2 rounded-lg border border-line-strong px-3 text-ink-gray focus-within:border-brand"><Search size={16} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search smart list" aria-label="Search smart list" className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-gray" /></label></div>
          <div className="mx-5 mb-5 min-h-0 flex-1 overflow-auto rounded border border-line">
            <table className="w-full min-w-[560px] text-left text-sm text-ink"><thead><tr className="bg-surface-sunken [&>th]:h-10 [&>th]:border-b [&>th]:border-line [&>th]:px-3 [&>th]:font-semibold [&>th]:text-ink-strong"><th className="w-10" /><th className="w-32">Type</th><th>Smart list name</th><th className="w-28">Contacts</th><th className="w-52 text-right">Actions</th></tr></thead>
              <tbody>{rows.map((l) => <tr key={l.id} data-id={l.id} onPointerEnter={() => { if (held && held !== l.id) move(lists.findIndex((x) => x.id === held), lists.findIndex((x) => x.id === l.id)); }} className={cx('hover:bg-surface-sunken [&>td]:h-11 [&>td]:border-b [&>td]:border-line [&>td]:px-3', held === l.id && 'bg-brand-soft')}>
                <td><span aria-label={`Move ${l.name}`} onPointerDown={(e) => { (e.target as Element).releasePointerCapture?.(e.pointerId); setHeld(l.id); window.addEventListener('pointerup', () => setHeld(null), { once: true }); }} className="grid h-8 w-5 cursor-grab touch-none place-items-center text-ink-subtle"><GripVertical size={15} /></span></td><td className="text-ink-muted">{l.own ? 'Made here' : 'Ready made'}</td>
                <td className="font-medium">{edit?.id === l.id ? <input autoFocus aria-label="Name of the list" value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} onBlur={rename} onKeyDown={(e) => { if (e.key === 'Enter') rename(); if (e.key === 'Escape') setEdit(null); }} className="field !w-60" /> : <button type="button" onClick={() => { open(l.id); setView('contacts'); }} className="hover:text-brand">{l.name}</button>}</td><td className="text-ink-muted">{onList(l, store).length}</td>
                <td><span className="flex justify-end">{([[`Open ${l.name}`, ExternalLink, () => { open(l.id); setView('contacts'); }], [l.pinned ? `Unpin ${l.name}` : `Pin ${l.name}`, l.pinned ? PinOff : Pin, () => change(l.id, { pinned: !l.pinned })], [`Rename ${l.name}`, Pencil, () => setEdit({ id: l.id, name: l.name })], [`Copy ${l.name}`, Copy, () => copy(l.id)], [`Delete ${l.name}`, Trash2, () => { remove(l.id); store.pushToast({ title: `${l.name} deleted`, variant: 'success' }); }]] as const).map(([name, Icon, press]) => <button key={name} type="button" aria-label={name} title={name.split(' ')[0]} onClick={press} className={sign}><Icon size={15} /></button>)}</span></td></tr>)}</tbody></table>
            {!rows.length && <p className="flex flex-col items-center gap-3 py-16 text-sm text-ink-strong"><span className="grid h-10 w-10 place-items-center rounded-full bg-brand-soft text-brand"><Info size={19} /></span>No smart lists found</p>}
          </div></> : <>
          <div className="min-h-0 flex-1 overflow-y-auto p-5"><div className="max-w-[420px]">
            <p className="mb-2 text-sm font-medium text-ink-strong">Default smart list</p>
            <div role="radiogroup" className="space-y-2 text-sm text-ink-strong"><div className="flex items-center gap-3"><button type="button" role="radio" aria-checked={!last} onClick={() => setLook({ ...look, first: last ? 'all' : look.first })} className="flex h-8 items-center gap-2">{dot(!last)}Select smart list</button><Choose label="Select smart list" className="w-48" value={last ? 'all' : look.first} options={lists.map((l) => ({ value: l.id, label: l.name }))} onPick={([v]) => setLook({ ...look, first: v })} /></div>
              <button type="button" role="radio" aria-checked={last} onClick={() => setLook({ ...look, first: 'last' })} className="flex h-8 items-center gap-2">{dot(last)}Last opened smart list</button></div>
            <div className="-mx-2.5 mt-4"><Rows height={look.height} striped={look.striped} onHeight={(h) => setLook({ ...look, height: h })} onStyle={(v) => setLook({ ...look, striped: v })} /></div></div></div>
          <div className="flex shrink-0 justify-end gap-2 border-t border-line px-5 py-3"><Button variant="secondary" onClick={() => setLook({ height: 'Comfortable', striped: false, first: 'all' })}>Reset to default</Button><Button disabled={!changed} onClick={() => { prefer(look); store.pushToast({ title: 'Settings saved', variant: 'success' }); }}>Apply</Button></div></>}
      </div>
    </div>);
}
