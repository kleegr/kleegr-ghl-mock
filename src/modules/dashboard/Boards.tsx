/** Which dashboard is open, and what one can do with the whole of it. */
import { useRef, useState } from 'react';
import { ChevronDown, CloudUpload, EllipsisVertical, LayoutDashboard, Pin, Search } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { Switch } from '@/components/contact/ContactDetails';
import { usePref } from '@/modules/settings/usePref';
import { Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { SelectField } from '@/components/ui/SelectField';
import { cx } from '@/utils';
import { Popover } from './Popover';
import type { DashboardConfig } from './dashboardData';

export function Switcher({ dashboards, activeId, onSelect, disabled }: { dashboards: DashboardConfig[]; activeId: string; onSelect: (id: string) => void; disabled: boolean }) {
  const [open, setOpen] = useState(false), [q, setQ] = useState(''), [kept, keep] = usePref('dashboard.pins', ''), pins = kept ? kept.split(' ') : [], active = dashboards.find((d) => d.id === activeId);
  const l = dashboards.filter((d) => d.name.toLowerCase().includes(q.trim().toLowerCase())).sort((a, b) => +pins.includes(b.id) - +pins.includes(a.id));
  return (
    <Popover
      open={open} setOpen={setOpen} align="left" width="w-[345px]"
      trigger={<button disabled={disabled} onClick={() => { setQ(''); setOpen(!open); }} aria-expanded={open} className="flex h-full max-w-[260px] items-center gap-2 rounded-l-lg px-3.5 text-sm font-semibold text-ink-muted hover:bg-surface-sunken disabled:opacity-50"><span className="truncate">{active?.name}</span><ChevronDown size={18} className="shrink-0" /></button>}
    >
      <label className="flex h-11 items-center gap-2 border-b border-line px-3 text-ink-gray"><Search size={16} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search for a dashboard" className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-gray" /></label>
      <p className="px-3 pb-1 pt-2.5 text-xs font-medium text-ink-gray">My dashboards</p>
      <div className="max-h-[320px] overflow-y-auto pb-1">
        {l.map((d) => (
          <div key={d.id} className={cx('group mx-1 flex h-11 items-center rounded-md hover:bg-surface-sunken', d.id === activeId && 'bg-brand-soft')}>
            <button type="button" onClick={() => { onSelect(d.id); setOpen(false); }} aria-current={d.id === activeId || undefined} className="flex h-full min-w-0 flex-1 items-center gap-2.5 px-2 text-left text-sm font-medium text-ink"><LayoutDashboard size={16} className="shrink-0 text-ink-gray" /><span className="truncate">{d.name}</span>{d.isDefault && <span className="shrink-0 rounded-full bg-surface-behind px-2 text-11 font-medium leading-5 text-ink-muted">Default</span>}</button>
            <button type="button" aria-label={`${pins.includes(d.id) ? 'Unpin' : 'Pin'} ${d.name}`} aria-pressed={pins.includes(d.id)} onClick={() => keep((pins.includes(d.id) ? pins.filter((x) => x !== d.id) : [...pins, d.id]).join(' '))} className="grid h-8 w-8 shrink-0 place-items-center text-ink-gray hover:text-ink"><Pin size={15} className={cx(pins.includes(d.id) && 'fill-current text-brand')} /></button>
          </div>))}
        {l.length === 0 && <p className="px-3 py-5 text-center text-sm text-ink-gray">No dashboard with this name</p>}
      </div>
    </Popover>
  );
}

type Ask = 'account' | 'template' | 'zone' | 'access' | 'delete' | null;
const ZONES = ['America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles', 'Europe/London', 'Asia/Jerusalem'], SEE = [{ value: 'edit', label: 'Can edit' }, { value: 'view', label: 'Can view' }, { value: 'none', label: 'No access' }];

/** The dots at the end of the bar. */
export function More({ board, square, onDuplicate, onTemplate, onDefault, onDelete }: { board: DashboardConfig; square: string; onDuplicate: () => void; onTemplate: (name: string) => void; onDefault: () => void; onDelete: () => void }) {
  const [open, setOpen] = useState(false), [ask, setAsk] = useState<Ask>(null), [file, setFile] = useState(''), input = useRef<HTMLInputElement>(null), users = useStore((s) => s.users), say = useStore((s) => s.pushToast), [zone, setZone] = usePref('dashboard.zone', 'America/New_York'), [access, setAccess] = usePref(`dashboard.access.${board.id}`, '');
  const [z, setZ] = useState(zone), may = Object.fromEntries(access.split(' ').filter(Boolean).map((x) => x.split('=') as [string, string])), row = 'block w-full px-3 py-2 text-left text-sm text-ink-strong hover:bg-surface-sunken', go = (what: () => void) => () => { setOpen(false); what(); }, shut = () => setAsk(null);
  const foot = (words: string, run: () => void, off?: boolean) => <><Button variant="secondary" onClick={shut}>Cancel</Button><Button variant={ask === 'delete' ? 'danger' : 'primary'} disabled={off} onClick={() => { run(); shut(); }}>{words}</Button></>;
  return (
    <>
      <Popover open={open} setOpen={setOpen} width="w-64" trigger={<button onClick={() => setOpen(!open)} aria-label="More" aria-expanded={open} title="More" className={square}><EllipsisVertical size={18} /></button>}>
        <div className="py-1">
          <button onClick={go(onDuplicate)} className={row}>Duplicate</button><button onClick={go(() => setAsk('account'))} className={row}>Duplicate to another account</button><button onClick={go(() => { setFile(''); setAsk('template'); })} className={row}>Upload dashboard template</button>
          <button onClick={go(onDefault)} disabled={board.isDefault} className={cx(row, board.isDefault && 'text-ink-subtle')}>Set as default dashboard</button><button onClick={go(() => { setZ(zone); setAsk('zone'); })} className={row}>Manage dashboard timezone</button><button onClick={go(() => setAsk('access'))} className={row}>Manage access</button>
          <div className="my-1 h-px bg-line" /><button onClick={go(() => setAsk('delete'))} disabled={board.isDefault} className={cx(row, board.isDefault ? '!text-ink-subtle' : '!text-bad')}>Delete</button>
        </div>
      </Popover>
      {ask === 'account' && <Modal open onClose={shut} title="Duplicate to another account" size="sm" footer={<Button onClick={shut}>Close</Button>}><p className="text-sm leading-6 text-ink-strong">This is the only account so far. As soon as there is a second one, it stands here to choose.</p></Modal>}
      {ask === 'template' && <Modal open onClose={shut} title="Upload dashboard template" size="sm" footer={foot('Upload', () => onTemplate(file.replace(/\.[^.]*$/, '') || 'New dashboard'), !file)}>
        <button type="button" onClick={() => input.current?.click()} className="flex w-full flex-col items-center rounded-lg border border-dashed border-line-strong px-4 py-7 text-center hover:bg-surface-sunken"><CloudUpload size={22} className="text-ink-gray" /><span className="mt-2 text-sm font-semibold text-brand-link">{file || 'Click to upload'}</span><span className="mt-0.5 text-xs text-ink-gray">The file that comes out of "Duplicate" in another account</span></button><input ref={input} type="file" hidden onChange={(e) => setFile(e.target.files?.[0]?.name ?? '')} /></Modal>}
      {ask === 'zone' && <Modal open onClose={shut} title="Manage dashboard timezone" size="sm" footer={foot('Save', () => { setZone(z); say({ title: 'Timezone saved', variant: 'success' }); })}><label className="mb-1.5 block text-sm font-medium text-ink-strong">Timezone</label><SelectField tall label="Timezone" className="w-full" value={z} options={ZONES.map((v) => ({ value: v, label: v.replace('_', ' ') }))} onChange={setZ} /></Modal>}
      {ask === 'access' && <Modal open onClose={shut} title="Manage access" size="sm" footer={<Button onClick={shut}>Done</Button>}><div className="mb-4 flex items-center gap-3 border-b border-line pb-4"><span className="min-w-0 flex-1"><b className="block text-sm font-medium text-ink">Private dashboard</b><span className="text-13 text-ink-gray">Only you see it</span></span><Switch label="Private dashboard" on={!!may.all} onFlip={() => setAccess(may.all ? access.split(' ').filter((x) => x && !x.startsWith('all=')).join(' ') : `${access} all=none`.trim())} /></div><div className={cx('space-y-2', may.all && 'pointer-events-none opacity-50')}>{users.map((u, i) => <div key={u.id} className="flex items-center gap-3"><span className="min-w-0 flex-1 truncate text-sm text-ink-strong">{u.name}</span><SelectField label={`What ${u.name} may do`} className="w-[140px]" value={i === 0 ? 'edit' : may.all ? 'none' : may[u.id] ?? 'view'} options={i === 0 ? [{ value: 'edit', label: 'Owner' }] : SEE} onChange={(v) => setAccess(Object.entries({ ...may, [u.id]: v }).map(([k, x]) => `${k}=${x}`).join(' '))} /></div>)}</div></Modal>}
      {ask === 'delete' && <Modal open onClose={shut} title={`Delete "${board.name}"?`} size="sm" footer={foot('Delete', onDelete)}><p className="text-sm leading-6 text-ink-strong">The cards on it go too. The numbers behind them stay.</p></Modal>}
    </>
  );
}
