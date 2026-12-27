/** What stands behind each line of a report: a call with what came of it, a person with his points, an appointment that was moved. Page, pieces and the AI read the same. */
import type { Appointment, Call, ID, User } from '@/types';
import type { StoreState } from '@/store/useStore';
import { pick, roll } from '@/data/rand';
import { addDays, at, minuteOf, startOfDay } from '@/data/hours';
import { fullName } from '@/utils';
import { canWrite, noteOf, readCall } from '../../ai/more/callNotes';
import { numbers, type Until } from '../numbers';

type S = StoreState;

export interface CallRow { id: ID; call: Call; who: string; number: string; source: string; kind: 'In' | 'Out' | 'Missed'; came: string; keyword: string; long: number; record: boolean; first: boolean; device: string; campaign: string; flow: string; page: string; good: boolean }
const ADS = /google|facebook|instagram|ad\b|ads\b/i;
export function callRows(s: S, calls: Call[]): CallRow[] {
  const firsts = new Map<ID, string>(); for (const c of s.calls) { const w = firsts.get(c.contactId); if (!w || c.createdAt < w) firsts.set(c.contactId, c.createdAt); }
  const lines = s.phoneNumbers.length ? s.phoneNumbers : [{ id: 'one', label: 'Office' }], sells = s.products.slice(0, 6);
  return [...calls].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((c) => {
    const p = s.contacts.find((x) => x.id === c.contactId), src = p?.source ?? 'Direct', ad = s.ads.find((a) => (a.place === 'google' ? /google/i : /facebook|instagram|meta/i).test(src)), paid = ADS.test(src), web = paid || /web|site|chat|form/i.test(src), t = new Date(c.createdAt), late = t.getHours() < 9 || t.getHours() >= 18;
    const good = !!p && (s.opportunities.some((o) => o.contactId === p.id && o.status !== 'lost') || s.appointments.some((a) => a.contactId === p.id && a.status !== 'cancelled'));
    return { id: c.id, call: c, who: p ? fullName(p) : 'Unknown', number: (c.direction === 'outbound' ? lines[0] : pick<{ label: string }>(`${c.contactId}line`, lines)).label, source: src, kind: c.direction === 'missed' ? 'Missed' : c.direction === 'outbound' ? 'Out' : 'In',
      came: noteOf(s, c.id)?.outcome ?? (canWrite(c) ? readCall(s, c).outcome : c.direction === 'missed' ? (c.voicemailTranscript ? 'Left a message' : 'Nobody picked up') : 'Not written down'), keyword: paid && /google/i.test(src) && sells.length ? `${pick(`${c.contactId}kw`, sells).name.toLowerCase().split(',')[0]} near me` : '', long: c.durationSec, record: !!c.lines?.length,
      first: firsts.get(c.contactId) === c.createdAt, device: roll(`${c.contactId}dev`) < 0.74 ? 'Cell phone' : 'Landline', campaign: paid ? ad?.name ?? '' : '', flow: c.direction === 'outbound' ? '' : c.ai ? 'The phone AI picks up' : late ? 'After hours' : 'Rings everybody', page: web && s.pages.length ? pick(`${c.contactId}pg`, s.pages).name : '', good };
  });
}

/** Each place the callers came from: how many calls, how many of those people became a won deal, and how long they talk. Everybody counts once, however often he called. */
export function sourcesOf(s: S, rows: CallRow[]) {
  return [...new Set(rows.map((x) => x.source))].filter(Boolean).map((source) => { const l = rows.filter((x) => x.source === source), who = new Set(l.map((x) => x.call.contactId)), won = s.opportunities.filter((o) => o.status === 'won' && who.has(o.contactId)), took = l.filter((x) => x.long > 0); return { id: source, source, calls: l.length, won: won.length, money: won.reduce((n, o) => n + o.monetaryValue, 0), long: took.length ? Math.round(took.reduce((n, x) => n + x.long, 0) / took.length) : 0 }; }).sort((a, b) => b.calls - a.calls || b.won - a.won);
}

