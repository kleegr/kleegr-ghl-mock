/**
 * "Summarize", on an opportunity, in a talk, on a customer: read out of what really stands there right now. Where it stands, what was said, the money, the times, and the one
 * thing to do next, with a button that does it. Nothing made up: change the card, write to them or take the money, press Regenerate, and it says something else.
 */
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Copy, RefreshCw, StickyNote, WandSparkles, X } from 'lucide-react';
import type { Contact, ID, Opportunity } from '@/types';
import type { StoreState } from '@/store/useStore';
import { useStore } from '@/store/useStore';
import { useGo } from '@/components/shell/useGo';
import { clock, dayYear } from '@/components/talk/channels';
import { stepSince } from '@/store/cardRules';
import { cx, fullName, money, moneyCents } from '@/utils';

const DAY = 864e5, days = (iso: string) => Math.floor((Date.now() - +new Date(iso)) / DAY);
const ago = (iso: string) => { const a = new Date(iso), t = new Date(); t.setHours(0, 0, 0, 0); const n = Math.ceil((+t - +a) / DAY); return n <= 0 ? `today at ${clock(iso)}` : n === 1 ? `yesterday at ${clock(iso)}` : n < 7 ? `${n} days ago` : `on ${dayYear(iso)}`; };
const cut = (t: string, n = 120) => { const y = t.replace(/\s+/g, ' ').trim(); return y.length > n ? `${y.slice(0, n - 3).replace(/\s\S*$/, '').replace(/[\s.,;:!?]+$/, '')}...` : y; };
const cash = (n: number) => (Number.isInteger(n) ? money(n) : moneyCents(n)), sum = (l: number[]) => l.reduce((a, b) => a + b, 0), one = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;

export interface Next { words: string; label: string; run: (go: ReturnType<typeof useGo>) => string | void }
export interface Sum { about: string; points: [string, string][]; next: Next; heat: ['Warm' | 'Slow' | 'Cold' | 'Won' | 'Lost', string] }

