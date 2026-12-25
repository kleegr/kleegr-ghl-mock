/**
 * The first page. On top: which dashboard, a new one, and at the right the
 * choice of days, the summary in words and "Edit dashboard". Under it the cards.
 */
import { REAL } from '@/data/real';
import { useMemo, useRef, useState } from 'react';
import {
  CalendarDays, Check, ChevronDown, Copy, EllipsisVertical, LayoutDashboard, Plus, RefreshCw, Send, SquarePen, StickyNote, Trash2, X,
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { SelectField } from '@/components/ui/SelectField';
import { Stars } from '@/components/shell/TopBar';
import { usePagePath } from '@/components/shell/useShell';
import { cx } from '@/utils';
import { arrange } from '@/parts/use';
import { partById, partId, tellPart } from '@/parts/registry';
import { useIndustry } from '@/store/industry';
import { DATE_RANGES, WIDGET_META, emptyDashboard, initialDashboards, makeWidget, placeOfDashboard, type DashWidget, type DashboardConfig, type DateRangeId, type WidgetKind } from './dashboardData';
import { computeMetrics, useDashboardData } from './metrics';
import { WidgetGrid } from './WidgetGrid';
import { AddWidgetModal } from './AddWidgetModal';
import { Popover } from './Popover';
import { Summary } from './Summary';

const BASE = 'inline-flex h-9 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-line-strong bg-surface text-sm font-semibold text-ink-muted hover:bg-surface-sunken disabled:opacity-50';
const BTN = `${BASE} px-3.5`;
const SQUARE = `${BASE} w-9`;
const ROW = 'flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-ink-strong hover:bg-surface-sunken disabled:text-ink-subtle';

const nameOf = (w: DashWidget) => w.name ?? WIDGET_META[w.kind].title;
const tell = (d: DashboardConfig, w: DashWidget) => tellPart({ id: partId(placeOfDashboard(d), w.id), name: nameOf(w), kind: 'card', where: d.id === 'dash_default' ? 'on the dashboard' : `on the dashboard "${d.name}"`, screen: '/' });
initialDashboards().forEach((d) => d.widgets.forEach((w) => tell(d, w)));

type Window = 'summary' | 'note' | 'send' | 'add' | null;

export function Dashboard() {
  const everything = useDashboardData();
  const pushToast = useStore((s) => s.pushToast);
  const { dashboards, dashboardOn: activeId, openDashboard: setActiveId, changeDashboard, addDashboard: put, removeDashboard, parts, made, takeOut, putBack, orderParts, changeMade } = useStore();
  const [days, setDays] = useState<DateRangeId>('last30');
  const [owner, setOwner] = useState('');
  const [editing, setEditing] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [open, setOpen] = useState<Window>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const before = useRef<Pick<ReturnType<typeof useStore.getState>, 'dashboards' | 'parts' | 'made'> | null>(null);

  const active = dashboards.find((d) => d.id === activeId) ?? dashboards[0];
  usePagePath('Dashboard');

  // "Quick filters": one person's deals, contacts and tasks.
  const data = useMemo(() => (owner ? {
    ...everything,
    opportunities: everything.opportunities.filter((o) => o.ownerId === owner),
    contacts: everything.contacts,
    tasks: everything.tasks.filter((t) => t.assigneeId === owner),
  } : everything), [everything, owner]);
  const ctx = useMemo(() => computeMetrics(data, days), [data, days]);

  // His own cards stand first: that's where he looks. After that everything goes by his order.
  const place = placeOfDashboard(active), trade = !!useIndustry() && !REAL;
  const all = useMemo<DashWidget[]>(() => [...(trade && active.id === 'dash_default' ? [{ id: 'trade', kind: 'trade', span: 24 } as DashWidget] : []), ...made.filter((m) => m.place === place).map((m): DashWidget => ({ id: m.id, kind: 'made', span: m.span ?? 12, name: m.name })), ...active.widgets], [active, made, place, trade]);
  const widgets = useMemo(() => { all.forEach((w) => tell(active, w)); return arrange(place, all, parts, (w) => w.id, (w, name) => ({ ...w, name })); }, [active, all, parts, place]);

  const keep = () => { const { dashboards: d, parts: p, made: m } = useStore.getState(); before.current = { dashboards: d, parts: p, made: m }; };
  const edit = () => { keep(); setEditing(true); };
  const endEdit = (save: boolean) => {
    if (!save && before.current) useStore.setState(before.current);
    if (!save && !before.current?.dashboards.some((d) => d.id === activeId)) setActiveId('dash_default');
    before.current = null;
    setEditing(false);
    if (save) pushToast({ title: 'Dashboard saved', variant: 'success' });
  };
  const add = (kind: WidgetKind) => {
    const gone = all.find((w) => w.kind === kind && !widgets.some((x) => x.id === w.id));      // one that was taken off comes back as it was
    if (gone) putBack(partId(place, gone.id));
    else changeDashboard(active.id, { widgets: [...active.widgets, makeWidget(kind, undefined, WIDGET_META[kind].scoped ? { pipelineId: WIDGET_META[kind].allowAllPipelines ? 'all' : ctx.primaryPipelineId } : {})] });
    pushToast({ title: `${WIDGET_META[kind].title} added`, variant: 'success' });
  };
  const patch = (id: string, p: Partial<DashWidget>) => (made.some((m) => m.id === id) ? changeMade(id, { span: p.span }) : changeDashboard(active.id, { widgets: active.widgets.map((w) => (w.id === id ? { ...w, ...p } : w)) }));
  const remove = (id: string) => { const info = partById(partId(place, id)); if (info) takeOut(info); };
  const addDashboard = (d: DashboardConfig) => { put(d); setActiveId(d.id); };
  const refresh = () => { setRefreshing(true); window.setTimeout(() => setRefreshing(false), 700); };

  return (
    <div data-tour="dashboard.page" className="h-full overflow-y-auto bg-surface">
      <div className="px-4 pb-6 pt-3">
        <div data-tour="dashboard.onboardingChecklist" className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex h-9 items-stretch rounded-lg border border-line-strong bg-surface">
            <Switcher dashboards={dashboards} activeId={active.id} disabled={editing} onSelect={setActiveId} />
            <span className="w-px bg-line-strong" />
            <button
              disabled={editing} className="flex items-center gap-1.5 rounded-r-lg px-3.5 text-sm font-semibold text-brand-link hover:bg-surface-sunken disabled:opacity-50"
              onClick={() => { keep(); addDashboard(emptyDashboard(`New dashboard ${dashboards.length - 2}`)); setEditing(true); setOpen('add'); }}
            ><Plus size={18} />New</button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {editing ? (
              <>
                <button className={BTN} onClick={() => setOpen('add')}><Plus size={16} />Add widget</button>
                <button className={BTN} onClick={() => endEdit(false)}>Cancel</button>
                <Button onClick={() => endEdit(true)} className="rounded-lg">Save</Button>
              </>
            ) : (
              <>
                <button className={SQUARE} onClick={refresh} aria-label="Refresh" title="Refresh"><RefreshCw size={17} className={cx(refreshing && 'animate-spin')} /></button>
                <button className={SQUARE} onClick={() => setOpen('note')} aria-label="Note" title="Note"><StickyNote size={17} />{notes[active.id] && <span className="sr-only">has a note</span>}</button>
                <Days value={days} onChange={setDays} />
                <button className={BTN} onClick={() => setOpen('summary')} data-tour="dashboard.summary">Dashboard summary<Stars size={17} /></button>
                <button className={BTN} onClick={edit}><SquarePen size={16} />Edit dashboard</button>
                <button className={SQUARE} onClick={() => setOpen('send')} aria-label="Send this dashboard" title="Send"><Send size={16} /></button>
                <More
                  canDelete={dashboards.length > 1 && !active.isDefault}
                  onDuplicate={() => addDashboard({ ...structuredClone(active), widgets: structuredClone(widgets.filter((w) => w.kind !== 'made')), id: `dash_${Date.now().toString(36)}`, name: `${active.name}, copy`, isDefault: false })}
                  onDelete={() => { removeDashboard(active.id); setActiveId(dashboards[0].id); pushToast({ title: `${active.name} deleted`, variant: 'success' }); }}
                />
              </>
            )}
          </div>
        </div>

        <div className="mb-3 mt-3 flex h-7 items-center gap-3">
          <QuickFilters owner={owner} onOwner={setOwner} users={everything.users} />
          {editing && (
            <label className="flex items-center gap-2 text-sm text-ink-gray">Name
              <input value={active.name} onChange={(e) => changeDashboard(active.id, { name: e.target.value })} className="field h-8 w-56" />
            </label>
          )}
        </div>

        {widgets.length === 0 ? (
          <div className="grid min-h-[360px] place-items-center rounded-lg border border-dashed border-line-strong text-center">
            <div>
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-brand-soft text-brand"><LayoutDashboard size={22} /></span>
              <p className="mt-3 text-base font-semibold text-ink">Nothing on this dashboard yet</p>
              <p className="mt-1 text-sm text-ink-gray">Pick the numbers you want to see here.</p>
              <Button className="mt-4" onClick={() => { if (!editing) edit(); setOpen('add'); }}><Plus size={16} />Add widget</Button>
            </div>
          </div>
        ) : (
          <WidgetGrid
            widgets={widgets} ctx={ctx} pipelines={everything.pipelines} editing={editing} touched={widgets.length !== active.widgets.length || widgets.some((w, i) => w.id !== active.widgets[i].id)}
            onReorder={(next) => orderParts(place, next.map((w) => w.id))}
            onChange={patch}
            onRemove={remove}
            onAdd={() => setOpen('add')}
          />
        )}
      </div>

      <AddWidgetModal open={open === 'add'} onClose={() => setOpen(null)} present={widgets.map((w) => w.kind)} onAdd={add} />
      {open === 'summary' && <Summary ctx={ctx} onClose={() => setOpen(null)} />}
      {open === 'note' && <Note value={notes[active.id] ?? ''} onClose={() => setOpen(null)} onSave={(text) => { setNotes((n) => ({ ...n, [active.id]: text })); setOpen(null); pushToast({ title: 'Note saved', variant: 'success' }); }} />}
      {open === 'send' && <SendWindow name={active.name} onClose={() => setOpen(null)} />}
    </div>
  );
}

function Switcher({ dashboards, activeId, onSelect, disabled }: { dashboards: DashboardConfig[]; activeId: string; onSelect: (id: string) => void; disabled: boolean }) {
  const [open, setOpen] = useState(false);
  const active = dashboards.find((d) => d.id === activeId);
  return (
    <Popover
      open={open} setOpen={setOpen} align="left" width="w-72"
      trigger={<button disabled={disabled} onClick={() => setOpen(!open)} aria-expanded={open} className="flex h-full max-w-[220px] items-center gap-2 rounded-l-lg px-3.5 text-sm font-semibold text-ink-muted hover:bg-surface-sunken disabled:opacity-50"><span className="truncate">{active?.name}</span><ChevronDown size={18} className="shrink-0" /></button>}
    >
      <div className="py-1">
        {dashboards.map((d) => (
          <button key={d.id} onClick={() => { onSelect(d.id); setOpen(false); }} className={ROW}>
            <Check size={16} className={cx('shrink-0', d.id === activeId ? 'text-brand' : 'text-transparent')} />
            <span className="min-w-0"><span className="block truncate font-medium text-ink">{d.name}{d.isDefault && <span className="ml-2 rounded-full bg-surface-behind px-2 py-0.5 text-11 text-ink-muted">Default</span>}</span><span className="block truncate text-13 text-ink-gray">{d.description}</span></span>
          </button>
        ))}
      </div>
    </Popover>
  );
}

function Days({ value, onChange }: { value: DateRangeId; onChange: (id: DateRangeId) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <Popover
      open={open} setOpen={setOpen} width="w-52"
      trigger={<button onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Which days" className={BTN}><CalendarDays size={17} />{DATE_RANGES.find((r) => r.id === value)?.label}<ChevronDown size={18} /></button>}
    >
      <div className="py-1">
        {DATE_RANGES.map((r) => <button key={r.id} onClick={() => { onChange(r.id); setOpen(false); }} className={ROW}><Check size={16} className={cx('shrink-0', r.id === value ? 'text-brand' : 'text-transparent')} />{r.label}</button>)}
      </div>
    </Popover>
  );
}

function QuickFilters({ owner, onOwner, users }: { owner: string; onOwner: (id: string) => void; users: { id: string; name: string }[] }) {
  const [open, setOpen] = useState(false);
  const person = users.find((u) => u.id === owner);
  return (
    <>
      <Popover
        open={open} setOpen={setOpen} align="left" width="w-60"
        trigger={<button onClick={() => setOpen(!open)} aria-expanded={open} className="border-r border-line pr-3 text-sm font-semibold text-[#84adff] hover:text-brand">Quick filters</button>}
      >
        <div className="py-1">
          <p className="px-3 pb-1 pt-1.5 text-xs font-medium text-ink-gray">Owner</p>
          {[{ id: '', name: 'Everyone' }, ...users].map((u) => <button key={u.id} onClick={() => { onOwner(u.id); setOpen(false); }} className={ROW}><Check size={16} className={cx('shrink-0', u.id === owner ? 'text-brand' : 'text-transparent')} />{u.name}</button>)}
        </div>
      </Popover>
      {person && <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-brand-soft pl-3 pr-1.5 text-13 font-medium text-brand-link">Owner: {person.name}<button onClick={() => onOwner('')} aria-label="Take the filter off" className="grid h-5 w-5 place-items-center rounded-full hover:bg-brand/10"><X size={13} /></button></span>}
    </>
  );
}

function More({ canDelete, onDuplicate, onDelete }: { canDelete: boolean; onDuplicate: () => void; onDelete: () => void }) {
  const [open, setOpen] = useState(false);
  const act = (what: () => void) => () => { setOpen(false); what(); };
  return (
    <Popover open={open} setOpen={setOpen} width="w-52" trigger={<button onClick={() => setOpen(!open)} aria-label="More" title="More" className={SQUARE}><EllipsisVertical size={18} /></button>}>
      <div className="py-1">
        <button onClick={act(onDuplicate)} className={ROW}><Copy size={15} />Duplicate</button>
        <button onClick={act(onDelete)} disabled={!canDelete} className={cx(ROW, canDelete && 'text-bad')}><Trash2 size={15} />Delete</button>
      </div>
    </Popover>
  );
}

function Note({ value, onSave, onClose }: { value: string; onSave: (text: string) => void; onClose: () => void }) {
  const [text, setText] = useState(value);
  return (
    <Modal open onClose={onClose} title="Note on this dashboard" size="sm" footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={() => onSave(text.trim())}>Save</Button></>}>
      <label className="block text-sm font-medium text-ink-strong">What should your team know?
        <textarea autoFocus value={text} onChange={(e) => setText(e.target.value)} rows={5} placeholder="For example: we count a job as won when the deposit is in." className="field mt-1.5 h-auto w-full py-2" />
      </label>
    </Modal>
  );
}

const WHEN = [{ value: 'now', label: 'Now, once' }, { value: 'day', label: 'Every morning' }, { value: 'week', label: 'Every Monday morning' }, { value: 'month', label: 'On the 1st of the month' }] as const;

function SendWindow({ name, onClose }: { name: string; onClose: () => void }) {
  const users = useStore((s) => s.users);
  const pushToast = useStore((s) => s.pushToast);
  const [to, setTo] = useState<string[]>(users.slice(0, 1).map((u) => u.id));
  const [when, setWhen] = useState<(typeof WHEN)[number]['value']>('week');
  const send = () => { pushToast({ title: when === 'now' ? `${name} sent` : `${name} goes out by itself`, description: `To ${to.length === 1 ? users.find((u) => u.id === to[0])?.name : `${to.length} people`}`, variant: 'success' }); onClose(); };
  return (
    <Modal open onClose={onClose} title={`Send "${name}"`} size="sm" footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={send} disabled={to.length === 0}>{when === 'now' ? 'Send' : 'Save'}</Button></>}>
      <p className="mb-2 text-sm font-medium text-ink-strong">To</p>
      <div className="mb-5 space-y-1">
        {users.map((u) => (
          <label key={u.id} className="flex h-9 cursor-pointer items-center gap-2.5 text-sm text-ink-strong">
            <input type="checkbox" className="tick" checked={to.includes(u.id)} onChange={() => setTo((all) => (all.includes(u.id) ? all.filter((x) => x !== u.id) : [...all, u.id]))} />{u.name}
          </label>
        ))}
      </div>
      <p className="mb-1.5 text-sm font-medium text-ink-strong">When</p>
      <SelectField label="When" tall className="w-full" value={when} options={WHEN.map((w) => ({ ...w }))} onChange={setWhen} />
    </Modal>
  );
}
