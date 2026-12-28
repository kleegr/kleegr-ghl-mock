import { useMemo, useRef, useState, type ReactNode } from 'react';
import { Archive, ArchiveRestore, CalendarX2, CheckCircle2, Copy, Download, FilePlus2, History, LayoutTemplate, LibraryBig, FileText, FileUp, Link2, Pencil, Send, Settings, Smartphone, Trash2 } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button, Tabs } from '@/components/ui/primitives';
import { useStore } from '@/store/useStore';
import type { ID, Paper } from '@/types';
import { cx } from '@/utils';
import { useFrame } from '@/frame/parts';
import { one } from '@/one';
import { cash, dayTime, nameOf, paperState } from '../lib/words';
import { ExpiryWindow, savePaper } from './Expiry';
import { STARTS } from '../lib/papers';
import { useKept } from '../lib/useKept';
import { archive, copyPaper, DeletePaper } from './PaperRecord';
import { keep, NewMenu, PaperHistory } from '../more/Open';
import { CELL, Dates, Dots, Find, inside, Nothing, PageTop, Person, Pill, RoundIcon, ROW, Table, TableCard, Th, usePages, type Sort, type Span } from './parts';

type Tab = Paper['status'] | 'payments';
const TABS: { id: Tab; label: string }[] = [{ id: 'draft', label: 'Draft' }, { id: 'waiting', label: 'Waiting for others' }, { id: 'completed', label: 'Completed' }, { id: 'payments', label: 'Payments' }, { id: 'archived', label: 'Archived' }];
interface View { find: string; span: Span; tab: Tab; sort: Sort }

