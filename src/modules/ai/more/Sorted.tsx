/** The office's agents in the order one wants them. */
import { ArrowDownUp, Check } from 'lucide-react';
import type { OfficeAgent } from '@/types';
import { Menu } from '../parts';

export type Order = 'updated' | 'name' | 'on';
const ORDER: [Order, string][] = [['updated', 'Recently updated'], ['name', 'A to Z'], ['on', 'The ones that are on']];
/** Touched last: changed, switched, or it worked. */
const touched = (a: OfficeAgent) => Math.max(+new Date(a.updatedAt ?? 0), +new Date(a.runs[0]?.at ?? 0));
export const sorted = (l: OfficeAgent[], by: Order): OfficeAgent[] => [...l].sort((a, b) => (by === 'name' ? a.name.localeCompare(b.name) : (by === 'on' ? +b.on - +a.on : 0) || touched(b) - touched(a)));
export const SortBy = ({ now, set }: { now: Order; set: (o: Order) => void }) => <div className="px-3 pt-2.5" data-tour="office.sort"><Menu label="Sort by" className="inline-flex h-7 items-center gap-1.5 rounded-full border border-line px-2.5 text-xs font-medium text-ink-strong hover:bg-surface-sunken" face={<><ArrowDownUp size={13} />{ORDER.find(([k]) => k === now)![1]}</>}>{(close) => ORDER.map(([k, w]) => <button key={k} type="button" onClick={() => { set(k); close(); }} className="flex w-full items-center justify-between px-3.5 py-2 text-left text-sm text-ink hover:bg-surface-sunken">{w}{k === now && <Check size={14} className="text-brand" />}</button>)}</Menu></div>;
