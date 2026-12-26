/**
 * What the thinking part has to know to answer at once (Dec 25: eight of ten sentences go there). It got the calendar, ten bills and forty names, and nothing about the ONE he names: "When does Horowitz's lease
 * end" had to look first, and a look is a second round, twice the wait. So: everything that stands about whoever and whatever his last words name, and his own lists by
 * name. (The orders nearest to his words, as a hint, were tried too: the right one was among nine in 11 of 21, and a hint that's wrong every second time is worse than none.) `node scripts/check-knows.mjs`.
 */
import { carries } from '@/visit/whole';
import type { Store } from './types';

type Contact = Store['contacts'][number]; type List = Store['lists'][number];
const low = (t: string) => t.toLowerCase().replace(/[’`]/g, "'").replace(/'s\b|s'(?=\s|$)/g, '').replace(/[^\p{L}\p{N}' ]/gu, ' ').replace(/\s+/g, ' ').trim();
const full = (c?: Contact) => (c ? `${c.firstName} ${c.lastName}`.trim() : ''), usd = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;
const on = (t?: string) => { if (!t) return ''; const d = new Date(/^\d{4}-\d\d-\d\d$/.test(t) ? `${t}T12:00` : t), n = Math.round((new Date(d).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 864e5); return Number.isNaN(+d) ? '' : n === 0 ? 'today' : n === 1 ? 'tomorrow' : n === -1 ? 'yesterday' : d.toLocaleDateString('en-US', { weekday: n > 0 && n < 7 ? 'long' : undefined, month: 'short', day: 'numeric', year: Math.abs(n) > 300 ? 'numeric' : undefined }); };
const clock = (t: string) => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(':00', '');
/** One line of a list of his, with what stands over each column. */
const row = (s: Store, l: List, r: List['rows'][number]) => l.fields.map((f) => { const v = r.values[f.id]; if (v === undefined || v === '' || v === false) return ''; const c = s.contacts.find((x) => x.id === v), u = s.users.find((x) => x.id === v), o = c || u ? undefined : s.lists.flatMap((y) => y.rows.map((z) => ({ y, z }))).find((x) => x.z.id === v); return `${f.name}: ${c ? full(c) : u ? u.name : o ? String(o.z.values[o.y.fields[0].id]) : /date/.test(f.type) || /^\d{4}-\d\d-\d\d(T|$)/.test(String(v)) ? on(String(v)) : v === true ? 'yes' : f.type === 'money' ? usd(Number(v)) : v}`; }).filter(Boolean).join(', ');

/** Of many lines the ones that aren't settled, else the newest. */
const open_ = (l: List, r: List['rows']) => { const o = r.filter((x) => !/\b(?:paid|done|closed|passed|returned|over)\b/i.test(l.fields.map((f) => String(x.values[f.id] ?? '')).join(' '))); return (o.length ? o : r).slice(-2); };
/** Everything that stands about one customer, in the words somebody would ask for it. */
export function about(s: Store, c: Contact): string {
  const l: string[] = [], who = (id?: string) => s.users.find((u) => u.id === id)?.name.split(' ')[0] ?? '', now = Date.now(), mine = <T extends { contactId?: string }>(x: T[]) => x.filter((y) => y.contactId === c.id);
  for (const o of mine(s.opportunities).slice(0, 3)) { const p = s.pipelines.find((x) => x.id === o.pipelineId), st = p?.stages.find((x) => x.id === o.stageId)?.name, h = who((o as { ownerId?: string; assignedTo?: string }).ownerId ?? (o as { assignedTo?: string }).assignedTo); l.push(`${o.name}, ${usd(o.monetaryValue)}, ${o.status === 'open' ? `stands at "${st}"` : o.status}${h ? `, ${h} has it` : ''}`); }
  const jobs = mine(s.jobs).filter((j) => !j.cancelled && !j.siteOf), v = s.visits.filter((x) => x.status !== 'cancelled' && s.jobs.some((j) => j.id === x.jobId && j.contactId === c.id && !j.cancelled)).sort((x, y) => +new Date(x.start) - +new Date(y.start));
  for (const j of (jobs.some((x) => !x.closed) ? jobs.filter((x) => !x.closed) : jobs).slice(-2)) l.push(`job ${j.number} ${j.title}${j.closed ? ', closed' : j.action ? `, needs: ${j.action}` : ''}`);
  for (const x of v.filter((y) => y.status === 'checkedin' || y.status === 'onway').slice(0, 1)) l.push(`${x.userIds.map(who).filter(Boolean).join(' and ') || 'somebody'} ${x.status === 'onway' ? 'is on the way there now' : `is there now, since ${clock(x.start)}`}`);
  for (const x of v.filter((y) => y.status === 'pending' && +new Date(y.end) > now).slice(0, 2)) l.push(`coming: ${x.userIds.map(who).filter(Boolean).join(' and ') || 'nobody yet'} goes there ${on(x.start)} ${clock(x.start)}, ${x.title}`); const did = v.filter((y) => y.status === 'completed' || y.status === 'noshow').at(-1); if (did) l.push(`last there: ${did.userIds.map(who).filter(Boolean).join(' and ') || 'you'}, ${on(did.start)}, ${did.title}${did.status === 'noshow' ? ', nobody was home' : ''}`);
  const a = mine(s.appointments).filter((x) => x.status !== 'cancelled').sort((x, y) => +new Date(x.startTime) - +new Date(y.startTime)), next = a.filter((x) => +new Date(x.endTime) > now && !(x as { blocked?: boolean }).blocked).slice(0, 2), was = a.filter((x) => +new Date(x.endTime) <= now).at(-1);
  for (const x of next) l.push(`coming: ${x.title}, ${on(x.startTime)} ${clock(x.startTime)}${who((x as { userId?: string }).userId) ? ` with ${who((x as { userId?: string }).userId)}` : ''}`); if (was) l.push(`last time: ${was.title}, ${on(was.startTime)}${was.status === 'no_show' ? ', didn\'t come' : ''}`);
  for (const i of mine(s.invoices).slice(0, 4)) l.push(`bill ${i.number} ${usd(i.total)} ${i.status === 'paid' ? `paid ${on((i as { paidAt?: string }).paidAt)}` : i.status === 'draft' ? 'not sent yet' : `not paid, due ${on(i.dueAt)}`}`.trim());
  for (const e of mine(s.estimates).slice(0, 2)) l.push(`price ${e.name} ${usd(e.lineItems.reduce((n, y) => n + (y.unitPrice ?? 0) * ((y as { qty?: number }).qty ?? 1), 0))} ${e.status === 'accepted' ? 'he said yes' : e.status === 'sent' ? `sent ${on(e.issuedAt)}, no answer yet` : e.status}`);
  for (const p of mine(s.papers).slice(0, 3)) l.push(`paper "${p.title}" ${p.status === 'completed' ? 'signed' : p.status === 'waiting' ? 'not signed yet' : p.status}`);
  for (const y of s.lists) for (const r of open_(y, y.rows.filter((z) => Object.values(z.values).includes(c.id)))) l.push(`${y.one}: ${row(s, y, r)}`);
  const m = s.messages.filter((x) => s.conversations.some((y) => y.id === x.conversationId && y.contactId === c.id) && x.body && x.channel !== 'call').sort((x, y) => +new Date(x.createdAt) - +new Date(y.createdAt)).slice(-2); for (const x of m) l.push(`${x.direction === 'inbound' ? 'wrote' : 'we wrote'} ${on(x.createdAt)}: "${x.body.slice(0, 90)}"`);
  for (const t of s.tasks.filter((x) => x.contactId === c.id && x.status === 'open').slice(0, 2)) l.push(`to do for ${who(t.assigneeId) || 'somebody'}: ${t.title}`);
  return `${full(c)}${(c as { town?: string; city?: string }).city ? ` (${(c as { city?: string }).city})` : ''}: ${l.join('; ') || 'nothing is open'}`;
}
/** What one of his own people does. */
function man(s: Store, u: Store['users'][number]): string {
  const now = Date.now(), v = s.visits.filter((x) => x.userIds.includes(u.id) && x.status !== 'cancelled' && +new Date(x.end) > now).sort((x, y) => +new Date(x.start) - +new Date(y.start)).slice(0, 4).map((x) => `${full(s.contacts.find((c) => c.id === s.jobs.find((j) => j.id === x.jobId)?.contactId))} ${on(x.start)} ${clock(x.start)}`), a = v.length ? [] : s.appointments.filter((x) => (x as { userId?: string }).userId === u.id && x.status !== 'cancelled' && +new Date(x.endTime) > now).sort((x, y) => +new Date(x.startTime) - +new Date(y.startTime)).slice(0, 4).map((x) => `${full(s.contacts.find((c) => c.id === x.contactId))} ${on(x.startTime)} ${clock(x.startTime)}`), t = s.tasks.filter((x) => x.assigneeId === u.id && x.status === 'open').slice(0, 3).map((x) => x.title);
  return `${u.name}, one of his own people: ${[v.length || a.length ? `goes to ${[...v, ...a].join(', ')}` : 'nothing on the calendar', t.length ? `to do: ${t.join(', ')}` : ''].filter(Boolean).join('; ')}`;
}
/** Whoever his words name, or mean with "him" and "it" (`ids`), and whatever of his they name. */
export function knows(words: string, s: Store, ids: (string | undefined)[] = []): string {
  const w = ` ${low(words)} `, has = (n?: string) => !!n && n.length > 2 && w.includes(` ${low(n)} `), out: string[] = [], bit = new Set<string>();
  const last = s.contacts.filter((c) => has(c.lastName)), people = [...last.filter((c) => has(c.firstName) || last.filter((x) => x.lastName === c.lastName).length === 1), ...last, ...s.contacts.filter((c) => has(c.firstName) && !s.users.some((u) => has(u.name.split(' ')[0])))], l = [...new Set([...people, ...ids.map((id) => s.contacts.find((c) => c.id === id)).filter((c): c is Contact => !!c)])].slice(0, 3);
  for (const c of l) { out.push(`- ${about(s, c)}`); low(full(c)).split(' ').forEach((x) => bit.add(x)); }
  for (const u of s.users.filter((x) => !x.isCurrentUser && has(x.name.split(' ')[0])).slice(0, 2)) { out.push(`- ${man(s, u)}`); bit.add(low(u.name.split(' ')[0])); }
  // a thing by its name: "the Suburban", "3B", "Highview 4", "the Miami trip"
  const said = carries(words).map((x) => low(x)).filter((x) => x.length > 2 && !bit.has(x)), codes = (words.match(/\b\d{1,4}[A-Za-z]?\b/g) ?? [])
    .map((x) => x.toLowerCase()), hits: { t: string; n: number; of?: string }[] = [];
  if (said.length || codes.length) { for (const y of s.lists) for (const r of y.rows) { const name = low(String(r.values[y.fields[0].id] ?? '')), t = ` ${name} `, k = said.filter((x) => t.includes(` ${x} `) || t.includes(` ${x.replace(/s$/, '')} `)).length, d = codes.filter((x) => t.includes(` ${x} `) || y.fields.some((f) => String(r.values[f.id] ?? '').toLowerCase() === x)).length, n = k + (k || codes.some((x) => x.length > 1) ? d : 0); // "Highview 4": the 4 only counts with the house, "3B" by itself 
      if (n) hits.push({ t: `- ${y.one}: ${row(s, y, r)}`, n, of: y.id }); }
    for (const p of s.products) { const n = said.filter((x) => ` ${low(p.name)} `.includes(` ${x.replace(/s$/, '')}`)).length; if (n) hits.push({ t: `- on the price list: ${p.name}, ${usd(p.price)}`, n: n - 0.5 }); } for (const o of s.opportunities) { if (l.some((c) => c.id === o.contactId)) continue; const n = said.filter((x) => ` ${low(o.name)} `.includes(` ${x} `)).length; if (n > 0) hits.push({ t: `- ${o.name}, ${usd(o.monetaryValue)}, ${o.status === 'open' ? `stands at "${s.pipelines.find((p) => p.id === o.pipelineId)?.stages.find((x) => x.id === o.stageId)?.name}"` : o.status}`, n: n - 0.2 }); } }
  const top = Math.max(0, ...hits.map((x) => x.n)); const best = hits.filter((x) => x.n >= top - 0.5), of = (x: { of?: string }) => best.filter((y) => y.of && y.of === x.of); /* the newest two of each list, no page of paid months */
  out.push(...best.filter((x) => !x.of || of(x).length < 4 || of(x).slice(-2).includes(x)).sort((x, y) => y.n - x.n).slice(0, 6).map((x) => x.t)); return out.join('\n').slice(0, 5200);
}
/** His own lists: that they're there, and what can be asked of them. */
export const lists = (s: Store): string => s.lists.slice(0, 9).map((l) => `${l.many} (${l.fields.map((f) => f.name).join(', ')}), ${l.rows.length} lines`).join('; ');
