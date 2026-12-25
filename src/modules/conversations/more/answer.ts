/** How long somebody waits for an answer already, and how long there still is: his own rule (minutes, for which channel, only in the hours we're open). */
import type { Conversation, Hours, ID, Message } from '@/types';
import type { AnswerRule } from '@/data/more/people';
import { at, addDays, MIN, minuteOf, nextOpen, startOfDay } from '@/data/hours';
import type { StoreState } from '@/store/useStore';

export interface Left { since: number; due: number; /** Minutes until then, below zero = late. */ left: number; rule: AnswerRule }
/** So many minutes later, counted only while the door is open. */
export function openLater(t: number, minutes: number, hours: Hours): number {
  let from = nextOpen(t, hours), rest = minutes; for (let i = 0; i < 30; i++) { const h = hours[new Date(from).getDay()], stay = h ? h[1] - minuteOf(from) : 0; if (rest <= stay) return from + rest * MIN; rest -= Math.max(0, stay); from = nextOpen(at(addDays(startOfDay(from), 1), 0), hours); } return from + rest * MIN;
}
const ruleFor = (s: Pick<StoreState, 'answerRules'>, x: Conversation) => s.answerRules.find((r) => r.on && r.channel === x.channel) ?? s.answerRules.find((r) => r.on && r.channel === 'any');
let kept: { on: unknown[]; min: number; map: Map<ID, Left> } | null = null;
type Need = Pick<StoreState, 'conversations' | 'messages' | 'answerRules' | 'account'>;
/** For every talk where the customer had the last word. */
export function leftOf(s: Need): Map<ID, Left> {
  const on = [s.conversations, s.messages, s.answerRules, s.account.hours], min = Math.floor(Date.now() / 60_000); if (kept && kept.min === min && kept.on.every((x, i) => x === on[i])) return kept.map;
  const by = new Map<ID, Message[]>(), map = new Map<ID, Left>(); for (const m of s.messages) { if (m.event || m.draft) continue; const l = by.get(m.conversationId); if (l) l.push(m); else by.set(m.conversationId, [m]); }
  for (const x of s.conversations) {
    if (x.group || x.archived) continue; const rule = ruleFor(s, x), l = (by.get(x.id) ?? []).sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt)); let i = l.length; while (i > 0 && l[i - 1].direction === 'inbound') i--; if (!rule || i === l.length) continue;
    const since = +new Date(l[i].createdAt), due = rule.open ? openLater(since, rule.minutes, s.account.hours) : since + rule.minutes * MIN; map.set(x.id, { since, due, left: Math.round((due - Date.now()) / MIN), rule });
  }
  kept = { on, min, map }; return map;
}
/** "12 min", "3 h", "2 days". */
export const howLong = (minutes: number) => { const n = Math.abs(minutes); return n < 1 ? 'now' : n < 60 ? `${Math.round(n)} min` : n < 1440 ? `${Math.floor(n / 60)} h` : `${Math.round(n / 1440)} ${Math.round(n / 1440) === 1 ? 'day' : 'days'}`; };
export const leftWords = (x: Left) => (x.left < 0 ? `${howLong(x.left)} late` : `${howLong(x.left)} left`);

export type Order = 'new' | 'old' | 'waits' | 'hand' | 'handold' | 'late' | 'due';
export const ORDERS: Record<Order, string> = { new: 'Latest - all messages', old: 'Oldest - all messages', hand: 'Latest - manual messages', handold: 'Oldest - manual messages', waits: 'Waiting longest first', late: 'Longest SLA overdue', due: 'Next SLA target' };
/** The same for the ear. */
export const orderSaid: Record<Order, string> = { new: 'the newest on top', old: 'the oldest on top', hand: 'by what a person wrote last, not an automation', handold: 'the ones a person wrote to the longest ago on top', waits: 'whoever waits the longest on top', late: 'the latest answers on top', due: 'the ones where the time runs out next on top' };
/** Written by a person, not by an automation. */
export const lastByHand = (s: Pick<StoreState, 'conversations' | 'messages'>): Map<ID, number> => { const m = new Map<ID, number>(); for (const x of s.messages) if (!x.event && !x.draft && !x.auto) { const t = +new Date(x.createdAt); if (t > (m.get(x.conversationId) ?? 0)) m.set(x.conversationId, t); } return m; };
type Row = { talk: Conversation; last?: Message };
export function inOrder<T extends Row>(l: T[], by: Order, s: Need): T[] {
  const t = (r: T) => +new Date(r.talk.lastMessageAt); if (by === 'new' || by === 'old') return l.sort((a, b) => (t(b) - t(a)) * (by === 'old' ? -1 : 1));
  if (by === 'hand' || by === 'handold') { const m = lastByHand(s), h = (r: T) => m.get(r.talk.id) ?? 0; return l.sort((a, b) => (h(b) - h(a)) * (by === 'handold' ? -1 : 1) || t(b) - t(a)); }
  const left = leftOf(s), FAR = 1e15, k = (r: T) => { const x = left.get(r.talk.id); return !x ? (r.last?.direction === 'inbound' ? FAR : FAR * 2) : by === 'waits' ? x.since : by === 'due' && x.left < 0 ? FAR / 2 + x.due / 1e3 : x.due; }; return l.sort((a, b) => k(a) - k(b) || t(b) - t(a));
}
