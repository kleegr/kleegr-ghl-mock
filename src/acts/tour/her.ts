/**
 * What happens to the one customer of the tour, in his real Kleegr. Everything here happens once: whoever is held in the middle of a stop and begins it again, or begins at the fifth stop, gets what's
 * missing and nothing twice. What customers do comes in the way it always comes in (store/talk.ts). Meanwhile nobody else writes to this one, no automation and no AI (store/ai.ts, `given`): what's
 * said stands here, word for word.
 */
import { payWay } from '@/store/payWay';
import type { Ctx } from '@/director/types';
import type { Channel, ID } from '@/types';
import { mailOf } from '@/data/addresses';
import { startOfDay, addDays } from '@/data/hours';
import { useCall } from '@/people/call';
import { light } from '@/people/lit';
import { useLive } from '@/people/live';
import { given } from '@/store/ai';
import { spoken } from '@/store/base';
import { Sane } from '@/store/sane';
import { useStore } from '@/store/useStore';
import { BIG, bigKind, EXTRA, firmWay, isBig, isLittle } from './big';
import { storesWay } from './bigStores';
import { nowIndustry } from '@/store/industry';
import { forFamilies, jobWay } from './job';
import { anyWay, LITTLE, WAYS, type Way } from './ways';

const S = useStore.getState;
/** What was made so far, by its name. */
export interface Kept { visitor: number; id: ID; way: Way; at: number; calendar: ID; visit?: ID; card?: ID; bill?: ID; review?: ID; rule?: ID; said: string[] }
/** Without what his automations would do with it, and without the small notes at the edge: they'd stand in the way. */
export function quietly<T>(f: () => T): T { const { emit, pushToast, ticketHears } = S(); useStore.setState({ emit: () => undefined, pushToast: () => undefined, ticketHears: () => undefined }); const { free } = Sane; Sane.free = true; try { return f(); } finally { Sane.free = free; useStore.setState({ emit, pushToast, ticketHears }); } }
/** Who comes to him: a big one gets a big one's customer (big.ts). */
export const wayOf = (knows: Record<string, string> = {}): Way => {
  const s = S(), key = s.plan.kit ?? '', l = s.products.filter((x) => x.price > 0), p = l.find((x) => x.kind === 'service' && x.price >= 100) ?? l.find((x) => x.price >= 100) ?? l[0] ?? s.products[0];
  if (isBig(knows)) { if (BIG[key]) return BIG[key]; } if (isBig(knows) && !forFamilies(key)) { const kind = bigKind(), store = kind === 'stores' ? storesWay(`${key.replace(/-/g, ' ')} ${nowIndustry()?.label ?? ''}`) : undefined; if (store) return store; const job = kind === 'firms' ? jobWay(key, s.pipelines.map((b) => b.name)) : undefined; if (job) return job; const g = kind === 'firms' ? p : l.find((x) => !EXTRA.test(x.name)) ?? p; return firmWay(kind, g?.name ?? s.plan.work?.one ?? 'An order', g?.price ?? 0); }
  const w = (isLittle(knows) && LITTLE[key]) || WAYS[key]; if (w) return w; return anyWay(p?.name ?? s.plan.work?.one ?? 'An appointment', p?.price ?? 0, s.plan.asks);
};

/** The customer, new in his Kleegr. */
const came = new Set<ID>();
export function her(c: Pick<Ctx, 'keep' | 'knows'>, its?: Way): Kept {
  const s = S(), k = c.keep.her as Kept | undefined; if (k && k.visitor === s.visitor && s.contacts.some((x) => x.id === k.id)) return k;
  const way = its ?? wayOf(c.knows), town = s.contacts.find((x) => x.town && x.zip && x.spot), full = `${way.first} ${way.last}`;
  const calendar = s.calendars[way.day[0]] ?? s.calendars[0], from = addDays(startOfDay(Date.now()), 1), at = (calendar && s.freeTimes(calendar.id, 12, way.day[2]).find((t) => t >= from)) || addDays(startOfDay(Date.now()), 1) + 9 * 36e5;
  const p = s.addContact({ firstName: way.first, lastName: way.last, email: mailOf(full), phone: '(845) 555-0186', tags: ['new'], source: 'Phone', customFields: {} });
  if (town) S().updateContact(p.id, { town: town.town, zip: town.zip, spot: { x: Math.min(92, (town.spot?.x ?? 50) + 4), y: town.spot?.y ?? 50 } }); given.add(p.id); came.add(p.id);
  const n: Kept = { visitor: S().visitor, id: p.id, way, at, calendar: calendar?.id ?? '', said: [] }; c.keep.her = n; return n;
}
const once = (k: Kept, what: string, f: () => void) => { if (k.said.includes(what)) return; k.said.push(what); quietly(f); };
export const talkOf = (id: ID): ID | undefined => S().conversations.find((c) => c.contactId === id)?.id;
export const when = (k: Kept) => spoken(k.at);

// ── the phone rings ──
const RING = 'day_tour';
export const rings = (k: Kept) => { if (!useCall.getState().call) useCall.setState({ call: { id: RING, at: Date.now(), contactId: k.id, way: 'in', by: 'ai', state: 'rings', lines: [], voice: false, muted: false, held: false, guest: false, did: [], about: k.way.call } }); };
export const picksUp = (k: Kept) => useCall.setState((s) => (s.call?.id === RING ? { call: { ...s.call, state: 'talks', since: performance.now(), lines: [{ who: 'caller', text: k.way.says }] } } : {}));
export const hangsUp = () => { if (useCall.getState().call?.id === RING) useCall.setState({ call: null, open: false }); };

