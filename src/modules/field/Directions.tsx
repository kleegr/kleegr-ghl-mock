/** The way to a customer, on our own map: from the visit before it that day, or from the office. The worker gets it in the team's chat. */
import { useState } from 'react';
import { Route, Send, Truck } from 'lucide-react';
import type { ID, Spot, User, Visit } from '@/types';
import { Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { startOfDay } from '@/data/hours';
import { TOWNS } from '@/data/people';
import { say } from '@/modules/office/kit';
import { sayToTeam } from '@/modules/conversations/more/inbox';
import { dayRoute, drive, km, miles, over } from '@/store/fieldMath';
import { FieldMap } from './map/FieldMap';
import { useField, type FieldData } from './useField';
import { address, clock, first, nameOf, shortDay, span } from './words';

const big = (w: string) => w[0].toUpperCase() + w.slice(1);
export interface TheWay { to?: Spot; name: string; where: string; from?: Spot; fromName: string; fromWhere: string; /** It's the visit before this one. */ before: boolean; minutes: number; miles: number; leave?: number; arrive?: number; worker?: User; visit?: Visit }
/** The next visit of a job that still comes, the last one when none does. */
export const nextOf = (d: FieldData, jobId: ID): Visit | undefined => { const l = d.visits.filter((v) => v.jobId === jobId && v.status !== 'cancelled' && v.status !== 'invalid').sort((a, b) => +new Date(a.start) - +new Date(b.start)); return l.find((v) => !over(v)) ?? l[l.length - 1]; };
export function wayTo(d: FieldData, q: { visit?: Visit; jobId?: ID }): TheWay {
  const v = q.visit ?? (q.jobId ? nextOf(d, q.jobId) : undefined), c = d.customer(q.visit?.jobId ?? q.jobId), worker = v && !over(v) ? d.user(v.userIds[0]) : undefined, a = d.account, town = TOWNS.find((t) => t[0] === a.town), office: Spot | undefined = town ? { x: town[2], y: town[3] } : d.areas[0]?.spot;
  const stops = v && worker && !v.anytime ? dayRoute(d, worker, startOfDay(+new Date(v.start))).stops : [], i = stops.findIndex((x) => x.visit.id === v?.id), stop = stops[i], before = stops[i - 1], own = i === 0 && worker ? worker.home : undefined, from = before?.contact?.spot ?? own ?? office, minutes = stop?.driveBefore ?? drive(from, c?.spot);
  const fromName = before ? nameOf(before.contact) : own && worker ? `where ${first(worker)} starts` : 'the office', fromWhere = before ? address(before.contact) : own ? '' : `${a.street}, ${a.town}`;
  return { to: c?.spot, name: nameOf(c), where: address(c), from, fromName, fromWhere, before: !!before, minutes, miles: miles(km(from, c?.spot)), worker, visit: v, ...(stop ? { arrive: +new Date(stop.visit.start), leave: stop.leave } : {}) };
}
export const wayWords = (w: TheWay) => `From ${w.fromName}${w.fromWhere ? `, ${w.fromWhere}` : ''}, to ${w.name}, ${w.where}: ${w.miles} miles, ${span(w.minutes)}${w.leave ? `. Leave by ${clock(w.leave)}` : ''}`;
/** Into the chat with that worker. Says who got it. */
export function sendWay(w: TheWay): string | undefined { if (!w.worker) return undefined; sayToTeam([w.worker.id], `${w.visit ? `${shortDay(w.visit.start)}. ` : ''}${wayWords(w)}.`); return first(w.worker); }

export function Directions({ visit, jobId, onClose }: { visit?: Visit; jobId?: ID; onClose: () => void }) {
  const d = useField(), w = wayTo(d, { visit, jobId }), color = w.worker?.avatarColor ?? '#155eef', send = () => { const who = sendWay(w); if (who) say(`Sent to ${who}`, 'It stands in the internal chat with the time to leave.'); onClose(); };
  const End = ({ dot, name, where, at }: { dot: string; name: string; where: string; at?: string }) => <p className="flex items-start gap-3"><span className="mt-1 grid h-4 w-4 shrink-0 place-items-center rounded-full border-4 bg-surface" style={{ borderColor: dot }} /><span className="min-w-0 flex-1 text-sm"><b className="block font-semibold text-ink">{name}</b><span className="text-13 text-ink-gray">{where}</span></span>{at && <span className="shrink-0 text-13 font-medium text-ink">{at}</span>}</p>;
  return (
    <Modal open onClose={onClose} title={`Directions to ${w.name}`} footer={<><Button variant="secondary" onClick={onClose}>Close</Button><Button disabled={!w.worker || !w.to} data-tour="field.directions.send" onClick={send}><Send size={15} />{w.worker ? `Send it to ${first(w.worker)}` : 'Send it to the worker'}</Button></>}>
      <div data-tour="field.directions" className="space-y-4">
        {!w.to ? <p className="rounded-md bg-warn-soft px-3 py-3 text-sm text-warn">{w.where ? 'This address isn\'t on the map yet. Check the town and the ZIP code.' : 'There\'s no address yet. Put it on the customer first.'}</p> : <>
          <p className="flex flex-wrap items-baseline gap-x-5 gap-y-1"><b className="text-2xl font-semibold text-ink">{span(w.minutes)}</b><span className="text-base text-ink-muted">{w.miles} miles</span>{w.leave && <span className="ml-auto text-sm text-ink-muted">Leave by <b className="font-semibold text-ink">{clock(w.leave)}</b></span>}</p>
          <FieldMap tour="field.directions.map" className="h-[280px] rounded-lg border border-line" homes={w.from ? [{ spot: w.from, color: '#475467', name: big(w.fromName) }] : []} pins={[{ id: 'to', spot: w.to, color, label: 'B', name: w.name }]} ways={w.from ? [{ id: 'way', color, spots: [w.from, w.to] }] : []} />
          <div><End dot="#475467" name={big(w.fromName)} where={w.before ? `The visit before. ${w.fromWhere}` : w.fromWhere || 'The start of the day'} at={w.leave ? clock(w.leave) : undefined} />
            <p className="ml-2 flex items-center border-l border-line-strong py-2 pl-5"><span className="inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-0.5 text-xs text-ink-muted"><Truck size={13} />{span(w.minutes)} · {w.miles} mi</span></p>
            <End dot={color} name={w.name} where={w.where} at={w.arrive ? clock(w.arrive) : undefined} /></div></>}
        {!w.worker && <p className="text-13 text-ink-gray">Nobody goes there yet. Choose a worker on the visit, then it can be sent.</p>}
      </div>
    </Modal>);
}
export const DirectionsButton = ({ visit, jobId }: { visit?: Visit; jobId?: ID }) => { const [open, setOpen] = useState(false); return <><button type="button" data-tour="field.directions.open" onClick={() => setOpen(true)} className="inline-flex h-8 shrink-0 items-center gap-1.5 text-13 font-medium text-brand-link hover:underline"><Route size={14} />Directions</button>{open && <Directions visit={visit} jobId={jobId} onClose={() => setOpen(false)} />}</>; };
