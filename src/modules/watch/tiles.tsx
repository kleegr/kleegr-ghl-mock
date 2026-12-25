import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { Bell, Calendar, Check, FileSignature, ListChecks, MessageCircle, MessagesSquare, Receipt, Send, Star, Table2, Target, Ticket, Users, type LucideIcon } from 'lucide-react';
import type { Contact, FocusKind, Message, OwnList } from '@/types';
import { useStore, type StoreState } from '@/store/useStore';
import { allSteps } from '@/data/rules';
import { spoken, usd } from '@/store/base';
import { hisWords } from '@/store/parts';
import { crowdAnswers } from '@/store/watch';
import { useGo } from '@/components/shell/useGo';
import { Avatar } from '@/components/ui/primitives';
import { addDays, at, dayKey, startOfDay } from '@/data/hours';
import { cx } from '@/utils';
import { paperOf, useWatch, watch, type Thing, type Tile } from './director';

/* Small pieces of the real pages. Everything in them is read out of the store, so it stands on the page too. */
export const PLACE: Record<Tile, { name: string; path: string; icon: LucideIcon }> = {
  contacts: { name: 'Contacts', path: '/contacts', icon: Users }, board: { name: 'Opportunities', path: '/opportunities', icon: Target }, calendar: { name: 'Calendar', path: '/calendars', icon: Calendar }, talk: { name: 'Conversations', path: '/conversations', icon: MessageCircle },
  tasks: { name: 'Tasks', path: '/productivity', icon: ListChecks }, bell: { name: 'Notifications', path: '/', icon: Bell }, invoices: { name: 'Invoices', path: '/payments', icon: Receipt }, reviews: { name: 'Reputation', path: '/reputation', icon: Star }, papers: { name: 'Documents', path: '/documents', icon: FileSignature },
  tickets: { name: 'Tickets', path: '/tickets', icon: Ticket }, list: { name: 'List', path: '/', icon: Table2 }, crowd: { name: 'Texts', path: '/conversations', icon: MessagesSquare }, mate: { name: 'Texts', path: '/conversations', icon: MessageCircle }, draft: { name: 'Waits for you', path: '/conversations', icon: Send },
};
const names = (c?: Contact) => (c ? `${c.firstName} ${c.lastName}`.trim() : '');
const first = (name = '') => name.split(' ')[0];

/** The list this automation changes, before anything happened. */
const listOf = (s: StoreState) => { const w = s.workflows.find((x) => x.id === useWatch.getState().workflowId), n = allSteps(w?.steps).find((x) => x.kind === 'list')?.list; return s.lists.find((l) => l.many === n); };
const seats = (l: OwnList | undefined, id?: string) => { const [n, h] = l?.fields.filter((f) => f.type === 'number') ?? [], r = l?.rows.find((x) => x.id === id); return n && h && r ? { needs: Number(r.values[n.id]), has: Number(r.values[h.id]) } : undefined; };
export function TileCard({ tile, mine, next, high, big }: { tile: Tile; mine: Thing[]; next: boolean; /** Two rows high, so no hole stays. */ high?: boolean; /** The one that moves right now, for somebody two steps away. */ big?: boolean }) {
  const go = useGo(), done = mine.length > 0, last = mine[mine.length - 1], p = PLACE[tile], look = useStore((s) => hisWords(s)[p.name] as string | undefined), listName = useStore((s) => (tile === 'list' ? (s.lists.find((l) => l.rows.some((r) => r.id === last?.ref?.id)) ?? listOf(s))?.many : undefined)), Icon = p.icon, Body = BODY[tile];
  const ref = last?.ref, focus: [FocusKind, string] | undefined = ref && (ref.kind === 'message' ? undefined : [ref.kind, ref.id]), conv = useStore((s) => (ref?.kind === 'message' ? s.messages.find((m) => m.id === ref.id)?.conversationId : undefined));
  return (
    <section data-tile={tile} data-tour={`watch.${tile}`} aria-label={p.name} className={cx('group relative flex min-h-0 min-w-0 flex-col overflow-hidden rounded-xl border bg-surface transition-[border-color,box-shadow,opacity] duration-300', high && 'row-span-2', big && 'h-full', done ? 'border-brand-line shadow-pop' : next ? 'border-brand' : 'border-line opacity-75')}>
      {done && <span key={mine.length} aria-hidden className="watch-ring pointer-events-none absolute inset-0 z-10 rounded-xl" />}
      <button type="button" onClick={() => go(tile === 'list' && listName ? `/lists/${useStore.getState().lists.find((l) => l.many === listName)?.id}` : p.path, conv ? ['conversation', conv] : focus)} className="flex shrink-0 items-start gap-2 px-3.5 pb-1.5 pt-3 text-left" title={`Open ${look ?? p.name}`}>
        <span className="min-w-0 flex-1"><span className="flex items-center gap-1.5 text-13 font-medium text-ink-gray"><Icon size={15} strokeWidth={2} />{listName ?? look ?? p.name}</span><span className={cx('mt-0.5 block truncate font-semibold', big ? 'text-[25px] leading-8' : 'text-[17px] leading-6', done ? 'text-ink' : 'text-transparent')} aria-live="polite">{done ? <Line tile={tile} mine={mine} /> : '.'}</span></span>
        <span className={cx('mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full', done ? 'watch-check bg-good text-white' : 'border-2 border-dashed border-line-strong')}>{done && <Check size={17} strokeWidth={3} />}</span>
      </button>
      <div className="relative min-h-0 flex-1 overflow-hidden px-3.5 pb-3 pt-1">{big ? <div className="absolute left-3.5 top-1" style={{ width: 'calc((100% - 28px) / 1.24)', height: 'calc((100% - 16px) / 1.24)', transform: 'scale(1.24)', transformOrigin: '0 0' }}><Body mine={mine} /></div> : <Body mine={mine} />}</div>
    </section>
  );
}

