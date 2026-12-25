/** "Manual actions": whom a person has to call or to write to today, read out of what's really open: missed calls, late bills, prices without an answer, deals that stand still. And what came of it. */
import { create } from 'zustand';
import type { Contact, ID } from '@/types';
import type { Turn } from '@/data/more/people';
import { at, DAY, workday } from '@/data/hours';
import { daysHere, round } from '@/store/cardRules';
import { nowIso } from '@/store/base';
import { dueOf } from '@/store/money';
import { useStore, type StoreState } from '@/store/useStore';
import { perVisitor } from '@/utils/perVisitor';
import { fullName } from '@/utils';

export const WAY: Record<Turn['way'], string> = { call: 'Call', sms: 'Text', email: 'Email', whatsapp: 'WhatsApp' };
/** What comes of it. */
export const CAME = { call: ['Talked to them', 'No answer', 'Left a voicemail', 'Call again tomorrow'], write: ['Sent'] } as const;
const past = (iso: string) => (Date.now() - +new Date(iso)) / DAY, ago = (iso: string) => { const n = Math.floor(past(iso)); return n < 1 ? 'today' : n === 1 ? 'yesterday' : `${n} days ago`; };
/** The automation it comes from, by what it's about, else the plain word for it. */
const flow = (s: StoreState, r: RegExp, plain: string) => s.workflows.find((w) => w.status === 'published' && r.test(`${w.name} ${w.trigger}`))?.name ?? plain;

let kept: { on: unknown[]; min: number; list: Turn[] } | null = null;
/** Everything that waits, the most pressing first, one line for each customer. Behind them what's done. */
export function turnsOf(s: StoreState): Turn[] {
  const on = [s.turns, s.calls, s.invoices, s.estimates, s.opportunities, s.messages, s.contacts, s.workflows], min = Math.floor(Date.now() / 60_000); if (kept && kept.min === min && kept.on.every((x, i) => x === on[i])) return kept.list;
  const people = new Map(s.contacts.map((c) => [c.id, c])), whose = new Map(s.conversations.map((v) => [v.id, v.contactId])), wrote = new Map<ID, number>(); for (const m of s.messages) if (m.direction === 'outbound' && !m.auto && !m.event && !m.draft) { const id = whose.get(m.conversationId), t = +new Date(m.createdAt); if (id && t > (wrote.get(id) ?? 0)) wrote.set(id, t); } for (const k of s.calls) if (k.direction !== 'missed') { const t = +new Date(k.createdAt); if (t > (wrote.get(k.contactId) ?? 0)) wrote.set(k.contactId, t); }
  const had = new Map(s.turns.filter((t) => t.of).map((t) => [t.of!, t])), out: Turn[] = s.turns.filter((t) => t.state === 'waiting' && people.has(t.contactId)), busy = new Set(out.map((t) => t.contactId));
  const put = (of: string, contactId: ID, x: Pick<Turn, 'way' | 'why' | 'from' | 'at'> & { by?: ID; words?: string }) => { const c = people.get(contactId); if (!c || had.has(of) || busy.has(contactId) || c.dnd || (x.way === 'call' && !c.phone)) return; busy.add(contactId); out.push({ id: `turn_${of}`, of, contactId, state: 'waiting', by: x.by || c.ownerId, way: x.way, why: x.why, from: x.from, at: x.at, words: x.words }); };
  const missed = flow(s, /missed call/i, 'Missed calls'), late = flow(s, /overdue|late|unpaid|not paid/i, 'Late bills'), price = flow(s, /estimate|price|quote|proposal/i, 'Price without an answer'), stand = flow(s, /stale|quiet|stand|follow/i, 'Deals that wait');
  for (const k of s.calls) if (k.direction === 'missed' && past(k.createdAt) < 14 && (wrote.get(k.contactId) ?? 0) < +new Date(k.createdAt)) put(`missed:${k.id}`, k.contactId, { way: 'call', why: `Called ${ago(k.createdAt)}, nobody picked up${k.voicemailTranscript ? `: "${k.voicemailTranscript.slice(0, 70)}"` : ''}`, from: missed, at: k.createdAt });
  for (const v of s.invoices.filter((x) => (x.status === 'overdue' || x.status === 'sent') && +new Date(x.dueAt) < Date.now()).sort((a, b) => b.total - a.total).slice(0, 5)) { const c = people.get(v.contactId), days = Math.max(1, Math.floor(past(v.dueAt))), sum = round(dueOf(v)); put(`bill:${v.id}`, v.contactId, { way: days > 14 || !c?.phone ? 'call' : 'sms', why: `${sum} open, ${days} ${days === 1 ? 'day' : 'days'} late`, from: late, at: v.dueAt, words: `Hi ${c?.firstName || c?.lastName}, a small reminder: ${sum} for ${v.name ?? v.number} is still open. Was something not right with it? ${s.account.name}` }); }
  for (const v of s.estimates.filter((x) => x.status === 'sent' && past(x.issuedAt) > 3).sort((a, b) => b.total - a.total).slice(0, 4)) { const c = people.get(v.contactId); put(`price:${v.id}`, v.contactId, { way: 'sms', why: `Got a price ${ago(v.issuedAt)}, ${round(v.total)}, no answer yet`, from: price, at: v.issuedAt, words: `Hi ${c?.firstName || c?.lastName}, did you have a look at the price I sent for ${v.name}? Happy to go over it with you. ${s.account.name}` }); }
  for (const o of s.opportunities.filter((x) => x.status === 'open' && daysHere(x) >= 6).sort((a, b) => b.monetaryValue - a.monetaryValue).slice(0, 6)) { const n = daysHere(o), st = s.pipelines.flatMap((p) => p.stages).find((x) => x.id === o.stageId)?.name; put(`deal:${o.id}`, o.contactId, { way: 'call', why: `${o.name.split(', ').slice(1).join(', ') || o.name}${o.monetaryValue ? `, ${round(o.monetaryValue)}` : ''}: ${n} days in "${st}"`, from: stand, by: o.ownerId, at: o.stepAt ?? o.updatedAt }); }
  const list = [...out, ...s.turns.filter((t) => t.state !== 'waiting' && people.has(t.contactId)).sort((a, b) => +new Date(b.doneAt ?? b.at) - +new Date(a.doneAt ?? a.at))]; kept = { on, min, list }; return list;
}
export const waiting = (s: StoreState): Turn[] => { const end = at(Date.now(), 1439); return turnsOf(s).filter((t) => t.state === 'waiting' && +new Date(t.at) <= end); };
const S = () => useStore.getState();
/** Out of the store or already kept: from now on it stands in the list and can change. */
export function keep(t: Turn, patch: Partial<Turn>): Turn { const now = { ...t, ...patch, id: t.id }; useStore.setState((s) => ({ turns: s.turns.some((x) => x.id === t.id) ? s.turns.map((x) => (x.id === t.id ? now : x)) : [now, ...s.turns] })); return now; }
export const addTurn = (c: Contact, x: Partial<Turn> = {}): Turn => S().addTo('turns', { contactId: c.id, way: 'call', why: 'Call back', from: 'By hand', by: c.ownerId, at: nowIso(), state: 'waiting', ...x });