/** Everything the card says, out of the store. `deal`: the opportunity it's about, or his open one. */
export function sumOf(s: StoreState, c: Contact, deal: Opportunity | undefined = s.opportunities.find((o) => o.contactId === c.id && o.status === 'open')): Sum {
  const first = c.firstName || fullName(c), talks = new Set(s.conversations.filter((v) => v.contactId === c.id && !v.group).map((v) => v.id)), said = s.messages.filter((m) => talks.has(m.conversationId) && !m.event && !m.draft && !m.callId).sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt));
  const last = said[said.length - 1], came = [...said].reverse().find((m) => m.direction === 'inbound'), waits = last?.direction === 'inbound', calls = s.calls.filter((x) => x.contactId === c.id).sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)), call = calls[0];
  const bills = s.invoices.filter((v) => v.contactId === c.id && !v.voidAt), open = bills.filter((v) => v.status === 'sent' || v.status === 'overdue'), late = open.filter((v) => +new Date(v.dueAt) < Date.now()).sort((a, b) => +new Date(a.dueAt) - +new Date(b.dueAt)), paid = sum(bills.filter((v) => v.status === 'paid').map((v) => v.total));
  const price = s.estimates.filter((e) => e.contactId === c.id && e.status === 'sent').sort((a, b) => +new Date(b.sentAt ?? b.issuedAt) - +new Date(a.sentAt ?? a.issuedAt))[0], yes = s.estimates.find((e) => e.contactId === c.id && e.status === 'accepted');
  const dates = s.appointments.filter((a) => a.contactId === c.id && a.status !== 'cancelled').sort((a, b) => +new Date(a.startTime) - +new Date(b.startTime)), next = dates.find((a) => +new Date(a.startTime) > Date.now()), was = [...dates].reverse().find((a) => +new Date(a.startTime) <= Date.now());
  const todo = s.tasks.filter((t) => t.contactId === c.id && t.status === 'open').sort((a, b) => +new Date(a.dueDate) - +new Date(b.dueDate)), note = c.notes?.[0], me = s.users.find((u) => u.isCurrentUser), who = (id?: ID) => s.users.find((u) => u.id === id)?.name.split(' ')[0] ?? 'somebody';
  const bare = (x: string) => x.replace(/[^\w ]/g, '.'), want = deal ? deal.name.replace(new RegExp(`^(?:${bare(fullName(c))}|${bare(c.lastName || '-')})[,\\s-]+`, 'i'), '').trim() : '', stage = deal && s.pipelines.find((p) => p.id === deal.pipelineId)?.stages.find((x) => x.id === deal.stageId)?.name, since = deal ? days(stepSince(deal)) : 0;
  const about = deal
    ? `${want ? `${want.charAt(0).toUpperCase()}${want.slice(1)} for ${fullName(c)}` : `An opportunity with ${fullName(c)}`}, worth ${cash(deal.monetaryValue)}. ${deal.status === 'won' ? 'It is won.' : deal.status === 'lost' ? `It is lost${deal.lostWhy ? `: ${deal.lostWhy.toLowerCase()}` : ''}.` : `It stands at "${stage}" ${since < 1 ? 'since today' : `for ${one(since, 'day')}`}, and ${who(deal.ownerId)} takes care of it.`}`
    : `${fullName(c)} is with you since ${dayYear(c.createdAt)}${c.source ? `, from ${c.source}` : ''}. No opportunity is open right now.`;
  const quiet = came ? days(came.createdAt) : 99, heat: Sum['heat'] = deal?.status === 'won' ? ['Won', 'the work is yours'] : deal?.status === 'lost' ? ['Lost', deal.lostWhy ?? 'it went to somebody else'] : waits || quiet <= 2 || next ? ['Warm', waits ? 'waits for your answer' : next ? 'a time is set' : 'wrote in the last two days'] : quiet <= 7 ? ['Slow', `nothing heard for ${one(quiet, 'day')}`] : ['Cold', came ? `nothing heard since ${dayYear(came.createdAt)}` : 'never wrote back yet'];
  const points: Sum['points'] = [];
  if (came) points.push(['Last word', `${first} wrote ${ago(came.createdAt)}: "${cut(came.body)}"${waits ? ' Nobody answered yet.' : ` You answered ${ago(last.createdAt)}.`}`]); else points.push(['Last word', last ? `You wrote ${ago(last.createdAt)}, and ${first} didn't answer yet.` : 'Nobody wrote yet.']);
  if (call) points.push(['Calls', `${one(calls.length, 'call')}, the last one ${ago(call.createdAt)}${call.direction === 'missed' ? ', and nobody picked up' : `, ${Math.max(1, Math.round(call.durationSec / 60))} min${call.ai ? ' with your AI' : ''}`}${call.summary ? `: ${cut(call.summary, 100)}` : '.'}`]);
  if (price) points.push(['Estimate', `${price.name || price.number} for ${cash(price.total)} went out ${ago(price.sentAt ?? price.issuedAt)}. ${price.seenAt ? `${first} opened it ${ago(price.seenAt)}.` : `${first} didn't open it yet.`}`]); else if (yes) points.push(['Estimate', `${first} said yes to ${cash(yes.total)}${yes.acceptedAt ? ` ${ago(yes.acceptedAt)}` : ''}.`]);
  if (open.length || paid) points.push(['Money', [open.length && `${money(sum(open.map((v) => v.total)))} is still open${late.length ? `, ${one(Math.max(1, days(late[0].dueAt)), 'day')} late` : ''}`, paid && `${money(paid)} paid so far`].filter(Boolean).join(', ') + '.']);
  if (next) points.push(['Next time', `${next.title}, ${dayYear(next.startTime)} at ${clock(next.startTime)}${next.userId ? ` with ${who(next.userId)}` : ''}.`]); else if (was) points.push(['Last time', `${was.title}, ${ago(was.startTime)}${was.status === 'no_show' ? `, but ${first} didn't come` : ''}. Nothing new is on the calendar.`]);
  if (todo.length) points.push(['To do', `${cut(todo[0].title, 80)}, due ${dayYear(todo[0].dueDate)}, on ${who(todo[0].assigneeId)}'s list${todo.length > 1 ? `, and ${todo.length - 1} more` : ''}.`]);
  if (note) points.push(['Note', `"${cut(note.body, 110)}"`]);
  const text = (w: string) => { useStore.getState().write(c.id, w); return `Sent to ${first}`; }, name = me?.name.split(' ')[0] ?? s.account.name;
  const step: Next = deal?.status === 'won' && !open.length && !next ? { words: `Ask ${first} for a review, now that the work is yours.`, label: 'Ask for a review', run: () => { useStore.getState().requestReview(c.id); return `${first} got the link for a review`; } }
    : waits && last ? { words: `Answer ${first}. It's your turn.`, label: 'Answer now', run: (go) => go('/conversations', ['conversation', last.conversationId]) }
    : late.length ? { words: `Remind ${first} about ${money(late[0].total)}. It's ${one(Math.max(1, days(late[0].dueAt)), 'day')} late.`, label: 'Send a reminder', run: () => { useStore.getState().remindBill(late[0].id); return `The reminder went out to ${first}`; } }
    : price && days(price.sentAt ?? price.issuedAt) >= 1 ? { words: `Ask ${first} what they think of the ${cash(price.total)} price.`, label: 'Send a follow-up', run: () => text(`Hi ${first}, it's ${name}. Did you have a minute to look at the price I sent? If anything isn't clear, just write me here.`) }
    : next ? { words: `Confirm ${dayYear(next.startTime)} at ${clock(next.startTime)} with ${first}.`, label: 'Confirm the time', run: () => { useStore.getState().updateAppointment(next.id, { status: 'confirmed' }); return text(`Hi ${first}, just to confirm: ${next.title}, ${dayYear(next.startTime)} at ${clock(next.startTime)}. See you then!`); } }
    : deal?.status === 'lost' ? { words: `Put it on your list to write ${first} again in a month.`, label: 'Add the task', run: () => { useStore.getState().addTask({ title: `Write ${fullName(c)} again`, contactId: c.id, dealId: deal.id, dueDate: new Date(Date.now() + 30 * DAY).toISOString() }); return 'It stands on your list'; } }
    : { words: quiet > 7 ? `Write ${first} a friendly line, before it goes to somebody else.` : `Offer ${first} a time, so it doesn't go quiet.`, label: quiet > 7 ? 'Send a friendly line' : 'Offer a time', run: () => text(quiet > 7 ? `Hi ${first}, it's ${name}. Are you still looking${want ? ` for help with ${want.toLowerCase()}` : ''}? Tell me what suits you, and I'll take care of it.` : `Hi ${first}, it's ${name}. When is a good time for you this week? I'll put it on the calendar right away.`) };
  return { about, points, next: step, heat };
}
export const sumWords = (x: Sum): string => [x.about, ...x.points.map(([k, w]) => `${k}: ${w}`), `Next: ${x.next.words}`].join('\n');

const HEAT: Record<Sum['heat'][0], string> = { Warm: 'bg-[#ecfdf3] text-[#067647]', Won: 'bg-[#ecfdf3] text-[#067647]', Slow: 'bg-[#fffaeb] text-[#b54708]', Cold: 'bg-[#eff8ff] text-[#175cd3]', Lost: 'bg-[#fef3f2] text-[#b42318]' };

export function SumCard({ contact, deal, title = 'AI summary', className, onClose }: { contact: Contact; deal?: Opportunity; title?: string; className?: string; onClose: () => void }) {
  const say = useStore((s) => s.pushToast), go = useGo(), [x, setX] = useState<Sum | null>(null), [done, setDone] = useState(''), t = useRef<ReturnType<typeof setTimeout>>();
  // it reads for a moment, the way the real one does, and then says what stands there now
  const read = () => { setX(null); setDone(''); clearTimeout(t.current); t.current = setTimeout(() => { const s = useStore.getState(); setX(sumOf(s, s.contacts.find((c) => c.id === contact.id) ?? contact, deal && (s.opportunities.find((o) => o.id === deal.id) ?? deal))); }, 650); };
  useEffect(() => { read(); return () => clearTimeout(t.current); }, [contact.id, deal?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const foot = 'flex h-8 items-center gap-1.5 rounded-md px-2 text-13 font-medium text-ink-strong hover:bg-white';
  return (
    <section data-tour="summary.card" aria-label={title} className={cx('animate-in rounded-lg border border-[#e9d7fe] bg-[#faf5ff] px-4 py-3', className)}>
      <p className="flex items-center gap-2 text-sm font-semibold text-ai"><WandSparkles size={15} />{title}{x && <span className={cx('ml-1 rounded-full px-2 py-0.5 text-xs font-medium', HEAT[x.heat[0]])}>{x.heat[0]}: {x.heat[1]}</span>}<span className="flex-1" /><button type="button" onClick={onClose} aria-label="Close the summary" className="grid h-7 w-7 place-items-center rounded text-ink-gray hover:text-ink"><X size={15} /></button></p>
      {!x ? <div aria-live="polite" className="space-y-2 pb-1 pt-2"><p className="text-sm text-ink-muted">Reading the messages, the calls and the money...</p>{[92, 78, 60].map((w) => <span key={w} className="block h-2.5 animate-pulse rounded-full bg-[#e9d7fe]" style={{ width: `${w}%` }} />)}</div> : <>
        <p className="mt-1.5 text-sm font-medium leading-5 text-ink">{x.about}</p>
        <dl className="mt-2 space-y-1 text-sm leading-5">{x.points.map(([k, w]) => <div key={k} className="flex gap-2"><dt className="w-[74px] shrink-0 text-ink-gray">{k}</dt><dd className="min-w-0 flex-1 text-ink-strong">{w}</dd></div>)}</dl>
        <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-md border border-[#e9d7fe] bg-white px-3 py-2 text-sm"><span className="min-w-0 flex-1 text-ink"><b className="font-semibold">Next step:</b> {x.next.words}</span><button type="button" data-tour="summary.next" disabled={!!done} onClick={() => { const w = x.next.run(go); if (w) { setDone(w); say({ title: w, variant: 'success' }); } }} className="flex h-8 items-center gap-1.5 rounded-md bg-ai px-3 text-13 font-semibold text-white disabled:opacity-60">{done || x.next.label}{!done && <ArrowRight size={14} />}</button></div>
        <div className="-mb-1 mt-1.5 flex flex-wrap gap-1"><button type="button" className={foot} onClick={() => { useStore.getState().addContactNote(contact.id, sumWords(x)); say({ title: 'It stands in the notes', variant: 'success' }); }}><StickyNote size={14} />Add to notes</button><button type="button" className={foot} onClick={() => { void navigator.clipboard?.writeText(sumWords(x)).catch(() => undefined); say({ title: 'Copied', variant: 'success' }); }}><Copy size={14} />Copy</button><button type="button" className={foot} onClick={read}><RefreshCw size={14} />Regenerate</button></div>
      </>}
    </section>
  );
}
