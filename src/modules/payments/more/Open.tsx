/** Around bills and papers: the button with a menu under it, what's kept to start from, papers anybody can sign over a link, what happened with one so far, and bills out of another program. */
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { CheckCircle2, CirclePlus, Copy, Eye, FileText, Link2, LibraryBig, Pencil, PenLine, Plus, Send, Smartphone, TicketPercent, Trash2, Users, type LucideIcon } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button, Tabs } from '@/components/ui/primitives';
import { Switch } from '@/modules/automations/shared';
import { nowIso } from '@/store/base';
import { usesOf } from '@/store/commerce';
import { useStore } from '@/store/useStore';
import type { BillTemplate } from '@/data/more/money';
import type { Coupon, ID, Paper } from '@/types';
import { cx } from '@/utils';
import { importBill } from '../after.commands';
import { copyText } from '../lib/copy';
import { readBills } from '../lib/importList';
import { STARTS } from '../lib/papers';
import { cash, day, host, nameOf, offOf, slug, when } from '../lib/words';
import { AREA, Bar, CELL, Dots, FIELD, Find, Label, LOW, Nothing, PageTop, Pill, Sure, Table, TableCard, Th, usePages, type Sort } from '../components/parts';
import { Happened, useSentBy, type Event } from '../components/Record';

/* ── a button with a menu ── */
export interface Choice { name: string; line: string; icon: LucideIcon; run: () => void; tour: string }
export function NewMenu({ list, tour, wide, children = 'New' }: { list: (Choice | false | undefined)[]; tour: string; wide?: boolean; children?: ReactNode }) {
  const [open, setOpen] = useState(false), box = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!open) return; const away = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); }; document.addEventListener('mousedown', away); return () => document.removeEventListener('mousedown', away); }, [open]);
  return (
    <div ref={box} className="relative">
      <Button size="lg" className={wide ? 'px-12' : 'w-36 !px-0'} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)} data-tour={tour}><Plus size={17} />{children}</Button>
      {open && <div role="menu" className="animate-in absolute right-0 top-full z-30 mt-1.5 w-[431px] max-w-[calc(100vw-32px)] rounded-lg border border-line bg-surface py-1 shadow-pop">{list.filter((x): x is Choice => !!x).map(({ name, line, icon: Icon, run, tour: t }) => <button key={name} type="button" role="menuitem" data-tour={t} onClick={() => { setOpen(false); run(); }} className="flex h-[53px] w-full items-center gap-3 px-4 text-left hover:bg-surface-sunken"><Icon size={24} strokeWidth={1.5} className="shrink-0 text-ink-gray" /><span className="min-w-0"><span className="block text-sm font-medium text-black">{name}</span><span className="block truncate text-xs text-ink-gray">{line}</span></span></button>)}</div>}
    </div>
  );
}
/** Kept to start from. One press in the menu of a bill, an estimate or a paper. */
export const keep = (kind: BillTemplate['kind'], id: ID) => { const s = useStore.getState(), t = s.keepTemplate(kind, id); if (t) s.pushToast({ title: 'Kept as a template', description: kind === 'invoice' ? `${t.name}. It stands under Documents & Contracts, Templates.` : `${t.name}. It stands under New.`, variant: 'success' }); };

