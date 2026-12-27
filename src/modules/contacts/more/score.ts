/** Points for customers ("Engagement score"): what they did in the last 90 days gives or takes points, by his own rules. What he gives by hand comes on top (customFields.leadScore, the one automations hear). */
import type { ID } from '@/types';
import type { ScoreEvent, ScoreRule } from '@/data/more/people';
import { DAY } from '@/data/hours';
import type { StoreState } from '@/store/useStore';

/** What happened, as he says it: once for the page, once in the past for one customer. */
export const EVENTS: Record<ScoreEvent, [says: string, did: string]> = {
  opened: ['Opens an email', 'opened an email'], pressed: ['Presses a link', 'pressed a link'], wrote: ['Writes to us', 'wrote to us'], called: ['Calls us', 'called us'], booked: ['Books an appointment', 'booked an appointment'], came: ['Comes to the appointment', 'came to the appointment'], noshow: ['Doesn\'t come', 'didn\'t come'],
  form: ['Fills in a form', 'filled in a form'], paid: ['Pays a bill', 'paid a bill'], late: ['Has a late bill', 'has a late bill'], signed: ['Signs a paper', 'signed a paper'], review: ['Leaves 4 or 5 stars', 'left 4 or 5 stars'], quiet: ['Doesn\'t answer', 'didn\'t answer'], tag: ['Has the tag', 'has the tag'],
};
export const ruleWords = (r: ScoreRule) => (r.when === 'quiet' ? `${EVENTS.quiet[0]} in ${r.what || 30} days` : r.when === 'tag' ? `Has the tag "${r.what || '...'}"` : EVENTS[r.when][0]);
export const signed = (n: number) => `${n < 0 ? '−' : '+'}${Math.abs(n)}`;
export interface Part { rule: ScoreRule; times: number; points: number }
export interface Score { total: number; hand: number; parts: Part[] }

