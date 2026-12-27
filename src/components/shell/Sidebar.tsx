import { BackToMine } from './SmallMenu';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import {
  ChevronDown, ChevronRight, ChevronUp, LayoutGrid, PanelLeftClose, PanelLeftOpen, Pin, Rocket, Search, SquarePen, X,
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import { LAUNCHPAD, findPlace, isInBar, type NavGroup, type NavPage } from './nav';
import { hisOwn, useCanvas } from '@/canvas/state';
import { useShell } from './useShell';
import { useGo } from './useGo';
import { EditMenu } from './EditMenu';
import { useAccount, useComesIn, useMenu } from './useMenu';

const ROW = 'group relative flex h-[34px] w-full items-center gap-2 rounded-[7px] border border-transparent px-2 text-left text-sm text-ink-strong transition-colors hover:border-line hover:bg-surface';
const ROW_ON = '!border-line !bg-surface font-medium !text-ink';
const BOX = 'relative grid h-9 w-9 shrink-0 place-items-center rounded-[7px] border border-transparent text-ink-strong transition-colors hover:border-line hover:bg-surface';
const BETA = 'inline-flex h-[22px] items-center rounded-sm bg-[#fef0c7] px-2 text-[10px] font-semibold text-[#b54708]';

export function BusinessMark({ size = 26 }: { size?: number }) {
  const { short } = useAccount();
  return <span className="grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#667085] to-[#344054] text-10 font-bold text-white" style={{ width: size, height: size }}>{short}</span>;
}

type Way = 'comes' | 'goes' | undefined;
const FOLD = 420, GO = 460, SEE = 1500;
/** What goes folds up in front of him, what comes shines for a moment. Only while the assistant changes the menu, otherwise it's simply so. */
function useStir<T extends { label: string }>(now: T[], key: (x: T) => string, stir: number, wait: number): [T, Way][] {
  const [shown, setShown] = useState(now), [ways, setWays] = useState<Record<string, Way>>({}), seen = useRef(now); seen.current = shown;
  const ids = now.map((x) => `${key(x)} ${x.label}`).join('|'), by = new Map(now.map((x) => [key(x), x]));
  useEffect(() => {
    const was = seen.current, has = new Set(now.map(key)), had = new Set(was.map(key)), goes = was.filter((x) => !has.has(key(x))), comes = now.filter((x) => !had.has(key(x)) || !was.some((y) => y.label === x.label));      // a new name shines too
    if (!stir || (!goes.length && !comes.length)) { setShown(now); setWays({}); return; }
    const both = [...now]; goes.forEach((x) => { const i = was.indexOf(x), before = was.slice(0, i).reverse().find((y) => both.some((z) => key(z) === key(y))); both.splice(before ? both.findIndex((z) => key(z) === key(before)) + 1 : 0, 0, x); });
    const w = Object.fromEntries([...goes.map((x) => [key(x), 'goes' as Way]), ...comes.map((x) => [key(x), 'comes' as Way])]);
    const t = [setTimeout(() => { setShown(both); setWays(w); }, wait), setTimeout(() => { setShown(now); }, wait + GO), setTimeout(() => setWays({}), wait + GO + SEE)]; return () => t.forEach(clearTimeout);
  }, [ids]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!stir) return now.map((x) => [x, undefined]); return shown.map((x) => [by.get(key(x)) ?? x, ways[key(x)]]);
}
const Stirs = ({ way, his, children }: { way: Way; /** his own small Kleegr: a line walks in the moment it's his */ his?: boolean; children: ReactNode }) => (his ? <div className="animate-row-in">{children}</div> : way ? <div className={way === 'goes' ? 'animate-row-out' : 'animate-row-in'}>{children}</div> : <>{children}</>);

/** The name of an icon, in black, when the mouse stands on it. */
function Hint({ children }: { children: string }) {
  return (
    <span role="tooltip" className="pointer-events-none absolute left-full top-1/2 z-50 ml-2 hidden -translate-y-1/2 whitespace-nowrap rounded-md bg-ink px-2.5 py-1.5 text-xs font-semibold text-white group-hover:block">
      {children}
    </span>
  );
}

/**
 * The menu, as in today's Kleegr: light gray, a few groups. Open it's 264 wide,
 * folded 64. A press on a group slides a second column over the page.
 */
export function Sidebar() {
  const { pathname, search } = useLocation();
  const page = useShell((s) => s.page);
  const { narrow, tiny, menuOver, column, setColumn, setMenuOver, stir } = useShell();
  const collapsed = useStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useStore((s) => s.toggleSidebar);
  const setSearchOpen = useStore((s) => s.setSearchOpen);
  const { name } = useAccount();
  const { groups, settings, pinned, all } = useMenu();
  const [editing, setEditing] = useState(false);
  const go = useGo(), his = useCanvas((x) => !!hisOwn(x));

  const shut = narrow ? !menuOver : collapsed, peek = stir > 0 && shut && !editing;      // comes out by itself while the assistant changes it
  const folded = !his && !editing && !peek && shut;
  useEffect(() => { if (!stir) return; const own = useShell.getState().column, t = setTimeout(() => useShell.setState((x) => ({ stir: 0, column: x.column === own ? null : x.column })), FOLD + GO + SEE); return () => clearTimeout(t); }, [stir]);      // what opened since then stays open
  const lines = useStir(groups, (g) => g.id, stir, peek ? FOLD : 80), tops = useStir(pinned, (p) => p.path, stir, peek ? FOLD : 80);
  const place = findPlace(pathname, page?.active ?? null, [...groups, settings], null, isInBar(search)), spot = place && (place.child ?? place.page ?? place.group);
  useEffect(() => { if (spot?.path) useShell.getState().see(spot.path, spot.label); }, [spot?.path]); // eslint-disable-line react-hooks/exhaustive-deps
  const toggle = () => { setColumn(null); if (narrow) setMenuOver(!menuOver); else toggleSidebar(); };
  const press = (group: NavGroup) => {
    if (group.path) go(group.path);
    else if (group.bar) go(group.pages[0].path);
    else setColumn(column === group.id ? null : group.id);
  };

  useComesIn(pathname, page?.active ?? null);

  const edit = () => { setColumn(null); setEditing(true); };
  const pinnedOn = (p: NavPage) => !column && place?.page?.path === p.path;
  const groupOn = (g: NavGroup) => column === g.id || (!column && place?.group.id === g.id && !pinned.some(pinnedOn));

  const row = (g: NavGroup) => <GroupRow key={g.id} group={g} on={groupOn(g)} open={column === g.id} onPress={() => press(g)} />;
  const icon = (g: NavGroup) => <Icon key={g.id} item={g} on={groupOn(g)} onPress={() => press(g)} />;

  useEffect(() => {
    if (!column && !menuOver) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setColumn(null); setMenuOver(false); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [column, menuOver, setColumn, setMenuOver]);

  if (tiny && !menuOver && !editing && !peek) return null;

  const top = (
    <>
      <div data-pinned-head className="mb-1 flex h-6 items-center justify-between px-2">
        <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-gray">Pinned</span>
        <button onClick={() => (editing ? useShell.setState({ column: column === 'add' ? null : 'add' }) : setColumn(column === 'all' ? null : 'all'))} className="flex items-center gap-0.5 text-[11px] font-medium text-ink-gray hover:text-ink">All products<ChevronRight size={12} /></button>
      </div>
      <div className="space-y-px">
        {tops.map(([p, way]) => {
          const PageIcon = p.icon ?? LayoutGrid;
          return (
            <Stirs key={p.path} way={way} his={his}><button onClick={() => go(p.path)} data-tour={p.tour} aria-current={pinnedOn(p) ? 'page' : undefined} className={cx(ROW, pinnedOn(p) && ROW_ON)}>
              <PageIcon size={16} strokeWidth={1.6} className="shrink-0" /><span className="min-w-0 flex-1 truncate">{p.label}</span>
              <Pin size={12} className="shrink-0 fill-current text-ink-subtle" />
            </button></Stirs>
          );
        })}
      </div>
    </>
  );

  return (
    <>
      {editing && <button aria-label="Done with the menu" tabIndex={-1} onClick={() => setEditing(false)} className="fixed inset-0 z-30 cursor-default bg-ink/40" />}
      {!editing && (column || (narrow && menuOver)) && (
        <button
          aria-label="Close menu"
          tabIndex={-1}
          onClick={() => { setColumn(null); setMenuOver(false); }}
          className={cx('fixed inset-0 z-30 cursor-default', narrow && menuOver && 'bg-ink/30')}
        />
      )}

      {!folded && !his && !tiny && (narrow || peek) && <span aria-hidden className="w-16 shrink-0" />}
      <aside
        aria-label="Sidebar"
        data-tour="sidebar.nav"
        className={cx(
          'z-40 flex h-full shrink-0 flex-col bg-sidebar',
          folded ? 'relative w-16 items-center' : his ? 'w-[148px]' : 'w-[264px]',
          !folded && ((narrow || peek) && !his ? 'absolute left-0 top-0 shadow-pop' : 'relative'),
          peek && 'animate-column',
        )}
      >
        {folded ? (
          <>
            <button onClick={toggle} aria-label={name} title={name} className="mt-[11px]" data-tour="topbar.accountSwitcher"><BusinessMark /></button>
            <button onClick={toggle} aria-label="Open the menu" data-tour="nav.collapseToggle" className={cx(BOX, 'group mt-1.5 h-8')}><PanelLeftOpen size={16} strokeWidth={1.6} /><Hint>Expand</Hint></button>
            <button onClick={() => setSearchOpen(true)} aria-label="Search" data-tour="topbar.search" className={cx(BOX, 'group h-8')}><Search size={16} strokeWidth={1.6} /><Hint>Search</Hint></button>
            <Icon item={LAUNCHPAD} on={!column && pathname === LAUNCHPAD.path} onPress={() => go(LAUNCHPAD.path)} className="mt-1.5" />
            <Line />
            <Icon item={{ label: 'All products', icon: LayoutGrid }} on={column === 'all'} onPress={() => setColumn(column === 'all' ? null : 'all')} />
            {pinned.map((p) => <Icon key={p.path} item={p} on={pinnedOn(p)} onPress={() => go(p.path)} />)}
            <Line />
            <nav aria-label="Main navigation" className="no-bar flex min-h-0 flex-1 flex-col items-center overflow-y-auto overflow-x-visible">
              {groups.filter((g) => !g.own).map(icon)}
              <Line />
              {groups.filter((g) => g.own).map(icon)}
              {settings.pages.length > 0 && <Icon item={settings} on={groupOn(settings)} onPress={() => press(settings)} />}
            </nav>
            <button onClick={edit} aria-label="Edit the menu" title="Edit" className="my-2.5 grid h-[26px] w-[26px] shrink-0 place-items-center rounded-full border border-line-strong bg-surface text-ink-strong hover:bg-surface-sunken"><SquarePen size={13} strokeWidth={1.6} /></button>
          </>
        ) : (
          <>
            <div className="flex min-h-12 shrink-0 items-center justify-between pl-[17px] pr-3" data-tour="topbar.accountSwitcher">
              <span className="truncate text-sm font-semibold text-ink-strong" title={name}>{name}</span>
              <button onClick={toggle} aria-label="Fold the menu" title="Collapse" data-tour="nav.collapseToggle" className="grid h-7 w-7 shrink-0 place-items-center rounded-md text-ink-gray hover:bg-line">
                <PanelLeftClose size={16} strokeWidth={1.6} />
              </button>
            </div>
            <div className="shrink-0 px-2.5">
              <BackToMine />
              <button onClick={() => setSearchOpen(true)} data-tour="topbar.search" className="flex h-8 w-full items-center gap-2 rounded-lg border border-line bg-surface-sunken px-2.5 text-[13px] font-semibold text-ink-gray hover:bg-surface">
                <Search size={16} strokeWidth={1.6} /><span className="flex-1 text-left">Search</span><kbd className="font-sans text-xs font-normal text-ink-muted">Ctrl K</kbd>
              </button>
              {!his && <button
                onClick={() => go(LAUNCHPAD.path)}
                data-tour={LAUNCHPAD.tour}
                className={cx('mt-1.5 block h-[50px] w-full rounded-lg border border-line px-2.5 text-left hover:bg-surface', pathname === LAUNCHPAD.path && !column && 'bg-surface')}
              >
                <span className="flex items-center gap-2 text-[13px] font-semibold text-ink-strong"><Rocket size={16} strokeWidth={1.6} className="text-brand" />Launchpad</span>
                <span className="mt-[13px] block h-0.5 overflow-hidden rounded-full bg-line"><span className="block h-full w-[56%] rounded-full bg-brand" /></span>
              </button>}
            </div>
            {editing ? <EditMenu onClose={() => setEditing(false)} pinned={top} /> : <>
            <nav aria-label="Main navigation" className="no-bar min-h-0 flex-1 overflow-y-auto px-2.5 pb-3 pt-3.5">
              {top}
              <div data-pinned-line className="my-[7px] h-px bg-line" />
              <div className="space-y-px">
                {lines.filter(([g]) => !g.own).map(([g, way]) => <Stirs key={g.id} way={way}>{row(g)}</Stirs>)}
              </div>
              {lines.some(([g]) => g.own) && <><div className="mb-[9px] mt-2 h-px bg-line" /><div className="space-y-px">
                {lines.filter(([g]) => g.own).map(([g, way]) => <Stirs key={g.id} way={way}>{row(g)}</Stirs>)}
              </div></>}
              {settings.pages.length > 0 && <><div className="mb-[9px] mt-2 h-px bg-line" /><GroupRow group={settings} on={groupOn(settings)} open={column === 'settings'} onPress={() => press(settings)} /></>}
            </nav>
            {his && <button onClick={() => setColumn(column === 'all' ? null : 'all')} aria-expanded={column === 'all'} data-more className="mx-2.5 mb-3 flex min-h-[44px] shrink-0 items-center gap-[9px] rounded-[7px] px-2 text-left text-[15px] text-ink-gray"><LayoutGrid size={16} strokeWidth={1.6} className="shrink-0" />More</button>}
            <button onClick={edit} aria-label="Edit the menu" className="mb-3 ml-auto mr-3 flex h-[26px] shrink-0 items-center gap-1 rounded-full border border-line-strong bg-surface px-2.5 text-xs font-medium text-ink-strong hover:bg-surface-sunken"><SquarePen size={12} strokeWidth={1.8} />Edit</button>
            </>}
          </>
        )}

        {column === 'settings' && <span data-tour="settings.nav" aria-hidden className="pointer-events-none absolute left-full top-12 h-96 w-[264px]" />}
        {column && !editing && (
          <SecondColumn
            key={column}
            title={column === 'all' ? 'All products' : [...groups, settings].find((g) => g.id === column)?.label ?? ''}
            groups={column === 'all' ? [...all.filter((g) => g.pages.length > 0 || !groups.some((x) => x.id === g.id)).sort((a, b) => rank(a.id) - rank(b.id)), ...(settings.pages.length ? [{ ...settings, label: 'Settings & Tools' }] : [])] : [...groups, settings].filter((g) => g.id === column)}
            all={column === 'all'}
            onGo={go}
            onClose={() => setColumn(null)}
            isOn={(p) => !!place && (place.child?.path === p.path || (!place.child && place.page?.path === p.path))}
          />
        )}
      </aside>
    </>
  );
}

/** The order under All products isn't the one of the menu: Field Services comes after the apps. */
const rank = (id: string) => { const i = ['ai', 'crm', 'automations', 'marketing', 'sites', 'reporting', 'commerce', 'apps', 'field'].indexOf(id); return i < 0 ? 20 : i; };
const Line = () => <span aria-hidden className="my-1.5 h-px w-7 shrink-0 bg-line" />;

function Icon({ item, on, onPress, className }: { item: { label: string; icon?: NavPage['icon']; tour?: string }; on: boolean; onPress: () => void; className?: string }) {
  const PageIcon = item.icon ?? LayoutGrid;
  return (
    <button onClick={onPress} aria-label={item.label} title={item.label} data-tour={item.tour} aria-current={on ? 'page' : undefined} className={cx(BOX, 'mb-0.5', on && ROW_ON, className)}>
      <PageIcon size={16} strokeWidth={1.6} />
    </button>
  );
}

function GroupRow({ group, on, open, onPress }: { group: NavGroup; on: boolean; open: boolean; onPress: () => void }) {
  const GroupIcon = group.icon;
  return (
    <button onClick={onPress} data-part={`menu/${group.id}`} data-tour={group.tour} aria-expanded={group.path || group.bar ? undefined : open} aria-current={on && !open ? 'page' : undefined} className={cx(ROW, on && ROW_ON)}>
      <GroupIcon size={16} strokeWidth={1.6} className="shrink-0" />
      <span className="truncate">{group.label}</span>
      {group.tag && <span className={BETA}>{group.tag}</span>}
      {(open || on) && !group.path && !group.bar && <ChevronRight size={14} className="ml-auto shrink-0 text-ink-gray" />}
    </button>
  );
}

/** The column that slides over the page: one group's pages, or all of them. */
function SecondColumn({ title, groups, all, onGo, onClose, isOn }: {
  title: string; groups: NavGroup[]; all: boolean; onGo: (path: string) => void; onClose: () => void; isOn: (page: NavPage) => boolean;
}) {
  const [open, setOpen] = useState<Set<string>>(() => new Set(
    groups.flatMap((g) => g.pages.filter((p) => p.children?.some(isOn)).flatMap((p) => [g.id, `${g.id}/${p.label}`]))));
  const [query, setQuery] = useState(''), [half, setHalf] = useState<'last' | 'all'>('all'), seen = useShell((s) => s.seen);
  const pins = useStore((s) => s.pins);
  const flip = (key: string) => setOpen((was) => { const next = new Set(was); if (!next.delete(key)) next.add(key); return next; });
  const q = query.trim().toLowerCase();
  const found = useMemo(() => q
    ? groups.map((g) => ({ ...g, pages: g.pages.filter((p) => `${g.label} ${p.label} ${p.children?.map((c) => c.label).join(' ') ?? ''}`.toLowerCase().includes(q)) })).filter((g) => g.pages.length > 0 || (!!g.path && g.label.toLowerCase().includes(q)))
    : groups, [groups, q]);

  const stir = useShell((s) => s.stir), one = groups.length === 1 && !all ? groups[0].pages : [], moving = useStir(one, (p) => p.path, stir, FOLD);
  const rows = (g: NavGroup, indent: boolean) => (all ? g.pages.map((p): [NavPage, Way] => [p, undefined]) : moving).map(([p, way]) => {
    const PageIcon = p.icon ?? LayoutGrid;
    const key = `${g.id}/${p.label}`;
    const unfolded = open.has(key) || (!!q && !!p.children);
    return (
      <Stirs key={key} way={way}><div>
        <div className={cx('flex', indent && 'pl-5')}>
          <button onClick={() => (p.children ? flip(key) : onGo(p.path))} data-tour={all ? undefined : p.tour} aria-expanded={p.children ? unfolded : undefined} aria-current={isOn(p) ? 'page' : undefined} className={cx(ROW, 'text-[#1d2939]', isOn(p) && ROW_ON)}>
            <PageIcon size={16} strokeWidth={1.6} className="shrink-0 text-ink-gray" />
            <span className="min-w-0 flex-1 truncate">{p.label}</span>
            {p.tag && <span className={BETA}>{p.tag}</span>}
            {pins.some((x) => x.id === p.path) && <Pin size={12} className="shrink-0 fill-current text-ink-subtle" />}
            {p.children && (unfolded ? <ChevronUp size={14} className="shrink-0 text-ink-gray" /> : <ChevronDown size={14} className="shrink-0 text-ink-gray" />)}
          </button>
        </div>
        {unfolded && p.children?.map((c) => (
          <div key={c.path + c.label} className={cx('flex', indent ? 'pl-11' : 'pl-6')}>
            <button onClick={() => onGo(c.path)} data-tour={c.tour} aria-current={isOn(c) ? 'page' : undefined} className={cx(ROW, 'text-[#1d2939]', isOn(c) && ROW_ON)}><span className="truncate">{c.label}</span></button>
          </div>
        ))}
      </div></Stirs>
    );
  });

  return (
    <div role="dialog" aria-label={title} className="animate-column absolute left-full top-0 z-40 flex h-full w-[264px] flex-col border-x border-line bg-sidebar shadow-column">
      <div className="flex h-12 shrink-0 items-center justify-between pl-4 pr-3">
        <span className="text-[15px] font-semibold text-ink">{all ? 'Recents' : title}</span>
        <button onClick={onClose} aria-label="Close" className="grid h-7 w-7 place-items-center rounded-md text-ink-gray hover:bg-line"><X size={16} /></button>
      </div>
      {all && <div role="tablist" className="mx-3 mb-2.5 grid shrink-0 grid-cols-2 border-b border-line text-13">{([['last', 'Recently visited'], ['all', 'All products']] as const).map(([id, label]) => <button key={id} role="tab" aria-selected={half === id} onClick={() => setHalf(id)} className={cx('-mb-px h-9 border-b-2 font-medium', half === id ? 'border-brand text-brand' : 'border-transparent text-ink-gray hover:text-ink')}>{label}</button>)}</div>}
      {all && half === 'all' && (
        <label className="mx-3 mb-2 flex h-9 shrink-0 items-center gap-2 rounded-lg border border-line bg-surface-sunken px-2.5 text-ink-gray focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20">
          <Search size={15} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products" className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-gray" />
        </label>
      )}
      <div className="no-bar min-h-0 flex-1 space-y-px overflow-y-auto px-2 pb-4">
        {all && half === 'last' ? (seen.length ? seen.map((p) => { const at = findPlace(p.path.split('?')[0], new URLSearchParams(p.path.split('?')[1] ?? '').get('tab')), I = at?.page?.icon ?? at?.group.icon ?? LayoutGrid; return <button key={p.path} onClick={() => onGo(p.path)} className={cx(ROW, 'text-[#1d2939]')}><I size={16} strokeWidth={1.6} className="shrink-0 text-ink-gray" /><span className="min-w-0 flex-1 truncate">{p.label}</span></button>; }) : <p className="px-3 pt-6 text-center text-13 text-ink-gray">The pages you open stand here.</p>) : all ? found.map((g) => {
          const GroupIcon = g.icon;
          const unfolded = open.has(g.id) || !!q;
          return (
            <div key={g.id}>
              <button onClick={() => (g.path ? onGo(g.path) : flip(g.id))} aria-expanded={g.path ? undefined : unfolded} className={cx(ROW, unfolded && !g.path && 'border-line bg-surface')}>
                <GroupIcon size={16} strokeWidth={1.6} className="shrink-0" /><span className="min-w-0 flex-1 truncate">{g.label}</span>
                {!g.path && (unfolded ? <ChevronUp size={14} className="text-ink-gray" /> : <ChevronDown size={14} className="text-ink-gray" />)}
              </button>
              {unfolded && rows(g, true)}
            </div>
          );
        }) : found.map((g) => <div key={g.id}>{rows(g, false)}</div>)}
        {found.length === 0 && <p className="px-3 py-6 text-center text-[13px] text-ink-gray">Nothing found for "{query.trim()}".</p>}
      </div>
    </div>
  );
}
