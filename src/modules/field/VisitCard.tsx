import { ExternalLink, MapPin, Pencil, User as Person, Users, Wrench, X } from 'lucide-react';
import type { ID } from '@/types';
import { useGo } from '@/components/shell/useGo';
import { Button } from '@/components/ui/primitives';
import { Face } from './bits';
import { DirectionsButton } from './Directions';
import { NEXT, Status } from './Status';
import { act, useField } from './useField';
import { leaves, windowOf } from './visit';
import { homeOf } from './ways';
import { address, between, clock, hours, longDay, nameOf, span } from './words';

/** The small card beside a visit on the board. */
export function VisitCard({ id, onClose, onOpen }: { id: ID; onClose: () => void; onOpen: (edit?: boolean) => void }) {
  const d = useField(), go = useGo(), v = d.visit(id), job = d.job(v?.jobId), c = d.customer(v?.jobId); if (!v) return null;
  const way = leaves(d, v), long = between(v.start, v.end), win = windowOf(d, v), next = NEXT[v.status], link = 'min-w-0 truncate text-left text-sm font-medium text-brand hover:underline';
  return (
    <div className="animate-pop w-[380px] max-w-full rounded-xl border border-line bg-surface shadow-[0_20px_24px_-4px_rgb(16_24_40/0.14),0_8px_8px_-4px_rgb(16_24_40/0.06)]" data-card data-tour="field.visitCard">
      <div className="flex items-center gap-1 border-b border-line px-4 py-3">
        <h3 className="min-w-0 flex-1 truncate text-base font-semibold text-ink">{v.title}</h3>
        {([['Open', ExternalLink, () => onOpen(), 'field.visitCard.open'], ['Change', Pencil, () => onOpen(true), 'field.visitCard.edit'], ['Close', X, onClose, 'field.visitCard.close']] as const).map(([l, Icon, on, t]) => <button key={l} type="button" aria-label={l} title={l} data-tour={t} onClick={on} className="grid h-8 w-8 place-items-center rounded-md text-ink-strong hover:bg-surface-sunken"><Icon size={16} /></button>)}
      </div>
      <div className="space-y-2.5 px-4 py-3.5">
        <p className="flex items-center gap-2.5"><Person size={16} className="shrink-0 text-ink-gray" /><button type="button" className={link} onClick={() => c && go('/contacts', ['contact', c.id])}>{nameOf(c)}</button></p>
        <p className="flex items-center gap-2.5"><Wrench size={16} className="shrink-0 text-ink-gray" /><button type="button" className={link} data-tour="field.visitCard.job" onClick={() => job && go(...homeOf(job))}>{job?.number}</button></p>
        <p className="flex items-center gap-2.5"><MapPin size={16} className="shrink-0 text-ink-gray" /><span className="min-w-0 truncate text-sm font-medium text-ink">{address(c) || 'No address yet'}</span><span className="ml-auto shrink-0"><DirectionsButton visit={v} /></span></p>
        <p className="flex items-center gap-2.5"><Users size={16} className="shrink-0 text-ink-gray" />{v.userIds.length ? v.userIds.map((u) => <span key={u} className="inline-flex items-center gap-1.5 text-sm text-ink"><Face user={d.user(u)} size={20} />{d.user(u)?.name}</span>) : <span className="text-sm text-warn">Nobody yet</span>}</p>
      </div>
      <div className="border-t border-line px-4 py-3.5">
        <p className="flex items-baseline justify-between gap-3"><b className="text-base font-semibold text-ink">{v.anytime ? 'Any time' : hours(v.start, v.end)}</b><span className="text-13 text-ink-muted">{longDay(v.start)}</span></p>
        {way && !v.anytime && <><span className="mt-2.5 flex h-1.5 gap-0.5 overflow-hidden rounded-full"><i className="bg-brand" style={{ flex: way.drive }} /><i className="bg-[#84adff]" style={{ flex: long }} /></span><p className="mt-2 flex gap-4 text-xs text-ink-muted"><span>{span(way.drive)} drive</span><span>{span(long)} visit</span></p>
          <div className="mt-3 grid grid-cols-2 gap-2">{([['Start by', clock(way.leave)], ...(win ? [['Arrival window', hours(...win)]] : [])] as [string, string][]).map(([a, b]) => <div key={a} className="rounded-lg border border-line px-3 py-2"><span className="block text-xs text-ink-gray">{a}</span><b className="text-sm font-semibold text-ink">{b}</b></div>)}</div></>}
      </div>
      <div className="flex items-center gap-2 border-t border-line px-4 py-3"><span className="text-sm text-ink-muted">Status:</span><Status visit={v} look="pill" />{next && v.userIds.length > 0 && <Button size="sm" className="ml-auto" data-tour="field.visitCard.next" onClick={() => act().setVisitStatus(v.id, next.to)}>{next.say}</Button>}</div>
    </div>
  );
}
