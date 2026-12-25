/**
 * The strip of signs at the right edge of a customer, and the panel each one
 * opens: automations, opportunities, tasks, notes, appointments, documents,
 * payments, tickets. Everything here is read from the store and changed in it.
 */
import { num } from '@/assistant/num';
import { useState, type FormEvent, type ReactNode } from 'react';
import { ArrowDownUp, CalendarDays, Check, CircleDollarSign, CircleUserRound, ClipboardCheck, FileText, Keyboard, PenLine, Plus, RefreshCw, Search, Ticket, Trash2, Workflow, X, type LucideIcon } from 'lucide-react';
import type { Contact } from '@/types';
import { useStore } from '@/store/useStore';
import { minutesOf } from '@/store/calendars';
import { Avatar, Button } from '@/components/ui/primitives';
import { SelectField } from '@/components/ui/SelectField';
import { Deal, Joined } from '@/components/shell/icons';
import { Stars } from '@/components/shell/TopBar';
import { Modal } from '@/components/ui/Modal';
import { useGo } from '@/components/shell/useGo';
import { cx, fullName, moneyCents } from '@/utils';
import { clock, dayYear } from '@/components/talk/channels';
import { ContactDetails } from './ContactDetails';
import { arranged, useView } from '@/modules/contacts/more/boxes';
import { Ties } from '@/modules/contacts/more/Ties';
import { AgentLogs } from '@/modules/contacts/more/AgentLogs';

export type RailKey = 'contact' | 'ties' | 'agent' | 'automations' | 'opportunities' | 'tasks' | 'notes' | 'appointments' | 'documents' | 'payments' | 'tickets';

const SIGNS: { key: RailKey; label: string; icon: LucideIcon }[] = [
  { key: 'contact', label: 'Contact details', icon: CircleUserRound },
  { key: 'ties', label: 'Associations', icon: Joined },
  { key: 'opportunities', label: 'Opportunities', icon: Deal },
  { key: 'tasks', label: 'Tasks', icon: ClipboardCheck },
  { key: 'notes', label: 'Notes', icon: PenLine },
  { key: 'appointments', label: 'Appointments', icon: CalendarDays },
  { key: 'documents', label: 'Documents', icon: FileText },
  { key: 'payments', label: 'Payments', icon: CircleDollarSign },
  { key: 'tickets', label: 'Tickets', icon: Ticket },
  { key: 'agent', label: 'Agent Logs', icon: Stars as unknown as LucideIcon },
];

const KEYS: [what: string, press: string[]][] = [['Search everywhere', ['Ctrl', 'K']], ['Send the message', ['Enter']], ['New line in the message', ['Shift', 'Enter']], ['Close what is open', ['Esc']]];

export function ContactRail({ active, onPick, withContact }: { active: RailKey | null; onPick: (key: RailKey | null) => void; withContact?: boolean }) {
  const view = useView(), go = useGo(), [keys, setKeys] = useState(false), sign = 'grid h-9 w-9 shrink-0 place-items-center rounded-lg text-ink hover:bg-surface/70';
  return (
    <nav aria-label="About this contact" className="flex w-12 shrink-0 flex-col items-center gap-1 overflow-y-auto py-3">
      <button title="Ask AI" aria-label="Ask AI about this contact" onClick={() => { if (document.getElementById('kl-ai')) window.dispatchEvent(new Event('ask-ai')); else go('/ask-ai'); }} className={sign}><Stars size={20} /></button>
      {arranged(SIGNS.filter((x) => withContact || x.key !== 'contact'), (x) => (x.key === 'contact' ? '' : x.key), view).map(({ key, label, icon: Icon }) => (
        <button key={key} title={label} aria-label={label} aria-pressed={active === key} onClick={() => onPick(active === key ? null : key)} className={cx('grid h-9 w-9 shrink-0 place-items-center rounded-lg', active === key ? 'bg-surface text-brand-link shadow-xs' : 'text-ink hover:bg-surface/70')}><Icon size={20} strokeWidth={1.7} /></button>
      ))}
      <button title="Keyboard shortcuts" aria-label="Keyboard shortcuts" onClick={() => setKeys(true)} className={cx(sign, 'mt-auto')}><Keyboard size={20} strokeWidth={1.7} /></button>
      <Modal open={keys} onClose={() => setKeys(false)} title="Keyboard shortcuts" size="sm"><dl className="divide-y divide-line text-sm">{KEYS.map(([what, press]) => <div key={what} className="flex items-center justify-between py-2.5"><dt className="text-ink-strong">{what}</dt><dd className="flex gap-1">{press.map((k) => <kbd key={k} className="rounded border border-line-strong bg-surface-sunken px-1.5 py-0.5 font-sans text-xs text-ink-strong">{k}</kbd>)}</dd></div>)}</dl></Modal>
    </nav>
  );
}

