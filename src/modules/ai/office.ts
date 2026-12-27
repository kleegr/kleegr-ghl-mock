/**
 * Office jobs that run without a customer: on a clock or when something happens. Each run really does its
 * piece of work on the store. What goes out to a customer waits for a yes, unless the owner took that off.
 */
import type { ID, OfficeAgent } from '@/types';
import { addDays, at, DAY, startOfDay } from '@/data/hours';
import { isMade, spoken, usd } from '@/store/base';
import { useStore } from '@/store/useStore';
import { answer, onDay, unpaid, waiting } from './ask';
import { nameOf, type State } from './askRead';
import { doDeed, readDeed } from './deeds';
import { choreLine, choreName, EVENTS, happened, reaches, readChore, runChore, type Event } from './more/chores';
import './more/talk';
import { JOB_NAME, jobIn, runMore, type MoreJob } from './more/jobs';

type Job = 'review' | 'brief' | 'morning' | 'post' | 'mail' | 'words' | 'chore' | MoreJob;
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const low = (w: string) => (/^[A-Z][a-z]/.test(w) ? w[0].toLowerCase() + w.slice(1) : w), cap = (w: string) => (w ? w[0].toUpperCase() + w.slice(1) : w);
const clock = (m: number) => new Date(at(startOfDay(Date.now()), m)).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

/** His own words, read as whom it's about and what to do with them. */
const choreOf = (a: Pick<OfficeAgent, 'about'> & { starts?: string }, s = useStore.getState()) => readChore(a.about, eventOf(a.starts ?? startsIn(a.about)), s);
export function jobOf(a: Pick<OfficeAgent, 'name' | 'about'> & { starts?: string }): Job {
  const w = `${a.name} ${a.about}`.toLowerCase();
  const more = jobIn(w); if (more) return more; if (/^(new deal brief|morning mail|social media posting|email campaign)$/i.test(a.name)) return /deal/i.test(a.name) ? 'brief' : /mail$/i.test(a.name) ? 'morning' : /post/i.test(a.name) ? 'post' : 'mail'; if (/ask.* review|review request/.test(w) && !/ and |every new review/.test(a.about.toLowerCase())) return 'review'; if (choreOf(a)) return 'chore'; return /ask.* review|review request/.test(w) ? 'review' : /new deal|every deal|deal brief/.test(w) ? 'brief' : /morning mail|today'?s appointments/.test(w) ? 'morning' : /\bposts?\b|social/.test(w) ? 'post' : /campaign|newsletter|writes? (the|an) email|\b(e-?mail|text|write to|send)\b.*\b(everybody|everyone|all (the |our |my )?(customers|clients|contacts|people|patients))\b(?!.*\b(ow(e|es|ing)|pay|paid|bills?|invoices?)\b)/.test(w) ? 'mail' : 'words';
}
/** Does this job write to a customer? Only then there's something to say yes to. */
export const reachesOut = (a: OfficeAgent) => { const j = jobOf(a); if (j === 'chore') return reaches(choreOf(a)!); return j === 'review' || (j === 'words' && !!readDeed(taskIn(a.about), useStore.getState())?.deed); };

