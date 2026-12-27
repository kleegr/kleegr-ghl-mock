/** What the pieces of field services share (pieces.tsx, piecesJob.tsx, piecesDay.tsx): whom he means, the text that goes out, the quiet page at the end. */
import { useEffect, useState } from 'react';
import type { Contact, ID, Message, User, Visit } from '@/types';
import type { Args, Kit, Piece } from '@/canvas/types';
import { dayKey, MIN, minuteOf } from '@/data/hours';
import { useStore } from '@/store/useStore';
import { isCrew } from '@/store/fieldMath';
import { look } from '@/assistant/people';
import { readDay } from '@/assistant/time';
import { Thread } from '@/components/talk/Thread';

export type Store = Kit['s'];
export const NOBODY = <p className="p-10 text-center text-lg text-ink-muted">Nobody goes out to customers in this business.</p>;
export const S = () => useStore.getState(), t0 = (v: Visit) => +new Date(v.start), str = (x: unknown) => String(x ?? '').trim();
export const customer = (s: Store, v?: Visit): Contact | undefined => s.contacts.find((c) => c.id === s.jobs.find((j) => j.id === v?.jobId)?.contactId);
/** One of his people, by first name. */
export const worker = (s: Store, w: unknown): User | undefined => { const n = str(w).toLowerCase(); return n ? s.users.find((u) => isCrew(u) && (u.id === w || u.name.toLowerCase().split(' ').includes(n.split(' ')[0]))) : undefined; };
/** It can still be pulled somewhere else, and nobody has left for it. */
export const waits = (v: Visit) => v.status === 'pending' && t0(v) > Date.now() + 10 * MIN && !v.anytime && v.userIds.length > 0;
/** What this customer still has coming, the soonest first. */
export const open = (s: Store, id: ID) => s.visits.filter((v) => customer(s, v)?.id === id && v.userIds.length > 0 && !v.anytime && /pending|onway|checkedin/.test(v.status)).sort((x, y) => t0(x) - t0(y));
export const next = (s: Store) => s.visits.filter(waits).sort((a, b) => t0(a) - t0(b));
/** The visit he means: of the customer or the worker he named, of the one we're talking about, else the next one that fits. */
export function visitOf(a: Args, k: Kit, fits: (v: Visit) => boolean = () => true): Visit | undefined {
  const s = k.s, u = worker(s, a.with) ?? worker(s, a.who), w = u && worker(s, a.who) ? '' : str(a.who), c = w ? s.contacts.find((x) => x.id === w) ?? look(w, s.contacts).hit : undefined, day = a.when ? readDay(str(a.when)) : undefined;
  const l = next(s).filter((v) => (!u || v.userIds[0] === u.id) && (!day || dayKey(v.start) === dayKey(+day))), his = c && open(s, c.id)[0];
  const at9 = (v: Visit) => minuteOf(t0(v)) >= 480 && minuteOf(t0(v)) < 1080, all = next(s), v = his ?? l.find((x) => fits(x) && at9(x)) ?? l.find(at9) ?? l[0] ?? all.find((x) => fits(x) && at9(x)) ?? all.find(at9) ?? all[0]; const who = customer(s, v); if (who) k.person(who.id); return v;
}

/** The page below turns to the same day, so at the end his Schedule stands where he left it. */
export const useTurn = (day: number) => useEffect(() => { if (!day) return; const t = window.setTimeout(() => S().setFocus('day', dayKey(day)), 350); return () => window.clearTimeout(t); }, [day]);
/** In his whole Kleegr at the end: the day with his people, and which day it is. Nothing else of that page is awake. */
const SCHEDULE = '[data-tour="field.schedule"]';
export const END: Piece['end'] = {
  hide: `${SCHEDULE} > div:first-child > :not(span:nth-child(2)),${SCHEDULE} > div:nth-child(2) > div + div,${SCHEDULE} [data-tour="field.staffMenu"] > svg,${SCHEDULE} [data-lane] > span[title],${SCHEDULE} [data-block] svg,${SCHEDULE} [data-block] > span:nth-child(2)`,
  look: {
    [SCHEDULE]: 'min-height:0', [`${SCHEDULE} > div:nth-child(2) > div:first-child`]: 'max-height:none;flex:1 1 0%', '[data-tour="field.dayBoard"] [style*="width: 164px"]': 'width:122px', '[data-tour="field.staffMenu"] .text-sm': 'font-size:15px;white-space:normal;line-height:19px', '[data-tour="field.staffMenu"] .text-xs': 'font-size:14px',
    '[data-tour="field.dayBoard"] [data-block]': 'padding:3px 7px', '[data-tour="field.dayBoard"] [data-block] > span:first-child > span': 'font-size:15px;line-height:18px;white-space:normal', '[data-tour="field.dayBoard"] .sticky > .relative > span': 'font-size:14px',
  },
};

