/** The same opportunities as a table: head 40 high, rows 43, pages at the foot. */
import { useState } from 'react';
import { ArrowDown, ArrowUp, ChevronDown, ChevronsUpDown } from 'lucide-react';
import type { ID, Opportunity, Pipeline } from '@/types';
import { useStore } from '@/store/useStore';
import { Avatar } from '@/components/ui/primitives';
import { clock, dayYear } from '@/components/talk/channels';
import { cx, fullName, money } from '@/utils';
import type { Sort, SortBy } from '@/store/cards';
import { labelsOn, type Facts } from '@/store/cardRules';
import { closeOf, slippedBy } from '@/store/closes';
import { ownerOf } from '../deals';
import { Label } from './Label';

const HEADS: [string, number, SortBy?][] = [['Opportunity name', 260, 'name'], ['Smart tags', 180], ['Contact', 190], ['Stage', 150], ['Value', 126, 'value'], ['Status', 110], ['Opportunity owner', 170], ['Tags', 170], ['Created on', 126, 'created'], ['Expected close date', 170, 'close'], ['Updated on', 126, 'updated']];
const PILL: Record<Opportunity['status'], string> = { open: 'bg-[#f8f9fc] text-[#363f72]', won: 'bg-[#ecfdf3] text-[#027a48]', lost: 'bg-[#fef3f2] text-[#b42318]', abandoned: 'bg-[#f2f4f7] text-[#344054]' };

export function DealTable({ pipeline, deals, facts, chosen, setChosen, sort, onSort, onOpen, onContact }: {
  pipeline: Pipeline; deals: Opportunity[]; facts: Facts; chosen: ID[]; setChosen: (ids: ID[]) => void; sort: Sort; onSort: (s: Sort) => void; onOpen: (id: ID) => void; onContact: (id: ID) => void;
}) {
  const users = useStore((s) => s.users);
  const [size, setSize] = useState(20);
  const [wanted, setWanted] = useState(1);
  const pages = Math.max(1, Math.ceil(deals.length / size)), page = Math.min(wanted, pages);
  const rows = deals.slice((page - 1) * size, page * size);
  const all = rows.length > 0 && rows.every((o) => chosen.includes(o.id));
  const cell = 'h-[43px] truncate border-b border-r border-[#f0f1f3] px-3 last:border-r-0';
  const when = (iso: string) => <span className="block text-13 leading-[18px]">{dayYear(iso)}<span className="block">{clock(iso)}</span></span>;
  return (
    <div data-tour="opportunities.list" className="flex h-full min-h-0 flex-col px-6 pb-2">
      <div className="min-h-0 flex-1 overflow-auto rounded-lg border border-line">
        <table className="w-max min-w-full table-fixed border-separate border-spacing-0 text-sm text-ink-strong">
          <colgroup><col style={{ width: 38 }} />{HEADS.map(([h, w]) => <col key={h} style={{ width: w }} />)}</colgroup>
          <thead><tr>
            <th className="sticky top-0 z-10 h-[41px] border-b border-[#f0f1f3] bg-surface-sunken pl-2.5 text-left"><input type="checkbox" className="tick block" aria-label="Choose all on this page" checked={all} onChange={() => setChosen(all ? [] : rows.map((o) => o.id))} /></th>
            {HEADS.map(([h, , by]) => <th key={h} className="sticky top-0 z-10 h-[41px] border-b border-r border-[#f0f1f3] bg-surface-sunken px-3 text-left text-13 font-bold text-ink-muted last:border-r-0">{by ? <button onClick={() => onSort({ by, up: sort.by === by && !sort.up })} className="flex w-full items-center justify-between gap-1"><span className="truncate">{h}</span>{sort.by !== by ? <ChevronsUpDown size={13} className="text-ink-gray" /> : sort.up ? <ArrowUp size={13} className="text-brand" /> : <ArrowDown size={13} className="text-brand" />}</button> : <span className="block truncate">{h}</span>}</th>)}
          </tr></thead>
          <tbody>
            {rows.map((o) => {
              const c = facts.contact(o.contactId);
              return (
                <tr key={o.id} data-id={o.id} onClick={() => onOpen(o.id)} className={cx('cursor-pointer', chosen.includes(o.id) ? 'bg-[#f5f8ff]' : 'hover:bg-surface-sunken')}>
                  <td className="border-b border-[#f0f1f3] pl-2.5"><input type="checkbox" className="tick block" aria-label={`Choose ${o.name}`} checked={chosen.includes(o.id)} onClick={(e) => e.stopPropagation()} onChange={() => setChosen(chosen.includes(o.id) ? chosen.filter((x) => x !== o.id) : [...chosen, o.id])} /></td>
                  <td className={cx(cell, 'text-ink')}>{o.name}</td>
                  <td className={cell}><span className="flex gap-1.5 overflow-hidden">{labelsOn(o, facts).map((t) => <Label key={t.id} tag={t} deal={o} className="shrink-0" />)}</span></td>
                  <td className={cell}>{c && <button onClick={(e) => { e.stopPropagation(); onContact(c.id); }} className="flex max-w-full items-center gap-1.5 hover:text-brand"><Avatar name={fullName(c)} size="xs" className="!h-[29px] !w-[29px] shrink-0 !text-11" /><span className="truncate">{fullName(c)}</span></button>}</td>
                  <td className={cell}>{pipeline.stages.find((x) => x.id === o.stageId)?.name}</td>
                  <td className={cell}>{money(o.monetaryValue)}</td>
                  <td className={cell}><span className={cx('rounded-full px-2 py-0.5 text-13 font-medium', PILL[o.status])}>{o.status}</span></td>
                  <td className={cell}>{ownerOf(o, users)?.name}</td>
                  <td className={cell}>{facts.tagsOf(o).map((x) => <span key={x} className="mr-1 rounded-full bg-[#f2f4f7] px-2 py-0.5 text-13">{x}</span>)}</td>
                  <td className={cell}>{when(o.createdAt)}</td>
                  <td className={cx(cell, slippedBy(o) > 0 && 'font-medium text-bad')}>{o.status === 'open' && closeOf(o) ? dayYear(closeOf(o)!) : ''}</td>
                  <td className={cell}>{when(o.updatedAt)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {deals.length === 0 && <p className="py-16 text-center text-sm text-ink-gray">No opportunity fits. Take a filter off or search for something else.</p>}
      </div>
      <div className="flex h-14 shrink-0 items-center gap-3 text-sm text-ink-strong">
        <span className="mr-auto pl-2">Page {page} of {pages}</span>
        <span className="relative inline-flex items-center rounded border border-line"><select aria-label="Rows on a page" value={size} onChange={(e) => setSize(Number(e.target.value))} className="h-8 cursor-pointer appearance-none bg-transparent pl-3 pr-8 outline-none">{[10, 20, 50].map((n) => <option key={n}>{n}</option>)}</select><ChevronDown size={14} className="pointer-events-none absolute right-2.5" /></span>
        <button disabled={page < 2} onClick={() => setWanted(page - 1)} className="h-8 px-2 disabled:text-ink-subtle">Previous</button>
        <span className="grid h-8 min-w-8 place-items-center rounded border border-brand text-brand">{page}</span>
        <button disabled={page >= pages} onClick={() => setWanted(page + 1)} className="h-8 px-2 disabled:text-ink-subtle">Next</button>
      </div>
    </div>
  );
}
