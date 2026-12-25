/**
 * Direction A, "your day" (Chaim, Dec 25, 3:37 PM: "Everyone should strategize a different idea for how to fill up the bottom"). His day from the first coffee to the night, hour by hour:
 * `say` is what every owner knows ("you're on a ladder. the phone rings."), `did` is what happened with it in the Kleegr above, by a real order on a real page. Everything is short enough to be
 * read while walking by. The hours of a trade come out of its own example (data/industries/example.ts) and its own rule (visit/walk.own.ts), so every trade has its day.
 * scripts/check-day.mjs plays all of them.
 */
import { exampleOf, type Step } from '@/data/industries/example';
import { useStore } from '@/store/useStore';
import type { Args } from '@/assistant/types';
import type { Contact } from '@/types';
import { OWN } from '@/visit/walk.own';

export type Does = (order: string, args: Args) => Promise<{ ok: boolean; did: string }>;
export interface Hour { /** Minutes since midnight. */ at: number; say: string; path: string; /** What happened, in his words. Nothing: `else_`. */ run: (does: Does) => Promise<string | undefined>; did: string; /** So long after it began one sees already what comes of it: a whole talk back and forth takes a while. */ soon?: number }

const S = useStore.getState, name = (c?: Contact) => (c ? `${c.firstName} ${c.lastName}`.trim() : ''), first = (n = '') => n.split(' ')[0], at = (h: number, m = 0) => h * 60 + m, today = (d: string) => new Date(d).toDateString() === new Date().toDateString();
/** Somebody nothing is going on with, another one each time. */
let used = new Set<string>(), day = '';
function calm(): Contact | undefined { const s = S(); if (day !== s.visitor + String(s.plan.kit)) { day = s.visitor + String(s.plan.kit); used = new Set(); } const busy = new Set(s.conversations.filter((v) => s.messages.some((m) => m.conversationId === v.id && Date.now() - +new Date(m.createdAt) < 2 * 864e5)).map((v) => v.contactId)), l = s.contacts.filter((c) => c.firstName && c.lastName && !c.dnd), c = l.find((x) => !busy.has(x.id) && !used.has(x.id)) ?? l.find((x) => !used.has(x.id)) ?? l[0]; if (c) used.add(c.id); return c; }
const who = (id?: string) => S().contacts.find((c) => c.id === id), customer = (jobId?: string) => who(S().jobs.find((j) => j.id === jobId)?.contactId);
export const outside = () => S().users.some((u) => u.field) && S().visits.length > 0;
/** Two sentences are two beats: what's going on, and what came of it. */
const beats = (x: string): [string, string] => { const l = x.split(/(?<=[.?!])\s+/); return l.length > 1 ? [l.slice(0, -1).join(' '), l[l.length - 1]] : ['', x]; };