/** One short line that can be read from two steps away. */
export function Line({ tile, mine }: { tile: Tile; mine: Thing[] }) {
  const s = useStore(), last = mine[mine.length - 1], id = last.ref?.id;
  if (tile === 'board' && /^The job is/.test(last.did)) return <>{last.did}</>;
  if (tile === 'board') { const o = s.opportunities.find((x) => x.id === id), p = s.pipelines.find((x) => x.id === o?.pipelineId); return <>{p?.stages.find((x) => x.id === o?.stageId)?.name}</>; }
  if (tile === 'calendar') { const a = s.appointments.find((x) => x.id === id); return <>{a?.status === 'cancelled' ? 'Called off' : a ? spoken(a.startTime).replace(/^./, (x) => x.toUpperCase()) : 'Booked'}</>; }
  if (tile === 'talk') return <>{mine.length > 1 ? `${mine.length} texts went out` : 'A text went out'}</>;
  if (tile === 'tasks') { const t = s.tasks.find((x) => x.id === id); return <>For {first(s.users.find((u) => u.id === t?.assigneeId)?.name)}</>; }
  if (tile === 'bell') return <>{first(s.account.owner)} knows</>;
  if (tile === 'invoices') { const v = s.invoices.find((x) => x.id === id); return <>{v ? `${usd(v.total)} ${v.status === 'paid' ? 'paid' : 'went out'}` : last.did}</>; }
  if (tile === 'reviews') { const r = s.reviews.find((x) => x.contactId === useWatch.getState().contactId && +new Date(x.createdAt) >= useWatch.getState().since); return <>{r ? `${r.rating} stars came in` : 'Asked for a review'}</>; }
  if (tile === 'crowd') { const c = s.crowds.find((x) => x.id === id), yes = c ? crowdAnswers(c, s).filter((x) => isYes(x.answer)).length : 0; return <>{c?.taken ? `${names(s.contacts.find((x) => x.id === c.taken))} is in` : `${c?.asked.length} asked${yes ? `, ${yes} can` : ''}`}</>; }
  if (tile === 'draft') return <>{s.messages.find((m) => m.id === id)?.draft ? 'You press Send' : 'Sent'}</>;
  if (tile === 'contacts') return <>{mine.some((x) => /is in your contacts$/.test(x.did)) ? (s.contacts.find((x) => x.id === id)?.tags.includes('worker') ? 'New worker' : s.contacts.find((x) => x.id === id)?.tags.includes('client') ? 'New client' : 'New customer') : 'Card updated'}</>;
  if (tile === 'mate') { const c = s.contacts.find((x) => x.id === s.conversations.find((v) => v.messageIds.includes(id ?? ''))?.contactId); return <>{c ? `${c.firstName} knows` : 'He knows'}</>; }
  if (tile === 'papers') return <>{last.did}</>;
  if (tile === 'list') { const q = seats(s.lists.find((l) => l.rows.some((r) => r.id === id)), id); if (q) return <>{q.has < q.needs ? `Only ${q.has} of ${q.needs}` : `${q.has} of ${q.needs}, full again`}</>; }
  return <>{/^New in /.test(last.did) ? last.did.split(':')[0] : last.did}</>;
}

