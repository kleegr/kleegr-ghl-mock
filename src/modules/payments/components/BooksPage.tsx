import { useState } from 'react';
import { BookOpenCheck, Check } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { paymentsOf } from '@/store/money';
import { useStore } from '@/store/useStore';
import type { ID, Invoice } from '@/types';
import { cx } from '@/utils';
import { BOOKS } from '../lib/billing';
import { cash, day, nameOf } from '../lib/words';
import { Box, CELL, Nothing, PageTop, Person, Pill, RoundIcon, ROW, Sure, Table, TableCard, Th, usePages } from './parts';

const last = (v: Invoice, since: string) => [v.sentAt ?? v.issuedAt, ...paymentsOf(v).map((p) => p.at), since].sort().slice(-1)[0];

/** Invoices and payments go over to the program for the books by themselves; the drafts stay here. */
export function BooksPage({ onOpen }: { onOpen: (id: ID) => void }) {
  const account = useStore((s) => s.account), set = useStore((s) => s.setAccount), invoices = useStore((s) => s.invoices), contacts = useStore((s) => s.contacts), toast = useStore((s) => s.pushToast), books = account.billing?.books, [pick, setPick] = useState(BOOKS[0]), [stop, setStop] = useState(false);
  const rows = [...invoices].sort((a, b) => +new Date(b.issuedAt) - +new Date(a.issuedAt)), over = invoices.filter((v) => v.status !== 'draft'), pages = usePages(rows), put = (to?: string) => set({ billing: { ...account.billing, books: to ? { to, since: new Date().toISOString() } : undefined } });
  return (
    <div className="space-y-6 p-4 md:p-6">
      <PageTop title="Accounting Sync" line="Make your invoices here, and your books get them by themselves">{books && <Button variant="secondary" onClick={() => setStop(true)} data-tour="payments.booksStop">Disconnect</Button>}</PageTop>
      {!books ? (
        <Box title="Where are your books?" className="max-w-2xl">
          <div role="radiogroup" aria-label="The program for your books" className="grid gap-3 sm:grid-cols-3">{BOOKS.map((b) => <button key={b} type="button" role="radio" aria-checked={pick === b} onClick={() => setPick(b)} className={cx('flex h-20 items-center justify-center gap-2 rounded-lg border text-base font-semibold', pick === b ? 'border-[#2970ff] bg-[#f5f8ff] text-brand-link' : 'border-line-strong text-ink-strong hover:bg-surface-sunken')}>{pick === b && <Check size={18} />}{b}</button>)}</div>
          <p className="mt-4 text-sm text-ink-muted">Every invoice you send goes over to {pick} by itself{pick === 'QuickBooks' ? ', and so does what gets paid on it here' : pick === 'Xero' ? ', and your customers come in from there' : '. That it got paid, you mark in Wave yourself'}. Drafts stay here until you send them.</p>
          <Button size="lg" className="mt-5" data-tour="payments.booksStart" onClick={() => { put(pick); toast({ title: `${pick} is connected`, description: `${over.length} invoices went over`, variant: 'success' }); }}>Connect {pick}</Button>
        </Box>
      ) : (
        <>
          <Box className="flex items-center gap-4"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-good-soft text-good"><BookOpenCheck size={21} /></span><div><p className="text-base font-semibold text-ink">Connected to {books.to}</p><p className="text-sm text-ink-muted">Since {day(books.since)}. {over.length} invoices are over there, {cash(over.reduce((t, v) => t + v.total, 0))}. {invoices.length - over.length} draft{invoices.length - over.length === 1 ? ' stays' : 's stay'} here.</p></div></Box>
          <TableCard bare data-tour="payments.booksList">
            <Table>
              <thead><tr><Th>Invoice name</Th><Th className="hidden md:table-cell">Invoice number</Th><Th className="hidden sm:table-cell">Customer</Th><Th>Amount</Th><Th>In {books.to}</Th></tr></thead>
              <tbody>
                {!rows.length && <Nothing cols={5} title="No data found" />}
                {pages.shown.map((v) => <tr key={v.id} data-id={v.id} onClick={() => onOpen(v.id)} className={ROW}><td className={cx(CELL, 'w-[34%] max-w-0')}><span className="flex min-w-0 items-center gap-3"><RoundIcon /><button type="button" className="truncate text-left text-sm font-medium text-ink">{v.name}</button></span></td><td className={cx(CELL, 'hidden text-ink-muted md:table-cell')}>{v.number}</td><td className={cx(CELL, 'hidden sm:table-cell')}><Person name={nameOf(contacts, v.contactId)} /></td><td className={cx(CELL, 'font-medium text-ink')}>{cash(v.total)}</td><td className={CELL}>{v.status === 'draft' ? <Pill state={{ text: 'When it\'s sent', tone: 'gray' }} /> : <span className="flex items-center gap-2 whitespace-nowrap"><Pill state={{ text: v.status === 'paid' && books.to !== 'Wave' ? 'Invoice and payment' : 'Invoice', tone: 'green' }} /><span className="hidden text-xs text-ink-gray lg:inline">{day(last(v, books.since))}</span></span>}</td></tr>)}
              </tbody>
            </Table>
            {pages.foot}
          </TableCard>
        </>
      )}
      {stop && books && <Sure title={`Disconnect ${books.to}?`} yes="Disconnect" onNo={() => setStop(false)} onYes={() => { put(); setStop(false); }}>New invoices don't go over any more. What's in {books.to} already stays there.</Sure>}
    </div>
  );
}