const phone = (when: number, say: string): Hour => ({ at: when, say, path: '/conversations', did: 'Kleegr answered. You read every word.', run: async (does) => { const c = calm(), r = await does('phone.answer', { who: name(c), words: 'Hi, can I get an appointment for tomorrow?' }); return r.ok ? (/booked/i.test(r.did) ? `Kleegr answered. ${first(name(c))} has a time.` : undefined) : ''; } });
const review = (when: number): Hour => ({ at: when, say: 'A customer was happy.', path: '/reputation?tab=requests', did: 'Kleegr asks for the review.', run: async (does) => ((await does('review.ask', { who: name(calm()) })).ok ? undefined : '') });
const home = (when: number): Hour => ({ at: when, say: 'You\'re home. Supper.', path: '/', did: 'The whole day\'s on one page.', run: async () => { const s = S(), b = s.pipelines[0], won = b.stages.find((x) => /won|paid|signed|closed|done|sold/i.test(x.name)), o = s.opportunities.find((x) => x.status === 'open' && x.pipelineId === b.id && x.monetaryValue > 0 && x.stageId !== won?.id); await new Promise((r) => setTimeout(r, 600)); if (o) S().updateOpportunity(o.id, { status: 'won' }); return undefined; } });
const night = (when: number, lines: string[]): Hour => ({ at: when, say: 'You sleep. A customer writes.', path: '/conversations', did: 'Kleegr answered.', soon: 2600, run: async (does) => ((await does('message.talk', { who: name(calm()), lines: lines.join(' | ') })).ok ? undefined : '') });
/** What always got lost in his trade, and the rule in his own Automations that catches it (visit/walk.own.ts has the rule, here are the two beats of it). */
const LOST: Record<string, [string, string]> = {
  construction: ['An estimate is out, and no answer.', 'Kleegr asked again, by itself.'], 'home-services': ['A yearly service is due.', 'Kleegr reminded them, by itself.'], electricians: ['You shut the power tomorrow.', 'The customer knows already.'], 'solo-contractor': ['You\'re on a ladder, and it rings.', 'Kleegr answered, and booked.'],
  'property-management': ['The rent is late.', 'Kleegr asked, nicely. Not you.'], insurance: ['A policy ends in two months.', 'Kleegr told them today.'], accounting: ['One paper is missing.', 'Kleegr asked for it, by its name.'], 'medical-dental': ['Somebody can\'t come.', 'Kleegr asks who wants that hour.'], 'real-estate': ['They saw the house, and went quiet.', 'Kleegr asked them, the same evening.'],
  retail: ['A special order came in.', 'The customer knows already.'], 'salon-spa': ['A box is ready.', 'She knows already.'], 'auto-repair': ['A car is ready.', 'The owner knows already.'], 'law-firm': ['A letter isn\'t signed.', 'Kleegr asked again, by itself.'], mortgage: ['A rate lock ends in five days.', 'Your team knows today.'], restaurant: ['How many people will it be?', 'Kleegr asked them, four days before.'],
  'e-commerce': ['Their last order must be empty.', 'Kleegr asked if they want more.'], coaching: ['They liked your offer, then nothing.', 'Kleegr asked, nicely.'], 'event-venue': ['Your contract waits for a name.', 'Kleegr asked again, by itself.'], gym: ['Somebody didn\'t come for ten days.', 'The coach knows today.'], 'marketing-agency': ['Your work waits for a yes.', 'Kleegr asked again, nicely.'],
  nonprofit: ['Somebody gave tonight.', 'The thank you is out already.'], school: ['They came to look, then nothing.', 'Kleegr asked them, the day after.'], 'travel-agency': ['A passport runs out.', 'They heard it half a year before.'], staffing: ['Somebody can\'t come tomorrow.', 'Kleegr asks everybody who\'s free.'],
};
const rule = (when: number, kit: string): Hour[] => { const o = OWN[kit], l = LOST[kit]; return o && l && S().workflows.some((a) => a.name === o.rule) ? [{ at: when, say: l[0], path: '/automations?tab=workflows', did: l[1], run: async (does) => ((await does('automation.try', { name: o.rule, ...(o.who ? { who: o.who } : {}) })).ok ? undefined : '') }] : []; };
/** The new one stands on the board, and a moment later one sees the answer they got. */
const website = (when: number): Hour => ({ at: when, say: 'A new customer, from your website.', path: '/opportunities', did: 'Answered already.', soon: 3600, run: async (does) => {
  const were = new Set(S().contacts.map((c) => c.id)); if (!(await does('lead.from', { source: 'my website' })).ok) return ''; const c = S().contacts.find((x) => !were.has(x.id)); if (!c) return undefined; await new Promise((r) => setTimeout(r, 1600));
  const wrote = S().messages.some((m) => m.direction === 'outbound' && S().conversations.find((v) => v.id === m.conversationId)?.contactId === c.id); // his own rule was faster
  await does('message.talk', { who: name(c), lines: (wrote ? ['> Yes, that\'s me. Now is good'] : ['> Hi, I just wrote to you on your website', 'Thank you! Somebody calls you today. Is this number good?', '> Yes, thanks']).join(' | ') }); return undefined; } });
