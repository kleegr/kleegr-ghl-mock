import { useEffect, useMemo, useRef, useState } from 'react';
import { Archive, ArchiveRestore, Copy, FilePlus2, LibraryBig, FileText, Pencil, Plus, Send, Settings, Smartphone, Trash2 } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button, Tabs } from '@/components/ui/primitives';
import { useStore } from '@/store/useStore';
import type { ID, Paper } from '@/types';
import { cx } from '@/utils';
import { cash, dayTime, nameOf, paperState } from '../lib/words';
import { STARTS } from '../lib/papers';
import { useKept } from '../lib/useKept';
import { archive, copyPaper, DeletePaper } from './PaperRecord';
import { CELL, Dates, Dots, Find, inside, Nothing, PageTop, Person, Pill, RoundIcon, ROW, Table, TableCard, Th, usePages, type Sort, type Span } from './parts';

type Tab = Paper['status'] | 'payments';
const TABS: { id: Tab; label: string }[] = [{ id: 'draft', label: 'Draft' }, { id: 'waiting', label: 'Waiting for others' }, { id: 'completed', label: 'Completed' }, { id: 'payments', label: 'Payments' }, { id: 'archived', label: 'Archived' }];
interface View { find: string; span: Span; tab: Tab; sort: Sort }

export function PapersPage({ onOpen, onNew, onEdit, onSend, onPhone, onSettings }: { onSettings: () => void; onOpen: (id: ID) => void; onNew: (start?: string) => void; onEdit: (id: ID) => void; onSend: (id: ID) => void; onPhone: (id: ID) => void }) {
  const papers = useStore((s) => s.papers), invoices = useStore((s) => s.invoices), contacts = useStore((s) => s.contacts), [view, setView] = useKept<View>('papers', { find: '', span: { from: '', to: '' }, tab: 'waiting', sort: { key: 'changed', down: true } }), [gone, setGone] = useState<ID>(), [library, setLibrary] = useState(false);
  const fit = useMemo(() => {
    const q = view.find.trim().toLowerCase(), name = (d: Paper) => nameOf(contacts, d.contactId), key: Record<string, (d: Paper) => string | number> = { title: (d) => d.title.toLowerCase(), customer: (d) => name(d).toLowerCase(), changed: (d) => d.updatedAt, value: (d) => d.value ?? 0 }, by = key[view.sort.key];
    return papers.filter((d) => (!q || `${d.title} ${name(d)}`.toLowerCase().includes(q)) && inside(d.updatedAt, view.span)).sort((a, b) => { const x = by(a), y = by(b); return (x < y ? -1 : x > y ? 1 : 0) * (view.sort.down ? -1 : 1); });
  }, [papers, contacts, view]);
  // Payments: signed, and the bill for it is paid.
  const under = (d: Paper, tab: Tab) => (tab === 'payments' ? !!d.signedAt && !!d.value && invoices.some((v) => v.status === 'paid' && v.contactId === d.contactId && v.total === d.value) : d.status === tab);
  const rows = fit.filter((d) => under(d, view.tab)), pages = usePages(rows), put = (p: Partial<View>) => { setView({ ...view, ...p }); pages.toFirst(); }, th = { sort: view.sort, onSort: (sort: Sort) => put({ sort }) }, del = papers.find((d) => d.id === gone);
  return (
    <div className="space-y-5 p-4 md:p-6" data-tour="documents.page">
      <PageTop title="Documents & Contracts" more="(Proposals, Estimates & Contracts)" line="Manage and oversee all documents & contracts created for your business."><Button variant="secondary" size="lg" onClick={onSettings}><Settings size={17} />Settings</Button><NewPaper onNew={() => onNew()} onLibrary={() => setLibrary(true)} /></PageTop>
      <div className="flex flex-wrap items-center justify-between gap-3"><Dates value={view.span} onChange={(span) => put({ span })} /><Find value={view.find} onChange={(find) => put({ find })} label="Search documents" /></div>
      <Tabs tabs={TABS.map((t) => ({ ...t, count: fit.filter((d) => under(d, t.id)).length }))} active={view.tab} onChange={(tab) => put({ tab: tab as Tab })} />
      <TableCard bare data-tour="payments.documentList">
        <Table>
          <thead><tr><Th by="title" {...th}>Title</Th><Th>Status</Th><Th by="customer" {...th} className="hidden sm:table-cell">Customer</Th><Th by="changed" {...th} className="hidden md:table-cell">Date modified</Th><Th by="value" {...th}>Value</Th><Th className="w-12" /></tr></thead>
          <tbody>
            {!rows.length && <Nothing cols={6} title="No data found" line={view.find || view.span.from || view.span.to ? 'Nothing fits this search.' : view.tab === 'draft' ? 'Press New to write one.' : undefined} />}
            {pages.shown.map((d, i) => (
              <tr key={d.id} data-id={d.id} data-tour="payments.documentRow" onClick={() => onOpen(d.id)} className={ROW}>
                <td className={cx(CELL, 'w-[42%] max-w-0')}><span className="flex min-w-0 items-center gap-3"><RoundIcon icon={PaperIcon} /><span className="min-w-0"><button type="button" className="block max-w-full truncate text-left text-sm font-medium text-ink">{d.title}</button><span className="block text-xs text-ink-gray sm:hidden">{nameOf(contacts, d.contactId)}</span></span></span></td>
                <td className={CELL}><Pill state={paperState(d)} /></td>
                <td className={cx(CELL, 'hidden sm:table-cell')}><Person name={nameOf(contacts, d.contactId)} /></td>
                <td className={cx(CELL, 'hidden whitespace-nowrap text-ink-muted md:table-cell')}>{dayTime(d.updatedAt)}</td>
                <td className={cx(CELL, 'whitespace-nowrap font-medium text-good')}>{cash(d.value ?? 0)}</td>
                <td className="pr-2 align-middle"><Dots label={`More for ${d.title}`} up={i > 5 && i > pages.shown.length - 5} items={[
                  { label: 'Open', icon: FileText, onPress: () => onOpen(d.id) }, !d.signedAt && d.status !== 'archived' && { label: 'Edit', icon: Pencil, onPress: () => onEdit(d.id) }, !d.signedAt && d.status !== 'archived' && { label: d.status === 'draft' ? 'Send' : 'Send again', icon: Send, onPress: () => onSend(d.id) }, { label: 'Open as customer', icon: Smartphone, onPress: () => onPhone(d.id) },
                  { label: 'Copy', icon: Copy, onPress: () => onOpen(copyPaper(d).id) }, { label: d.status === 'archived' ? 'Take out of the archive' : 'Archive', icon: d.status === 'archived' ? ArchiveRestore : Archive, onPress: () => archive(d) }, { label: 'Delete', icon: Trash2, bad: true, onPress: () => setGone(d.id) },
                ]} /></td>
              </tr>
            ))}
          </tbody>
        </Table>
        {pages.foot}
      </TableCard>
      {library && <Library onPick={onNew} onClose={() => setLibrary(false)} />}
      {del && <DeletePaper paper={del} onNo={() => setGone(undefined)} onDone={() => setGone(undefined)} />}
    </div>
  );
}

