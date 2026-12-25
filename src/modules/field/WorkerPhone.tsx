import { useState } from 'react';
import { BatteryFull, Check, ChevronLeft, ChevronRight, MapPin, Phone, Play, Signal, Square, StickyNote } from 'lucide-react';
import type { ID, Visit } from '@/types';
import { MIN } from '@/data/hours';
import { visitsOn } from '@/store/fieldMath';
import { wordOf } from '@/store/fieldRules';
import { cx } from '@/utils';
import { Choose, Dot, Face } from './bits';
import { FieldMap } from './map/FieldMap';
import { NEXT } from './Status';
import { act, useField, useNow } from './useField';
import { leaves, over } from './visit';
import { Ticks } from './Ticks';
import { address, clock, DOT, hours, longDay, many, nameOf, span } from './words';

/** What one worker has in the pocket: today's visits, one after the other, and one big button. No prices. Every press counts on the board at once. */
export function WorkerPhone({ userId, day, onWorker, onVisit, at, high = 720 }: { userId: ID; day: number; onWorker?: (id: ID) => void; onVisit?: (id: ID) => void; /** opens with this visit on it */ at?: ID; high?: number }) {
  const d = useField(), now = useNow(15_000), u = d.user(userId) ?? d.crew[0], [open, setOpen] = useState<ID | null>(at ?? null), all = u ? visitsOn(d, day, u.id) : [], next = all.find((v) => v.status === 'onway' || v.status === 'checkedin') ?? all.find((v) => v.status === 'pending'), v = all.find((x) => x.id === open);
  const show = (id: ID) => { setOpen(id); onVisit?.(id); };
  return (
    <div className="flex min-h-0 flex-col items-center gap-3" data-tour="field.phone">
      {onWorker && d.crew.length > 1 && <Choose label="Whose phone" value={u?.id ?? ''} onChange={(id) => { setOpen(null); onWorker(id); }} options={d.crew.map((x) => ({ value: x.id, label: `${x.name}'s phone` }))} />}
      <div className="flex min-h-0 w-[340px] max-w-full flex-1 flex-col overflow-hidden rounded-[38px] border-[8px] border-[#101828] bg-surface shadow-pop" style={{ maxHeight: high }}>
        <div data-top className="flex h-9 shrink-0 items-center justify-between px-6 text-xs font-semibold text-ink"><span>{clock(now)}</span><i className="h-4 w-20 rounded-full bg-[#101828]" /><span className="flex items-center gap-1"><Signal size={13} /><BatteryFull size={16} /></span></div>
        {!u ? <p className="p-6 text-center text-sm text-ink-gray">Nobody stands on the field schedule yet.</p> : v ? <OneVisit v={v} onBack={() => setOpen(null)} now={now} /> : (
          <div className="min-h-0 flex-1 overflow-y-auto bg-surface-sunken pb-5">
            <div className="flex items-center gap-3 bg-surface px-4 pb-4 pt-2"><Face user={u} size={36} /><span className="min-w-0 flex-1"><b className="block truncate text-lg font-semibold leading-6 text-ink">My jobs</b><span className="block text-13 text-ink-gray">{longDay(day).replace(/, \d{4}$/, '')} · {many(all.length, 'visit')}</span></span></div>
            {next && <><p className="px-4 pb-1.5 pt-4 text-13 font-semibold text-ink-gray">{next.status === 'pending' ? 'Next' : 'Now'}</p><NextStop v={next} onOpen={() => show(next.id)} /></>}
            {!all.length && <p className="px-6 py-16 text-center text-sm text-ink-gray">No visits that day.</p>}
            {all.length > 0 && !next && <p className="mx-4 mt-4 rounded-xl bg-good-soft px-4 py-4 text-center text-sm font-medium text-good">All done for the day.</p>}
            {all.length > 0 && <><p className="px-4 pb-1.5 pt-4 text-13 font-semibold text-ink-gray">The whole day</p><div className="mx-3 overflow-hidden rounded-xl border border-line bg-surface">{all.map((x, i) => (
              <button key={x.id} type="button" data-tour="field.phone.stop" onClick={() => show(x.id)} className="flex min-h-[58px] w-full items-center gap-3 border-b border-line px-3 py-2 text-left last:border-b-0 active:bg-surface-sunken">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-13 font-semibold text-white" style={{ background: over(x) ? '#98a2b3' : u.avatarColor }}>{x.status === 'completed' ? <Check size={15} /> : i + 1}</span>
                <span className="min-w-0 flex-1"><b className="block truncate text-sm font-semibold text-ink">{nameOf(d.customer(x.jobId))}</b><span className="block truncate text-xs text-ink-gray">{x.anytime ? 'Any time' : clock(x.start)} · {x.title}</span></span>
                <span className="flex items-center gap-1.5 text-xs text-ink-muted"><Dot color={DOT[x.status]} />{wordOf(d.rules, x)}</span><ChevronRight size={15} className="text-ink-subtle" />
              </button>))}</div></>}
          </div>)}
      </div>
    </div>
  );
}

