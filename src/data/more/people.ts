/** What the deeper parts of customers, talks and deals hold: rules for colors, points, what was deleted, who belongs together, the list of calls and texts for today. */
import type { Channel, Contact, Conversation, ID, Message, Opportunity } from '@/types';
import type { BusinessPlan } from '../business';
import { ago, type Around } from './around';

/** A customer or a deal that was deleted, whole, so that it can come back. A new visitor starts without any. */
export interface Gone { id: ID; kind: 'contact' | 'deal'; name: string; at: string; by: ID; contact?: Contact; deal?: Opportunity; talks?: Conversation[]; messages?: Message[] }
/** One line of "Manual actions": somebody a person has to call or to write to. Those out of the store (a missed call, a late bill) only stand here once something came of them. */
export interface Turn { id: ID; contactId: ID; way: 'call' | 'sms' | 'email' | 'whatsapp'; why: string; /** What put it there: the name of an automation, or "By hand". */ from: string; by: ID; at: string; words?: string; /** The one it was made out of. */ of?: string; state: 'waiting' | 'done' | 'skipped'; came?: string; note?: string; doneAt?: string }
/** What gives or takes points. */
export type ScoreEvent = 'opened' | 'pressed' | 'wrote' | 'called' | 'booked' | 'came' | 'noshow' | 'form' | 'paid' | 'late' | 'signed' | 'review' | 'quiet' | 'tag';
export interface ScoreRule { id: ID; when: ScoreEvent; points: number; on: boolean; /** Which tag, or how many days of silence. */ what?: string }
/** Two who belong together. `b` is `as` for `a`: b is a's accountant. Either one may be a company. */
export interface Tie { id: ID; a: ID; b: ID; as: string }
/** A column the AI fills out of a sentence. `said`: what a person or the AI wrote in by hand goes before what it reads. */
export interface AiColumn { id: ID; name: string; asks: string; said?: Record<ID, string> }
/** Whoever fits these words stands in this color. */
export interface ColorRule { id: ID; words: string; color: string; on: boolean }
/** How the page of a customer looks, and for whom: the boxes in their order, and the ones that stay away. */
export interface CustomerView { id: ID; name: string; who: 'all' | ID[]; boxes: string[]; hidden: string[] }
/** How fast an answer has to go out. */
export interface AnswerRule { id: ID; channel: Channel | 'any'; minutes: number; /** Only the hours we're open count. */ open: boolean; on: boolean }

export interface PeopleMore { gone: Gone[]; turns: Turn[]; scoreRules: ScoreRule[]; ties: Tie[]; aiColumns: AiColumn[]; colorRules: ColorRule[]; customerViews: CustomerView[]; answerRules: AnswerRule[] }

export function peopleMore(p: BusinessPlan, x: Around): PeopleMore {
  void p; const C = (i: number) => x.contacts[i % x.contacts.length].id, office = x.users.filter((u) => !u.field), who = (i: number) => (office[i % Math.max(1, office.length)] ?? x.users[0]).id;
  const rule = (id: string, when: ScoreEvent, points: number, on = true, what?: string): ScoreRule => ({ id, when, points, on, ...(what ? { what } : {}) });
  return {
    gone: [],
    turns: [{ id: 'turn_1', contactId: C(7), way: 'call', why: 'Asked for a call back in the morning', from: 'By hand', by: who(1), at: ago('mt1', 0, 1), state: 'waiting' }],
    scoreRules: [rule('sc_1', 'opened', 5), rule('sc_2', 'wrote', 3), rule('sc_3', 'booked', 10), rule('sc_4', 'paid', 15), rule('sc_5', 'noshow', -15), rule('sc_6', 'quiet', -10, true, '30'), rule('sc_7', 'pressed', 5, false)],
    ties: ([[1, 12, 'brother-in-law'], [0, 9, 'sister'], [3, 25, 'accountant'], [5, 20, 'business partner'], [15, 23, 'neighbor']] as const).map(([a, b, as], i) => ({ id: `tie_${i + 1}`, a: C(a), b: C(b), as })),
    aiColumns: [], colorRules: [],
    customerViews: [{ id: 'cview_1', name: 'Everybody', who: 'all', boxes: [], hidden: [] }],
    answerRules: [{ id: 'sla_1', channel: 'any', minutes: 60, open: true, on: true }],
  };
}