const CARD = 'rounded border border-line bg-surface p-3';
const TONE: Record<string, string> = { won: 'text-good', paid: 'text-good', completed: 'text-good', confirmed: 'text-good', resolved: 'text-good', showed: 'text-good', lost: 'text-bad', overdue: 'text-bad', cancelled: 'text-bad', no_show: 'text-bad' };
const Said = ({ word }: { word: string }) => <span className={cx('capitalize', TONE[word] ?? 'text-ink-strong')}>{word.replace('_', ' ')}</span>;

export function RailPanel({ contact, active, onClose, wide }: { contact: Contact; active: RailKey; onClose?: () => void; /** Inside the window of an opportunity: white, with more room. */ wide?: boolean }) {
  if (active === 'contact') return <ContactDetails contact={contact} onClose={onClose} />;
  const label = SIGNS.find((x) => x.key === active)!.label;
  if (active === 'ties' || active === 'agent') return <aside aria-label={label} className="flex h-full min-w-0 flex-col bg-surface-panel">{active === 'ties' ? <Ties key={contact.id} contact={contact} label={label} onClose={onClose} /> : <AgentLogs key={contact.id} contact={contact} label={label} onClose={onClose} />}</aside>;
  return <aside aria-label={label} className={cx('flex h-full min-w-0 flex-col', wide ? 'bg-surface' : 'bg-surface-panel')}><Panel key={active + contact.id} contact={contact} active={active} label={label} onClose={onClose} wide={wide} /></aside>;
}