export function PapersPage({ tabs, onPublic, onOpen, onNew, onEdit, onSend, onPhone, onSettings }: { /** Documents, Templates, Public Documents */ tabs?: ReactNode; onPublic: () => void; onSettings: () => void; onOpen: (id: ID) => void; onNew: (start?: string) => void; onEdit: (id: ID) => void; onSend: (id: ID) => void; onPhone: (id: ID) => void }) {
  const papers = useStore((s) => s.papers), invoices = useStore((s) => s.invoices), contacts = useStore((s) => s.contacts), [view, setView] = useKept<View>('papers', { find: '', span: { from: '', to: '' }, tab: 'waiting', sort: { key: 'changed', down: true } }), [gone, setGone] = useState<ID>(), [library, setLibrary] = useState(false), [pdf, setPdf] = useState(false), [story, setStory] = useState<ID>(), [ends, setEnds] = useState<ID>(), done = useStore((s) => s.paperDone);
  const fit = useMemo(() => {
    const q = view.find.trim().toLowerCase(), name = (d: Paper) => nameOf(contacts, d.contactId), key: Record<string, (d: Paper) => string | number> = { title: (d) => d.title.toLowerCase(), customer: (d) => name(d).toLowerCase(), changed: (d) => d.updatedAt, value: (d) => d.value ?? 0 }, by = key[view.sort.key];
    return papers.filter((d) => (!q || `${d.title} ${name(d)}`.toLowerCase().includes(q)) && inside(d.updatedAt, view.span)).sort((a, b) => { const x = by(a), y = by(b); return (x < y ? -1 : x > y ? 1 : 0) * (view.sort.down ? -1 : 1); });
  }, [papers, contacts, view]);
  // Payments: signed, and the bill for it is paid.
  const under = (d: Paper, tab: Tab) => (tab === 'payments' ? !!d.signedAt && !!d.value && invoices.some((v) => v.status === 'paid' && v.contactId === d.contactId && v.total === d.value) : d.status === tab);
  const rows = fit.filter((d) => under(d, view.tab)), pages = usePages(rows), put = (p: Partial<View>) => { setView({ ...view, ...p }); pages.toFirst(); }, th = { sort: view.sort, onSort: (sort: Sort) => put({ sort }) }, del = papers.find((d) => d.id === gone);
  return (
    <div className="space-y-5 p-4 md:p-6" data-tour="documents.page">
      <PageTop title="Documents & Contracts" more="(Proposals, Estimates & Contracts)" line="Manage and oversee all documents & contracts created for your business."><Button variant="secondary" size="lg" onClick={onSettings}><Settings size={17} />Settings</Button><NewMenu wide tour="payments.createDocument" list={[{ name: 'New Document', line: 'Create a proposal, estimate or contract from scratch', icon: FilePlus2, run: () => onNew(), tour: 'payments.newDocument' }, { name: 'Import from template library', line: 'Start with words that are ready', icon: LibraryBig, run: () => setLibrary(true), tour: 'payments.library' }, { name: 'Upload existing PDF', line: 'Put places to sign and to fill in on a paper of yours', icon: FileUp, run: () => setPdf(true), tour: 'payments.uploadPdf' }, { name: 'New Public Document', line: 'One link that everybody signs for himself', icon: Link2, run: onPublic, tour: 'payments.newPublic' }]} /></PageTop>{tabs}
      <div className="flex flex-wrap items-center justify-between gap-3"><Dates value={view.span} onChange={(span) => put({ span })} /><Find value={view.find} onChange={(find) => put({ find })} label="Search documents" /></div>
      <Tabs tabs={TABS.map((t) => ({ ...t, count: fit.filter((d) => under(d, t.id)).length }))} active={view.tab} onChange={(tab) => put({ tab: tab as Tab })} />
      <TableCard bare data-tour="payments.documentList">
        <Table>
          <thead><tr><Th by="title" {...th}>Title</Th><Th>Status</Th><Th by="customer" {...th} className="hidden sm:table-cell">Customer</Th><Th by="changed" {...th} className="hidden xl:table-cell">Date modified</Th><Th by="value" {...th}>Value</Th><Th className="w-12" /></tr></thead>
          <tbody>
            {!rows.length && <Nothing cols={6} title="No data found" line={view.find || view.span.from || view.span.to ? 'Nothing fits this search.' : view.tab === 'draft' ? 'Press New to write one.' : undefined} />}
            {pages.shown.map((d, i) => (
              <tr key={d.id} data-id={d.id} data-tour="payments.documentRow" onClick={() => onOpen(d.id)} className={ROW}>
                <td className={cx(CELL, 'w-[42%] min-w-[210px]')}><span className="flex min-w-0 items-center gap-3"><RoundIcon icon={PaperIcon} /><span className="min-w-0"><button type="button" className="block max-w-full text-left text-sm font-medium text-ink"><span className="line-clamp-2">{d.title}</span></button><span className="block text-xs text-ink-gray sm:hidden">{nameOf(contacts, d.contactId)}</span></span></span></td>
                <td className={CELL}><Pill state={paperState(d)} /></td>
                <td className={cx(CELL, 'hidden sm:table-cell')}><Person name={nameOf(contacts, d.contactId)} /></td>
                <td className={cx(CELL, 'hidden whitespace-nowrap text-ink-muted xl:table-cell')}>{dayTime(d.updatedAt)}</td>
                <td className={cx(CELL, 'whitespace-nowrap font-medium text-good')}>{cash(d.value ?? 0)}</td>
                <td className="pr-2 align-middle"><Dots label={`More for ${d.title}`} up={i > 5 && i > pages.shown.length - 5} items={[
                  { label: 'Open', icon: FileText, onPress: () => onOpen(d.id) }, !d.signedAt && d.status !== 'archived' && { label: 'Edit', icon: Pencil, onPress: () => onEdit(d.id) }, !d.signedAt && d.status !== 'archived' && { label: d.status === 'draft' ? 'Send' : 'Send again', icon: Send, onPress: () => onSend(d.id) }, { label: 'Open as customer', icon: Smartphone, onPress: () => onPhone(d.id) }, { label: 'View History', icon: History, onPress: () => setStory(d.id) }, { label: 'Download PDF', icon: Download, onPress: () => savePaper(d) }, !d.signedAt && d.status !== 'archived' && { label: d.until ? 'Change Expiry' : 'Add Expiry', icon: CalendarX2, onPress: () => setEnds(d.id) }, d.status !== 'completed' && d.status !== 'archived' && { label: 'Mark as Completed', icon: CheckCircle2, onPress: () => done(d.id) }, { label: 'Convert to Template', icon: LayoutTemplate, onPress: () => keep('paper', d.id) },
                  { label: 'Copy', icon: Copy, onPress: () => onOpen(copyPaper(d).id) }, { label: d.status === 'archived' ? 'Take out of the archive' : 'Archive', icon: d.status === 'archived' ? ArchiveRestore : Archive, onPress: () => archive(d) }, { label: 'Delete', icon: Trash2, bad: true, onPress: () => setGone(d.id) },
                ]} /></td>
              </tr>
            ))}
          </tbody>
        </Table>
        {pages.foot}
      </TableCard>
      {ends && papers.some((d) => d.id === ends) && <ExpiryWindow paper={papers.find((d) => d.id === ends)!} onClose={() => setEnds(undefined)} />}
      {story && papers.some((d) => d.id === story) && <PaperHistory paper={papers.find((d) => d.id === story)!} onClose={() => setStory(undefined)} />}
      {pdf && <PickPdf onPick={onNew} onClose={() => setPdf(false)} />}
      {library && <Library onPick={onNew} onClose={() => setLibrary(false)} />}
      {del && <DeletePaper paper={del} onNo={() => setGone(undefined)} onDone={() => setGone(undefined)} />}
    </div>
  );
}