/** It's done: it stands in his talk and in his notes, and the next one comes. `again`: it stays for tomorrow. */
export function done(t: Turn, came: string, note = ''): Turn {
  const s = S(), called = s.calls.find((k) => k.contactId === t.contactId && k.direction === 'outbound' && Date.now() - +new Date(k.createdAt) < 15 * 60_000), text = note.trim(), again = /again|tomorrow|later/i.test(came);
  if (t.way === 'call' && !called && !again) s.addCall({ contactId: t.contactId, direction: 'outbound', durationSec: /talk|reach|spoke/i.test(came) ? 140 : 25, answeredBy: s.users.find((u) => u.isCurrentUser)?.id, summary: text || came });
  if (text) s.addContactNote(t.contactId, `${came}. ${text}`); const now = keep(t, { state: 'done', came, note: text || undefined, doneAt: nowIso() });
  if (again) S().addTo('turns', { contactId: t.contactId, way: t.way, why: t.why, from: t.from, by: t.by, words: t.words, at: new Date(at(workday(1), 600)).toISOString(), state: 'waiting' }); return now;
}
export function send(t: Turn, words: string): Turn { const s = S(), channel = t.way === 'call' ? 'sms' : t.way; s.write(t.contactId, words, { channel, ...(channel === 'email' ? { subject: `About ${t.why.split(/[,:]/)[0].toLowerCase()}` } : {}) }); const now = keep(t, { state: 'done', came: 'Sent', words, doneAt: nowIso() }); return now; }
export function skip(t: Turn): Turn { const now = keep(t, { state: 'skipped', came: 'Skipped', doneAt: nowIso() }); return now; }

/** Going through them: which one stands there now. `ids` is the order it began with. */
interface Round { on: boolean; ids: ID[]; at: number }
export const useRound = perVisitor(create<Round>(() => ({ on: false, ids: [], at: 0 })));
export const start = (l: Turn[]) => useRound.setState({ on: true, ids: l.map((t) => t.id), at: 0 });
export const stop = () => useRound.setState({ on: false });
/** The one that stands there: the first that still waits from here on. Whatever is done or skipped makes room for the next by itself. */
export function nowIn(s: StoreState, r: Round): { turn: Turn; i: number } | undefined { if (!r.on) return undefined; const l = turnsOf(s).filter((t) => t.state === 'waiting'); for (let i = r.at; i < r.ids.length; i++) { const turn = l.find((t) => t.id === r.ids[i] || (t.of && `turn_${t.of}` === r.ids[i])); if (turn) return { turn, i }; } return undefined; }
export const go = (by: 1 | -1) => { const r = useRound.getState(), x = nowIn(S(), r), i = x?.i ?? r.at; useRound.setState({ at: Math.max(0, Math.min(r.ids.length, i + by)) }); };
export const whoIs = (s: Pick<StoreState, 'contacts'>, t: Turn) => { const c = s.contacts.find((x) => x.id === t.contactId); return c ? fullName(c) : 'Somebody'; };
/** One line, for the ear. */
export const says = (t: Turn, s: StoreState) => `${whoIs(s, t)}, ${WAY[t.way].toLowerCase()}: ${t.why}${t.state === 'waiting' ? '' : `, ${t.came?.toLowerCase()}`}`;