type B = { mine: Thing[] };
const now = (yes: boolean) => (yes ? 'watch-new border-brand-line bg-brand-soft' : 'border-line');

function Contacts({ mine }: B) {
  const { contactId } = useWatch(), all = useStore((s) => s.contacts), users = useStore((s) => s.users), me = all.find((c) => c.id === contactId), hit = mine.length > 0, rest = all.filter((c) => c.id !== contactId).slice(0, 5);
  return <div className="space-y-1.5">{hit && me && <div data-id={me.id} className={cx('rounded-lg border p-2.5', now(true))}><div className="flex items-center gap-2.5"><Avatar name={names(me)} size="sm" /><span className="min-w-0 flex-1"><b className="block truncate text-[15px] font-semibold text-ink">{names(me)}</b><span className="block text-13 text-ink-muted">{me.phone}</span></span></div>
    <div className="mt-1.5 flex flex-wrap items-center gap-1">{me.tags.map((t) => <span key={t} className="watch-new rounded-full bg-white px-2 py-0.5 text-xs font-medium text-ink-muted">{t}</span>)}<span className="text-xs text-ink-gray">with {first(users.find((u) => u.id === me.ownerId)?.name)}</span></div>{me.notes?.filter((n) => +new Date(n.at) >= useWatch.getState().since).map((n) => <p key={n.id} className="watch-new mt-1.5 rounded bg-white px-2 py-1 text-13 text-ink-strong">{n.body}</p>)}</div>}
    {rest.map((c) => <div key={c.id} className="flex items-center gap-2.5 border-b border-line px-2.5 py-1.5 text-13 text-ink-muted"><Avatar name={names(c)} size="xs" /><span className="min-w-0 flex-1 truncate">{names(c)}</span><span className="hidden text-xs text-ink-gray md:block">{c.phone}</span></div>)}</div>;
}

/** A card that changes its column slides there. */
function useSlide(key: string) {
  const box = useRef<HTMLDivElement>(null), was = useRef(new Map<string, DOMRect>());
  useLayoutEffect(() => {
    const el = box.current; if (!el) return; const z = el.getBoundingClientRect().width / (el.offsetWidth || 1) || 1, now = new Map<string, DOMRect>();
    el.querySelectorAll<HTMLElement>('[data-id]').forEach((x) => { const r = x.getBoundingClientRect(), o = was.current.get(x.dataset.id!); now.set(x.dataset.id!, r); if (o && (Math.abs(o.left - r.left) > 4 || Math.abs(o.top - r.top) > 4)) x.animate([{ transform: `translate(${(o.left - r.left) / z}px, ${(o.top - r.top) / z}px)`, zIndex: 5 }, { transform: 'none', zIndex: 5 }], { duration: 620, easing: 'cubic-bezier(.2,.8,.2,1)' }); }); was.current = now;
  }, [key]);
  return box;
}
function Board({ mine }: B) {
  const pipelines = useStore((s) => s.pipelines), deals = useStore((s) => s.opportunities), contactId = useWatch((s) => s.contactId), hit = mine[mine.length - 1]?.ref?.id, o = deals.find((x) => x.id === hit) ?? deals.find((x) => x.contactId === contactId && x.status === 'open'), p = pipelines.find((x) => x.id === o?.pipelineId) ?? pipelines[0], i = Math.max(0, p.stages.findIndex((x) => x.id === o?.stageId)), from = Math.max(0, Math.min(i - 1, p.stages.length - 2)), box = useSlide(`${o?.stageId}${deals.length}`);
  return <div ref={box} className="grid h-full grid-cols-2 gap-2">{p.stages.slice(from, from + 2).map((st) => { const l = deals.filter((x) => x.stageId === st.id), top = l.filter((x) => x.id === hit), rest = l.filter((x) => x.id !== hit).slice(0, 3); return (
    <div key={st.id} className="min-w-0 rounded-lg bg-surface-sunken p-1.5"><p className="flex items-center justify-between gap-1 px-1 pb-1.5 text-13 font-semibold text-ink"><span className="truncate">{st.name}</span><span className="text-xs font-medium text-ink-gray">{l.length}</span></p>
      <div className="space-y-1.5">{[...top, ...rest].map((x) => <div key={x.id} data-id={x.id} className={cx('relative rounded-md border bg-surface px-2 py-1.5', x.id === hit ? now(true) : 'border-line')}>{x.id === hit ? <p className="text-13 leading-[17px]"><b className="block truncate font-semibold text-ink">{x.name.split(', ')[0]}</b><span className="line-clamp-2 text-ink-muted">{x.name.split(', ').slice(1).join(', ')}</span></p> : <p className="truncate text-13 leading-[17px] text-ink-muted">{x.name}</p>}{x.monetaryValue > 0 && <p className="mt-0.5 text-13 text-ink-muted">{usd(x.monetaryValue)}</p>}</div>)}</div></div>); })}</div>;
}