/** The sign the real one has for a document. */
const PaperIcon = () => <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden><rect x="4" y="2.8" width="12" height="14.4" rx="2" /><path d="M7.3 13.6v-1.8M10 13.6V6.8M12.7 13.6V9.6" /></svg>;

/** A paper he has already: one of his files, or one from this computer (not on the booth's screen). */
function PickPdf({ onPick, onClose }: { onPick: (start: string) => void; onClose: () => void }) {
  const all = useStore((s) => s.files), l = all.filter((f) => f.kind === 'pdf'), booth = useFrame((s) => s.on) || one, input = useRef<HTMLInputElement>(null), take = (name: string, url = '') => { onClose(); onPick(`pdf|${url}|${name}`); };
  return (
    <Modal open onClose={onClose} title="Upload existing PDF" size="md">
      {!booth && <><button type="button" onClick={() => input.current?.click()} className="mb-5 flex w-full flex-col items-center rounded-lg border border-dashed border-line-strong px-4 py-8 text-center hover:bg-surface-sunken"><FileUp size={24} className="text-ink-gray" /><span className="mt-2 text-sm font-semibold text-brand-link">Click to upload</span><span className="mt-0.5 text-13 text-ink-gray">A PDF, up to 50 MB</span></button><input ref={input} type="file" accept=".pdf,application/pdf" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) take(f.name.replace(/\|/g, ' '), URL.createObjectURL(f)); }} /></>}
      <p className="mb-2 text-sm font-medium text-ink-strong">From your Media Storage</p>
      <div className="divide-y divide-line rounded-lg border border-line">{l.map((f) => <button key={f.id} type="button" data-id={f.id} aria-label={f.name} onClick={() => take(f.name)} className="flex min-h-[48px] w-full items-center gap-3 px-3.5 py-2 text-left hover:bg-surface-sunken"><FileText size={19} className="shrink-0 text-bad" /><span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">{f.name}</span><span className="shrink-0 text-13 text-ink-gray">{f.kb} KB</span></button>)}{!l.length && <p className="px-4 py-8 text-center text-sm text-ink-gray">No PDF there yet.</p>}</div>
    </Modal>
  );
}

/** Papers that are ready, with his own services and prices in the words. */
function Library({ onPick, onClose }: { onPick: (start: string) => void; onClose: () => void }) {
  const account = useStore((s) => s.account), products = useStore((s) => s.products), kept = useStore((s) => s.billTemplates).filter((t) => t.kind === 'paper'), first = products.find((p) => p.price > 0) ?? products[0];
  return (
    <Modal open onClose={onClose} title="Template library" size="lg">
      <div className="grid gap-4 sm:grid-cols-3">{kept.map((t) => (
        <button key={t.id} type="button" aria-label={t.name} data-id={t.id} onClick={() => { onClose(); onPick(t.id); }} className="group rounded-lg border border-line bg-surface p-3 text-left shadow-card hover:border-brand">
          <span className="block h-40 overflow-hidden rounded border border-line bg-surface-sunken p-3 text-10 leading-[14px] text-ink-muted"><b className="mb-1 block text-xs text-ink">{t.name}</b><span className="whitespace-pre-line">{t.body}</span></span>
          <span className="mt-2.5 block text-sm font-medium text-ink group-hover:text-brand-link">{t.name}</span>
        </button>))}{STARTS.filter((x) => x.id !== 'blank').map((x) => { const p = x.service ? first : undefined; return (
        <button key={x.id} type="button" aria-label={x.label} onClick={() => { onClose(); onPick(x.id); }} className="group rounded-lg border border-line bg-surface p-3 text-left shadow-card hover:border-brand">
          <span className="block h-40 overflow-hidden rounded border border-line bg-surface-sunken p-3 text-10 leading-[14px] text-ink-muted"><b className="mb-1 block text-xs text-ink">{x.title(p)}</b><span className="whitespace-pre-line">{x.body(account, p)}</span></span>
          <span className="mt-2.5 block text-sm font-medium text-ink group-hover:text-brand-link">{x.label}</span>
        </button>); })}</div>
    </Modal>
  );
}