const sign = (when: number): Hour => ({ at: when, say: 'Papers to sign.', path: '/documents', did: 'Signed, on the phone.', run: async (does) => { const c = who(S().papers.find((x) => x.status === 'waiting')?.contactId); if (!c) return ''; const r = await does('paper.sign', { who: name(c), signed: 'yes' }); return r.ok ? `${first(name(c))} signed, on the phone.` : ''; } });
const paid = (when: number): Hour => ({ at: when, say: 'You\'re waiting for money.', path: '/payments?tab=invoices', did: 'Paid, from the phone.', run: async (does) => { const p = S().invoices.find((i) => i.status === 'sent') ?? S().invoices.find((i) => i.status === 'overdue'), c = who(p?.contactId); if (!c) return ''; const r = await does('invoice.paid', { who: name(c) }); return r.ok ? `${first(name(c))} just paid.` : ''; } });
/** The example of his trade, one hour for every sentence of it. What has none belongs to the next. */
function example(steps: Step[], from: number, each: number): Hour[] {
  const out: Hour[] = []; let before: Step[] = [];
  for (const s of steps) { if (!s.say) { before.push(s); continue; } const all = [...before, s], [say, did] = beats(s.say); before = []; out.push({ at: from + out.length * each, say, did, path: all[0].path, ...(all[0].run[0] === 'message.talk' ? { soon: 2600 } : {}), run: async (does) => { for (const x of all) if (!(await does(...x.run)).ok) return x === s ? '' : undefined; return undefined; } }); }
  const l = out[out.length - 1]; if (before.length && l) { const run = l.run, rest = before; l.run = async (does) => { const r = await run(does); for (const x of rest) await does(...x.run); return r; }; } return out;
}
/** What somebody writes at night. Nothing in the answer that only he could know. */
const LATE: Record<string, string[]> = {
  mortgage: ['> What papers do you still need from me?', 'Your last two pay stubs. A picture of them is enough.', '> Good, tomorrow morning', 'Thank you. Good night.'], electricians: ['> Hi, do you also put in car chargers?', 'We do. What\'s the address, and when is somebody home?', '> 22 Cedar Lane, tomorrow after 4', 'Good. You hear from us in the morning.'],
  'home-services': ['> Hi, no hot water since tonight', 'We take care of it. What\'s the address, and when is somebody home?', '> 22 Cedar Lane, from 8 on', 'Good. You hear from us first thing in the morning.'],
}, ANY = ['> Hi, can somebody call me tomorrow?', 'Of course. At what time is it good for you?', '> At 10', 'Good, it\'s written down. Good night.'];