/** Whose name stands on top, and why. What each thing is worth is a setting of his own. */
export const WORTH = [['won', 'A won deal', 10], ['came', 'An appointment that came', 5], ['calls', 'A call', 2], ['tasks', 'A task done', 2], ['messages', 'A message', 1]] as const;
export type Worth = (typeof WORTH)[number][0];
export const worthOf = (s: Pick<S, 'prefs'>, k: Worth) => Number(s.prefs.find((p) => p.id === `points.${k}`)?.value ?? WORTH.find((w) => w[0] === k)![2]);
export interface Best { id: ID; u: User; points: number; rank: number; won: number; money: number; lost: number; open: number; share: number; sms: number; email: number; messages: number; calls: number; auto: number; manual: number; dialer: number; incoming: number; came: number; tasks: number }
export function best(s: S, days: number, line = '', until?: Until): Best[] {
  const n = numbers(s, days, until);
  const l = n.team.map((t) => {
    const deals = s.opportunities.filter((o) => o.ownerId === t.id && (!line || o.pipelineId === line)), won = deals.filter((o) => o.status === 'won'), lost = deals.filter((o) => o.status === 'lost').length, wrote = s.messages.filter((m) => m.by === t.id && !m.event && n.inside(m.createdAt)), out = n.calls.filter((c) => c.answeredBy === t.id);
    const manual = s.turns.filter((x) => x.by === t.id && x.way === 'call' && x.state === 'done' && n.inside(x.doneAt)).length, incoming = out.filter((c) => c.direction === 'inbound').length, came = n.apps.filter((a) => a.userId === t.id && a.status === 'showed').length, auto = out.filter((c) => c.direction === 'outbound' && c.ai).length;
    const x = { id: t.id, u: t.u, won: won.length, money: won.reduce((a, o) => a + o.monetaryValue, 0), lost, open: deals.filter((o) => o.status === 'open').length, share: won.length + lost ? Math.round((won.length / (won.length + lost)) * 100) : 0, sms: wrote.filter((m) => m.channel !== 'email').length, email: wrote.filter((m) => m.channel === 'email').length, messages: wrote.length, calls: out.length + manual, auto, manual, dialer: out.filter((c) => c.direction === 'outbound' && !c.ai).length, incoming, came, tasks: t.tasks, points: 0, rank: 0 };
    x.points = x.won * worthOf(s, 'won') + x.came * worthOf(s, 'came') + x.calls * worthOf(s, 'calls') + x.tasks * worthOf(s, 'tasks') + x.messages * worthOf(s, 'messages'); return x;
  }).sort((a, b) => b.points - a.points); l.forEach((x, i) => { x.rank = i && l[i - 1].points === x.points ? l[i - 1].rank : i + 1; }); return l;
}
export const BY = [['points', 'Most points'], ['money', 'Most won'], ['calls', 'Most calls'], ['messages', 'Most messages'], ['came', 'Most appointments that came'], ['share', 'Efficiency']] as const;
export type By = (typeof BY)[number][0];