/** The sign the real one has for a document. */
const PaperIcon = () => <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden><rect x="4" y="2.8" width="12" height="14.4" rx="2" /><path d="M7.3 13.6v-1.8M10 13.6V6.8M12.7 13.6V9.6" /></svg>;

/** "New" and what's under it. */
function NewPaper({ onNew, onLibrary }: { onNew: () => void; onLibrary: () => void }) {
  const [open, setOpen] = useState(false), box = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!open) return; const away = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); }; document.addEventListener('mousedown', away); return () => document.removeEventListener('mousedown', away); }, [open]);
  return (
    <div ref={box} className="relative">
      <Button size="lg" className="px-12" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)} data-tour="payments.createDocument"><Plus size={17} />New</Button>
      {open && (
        <div role="menu" className="animate-in absolute right-0 top-full z-30 mt-1.5 w-[300px] divide-y divide-line rounded-lg border border-line bg-surface py-1 shadow-pop">
          {([['New Document', 'Create a proposal, estimate or contract from scratch', FilePlus2, onNew, 'payments.newDocument'], ['Import from template library', 'Start with words that are ready', LibraryBig, onLibrary, 'payments.library']] as const).map(([name, line, Icon, run, tour]) => <button key={name} type="button" role="menuitem" data-tour={tour} onClick={() => { setOpen(false); run(); }} className="flex w-full items-center gap-3.5 px-4 py-2.5 text-left hover:bg-surface-sunken"><Icon size={17} strokeWidth={1.7} className="shrink-0 text-ink-gray" /><span><span className="block text-sm font-medium text-ink">{name}</span><span className="block text-13 text-ink-gray">{line}</span></span></button>)}
        </div>
      )}
    </div>
  );
}

/** Papers that are ready, with his own services and prices in the words. */
function Library({ onPick, onClose }: { onPick: (start: string) => void; onClose: () => void }) {
  const account = useStore((s) => s.account), products = useStore((s) => s.products), first = products.find((p) => p.price > 0) ?? products[0];
  return (
    <Modal open onClose={onClose} title="Template library" size="lg">
      <div className="grid gap-4 sm:grid-cols-3">{STARTS.filter((x) => x.id !== 'blank').map((x) => { const p = x.service ? first : undefined; return (
        <button key={x.id} type="button" aria-label={x.label} onClick={() => { onClose(); onPick(x.id); }} className="group rounded-lg border border-line bg-surface p-3 text-left shadow-card hover:border-brand">
          <span className="block h-40 overflow-hidden rounded border border-line bg-surface-sunken p-3 text-10 leading-[14px] text-ink-muted"><b className="mb-1 block text-xs text-ink">{x.title(p)}</b><span className="whitespace-pre-line">{x.body(account, p)}</span></span>
          <span className="mt-2.5 block text-sm font-medium text-ink group-hover:text-brand-link">{x.label}</span>
        </button>); })}</div>
    </Modal>
  );
}