type Need = Pick<StoreState, 'contacts' | 'conversations' | 'messages' | 'appointments' | 'invoices' | 'links' | 'forms' | 'surveys' | 'papers' | 'reviews' | 'calls' | 'scoreRules' | 'prefs'>;
const KEYS = ['contacts', 'conversations', 'messages', 'appointments', 'invoices', 'links', 'forms', 'surveys', 'papers', 'reviews', 'calls', 'scoreRules'] as const;
let kept: { on: unknown[]; day: string; map: Map<ID, Score> } | null = null;
export const scoreOn = (s: Pick<StoreState, 'prefs'>) => s.prefs.find((p) => p.id === 'score.on')?.value !== false;
/** Everybody's points, counted once for each state of the store. */
export function scores(s: Need): Map<ID, Score> {
  const on = KEYS.map((k) => s[k] as unknown), day = new Date().toDateString(); if (kept && kept.day === day && kept.on.every((x, i) => x === on[i])) return kept.map;
  const from = Date.now() - 90 * DAY, n = new Map<string, number>(), fresh = (iso?: string) => !!iso && +new Date(iso) > from, add = (id: ID | undefined, e: ScoreEvent) => { if (id) n.set(`${id}|${e}`, (n.get(`${id}|${e}`) ?? 0) + 1); }, whose = new Map(s.conversations.map((v) => [v.id, v.contactId])), heard = new Map<ID, number>();
  for (const m of s.messages) { if (m.event || m.draft) continue; const id = whose.get(m.conversationId); if (!id) continue; if (m.direction === 'inbound') heard.set(id, Math.max(heard.get(id) ?? 0, +new Date(m.createdAt))); if (!fresh(m.createdAt) || m.channel === 'call') continue; if (m.direction === 'inbound') add(id, 'wrote'); else if (m.channel === 'email' && m.status === 'read') add(id, 'opened'); }
  for (const k of s.calls) { heard.set(k.contactId, Math.max(heard.get(k.contactId) ?? 0, +new Date(k.createdAt))); if (fresh(k.createdAt) && k.direction !== 'outbound') add(k.contactId, 'called'); }
  for (const a of s.appointments) if (!a.blocked && fresh(a.startTime)) { if (a.status === 'no_show') add(a.contactId, 'noshow'); else if (a.status !== 'cancelled') { add(a.contactId, 'booked'); if (a.status === 'showed') add(a.contactId, 'came'); } }
  for (const v of s.invoices) { if (v.status === 'paid' && fresh(v.paidAt ?? v.issuedAt)) add(v.contactId, 'paid'); if (v.status === 'overdue') add(v.contactId, 'late'); }
  for (const l of s.links) for (const c of l.clicks) if (fresh(c.at)) add(c.contactId, 'pressed'); for (const f of [...s.forms, ...s.surveys]) for (const r of f.rows) if (fresh(r.at)) add(r.contactId, 'form'); for (const p of s.papers) if (fresh(p.signedAt)) add(p.contactId, 'signed'); for (const r of s.reviews) if (r.rating > 3 && fresh(r.createdAt)) add(r.contactId, 'review');
  const map = new Map<ID, Score>(), rules = s.scoreRules.filter((r) => r.on);
  for (const c of s.contacts) {
    const quiet = (Date.now() - Math.max(heard.get(c.id) ?? 0, +new Date(c.createdAt))) / DAY, parts: Part[] = []; for (const rule of rules) { const times = rule.when === 'quiet' ? +(quiet > (Number(rule.what) || 30)) : rule.when === 'tag' ? +c.tags.some((t) => t.toLowerCase() === (rule.what ?? '').toLowerCase()) : n.get(`${c.id}|${rule.when}`) ?? 0; if (times) parts.push({ rule, times, points: times * rule.points }); }
    const hand = Number(c.customFields.leadScore ?? 0) || 0; map.set(c.id, { total: hand + parts.reduce((a, p) => a + p.points, 0), hand, parts });
  }
  kept = { on, day, map }; return map;
}
export const scoreOf = (s: Need, id: ID): number => scores(s).get(id)?.total ?? 0;
export const heat = (n: number): 'green' | 'orange' | 'gray' => (n >= 30 ? 'green' : n >= 10 ? 'orange' : 'gray');
/** "8, wrote to us 3 times, didn't come once", for the ear. */
export const whyWords = (x: Score) => [...x.parts].sort((a, b) => Math.abs(b.points) - Math.abs(a.points)).slice(0, 3).map((p) => `${p.rule.when === 'quiet' ? `didn't answer in ${p.rule.what || 30} days` : p.rule.when === 'tag' ? `has the tag ${p.rule.what}` : EVENTS[p.rule.when][1]}${p.times > 1 ? ` ${p.times} times` : ''} ${p.points < 0 ? `takes ${-p.points}` : `gives ${p.points}`}`).concat(x.hand ? [`${x.hand} by hand`] : []).join(', ');
/** What he said happens, as one of ours. */
export function eventMeant(w: string): Pick<ScoreRule, 'when' | 'what'> | undefined {
  const l = w.toLowerCase(), days = l.match(/(\d+)\s*(day|week|month)/), tag = l.match(/\btag(?:ged)?\s+(?:as |with |is )?"?([\p{L}\p{N} -]+?)"?$/u) ?? l.match(/\bis (?:a )?(vip|regular)\b/);
  if (tag) return { when: 'tag', what: tag[1].trim() }; if (/no[- ]?show|(did|does|do)n'?t (come|show)|not come|stood us up/.test(l)) return { when: 'noshow' }; if (/quiet|(did|does|do)n'?t (answer|reply|write|respond)|no answer|not? (answer|heard)|silen/.test(l)) return { when: 'quiet', what: String(days ? Number(days[1]) * (days[2] === 'week' ? 7 : days[2] === 'month' ? 30 : 1) : 30) };
  if (/\b(open|read)/.test(l) && /mail|newsletter|it|them/.test(l)) return { when: 'opened' }; if (/link|click|press/.test(l)) return { when: 'pressed' }; if (/late|overdue|(did|does|do)n'?t pay|unpaid|owes/.test(l)) return { when: 'late' }; if (/\bpa(y|id|ys)|bill|invoice/.test(l)) return { when: 'paid' };
  if (/review|star/.test(l)) return { when: 'review' }; if (/sign|contract|agreement/.test(l)) return { when: 'signed' }; if (/form|survey|quiz/.test(l)) return { when: 'form' }; if (/call|phone/.test(l)) return { when: 'called' }; if (/\b(comes?|came|shows? up|showed)\b/.test(l)) return { when: 'came' }; if (/book|appointment|visit|time/.test(l)) return { when: 'booked' }; if (/writ|text|message|answer|repl|mail/.test(l)) return { when: 'wrote' }; return undefined;
}