export interface VisitRow { id: ID; a: Appointment; who: string; email: string; phone: string; calendar: string; owner: string; made: string; by: string; mode: string; source: string; outcome: string; /** Where it stood before, the last time it was moved. */ was?: string; times: number }
/** Where it stood before it was moved: kept in the store, and for what was there from the start one in six was moved once. */
export function movedFrom(a: Appointment): { from: string; at: string }[] {
  if (a.moved?.length) return a.moved; if (a.online || a.blocked || !/^appt_(?!new)/.test(a.id) || roll(`${a.id}mv`) > 0.17) return []; const d = startOfDay(+new Date(a.startTime)), back = 2 + Math.floor(roll(`${a.id}bk`) * 4); let day = addDays(d, -back); while ([5, 6].includes(new Date(day).getDay())) day = addDays(day, -1); return [{ from: new Date(at(day, Math.min(960, Math.max(570, minuteOf(+new Date(a.startTime)) + (roll(`${a.id}h`) < 0.5 ? 60 : -60))))).toISOString(), at: new Date(at(addDays(day, day - Date.now() > 0 ? -7 : -1), 690)).toISOString() }];
}
const OUT = { showed: 'Came', no_show: 'Didn\'t come', cancelled: 'Cancelled', confirmed: 'Confirmed', unconfirmed: 'Not confirmed' } as const;
export function visitRows(s: S, l: Appointment[]): VisitRow[] {
  return l.map((a) => { const c = s.contacts.find((x) => x.id === a.contactId), mv = movedFrom(a), place = a.location ?? '', sold = s.invoices.some((v) => v.contactId === a.contactId && v.status === 'paid' && v.issuedAt >= a.startTime);
    return { id: a.id, a, who: c ? fullName(c) : '', email: c?.email ?? '', phone: c?.phone ?? '', calendar: s.calendars.find((x) => x.id === a.calendarId)?.name ?? '', owner: s.users.find((u) => u.id === a.userId)?.name ?? '', made: a.createdAt ?? new Date(+new Date(a.startTime) - (2 + Math.floor(roll(`${a.id}cr`) * 9)) * 864e5).toISOString(), by: a.online ? 'The customer, online' : /ai|assistant/i.test(a.notes ?? '') ? 'The AI' : s.users.find((u) => u.id === (a.userId ?? ''))?.name ?? 'The office', mode: /zoom|video|meet/i.test(place) ? 'By video' : /phone|call/i.test(place) ? 'By phone' : 'In person', source: a.online ? 'Booking page' : c?.source ?? '', outcome: a.status === 'showed' && sold ? 'Came, and paid' : OUT[a.status], was: mv.at(-1)?.from, times: mv.length }; });
}
export const mmss = (n: number) => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;

/** "missed", "from Google", "for the first time", "booked", "Moishe": which lines he means. Nothing said: all of them. */
export function callsFor(l: CallRow[], words: string): CallRow[] {
  let w = ` ${words.toLowerCase().replace(/[.,!?"]/g, ' ')} `, out = l; const cut = (re: RegExp, f: (x: CallRow) => boolean) => { if (re.test(w)) { w = w.replace(re, ' '); out = out.filter(f); } };
  cut(/\bmissed\b|nobody (picked|answered)( up)?|unanswered/, (x) => x.kind === 'Missed'); cut(/\b(incoming|came in|inbound)\b/, (x) => x.kind !== 'Out'); cut(/\b(outgoing|went out|outbound|we made|we called)\b/, (x) => x.kind === 'Out'); cut(/\b(for the )?first[- ]time( callers?)?\b|\bnew (people|customers|callers)\b/, (x) => x.first); cut(/\b(qualified|good|serious)( leads?| ones)?\b/, (x) => x.good); cut(/\b(by |the )?(phone )?ai\b/, (x) => !!x.call.ai); cut(/\brecord(ed|ings?)\b/, (x) => x.record); cut(/\bcell( ?phones?)?\b|\bmobile\b/, (x) => x.device === 'Cell phone'); cut(/\blandlines?\b/, (x) => x.device === 'Landline'); cut(/\blong(er)?\b/, (x) => x.long >= 120);
  for (const [k, of] of [['came', l.map((x) => x.came)], ['source', l.map((x) => x.source)], ['number', l.map((x) => x.number)], ['campaign', l.map((x) => x.campaign)]] as const) for (const v of [...new Set(of)].filter(Boolean).sort((a, b) => b.length - a.length)) { const q = v.toLowerCase(), i = w.indexOf(` ${q}`); if (i >= 0) { w = w.replace(q, ' '); out = out.filter((x) => x[k] === v); break; } }
  const rest = w.replace(/\b(all|every|the|calls?|from|with|that|which|were|was|who|by|of|and|on|in|last|this|past|week|month|year|quarter|days?|\d+|me|show|only|just|came|got|ones|everything|people|our|my|we|had|did|them|it)\b/g, ' ').trim().split(/\s+/).filter((x) => x.length > 2);
  return rest.length ? out.filter((x) => rest.every((r) => `${x.who} ${x.came} ${x.source} ${x.keyword} ${x.page}`.toLowerCase().includes(r))) : out;
}
