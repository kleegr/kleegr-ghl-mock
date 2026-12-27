/**
 * The list of contacts as the real one has it: smart lists as tabs on top, a line of quiet
 * tools, then a table with a sign in every head, or a board. How it's set up is in ../list.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { CalendarPlus, ChevronDown, Copy, EllipsisVertical, Layers, Lock, Mail, PhoneCall, Plus, Star, Trash2, User } from 'lucide-react';
import type { Contact } from '@/types';
import { useStore } from '@/store/useStore';
import { Avatar, Button } from '@/components/ui/primitives';
import { Foot, OldMenu, OldRow, Win, spot, useShut } from '@/components/ui/Pop';
import { Few } from '@/utils/Few';
import { PencilOff } from '@/components/shell/icons';
import { useGo } from '@/components/shell/useGo';
import { phoneWords } from '@/components/talk/channels';
import { logBulk } from '@/components/BulkLog';
import { BookWindow } from '@/modules/calendars/components/BookWindow';
import { DealWindow } from '@/modules/opportunities/components/DealWindow';
import { cx, fullName } from '@/utils';
import { saveTable } from '@/utils/saveFile';
import { useContactsModule } from '../context';
import { mergeContacts } from '../merge';
import { PAINT, filtered, hourOf, keepSpoken, listFields, lookNow, paintOf, sorted, spokenRules, useList, wordsOf, type ListField } from '../list';
import { AiCell, AiColumns } from '../more/Look';
import { Points } from '../more/OnCard';
import { twinsBy } from '../more/Twins';
import { usePref } from '@/modules/settings/usePref';
import { AddContactDrawer } from './AddContactDrawer';
import { ActWindow, Many } from './Many';
import { Colors, tint } from './Colors';
import { Fields } from './Fields';
import { Filters } from './Filters';
import { Tools } from './Tools';
import { Top } from './Top';

const HIGH = { Compact: 'h-[30px]', Comfortable: 'h-9', Spacious: 'h-12' } as const;
type Open = 'fields' | 'dynamic' | 'ai' | 'filters' | 'colors' | 'twins' | 'add' | null;

export function ContactsView() {
  const store = useStore(), { contacts } = store, s = useList(), look = lookNow(s), { field } = listFields(store), colors = useMemo(() => [...look.colors, ...spokenRules(store)], [look.colors, store.colorRules]), // eslint-disable-line react-hooks/exhaustive-deps
    { openContact, setOrder } = useContactsModule(), go = useGo();
  const [search, setSearch] = useState(''), [selected, setSelected] = useState<string[]>([]), [size, setSize] = useState(20), [page, setPage] = useState(1), [open, setOpen] = useState<Open>(null), [copying, setCopying] = useState(false);
  const [row, setRow] = useState<{ id: string; x: number; y: number } | null>(null), [act, setAct] = useState<{ what: 'book' | 'deal' | 'review' | 'delete'; id: string } | null>(null), box = useRef<HTMLDivElement>(null), searchBox = useRef<HTMLInputElement>(null);
  useShut(!!row, () => setRow(null));
  // the list he said opens first
  const started = useRef(false); useEffect(() => { if (started.current) return; started.current = true; const { first, at, lists } = useList.getState(); if (first !== 'last' && first !== at && at === 'all' && lists.some((l) => l.id === first)) s.open(first); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setPage(1); setSelected([]); }, [s.at]);
  useEffect(() => { const key = (e: KeyboardEvent) => { if (e.key === '/' && !(e.target as Element).closest('input, textarea, select')) { e.preventDefault(); searchBox.current?.focus(); } }; window.addEventListener('keydown', key); return () => window.removeEventListener('keydown', key); }, []);

  const found = useMemo(() => {
    const q = search.trim().toLowerCase(), digits = q.replace(/\D/g, ''); let l = filtered(contacts, look.filters, field);
    if (q) l = l.filter((c) => `${fullName(c)} ${c.email} ${c.tags.join(' ')} ${c.town ?? ''}`.toLowerCase().includes(q) || (digits.length > 2 && c.phone.replace(/\D/g, '').includes(digits)));
    return sorted(l, look.sorts, field);
  }, [contacts, field, look.filters, look.sorts, search]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setOrder(found.map((c) => c.id)); }, [found, setOrder]);

  const cols = look.columns.map(field).filter((f): f is ListField => !!f), group = field(look.group) ?? (look.board ? field('source') : undefined), pages = Math.max(1, Math.ceil(found.length / size)), at = Math.min(page, pages), shown = group ? found : found.slice((at - 1) * size, at * size), chosen = selected.filter((id) => found.some((c) => c.id === id)), some = shown.filter((c) => selected.includes(c.id)).length;
  const grouped = (l: Contact[]): [string, Contact[]][] => { if (!group) return [['', l]]; const m = new Map<string, Contact[]>(); for (const c of l) { const v = group.get(c), k = (Array.isArray(v) ? v[0] : wordsOf(group, c)) || 'Uncategorized'; m.set(k, [...(m.get(k) ?? []), c]); } return [...m.entries()].sort((a, b) => +(a[0] === 'Uncategorized') - +(b[0] === 'Uncategorized') || b[1].length - a[1].length); };
  const flip = (id: string) => setSelected((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id])), copyWords = (w: string) => { void navigator.clipboard?.writeText(w).catch(() => undefined); store.pushToast({ title: 'Copied', variant: 'success' }); };
  const save = (l: Contact[]) => { saveTable('contacts', [['Name', ...cols.map((f) => f.name)], ...l.map((c) => [fullName(c), ...cols.map((f) => `${wordsOf(f, c)} ${hourOf(f, c)}`.trim())])]); logBulk('contacts', 'Export', l.length); store.pushToast({ title: `${l.length} contacts saved`, variant: 'success' }); };
  const dots = (c: Contact) => <button type="button" data-pop data-tour="contacts.rowMenu" aria-label={`More about ${fullName(c)}`} onClick={(e) => { e.stopPropagation(); const p = spot(e.currentTarget, box.current!); setRow(row?.id === c.id ? null : { id: c.id, x: Math.max(4, Math.min(p.x, p.wide - 186)), y: p.y + p.h + 150 > p.high ? Math.max(4, p.y - 148) : p.y + p.h + 2 }); }} className={cx('grid h-6 w-5 shrink-0 place-items-center rounded text-ink-gray hover:bg-surface-behind', row?.id !== c.id && '[@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100')}><EllipsisVertical size={15} /></button>;
  const copier = (w: string, what: string) => w && <button type="button" aria-label={`Copy ${what}`} title="Copy" onClick={(e) => { e.stopPropagation(); copyWords(w); }} className="ml-auto hidden h-[22px] w-[22px] shrink-0 place-items-center rounded border border-line bg-surface text-ink-gray hover:text-ink [@media(hover:hover)]:group-hover:grid"><Copy size={12} /></button>;
  const sortBy = (f: ListField) => { const was = look.sorts[0]; s.set({ sorts: was?.field !== f.id ? [{ field: f.id, down: f.kind === 'date' }] : was.down === (f.kind === 'date') ? [{ field: f.id, down: !was.down }] : [] }); };
  const cell = (f: ListField, c: Contact) => (f.id === 'tags' ? <Chips tags={c.tags} /> : f.id === 'score' ? <Points contact={c} /> : f.id.startsWith('ai:') ? <AiCell col={store.aiColumns.find((x) => f.id.endsWith(x.id))!} id={c.id} />
    : f.id === 'phone' ? <span className="flex items-center gap-1.5"><button type="button" onClick={(e) => { e.stopPropagation(); store.openDialer(c.phone); }} aria-label={`Call ${fullName(c)}`} className="text-[#6b7280] hover:text-brand"><PhoneCall size={15} strokeWidth={1.7} /></button>{wordsOf(f, c)}{copier(c.phone, 'the phone number')}</span>
    : f.id === 'email' ? c.email && <span className="flex items-center gap-1.5"><button type="button" onClick={(e) => { e.stopPropagation(); go('/conversations', ['conversation', c.id]); }} aria-label={`Write to ${fullName(c)}`} className="shrink-0 text-[#6b7280] hover:text-brand"><Mail size={15} strokeWidth={1.7} /></button><span className="truncate">{c.email}</span>{copier(c.email, 'the email')}</span>
    : hourOf(f, c) ? <>{wordsOf(f, c)} <span className="text-xs text-ink-gray">{hourOf(f, c)}</span></> : wordsOf(f, c));
  const who = act && contacts.find((c) => c.id === act.id), step = 'h-[30px] rounded bg-[#f2f4f7] px-3 text-xs font-medium text-ink hover:bg-surface-behind disabled:text-ink-subtle';

  return (
    <div ref={box} className="relative flex h-full min-h-0 flex-col">
      <Top copying={copying} onCopied={() => setCopying(false)} onAdd={() => setOpen('add')} onExport={() => save(found)} onColors={() => setOpen('colors')} onDynamic={() => setOpen('dynamic')} onTwins={() => setOpen('twins')} />
      <Tools ref={searchBox} search={search} onSearch={(v) => { setSearch(v); setPage(1); }} onFields={() => setOpen('fields')} onFilters={() => setOpen('filters')} onSaveNew={() => setCopying(true)} />
      {chosen.length > 0 && <Many ids={chosen} all={found.length} onAll={() => setSelected(found.map((c) => c.id))} onClear={() => setSelected([])} onExport={() => save(found.filter((c) => selected.includes(c.id)))} />}

      {look.board ? (
        <div data-tour="contacts.board" className="flex min-h-0 flex-1 gap-3 overflow-x-auto px-3 pb-3">
          {grouped(found).map(([name, l]) => (
            <section key={name} className="flex w-[280px] shrink-0 flex-col rounded-xl border border-line bg-surface-sunken">
              <h3 className="flex h-11 shrink-0 items-center gap-2 px-4 text-13 font-semibold text-ink"><span className="truncate">{name}</span><span className="ml-auto rounded-full bg-[#eaecf0] px-2 text-xs font-medium leading-5 text-ink-muted">{l.length}</span></h3>
              <div className="min-h-0 flex-1 space-y-2 overflow-y-auto px-4 pb-3"><Few of={l}>{(c) => { const p = paintOf(c, colors, field); return (
                <div key={c.id} data-id={c.id} onClick={() => openContact(c.id)} style={{ background: tint(p, look.stripe), boxShadow: p ? `inset 3px 0 0 ${PAINT[p][0]}` : undefined }} className="group cursor-pointer rounded-lg border border-line bg-surface p-3 text-13 text-ink-muted hover:border-line-strong">
                  <p className="flex items-center gap-1 text-sm font-semibold text-ink"><span className="min-w-0 flex-1 truncate">{fullName(c)}</span>{dots(c)}<input type="checkbox" className="tick" aria-label={`Choose ${fullName(c)}`} checked={selected.includes(c.id)} onClick={(e) => e.stopPropagation()} onChange={() => flip(c.id)} /></p>
                  {c.email && <p className="mt-2 flex items-center gap-2"><Mail size={14} className="shrink-0 text-ink-gray" /><span className="truncate">{c.email}</span></p>}<p className="mt-1.5 flex items-center gap-2"><PhoneCall size={14} className="shrink-0 text-ink-gray" />{phoneWords(c.phone)}</p>{c.tags.length > 0 && <Chips tags={c.tags} className="mt-2" />}
                </div>); }}</Few></div>
            </section>))}
        </div>
      ) : (
        <div data-tour="contacts.table" className="mx-3 min-h-0 flex-1 overflow-auto rounded-t border border-line">
          <table className="w-max min-w-full table-fixed border-separate border-spacing-0 text-sm text-ink">
            <colgroup><col style={{ width: 224 }} />{cols.map((f) => <col key={f.id} style={{ width: f.width }} />)}</colgroup>
            <thead><tr>
              <th className="sticky left-0 top-0 z-20 h-9 border-b border-r border-line bg-surface-sunken px-2.5 text-left font-normal text-ink-strong"><span className="flex items-center gap-2"><input type="checkbox" className="tick" aria-label="Choose all on this page" ref={(el) => { if (el) el.indeterminate = some > 0 && some < shown.length; }} checked={shown.length > 0 && some === shown.length} onChange={(e) => setSelected(e.target.checked ? [...new Set([...selected, ...shown.map((c) => c.id)])] : selected.filter((id) => !shown.some((c) => c.id === id)))} /><User size={14} className="shrink-0 text-ink-gray" /><span className="truncate">Contact name</span><PencilOff size={13} className="shrink-0" /><Lock size={13} className="shrink-0" /><button type="button" onClick={() => setOpen('add')} aria-label="Add contact" className="shrink-0 text-ink-strong"><Plus size={15} /></button></span></th>
              {cols.map((f) => { const by = look.sorts.find((x) => x.field === f.id); return <th key={f.id} data-id={f.id} aria-sort={by ? (by.down ? 'descending' : 'ascending') : undefined} className="group/head sticky top-0 z-10 h-9 border-b border-r border-line bg-surface-sunken px-2 text-left font-normal text-ink-strong last:border-r-0"><button type="button" title={`Sort by ${f.name.toLowerCase()}`} onClick={() => sortBy(f)} className="flex w-full items-center gap-1.5 text-left"><f.icon size={14} className="shrink-0 text-ink-gray" /><span className="truncate">{f.name}{hourOfHead(f)}</span>{f.fixed && <PencilOff size={13} className="ml-1 shrink-0 text-[#667085]" />}<span className={cx('ml-auto shrink-0 text-13 leading-none', by ? 'text-brand' : 'text-ink-subtle opacity-0 [@media(hover:hover)]:group-hover/head:opacity-100')}>{by ? (by.down ? '\u2193' : '\u2191') : '\u21c5'}</span></button></th>; })}
            </tr></thead>
            {grouped(shown).map(([name, l]) => (
              <tbody key={name}>
                {name && <tr><td colSpan={cols.length + 1} className="h-9 border-b border-line bg-[#fcfcfd] px-3 text-13 font-medium text-ink"><span className="sticky left-3">{name} <span className="ml-1 rounded-full bg-[#f2f4f7] px-2 text-xs font-normal leading-5 text-ink-gray">{l.length}</span></span></td></tr>}
                <Few of={l} tag="tr">{(c, n) => {
                  const on = selected.includes(c.id), p = paintOf(c, colors, field), back = !on ? tint(p, look.stripe) : undefined, look1 = cx(HIGH[s.height], 'truncate border-b border-r border-line px-2 last:border-r-0', on ? 'bg-[#f5f8ff]' : back ? '' : cx(s.striped && n % 2 ? 'bg-surface-sunken' : 'bg-surface', 'group-hover:bg-surface-sunken'));
                  return (
                    <tr key={c.id} data-id={c.id} data-tour="contacts.row" onClick={() => openContact(c.id)} className="group cursor-pointer">
                      <td style={{ background: back, boxShadow: p ? `inset 3px 0 0 ${PAINT[p][0]}` : undefined }} className={cx(look1, 'sticky left-0 z-[1] !px-2.5')}><span className="flex items-center gap-2"><input type="checkbox" className="tick" aria-label={`Choose ${fullName(c)}`} checked={on} onClick={(e) => e.stopPropagation()} onChange={() => flip(c.id)} /><Avatar quiet name={fullName(c)} size="xs" className="!h-[22px] !w-[22px] !text-[9px] !font-semibold" /><span title={fullName(c)} className="min-w-0 flex-1 truncate text-ink-strong group-hover:text-brand">{fullName(c)}</span>{dots(c)}</span></td>
                      {cols.map((f) => { const x = paintOf(c, colors, field, f.id); return <td key={f.id} style={x ? { background: PAINT[x][1], boxShadow: `inset 0 0 0 1px ${PAINT[x][0]}80` } : { background: back }} className={look1}>{cell(f, c)}</td>; })}
                    </tr>);
                }}</Few>
              </tbody>))}
          </table>
          {found.length === 0 && <p className="py-16 text-center text-sm text-ink-gray">{contacts.length ? 'Nobody fits. Take a filter off or search for something else.' : 'No contacts yet'}</p>}
        </div>
      )}
      {!look.board && (
        <div className="mx-3 mb-2 flex h-[42px] shrink-0 items-center gap-3 border-x border-b border-line px-3 text-13 text-ink-strong">
          <span data-later="" className="hidden sm:inline">Rows per page</span>
          <span data-later="" className="relative hidden items-center rounded bg-[#f2f4f7] sm:inline-flex"><select aria-label="Rows per page" value={size} onChange={(e) => { setSize(Number(e.target.value)); setPage(1); }} className="h-[30px] cursor-pointer appearance-none bg-transparent pl-2.5 pr-7 outline-none">{[10, 20, 50, 100].map((n) => <option key={n}>{n}</option>)}</select><ChevronDown size={13} className="pointer-events-none absolute right-2" /></span>
          <span>{group ? `${found.length} in all` : `${found.length ? (at - 1) * size + 1 : 0}\u2013${Math.min(found.length, at * size)} of ${found.length}`}</span>
          {!group && <span className="ml-auto flex items-center gap-3"><button type="button" disabled={at < 2} onClick={() => setPage(at - 1)} className={step}>Previous</button><span>Page {at} of {pages}</span><button type="button" disabled={at >= pages} onClick={() => setPage(at + 1)} className={step}>Next</button></span>}
        </div>)}

      {row && <OldMenu className="w-[180px]" style={{ left: row.x, top: row.y }}>{([['book', 'Book appointment', CalendarPlus], ['deal', 'Create opportunity', Layers], ['review', 'Send review request', Star], ['delete', 'Delete Contact', Trash2]] as const).map(([what, name, Icon]) => <OldRow key={what} icon={Icon} onClick={() => { setAct({ what, id: row.id }); setRow(null); }}>{name}</OldRow>)}</OldMenu>}
      {who && act.what === 'book' && <BookWindow contactId={who.id} onClose={() => setAct(null)} />}
      {who && act.what === 'deal' && <DealWindow pipelineId={store.pipelines[0]?.id ?? ''} who={who.id} onClose={() => setAct(null)} onFields={() => go('/settings/fields')} />}
      {who && (act.what === 'review' || act.what === 'delete') && <ActWindow act={act.what} ids={[who.id]} onClose={() => setAct(null)} onDone={() => setAct(null)} />}
      {(open === 'fields' || open === 'dynamic') && <Fields start={look.columns} dynamic={open === 'dynamic'} onAi={() => setOpen('ai')} onApply={(columns) => s.set({ columns })} onClose={() => setOpen(null)} />}
      {open === 'ai' && <AiColumns onClose={() => setOpen(null)} />}
      {open === 'filters' && <Filters start={look.filters} onApply={(filters) => { s.set({ filters }); setPage(1); }} onClose={() => setOpen(null)} />}
      {open === 'colors' && <Colors list={found} columns={look.columns} start={colors} stripe={look.stripe} onApply={(l, stripe) => { s.set({ colors: l.filter((r) => !r.words), stripe }); keepSpoken(l); }} onClose={() => setOpen(null)} />}
      {open === 'twins' && <Twins onClose={() => setOpen(null)} />}
      <AddContactDrawer open={open === 'add'} onClose={() => setOpen(null)} onCreated={(c) => openContact(c.id)} />
    </div>);
}
const hourOfHead = (f: ListField) => (['created', 'lastActivity', 'next'].includes(f.id) ? ' (EST)' : '');

/** "Find duplicates": by email, phone or name. Then each pair, and which one stays. */
function Twins({ onClose }: { onClose: () => void }) {
  const { contacts, pushToast } = useStore(), [by, setBy] = usePref('contacts.twins', 'phone') as ['email' | 'phone' | 'name', (v: string) => void], [looked, setLooked] = useState(false), [again, setAgain] = useState(0), groups = looked ? twinsBy(contacts, by) : [], join = (g: Contact[]) => { g.slice(1).forEach((c) => mergeContacts(g[0].id, c.id)); pushToast({ title: 'Merged into one', description: 'Both numbers stay.', variant: 'success' }); };
  return (
    <Win title="Find duplicates" line="Scans records for potential duplicates using the chosen rule" width={483} tour="contacts.duplicates" onClose={onClose} footer={looked ? <><Foot onClick={() => setLooked(false)}>Back</Foot><Foot tour="contacts.twinsAgain" onClick={() => setAgain(Date.now())}>Refresh</Foot>{groups.length > 1 && <Foot onClick={() => groups.forEach(join)}>Merge all {groups.length}</Foot>}<Foot main onClick={onClose}>Done</Foot></> : <><Foot onClick={onClose}>Cancel</Foot><Foot main tour="contacts.findDuplicates" onClick={() => setLooked(true)}>Find duplicates</Foot></>}>
      {!looked ? <div className="pb-2"><p className="text-sm text-ink-strong">Find by</p><div role="radiogroup" className="mt-1.5 flex gap-5">{([['email', 'Email'], ['phone', 'Phone'], ['name', 'Name']] as const).map(([x, w]) => <button key={x} type="button" role="radio" aria-checked={by === x} onClick={() => setBy(x)} className="flex h-8 items-center gap-2 text-sm text-ink-strong"><i aria-hidden className={cx('h-4 w-4 rounded-full border', by === x ? 'border-[5px] border-brand' : 'border-line-strong')} />{w}</button>)}</div></div>
        : <>{<p data-tour="contacts.twinsLooked" className="mb-2 text-13 text-ink-gray">{contacts.length} contacts looked through at {new Date(again || Date.now()).toLocaleTimeString('en-US')}, {groups.length || 'no'} {groups.length === 1 ? 'pair' : 'pairs'} by {by}</p>}{groups.length ? groups.map(([first, ...rest]) => <div key={first.id} className="mb-3 rounded-lg border border-line p-3 text-sm">{[first, ...rest].map((c) => <p key={c.id} className="flex justify-between gap-2 py-0.5 text-ink"><span className="truncate font-medium">{fullName(c)}</span><span className="truncate text-ink-gray">{by === 'email' ? c.email : phoneWords(c.phone)}</span></p>)}<Button size="xs" className="mt-2" onClick={() => join([first, ...rest])}>Merge into the first</Button></div>)
        : <p className="py-8 text-center text-sm text-ink-gray">No duplicates. Every {by} is here once.</p>}</>}
    </Win>);
}
function Chips({ tags, className }: { tags: string[]; className?: string }) { return <span className={cx('flex gap-1 overflow-hidden', className)}>{tags.map((t) => <span key={t} className="shrink-0 rounded bg-[#f2f4f7] px-1.5 text-13 leading-[22px] text-ink-muted">{t}</span>)}</span>; }