/** The same for a page with a list: its name, and only the columns that say something, big enough. */
export const listEnd = (tour: string, keep: number[], hide = ''): Piece['end'] => {
  const T = `[data-tour="${tour}"]`;
  return {
    hide: `.mb-4:has(> div > h1) > div:nth-child(2),.mb-4 > div > h1 + p,${T} + .mt-3,${T} :is(th,td)${keep.map((n) => `:not(:nth-child(${n}))`).join('')}${hide ? `,${hide}` : ''}`,
    look: { [`${T} td`]: 'font-size:17px;padding-left:14px', [`${T} td .text-sm`]: 'font-size:17px', [`${T} td .text-xs`]: 'font-size:15px', [`${T} td .text-13`]: 'font-size:15px', [`${T} th`]: 'font-size:15px;padding-left:14px', '.mb-4 h1': 'font-size:22px;line-height:30px' },
  };
};

const HEADS = '[data-tour="field.weekBoard"] > div > .sticky';
/** The board that stands up, the hours from top to bottom, in big letters. */
export const UP = {
  [`${HEADS} button`]: 'height:38px;font-size:17px;line-height:38px;color:#475467;text-decoration:none', [`${HEADS} > div > .flex`]: 'height:42px', [`${HEADS} > div > .flex > span`]: 'font-size:20px;line-height:42px', [`${HEADS} > .sticky`]: 'font-size:0',
  '[data-tour="field.weekBoard"] .relative > .sticky > span': 'font-size:15px;right:5px', '[data-lane]': 'overflow:hidden', '[data-block]': 'padding:2px 8px', '[data-block] > span': 'font-size:15px;line-height:18px', '[data-block] > span:first-child > span': 'font-size:17px;line-height:19px', '[data-block] > span:nth-child(n+3)': 'display:none', '[data-block] .lucide-wrench': 'display:none', '[data-lane] > .border-line-strong': 'font-size:15px;line-height:18px;padding:3px 8px', '[data-lane] > .border-line-strong b': 'font-size:16px', '[data-lane] > .border-dashed': 'font-size:15px;line-height:18px;padding:3px 7px',
};

/* ── the text a customer gets, under what was done ── */
/** What went out to this customer since this piece stands there. */
export function useSent(id?: ID): Message | undefined {
  const [had] = useState(() => new Set(S().messages.map((m) => m.id))), talks = useStore((s) => s.conversations), all = useStore((s) => s.messages);
  return id ? [...all].reverse().find((m) => !had.has(m.id) && m.direction === 'outbound' && !m.event && !m.draft && talks.some((t) => t.id === m.conversationId && t.contactId === id)) : undefined;
}
const WAY: Partial<Record<Message['channel'], string>> = { sms: 'a text', whatsapp: 'a WhatsApp', email: 'an email' };
export const Sent = ({ c, text }: { c: Contact; text: Message }) => <div data-text className="kl-in px-3 pt-4"><p className="pb-2 text-right text-base text-ink-muted">{c.firstName || c.lastName} gets {WAY[text.channel] ?? 'a message'}</p><Thread contact={{ ...c, notes: [] }} messages={[text]} /></div>;
export const SENT = { '[data-text] .text-sm': 'font-size:18px;line-height:25px', '[data-text] .text-xs': 'font-size:15px', '[data-text] p.my-4': 'display:none', '[data-text] [data-tour="conversations.thread"]': 'padding:0;overflow:visible' };
/** The big blue (or green) button of a piece. */
export const Big = ({ children, onClick, tour, green }: { children: React.ReactNode; onClick: () => void; tour?: string; green?: boolean }) => <button type="button" data-tour={tour} onClick={onClick} className={`h-[58px] w-full rounded-xl text-[21px] font-semibold text-white active:opacity-90 ${green ? 'bg-[#079455]' : 'bg-brand'}`}>{children}</button>;
