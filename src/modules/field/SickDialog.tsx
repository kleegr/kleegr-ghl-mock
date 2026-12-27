import { useMemo, useState } from 'react';
import { ArrowRight, Check, UserX } from 'lucide-react';
import type { ID } from '@/types';
import { dayKey } from '@/data/hours';
import { coverFor, visitsOn } from '@/store/fieldMath';
import { Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { Face, Tick } from './bits';
import { act, useField, type FieldData } from './useField';
import { clock, first, list, longDay, many, nameOf, shortDay } from './words';

/** Each of his visits, whose it is, and who can take it. */
export const rowsOf = (d: FieldData, plan: ReturnType<typeof coverFor>) => plan.map((p) => ({ ...p, v: d.visit(p.visitId)!, c: d.customer(d.visit(p.visitId)?.jobId), to: d.user(p.slot?.userId) }));
/** One of his visits, and who can take it. `was`: when it stood there before it was handed over. */
const weekday = (t: number) => new Date(t).toLocaleDateString('en-US', { weekday: 'short' });
export const Row = ({ r, was = r.v.start, done, short }: { r: ReturnType<typeof rowsOf>[number]; was?: string; done?: boolean; /** only the hours, for the empty screen */ short?: boolean }) => (
  <div data-id={r.visitId} data-cover className="grid grid-cols-[1fr_16px_1fr] items-center gap-3 rounded-lg border border-line px-3 py-2.5">
    <span className="min-w-0"><b className="block truncate text-sm font-semibold text-ink">{nameOf(r.c)}</b><span className="block truncate text-xs text-ink-gray">{clock(was)}{short ? '' : ` · ${r.v.title}`}</span></span>{done && r.slot ? <Check size={16} strokeWidth={3} className="text-good" /> : <ArrowRight size={15} className="text-ink-subtle" />}
    {r.slot ? <span className="flex min-w-0 items-center gap-2"><Face user={r.to} size={short ? 28 : 24} /><span className="min-w-0"><b className="block truncate text-sm font-semibold text-ink">{r.to?.name}</b><span className={`block truncate text-xs ${r.slot.start === +new Date(was) ? 'text-good' : 'text-warn'}`}>{short && r.slot.start === +new Date(was) ? 'Same time' : <>{r.sameDay ? '' : short ? `${weekday(r.slot.start)} ` : `${shortDay(r.slot.start)}, `}{clock(r.slot.start)}{r.slot.start === +new Date(was) ? ', same time' : ''}</>}</span></span></span> : <span className="text-sm text-bad">Nobody is free. Stays open.</span>}
  </div>);

/** Somebody isn't coming that day. First it shows who takes what and how many customers get a text, then one press does it all. */
export function SickDialog({ userId, day, onClose, onDone }: { userId: ID; day: number; onClose: () => void; onDone: (words: string) => void }) {
  const d = useField(), u = d.user(userId), [tell, setTell] = useState(true), plan = useMemo(() => coverFor(d, userId, day), [d, userId, day]);
  if (!u) return null;
  const rows = rowsOf(d, plan), other = rows.filter((r) => r.slot && r.slot.start !== +new Date(r.v.start)), texts = other.filter((r) => r.c && !r.c.dnd), left = rows.filter((r) => !r.slot), here = visitsOn(d, day, userId).length - rows.length;
  const run = () => {
    act().coverDay(userId, day, { tell });
    const names = [...new Set(rows.filter((r) => r.to).map((r) => first(r.to)))]; onClose();
    onDone(!rows.length ? `${first(u)} is off on ${shortDay(day)}.` : `${first(u)}'s day is covered${names.length ? ` by ${list(names)}` : ''}.${tell && texts.length ? ` ${many(texts.length, 'customer')} got a text.` : ''}${left.length ? ` ${many(left.length, 'visit')} still ${left.length > 1 ? 'need' : 'needs'} somebody.` : ''}`);
  };
  return (
    <Modal open onClose={onClose} title={`${first(u)} isn't coming`} footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button data-tour="field.sick.yes" onClick={run}>{rows.length ? `Hand over ${many(rows.length, 'visit')}` : 'Take the day off'}</Button></>}>
      <p className="mb-4 flex items-center gap-2 text-sm text-ink-muted"><UserX size={16} />{longDay(day)}. {rows.length ? 'This is who can take it, with the shortest drive:' : 'Nothing has to be handed over.'}</p>
      <div className="space-y-2">{rows.map((r) => <Row key={r.visitId} r={r} />)}</div>
      {here > 0 && <p className="mt-3 text-13 text-ink-gray">{many(here, 'visit')} that {here > 1 ? 'are' : 'is'} done or under way {here > 1 ? 'stay' : 'stays'} with {first(u)}.</p>}
      {other.length > 0 && <Tick className="mt-4" on={tell} onChange={setTell} tour="field.sick.tell">Text the {texts.length === 1 ? 'customer' : `${texts.length} customers`} whose time changes{texts.length === 1 ? `: ${nameOf(texts[0].c)}` : ''}</Tick>}
      {rows.length > 0 && !other.length && !left.length && <p className="mt-3 text-13 text-good">Everybody keeps the same time, so nobody has to be told.</p>}
    </Modal>
  );
}
/** He's coming after all: the day is open again. */
export const backAgain = (userId: ID, day: number) => { const u = act().users.find((x) => x.id === userId); act().updateStaff(userId, { daysOff: (u?.daysOff ?? []).filter((k) => k !== dayKey(day)) }); };