/** Out all day: electricians, plumbers, cleaners. */
function field(kit: string): Hour[] {
  const steps = exampleOf(kit)?.steps ?? [], talk = steps.find((s) => s.run[0] === 'message.talk'), plan = steps.find((s) => s.run[0] === 'job.plan'), done = steps.find((s) => s.run[0] === 'job.done'), bill = steps.find((s) => s.run[0] === 'job.invoice'), says = String(talk?.run[1].lines ?? '').split(' | ')[0].replace(/^> (?:Hi, |Hello, )?/, '');
  return [
    { at: at(7), say: 'Good morning.', path: '/field-services/schedule', did: 'Everyone\'s day is set.', run: async (does) => ((await does('field.day', { when: 'today' })).ok ? undefined : '') },
    { at: at(8, 30), say: 'A customer is waiting for you.', path: '/field-services/schedule', did: 'Kleegr tells them you\'re on the way.', run: async (does) => { const v = S().visits.find((x) => today(x.start) && x.status === 'pending'), c = customer(v?.jobId); if (!c) return ''; return (await does('job.status', { who: name(c), is: 'on the way' })).ok ? `${first(name(c))} knows you're on the way.` : ''; } },
    phone(at(10, 20), 'You\'re on a job. The phone rings.'),
    ...(talk ? [{ at: at(12), say: `A WhatsApp: "${says[0]?.toUpperCase()}${says.slice(1)}"`, path: talk.path, soon: 2600, did: 'Kleegr asks what you\'d ask.', run: async (does: Does) => ((await does(...talk.run)).ok ? undefined : '') }] : []),
    ...(plan ? [{ at: at(13, 15), say: 'Somebody has to go there.', path: plan.path, did: 'It\'s on the schedule.', run: async (does: Does) => { const r = await does(...plan.run), w = /, with ([A-Z][\w'-]+)/.exec(r.did)?.[1]; return r.ok ? (w ? `${w} is free, ${w} has it.` : undefined) : ''; } }] : []),
    ...(done && bill ? [{ at: at(14, 30), say: 'A job is done.', path: done.path, did: 'The bill is out.', run: async (does: Does) => { const r = await does(...done.run); return r.ok && (await does(...bill.run)).ok ? undefined : ''; } }] : []),
    paid(at(15, 45)), review(at(17)), home(at(18, 30)), ...rule(at(21), kit), night(at(23, 10), LATE[kit] ?? ANY)];
}
function mortgage(): Hour[] {
  const steps = exampleOf('mortgage')?.steps ?? [], by = (n: string) => steps.find((s) => s.run[0] === n), board = by('board.open'), tasks = by('task.list'), talk = by('message.talk'), done = by('task.done'), move = by('deal.move'), run = (...l: (Step | undefined)[]) => async (does: Does) => { for (const x of l) if (x && !(await does(...x.run)).ok) return ''; return undefined; };
  return [
    ...(board ? [{ at: at(7, 30), say: 'Good morning.', path: board.path, did: 'Every loan, and where it\'s holding.', run: run(board) }] : []),
    ...(tasks ? [{ at: at(9), say: 'Who\'s doing what?', path: tasks.path, did: 'You see it. You call nobody.', run: run(tasks) }] : []),
    ...(talk ? [{ at: at(10, 30), say: 'One pay stub is missing.', path: talk.path, soon: 2600, did: 'Kleegr asks for it, and gets it.', run: run(talk) }] : []),
    ...(move ? [{ at: at(11, 45), say: 'The pay stub is here.', path: move.path, did: 'The loan moves on.', run: run(done, move) }] : []),
    phone(at(13), 'You\'re at lunch. The phone rings.'), sign(at(14, 30)), website(at(16)), review(at(17, 15)), home(at(18, 30)), ...rule(at(21), 'mortgage'), night(at(23, 10), LATE.mortgage)];
}
function office(kit: string): Hour[] {
  const x = exampleOf(kit)?.steps ?? [], money = S().invoices.some((i) => i.status === 'sent' || i.status === 'overdue');
  return [{ at: at(7, 30), say: 'Good morning.', path: '/opportunities', did: 'You see where everything stands.', run: async (does) => ((await does('board.open', { which: S().pipelines[0].name })).ok ? undefined : '') }, ...example(x, at(9), Math.min(70, 240 / Math.max(1, x.filter((s) => s.say).length))), phone(at(13), 'You\'re at lunch. The phone rings.'), ...(money ? [paid(at(14, 30))] : []), website(at(16)), review(at(17, 15)), home(at(18, 30)), ...rule(at(21), kit), night(at(23, 10), LATE[kit] ?? ANY)];
}
/** His whole day, as his Kleegr stands there now. */
export function hoursOf(kit = String(S().plan.kit ?? '')): Hour[] { const key = kit || 'home-services'; return (key === 'mortgage' ? mortgage() : outside() ? field(key) : office(key)).sort((a, b) => a.at - b.at); }
