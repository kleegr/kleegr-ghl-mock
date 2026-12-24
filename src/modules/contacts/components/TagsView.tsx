/** Tags: every label a contact can carry. Renaming or deleting one changes it on every contact. */
import { useMemo, useState } from 'react';
import { create } from 'zustand';
import { ArrowDown, PencilLine, Plus, Search, Trash2 } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { perVisitor } from '@/utils/perVisitor';
import { Button } from '@/components/ui/primitives';
import { Drawer, Field, INPUT_CLS } from '@/components/ui/Drawer';
import { SelectField } from '@/components/ui/SelectField';
import { clock, dayYear } from '@/components/talk/channels';
import { cx } from '@/utils';

interface About { words?: string; category?: string; at?: string }
/** What a tag has besides its name, and tags nobody carries yet. */
const useTags = perVisitor(create<{ about: Record<string, About>; categories: string[] }>(() => ({ about: {}, categories: [] })));
const set = (tag: string, about: About) => useTags.setState((s) => ({ about: { ...s.about, [tag]: { ...s.about[tag], ...about, at: new Date().toISOString() } } }));

export function TagsView() {
  const s = useStore();
  const { about, categories } = useTags();
  const [part, setPart] = useState<'tags' | 'categories'>('tags');
  const [q, setQ] = useState('');
  const [picked, setPicked] = useState<string[]>([]);
  const [edit, setEdit] = useState<{ was?: string; name: string; words: string; category: string } | null>(null);
  const [newKind, setNewKind] = useState<string | null>(null);

  const tags = useMemo(() => {
    const m = new Map<string, { n: number; from: string; to: string }>();
    s.contacts.forEach((c) => c.tags.forEach((t) => { const x = m.get(t); m.set(t, { n: (x?.n ?? 0) + 1, from: !x || c.createdAt < x.from ? c.createdAt : x.from, to: !x || c.lastActivityAt > x.to ? c.lastActivityAt : x.to }); }));
    Object.entries(about).forEach(([t, a]) => { if (!m.has(t)) m.set(t, { n: 0, from: a.at!, to: a.at! }); });
    return [...m.entries()].map(([name, x]) => ({ name, ...x, ...about[name], to: about[name]?.at ?? x.to })).sort((a, b) => b.to.localeCompare(a.to));
  }, [s.contacts, about]);
  const rows = tags.filter((t) => t.name.includes(q.trim().toLowerCase()));
  const drop = (names: string[]) => { names.forEach((n) => s.removeTagFromContacts(s.contacts.filter((c) => c.tags.includes(n)).map((c) => c.id), n)); useTags.setState((x) => ({ about: Object.fromEntries(Object.entries(x.about).filter(([k]) => !names.includes(k))) })); setPicked([]); s.pushToast({ title: names.length > 1 ? `${names.length} tags deleted` : `"${names[0]}" deleted`, variant: 'success' }); };
  const save = () => {
    const name = edit!.name.trim().toLowerCase(); if (!name) return;
    if (edit!.was && edit!.was !== name) { const who = s.contacts.filter((c) => c.tags.includes(edit!.was!)).map((c) => c.id); s.removeTagFromContacts(who, edit!.was); s.addTagToContacts(who, name); useTags.setState((x) => ({ about: Object.fromEntries(Object.entries(x.about).filter(([k]) => k !== edit!.was)) })); }
    set(name, { words: edit!.words.trim(), category: edit!.category }); setEdit(null); s.pushToast({ title: 'Tag saved', variant: 'success' });
  };
  const when = (iso: string) => `${dayYear(iso)} ${clock(iso)}`;
  const HEAD = 'h-8 border-b border-r border-line px-3 text-left font-semibold last:border-r-0';

  return (
    <div className="h-full overflow-y-auto bg-surface-panel px-7 py-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><h1 className="text-xl font-semibold text-ink">Tags</h1><p className="mt-1 text-13 text-ink-gray">Create and manage labels for contacts that help you organize data and run automations</p></div>
        <span className="flex gap-2"><Button size="sm" variant="secondary" onClick={() => setNewKind('')}><Plus size={15} />Create category</Button><Button size="sm" onClick={() => setEdit({ name: '', words: '', category: '' })}><Plus size={15} />Create tag</Button></span>
      </div>
      <div className="mt-3 flex gap-2 border-b border-line">{([['tags', 'Tags'], ['categories', 'Categories']] as const).map(([k, l]) => <button key={k} onClick={() => setPart(k)} aria-current={part === k} className={cx('h-8 px-2 text-13 font-medium', part === k ? 'text-brand-link' : 'text-ink-strong hover:text-ink')}>{l}</button>)}</div>
      <div className="mt-3 rounded-lg border border-line bg-surface p-4">
        <div className="mb-2.5 flex h-8 items-center justify-end gap-2">{picked.length > 0 && <Button size="sm" variant="danger" onClick={() => drop(picked)}>Delete {picked.length}</Button>}<label className="flex h-7 w-48 items-center gap-1.5 rounded border border-line-strong px-2 text-ink-gray"><Search size={14} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" aria-label="Search tags" className="min-w-0 flex-1 bg-transparent text-13 text-ink outline-none placeholder:text-ink-gray" /></label></div>
        {part === 'tags' ? (
          <div className="overflow-x-auto border border-line">
            <table className="w-full min-w-[900px] text-13 text-ink-strong">
              <thead><tr className="bg-surface-sunken"><th className="h-8 w-10 border-b border-r border-line"><input type="checkbox" className="tick mx-auto block" aria-label="Choose all" checked={rows.length > 0 && picked.length === rows.length} onChange={() => setPicked(picked.length === rows.length ? [] : rows.map((r) => r.name))} /></th>{['Tag name', 'Description', 'Category', 'Created (EST)'].map((h) => <th key={h} className={HEAD}>{h}</th>)}<th className={HEAD}><span className="flex items-center justify-between">Updated (EST)<ArrowDown size={13} className="text-brand" /></span></th><th className={HEAD}>Actions</th></tr></thead>
              <tbody>{rows.map((t) => (
                <tr key={t.name} className="[&>td]:h-[33px] [&>td]:border-b [&>td]:border-r [&>td]:border-line [&>td]:px-3">
                  <td className="!px-0"><input type="checkbox" className="tick mx-auto block" aria-label={`Choose ${t.name}`} checked={picked.includes(t.name)} onChange={() => setPicked(picked.includes(t.name) ? picked.filter((x) => x !== t.name) : [...picked, t.name])} /></td>
                  <td><span className="rounded-full bg-[#f2f4f7] px-2.5 py-0.5" title={`${t.n} contacts`}>{t.name}</span></td><td className="text-ink-gray">{t.words || '\u2014'}</td>
                  <td><button onClick={() => setEdit({ was: t.name, name: t.name, words: t.words ?? '', category: t.category ?? '' })} className="font-medium text-brand-link">{t.category || 'No category'}</button></td><td>{when(t.from)}</td><td>{when(t.to)}</td>
                  <td><span className="flex justify-center gap-2.5"><button aria-label={`Edit ${t.name}`} onClick={() => setEdit({ was: t.name, name: t.name, words: t.words ?? '', category: t.category ?? '' })} className="hover:text-brand"><PencilLine size={14} /></button><button aria-label={`Delete ${t.name}`} onClick={() => drop([t.name])} className="hover:text-bad"><Trash2 size={14} /></button></span></td>
                </tr>))}</tbody>
            </table>
            {rows.length === 0 && <p className="py-12 text-center text-sm text-ink-gray">No tag has that name.</p>}
          </div>
        ) : <div className="divide-y divide-line border border-line text-sm">{categories.map((c) => <p key={c} className="flex h-10 items-center gap-3 px-3 font-medium text-ink">{c}<span className="font-normal text-ink-gray">{tags.filter((t) => t.category === c).length} tags</span></p>)}{categories.length === 0 && <p className="py-12 text-center text-ink-gray">A category keeps tags that belong together in one place.</p>}</div>}
        <p className="mt-3 text-right text-xs font-medium text-ink-strong">1 - {rows.length} of {rows.length}</p>
      </div>
      <Drawer open={!!edit} onClose={() => setEdit(null)} title={edit?.was ? 'Edit tag' : 'Create tag'} footer={<><Button variant="secondary" onClick={() => setEdit(null)}>Cancel</Button><Button disabled={!edit?.name.trim()} onClick={save}>Save</Button></>}>
        {edit && <div className="space-y-4"><Field label="Tag name" need><input autoFocus className={INPUT_CLS} value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} onKeyDown={(e) => { if (e.key === 'Enter') save(); }} /></Field><Field label="Description"><textarea rows={3} className="field h-auto py-1.5" value={edit.words} onChange={(e) => setEdit({ ...edit, words: e.target.value })} /></Field><Field label="Category"><SelectField label="Category" className="w-full" value={edit.category} options={[{ value: '', label: 'No category' }, ...categories.map((c) => ({ value: c, label: c }))]} onChange={(category) => setEdit({ ...edit, category })} /></Field></div>}
      </Drawer>
      <Drawer open={newKind !== null} onClose={() => setNewKind(null)} title="Create category" footer={<Button disabled={!newKind?.trim()} onClick={() => { useTags.setState({ categories: [...categories, newKind!.trim()] }); setNewKind(null); setPart('categories'); }}>Save</Button>}><Field label="Category name" need><input autoFocus className={INPUT_CLS} value={newKind ?? ''} onChange={(e) => setNewKind(e.target.value)} /></Field></Drawer>
    </div>
  );
}