/** The worker's one big button: on my way, check in, done. */
export function BigButton({ v }: { v: Visit }) {
  const { rules } = useField(), next = NEXT[v.status], left = v.checklist.filter((c) => c.must && !c.done), [asked, setAsked] = useState(false);
  if (!next) return null;
  const stuck = rules.mustFirst && next.to === 'completed' && left.length > 0;
  return <><button type="button" data-tour="field.phone.next" onClick={() => { if (stuck) { setAsked(true); return; } act().setVisitStatus(v.id, next.to); setAsked(false); }} className={cx('h-12 w-full rounded-xl text-base font-semibold text-white', next.to === 'completed' ? 'bg-[#079455]' : 'bg-brand')}>{next.say}</button>{asked && stuck && <p className="mt-2 text-center text-13 text-warn">First {left[0].kind && left[0].kind !== 'check' ? 'fill in' : 'tick'} “{left[0].title}”.</p>}</>;
}

export function NextStop({ v, onOpen }: { v: Visit; onOpen: () => void }) {
  const d = useField(), c = d.customer(v.jobId), way = leaves(d, v), u = d.user(v.userIds[0]);
  return (
    <div className="mx-3 overflow-hidden rounded-xl border border-line bg-surface shadow-card">
      {c?.spot && <FieldMap className="h-[116px]" pins={[{ id: v.id, spot: c.spot, color: u?.avatarColor ?? '#155eef', name: nameOf(c) }]} />}
      <button type="button" onClick={onOpen} className="block w-full px-4 pb-2 pt-3 text-left"><b className="block text-base font-semibold text-ink">{nameOf(c)}</b><span className="mt-0.5 flex items-center gap-1.5 text-13 text-ink-muted"><MapPin size={13} className="shrink-0" />{address(c) || 'No address yet'}</span><span className="mt-1 block text-13 text-ink">{v.anytime ? 'Any time' : hours(v.start, v.end)} · {v.title}</span>{way && v.status === 'pending' && !v.anytime && <span className="mt-0.5 block text-xs text-ink-gray">Leave by {clock(way.leave)}, {span(way.drive)} drive</span>}</button>
      <div className="px-4 pb-4 pt-1"><BigButton v={v} /></div>
    </div>
  );
}

function OneVisit({ v, onBack, now }: { v: Visit; onBack: () => void; now: number }) {
  const d = useField(), c = d.customer(v.jobId), job = d.job(v.jobId), [note, setNote] = useState(''), mine = v.userIds[0], times = d.timeEntries.filter((t) => t.visitId === v.id && t.userId === mine), on = times.some((t) => !t.end), sum = times.reduce((t, x) => t + (+new Date(x.end ?? now) - +new Date(x.start)) / MIN, 0);
  const title = 'px-1 pb-1.5 pt-4 text-13 font-semibold text-ink-gray', card = 'rounded-xl border border-line bg-surface px-3.5';
  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto bg-surface-sunken px-3 pb-4">
        <button type="button" onClick={onBack} data-tour="field.phone.back" className="flex h-10 items-center gap-1 text-sm font-medium text-brand"><ChevronLeft size={18} />My jobs</button>
        <b className="block px-1 text-lg font-semibold text-ink">{nameOf(c)}</b><p className="px-1 text-13 text-ink-muted">{v.anytime ? 'Any time' : hours(v.start, v.end)} · {wordOf(d.rules, v)}</p>
        <div data-part="address" className={cx(card, 'mt-3 py-3 text-sm text-ink')}><p className="flex items-center gap-2"><MapPin size={15} className="shrink-0 text-ink-gray" />{address(c) || 'No address yet'}</p>{c?.phone && <p className="mt-2 flex items-center gap-2"><Phone size={15} className="shrink-0 text-ink-gray" />{c.phone}</p>}</div>
        <div data-part="work"><p className={title}>What to do</p><div className={cx(card, 'py-2')}>{job?.lines.map((l) => <p key={l.id} className="py-1 text-sm text-ink">{l.qty > 1 ? `${l.qty} × ` : ''}{l.name}</p>)}</div></div>
        <div data-part="time"><p className={title}>Time</p><div className={cx(card, 'flex items-center gap-3 py-2.5')}><b className="flex-1 text-base font-semibold text-ink">{on && <Dot color="#12b76a" className="mr-2 animate-pulse" />}{span(sum)}</b>{!over(v) && <button type="button" data-tour="field.phone.timer" onClick={() => (on ? act().stopTimer(v.id, mine) : act().startTimer(v.id, mine))} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line-strong px-3 text-sm font-semibold text-ink-strong">{on ? <><Square size={12} fill="currentColor" />Stop</> : <><Play size={13} fill="currentColor" />Start</>}</button>}</div></div>
        {v.checklist.length > 0 && <div data-part="list"><p className={title}>Checklist</p><div className={card}><Ticks v={v} big /></div></div>}
        <div data-part="notes"><p className={title}>Notes</p><div className={cx(card, 'py-2.5')}>{[...v.notes, ...(job?.notes ?? [])].map((n) => <p key={n.id} data-note className="mb-2 flex gap-2 text-sm text-ink"><StickyNote size={14} className="mt-0.5 shrink-0 text-ink-gray" />{n.body}</p>)}<div className="flex gap-2"><input aria-label="Note for the office" value={note} onChange={(e) => setNote(e.target.value)} placeholder="A note for the office" className="field h-10 rounded-lg px-3" /><button type="button" disabled={!note.trim()} onClick={() => { act().addVisitNote(v.id, note); setNote(''); }} className="h-10 shrink-0 rounded-lg bg-brand px-3 text-sm font-semibold text-white disabled:bg-brand-off">Add</button></div></div></div>
      </div>
      {NEXT[v.status] && <div className="shrink-0 border-t border-line bg-surface px-4 pb-5 pt-3"><BigButton v={v} /></div>}
    </>
  );
}
