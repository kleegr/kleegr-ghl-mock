/** Small things the deeper pages of marketing, sites and courses share: a second row of parts, a line of a setting, folders over a list, what falls into which days. */
import { startOfDay } from '@/data/hours';
import { useState, type ReactNode } from 'react';
import { ChevronRight, Clock, Folder as FolderIcon, FolderPlus, Home, List, Plus } from 'lucide-react';
import type { ID } from '@/types';
import type { FolderOf } from '@/data/office';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/primitives';
import { cx } from '@/utils';
import { usePref } from '@/modules/settings/usePref';
import { Dots, Drawer, Field, INPUT, say, Switch, type Folder, type MenuItem } from '../../office/kit';

/** Parts inside a page: small buttons in a row, or one under the other at the left. */
export function Parts<T extends string>({ list, at, set, side, label }: { list: readonly (readonly [T, string])[]; at: T; set: (v: T) => void; side?: boolean; label: string }) {
  return <div role="group" aria-label={label} className={side ? 'w-[210px] shrink-0 space-y-0.5 max-[900px]:flex max-[900px]:w-full max-[900px]:flex-wrap max-[900px]:gap-1 max-[900px]:space-y-0' : 'mb-4 flex flex-wrap gap-1'}>{list.map(([k, v]) => <button key={k} type="button" aria-pressed={at === k} onClick={() => set(k)} className={cx('h-9 rounded-md px-3 text-left text-sm font-medium', side && 'w-full max-[900px]:w-auto', at === k ? 'bg-brand-soft text-brand-link' : 'text-ink-muted hover:bg-surface-sunken')}>{v}</button>)}</div>;
}
/** The same as words with a blue line under the one that's open, the way the real lists have it. */
export function Under<T extends string>({ list, at, set, label }: { list: readonly (readonly [T, string])[]; at: T; set: (v: T) => void; label: string }) {
  return <div role="group" aria-label={label} className="mb-4 flex flex-wrap gap-5 border-b border-line">{list.map(([k, v]) => <button key={k} type="button" aria-pressed={at === k} onClick={() => set(k)} className={cx('-mb-px h-9 border-b-2 text-sm font-medium', at === k ? 'border-brand text-brand-link' : 'border-transparent text-ink-muted hover:text-ink')}>{v}</button>)}</div>;
}
/** The white strip over a list, the search at its right. */
export function Strip({ children, left }: { children: ReactNode; left?: ReactNode }) { return <div className="mb-3 flex flex-wrap items-center gap-2 rounded-lg border border-line bg-surface p-2">{left}<span className="flex-1" />{children}</div>; }
/** The row over the lists of Sites: home at the left, newest first or by name, and the search. */
export function HomeRow({ home, here, recent, setRecent, children }: { home: () => void; here?: string; recent: boolean; setRecent: (v: boolean) => void; children: ReactNode }) {
  const b = (on: boolean) => cx('grid h-8 w-8 place-items-center', on ? 'rounded bg-brand-soft text-brand-link' : 'text-ink-gray');
  return <div className="mb-3 flex flex-wrap items-center gap-2">{here ? <button type="button" aria-label="Home" title="Home" onClick={home} className="grid h-8 w-8 place-items-center rounded text-ink-strong hover:bg-surface-sunken"><Home size={18} /></button> : /* he's there already: no button that does nothing */ <span className="grid h-8 w-8 place-items-center text-ink-strong"><Home size={18} aria-hidden /></span>}{here && <><ChevronRight size={14} className="text-ink-gray" /><span className="text-sm font-medium text-ink">{here}</span></>}<span className="flex-1" /><span className="flex rounded-md border border-line-strong bg-surface p-px"><button type="button" aria-label="Newest first" title="Newest first" aria-pressed={recent} onClick={() => setRecent(true)} className={b(recent)}><Clock size={16} /></button><button type="button" aria-label="By name" title="By name" aria-pressed={!recent} onClick={() => setRecent(false)} className={b(!recent)}><List size={16} /></button></span>{children}</div>;
}
/** One setting: what it is, a small line, and the thing to press at the right. */
export function Line({ title, line, children }: { title: string; line?: ReactNode; children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3.5"><span className="min-w-[200px] flex-1"><b className="block text-sm font-medium text-ink">{title}</b>{line && <span className="mt-0.5 block text-13 text-ink-gray">{line}</span>}</span>{children}</div>;
}
/** The same with a switch that's kept. */
export function Flip({ id, usual = true, title, line, onChange }: { id: string; usual?: boolean; title: string; line?: ReactNode; onChange?: (on: boolean) => void }) {
  const [on, set] = usePref(id, usual); return <Line title={title} line={line}><Switch label={title} on={on} onChange={(v) => { set(v); onChange?.(v); }} /></Line>;
}
/** The same with something to pick from. */
export function Pick({ id, usual, title, line, of }: { id: string; usual: string; title: string; line?: ReactNode; of: readonly string[] }) {
  const [v, set] = usePref(id, usual); return <Line title={title} line={line}><select aria-label={title} value={v} onChange={(e) => set(e.target.value)} className={cx(INPUT, '!w-auto min-w-[180px]')}>{of.map((x) => <option key={x}>{x}</option>)}</select></Line>;
}
/** The same with words to write. */
export function Word({ id, usual = '', title, hint, wide }: { id: string; usual?: string; title: string; hint?: string; wide?: boolean }) {
  const [v, set] = usePref(id, usual); return <Field label={title} hint={hint}>{wide ? <textarea rows={3} value={v} onChange={(e) => set(e.target.value)} className="w-full resize-y rounded-md border border-line-strong bg-surface px-3 py-2 text-sm text-ink outline-none focus:border-brand" /> : <input value={v} onChange={(e) => set(e.target.value)} className={INPUT} />}</Field>;
}

/** Folders over a list: which one is open, what stands in it, and "Move to folder" for the menu of a row. */
export function useFolders(of: FolderOf, many: string) {
  const all = useStore((s) => s.folders), l = all.filter((f) => f.of === of), { addTo, changeIn, dropFrom } = useStore.getState(), [at, setAt] = useState<ID | ''>(''), [name, setName] = useState<{ id?: ID; name: string } | null>(null), [move, setMove] = useState<ID | null>(null), here = l.find((f) => f.id === at);
  const put = (id: ID, to: ID | '') => { l.forEach((f) => { const has = f.ids.includes(id); if (f.id === to && !has) changeIn('folders', f.id, { ids: [...f.ids, id] }); if (f.id !== to && has) changeIn('folders', f.id, { ids: f.ids.filter((x) => x !== id) }); }); };
  const keep = () => { const n = name?.name.trim(); if (!name || !n) return; if (name.id) changeIn('folders', name.id, { name: n }); else { const f = addTo('folders', { name: n, of, ids: move ? [move] : [] }); if (move) { l.forEach((q) => q.ids.includes(move) && changeIn('folders', q.id, { ids: q.ids.filter((x) => x !== move) })); setMove(null); } else setAt(f.id); } setName(null); say(name.id ? 'Renamed' : `The folder "${n}" is there`); };
  const chip = 'flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-13 font-medium';
  const bar = (
    <div className="mb-3 flex flex-wrap items-center gap-1.5" data-tour={`folders.${of}`}>
      <button type="button" aria-pressed={!here} onClick={() => setAt('')} className={cx(chip, !here ? 'border-brand bg-brand-soft/60 text-brand-link' : 'border-line-strong bg-surface text-ink-muted')}>All {many}</button>
      {l.map((f) => <span key={f.id} data-id={f.id} data-drop={f.id} className={cx(chip, '!pr-0', here?.id === f.id ? 'border-brand bg-brand-soft/60 text-brand-link' : 'border-line-strong bg-surface text-ink-muted')}><button type="button" aria-pressed={here?.id === f.id} onClick={() => setAt(f.id)} className="flex items-center gap-1.5"><FolderIcon size={14} />{f.name}<span className="text-ink-gray">{f.ids.length}</span></button><Dots label={`More for ${f.name}`} items={[{ label: 'Rename', run: () => setName({ id: f.id, name: f.name }) }, { label: 'Delete the folder', bad: true, run: () => { dropFrom('folders', f.id); setAt(''); say('The folder is gone', `The ${many} in it stay.`); } }]} /></span>)}
      <button type="button" onClick={() => setName({ name: '' })} className={cx(chip, 'border-transparent text-brand-link')}><Plus size={14} />Create folder</button>
    </div>
  );
  const layer = <>
    {name && <Drawer open width={420} onClose={() => setName(null)} title={name.id ? 'Rename the folder' : 'Create folder'} foot={<><Button variant="secondary" onClick={() => setName(null)}>Cancel</Button><Button disabled={!name.name.trim()} onClick={keep}>Save</Button></>}><Field label="Name"><input autoFocus className={INPUT} value={name.name} onChange={(e) => setName({ ...name, name: e.target.value })} onKeyDown={(e) => e.key === 'Enter' && keep()} /></Field></Drawer>}
    {move && !name && <Drawer open width={420} onClose={() => setMove(null)} title="Move to folder"><div className="space-y-1.5">{[{ id: '', name: 'No folder', ids: l.some((f) => f.ids.includes(move)) ? [] : [move] }, ...l].map((f) => <button key={f.id} type="button" aria-pressed={f.ids.includes(move)} onClick={() => { put(move, f.id); setMove(null); say(f.id ? `It stands in "${f.name}"` : 'Out of the folder'); }} className={cx('flex h-11 w-full items-center gap-2.5 rounded-lg border px-3 text-left text-sm font-medium text-ink', f.ids.includes(move) ? 'border-brand bg-brand-soft/50' : 'border-line hover:border-line-strong')}><FolderIcon size={16} className="text-ink-gray" />{f.name}</button>)}<button type="button" onClick={() => setName({ name: '' })} className="flex h-11 w-full items-center gap-2.5 px-3 text-sm font-medium text-brand-link"><Plus size={16} />New folder</button></div></Drawer>}
  </>;
  /** As the real lists have it: "Create folder" at the top right, the folders as the first lines, and the way back over the list when one is open. */
  const create = <Button variant="secondary" data-tour={`folders.${of}`} onClick={() => setName({ name: '' })}><FolderPlus size={15} />Create folder</Button>;
  const icon = <button type="button" aria-label="Create folder" title="Create folder" data-tour={`folders.${of}`} onClick={() => setName({ name: '' })} className="grid h-9 w-9 place-items-center rounded-md border border-line-strong bg-surface text-ink-strong hover:bg-surface-sunken"><FolderPlus size={17} /></button>;
  const top: Folder[] = here ? [] : l.map((f) => ({ id: f.id, name: f.name, open: () => setAt(f.id), menu: [{ label: 'Rename', run: () => setName({ id: f.id, name: f.name }) }, { label: 'Delete', bad: true, run: () => { dropFrom('folders', f.id); say('The folder is gone', `The ${many} in it stay.`); } }] }));
  const crumb = here && <p className="mb-3 flex items-center gap-1.5 text-sm text-ink-gray"><button type="button" onClick={() => setAt('')} className="font-medium text-brand-link">Home</button><ChevronRight size={14} /><span className="font-medium text-ink">{here.name}</span></p>;
  return { bar, layer, create, icon, home: () => setAt(''), top, crumb, /** Not in a folder yet, or in the one that's open. */ here: (id: ID) => (here ? here.ids.includes(id) : !l.some((f) => f.ids.includes(id))), open: here, /** The folder it stands in. */ of: (id: ID) => l.find((f) => f.ids.includes(id))?.name ?? '', has: (id: ID) => !here || here.ids.includes(id), menu: (id: ID): MenuItem[] => [{ label: 'Move to folder', run: () => setMove(id) }] };
}

/** "Last 7 days" and so on, for every page that counts. */
export const DAYS = [['7', 'Last 7 days'], ['30', 'Last 30 days'], ['90', 'Last 90 days'], ['365', 'This year']] as const;
const field = (t: number) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
/** `own`: also between two days he picks himself. Then the value is "2026-12-01/2026-12-30". */
export function Since({ value, set, label = 'How far back', own }: { value: string; set: (v: string) => void; label?: string; own?: boolean }) {
  const [from = '', to = ''] = value.includes('/') ? value.split('/') : [], mine = value.includes('/');
  return <><select aria-label={label} value={mine ? 'own' : value} onChange={(e) => set(e.target.value === 'own' ? `${field(Date.now() - 30 * 864e5)}/${field(Date.now())}` : e.target.value)} className={cx(INPUT, '!w-auto')}>{DAYS.map(([k, v]) => <option key={k} value={k}>{v}</option>)}{own && <option value="own">Between two days</option>}</select>{mine && <span className="flex flex-wrap items-center gap-2 text-13 text-ink-gray"><input type="date" aria-label="Start Date" value={from} max={to || undefined} onChange={(e) => e.target.value && set(`${e.target.value}/${to < e.target.value ? e.target.value : to}`)} className={cx(INPUT, '!w-auto')} />to<input type="date" aria-label="End Date" value={to} min={from || undefined} onChange={(e) => e.target.value && set(`${from > e.target.value ? e.target.value : from}/${e.target.value}`)} className={cx(INPUT, '!w-auto')} /></span>}</>;
}
export const within = (iso: string, days: string) => { if (days.includes('/')) { const [a, b] = days.split('/'), k = field(+new Date(iso)); return k >= a && k <= b; } return Date.now() - +new Date(iso) < Number(days) * 864e5; };
/** Bars, the biggest on top. */
export function Bars({ rows, of }: { rows: [string, number][]; of?: (n: number) => string }) { const top = Math.max(1, ...rows.map((r) => r[1])); return <div className="space-y-2.5 p-4">{rows.map(([k, n]) => <p key={k} className="flex items-center gap-3 text-13"><span className="w-32 truncate text-ink-muted" title={k}>{k}</span><span className="h-2.5 flex-1 overflow-hidden rounded-full bg-surface-sunken"><span className="block h-full rounded-full bg-brand" style={{ width: `${(n / top) * 100}%` }} /></span><b className="min-w-8 text-right font-semibold text-ink">{of ? of(n) : n.toLocaleString('en-US')}</b></p>)}{!rows.length && <p className="py-6 text-center text-sm text-ink-gray">Nothing in these days.</p>}</div>; }
/** When something that keeps no date was last changed: made just now has it in its id, the rest gets a fixed day of the last three months. */
export const madeOn = (id: ID) => { const t = /(\d{13})/.exec(id); if (t) return new Date(+t[1]).toISOString(); let h = 7; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0; return new Date(startOfDay(Date.now()) - (3 + (h % 80)) * 864e5 + (9 + (h % 8)) * 36e5 + (h % 60) * 6e4).toISOString(); };
