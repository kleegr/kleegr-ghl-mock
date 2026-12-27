/** Pulling a visit or a job over the board: where it lands, what that means, and the way back. The big schedule and the board on the empty screen use the same. */
import { useEffect, useState } from 'react';
import { DragOverlay, type Modifier } from '@dnd-kit/core';
import { X } from 'lucide-react';
import type { ID, Visit } from '@/types';
import { MIN } from '@/data/hours';
import { findTimes, servicesOf } from '@/store/fieldMath';
import { Button } from '@/components/ui/primitives';
import { cx } from '@/utils';
import { scale } from '../bits';
import { act, type FieldData } from '../useField';
import { cannot, inTheWay } from '../visit';
import { between, clock, first, hours, nameOf, shortDay } from '../words';
import { useDrag, type Target, type What } from './drag';
import { JobFace } from './JobsToSchedule';

export interface News { words: string; /** the same for the empty screen, where the day and the names stand above it */ short?: string; /** the customer's first name */ who?: string; warn?: boolean; visitId?: ID; back?: () => void; later?: number; told?: boolean }
type Drag = ReturnType<typeof useDrag>;

export function useMoves(d: FieldData, moved: () => void) {
  const [news, setNews] = useState<News | null>(null);
  useEffect(() => { if (!news) return; const t = window.setTimeout(() => setNews(null), 14_000); return () => window.clearTimeout(t); }, [news]);
  /** The next hour that fits on the same day for the same person, when two stand on top of each other. */
  const instead = (v: { id?: ID; jobId: ID }, userId: ID, t: Target, minutes: number) => findTimes(act(), { minutes, contactId: d.customer(v.jobId)?.id, serviceIds: servicesOf(d.job(v.jobId)), userIds: [userId], from: t.day, days: 1, except: v.id }).sort((a, b) => Math.abs(a.start - t.start) - Math.abs(b.start - t.start))[0]?.start;
  const drop = (what: What, to: Target) => {
    const v = what.kind === 'visit' ? d.visit(what.id) : undefined, jobId = v?.jobId ?? what.id, no = cannot(d, { start: to.start, minutes: what.minutes, userId: to.userId });
    if (v && +new Date(v.start) === to.start && (v.userIds[0] ?? null) === to.userId) return; if (no) { setNews({ words: no, warn: true }); return; }
    const way = inTheWay(d, to.userId ?? undefined, to.start, to.start + what.minutes * MIN, v?.id), later = way && to.userId ? instead({ id: v?.id, jobId }, to.userId, to, what.minutes) : undefined, who = nameOf(d.customer(jobId)), he = d.customer(jobId)?.firstName || who, w = to.userId ? first(d.user(to.userId)) : 'nobody', same = !!v && +new Date(v.start) === to.start; let id = v?.id, back: () => void;
    if (v) { const was: Partial<Visit> = { start: v.start, end: v.end, userIds: v.userIds, status: v.status }; act().moveVisit(v.id, { start: to.start, userId: to.userId }); back = () => act().updateVisit(v.id, was); }
    else { id = act().addVisit({ jobId, start: to.start, minutes: what.minutes, userIds: to.userId ? [to.userId] : [] }).id; back = () => act().removeVisit(id!); }
    moved(); setNews({ words: `${way ? `${way} ` : ''}${who} is ${v ? 'now' : 'in'} ${shortDay(to.start)}, ${clock(to.start)}${to.userId ? ` with ${first(d.user(to.userId))}` : ', with nobody yet'}.`, short: way ? way : same ? `${he} is with ${w} now.` : `${he}: ${clock(to.start)} with ${w}.`, who: he, warn: !!way, visitId: id, back, later });
  };
  const drag = useDrag(d, drop);
  const bar = {
    news, onClose: () => setNews(null),
    onLater: () => { const v = d.visit(news?.visitId); if (news && v && news.later) { act().moveVisit(v.id, { start: news.later }); setNews({ ...news, words: `${nameOf(d.customer(v.jobId))} is now ${shortDay(news.later)}, ${clock(news.later)} with ${first(d.user(v.userIds[0]))}.`, short: `${news.who}: ${clock(news.later)} with ${first(d.user(v.userIds[0]))}.`, warn: false, later: undefined }); } },
    onTell: () => { if (news?.visitId && act().tellVisit(news.visitId)) setNews({ ...news, words: `${nameOf(d.customer(d.visit(news.visitId)?.jobId))} got a text with the time.`, short: `${news.who} got a text with the time.`, told: true, back: undefined, later: undefined, warn: false }); },
    canTell: !!news && !news.told && !news.warn && !!news.visitId && !d.customer(d.visit(news.visitId)?.jobId)?.dnd,
  };
  return { drag, news, setNews, bar };
}

