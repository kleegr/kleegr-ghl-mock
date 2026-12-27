/** The form for a new ticket, from the right. Which fields stand in it, and which one has to be filled, he sets under Settings > Ticket configuration. */
import { useState, type ReactNode } from 'react';
import { ChevronDown, Paperclip, Plus, Search, X } from 'lucide-react';
import type { ID } from '@/types';
import { useStore } from '@/store/useStore';
import { nowIso } from '@/store/base';
import { dayEnd } from '@/data/hours';
import { useOwn } from '@/parts/Own';
import { Input } from '@/parts/blocks';
import type { Value } from '@/parts/source';
import { cx, fullName } from '@/utils';
import { Drawer, say } from '../office/kit';
import { Pop } from '../office/Pop';
import { PickFiles } from '../payments/components/Extras';
import { Face, Opt } from '../newtasks/look';
import { Workers } from './HelpDesk';
import { categoriesOf, Round, Sq, useDesk, withPriority, withStatus, type FormField } from './look';

export const BOX = 'flex min-h-[33px] w-full items-center gap-2 rounded-md border border-line-strong bg-surface px-2.5 text-left text-sm text-ink outline-none focus:border-brand focus-within:border-brand';
export const Label = ({ word, must, children }: { word: string; must?: boolean; children: ReactNode }) => <div className="mb-3.5"><p className="mb-1.5 text-13 font-medium text-ink">{word}{must && <span className="ml-1 text-bad">*</span>}</p>{children}</div>;

