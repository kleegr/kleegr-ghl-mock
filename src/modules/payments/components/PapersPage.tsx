import { useMemo, useState } from 'react';
import { Archive, ArchiveRestore, Copy, FileText, Pencil, Plus, Send, Settings, Smartphone, Trash2 } from 'lucide-react';
import { Button, Tabs } from '@/components/ui/primitives';
import { useStore } from '@/store/useStore';
import type { ID, Paper } from '@/types';
import { cx } from '@/utils';
import { cash, dayTime, nameOf, paperState } from '../lib/words';
import { useKept } from '../lib/useKept';
import { archive, copyPaper, DeletePaper } from './PaperRecord';
import { CELL, Dates, Dots, Find, inside, Nothing, PageTop, Person, Pill, RoundIcon, ROW, Table, TableCard, Th, usePages, type Sort, type Span } from './parts';

const TABS: { id: Paper['status']; label: string }[] = [{ id: 'draft', label: 'Draft' }, { id: 'waiting', label: 'Waiting for others' }, { id: 'completed', label: 'Completed' }, { id: 'archived', label: 'Archived' }];
interface View { find: string; span: Span; tab: Paper['status']; sort: Sort }

export function PapersPage({ onOpen, onNew, onEdit, onSend, onPhone, onSettings }: { onSettings: () => void; onOpen: (id: ID) => void; onNew: () => void; onEdit: (id: ID) => void; onSend: (id: ID) => void; onPhone: (id: ID) => void }) {
  const papers = useStore((s) => s.papers), contacts = useStore((s) => s.contacts), [view, setView] = useKept<View>('papers', { find: '', span: { from: '', to: '' }, tab: 'waiting', sort: { key: 'changed', down: true } }), [gone, setGone] = useState<ID>();
  const fit = useMemo(() => {
    const q = view.find.trim().toLowerCase(), name = (d: Paper) => nameOf(contacts, d.contactId), key: Record<string, (d: Paper) => string | number> = { title: (d) => d.title.toLowerCase(), customer: (d) => name(d).toLowerCase(), changed: (d) => d.updatedAt, value: (d) => d.value ?? 0 }, by = key[view.sort.key];
    return papers.filter((d) => (!q || `${d.title} ${name(d)}`.toLowerCase().includes(q)) && inside(d.updatedAt, view.span)).sort((a, b) => { const x = by(a), y = by(b); return (x < y ? -1 : x > y ? 1 : 0) * (view.sort.down ? -1 : 1); });
  }, [papers, contacts, view]);
  const rows = useMemo(() => fit.filter((d) => d.status === view.tab), [fit, view.tab]), pages = usePages(rows), put = (p: Partial<View>) => { setView({ ...view, ...p }); pages.toFirst(); }, th = { sort: view.sort, onSort: (sort: Sort) => put({ sort }) }, del = papers.find((d) => d.id === gone);
  return (
    <div className="space-y-5 p-4 md:p-6" data-tour="documents.page">
      <PageTop title="Documents & Contracts" line="Manage and oversee all documents & contracts created for your business."><Button variant="secondary" size="lg" onClick={onSettings}><Settings size={17} />Settings</Button><Button size="lg" className="px-9" onClick={onNew} data-tour="payments.createDocument"><Plus size={17} />New</Button></PageTop>
      <div className="flex flex-wrap items-center justify-between gap-3"><Dates value={view.span} onChange={(span) => put({ span })} /><Find value={view.find} onChange={(find) => put({ find })} label="Search documents" /></div>
      <Tabs tabs={TABS.map((t) => ({ ...t, count: fit.filter((d) => d.status === t.id).length }))} active={view.tab} onChange={(tab) => put({ tab: tab as Paper['status'] })} />
      <TableCard bare data-tour="payments.documentList">
        <Table>
          <thead><tr><Th by="title" {...th}>Title</Th><Th>Status</Th><Th by="customer" {...th} className="hidden sm:table-cell">Customer</Th><Th by="changed" {...th} className="hidden md:table-cell">Date modified</Th><Th by="value" {...th}>Value</Th><Th className="w-12" /></tr></thead>
          <tbody>
            {!rows.length && <Nothing cols={6} title="No data found" line={view.find || view.span.from || view.span.to ? 'Nothing fits this search.' : view.tab === 'draft' ? 'Press New to write one.' : undefined} />}
            {pages.shown.map((d, i) => (
              <tr key={d.id} data-id={d.id} data-tour="payments.documentRow" onClick={() => onOpen(d.id)} className={ROW}>
                <td className={cx(CELL, 'w-[38%] max-w-0')}><span className="flex min-w-0 items-center gap-3"><RoundIcon icon={FileText} /><span className="min-w-0"><button type="button" className="block max-w-full truncate text-left text-sm font-medium text-ink">{d.title}</button><span className="block text-xs text-ink-gray sm:hidden">{nameOf(contacts, d.contactId)}</span></span></span></td>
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
      {del && <DeletePaper paper={del} onNo={() => setGone(undefined)} onDone={() => setGone(undefined)} />}
    </div>
  );
}