/* ── what happened so far ── */
export const paperEvents = (d: Paper, name: string, by: (at?: string) => string = () => ''): Event[] => [{ at: d.createdAt, words: d.open ? 'Opened over the link' : 'Made', icon: CirclePlus }, ...(d.open ? [] : [{ at: d.sentAt, words: `Sent${by(d.sentAt)}`, icon: Send }, { at: d.seenAt, words: 'Customer opened it', icon: Eye }]), { at: d.signedAt, words: d.byHand ? 'Marked as completed' : `Signed by ${d.signedName ?? name}`, icon: d.byHand ? CheckCircle2 : PenLine, good: true }];
const Story = ({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) => <Modal open onClose={onClose} title={title} footer={<Button size="lg" onClick={onClose}>Done</Button>}><div data-tour="payments.history">{children}</div></Modal>;
export function PaperHistory({ paper, onClose }: { paper: Paper; onClose: () => void }) { const by = useSentBy(paper.id), contacts = useStore((s) => s.contacts); return <Story title={`History of ${paper.title}`} onClose={onClose}><Happened list={paperEvents(paper, nameOf(contacts, paper.contactId), by)} /></Story>; }
export function CouponHistory({ coupon, onClose, onOpen }: { coupon: Coupon; onClose: () => void; onOpen?: (id: ID) => void }) {
  const invoices = useStore((s) => s.invoices), contacts = useStore((s) => s.contacts), l = usesOf(coupon, invoices).sort((a, b) => +new Date(b.issuedAt) - +new Date(a.issuedAt)), took = (v: (typeof l)[number]) => v.lineItems.filter((x) => x.unitPrice < 0).reduce((n, x) => n - x.unitPrice * x.qty, 0), all = l.reduce((n, v) => n + took(v), 0);
  return (
    <Story title={`History of ${coupon.code}`} onClose={onClose}>
      <p className="flex items-center gap-2.5 text-sm text-ink-muted"><TicketPercent size={18} className="shrink-0 text-ink-gray" />{offOf(coupon)} off since {day(coupon.starts)}{coupon.ends ? `, until ${day(coupon.ends)}` : ''}. {l.length ? `Used ${l.length === 1 ? 'once' : `${l.length} times`}, ${cash(all)} off in all.` : 'Nobody used it yet.'}</p>
      {l.length > 0 && <ul className="mt-4 divide-y divide-line rounded-lg border border-line text-sm">{l.map((v) => <li key={v.id} data-id={v.id}><button type="button" disabled={!onOpen} onClick={() => onOpen?.(v.id)} className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left hover:bg-surface-sunken disabled:hover:bg-transparent"><span className="min-w-0"><span className="block truncate font-medium text-ink">{nameOf(contacts, v.contactId)}</span><span className="block truncate text-ink-gray">{day(v.issuedAt)}, {v.name}</span></span><span className="shrink-0 text-right"><span className="block text-good">{cash(took(v))} off</span><span className="block text-ink-gray">of {cash(v.total + took(v))}</span></span></button></li>)}</ul>}
    </Story>
  );
}

/* ── templates ── */
export type PaperPart = 'list' | 'templates' | 'public';
export const isPaperPart = (x?: string | null): x is PaperPart => !!x && /^(list|templates|public)$/.test(x);
export function PaperTabs({ at, set }: { at: PaperPart; set: (x: PaperPart) => void }) {
  const kept = useStore((s) => s.billTemplates.reduce((n, t) => n + Number(t.kind === 'paper'), 0)), open = useStore((s) => s.publicPapers.length);
  return <Tabs tabs={[{ id: 'list', label: 'All Documents & Contracts' }, { id: 'templates', label: 'Templates', count: kept + STARTS.length - 1 }, { id: 'public', label: 'Public Documents', count: open }]} active={at} onChange={(x) => set(x as PaperPart)} />;
}
export const NAMES: Record<BillTemplate['kind'], string> = { paper: 'Document', invoice: 'Invoice', estimate: 'Estimate' };
const worth = (t: BillTemplate) => t.value ?? t.items.reduce((n, l) => n + l.qty * l.unitPrice, 0);
/** What he kept himself on top, the ready ones under it. */
export function Templates({ tabs, onPick, onUse }: { tabs: ReactNode; /** a ready one, by its name */ onPick: (start: string) => void; onUse: (t: BillTemplate) => void }) {
  const l = useStore((s) => s.billTemplates), account = useStore((s) => s.account), products = useStore((s) => s.products), { dropFrom, changeIn, addTo } = useStore.getState(), [find, setFind] = useState(''), [sort, setSort] = useState<Sort>({ key: '', down: false }), [gone, setGone] = useState<ID>(), [name, setName] = useState<{ id: ID; name: string }>(), first = products.find((p) => p.price > 0) ?? products[0];
  const rows = useMemo(() => { const q = find.trim().toLowerCase(), r = l.filter((t) => !q || `${t.name} ${NAMES[t.kind]}`.toLowerCase().includes(q)); if (!sort.key) return r; const by = (t: BillTemplate) => (sort.key === 'value' ? worth(t) : sort.key === 'at' ? t.at : t.name.toLowerCase()); return r.sort((a, b) => { const x = by(a), y = by(b); return (x < y ? -1 : x > y ? 1 : 0) * (sort.down ? -1 : 1); }); }, [l, find, sort]), pages = usePages(rows), th = { sort, onSort: setSort }, del = l.find((t) => t.id === gone), ready = STARTS.filter((x) => x.id !== 'blank' && (!find.trim() || x.label.toLowerCase().includes(find.trim().toLowerCase())));
  return (
    <div className="space-y-5 p-4 md:p-6">
      <PageTop title="Documents & Contracts" more="(Proposals, Estimates & Contracts)" line="What you wrote once stands here to start from."><Button size="lg" onClick={() => onPick('blank')} data-tour="payments.newTemplate"><Plus size={17} />New</Button></PageTop>{tabs}
      <TableCard data-tour="payments.templateList">
        <Bar><p className="text-sm text-ink-muted">{rows.length + ready.length} Template{rows.length + ready.length === 1 ? '' : 's'}</p><div className="ml-auto w-full sm:w-auto"><Find value={find} onChange={(v) => { setFind(v); pages.toFirst(); }} label="Search templates" /></div></Bar>
        <Table>
          <thead><tr><Th by="name" {...th}>Title</Th><Th className="hidden sm:table-cell">Kind</Th><Th by="value" {...th}>Value</Th><Th by="at" {...th} className="hidden md:table-cell">Date modified</Th><Th className="w-12" /></tr></thead>
          <tbody>
            {pages.shown.map((t, i) => <tr key={t.id} data-id={t.id} data-tour="payments.templateRow" onClick={() => onUse(t)} className={LOW}><td className={CELL}><button type="button" className="block text-left text-sm font-medium text-ink">{t.name}</button></td><td className={cx(CELL, 'hidden text-ink-muted sm:table-cell')}>{NAMES[t.kind]}</td><td className={cx(CELL, 'text-ink')}>{worth(t) ? cash(worth(t)) : '-'}</td><td className={cx(CELL, 'hidden whitespace-nowrap text-ink-muted md:table-cell')}>{when(t.at)}</td><td className="pr-2 align-middle"><Dots label={`More for ${t.name}`} up={i > 5 && i > pages.shown.length - 4} items={[{ label: 'Use it', icon: FileText, onPress: () => onUse(t) }, { label: 'Rename', icon: Pencil, onPress: () => setName({ id: t.id, name: t.name }) }, { label: 'Copy', icon: Copy, onPress: () => { const { id: _, ...x } = t; addTo('billTemplates', { ...x, name: `${t.name}, copy`, used: 0, at: nowIso() }); } }, { label: 'Delete', icon: Trash2, bad: true, onPress: () => setGone(t.id) }]} /></td></tr>)}
            {!sort.key && pages.shown.length === rows.length && ready.map((x) => { const p = x.service ? first : undefined; return <tr key={x.id} data-tour="payments.readyRow" onClick={() => onPick(x.id)} className={LOW}><td className={CELL}><button type="button" className="block text-left text-sm font-medium text-ink">{x.label}</button><span className="block max-w-[420px] truncate text-xs text-ink-gray">{x.body(account, p).split('\n')[0]}</span></td><td className={cx(CELL, 'hidden text-ink-muted sm:table-cell')}>Document</td><td className={cx(CELL, 'text-ink')}>{p?.price ? cash(p.price) : '-'}</td><td className={cx(CELL, 'hidden text-ink-muted md:table-cell')}>Ready to use</td><td /></tr>; })}
            {!rows.length && !ready.length && <Nothing cols={5} title="No data found" line="Nothing fits this search." />}
          </tbody>
        </Table>
        {pages.foot}
      </TableCard>
      {name && <Modal open onClose={() => setName(undefined)} title="Rename the template" footer={<><Button variant="secondary" size="lg" onClick={() => setName(undefined)}>Cancel</Button><Button size="lg" disabled={!name.name.trim()} data-tour="payments.templateName" onClick={() => { changeIn('billTemplates', name.id, { name: name.name.trim(), at: nowIso() }); setName(undefined); }}>Save</Button></>}><Label text="Title"><input value={name.name} onChange={(e) => setName({ ...name, name: e.target.value })} className={FIELD} /></Label></Modal>}
      {del && <Sure title={`Delete ${del.name}?`} onNo={() => setGone(undefined)} onYes={() => { dropFrom('billTemplates', del.id); setGone(undefined); }}>Only the template goes away. What was made out of it stays.</Sure>}
    </div>
  );
}
/** The kept ones of one kind, to pick one: under New on the invoices and the estimates. */
export function PickTemplate({ kind, onPick, onClose }: { kind: BillTemplate['kind']; onPick: (id: ID) => void; onClose: () => void }) {
  const l = useStore((s) => s.billTemplates).filter((t) => t.kind === kind), drop = useStore((s) => s.dropFrom);
  return (
    <Modal open onClose={onClose} title="Start from a template">
      {l.length ? <ul className="divide-y divide-line rounded-lg border border-line" data-tour="payments.pickTemplate">{l.map((t) => <li key={t.id} data-id={t.id} className="flex items-center gap-2 pr-2"><button type="button" onClick={() => onPick(t.id)} className="flex min-w-0 flex-1 items-center justify-between gap-3 px-4 py-3 text-left hover:bg-surface-sunken"><span className="min-w-0"><span className="block truncate text-sm font-medium text-ink">{t.name}</span><span className="block truncate text-13 text-ink-gray">{t.items.map((x) => x.name).join(', ')}</span></span><span className="shrink-0 text-sm text-ink">{cash(worth(t))}</span></button><button type="button" aria-label={`Delete ${t.name}`} onClick={() => drop('billTemplates', t.id)} className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-ink-gray hover:bg-surface-sunken hover:text-bad"><Trash2 size={16} /></button></li>)}</ul>
        : <p className="text-sm leading-6 text-ink-muted">Nothing kept yet. Open the dots beside one you wrote and press Convert to Template: next time you start from it.</p>}
    </Modal>
  );
}
export const fromKept = (kind: BillTemplate['kind'], run: () => void): Choice => ({ name: 'From a template', line: `Start with one you kept`, icon: LibraryBig, run, tour: `payments.${kind}Template` });

/* ── papers with a link ── */
const linkTo = (website: string, title: string) => `${host(website)}/sign/${slug(title)}`;
export function PublicPapers({ tabs, onPhone, onOpen }: { tabs: ReactNode; onPhone: (id: ID) => void; onOpen: (id: ID) => void }) {
  const l = useStore((s) => s.publicPapers), papers = useStore((s) => s.papers), website = useStore((s) => s.account.website), { changeIn, addTo, dropFrom, pushToast } = useStore.getState(), [find, setFind] = useState(''), [sort, setSort] = useState<Sort>({ key: '', down: false }), [open, setOpen] = useState<ID | 'new'>(), [who, setWho] = useState<ID>(), [gone, setGone] = useState<ID>(), signed = (id: ID) => papers.filter((d) => d.open === id);
  const rows = useMemo(() => { const q = find.trim().toLowerCase(), r = l.filter((t) => !q || `${t.title} ${t.body}`.toLowerCase().includes(q)); if (!sort.key) return r; const by = (t: (typeof l)[number]) => (sort.key === 'seen' ? t.seen : sort.key === 'at' ? t.updatedAt : sort.key === 'signed' ? papers.reduce((n, d) => n + Number(d.open === t.id), 0) : t.title.toLowerCase()); return r.sort((a, b) => { const x = by(a), y = by(b); return (x < y ? -1 : x > y ? 1 : 0) * (sort.down ? -1 : 1); }); }, [l, papers, find, sort]), pages = usePages(rows), th = { sort, onSort: setSort }, del = l.find((t) => t.id === gone), seenBy = l.find((t) => t.id === who);
  const copy = (title: string) => copyText(linkTo(website, title), () => pushToast({ title: 'Link copied', description: linkTo(website, title), variant: 'success' }));
  return (
    <div className="space-y-5 p-4 md:p-6">
      <PageTop title="Documents & Contracts" more="(Proposals, Estimates & Contracts)" line="One link for everybody. Whoever opens it puts in a name and signs, and stands in your customers."><Button size="lg" onClick={() => setOpen('new')} data-tour="payments.createPublic"><Plus size={17} />New</Button></PageTop>{tabs}
      <TableCard data-tour="payments.publicList">
        <Bar><p className="text-sm text-ink-muted">{l.length} Public document{l.length === 1 ? '' : 's'}</p><div className="ml-auto w-full sm:w-auto"><Find value={find} onChange={(v) => { setFind(v); pages.toFirst(); }} label="Search public documents" /></div></Bar>
        <Table>
          <thead><tr><Th by="title" {...th}>Title</Th><Th>Link</Th><Th by="seen" {...th} className="hidden sm:table-cell">Opened</Th><Th by="signed" {...th}>Signed</Th><Th by="at" {...th} className="hidden md:table-cell">Date modified</Th><Th className="w-20">On</Th><Th className="w-12" /></tr></thead>
          <tbody>
            {!rows.length && <Nothing cols={7} title={l.length ? 'No data found' : 'No public documents yet'} line={l.length ? 'Nothing fits this search.' : 'A waiver, house rules, a yes to pictures: one link, and everybody signs for himself.'} />}
            {pages.shown.map((t, i) => { const n = signed(t.id).length; return (
              <tr key={t.id} data-id={t.id} data-tour="payments.publicRow" onClick={() => setOpen(t.id)} className={LOW}>
                <td className={CELL}><button type="button" className="block text-left text-sm font-medium text-ink">{t.title}</button><span className="hidden max-w-[320px] truncate text-xs text-ink-gray lg:block">{linkTo(website, t.title)}</span></td>
                <td className={CELL} onClick={(e) => e.stopPropagation()}><button type="button" aria-label={`Copy the link of ${t.title}`} onClick={() => copy(t.title)} className="inline-flex h-9 items-center gap-1.5 text-sm font-medium text-brand-link"><Link2 size={15} />Copy</button></td>
                <td className={cx(CELL, 'hidden text-ink sm:table-cell')}>{t.seen}</td><td className={CELL} onClick={(e) => e.stopPropagation()}><button type="button" disabled={!n} aria-label={`Who signed ${t.title}`} onClick={() => setWho(t.id)} className="h-9 text-sm font-medium text-brand-link disabled:text-ink-gray">{n}</button></td>
                <td className={cx(CELL, 'hidden whitespace-nowrap text-ink-muted md:table-cell')}>{when(t.updatedAt)}</td>
                <td className={CELL} onClick={(e) => e.stopPropagation()}><Switch on={t.on} onChange={(on) => changeIn('publicPapers', t.id, { on })} label={`${t.title} can be signed`} /></td>
                <td className="pr-2 align-middle"><Dots label={`More for ${t.title}`} up={i > 5 && i > pages.shown.length - 5} items={[{ label: 'Open as customer', icon: Smartphone, onPress: () => onPhone(t.id) }, { label: 'Edit', icon: Pencil, onPress: () => setOpen(t.id) }, { label: 'Copy the link', icon: Link2, onPress: () => copy(t.title) }, n > 0 && { label: 'Who signed', icon: Users, onPress: () => setWho(t.id) }, { label: 'Copy', icon: Copy, onPress: () => setOpen(addTo('publicPapers', { title: `${t.title}, copy`, body: t.body, on: false, seen: 0, at: nowIso(), updatedAt: nowIso() }).id) }, { label: 'Delete', icon: Trash2, bad: true, onPress: () => setGone(t.id) }]} /></td>
              </tr>); })}
          </tbody>
        </Table>
        {pages.foot}
      </TableCard>
      {open && (open === 'new' || l.some((t) => t.id === open)) && <PublicWindow key={open} id={open === 'new' ? undefined : open} onClose={() => setOpen(undefined)} />}
      {seenBy && <Modal open onClose={() => setWho(undefined)} title={`Who signed ${seenBy.title}`} footer={<Button size="lg" onClick={() => setWho(undefined)}>Done</Button>}><ul className="divide-y divide-line rounded-lg border border-line text-sm">{signed(seenBy.id).map((d) => <li key={d.id} data-id={d.id}><button type="button" onClick={() => onOpen(d.id)} className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left hover:bg-surface-sunken"><span className="truncate font-medium text-ink">{d.signedName}</span><span className="shrink-0 text-ink-gray">{d.signedAt && when(d.signedAt)}</span></button></li>)}</ul></Modal>}
      {del && <Sure title={`Delete ${del.title}?`} onNo={() => setGone(undefined)} onYes={() => { dropFrom('publicPapers', del.id); setGone(undefined); }}>Nobody can open the link any more. What was signed already stays under Completed.</Sure>}
    </div>
  );
}
function PublicWindow({ id, onClose }: { id?: ID; onClose: () => void }) {
  const t = useStore((s) => s.publicPapers.find((x) => x.id === id)), website = useStore((s) => s.account.website), { addTo, changeIn, pushToast } = useStore.getState(), [title, setTitle] = useState(t?.title ?? ''), [body, setBody] = useState(t?.body ?? ''), good = !!title.trim() && !!body.trim();
  const save = () => { const x = { title: title.trim(), body: body.trim(), updatedAt: nowIso() }; if (t) changeIn('publicPapers', t.id, x); else addTo('publicPapers', { ...x, on: true, seen: 0, at: nowIso() }); pushToast({ title: t ? 'Saved' : 'The link is ready', description: linkTo(website, x.title), variant: 'success' }); onClose(); };
  return (
    <Modal open onClose={onClose} title={t ? 'Edit public document' : 'New public document'} footer={<><Button variant="secondary" size="lg" onClick={onClose}>Cancel</Button><Button size="lg" disabled={!good} data-tour="payments.savePublic" onClick={save}>{t ? 'Save' : 'Make the link'}</Button></>}>
      <div className="space-y-4"><Label text="Title" must hint={title.trim() ? linkTo(website, title) : 'It stands in the link.'}><input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="House rules" className={FIELD} /></Label><Label text="What they sign" must><textarea rows={9} value={body} onChange={(e) => setBody(e.target.value)} className={AREA} /></Label></div>
    </Modal>
  );
}

/* ── bills out of another program ── */
export function ImportBills({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const [text, setText] = useState(''), { rows, bad } = readBills(text), toast = useStore((s) => s.pushToast);
  const put = () => { const ids = rows.map((r) => importBill(useStore.getState(), r)); toast({ title: `${ids.length} imported`, description: `${cash(rows.reduce((t, r) => t + r.price, 0))} in all`, variant: 'success' }); onDone(); };
  return (
    <Modal open onClose={onClose} title="Import Invoices using CSV" footer={<><Button variant="secondary" size="lg" onClick={onClose}>Cancel</Button><Button size="lg" disabled={!rows.length} data-tour="payments.importBillsNow" onClick={put}>{rows.length ? `Import ${rows.length}` : 'Import'}</Button></>}>
      <div className="space-y-4">
        <p className="text-sm text-ink-muted">One invoice on each line: the customer, what it's for, the amount, the day it's due, and "paid" if it is.</p>
        <Label text="Choose a file"><input type="file" accept=".csv,.txt,text/csv,text/plain" onChange={(e) => { const f = e.target.files?.[0]; if (f) void f.text().then(setText); }} className="block w-full text-sm text-ink-muted file:mr-3 file:h-9 file:rounded-md file:border file:border-solid file:border-line-strong file:bg-surface file:px-3.5 file:text-sm file:font-semibold file:text-ink-strong" /></Label>
        <Label text="Or paste it here"><textarea rows={5} value={text} onChange={(e) => setText(e.target.value)} placeholder="Joel Klein, Last month, 450.00, 2027-01-14, paid" className={AREA} /></Label>
        {rows.length > 0 && <ul className="divide-y divide-line rounded-lg border border-line text-sm">{rows.slice(0, 5).map((r, i) => <li key={i} className="flex items-center justify-between gap-3 px-3 py-2"><span className="truncate text-ink">{r.who}, {r.name}</span><span className="flex shrink-0 items-center gap-2 text-ink"><span>{cash(r.price)}</span><Pill state={r.paid ? { text: 'Paid', tone: 'green' } : { text: r.due ? `Due ${day(r.due.toISOString())}` : 'Open', tone: 'blue' }} /></span></li>)}{rows.length > 5 && <li className="px-3 py-2 text-ink-gray">and {rows.length - 5} more</li>}</ul>}
        {bad.length > 0 && <p className="text-sm text-warn">{bad.length} line{bad.length === 1 ? ' stays' : 's stay'} out, the amount is missing: {bad.slice(0, 2).join('; ')}</p>}
      </div>
    </Modal>
  );
}