// ── what comes in, and what goes back ──
export type Sign = 'call' | 'sms' | 'whatsapp' | 'email';
/** One of the four lands in the inbox. */
export function comes(k: Kept, sign: Sign): void {
  const w = k.way, hears = (channel: Channel, body: string, o: { subject?: string; attachments?: string[] } = {}) => S().hear(k.id, body, { channel, ...o });
  once(k, sign, () => {
    if (sign === 'call') S().addCall({ contactId: k.id, direction: 'inbound', ai: true, answeredBy: S().voiceAgents[0]?.id, durationSec: 48, summary: w.call, lines: [{ who: 'caller', text: w.says }, { who: 'us', text: 'I have it. You hear from us right away.' }], did: ['Wrote it down'] });
    if (sign === 'sms') hears('sms', w.text); if (sign === 'whatsapp') hears('whatsapp', w.whatsapp, w.picture ? { attachments: [w.picture] } : {}); if (sign === 'email') hears('email', w.mail[1], { subject: w.mail[0] });
  });
}
export const SIGNS: Sign[] = ['call', 'sms', 'whatsapp', 'email'];
export const allIn = (k: Kept) => SIGNS.forEach((x) => comes(k, x));
export const types = (k: Kept, on: boolean) => useLive.setState((s) => { const typing = { ...s.typing }; if (on) typing[k.id] = ''; else delete typing[k.id]; return { typing }; });
export const answers = (k: Kept) => once(k, 'smart', () => { S().write(k.id, k.way.smart.replace('{when}', when(k)), { channel: 'whatsapp', auto: S().chatAgents[0]?.name ?? 'AI' }); });
export const saysYes = (k: Kept) => { types(k, false); once(k, 'yes', () => { S().hear(k.id, k.way.yes, { channel: 'whatsapp' }); }); };

// ── what stands in his Kleegr then ──
/** What the AI wrote on their page: what they have, and a note. */
export const knows = (k: Kept) => once(k, 'about', () => { S().updateContact(k.id, { customFields: { ...k.way.about } }); S().addContactNote(k.id, k.way.note); });
export function lands(k: Kept): ID { once(k, 'visit', () => { k.visit = S().addAppointment({ calendarId: k.calendar, contactId: k.id, title: k.way.day[1], startTime: new Date(k.at).toISOString(), endTime: new Date(k.at + k.way.day[2] * 6e4).toISOString() }).id; }); return k.visit ?? ''; }
/** His first board, or the one for the big ones. */
export const boardOf = (k: Kept) => (k.way.board && S().pipelines.find((p) => p.name === k.way.board)) || S().pipelines[0];
const stepId = (k: Kept, n: number): ID => { const l = boardOf(k)?.stages ?? [], i = n < 0 ? l.length + n : Math.min(n, l.length - 1); return l[i]?.id ?? ''; };
export const worth = (k: Kept) => k.way.worth ?? k.way.sum.reduce((t, [, p, q = 1]) => t + p * q, 0);
export function carded(k: Kept): ID { once(k, 'card', () => { const p = boardOf(k); if (p) k.card = S().addOpportunity({ name: k.way.card, contactId: k.id, pipelineId: p.id, stageId: stepId(k, k.way.steps[0]), monetaryValue: worth(k), source: 'Phone' }).id; }); return k.card ?? ''; }
/** Over the board, one step after the other. The last one waits until it's paid. */
export const moves = (k: Kept): number[] => k.way.steps.slice(1, -1);
export const moved = (k: Kept, n: number) => { const o = S().opportunities.find((x) => x.id === k.card); if (o && o.stageId !== stepId(k, n)) quietly(() => S().moveOpportunity(o.id, stepId(k, n))); };
export function billed(k: Kept): ID { once(k, 'bill', () => { k.bill = S().addInvoice({ contactId: k.id, name: k.way.sum[0][0], items: k.way.sum.map(([name, unitPrice, qty = 1]) => ({ name, unitPrice, qty })) }).id; }); return k.bill ?? ''; }
export const sends = (k: Kept) => once(k, 'sent', () => S().sendInvoice(billed(k), { channel: 'sms' }));
export const pays = (k: Kept) => { sends(k); once(k, 'paid', () => S().payInvoice(billed(k), payWay(billed(k)))); if (k.card) moved(k, k.way.steps[k.way.steps.length - 1]); };
export const total = (k: Kept) => S().invoices.find((x) => x.id === k.bill)?.total ?? worth(k);
export function thanks(k: Kept): ID { once(k, 'review', () => { S().requestReview(k.id, { channel: 'sms', auto: 'Reviews' }); k.review = S().addReview({ contactId: k.id, rating: 5, text: k.way.stars }).id; }); return k.review ?? ''; }

/** The reminder his trade has already: before an appointment, a text. The first step that writes. */
export function reminder(k: Kept): { id: ID; trigger: ID; step: ID; before: number } | undefined {
  const w = S().workflows.find((x) => x.status === 'published' && x.triggers?.some((t) => t.kind === 'appointment.before') && x.steps?.some((y) => y.kind === 'sms')), t = w?.triggers?.find((x) => x.kind === 'appointment.before'), s = w?.steps?.find((x) => x.kind === 'sms'); if (!w || !t || !s) return undefined; k.rule = w.id; return { id: w.id, trigger: t.id, step: s.id, before: t.minutes ?? 1440 };
}
export const reminds = (k: Kept) => { lands(k); const r = reminder(k), s = r && S().workflows.find((x) => x.id === r.id), step = s?.steps?.find((x) => x.id === r!.step); if (s && step?.text) once(k, 'reminder', () => { S().write(k.id, S().wordsFor(k.id, step.text!, s.id), { channel: 'sms', auto: s.name }); }); };

/** It's over, or he left: whoever wants can talk to this customer like to every other one. */
export function letGo(): void { hangsUp(); light({}); for (const id of came) given.delete(id); came.clear(); }
export { light as lit };