const straight: Modifier = ({ transform }) => { const k = scale(); return { ...transform, x: transform.x / k, y: transform.y / k }; };
/** What's in his hand while he pulls. */
export function Held({ d, drag, big }: { d: FieldData; drag: Drag; big?: boolean }) {
  const { what, target } = drag, job = what?.kind === 'job' ? d.job(what.id) : undefined, v = what?.kind === 'visit' ? d.visit(what.id) : undefined;
  return (
    <DragOverlay dropAnimation={null} modifiers={[straight]} zIndex={60}>
      {v ? <div className={cx('w-max max-w-[220px] rounded px-2 py-1 text-white shadow-pop', big ? 'text-sm leading-5' : 'text-xs leading-4')} style={{ background: d.user(v.userIds[0])?.avatarColor ?? '#667085' }}><b className={cx('block truncate font-semibold', big && 'text-base leading-5')}>{nameOf(d.customer(v.jobId))}</b>{target ? hours(target.start, target.start + between(v.start, v.end) * MIN) : hours(v.start, v.end)}</div>
        : job ? <div className="w-[260px] rounded-lg border border-brand-line bg-surface p-3 shadow-pop"><JobFace j={job} d={d} />{target && <p className="mt-1.5 text-13 font-semibold text-brand-link">{clock(target.start)}{target.userId ? `, ${first(d.user(target.userId))}` : ''}</p>}</div> : null}
    </DragOverlay>
  );
}

/** What just changed, with the way back. `big`: it stands under the board on the empty screen, only the words and the one thing to do next. */
export function Bar({ news, onClose, onLater, onTell, canTell, big }: { news: News | null; onClose: () => void; onLater: () => void; onTell: () => void; canTell: boolean; big?: boolean }) {
  if (!news) return null;
  if (big) return (
    <div role="status" data-card data-tour="field.news" className="animate-in flex items-center gap-3 bg-surface px-3 py-2">
      <span className={cx('min-w-0 flex-1 text-[17px] font-medium leading-[21px]', news.warn ? 'text-warn' : 'text-ink')}>{news.short ?? news.words}</span>
      {news.later ? <button type="button" data-tour="field.news.later" onClick={onLater} className="h-11 shrink-0 rounded-lg bg-brand px-4 text-[17px] font-semibold text-white">Move to {clock(news.later)}</button>
        : canTell && <button type="button" data-tour="field.news.tell" onClick={onTell} className="h-11 shrink-0 rounded-lg bg-brand px-4 text-[17px] font-semibold text-white">Text {news.who}</button>}
    </div>);
  return (
    <div role="status" data-card data-tour="field.news" className="animate-in absolute bottom-5 left-1/2 z-40 flex w-max max-w-[94%] -translate-x-1/2 flex-wrap items-center gap-3 rounded-xl border border-line bg-surface px-4 py-3 shadow-pop">
      <span className={cx('text-sm font-medium', news.warn ? 'text-warn' : 'text-ink')}>{news.words}</span>
      {news.later && <Button size="sm" data-tour="field.news.later" onClick={onLater}>Move to {clock(news.later)}</Button>}
      {canTell && <Button size="sm" variant="secondary" data-tour="field.news.tell" onClick={onTell}>Text the customer</Button>}
      {news.back && <Button size="sm" variant="ghost" data-tour="field.news.undo" onClick={() => { news.back!(); onClose(); }}>Undo</Button>}
      <button type="button" aria-label="Close" onClick={onClose} className="grid h-7 w-7 place-items-center rounded-md text-ink-gray hover:bg-surface-sunken"><X size={15} /></button>
    </div>
  );
}