function Days({ mine }: B) {
  const appts = useStore((s) => s.appointments), calendars = useStore((s) => s.calendars), contacts = useStore((s) => s.contacts), hours = useStore((s) => s.account.hours), id = mine[mine.length - 1]?.ref?.id, a = appts.find((x) => x.id === id), mid = startOfDay(a ? +new Date(a.startTime) : addDays(Date.now(), 1));
  const open = (from: number, by: number) => { let d = addDays(from, by); while (!hours[new Date(d).getDay()]) d = addDays(d, by); return d; }, start = hours[new Date(mid).getDay()] ? mid : open(mid, 1), days = [start, open(start, 1)], lo = 480, hi = 1080, y = (t: string, d: number) => ((+new Date(t) - at(d, lo)) / 60000 / (hi - lo)) * 100;
  return <div className="flex h-full min-h-0 flex-col"><div className="grid grid-cols-2 pl-9 text-13 font-medium text-ink-muted">{days.map((d) => <span key={d} className="pb-1">{new Date(d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</span>)}</div>
    <div className="relative min-h-0 flex-1 border-t border-line">{[540, 660, 780, 900, 1020].map((m) => <div key={m} className="absolute inset-x-0 border-t border-line" style={{ top: `${((m - lo) / (hi - lo)) * 100}%` }}><span className="absolute -top-2 bg-surface pr-1 text-11 text-ink-gray">{((m / 60 + 11) % 12) + 1} {m < 720 ? 'AM' : 'PM'}</span></div>)}
      <div className="absolute inset-0 grid grid-cols-2 pl-9">{days.map((d) => <div key={d} className="relative border-l border-line">{appts.filter((x) => (x.status !== 'cancelled' || x.id === id) && !x.blocked && dayKey(x.startTime) === dayKey(d)).map((x) => { const color = calendars.find((c) => c.id === x.calendarId)?.color ?? '#155eef', me = x.id === id, off = x.status === 'cancelled'; return <div key={x.id} data-id={x.id} className={cx('absolute inset-x-1 overflow-hidden rounded px-1.5 py-0.5 text-xs leading-[15px]', off ? 'z-10 font-medium text-ink-gray line-through' : me ? 'watch-new z-10 font-semibold text-white shadow-pop' : 'text-ink-muted')} style={{ top: `${y(x.startTime, d)}%`, height: me ? 'auto' : `${Math.max(7, y(x.endTime, d) - y(x.startTime, d))}%`, minHeight: me ? 36 : 0, background: off ? '#eef0f3' : me ? '#155eef' : `${color}22`, borderLeft: `3px solid ${off ? '#98a2b3' : me ? '#004eeb' : color}` }}>{names(contacts.find((c) => c.id === x.contactId))}{me && <span className="block font-normal">{x.title}</span>}</div>; })}</div>)}</div></div></div>;
}

function Bubbles({ l }: { l: Message[] }) {
  const since = useWatch((s) => s.since);
  return <div data-said className="flex min-h-0 flex-1 flex-col justify-end gap-1.5 overflow-hidden">{l.map((m) => m.event ? <p key={m.id} className="text-center text-xs text-ink-gray">{m.body}</p> : <div key={m.id} className={cx('max-w-[90%]', since > 0 && +new Date(m.createdAt) >= since && 'watch-bubble', m.direction === 'outbound' ? 'self-end' : 'self-start')}><p className={cx('rounded-lg px-2.5 py-1.5 text-13', m.direction === 'outbound' ? 'bg-brand text-white' : 'bg-[#f2f4f7] text-ink')}><span className="line-clamp-4">{m.body}</span></p>{m.auto && <p className="mt-0.5 text-right text-11 text-ink-gray">By itself: {m.auto}</p>}</div>)}</div>;
}
function Talk() {
  const { contactId } = useWatch(), all = useStore((s) => s.messages), talks = useStore((s) => s.conversations), mine = new Set(talks.filter((c) => c.contactId === contactId).map((c) => c.id));
  return <div className="flex h-full flex-col"><Bubbles l={all.filter((m) => mine.has(m.conversationId) && !m.draft).slice(-4)} /></div>;
}

function Tasks({ mine }: B) {
  const tasks = useStore((s) => s.tasks), users = useStore((s) => s.users), hit = new Set(mine.map((x) => x.ref?.id)), l = [...tasks.filter((t) => hit.has(t.id)), ...tasks.filter((t) => !hit.has(t.id) && t.status === 'open')].slice(0, 6);
  return <div className="space-y-1.5">{l.map((t) => { const me = hit.has(t.id), who = users.find((u) => u.id === t.assigneeId)?.name; return <div key={t.id} data-id={t.id} className={cx('flex items-start gap-2 rounded-lg border p-2', now(me))}><span className="mt-0.5 h-4 w-4 shrink-0 rounded border border-line-strong bg-white" /><span className={cx('min-w-0 flex-1 text-13 leading-[18px]', me ? 'font-semibold text-ink' : 'truncate text-ink-muted')}>{t.title}{me && <span className="block text-xs font-normal text-ink-muted">{who}, {spoken(t.dueDate)}</span>}</span><Avatar name={who} size="xs" /></div>; })}</div>;
}

function Bells({ mine }: B) {
  const all = useStore((s) => s.notifications), hit = new Set(mine.map((x) => x.ref?.id)), l = [...all.filter((n) => hit.has(n.id)), ...all.filter((n) => !hit.has(n.id))].slice(0, 5);
  return <div className="space-y-1.5">{l.map((n) => <div key={n.id} data-id={n.id} className={cx('flex gap-2 rounded-lg border p-2', now(hit.has(n.id)))}><span className={cx('mt-1.5 h-2 w-2 shrink-0 rounded-full', n.read ? 'bg-line-strong' : 'bg-brand')} /><span className="min-w-0"><b className={cx('block truncate text-13 font-semibold', hit.has(n.id) ? 'text-ink' : 'text-ink-muted')}>{n.title}</b><span className={cx('text-13 leading-[17px]', hit.has(n.id) ? 'text-ink-strong' : 'line-clamp-1 text-ink-gray')}>{n.body}</span></span></div>)}</div>;
}

const PILL: Record<string, string> = { paid: 'bg-good-soft text-good', sent: 'bg-brand-soft text-brand-link', overdue: 'bg-bad-soft text-bad', draft: 'bg-[#f2f4f7] text-ink-muted', completed: 'bg-good-soft text-good', waiting: 'bg-warn-soft text-warn' };
function Invoices({ mine }: B) {
  const all = useStore((s) => s.invoices), contacts = useStore((s) => s.contacts), hit = new Set(mine.map((x) => x.ref?.id)), l = [...all.filter((v) => hit.has(v.id)), ...all.filter((v) => !hit.has(v.id))].slice(0, 6);
  return <div className="space-y-1.5">{l.map((v) => <div key={v.id} data-id={v.id} className={cx('rounded-lg border p-2', now(hit.has(v.id)))}><div className="flex items-center justify-between gap-2"><span className={cx('truncate text-13', hit.has(v.id) ? 'font-semibold text-ink' : 'text-ink-muted')}>{names(contacts.find((c) => c.id === v.contactId))}</span><span className={cx('rounded-full px-2 py-0.5 text-xs font-medium capitalize', PILL[v.status])}>{v.status}</span></div><div className="flex justify-between text-13 text-ink-muted"><span className="truncate">{v.number}, {v.name}</span><b className="font-semibold text-ink">{usd(v.total)}</b></div></div>)}</div>;
}
function Reviews({ mine }: B) {
  const { contactId, since } = useWatch(), all = useStore((s) => s.reviews), l = all.slice(0, 4), asked = mine.length > 0;
  return <div className="space-y-1.5">{asked && !l.some((r) => r.contactId === contactId && +new Date(r.createdAt) >= since) && <div className={cx('rounded-lg border p-2 text-13 text-ink', now(true))}>Request sent, waiting</div>}{l.map((r) => { const me = r.contactId === contactId && +new Date(r.createdAt) >= since; return <div key={r.id} data-id={r.id} className={cx('rounded-lg border p-2', now(me))}><div className="flex items-center justify-between"><span className="truncate text-13 font-medium text-ink">{r.author}</span><span className="flex">{[1, 2, 3, 4, 5].map((n) => <Star key={n} size={13} className={n <= r.rating ? 'fill-[#fdb022] text-[#fdb022]' : 'text-line-strong'} />)}</span></div><p className={cx('text-13 text-ink-muted', !me && 'line-clamp-1')}>{r.text}</p></div>; })}</div>;
}
function Papers({ mine }: B) {
  const all = useStore((s) => s.papers), contacts = useStore((s) => s.contacts), w = useWatch(), show = useStore((s) => s.workflows.find((x) => x.id === w.workflowId)?.show), mineOne = paperOf({ papers: all }, w), hit = new Set(mine.map((x) => x.ref?.id)), l = [...all.filter((v) => hit.has(v.id)), ...all.filter((v) => !hit.has(v.id))].slice(0, 5);
  if (show?.price && w.phase === 'pick' && !mineOne) return <div className="flex h-full flex-col gap-2"><p className="text-[15px] font-semibold leading-5 text-ink">What does it cost?</p><p className="text-13 text-ink-muted">Press a price, and the paper goes to {w.who.split(' ')[0]}.</p><div className="mt-auto flex flex-col gap-2">{show.price.map((n) => <button key={n} type="button" data-tour={`watch.price.${n}`} onClick={() => watch.price(n)} className="watch-new h-11 rounded-lg border border-brand-line bg-brand-soft text-[17px] font-semibold text-brand-link hover:bg-brand hover:text-white">{usd(n)}</button>)}</div></div>;
  if (mineOne) return <div data-id={mineOne.id} className={cx('flex h-full flex-col rounded-lg border p-3', now(true))}><p className="text-13 font-semibold text-ink">{mineOne.title}</p><p className="mt-1 text-[26px] font-semibold leading-8 text-ink">{usd(mineOne.value ?? 0)}</p><p className="watch-says mt-1 text-13 text-ink-muted">{mineOne.body.split('\n\n').slice(-2)[0]}</p><div className="mt-auto border-t border-line pt-1.5">{mineOne.signedAt ? <div className="watch-new"><svg viewBox="0 0 300 90" className="h-12 w-full" aria-label="Signature"><path d={mineOne.signature ?? 'M12 58 C 30 18, 44 18, 40 52 S 58 72, 72 40 S 92 28, 96 54 S 118 66, 132 38 S 160 34, 168 56 S 205 62, 236 34'} fill="none" stroke="#155eef" strokeWidth="3" strokeLinecap="round" /></svg><p className="flex items-center gap-1 text-13 font-semibold text-good"><Check size={14} />Signed by {mineOne.signedName ?? names(contacts.find((c) => c.id === mineOne.contactId))}</p></div> : <p className="py-3 text-center text-13 text-ink-gray">Waits for the signature</p>}</div></div>;
  return <div className="space-y-1.5">{l.map((d) => <div key={d.id} data-id={d.id} className={cx('rounded-lg border p-2', now(hit.has(d.id)))}><p className={cx('text-13', hit.has(d.id) ? 'font-semibold text-ink' : 'truncate text-ink-muted')}>{d.title}</p><p className="flex justify-between text-xs text-ink-gray"><span>{names(contacts.find((c) => c.id === d.contactId))}</span><span className={cx('rounded-full px-2 capitalize', PILL[d.status])}>{d.status}</span></p></div>)}</div>;
}
function Tickets({ mine }: B) {
  const all = useStore((s) => s.tickets), hit = new Set(mine.map((x) => x.ref?.id)), l = [...all.filter((v) => hit.has(v.id)), ...all.filter((v) => !hit.has(v.id))].slice(0, 5);
  return <div className="space-y-1.5">{l.map((t) => <div key={t.id} data-id={t.id} className={cx('rounded-lg border p-2', now(hit.has(t.id)))}><p className="text-xs text-ink-gray">{t.number}</p><p className={cx('text-13', hit.has(t.id) ? 'font-semibold text-ink' : 'truncate text-ink-muted')}>{t.title}</p></div>)}</div>;
}

/** The line of his own list that changed: 5 of 5 becomes 4 of 5. */
function OwnList({ mine }: B) {
  const lists = useStore((s) => s.lists), contacts = useStore((s) => s.contacts), wf = useStore((s) => s.workflows.find((w) => w.id === useWatch.getState().workflowId)), id = mine[mine.length - 1]?.ref?.id, step = allSteps(wf?.steps).find((y) => y.kind === 'list'), l = lists.find((x) => x.rows.some((r) => r.id === id)) ?? lists.find((x) => x.many === step?.list) ?? lists[0]; if (!l) return null;
  const row = l.rows.find((r) => r.id === id), num = l.fields.filter((f) => f.type === 'number'), needs = num[0], has = num[1], show = (f: (typeof l.fields)[number], v: unknown) => f.type === 'customer' ? names(contacts.find((c) => c.id === v)) : f.type === 'money' ? (Number(v) ? usd(Number(v)) : '') : f.type === 'date' ? new Date(String(v)).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }) : String(v ?? '');
  /** Its name, and next to it who it's for: "1048, Valley Packing". Below that what the automation changes, and the first few facts. */
  const plain = l.fields.filter((f) => f !== needs && f !== has && f.type !== 'customer'), title = plain.slice(0, 2), changed = plain.filter((f) => Object.keys(step?.set ?? {}).some((k) => k.toLowerCase() === f.name.toLowerCase()) && !title.includes(f)), facts = [...changed, ...plain.slice(2).filter((f) => !changed.includes(f))];
  return <div className="space-y-1.5">{(row ? [row, ...l.rows.filter((r) => r !== row)] : l.rows).slice(0, 5).map((r) => { const me = r === row, n = needs ? Number(r.values[needs.id]) : 0, h = has ? Number(r.values[has.id]) : 0; return (
    <div key={r.id} data-id={r.id} className={cx('rounded-lg border p-2.5', now(me))}><div className="flex items-center justify-between gap-2"><span className={cx('min-w-0 truncate text-13', me ? 'font-semibold text-ink' : 'text-ink-muted')}>{title.map((f) => show(f, r.values[f.id])).filter(Boolean).join(', ')}</span>{needs && has && <span key={h} className={cx('shrink-0 rounded-full px-2 py-0.5 font-semibold', me ? 'watch-new text-[17px]' : 'text-13', h < n ? 'bg-bad-soft text-bad' : 'bg-good-soft text-good')}>{h} of {n}</span>}</div>
      {me && <dl className="mt-1 space-y-0.5 text-13">{facts.filter((f) => show(f, r.values[f.id]) !== '' && r.values[f.id] !== 'Nothing').slice(0, 4).map((f) => <div key={f.id} className="flex gap-2"><dt className="min-w-[74px] shrink-0 whitespace-nowrap text-ink-gray">{f.name}</dt><dd className="min-w-0 text-ink-strong">{show(f, r.values[f.id])}</dd></div>)}</dl>}</div>); })}</div>;
}