// ── when it starts ────────────────────────────────────────────────────────
/** "every Sunday at 9", "when a job is done", "each morning": in the words that stand on the page. */
export function startsIn(words: string): string {
  const w = words.toLowerCase(), t = w.match(/\bat (\d{1,2})(?::(\d\d))? ?(am|pm)?/), hour = t ? ((Number(t[1]) % 12) + (t[3] === 'pm' || (!t[3] && Number(t[1]) < 7) ? 12 : 0)) * 60 + Number(t[2] ?? 0) : undefined, day = DAYS.find((d) => w.includes(d.toLowerCase()));
  if (/new (deal|job|order)|deal (comes|is made)/.test(w) && !/every (day|morning|week)/.test(w)) return 'A new deal';
  if (/(job|work|appointment|visit) (is |was )?(done|finished|complete|over|marked complete)|after (a|the|every|each) (job|appointment|visit)/.test(w)) return 'A job is marked complete';
  const often = /\b(every|each) (other |\d+ |two )?(day|weekday|morning|evening|night|week|month|sunday|monday|tuesday|wednesday|thursday|friday)|\b(daily|weekly|monthly)\b/.test(w), ev = often ? undefined : EVENTS.find((e) => e.says.test(words)); if (ev) return ev.starts;
  if (/new (customer|contact|client|lead|patient|student)/.test(w) && !often) return 'A new customer';
  if (/(fills?|filled) (in|out)|\bform\b/.test(w)) return 'Somebody fills in the form';
  if (/every month|monthly|once a month/.test(w)) return `The first of the month, ${clock(hour ?? 540)}`;
  if (/every (two|2|other) weeks?/.test(w)) return 'Every 2 weeks'; if (day) return `Every ${day}, ${clock(hour ?? 540)}`; if (/every week|weekly|once a week/.test(w)) return `Every Sunday, ${clock(hour ?? 540)}`;
  if (/evening|night|end of (the )?day/.test(w)) return `Every weekday, ${clock(hour ?? (/friday/.test(w) ? 720 : 1050))}`; return `Every weekday, ${clock(hour ?? 480)}`;
}
export const STARTS = ['Every weekday, 8:00 AM', 'Every Sunday, 9:00 AM', 'Every 2 weeks', 'A new deal', 'A job is marked complete', 'A new customer', 'Somebody fills in the form', ...EVENTS.map((e) => e.starts), 'The first of the month, 9:00 AM'];
const eventOf = (starts: string): Event | undefined => EVENTS.find((e) => e.starts === starts)?.key ?? (/new deal/i.test(starts) ? 'deal' : /complete/i.test(starts) ? 'done' : /new customer/i.test(starts) ? 'customer' : /form/i.test(starts) ? 'form' : undefined);
/** The moments a clock job falls due between two times. Never on a day the business is closed. */
function moments(starts: string, from: number, to: number, s: State): number[] {
  const m = starts.match(/(\d{1,2}):(\d\d) (AM|PM)/i), minutes = m ? ((Number(m[1]) % 12) + (/pm/i.test(m[3]) ? 12 : 0)) * 60 + Number(m[2]) : 540, day = DAYS.findIndex((d) => starts.includes(d)), out: number[] = []; if (eventOf(starts)) return out;
  for (let d = startOfDay(from); d <= to; d = addDays(d, 1)) { const w = new Date(d).getDay(), h = s.account.hours[w], t = at(d, minutes); if (!h || (w === 5 && minutes >= 780) || t <= from || t > to) continue; if (/first of the month/i.test(starts)) { const n = new Date(d).getDate(); let k = n - 1, open = false; for (; k > 0 && !open; k--) open = !!s.account.hours[new Date(addDays(d, -k)).getDay()]; if (!open && n < 8) out.push(t); continue; } if (/2 weeks/.test(starts) ? w === 0 && Math.round(d / DAY / 7) % 2 === 0 : day < 0 || day === w) out.push(t); } return out;
}
/** The work in his sentence, without the "every Sunday" and the "tell me". */
export const taskIn = (words: string) => words.replace(/\bhow much (did )?we (sold|sell|made|make|earned?|took in|take in)\b/i, 'how much came in').replace(/^\s*(when|whenever|after|each time)\b[^,]*,\s*/i, '').replace(/\b(every|each) (other |2 |two )?(weekday|morning|evening|day|weeks?|sunday|monday|tuesday|wednesday|thursday|friday)s?( (morning|evening))?\b/gi, '').replace(/\b(once a week|weekly|daily)\b/gi, '').replace(/\bat \d{1,2}(:\d\d)? ?(am|pm)?\b/gi, '').replace(/^[\s,]*(please )?(tell|show|send|give|text|write|email) me( a list of| about)?\s*/i, '').replace(/^[\s,]*(let me know|i want to know|check|look)\s*/i, '').replace(/\s+/g, ' ').replace(/^[\s,]+|[\s,.]+$/g, '');

