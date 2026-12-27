/**
 * The first page. On top: which dashboard, a new one, and at the right the
 * choice of days, the summary in words and "Edit dashboard". Under it the cards.
 */
import { useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard, Plus, RefreshCw, Send, SquarePen, StickyNote,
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
import { QUICK, WIDGET_META, emptyDashboard, initialDashboards, makeWidget, placeOfDashboard, type DashWidget, type DashboardConfig, type Days, type QuickId, type WidgetKind } from './dashboardData';
import { computeMetrics, useDashboardData, type DashboardData } from './metrics';
import { WidgetGrid } from './WidgetGrid';
import { EditBoard } from './EditBoard';
import { titleOf } from './custom';
import { themeStyle } from './themes';
import { Summary } from './Summary';
import { More, Switcher } from './Boards';
import { useDays } from './days';
import { Home } from '@/agents/home/Home';
import { useSmall } from '@/agents/small';
import { DaysPick, comparedWith, type Compare } from './DaysPick';

const BASE = 'inline-flex h-9 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-line-strong bg-surface text-sm font-semibold text-ink-muted hover:bg-surface-sunken disabled:opacity-50';
const BTN = `${BASE} px-3.5`;
const SQUARE = `${BASE} w-9`;
/** What stands on the small, clean one (agents/small.ts). */
const CLEAN: WidgetKind[] = ['stageDistribution', 'opportunityValue', 'tasksDue'];
const ROW = 'flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-ink-strong hover:bg-surface-sunken disabled:text-ink-subtle';

const tell = (d: DashboardConfig, w: DashWidget) => tellPart({ id: partId(placeOfDashboard(d), w.id), name: titleOf(w), kind: 'card', where: d.id === 'dash_default' ? 'on the dashboard' : `on the dashboard "${d.name}"`, screen: '/' });
initialDashboards().forEach((d) => d.widgets.forEach((w) => tell(d, w)));

type Window = 'summary' | 'note' | 'send' | null;

/** His small Kleegr has a first page of its own, another one for every business (agents/home). The usual one is there in all of Kleegr, when he had a card put on it, and for the boss's numbers: that's a piece of its own, and gone from it his own stands there again. */
export function Dashboard() {
  const few = useSmall((x) => !!x.lines && !x.whole), on = useStore((s) => s.dashboardOn), l = useStore((s) => s.dashboards), made = useStore((s) => s.made), open = useStore((s) => s.openDashboard), d = l.find((x) => x.id === on) ?? l[0], boss = d.id === 'dash_boss', own = useSmall((x) => x.own), his = few && own && !!d.isDefault && !made.some((m) => m.place === placeOfDashboard(d)) && !d.widgets.some((w) => w.metric?.startsWith('own:'));
  useEffect(() => { if (!boss || !few) return; return () => { const s = useStore.getState(), usual = s.dashboards.find((x) => x.isDefault); if (s.dashboardOn === 'dash_boss' && usual) open(usual.id); }; }, [boss, few, open]);
  usePagePath('Dashboard'); return his ? <Home /> : <Board />;
}
function Board() {
  const everything = useDashboardData();
  const pushToast = useStore((s) => s.pushToast);
  const { dashboards, dashboardOn: activeId, openDashboard: setActiveId, changeDashboard, addDashboard: put, removeDashboard, parts, made, takeOut, putBack, orderParts, changeMade } = useStore();
  const days = useDays((s) => s.days), compare = useDays((s) => s.compare), setDays = (d: Days) => useDays.setState({ days: d }), setCompare = (c: Compare) => useDays.setState({ compare: c });
  const [chosen, setChosen] = useState<Partial<Record<QuickId, string>>>({});
  const [editing, setEditing] = useState(false);
  const [refreshing, setRefreshing] = useState(false), [down, setDown] = useState(false);
  const [open, setOpen] = useState<Window>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});

  const active = dashboards.find((d) => d.id === activeId) ?? dashboards[0];

  // the quick filters that stand on this dashboard: they count for every card on it
  const data = useMemo(() => quick(everything, Object.fromEntries((active.filters ?? []).map((k) => [k, chosen[k]]))), [everything, active.filters, chosen]);
  const ctx = useMemo(() => { const w = comparedWith(days, compare); return { ...computeMetrics(data, days), ...(w ? { was: computeMetrics(data, w) } : {}) }; }, [data, days, compare]);

  // His own cards stand first: that's where he looks. After that everything goes by his order.
  const place = placeOfDashboard(active);
  const all = useMemo<DashWidget[]>(() => [...made.filter((m) => m.place === place).map((m): DashWidget => ({ id: m.id, kind: 'made', span: m.span ?? 12, name: m.name })), ...active.widgets], [active, made, place]);
  const widgets = useMemo(() => { all.forEach((w) => tell(active, w)); return arrange(place, all, parts, (w) => w.id, (w, name) => ({ ...w, name })); }, [active, all, parts, place]);

  // the small, clean Kleegr: the four that count, two in a row, and the days
  const few = useSmall((x) => !!x.lines && !x.whole), wide_ = (w: DashWidget): DashWidget => ({ ...w, span: w.kind === 'tasksDue' ? 24 : w.span <= 12 ? 12 : 24 }), clean = /^dash_his/.test(active.id) /* put together for him (agents/demo/faces.ts): all of it */ ? [] : CLEAN.flatMap((k) => widgets.find((w) => w.kind === k) ?? []), shown = !few ? widgets : (clean.length ? clean : widgets).map(wide_);
  const edit = () => setEditing(true);
  const add = (w: { kind: WidgetKind } & Partial<DashWidget>) => {
    const meta = WIDGET_META[w.kind], gone = w.kind === 'metric' || meta.category === undefined ? undefined : all.find((x) => x.kind === w.kind && !widgets.some((y) => y.id === x.id));      // one that was taken off comes back as it was
    if (gone) putBack(partId(place, gone.id));
    else changeDashboard(active.id, { widgets: [...active.widgets, makeWidget(w.kind, w.span, { ...w, ...(meta.scoped ? { pipelineId: meta.allowAllPipelines ? 'all' : ctx.primaryPipelineId } : {}) })] });
  };
  const copy = (w: DashWidget) => { if (w.kind === 'made') return; const at = active.widgets.findIndex((x) => x.id === w.id), one = makeWidget(w.kind, w.span, { ...w, id: undefined }); changeDashboard(active.id, { widgets: [...active.widgets.slice(0, at + 1), { ...one, id: `${one.id}_${Date.now().toString(36)}` }, ...active.widgets.slice(at + 1)] }); };
  const patch = (id: string, p: Partial<DashWidget>) => (made.some((m) => m.id === id) ? changeMade(id, { span: p.span }) : changeDashboard(active.id, { widgets: active.widgets.map((w) => (w.id === id ? { ...w, ...p } : w)) }));
  const remove = (id: string) => { const info = partById(partId(place, id)); if (info) takeOut(info); };
  const addDashboard = (d: DashboardConfig) => { put(d); setActiveId(d.id); };
  const touched = widgets.length !== active.widgets.length || widgets.some((w, i) => w.id !== active.widgets[i].id);
  const refresh = () => { setRefreshing(true); window.setTimeout(() => setRefreshing(false), 700); };

  return (
    <div data-tour="dashboard.page" className="font-page h-full overflow-y-auto bg-surface" onScroll={(e) => setDown(e.currentTarget.scrollTop > 4)}>
      <div className="pb-6 pl-5 pr-4">
        <div data-tour="dashboard.onboardingChecklist" className={cx('sticky top-0 z-10 -ml-5 -mr-4 flex flex-wrap items-center justify-between gap-2.5 border-b bg-surface py-3 pl-5 pr-4', down ? 'border-line' : 'border-transparent')}>
          <div className={few ? 'hidden' : 'flex h-9 items-stretch rounded-lg border border-line-strong bg-surface'}>
            <Switcher dashboards={dashboards} activeId={active.id} disabled={editing} onSelect={setActiveId} />
            <span className="w-px bg-line-strong" />
            <button
              disabled={editing} className="flex items-center gap-1.5 rounded-r-lg px-3.5 text-sm font-semibold text-brand-link hover:bg-surface-sunken disabled:opacity-50"
              onClick={() => { addDashboard(emptyDashboard(`New dashboard ${dashboards.length - 2}`)); setEditing(true); }}
            ><Plus size={18} />New</button>
          </div>

          {few && <h1 className="text-[22px] font-semibold tracking-[-.02em] text-ink">Dashboard</h1>}
          <div className="flex flex-wrap items-center gap-2.5" data-few={few || undefined}>
                <button className={SQUARE} onClick={refresh} aria-label="Refresh" title="Refresh"><RefreshCw size={17} className={cx(refreshing && 'animate-spin')} /></button>
                <button className={SQUARE} onClick={() => setOpen('note')} aria-label="Note" title="Note"><StickyNote size={17} />{notes[active.id] && <span className="sr-only">has a note</span>}</button>
                <DaysPick value={days} compare={compare} onChange={(d, c) => { setDays(d); setCompare(c); }} className={BTN} />
                <button className={BTN} onClick={() => setOpen('summary')} data-tour="dashboard.summary">Dashboard summary<Stars size={17} /></button>
                <button className={BTN} onClick={edit} data-tour="dashboard.change"><SquarePen size={16} />Edit dashboard</button>
                <button className={SQUARE} onClick={() => setOpen('send')} aria-label="Send this dashboard" title="Send"><Send size={16} /></button>
                <More
                  board={active} square={SQUARE}
                  onDuplicate={() => addDashboard({ ...structuredClone(active), widgets: structuredClone(widgets.filter((w) => w.kind !== 'made')), id: `dash_${Date.now().toString(36)}`, name: `${active.name}, copy`, isDefault: false })}
                  onTemplate={(name) => { addDashboard({ ...initialDashboards()[1], id: `dash_${Date.now().toString(36)}`, name, description: '' }); pushToast({ title: `${name} is in`, variant: 'success' }); }}
                  onDefault={() => { dashboards.forEach((d) => { if (!!d.isDefault !== (d.id === active.id)) changeDashboard(d.id, { isDefault: d.id === active.id }); }); pushToast({ title: `${active.name} opens first from now on`, variant: 'success' }); }}
                  onDelete={() => { removeDashboard(active.id); setActiveId(dashboards.find((d) => d.isDefault)?.id ?? dashboards[0].id); pushToast({ title: `${active.name} deleted`, variant: 'success' }); }}
                />
          </div>
        </div>

        <div className={few ? 'hidden' : 'mb-3 flex h-7 items-center gap-3'}>
          <QuickBar filters={active.filters ?? []} chosen={chosen} data={everything} onPick={(k, v) => setChosen({ ...chosen, [k]: v || undefined })} />
        </div>

        {editing ? null : widgets.length === 0 ? (
          <div className="grid min-h-[360px] place-items-center rounded-lg border border-dashed border-line-strong text-center">
            <div>
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-brand-soft text-brand"><LayoutDashboard size={22} /></span>
              <p className="mt-3 text-base font-semibold text-ink">Nothing on this dashboard yet</p>
              <p className="mt-1 text-sm text-ink-gray">Pick the numbers you want to see here.</p>
              <Button className="mt-4" onClick={edit}><Plus size={16} />Add widget</Button>
            </div>
          </div>
        ) : (
          <div style={themeStyle(active.theme)}><WidgetGrid widgets={shown} ctx={ctx} pipelines={everything.pipelines} editing={false} touched={touched} onReorder={() => undefined} onChange={patch} onRemove={remove} /></div>
        )}
      </div>

      {editing && <EditBoard board={active} widgets={widgets} ctx={ctx} pipelines={everything.pipelines} touched={touched} days={days} compare={compare} onDays={(d, c) => { setDays(d); setCompare(c); }} onBoard={(x) => changeDashboard(active.id, x)} onAdd={add} onCopy={copy} onReorder={(next) => orderParts(place, next.map((w) => w.id))} onChange={patch} onRemove={remove} onNote={() => setOpen('note')} onSummary={() => setOpen('summary')} onClose={() => setEditing(false)} />}
      {open === 'summary' && <Summary ctx={ctx} onClose={() => setOpen(null)} />}
      {open === 'note' && <Note value={notes[active.id] ?? ''} onClose={() => setOpen(null)} onSave={(text) => { setNotes((n) => ({ ...n, [active.id]: text })); setOpen(null); pushToast({ title: 'Note saved', variant: 'success' }); }} />}
      {open === 'send' && <SendWindow name={active.name} onClose={() => setOpen(null)} />}
    </div>
  );
}

