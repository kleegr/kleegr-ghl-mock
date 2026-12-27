/** Emails > Campaigns has four kinds at its left: the ones he sends himself, the ones his automations send, the ones to customers he ticked in a list, and rows of emails. */
import type { ReactNode } from 'react';
import { ListChecks, Mail, Repeat2, Send, Zap } from 'lucide-react';
import type { Workflow } from '@/types';
import { useStore } from '@/store/useStore';
import { allSteps } from '@/data/rules';
import { roll } from '@/data/rand';
import { useDone } from '@/components/BulkLog';
import { useGo } from '@/components/shell/useGo';
import { cx } from '@/utils';
import { dayTime, Pill, Table } from '../../office/kit';

export type MailWay = 'mail' | 'flow' | 'many' | 'row';
export const WAYS: [MailWay, string, typeof Mail][] = [['mail', 'Email', Mail], ['flow', 'Workflow', Zap], ['many', 'Bulk action', ListChecks], ['row', 'Email sequences', Repeat2]];
export interface Sent { id: string; name: string; at: string; n: number; open: number; click: number; on: boolean }

/** The automations that write an email, and what came of it: everybody who went through got it. */
export const flowMails = (l: Workflow[], days = 365): Sent[] => l.filter((w) => allSteps(w.steps).some((s) => s.kind === 'email')).map((w) => ({ id: w.id, name: w.name, at: new Date(Date.now() - (0.2 + roll(`${w.id}at`) * 4) * 864e5).toISOString(), n: Math.round(w.enrolled * Math.min(1, days / 365)), open: 0.52 + roll(`${w.id}o`) * 0.2, click: 0.14 + roll(`${w.id}c`) * 0.12, on: w.status === 'published' }));
/** Emails to the customers he ticked in Contacts. */
export function useManyMails(days = 365): Sent[] { const l = useDone((s) => s.list); return l.filter((d) => /e-?mail/i.test(d.what) && Date.now() - +new Date(d.at) < days * 864e5).map((d) => ({ id: `bulk_${d.id}`, name: d.label, at: d.at, n: d.count, open: 0.4, click: 0.1, on: true })); }
/** How many emails the rows of emails sent so far. */
export function useRowMails(): number { const l = useStore((s) => s.sequences); return l.reduce((n, q) => n + q.people.reduce((k, p) => k + q.steps.slice(0, p.done).filter((s) => s.by === 'email').length, 0), 0); }

export const Kinds = ({ at, set, children }: { at: MailWay; set: (w: MailWay) => void; children: ReactNode }) => (
  <div className="flex flex-wrap items-start gap-3"><div role="group" aria-label="Kinds of campaigns" className="flex w-[186px] shrink-0 flex-col gap-1 max-[900px]:w-full max-[900px]:flex-row max-[900px]:flex-wrap">{WAYS.map(([k, v, I]) => <button key={k} type="button" aria-pressed={at === k} onClick={() => set(k)} className={cx('flex min-h-[38px] items-center gap-2 rounded-md px-3 text-left text-sm font-medium', at === k ? 'bg-surface text-brand-link shadow-xs' : 'text-ink-strong hover:bg-surface-hover')}><I size={16} />{v}</button>)}</div>
    <section className="min-w-[320px] flex-1 rounded-lg border border-line bg-surface p-4">{children}</section></div>
);
/** Nothing there yet, the way the real pages say it. */
export const NoMail = ({ title, line, children }: { title: string; line: string; children?: ReactNode }) => <div className="flex flex-col items-center px-6 py-16 text-center"><span className="mb-5 grid h-24 w-40 place-items-center rounded-[48px] bg-surface-sunken text-ink-gray"><Send size={42} strokeWidth={1.4} /></span><p className="text-base font-semibold text-ink">{title}</p><p className="mb-5 mt-1.5 max-w-[430px] text-sm text-ink-muted">{line}</p>{children}</div>;

const pc = (x: number) => `${Math.round(x * 100)}%`;
/** What the automations sent, or what went to ticked customers. */
export function SentList({ rows, type, none }: { rows: Sent[]; type: string; none: ReactNode }) {
  const go = useGo(), flow = type === 'Workflow';
  return !rows.length ? <>{none}</> : <Table rows={rows} onRow={(x) => (flow ? go(`/automations/workflow/${x.id}`) : go('/contacts?tab=bulk-actions'))} cols={[{ head: 'Title', wide: true, cell: (x) => <span className="flex flex-wrap items-center gap-2"><span className="text-ink-strong">{x.name}</span>{!x.on && <Pill>Draft</Pill>}</span> }, { head: 'Execution date', cell: (x) => <span className="whitespace-nowrap text-ink-muted">{dayTime(x.at)}</span>, hide: 'sm' }, { head: 'Delivered', right: true, cell: (x) => x.n.toLocaleString('en-US') }, { head: 'Open rate', right: true, cell: (x) => pc(x.open), hide: 'sm' }, { head: 'Click rate', right: true, cell: (x) => pc(x.click), hide: 'md' }, { head: 'Type', cell: () => <span className="text-ink-muted">{type}</span>, hide: 'md' }]} />;
}