const shortly = (w: string) => (w.length <= 42 ? w : `${w.slice(0, 43).replace(/\s+\S*$/, '').replace(/\s+(and|or|the|a|an|of|to|for|with|their|his|in|on)$/i, '')}`);
/** What it understood out of the words on its page; nothing when it's one of the ready jobs. */
export function readsAs(a: OfficeAgent, s: State): { say: string; bad?: boolean } | undefined {
  const j = jobOf(a); if (j === 'chore') return { say: choreLine(choreOf(a, s)!, s) }; if (j !== 'words') return undefined; const task = taskIn(a.about), h = readDeed(task, s); return h?.deed || answer(task, s).topic ? undefined : { say: h?.problem ?? 'It doesn\'t understand that yet. Say whom it\'s about and what to do with them.', bad: true };
}
/** Makes one out of his words. Says so when it can't, and what it can. */
export const TRY = ["Every morning remind customers of their appointment tomorrow", 'After every appointment send a thank you and ask how it went', 'Every evening tell me which jobs are not billed yet', "Every Sunday text customers who didn't show up and offer a new time"];
export function buildOffice(words: string, s: State): { make?: Pick<OfficeAgent, 'name' | 'about' | 'starts'>; say: string } {
  const about = cap(words.trim().replace(/[.]+$/, '')), starts = startsIn(words), job = jobOf({ name: '', about }), task = taskIn(words), chore = job === 'chore' ? choreOf({ about }, s) : undefined, known = job !== 'words' || !!readDeed(task, s)?.deed || !!answer(task, s).topic;
  if (!known) return { say: 'That one I can\'t build. It can look something up in your account and tell you, ask for reviews, remind people who owe, write a post or an email, or tell you about every new deal. Say when, whom it\'s about and what to do with them, like one of these:' };
  const name = { review: 'Review request', brief: 'New deal brief', morning: 'Morning mail', post: 'Social media posting', mail: 'Email campaign', words: shortly(cap(task)), chore: chore ? cap(choreName(chore)) : '', ...JOB_NAME }[job];
  return { make: { name, about, starts }, say: `Done. ${eventOf(starts) ? `It starts when this happens: ${low(starts)}` : `It starts ${low(starts).replace(', ', ' at ')}`}. ${chore ? `${choreLine(chore, s)} ` : ''}It's off until you turn it on.` };
}

// ── the work itself ───────────────────────────────────────────────────────
export function morningMail(s: State, now: number): string {
  const day = onDay(s, now), wait = waiting(s, now), owe = unpaid(s).filter((v) => +new Date(v.issuedAt) <= now), hour = (t: string) => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  return [`Good morning ${s.account.owner.split(' ')[0]}.`, day.length ? `Today:\n${day.map((a) => `${hour(a.startTime)}  ${nameOf(s, a.contactId)}, ${low(a.title)}`).join('\n')}` : 'Nothing on the calendar today.', wait.length ? `Waiting for an answer: ${wait.slice(0, 5).map((x) => nameOf(s, x.talk.contactId)).join(', ')}${wait.length > 5 ? ` and ${wait.length - 5} more` : ''}.` : 'Nobody is waiting for an answer.', owe.length ? `Still open: ${usd(owe.reduce((t, v) => t + v.total, 0))} from ${new Set(owe.map((v) => v.contactId)).size} customers.` : 'Nobody owes you anything.'].join('\n\n');
}
function brief(s: State, id: ID): string {
  const o = s.opportunities.find((x) => x.id === id)!, c = s.contacts.find((x) => x.id === o.contactId), paid = s.invoices.filter((v) => v.contactId === o.contactId && v.status === 'paid'), p = s.pipelines.find((x) => x.id === o.pipelineId), i = p?.stages.findIndex((x) => x.id === o.stageId) ?? -1, next = p?.stages[i + 1]?.name;
  return [`${o.name}, ${usd(o.monetaryValue)}.`, c ? `${c.firstName} ${c.lastName}${c.town ? ` from ${c.town}` : ''}, came through ${c.source}. ${paid.length ? `Paid you ${usd(paid.reduce((t, v) => t + v.total, 0))} before, in ${paid.length} ${paid.length === 1 ? 'bill' : 'bills'}.` : 'New to you, nothing paid before.'}` : '', c?.notes?.[0] ? `Note: ${c.notes[0].body}` : '', next ? `Stands at "${p!.stages[i].name}". Next: ${next}.` : ''].filter(Boolean).join('\n');
}
function post(s: State, n: number): string {
  const l = s.products.filter((p) => p.kind === 'service'), p = l[n % l.length], r = s.reviews.filter((x) => x.rating === 5)[n % Math.max(1, s.reviews.filter((x) => x.rating === 5).length)]; if (n % 2 && r) return `"${r.text}"\n\nThank you! This is why we do it.\n${s.account.name}, ${s.account.phone}`;
  return `${p.name}${p.price ? `, ${usd(p.price)}` : ', no charge'}.${p.about ? `\n${p.about}` : ''}\n\nPick a time that's good for you: ${s.account.website}\nOr call ${s.account.phone}`;
}