export function CreateTicket({ close, made }: { close: () => void; made: (id: ID, again: boolean) => void }) {
  const desk = useDesk(), { form, must } = desk, tickets = useStore((s) => s.tickets), contacts = useStore((s) => s.contacts), users = useStore((s) => s.users), own = useOwn('tickets').fields, { addTicket, setOwnValue } = useStore.getState();
  const categories = categoriesOf(tickets, desk.categories).filter((c) => !c.off), start = { title: '', who: '', about: '', status: (desk.statuses.find((s) => s.usual) ?? desk.statuses[0]).id, priority: (desk.priorities.find((p) => p.usual) ?? desk.priorities[0]).id, topic: categories.find((c) => c.usual)?.label ?? '', sub: '', give: '', due: '', files: [] as string[] };
  const [v, setV] = useState(start), [mine, setMine] = useState<Record<ID, Value>>({}), [q, setQ] = useState(''), [pick, setPick] = useState(false), set = (p: Partial<typeof start>) => setV({ ...v, ...p }), needs = (f: FormField) => must.includes(f);
  const c = contacts.find((x) => x.id === v.who), s = desk.statuses.find((x) => x.id === v.status)!, p = desk.priorities.find((x) => x.id === v.priority)!, cat = categories.find((x) => x.label === v.topic), u = users.find((x) => x.id === v.give), ready = !!v.title.trim() && !!c && (!needs('about') || !!v.about.trim()) && (!form.category || !needs('category') || !!v.topic) && (!form.who || !needs('who') || !!v.give) && (!form.due || !needs('due') || !!v.due) && (!form.files || !needs('files') || !!v.files.length);
  const save = (again: boolean) => {
    if (!ready) return; const [y, m, d] = v.due.split('-').map(Number), body = v.about.trim();
    const t = addTicket({ title: v.title.trim(), contactId: v.who, channel: 'email', topic: v.topic || undefined, sub: v.sub || undefined, assigneeId: v.give || undefined, dueAt: v.due ? new Date(dayEnd(+new Date(y, m - 1, d))).toISOString() : undefined, files: v.files.length ? v.files : undefined, unread: false, thread: body ? [{ id: `tt_${Date.now()}`, from: 'customer', body, at: nowIso() }] : [], ...withPriority(p), ...withStatus(s) });
    Object.entries(mine).forEach(([k, x]) => setOwnValue(k, t.id, x)); say('Ticket created', t.title); if (again) { setV({ ...start, who: '' }); setMine({}); } made(t.id, again);
  };
  const B = 'h-[31px] whitespace-nowrap rounded-md px-3 text-sm font-medium';
  return (
    <Drawer open onClose={close} title="Create ticket" width={468} tour="tickets.new" foot={<><button type="button" onClick={close} className={cx(B, 'border border-line-strong text-ink-strong hover:bg-surface-sunken')}>Cancel</button><button type="button" disabled={!ready} onClick={() => save(true)} className={cx(B, 'border border-line-strong text-ink-strong disabled:text-ink-subtle')}>Create & add new</button><button type="button" data-tour="tickets.create" disabled={!ready} onClick={() => save(false)} className={cx(B, 'bg-brand text-white hover:bg-brand-hover disabled:opacity-40')}>Create ticket</button></>}>
      <Label word="Ticket name" must><input autoFocus aria-label="Ticket name" maxLength={250} value={v.title} onChange={(e) => set({ title: e.target.value })} placeholder="Enter ticket name" className={BOX} /><p className="mt-1 text-right text-xs text-ink-gray">{v.title.length}/250</p></Label>
      <Label word="Raised by" must><Pop label="Raised by" width={426} className={BOX} button={() => <>{c ? <><Round name={fullName(c)} size={20} />{fullName(c)}</> : <span className="text-ink-gray">Select contact</span>}<ChevronDown size={15} className="ml-auto text-ink-gray" /></>}>{(done) => <div className="pb-1.5"><label className="m-2 flex h-9 items-center gap-2 rounded-md border border-line-strong px-2.5 text-sm"><Search size={14} className="text-ink-gray" /><input autoFocus aria-label="Search contacts" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" className="min-w-0 flex-1 bg-transparent outline-none" /></label>{contacts.filter((x) => !q || `${fullName(x)} ${x.phone} ${x.email}`.toLowerCase().includes(q.toLowerCase())).slice(0, 7).map((x) => <Opt key={x.id} on={x.id === v.who} run={() => { set({ who: x.id }); setQ(''); done(); }}><Round name={fullName(x)} size={24} /><span className="min-w-0"><span className="block truncate">{fullName(x)}</span><span className="block truncate text-13 text-ink-gray">{x.email || x.phone}</span></span></Opt>)}</div>}</Pop></Label>
      <Label word="Description" must={needs('about')}><textarea aria-label="Description" rows={3} value={v.about} onChange={(e) => set({ about: e.target.value })} placeholder="Describe the issue..." className="w-full resize-y rounded-md border border-line-strong bg-surface px-2.5 py-2 text-sm outline-none focus:border-brand" /></Label>
      <Label word="Status" must={needs('status')}><Pop label="Status" width={426} className={BOX} button={() => <><Sq c={s.color} />{s.label}<ChevronDown size={15} className="ml-auto text-ink-gray" /></>}>{(done) => <div className="py-1.5">{desk.statuses.filter((x) => !x.off).map((x) => <Opt key={x.id} on={x.id === v.status} run={() => { set({ status: x.id }); done(); }}><Sq c={x.color} />{x.label}</Opt>)}</div>}</Pop></Label>
      <Label word="Priority" must={needs('priority')}><Pop label="Priority" width={426} className={BOX} button={() => <><Sq c={p.color} />{p.label}<ChevronDown size={15} className="ml-auto text-ink-gray" /></>}>{(done) => <div className="py-1.5">{desk.priorities.filter((x) => !x.off).map((x) => <Opt key={x.id} on={x.id === v.priority} run={() => { set({ priority: x.id }); done(); }}><Sq c={x.color} />{x.label}</Opt>)}</div>}</Pop></Label>
      {form.category && <Label word="Category" must={needs('category')}><Pop label="Category" width={426} className={BOX} button={() => <>{v.topic || <span className="text-ink-gray">Select category</span>}<ChevronDown size={15} className="ml-auto text-ink-gray" /></>}>{(done) => <div className="py-1.5">{categories.map((x) => <Opt key={x.id} on={x.label === v.topic} run={() => { set({ topic: x.label === v.topic ? '' : x.label, sub: '' }); done(); }}>{x.label}</Opt>)}</div>}</Pop></Label>}
      {form.category && !!cat?.subs?.length && <Label word="Sub-category"><select aria-label="Sub-category" value={v.sub} onChange={(e) => set({ sub: e.target.value })} className={BOX}><option value="">Select sub-category</option>{cat.subs.map((x) => <option key={x}>{x}</option>)}</select></Label>}
      {form.who && <Label word="Assignee" must={needs('who')}><Pop label="Assignee" width={426} className={BOX} button={() => <>{u ? <><Face id={u.id} />{u.name}</> : <span className="text-ink-gray">Unassigned</span>}<ChevronDown size={15} className="ml-auto text-ink-gray" /></>}>{(done) => <div className="py-1.5"><Workers value={v.give} put={(id) => set({ give: id ?? '' })} close={done} /></div>}</Pop></Label>}
      {form.due && <Label word="Due date" must={needs('due')}><input type="date" aria-label="Due date" value={v.due} onChange={(e) => set({ due: e.target.value })} className={BOX} /></Label>}
      {form.files && <Label word="Attachment" must={needs('files')}><div className="flex flex-wrap gap-1.5">{v.files.map((x) => <span key={x} className="flex h-8 items-center gap-1.5 rounded-md border border-line pl-2 text-sm"><Paperclip size={13} />{x}<button type="button" aria-label={`Take out ${x}`} onClick={() => set({ files: v.files.filter((y) => y !== x) })} className="grid h-8 w-7 place-items-center text-ink-gray"><X size={13} /></button></span>)}<button type="button" onClick={() => setPick(true)} className="flex h-8 items-center gap-1.5 rounded-md border border-line-strong px-2.5 text-sm text-ink-strong hover:bg-surface-sunken"><Plus size={14} />Add file</button></div></Label>}
      {own.length > 0 && <div className="space-y-3.5 border-t border-line pt-3.5">{own.map((m) => <Input key={m.id} f={{ id: m.id, name: m.name, type: m.field?.type ?? 'text', options: m.field?.options }} value={mine[m.id] ?? ''} onChange={(x) => setMine({ ...mine, [m.id]: x })} />)}</div>}
      {pick && <PickFiles title="Add file" taken={v.files} onPick={(x) => setV((o) => ({ ...o, files: [...new Set([...o.files, x.name])] }))} onClose={() => setPick(false)} />}
    </Drawer>
  );
}