/** What a quick filter leaves of the records. */
function quick(d: DashboardData, f: Partial<Record<QuickId, string>>): DashboardData {
  if (!Object.values(f).some(Boolean)) return d;
  const who = new Set(d.contacts.filter((c) => (!f.tag || c.tags.includes(f.tag)) && (!f.source || c.source === f.source)).map((c) => c.id)), his = (id?: string) => (!f.tag && !f.source) || (!!id && who.has(id));
  return { ...d, contacts: d.contacts.filter((c) => who.has(c.id) && (!f.owner || c.ownerId === f.owner)), opportunities: d.opportunities.filter((o) => his(o.contactId) && (!f.owner || o.ownerId === f.owner) && (!f.pipeline || o.pipelineId === f.pipeline)), tasks: d.tasks.filter((t) => (!f.owner || t.assigneeId === f.owner) && his(t.contactId)), appointments: d.appointments.filter((a) => (!f.owner || a.userId === f.owner) && (!f.calendar || a.calendarId === f.calendar) && his(a.contactId)), conversations: d.conversations.filter((c) => (!f.owner || c.assignedTo === f.owner) && his(c.contactId)), invoices: d.invoices.filter((v) => his(v.contactId)), calls: d.calls.filter((c) => his(c.contactId)) };
}
/** "Quick filters" on top of the cards. Which ones stand there is said in "Edit dashboard". */
function QuickBar({ filters, chosen, data, onPick }: { filters: QuickId[]; chosen: Partial<Record<QuickId, string>>; data: DashboardData; onPick: (k: QuickId, v: string) => void }) {
  const [hint, setHint] = useState(false), names = (l: string[]) => [...new Set(l)].filter(Boolean).sort().slice(0, 40).map((v) => ({ value: v, label: v })), of: Record<QuickId, { value: string; label: string }[]> = { owner: data.users.map((u) => ({ value: u.id, label: u.name })), pipeline: data.pipelines.map((p) => ({ value: p.id, label: p.name })), calendar: data.calendars.map((c) => ({ value: c.id, label: c.name })), tag: names(data.contacts.flatMap((c) => c.tags)), source: names(data.contacts.map((c) => c.source)) };
  useEffect(() => { if (!hint) return; const t = setTimeout(() => setHint(false), 3500); return () => clearTimeout(t); }, [hint]);
  return (
    <>
      <span className="group relative border-r border-line pr-3"><button type="button" onClick={() => setHint(true)} className={cx('text-sm font-semibold', filters.length ? 'text-ink-muted' : 'text-[#84adff]')}>Quick filters</button><span role="tooltip" className={cx('pointer-events-none absolute bottom-full left-0 z-30 mb-1.5 whitespace-nowrap rounded-lg bg-ink px-3 py-2 text-xs font-semibold text-white', hint ? 'block' : 'hidden group-hover:block')}>To edit quick filters, use edit mode of the dashboard</span></span>
      {filters.map((k) => <SelectField key={k} label={QUICK[k]} className="w-[180px]" value={chosen[k] ?? ''} options={[{ value: '', label: `${QUICK[k]}: all` }, ...of[k]]} onChange={(v) => onPick(k, v)} />)}
    </>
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