/** Works once, now or for a moment that just went by. ref: the deal or the customer it's about. */
export function runOffice(id: ID, o: { at?: number; ref?: ID } = {}): string {
  const s = useStore.getState(), a = s.officeAgents.find((x) => x.id === id); if (!a) return ''; const when = new Date(o.at ?? Date.now()).toISOString(), asks = a.asks !== false, add = (r: Omit<OfficeAgent['runs'][number], 'at' | 'id'>) => { useStore.getState().addOfficeRun(id, { at: when, ...r }); return r.did; };
  if (s.aiUsage.used.reduce((t, x) => t + x.amount, 0) >= s.aiUsage.limit) return 'The AI limit for this month is reached, so it didn\'t run.';
  const job = jobOf(a); if (job === 'leads' || job === 'week' || job === 'report' || job === 'find' || job === 'rivals') return add(runMore(job, a, o.ref));
  switch (job) {
    case 'chore': { const r = runChore(choreOf(a, s)!, a, o.ref, (d) => doDeed(d, useStore.getState)); return r ? add(r) : ''; }
    case 'review': {
      const was = s.appointments.filter((x) => x.status === 'showed').sort((x, y) => +new Date(y.startTime) - +new Date(x.startTime)), asked = (c: ID) => s.reviewRequests.some((r) => r.contactId === c && Date.now() - +new Date(r.at) < 30 * DAY) || s.officeAgents.some((x) => x.runs.some((r) => r.deed?.to[0] === c && r.state === 'waiting')), c = o.ref ? (asked(o.ref) ? undefined : o.ref) : was.find((x) => !asked(x.contactId))?.contactId; if (!c) return o.ref ? '' : add({ did: 'Looked, and everybody was asked already' });
      const p = s.contacts.find((x) => x.id === c); if (!p || p.dnd) return ''; const deed = { kind: 'review' as const, to: [c], title: `Ask ${nameOf(s, c)} for a review`, words: `Hi ${p.firstName}, how did we do? Two words from you help us a lot.`, risk: 'message' as const };
      if (asks) return add({ did: `Wrote to ${nameOf(s, c)}, waits for your yes`, deed, state: 'waiting' }); const d = doDeed(deed, useStore.getState); return add({ did: d.did, deed, state: 'done', go: d.go });
    }
    case 'brief': { const d = o.ref ?? [...s.opportunities].filter((x) => x.status === 'open').sort((x, y) => +new Date(y.createdAt) - +new Date(x.createdAt))[0]?.id; if (!d) return add({ did: 'Looked, no new deal' }); const name = s.opportunities.find((x) => x.id === d)!.name; s.tell({ type: 'new_lead', title: 'New deal', body: brief(s, d).split('\n').slice(0, 2).join(' '), link: '/opportunities' }); return add({ did: `Wrote you about ${name}`, text: brief(s, d), go: { path: '/opportunities', focus: ['opportunity', d] } }); }
    case 'morning': s.tell({ type: 'task', title: 'Morning mail', body: `${onDay(s, o.at ?? Date.now()).length} on the calendar, ${waiting(s, o.at ?? Date.now()).length} waiting for an answer.`, link: '/ai/managed' }); return add({ did: 'Sent you the morning mail', text: morningMail(s, o.at ?? Date.now()) });
    case 'post': return add({ did: 'Wrote a post, have a look', text: post(s, a.runs.length) });
    case 'mail': { const l = s.products.filter((p) => p.kind === 'service'), p = l[(a.runs.length + 1) % l.length], c = s.addCampaign({ name: `${p.name}, ${new Date(when).toLocaleDateString('en-US', { month: 'long' })}`, type: 'email', audience: 'Everybody', content: { subject: `Time for ${low(p.name)}?`, body: `Hi {first},\n\n${p.about ? `${p.name}: ${low(p.about)}` : `we have time for ${low(p.name)} this month.`} ${p.price ? `It's ${usd(p.price)}.` : 'There\'s no charge.'}\n\nJust answer this email, or call ${s.account.phone}.\n\n${s.account.owner}\n${s.account.name}` } }); return add({ did: `Wrote the email "${c.content.subject}". You press send`, text: c.content.body.replace('{first}', 'there'), go: { path: '/marketing/email?tab=emails', focus: ['campaign', c.id] } }); }
    default: {
      const task = taskIn(a.about), h = readDeed(task, s); if (h?.deed) { if (asks || h.deed.to.length > 1) return add({ did: `${h.deed.title}, waits for your yes`, deed: h.deed, state: 'waiting' }); const d = doDeed(h.deed, useStore.getState); return add({ did: d.did, deed: h.deed, state: 'done', go: d.go }); } if (h?.problem) return add({ did: h.problem });
      const x = answer(task, s); s.tell({ type: 'task', title: a.name, body: x.say, link: '/ai/managed' }); return add({ did: x.say, text: [...(x.lines ?? []), ...(x.table?.rows.slice(0, 12).map((r) => r.cells.filter(Boolean).join('  ·  ')) ?? [])].join('\n') || undefined, go: x.open ? { path: x.open.path, focus: x.open.focus } : undefined });
    }
  }
}
export function officeYes(agentId: ID, runId: ID, words?: string): string { const s = useStore.getState(), r = s.officeAgents.find((a) => a.id === agentId)?.runs.find((x) => x.id === runId); if (!r?.deed || r.state !== 'waiting') return ''; const d = doDeed({ ...r.deed, ...(words !== undefined ? { words } : {}) }, useStore.getState); useStore.getState().updateOfficeRun(agentId, runId, { state: 'done', did: d.did, go: d.go }); return d.did; }
export const officeNo = (agentId: ID, runId: ID) => useStore.getState().updateOfficeRun(agentId, runId, { state: 'dropped', did: 'You said no, nothing went out' });
/** "Next: Sunday at 9:00 AM" */
export function nextRun(a: OfficeAgent, s: State): string { if (!a.on) return ''; const e = eventOf(a.starts); if (e) return 'Waits for it to happen'; const n = moments(a.starts, Date.now(), Date.now() + 20 * DAY, s)[0]; return n ? `Next: ${spoken(n)}` : ''; }

// ── it keeps watch ────────────────────────────────────────────────────────
let looked = Date.now(), busy = false;
function byClock() { const s = useStore.getState(), now = Date.now(); if (s.onlyHeld) return; if (now > looked) for (const a of s.officeAgents) if (a.on) moments(a.starts, looked, now, s).slice(-7).forEach((t) => runOffice(a.id, { at: t })); looked = now; }
function byEvent(s: State, was: State) {
  const on = s.officeAgents.filter((a) => a.on && eventOf(a.starts)); if (!on.length) return; const hit: [Event, ID][] = [], fresh = <T extends { id: ID }>(a: T[], b: T[]) => { if (a === b) return []; const old = new Set(b.map((x) => x.id)); return a.filter((x) => !old.has(x.id) && isMade(x.id)); };
  fresh(s.opportunities, was.opportunities).forEach((o) => hit.push(['deal', o.id])); fresh(s.contacts, was.contacts).forEach((c) => hit.push(['customer', c.id]));
  if (s.visits !== was.visits) { const old = new Map(was.visits.map((v) => [v.id, v.status])); s.visits.forEach((v) => { const c = s.jobs.find((j) => j.id === v.jobId)?.contactId; if (c && v.status === 'completed' && old.has(v.id) && old.get(v.id) !== 'completed') hit.push(['done', c]); }); }
  if (s.appointments !== was.appointments) { const old = new Map(was.appointments.map((v) => [v.id, v.status])); s.appointments.forEach((v) => { if (v.status === 'showed' && old.has(v.id) && old.get(v.id) !== 'showed') hit.push(['done', v.contactId]); }); }
  if (s.forms !== was.forms) s.forms.forEach((f) => f.rows.forEach((r) => { if (r.id && isMade(r.id) && r.contactId && !was.forms.find((x) => x.id === f.id)?.rows.some((x) => x.id === r.id)) hit.push(['form', r.contactId]); }));
  hit.push(...happened(s, was));
  for (const [e, id] of hit.slice(0, 6)) for (const a of on) if (eventOf(a.starts) === e) runOffice(a.id, { ref: jobOf(a) === 'brief' && e !== 'deal' ? undefined : (jobOf(a) === 'review' || jobOf(a) === 'chore') && e === 'deal' ? s.opportunities.find((o) => o.id === id)?.contactId : id });
}
if (typeof window !== 'undefined') {
  useStore.subscribe((s, was) => { if (busy || s.demoRevision !== was.demoRevision || s.plan !== was.plan) { if (s.demoRevision !== was.demoRevision) looked = Date.now(); return; } busy = true; try { if (s.clock !== was.clock) byClock(); byEvent(s, was); } finally { busy = false; } });
  window.setInterval(byClock, 20_000);
}