/** What stands there as long as there is nothing: the words of the real one. */
const NOTHING: Partial<Record<RailKey, [icon: LucideIcon, title: string, line: string, button: string]>> = {
  appointments: [CalendarDays, 'No Appointments!', "It looks like you don't have any appointments scheduled. Would you like to set one up?", 'New appointment'], tasks: [Search, 'No tasks found', 'Create a task and it stands here until it is done', 'New task'], notes: [PenLine, 'No notes yet', 'Keep track of important details by adding your first note', 'Add note'],
  payments: [CircleDollarSign, 'No transactions found', 'Bills and payments of this contact stand here', 'New invoice'], documents: [FileText, 'No documents yet', 'Agreements and estimates to sign stand here', 'New document'], opportunities: [Deal as unknown as LucideIcon, 'No opportunities found', 'Create one and it stands on the board right away', 'Add opportunity'],
  tickets: [Ticket, 'No tickets found', 'What this contact asked for or complained about stands here', 'New ticket'], automations: [Workflow, 'No automations yet', 'Add this contact to an automation and it runs from here', 'Add to automation'],
};
function Panel({ contact, active, label, onClose, wide }: { contact: Contact; active: Exclude<RailKey, 'contact' | 'ties' | 'agent'>; label: string; onClose?: () => void; wide?: boolean }) {
  const s = useStore();
  const go = useGo();
  const bar = !!wide && (active === 'notes' || active === 'tasks'), round = 'grid h-8 w-8 place-items-center rounded-full border border-line bg-surface text-ink-strong hover:bg-surface-sunken', [turned, setTurned] = useState(false);
  const [adding, setAdding] = useState(false), [q, setQ] = useState(''), hit = (w: string) => w.toLowerCase().includes(q.trim().toLowerCase());
  const mine = <T extends { contactId?: string }>(l: T[]) => l.filter((x) => x.contactId === contact.id);
  const saved = (title: string) => { setAdding(false); s.pushToast({ title, variant: 'success' }); };
  const bin = (what: string, press: () => void) => <button onClick={press} aria-label={`Delete ${what}`} title="Delete" className="shrink-0 text-ink-subtle hover:text-bad"><Trash2 size={15} /></button>;

  let rows: ReactNode[] = [];
  let form: ReactNode = null;

  if (active === 'opportunities') {
    rows = mine(s.opportunities).map((o, i) => {
      const p = s.pipelines.find((x) => x.id === o.pipelineId);
      const owner = s.users.find((u) => u.id === o.ownerId);
      return (
        <button key={o.id} data-id={o.id} onClick={() => go('/opportunities', ['opportunity', o.id])} className="block w-full rounded border border-line bg-surface text-left hover:border-line-strong">
          <span className="block px-3 pb-2.5 pt-3 text-13"><span className="block font-medium text-ink">{p?.name} &gt; <span className="text-[#93370d]">{p?.stages.find((x) => x.id === o.stageId)?.name}</span></span><span className="mt-1.5 block truncate text-ink">{o.name}</span><span className="flex justify-between text-ink">{moneyCents(o.monetaryValue)}<span>Status: <Said word={o.status} /></span></span></span>
          <span className="flex items-center justify-between border-t border-line px-3 py-2"><span className="rounded bg-[#f2f4f7] px-2 py-0.5 text-xs text-ink-strong">{i === 0 ? 'Primary Opportunity' : o.source || 'Opportunity'}</span>{owner && <Avatar name={owner.name} size="xs" className="!h-5 !w-5 !text-[8px]" />}</span>
        </button>
      );
    });
    // what he has in the lists of the trade: his shifts, his apartment, his policies
    rows.push(...s.lists.flatMap((l) => l.rows.filter((r) => l.fields.some((f) => f.type === 'customer' && r.values[f.id] === contact.id)).slice(0, 6).map((r) => { const f = l.fields.filter((x) => x.type !== 'customer' && r.values[x.id] !== '' && r.values[x.id] !== undefined && typeof r.values[x.id] !== 'boolean'), words = (x: (typeof f)[number]) => (x.type === 'date' ? dayYear(String(r.values[x.id])) : x.type === 'money' ? moneyCents(Number(r.values[x.id])) : /^\d+$/.test(String(r.values[x.id])) ? `${x.name} ${r.values[x.id]}` : String(r.values[x.id])); return <button key={r.id} data-id={r.id} onClick={() => go(`/lists/${l.id}`, ['row', r.id])} className={cx(CARD, 'block w-full text-left text-13 hover:border-line-strong')}><span className="flex justify-between gap-2"><span className="truncate font-medium text-ink">{f.slice(0, 2).map(words).join(', ') || l.one}</span><span className="shrink-0 text-ink-gray">{l.one}</span></span>{f.length > 2 && <span className="mt-0.5 block truncate text-ink-gray">{f.slice(2, 5).map(words).join(', ')}</span>}</button>; })).slice(0, 14));
    form = <Quick fields={[['name', 'Opportunity name', fullName(contact)], ['value', 'Value', '']]} onCancel={() => setAdding(false)} onSave={(v) => { const p = s.pipelines[0]; s.addOpportunity({ name: v.name || fullName(contact), contactId: contact.id, pipelineId: p.id, stageId: p.stages[0].id, monetaryValue: (num(v.value) ?? 0) || 0 }); saved('Opportunity saved'); }} />;
  }
  if (active === 'tasks') {
    rows = mine(s.tasks).filter((t) => hit(t.title)).map((t) => { const done = t.status === 'completed'; return (
      <div key={t.id} data-id={t.id} className={cx(CARD, 'flex items-start gap-2.5')}>
        <button onClick={() => s.toggleTask(t.id)} aria-label={done ? `Not done yet: ${t.title}` : `Done: ${t.title}`} className={cx('mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full border', done ? 'border-good bg-good text-white' : 'border-line-strong text-transparent hover:text-brand')}><Check size={11} /></button>
        <div className="min-w-0 flex-1 text-sm"><p className={cx('font-medium text-ink', done && 'text-ink-gray line-through')}>{t.title}</p><p className={cx('mt-0.5 text-13', !done && +new Date(t.dueDate) < Date.now() ? 'text-bad' : 'text-ink-gray')}>Due {dayYear(t.dueDate)}, {s.users.find((u) => u.id === t.assigneeId)?.name}</p></div>{bin('this task', () => s.removeTask(t.id))}
      </div>); });
    form = <Quick fields={[['title', 'What has to be done', ''], ['date', 'Due', new Date(Date.now() + 86_400_000).toISOString().slice(0, 10), 'date']]} onCancel={() => setAdding(false)} onSave={(v) => { if (!v.title) return; s.addTask({ title: v.title, dueDate: new Date(`${v.date}T12:00`).toISOString(), contactId: contact.id }); saved('Task saved'); }} />;
  }
  if (active === 'notes') {
    rows = (contact.notes ?? []).filter((n) => hit(n.body)).map((n) => <div key={n.id} data-id={n.id} className={cx(CARD, 'flex items-start gap-2')}><div className="min-w-0 flex-1 text-sm"><p className="whitespace-pre-wrap text-ink">{n.body}</p><p className="mt-1.5 text-xs text-ink-gray">{s.users.find((u) => u.id === n.by)?.name ?? 'Team'}, {dayYear(n.at)}, {clock(n.at)}</p></div>{bin('this note', () => s.removeContactNote(contact.id, n.id))}</div>);
    form = <Quick fields={[['body', 'Note', '', 'long']]} onCancel={() => setAdding(false)} onSave={(v) => { if (!v.body) return; s.addContactNote(contact.id, v.body); saved('Note saved'); }} />;
  }
  if (active === 'appointments') {
    rows = mine(s.appointments).sort((a, b) => +new Date(b.startTime) - +new Date(a.startTime)).map((a) => <button key={a.id} data-id={a.id} onClick={() => go('/calendars', ['appointment', a.id])} className={cx(CARD, 'block w-full text-left text-sm hover:border-line-strong')}><span className="block font-medium text-ink">{a.title}</span><span className="mt-0.5 block text-13 text-ink-muted">{dayYear(a.startTime)}, {clock(a.startTime)} to {clock(a.endTime)}</span><span className="mt-1 flex justify-between text-13 text-ink-gray">{s.calendars.find((c) => c.id === a.calendarId)?.name}<Said word={a.status} /></span></button>);
    form = <Free contact={contact} onDone={() => saved('Appointment booked')} onCancel={() => setAdding(false)} />;
  }
  if (active === 'documents') {
    rows = mine(s.papers).map((p) => <div key={p.id} data-id={p.id} className={cx(CARD, 'flex items-start gap-2.5 text-sm')}><FileText size={18} className="mt-0.5 shrink-0 text-ink-gray" /><div className="min-w-0 flex-1"><button onClick={() => go('/payments?tab=documents', ['document', p.id])} className="block max-w-full truncate font-medium text-ink hover:text-brand">{p.title}</button><p className="mt-0.5 text-13 text-ink-gray">{dayYear(p.updatedAt)}, <Said word={p.status} /></p></div>{p.status === 'draft' && <Button size="xs" variant="secondary" onClick={() => { s.sendPaper(p.id); saved(`Sent to ${contact.firstName} to sign`); }}>Send</Button>}</div>);
    form = <Quick fields={[['title', 'Title', 'Service agreement'], ['body', 'What it says', '', 'long']]} onCancel={() => setAdding(false)} onSave={(v) => { s.addPaper({ contactId: contact.id, title: v.title || 'Agreement', body: v.body }); saved('Document saved'); }} />;
  }
  if (active === 'payments') {
    const bills = mine(s.invoices);
    const open = bills.filter((i) => i.status === 'sent' || i.status === 'overdue').reduce((n, i) => n + i.total, 0);
    rows = [
      ...(bills.length ? [<p key="sum" className={cx(CARD, 'flex justify-between text-sm text-ink-strong')}><span>Paid <b className="font-medium text-good">{moneyCents(bills.filter((i) => i.status === 'paid').reduce((n, i) => n + i.total, 0))}</b></span><span>Open <b className={cx('font-medium', open ? 'text-bad' : 'text-ink')}>{moneyCents(open)}</b></span></p>] : []),
      ...bills.map((i) => <div key={i.id} data-id={i.id} className={cx(CARD, 'text-sm')}><div className="flex justify-between gap-2"><button onClick={() => go('/payments?tab=invoices', ['invoice', i.id])} className="truncate font-medium text-ink hover:text-brand">{i.name ?? i.number}</button><span className="font-medium text-ink">{moneyCents(i.total)}</span></div><p className="mt-0.5 flex justify-between text-13 text-ink-gray"><span>{i.number}, {dayYear(i.issuedAt)}</span><Said word={i.status} /></p>{i.status !== 'paid' && <p className="mt-2.5 flex gap-2">{i.status === 'draft' && <Button size="xs" onClick={() => { s.sendInvoice(i.id); saved('Invoice sent'); }}>Send</Button>}<Button size="xs" variant="secondary" onClick={() => { s.payInvoice(i.id, 'check'); saved('Marked as paid'); }}>Paid by check</Button></p>}</div>),
    ];
    form = <Quick fields={[['name', 'What for', ''], ['value', 'Amount', '']]} save="Send the invoice" onCancel={() => setAdding(false)} onSave={(v) => { const n = (num(v.value) ?? 0); if (!(n > 0)) return; const inv = s.addInvoice({ contactId: contact.id, name: v.name || 'Payment', items: [{ name: v.name || 'Payment', unitPrice: n }] }); s.sendInvoice(inv.id); saved(`${contact.firstName} has the invoice`); }} />;
  }
  if (active === 'tickets') {
    rows = mine(s.tickets).map((t) => <button key={t.id} data-id={t.id} onClick={() => go('/tickets', ['ticket', t.id])} className={cx(CARD, 'block w-full text-left text-sm hover:border-line-strong')}><span className="flex justify-between gap-2"><span className="text-13 font-medium text-brand-link">{t.number}</span><span className="text-13 capitalize text-ink-gray">{t.priority}</span></span><span className="block font-medium text-ink">{t.title}</span><span className="mt-1 flex justify-between text-13 text-ink-gray">{dayYear(t.createdAt)}<Said word={t.stage === 'progress' ? 'in progress' : t.stage} /></span></button>);
    form = <Quick fields={[['title', 'What is it about', '']]} onCancel={() => setAdding(false)} onSave={(v) => { if (!v.title) return; s.addTicket({ title: v.title, contactId: contact.id }); saved('Ticket opened'); }} />;
  }
  if (active === 'automations') {
    rows = mine(s.runs).map((r) => <div key={r.id} data-id={r.id} className={cx(CARD, 'text-sm')}><div className="flex justify-between gap-2"><span className="truncate font-medium text-ink">{s.workflows.find((w) => w.id === r.workflowId)?.name}</span><Said word={r.endedAt ? 'completed' : 'running'} /></div><p className="mt-0.5 text-13 text-ink-gray">{r.log[r.log.length - 1]?.did ?? 'Just started'}</p>{!r.endedAt && <Button size="xs" variant="secondary" className="mt-2" onClick={() => { s.stopRun(r.id); saved('Stopped'); }}>Take out</Button>}</div>);
    form = <Enroll contact={contact} onDone={saved} onCancel={() => setAdding(false)} />;
  }

  return (
    <>
      <header className={cx('flex shrink-0 items-center gap-2 px-4', wide ? 'h-14' : 'h-12 border-b border-line')}>
        <h2 className={cx('min-w-0 flex-1 truncate', wide ? 'text-lg font-semibold text-ink-strong' : 'text-sm font-medium text-ink')}>{label}{!wide && ` (${rows.length - (active === 'payments' && rows.length ? 1 : 0)})`}</h2>
        {bar ? <><button onClick={() => setTurned(!turned)} aria-label={turned ? 'Newest first' : 'Oldest first'} title={turned ? 'Newest first' : 'Oldest first'} className={round}><ArrowDownUp size={16} /></button><button onClick={() => { setQ(''); setTurned(false); s.pushToast({ title: 'Up to date', variant: 'success' }); }} aria-label="Refresh" title="Refresh" className={round}><RefreshCw size={16} /></button></>
          : <button onClick={() => setAdding(!adding)} className={cx('flex items-center gap-1 rounded text-13', wide && active === 'payments' ? 'h-9 rounded-md bg-brand px-3 font-medium text-brand-fg hover:bg-brand-link' : 'h-7 px-1.5 text-ink hover:bg-surface-behind')}><Plus size={14} />Add</button>}
        {onClose && <button onClick={onClose} aria-label="Close" className="grid h-7 w-7 place-items-center rounded text-ink hover:bg-surface-behind"><X size={16} /></button>}
      </header>
      {(active === 'tasks' || active === 'notes') && <label className={cx('flex shrink-0 items-center border border-line-strong bg-surface text-ink-gray focus-within:border-brand', wide ? 'mx-4 h-10 gap-2.5 rounded-lg px-3 text-sm' : 'mx-3.5 mt-3 h-8 gap-2 rounded px-2.5 text-13')}><Search size={wide ? 17 : 14} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder={active === 'tasks' ? 'Search by title' : 'Search notes'} aria-label={active === 'tasks' ? 'Search by title' : 'Search notes'} className="min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-gray" /></label>}
      {bar && !adding && <button onClick={() => setAdding(true)} className="mx-4 mt-3 flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#eff4ff] text-sm font-medium text-brand-link hover:bg-brand-soft"><Plus size={16} />{active === 'notes' ? 'Add note' : 'Add task'}</button>}
      <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto p-3.5">
        {adding && <div className={CARD}>{form}</div>}
        {turned ? [...rows].reverse() : rows}
        {rows.length === 0 && !adding && (() => { const [Icon, title, line, button] = NOTHING[active]!; return <div className="mx-auto max-w-[330px] px-2 py-10 text-center"><span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-[#eff4ff] text-brand"><Icon size={20} /></span><p className="mt-3 text-sm font-medium text-ink">{q ? 'Nothing found' : title}</p><p className="mt-1 text-13 text-ink-gray">{q ? 'Your search does not match anything. Clear it or add a new one.' : line}</p>{!q && !bar && <Button size="sm" className="mt-4" onClick={() => setAdding(true)}><Plus size={15} />{button}</Button>}</div>; })()}
      </div>
    </>
  );
}

type QuickField = [key: string, label: string, start: string, kind?: 'long' | 'date'];
function Quick({ fields, onSave, onCancel, save = 'Save' }: { fields: QuickField[]; onSave: (v: Record<string, string>) => void; onCancel: () => void; save?: string }) {
  const [v, setV] = useState<Record<string, string>>(() => Object.fromEntries(fields.map(([k, , start]) => [k, start])));
  const submit = (e: FormEvent) => { e.preventDefault(); onSave(Object.fromEntries(Object.entries(v).map(([k, x]) => [k, x.trim()]))); };
  return (
    <form onSubmit={submit} className="space-y-3">
      {fields.map(([k, label, , kind], i) => (
        <label key={k} className="block text-13 font-medium text-ink-strong">{label}
          {kind === 'long' ? <textarea autoFocus={i === 0} rows={4} value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} className="field mt-1 h-auto py-1.5 font-normal" /> : <input autoFocus={i === 0} type={kind === 'date' ? 'date' : 'text'} value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} className="field mt-1 font-normal" />}
        </label>
      ))}
      <div className="flex justify-end gap-2"><Button size="sm" variant="secondary" onClick={onCancel}>Cancel</Button><Button size="sm" type="submit">{save}</Button></div>
    </form>
  );
}

/** The next free times on a calendar; one press books it. */
function Free({ contact, onDone, onCancel }: { contact: Contact; onDone: () => void; onCancel: () => void }) {
  const calendars = useStore((s) => s.calendars);
  const { freeTimes, addAppointment } = useStore.getState();
  const [cal, setCal] = useState(calendars[0]?.id ?? '');
  const c = calendars.find((x) => x.id === cal);
  const length = minutesOf(c);
  return (
    <div className="space-y-3">
      <SelectField label="Calendar" className="w-full" value={cal} options={calendars.map((x) => ({ value: x.id, label: x.name }))} onChange={setCal} />
      <div className="grid grid-cols-2 gap-2">
        {freeTimes(cal, 6, length).map((t) => <button key={t} onClick={() => { addAppointment({ calendarId: cal, contactId: contact.id, title: `${c?.name}: ${fullName(contact)}`, startTime: new Date(t).toISOString(), endTime: new Date(t + length * 60_000).toISOString() }); onDone(); }} className="rounded border border-line-strong px-2 py-1.5 text-13 text-ink-strong hover:border-brand hover:text-brand">{new Date(t).toLocaleString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}<span className="block font-medium">{new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</span></button>)}
      </div>
      <Button size="sm" variant="secondary" onClick={onCancel}>Cancel</Button>
    </div>
  );
}

function Enroll({ contact, onDone, onCancel }: { contact: Contact; onDone: (title: string) => void; onCancel: () => void }) {
  const flows = useStore((s) => s.workflows);
  const [id, setId] = useState(flows[0]?.id ?? '');
  return (
    <div className="space-y-3">
      <SelectField label="Automation" className="w-full" value={id} options={flows.map((w) => ({ value: w.id, label: w.name }))} onChange={setId} />
      <div className="flex justify-end gap-2"><Button size="sm" variant="secondary" onClick={onCancel}>Cancel</Button><Button size="sm" disabled={!id} onClick={() => { useStore.getState().tryWorkflow(id, contact.id); onDone('Added'); }}>Add</Button></div>
    </div>
  );
}