export const isYes = (a?: string) => !!a && /\b(yes|yeah|yep|sure|i can|i'm in|gladly|coming|count me in|no problem|still open|still need)\b/i.test(a) && !/\b(can'?t|cannot|not today|sorry|only)\b/i.test(a);
/** Eight get the same text at once, and answer one after the other. */
function Crowd({ mine }: B) {
  const id = mine[mine.length - 1]?.ref?.id, s = useStore(), c = s.crowds.find((x) => x.id === id); if (!c) return <div className="grid h-full grid-cols-2 gap-1.5">{Array.from({ length: 8 }, (_, i) => <span key={i} className="rounded-lg border border-line bg-surface-sunken" />)}</div>;
  return <div className="grid h-full auto-rows-fr grid-cols-2 gap-1.5">{crowdAnswers(c, s).map(({ id: who, answer, after }, i) => { const p = s.contacts.find((x) => x.id === who), yes = isYes(answer), took = c.taken === who; return (
    <button key={who} type="button" data-id={who} disabled={!!c.taken || !answer} onClick={() => watch.take(c.id, who)} title={yes && !c.taken ? `Take ${p?.firstName}` : undefined} style={{ animationDelay: `${i * 55}ms` }} className={cx('watch-new flex min-w-0 flex-col rounded-lg border px-2 py-1.5 text-left', took ? 'border-good bg-good-soft' : yes && !c.taken ? 'border-good bg-surface' : 'border-line bg-surface', c.taken && !took && 'opacity-50')}>
      <span className="flex w-full items-center justify-between gap-1"><b className="truncate text-13 font-semibold text-ink">{p?.firstName} {p?.lastName.slice(0, 1)}.</b>{took ? <Check size={15} className="text-good" /> : yes && !c.taken ? <span className="rounded bg-good px-1.5 text-11 font-semibold text-white">Take</span> : null}</span><span className={cx('watch-says w-full text-13 leading-[16px]', took ? 'text-good' : answer ? 'text-ink-strong' : 'text-ink-subtle')}>{(took && after) || answer || 'asked'}</span></button>); })}</div>;
}
/** What the system wrote and doesn't send by itself. */
function Draft({ mine }: B) {
  const id = mine[mine.length - 1]?.ref?.id, m = useStore((s) => s.messages.find((x) => x.id === id)), to = useStore((s) => s.contacts.find((c) => c.id === s.conversations.find((v) => v.id === m?.conversationId)?.contactId)), send = useStore((s) => s.sendDraft); if (!m) return <div className="h-full rounded-lg border border-line bg-surface-sunken" />;
  return <div className={cx('flex h-full flex-col rounded-lg border p-2.5', now(true))}><p className="text-13 text-ink-muted">To <b className="font-semibold text-ink">{names(to)}</b></p><p className="min-h-0 flex-1 overflow-hidden py-1.5 text-sm leading-5 text-ink">{m.body}</p>{m.draft ? <button type="button" data-tour="watch.sendDraft" onClick={() => send(m.id)} className="flex h-9 items-center justify-center gap-1.5 self-end rounded-lg bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-link"><Send size={14} />Send</button> : <span className="flex items-center gap-1 self-end text-13 font-semibold text-good"><Check size={15} />Sent</span>}</div>;
}
/** Somebody else who hears about it: the plumber, the driver. */
function Mate({ mine }: B) {
  const id = mine[mine.length - 1]?.ref?.id, all = useStore((s) => s.messages), talk = useStore((s) => s.conversations.find((v) => id && v.messageIds.includes(id))), c = useStore((s) => s.contacts.find((x) => x.id === talk?.contactId)), since = useWatch((s) => s.since); if (!id || !talk) return null;
  const l = all.filter((m) => m.conversationId === talk.id && !m.draft && !m.event && +new Date(m.createdAt) >= since).slice(-3);
  return <div className="flex h-full flex-col"><div className="flex items-center gap-2 pb-2"><Avatar name={names(c)} size="sm" /><span className="min-w-0"><b className="block truncate text-13 font-semibold text-ink">{names(c)}</b><span className="block truncate text-xs text-ink-gray">{String(c?.customFields['What he does'] ?? c?.phone ?? '')}</span></span></div><Bubbles l={l} /></div>;
}
const BODY: Record<Tile, (p: B) => ReactNode> = { contacts: Contacts, board: Board, calendar: Days, talk: Talk, tasks: Tasks, bell: Bells, invoices: Invoices, reviews: Reviews, papers: Papers, tickets: Tickets, list: OwnList, crowd: Crowd, draft: Draft, mate: Mate };
