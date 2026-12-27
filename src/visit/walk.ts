/**
 * What he sees of his Kleegr, one place after the other, on the real pages. Since his third try (Chaim, Dec 25, 3:36 PM: "it's really complicated, he started to ask me
 * questions", 3:37: "very simple and easy, don't box in the user") nothing is asked here any more: a page opens, one thing really happens on it, and one whole sentence of at most
 * ten everyday words says what happened. What he wants to see comes first, what he tells by himself happens at once, and "I don't understand" stops it all (calm.ts).
 * The six best of each trade and their order stand in best.ts. The voice (leads.ts) says the sentences, by finger it goes the same way without them (touch.ts).
 */
import { canvas } from '@/canvas/state';
import { Meant } from '@/assistant/one';
import type { Args } from '@/assistant/types';
import { handsOff } from '@/store/ai';
import { nowIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';
import type { Contact } from '@/types';
import { manner, bestOf, nameOf, useBest } from './best';
import { plainly } from './calm';
import type { Place } from './walk.hears';
import { people, team, uses } from './walk.asks';
import { connects } from './walk.hears';
import { hurts, stepsIn, todayIn } from './walk.hard';
import { notes } from './walk.helper';
import { OWN } from './walk.own';
import { theirs } from './walk.words';
import { SEES, whose } from './whose';
import type { Found } from './finds';

export type { Place };
/** A page, and what happens on it. `does` gives back the one sentence about it, true and whole, or nothing when it couldn't be done. */
interface Stop { /** Is that there at all, in his business? */ has?: () => boolean; at: () => string; /** "Show me my invoices": the page itself, when what happens begins on another one. */ page?: () => string; does?: (h: Hands) => Promise<string | undefined | void> }
type Run = (name: string, args: Args) => Promise<{ ok: boolean; did: string; say?: string }>;
type Say = (line: string) => Promise<unknown>;

const S = useStore.getState, sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const name = (c?: Contact) => (c ? `${c.firstName} ${c.lastName}`.trim() : ''), first = (c?: Contact) => c?.firstName ?? '', who = (id?: string) => S().contacts.find((c) => c.id === id);
const field = () => !now.guest && S().visits.length > 0, today = (t: string | Date) => new Date(t).toDateString() === new Date().toDateString();
/** Somebody who isn't in the middle of something with us, so that what comes in now is the only new thing there. */
const calm = (n = 0) => { const s = S(), busy = new Set(s.conversations.filter((v) => s.messages.some((m) => m.conversationId === v.id && Date.now() - +new Date(m.createdAt) < 3 * 864e5)).map((v) => v.contactId)), l = s.contacts.filter((c) => c.firstName && c.lastName && !busy.has(c.id) && !used.has(c.id)); const c = l[n] ?? s.contacts.find((x) => !used.has(x.id)) ?? s.contacts[0]; used.add(c.id); return c; };
const used = new Set<string>(), moved = new Set<string>(); /** Whose bill went out just now. */ let billed = '';
const WORDS: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, fifteen: 15, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100, thousand: 1000, dozen: 12, couple: 2, few: 4 };
/** "Twenty", "like 15 or 20", "a couple", "a lot": how many. The higher one of two. */
export function many(w: string): number | undefined { const t = w.toLowerCase().replace(/,(?=\d{3})/g, ''), d = (t.match(/\d+/g) ?? []).map(Number), n = t.split(/[^a-z]+/).map((x) => WORDS[x] ?? 0); if (d.length) return Math.max(...d); let sum = 0, best = 0; for (const x of n) { if (x >= 100) sum = (sum || 1) * x; else if (x) sum = sum >= 20 && sum < 100 && x < 10 ? sum + x : x; best = Math.max(best, sum); } return best || (/\b(a lot|lots|tons|many|too much|hundreds|crazy|plenty|like water)\b/.test(t) ? 40 : /\b(none|nobody|zero|no one|not many|hardly|not much|not enough)\b/.test(t) ? 3 : undefined); }

let run: Run = async () => ({ ok: false, did: '' }), say: Say = async () => undefined, ask: (picks: string[], says?: string) => void = (p) => canvas.ask('', p), pace = 1, turn = 0;
/** It happens on the page that stands there, and nothing opens over it: he asked for his calendar and not for one appointment. */
const still = async <T>(f: () => Promise<T>): Promise<T> => { const was = Meant.quick; Meant.quick = true; try { return await f(); } finally { Meant.quick = was; } };
const cap = (t: string) => t && t[0].toUpperCase() + t.slice(1);
/** The smallest price that's out: a big one asks him first whether that's right. */ const small_ = () => S().estimates.filter((e) => e.status === 'sent').sort((a, b) => a.total - b.total)[0];
const board = () => S().pipelines[0], cards = (stage: string) => S().opportunities.filter((o) => o.stageId === stage);
/** Is there such an order at all? The other lanes bring some of them later, and what needs one that isn't there is left out. */ let knows: (command: string) => boolean = () => false;
/** What somebody says who calls while he's busy: it ends with a time on his calendar. */ const CALLER = 'Hi, can I get an appointment for tomorrow?';
const at_ = async (path: string, my: number) => { await stand(path); return my === turn; };
/** The hands for one place: as soon as he says stop, or something else comes, they do nothing any more, also not the second half of what they were doing. */
const hands = (my: number) => { const go: Run = async (n, a) => { if (my !== turn) return { ok: false, did: '' }; const r = await run(n, a).catch(() => ({ ok: false, did: '' })); return my === turn ? r : { ...r, ok: false }; }; return { run: go, good: async (n: string, a: Args) => (await go(n, a)).ok }; };
type Hands = ReturnType<typeof hands>;
/** The words of his trade: what stands on his board, and who works for him. */
const THING: Record<string, string> = { mortgage: 'loan', insurance: 'quote', accounting: 'return', 'law-firm': 'client', 'real-estate': 'deal', retail: 'order', 'salon-spa': 'box', 'auto-repair': 'car', restaurant: 'party', 'e-commerce': 'order', coaching: 'client', 'event-venue': 'event', gym: 'member', 'marketing-agency': 'client', school: 'family', 'travel-agency': 'trip', staffing: 'order', 'medical-dental': 'patient', 'property-management': 'apartment', nonprofit: 'donor' };
const thing = () => THING[kit()] ?? 'job', num = (n: number) => (['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'][n] ?? String(n));

/** The rule that ran in front of him jumped over its waits, so the clock stands days ahead. It goes back before anything else happens. */
const ended = async () => { const p = await import('@/modules/automations/play'); if (p.usePlay.getState().trial) p.endTrial(); };
/** His people stand there: on the real staff page with their names, and each one has a day. "I have one bookkeeper" is nobody who drives out: that isn't for here. */
async function staff(x: string, { good }: Hands): Promise<string | undefined> {
  const p = people(x, many); if (!p) return undefined; if (!(await good('team.set', p.n ? { people: p.n === 1 ? '1' : x, ...(p.what ? { what: p.what } : {}) } : { people: 'just me' }))) return undefined;
  return !p.n ? 'Everything here is yours now, on one calendar.' : p.n === 1 ? 'Now there are two of you, each with a calendar.' : `Your ${num(p.n).toLowerCase()} people are in, each with their own calendar.`;
}
/** What he works with today comes over, in front of him. */
async function comesOver(x: string, { good }: Hands): Promise<string | undefined> {
  const my = turn, t = todayIn(x); if (!t) return undefined; let line = '';
  if (t.sheets || t.few) { if (!(await at_('/contacts', my))) return ''; if (await good('contact.bring', { how_many: 400 })) line = 'Your whole customer list came over, and nobody typed it.'; if (my !== turn) return ''; }
  if (t.whatsapp || t.few) { if (line) { await say(line); if (my !== turn) return ''; } if (!(await at_('/conversations', my))) return ''; if (await good('message.comes-in', { who: name(calm(7)), words: theirs(kit()).ask[1] ?? '', channel: 'whatsapp' })) line = 'All your WhatsApp chats are in here now.'; }
  if (t.paper && !line) { if (!(await at_('/contacts', my))) return ''; if (await good('contact.add', { name: 'Shaindy Roth', from: 'Phone call' })) line = 'You say a name once, and it stays in here.'; }
  return line;
}
/** "We take a deposit, and then we order": each step he says is a column on his board, right behind the yes. */
async function grows(l: string[], { good }: Hands): Promise<string | undefined> {
  const my = turn, b = board(); let after = (b.stages.find((y) => /yes|signed|bound|contract|held|joined|ordered|\bis in\b|lease|clear to close|started/i.test(y.name)) ?? b.stages[Math.floor(b.stages.length / 2)]).name, n = 0;
  for (const step of l) { if (my !== turn) return ''; if (await good('board.step', { do: 'add', step, after })) { after = step; n++; } } return n ? 'Your own steps are on the board now.' : undefined;
}
/** One place after the other. Everything that happens is a real order, on the real page. */
const STOPS: Record<Place, Stop> = {
  home: {      // the real start page, in his trade. One job is won in this second, and the numbers go up
    at: () => '/', does: async ({ run, good }) => { const b = board(), won = b.stages.find((x) => /won|paid|signed|closed|done|sold/i.test(x.name)), o = S().opportunities.find((x) => x.status === 'open' && x.pipelineId === b.id && x.monetaryValue > 0 && x.stageId !== won?.id); await sleep(500 * pace); if (o) S().updateOpportunity(o.id, { status: 'won' }); return now.guest ? 'This is Kleegr, and it runs your whole business.' : 'Look, this is Kleegr, set up for your business.'; },
  },
  talk: {
    at: () => '/conversations', does: async ({ run, good }) => {
      const w = given('talk') ?? '', l = theirs(kit()).ask, x = l.find((y) => (/\b(?:much|price|cost)\b/i.test(w) && /much|cost|price/i.test(y)) || (/\b(?:when|ready|long)\b/i.test(w) && /when|long|ready|fast|time/i.test(y)) || (/\b(?:open|night|friday|sunday)\b/i.test(w) && /open|night|hours/i.test(y))) ?? l[0], q = asked(x), c = calm(1); handsOff.add(c.id); if (!(await good('message.comes-in', { who: name(c), words: q?.q ?? x, channel: 'whatsapp' }))) return; await sleep(1100 * pace);
      return (await good('message.send', { who: name(c), words: q?.a ?? 'Good question. I\'m asking the office, you hear from us in a few minutes.' })) ? `${first(c)} wrote on WhatsApp, and Kleegr answered right away.` : `${first(c)} just wrote you on WhatsApp.`;
    },
  },
  night: {
    at: () => '/conversations', does: async ({ run, good }) => ((await good('call.comes-in', { answered: 'nobody', why: nowIndustry()?.label ? theirs(kit()).calls : '' })) ? 'You missed a call, so Kleegr texted the customer back.' : undefined),
  },
  day: {
    at: () => (field() ? '/field-services/schedule' : '/calendars'), does: async ({ run, good }) => {
      const w = given('day') ?? ''; if (field() && /\b(?:where|who(?:'s)? (?:goes|going|is free)|know|see)\b/i.test(w) && (await good('field.day', { when: /tomorrow/i.test(w) ? 'tomorrow' : 'today' }))) return `Here you see who goes where ${/tomorrow/i.test(w) ? 'tomorrow' : 'today'}, hour by hour.`; if (!field()) { const c = calm(2); return (await still(() => good('calendar.book', { who: name(c) }))) ? `${first(c)} picked a time, and it's on your calendar.` : undefined; }
      // a visit goes from one to the other, in front of him, and the customer hears it
      for (const v of S().visits.filter((x) => today(x.start) && x.status === 'pending' && !moved.has(x.id)).slice(0, 3)) {
        const man = S().users.find((u) => u.field && !v.userIds.includes(u.id)), c = who(S().jobs.find((j) => j.id === v.jobId)?.contactId); if (!c || !man) break; moved.add(v.id); if (await good('job.move', { who: name(c), with: man.name })) return `${man.name.split(' ')[0]} got this job, and the customer knows it already.`;
      }
      return (await good('field.day', { when: 'today' })) ? 'Here you see who goes where today, hour by hour.' : undefined;
    },
  },
  sick: {
    has: () => S().visits.some((v) => v.status === 'pending' && today(v.start)) && S().users.filter((u) => u.field).length > 1, at: () => '/field-services/schedule',
    does: async ({ run, good }) => { const n = (u: string) => S().visits.filter((v) => v.status === 'pending' && today(v.start) && v.userIds.includes(u)).length, u = S().users.filter((x) => x.field && n(x.id)).sort((a, b) => n(a.id) - n(b.id))[0]; return u && (await good('crew.sick', { who: u.name, when: 'today', sure: 'yes' })) ? `${u.name.split(' ')[0]} is sick, so the others got those jobs.` : undefined; },
  },
  stand: {      // where each job stands, and what's stuck
    at: () => '/opportunities', does: async ({ run, good }) => { const r = await run('deal.label', { rule: 'standing more than a week', name: 'Stuck', color: 'red' }); return r.ok && !/no card/i.test(r.did) ? `Every ${thing()} is on this board, and red means stuck.` : `Every ${thing()} is on this board, step by step.`; },
  },
  work: {
    at: () => '/opportunities', does: async ({ run, good }) => { const b = board(), i = b.stages.findIndex((x) => cards(x.id).length), o = cards(b.stages[i]?.id)[0]; if (o && b.stages[i + 1]) await run('deal.move', { which: o.name, step: b.stages[i + 1].name }); const c = who(o?.contactId); return c ? `${first(c)} just moved one step further on your board.` : undefined; },
  },
  bill: {
    page: () => '/payments?tab=invoices', at: () => (field() ? '/field-services/schedule' : '/payments?tab=invoices'), does: async ({ run, good }) => { if (named) return paid_({ run, good }); /* he asked for his bills: the list stays, and one of it is paid */ await bills(false, { run, good }); if (!billed) return; const c = who(billed), p = S().invoices.find((i) => i.contactId === billed && (i.status === 'sent' || i.status === 'overdue')); if (p) await run('invoice.paid', { who: name(c) }); return field() && !named ? `The job is done, and ${first(c)} already paid the bill.` : `${first(c)} got the bill and paid it by phone.`; },
  },
  owe: {
    at: () => '/payments?tab=invoices', does: async ({ run, good }) => { await run('invoice.owing', {}); const r = await run('invoice.remind', { sure: 'yes' }), n = Number(r.did.match(/\bto (\d+)/)?.[1] ?? 0); return !r.ok ? 'These are the bills that nobody paid you yet.' : n > 1 ? kit() === 'nonprofit' ? `${num(n)} donors didn't give yet, and Kleegr just reminded them.` : `${num(n)} ${people_()} owe you money, and Kleegr just reminded them.` : 'Somebody owes you money, and Kleegr just sent a reminder.'; },
  },
  price: {
    at: () => '/payments?tab=estimates', does: async ({ run, good }) => {
      const e = small_(), c = who(e?.contactId), n = S().invoices.length; if (!e || !c || !(await good('estimate.send', { who: name(c), sure: 'yes' }))) return; const said = () => ['accepted', 'invoiced'].includes(S().estimates.find((x) => x.id === e.id)?.status ?? '');
      if (!said() && !(await good('estimate.yes', { who: name(c), sure: 'yes' })) && !said()) return `${first(c)} just got your price on the phone.`; return S().invoices.length > n ? `${first(c)} said yes, so Kleegr wrote the bill by itself.` : `${first(c)} got your price and said yes by phone.`; },
  },
  paper: {
    at: () => '/documents', does: async ({ run, good }) => { const r = await still(() => run('paper.send', { which: 'all', sure: 'yes' })), c = who(S().papers.find((x) => x.status === 'waiting')?.contactId); if (c && (await good('paper.sign', { who: name(c), signed: 'yes' }))) return `${first(c)} just signed this paper, right on the phone.`; return r.ok ? 'Kleegr asked everybody to sign, right on their phone.' : undefined; },
  },
  own: {      // what goes wrong in his trade, and the rule in his own Automations that ends it
    has: () => !!OWN[kit()], at: () => '/automations?tab=workflows', does: async ({ run, good }) => { const o = OWN[kit()]; await run('automation.open', { name: o.rule }); return (await good('automation.try', { name: o.rule, ...(o.who ? { who: o.who } : {}) })) ? o.says : undefined; },
  },
  forgot: {
    at: () => '/automations?tab=workflows', does: async ({ run, good }) => { const n = rule([/thank you and a review/i, /tomorrow|day before/i, /missed call/i]); if (!n || !(await good('automation.try', { name: n }))) return; return 'This goes out by itself, so nobody has to remember.'; },
  },
  tasks: {
    at: () => '/productivity?tab=tasks', does: async ({ run, good }) => { const c = calm(5), u = S().users.find((x) => !x.isCurrentUser) ?? S().users[0]; return (await still(() => good('task.add', { what: `Call ${name(c)}`, about: name(c), when: 'today', ...(u ? { who: u.name } : {}) }))) ? 'Every task has a name on it, so nobody forgets.' : undefined; },
  },
  helper: {      // his own assistant, on his own WhatsApp: a voice note, and it's done in his Kleegr (walk.helper.ts)
    has: () => notes().length > 0, at: () => (field() ? '/field-services/schedule' : '/calendars'), does: async ({ run, good }) => {
      const n = notes()[0]; if (!n) return; if (await still(() => good(...n.run))) return `You say "${n.says.toLowerCase().replace(n.name.toLowerCase(), n.name).replace(n.day?.toLowerCase() ?? ' ', n.day ?? ' ')}", and Kleegr does it.`;
      for (const [when, day] of n.else ?? []) if (await still(() => good(n.run[0], { ...n.run[1], when }))) return `You say "move ${n.name} to ${day}", and Kleegr does it.`; return undefined;
    },
  },
  people: { at: () => '/contacts', does: async ({ run, good }) => { if (now.brought) return 'Here is every customer, with every word you ever said.'; if (!(await good('contact.bring', { how_many: 400 }))) return; now.brought = true; return 'Your whole customer list came over, and nobody typed it.'; } },
  stars: { at: () => '/reputation?tab=requests', does: async ({ run, good }) => ((await good('review.ask', { who: name(calm(5)) })) ? 'Kleegr asked a happy customer to write you a review.' : undefined) },
  site: { at: () => '/sites?tab=forms', does: async ({ run, good }) => ((await good('form.fill', {})) ? 'Somebody filled in your form and is a customer now.' : undefined) },
  week: { at: () => '/reporting', does: async ({ run, good }) => ((await good('report.read', { about: 'money', time: 'this month' })) ? 'This is the money that came in this month.' : undefined) },
  from: { has: () => knows('lead.from'), at: () => '/opportunities', does: async ({ run, good }) => { const g = given('from') ?? 'Google'; return (await good('lead.from', { source: g })) ? `Somebody new came in from ${g} and got an answer.` : undefined; } },
  team: { at: () => '/settings/staff', does: async (h) => { const g = given('team'); return g ? staff(g, h) : 'You decide what each one of your people can see.'; } },
  today: { has: () => !!now.given.today, at: () => '', does: async (h) => { const g = given('today'); return g ? comesOver(g, h) : undefined; } },
  steps: { has: () => !!now.given.steps, at: () => '/opportunities', does: async (h) => { const g = given('steps'); return g ? grows(stepsIn(g), h) : undefined; } },
  program: {
    has: () => knows('program.connect'), at: () => '/settings/integrations', does: async ({ run, good }) => { const n = given('program') ?? uses(kit())[0], r = await run('program.connect', { name: n }); return !r.ok ? undefined : /\bour team\b/i.test(r.did) ? `Sure, our team connects ${n} for you.` : `Sure, ${n} works together with Kleegr.`; },
  },
  person: {      // "my wife does the bills": she's in, and sees only that
    has: () => !!now.given.person, at: () => '/settings/staff', does: async ({ run, good }) => { const w = whose(given('person') ?? ''); if (!w) return; const s = SEES[w.part]; if (!S().users.some((u) => u.name === w.name) && !(await good('staff.new', { name: w.name, does: w.title }))) return; return (await run('staff.may', { who: w.name, show: s.show, ...(s.hide ? { hide: s.hide } : {}) })).ok ? `${w.your} is in now, and ${s.says}.` : `${w.your} is in now, with a login of their own.`; },
  },
  found: {      // a word out of his own day, and it stands in there already (finds.ts)
    has: () => !!now.found, at: () => now.found?.path ?? '/', does: async ({ run, good }) => {
      const f = now.found; if (!f) return; if (f.opens) await run(...f.opens); if (f.first) { await say(f.first); await sleep(300 * pace); } const a = f.does?.asks; if (f.ring) void import('@/assistant/hand').then(({ Hand }) => Hand.ring(f.ring!)).catch(() => undefined);
      if (a) { const c = calm(4); handsOff.add(c.id); if (!(await good('message.comes-in', { who: name(c), words: a.q, channel: 'whatsapp' }))) return; await sleep(1100 * pace); return (await good('message.send', { who: name(c), words: a.a })) ? `${first(c)} ${f.line}` : `${first(c)} just wrote you on WhatsApp.`; }
      if (f.does?.runs) { const x = f.does; for (const [i, r] of x.runs!.entries()) if (!(await good(...r))) { if (i && x.half) return x.half(); if (!x.or) return undefined; await run(...x.or.open); return x.or.says(); } return x.says?.() ?? f.line; }
      if (f.does?.rule) { await run('automation.open', { name: f.does.rule }); await run('automation.try', { name: f.does.rule }); } return f.line;
    },
  },
  // names that aren't used here any more, or not yet
  first: { has: () => false, at: () => '' }, more: { has: () => false, at: () => '/' }, hard: { has: () => false, at: () => '' }, time: { has: () => false, at: () => '' }, solve: { has: () => false, at: () => '' },
};
/** What he said himself, for the place that needs it. Used once. */
const given = (k: Place): string | undefined => { const g = now.given[k]; delete now.given[k]; return g; };
/** What he calls the people he works for. */ const people_ = () => ({ mortgage: 'borrowers', 'medical-dental': 'patients', gym: 'members', school: 'families', nonprofit: 'donors', accounting: 'clients', 'law-firm': 'clients', coaching: 'clients', 'marketing-agency': 'clients', 'property-management': 'tenants' }[kit()] ?? 'customers');
const kit = () => nowIndustry()?.key ?? S().plan.kit ?? '';
const rule = (l?: RegExp[]) => { for (const r of l ?? []) { const w = S().workflows.find((x) => r.test(x.name)); if (w) return w.name; } return ''; };
/** Something a customer asks, and what the AI of this office knows about it. */
function asked(words: string) { const l = S().knowledge, bag = (t: string) => new Set(t.toLowerCase().match(/[a-z]{3,}/g) ?? []), w = bag(words), k = /much|price|cost|money/i.test(words) ? /much|price|cost|\$/i : /open|hours|friday|sunday|late/i.test(words) ? /open|hours|friday|sunday|night|come/i : /when|long|ready|coming|time/i.test(words) ? /when|how long|how fast|ready|day/i : undefined; return l.map((x) => ({ x, n: [...bag(x.q)].filter((y) => w.has(y)).length + (k?.test(x.q) ? 3 : 0) + (x.a.length < 110 ? 0.5 : 0) })).sort((a, b) => b.n - a.n).find((y) => y.n >= 1)?.x; }
/** One bill of the list that stands there is paid in this second, and nothing opens over it. */
async function paid_({ run }: Hands): Promise<string | undefined> { void run; const p = S().invoices.filter((i) => i.status === 'sent' || i.status === 'overdue').sort((a, b) => +new Date(b.issuedAt) - +new Date(a.issuedAt)).find((i) => !used.has(i.contactId) && who(i.contactId)?.firstName), c = who(p?.contactId); if (!p || !c) return undefined; used.add(c.id); S().payInvoice(p.id, 'card'); void import('@/assistant/hand').then(({ Hand }) => Hand.ring({ id: p.id, text: p.number })).catch(() => undefined); return `${first(c)} just paid this one, right on the phone.`; }
/** A job that's done: the bill goes out the same moment. Without people who drive out: a new one goes out. */
async function bills(here: boolean, { run, good }: Hands) {
  if (field() && !here) { const priced = (x: { jobId: string }) => S().jobs.find((j) => j.id === x.jobId)?.lines.some((l) => l.rate > 0), v = S().visits.find((x) => today(x.start) && x.status === 'checkedin' && priced(x)) ?? S().visits.find((x) => today(x.start) && x.status === 'pending' && priced(x)), c = who(S().jobs.find((j) => j.id === v?.jobId)?.contactId); if (c && (await run('job.done', { who: name(c) })).ok) { billed = c.id; await run('job.invoice', { who: name(c), which: S().jobs.find((j) => j.id === v?.jobId)?.number ?? '', send: 'yes' }); return; } }
  const c = calm(6); billed = c.id; const p = S().products?.find((x) => x.price > 0); if ((await run('invoice.make', { who: name(c), ...(p ? { what: p.name, amount: p.price } : { amount: 350 }) })).ok) await run('invoice.send', { who: name(c) });
}

interface Now { on: boolean; /** Nobody knows his business yet. */ guest?: boolean; /** He asked for what stands there now: it gets its time. */ his?: boolean; /** His list came over already. */ brought?: boolean; /** The ones he asked for himself. */ named: Place[]; /** The end was said. */ over: boolean; /** His own word, and where it stands in his Kleegr. */ found?: Found; /** What he told by himself, and the place it's for. */ given: Partial<Record<Place, string>>; queue: Place[]; seen: Place[]; no: Place[]; at?: Place; busy: boolean; rests: boolean; quick: boolean; /** So many come one after the other: he named them. */ row: number; /** Nothing is asked any more. For whoever still looks. */ asks?: { picks: string[]; says: string } }
const none = (): Now => ({ on: false, given: {}, named: [], over: false, queue: [], seen: [], no: [], busy: false, rests: false, quick: false, row: 0 }); let now: Now = none(); /** He asked for this one himself. */ let named = false;
/** His Kleegr stands there, at that page. It never goes away for the next one. */
export const stand = (path: string): Promise<boolean> => canvas.system(path);
const next = (): Place | undefined => { while (now.queue.length) { const p = now.queue.shift()!; if (!now.no.includes(p) && !now.seen.includes(p) && (STOPS[p].has?.() ?? true)) return p; } return undefined; };
/** That place, or the nearest one that's there in his business. */ const there = (p: Place): Place | undefined => (STOPS[p].has?.() ?? true ? p : p === 'sick' ? 'day' : p === 'own' ? 'forgot' : undefined);
/** Shown to somebody who didn't say what he does. */ const AROUND: Place[] = ['talk', 'stand', 'night', 'price', 'owe', 'helper'];
/** What he named last, and when. */ let wanted: Place[] = [], wantedAt = -1e9;
/** So long a page he asked for stands there by itself, before anything happens on it. */ const LOOKS = 2600;
/** Office people don't drive out and have no borrowers: "I have one bookkeeper" makes nobody an electrician. */ const OFFICE = /\b(?:book ?keeper|secretar\w+|accountant|receptionist|office manager|cleaning lady)\b/i;
let mine = '';
export const walk = {
  /** He saw the six best of his trade. */
  get built(): boolean { return !now.guest && now.seen.length > 1 && bestOf().every((b) => now.seen.includes(b.key) || now.no.includes(b.key)); },
  /** How an order is carried out, how a sentence is said, and what he can press. */
  use(x: { run?: Run; say?: Say; ask?: typeof ask; pace?: number; knows?: typeof knows }) { knows = x.knows ?? knows; run = x.run ?? run; say = x.say ?? say; ask = x.ask ?? ask; pace = x.pace ?? pace; },
  /** His business is known: from the beginning. What he named or what hurts him comes first, then the six best of his trade. */
  begins(x: { wants?: string; places?: Place[]; /** What goes wrong by him, from his first words: right after the start page. */ hurts?: Place[]; no?: Place[]; /** His first sentence, all of it: he may have said how many they are. */ said?: string; /** Nobody knows his business yet: he's shown around all the same. */ guest?: boolean } = {}) {
    turn++; used.clear(); moved.clear(); billed = ''; const l = x.places ?? [], many_ = !!x.said && team(x.said) && !OFFICE.test(x.said), h = x.said ? hurts(x.said) : undefined;
    now = { ...none(), on: true, guest: !!x.guest, given: many_ ? { team: x.said! } : {}, named: [...l], no: x.no ?? [], queue: [...new Set<Place>([...(x.guest ? [] : ['home' as const]), ...(many_ ? ['team' as const] : []), ...l, ...(x.hurts ?? []), ...(h ? [h] : []), ...(x.guest ? AROUND : bestOf().map((b) => b.key))])], row: l.length > 1 ? l.length + 1 : 0 };
  },
  /** The next place. `silent`: no word about it. false = he saw it all. */
  async next(silent = false): Promise<boolean> {
    const k = next(); if (!now.on || !k) return false; const my = ++turn, s = STOPS[k]; if (now.seen.includes('own') || now.seen.includes('forgot')) await ended(); Object.assign(now, { at: k, busy: true, rests: false }); useBest.setState({ key: k, line: '', busy: true });
    named = now.named.includes(k); now.his = named; now.named = now.named.filter((x) => x !== k); const to = (named ? s.page?.() : undefined) ?? s.at(); if (to) await stand(to); if (my !== turn) return true; now.seen.push(k);
    // he asked for that page: it stands there by itself first, and he hears what it is. What happens on it comes after
    const alone = named && now.row < 2; if (alone && manner.goes /* an idea under the desktop leads: one sentence, about what happens there */) { await Promise.all([silent ? undefined : say(plainly(to)), sleep(LOOKS * pace)]); if (my !== turn) return true; }
    const did = await s.does?.(hands(my)).catch(() => undefined); if (my !== turn) return true; if (now.row > 0) now.row--; now.busy = false; const his_ = did ? mine : ''; mine = ''; const line = his_ || did || ((alone && manner.goes) || !to ? '' : plainly(to)); useBest.setState({ line, busy: false }); if (line && !silent) await say(line); return true;
  },
  /** Any other page of his Kleegr, by its address: it stands there, and one sentence says what it is. */
  async page(path: string, line: string): Promise<boolean> { const my = ++turn; Object.assign(now, { on: true, busy: true, rests: false }); const ok = await stand(path); if (my !== turn) return true; now.busy = false; useBest.setState({ key: undefined, line, busy: false }); if (ok) await say(line); return ok; },
  /** He tells something about himself: how many they are, what he works with today, the steps he goes, what hurts him. It happens in front of him. false = nothing of that. */
  tells(words: string, /** Only what he is and has, and not what bothers him: that's understood somewhere else (senses.ts). */ plain = false, /** And there it means something already. */ has = false): boolean {
    if (!now.on || now.guest) return false; const g = (k: Place) => { now.given[k] = words; return walk.first([k]); };
    if (knows('team.set') && team(words) && !OFFICE.test(words) && !now.given.team) return g('team'); if (!(plain && has) && stepsIn(words).length > 1 && knows('board.step')) return g('steps'); const t = todayIn(words); if (t && !(plain && !t.sheets && !t.few && !t.whatsapp)) return g('today'); if (plain) return false; const h = hurts(words); return !!h && walk.first([h]);
  },
  /** The sentence for what comes now, when the thinking part has one that ends HIS trouble in his own words. Something really has to happen there, else nobody says it. */
  says(t: string) { mine = t.length < 110 && t.split(/\s+/).length < 15 && !/[?\d]|\b(?:always|never|guarante\w*|every time|100)\b/i.test(t) ? t.trim() : ''; },
  /** His own word stands in there: that comes now. */
  finds(f: Found) { now.found = f; walk.first([f.does?.place ?? 'found']); },
  /** It's on, whoever began it. */
  begins_() { if (!now.on) walk.begins({}); },
  /** What he said about it, for the place that comes: "they ask me how much" is a customer who asks how much. */
  about(k: Place, words: string) { now.given[k] = words; },
  /** "Can I connect my system?": what he has now, and whether it works with it. false = nobody here knows that yet. */
  connects(name?: string): boolean { if (!now.on || !knows('program.connect')) return false; if (name) now.given.program = name; else return false; return walk.first(['program']); },
  /** These come now, without the page's own sentence before it. */
  first(x: Place[]): boolean { const l = x.map((p) => there(p)).filter((p): p is Place => !!p); if (!now.on || !l.length) return false; now.no = now.no.filter((x) => !l.includes(x)); now.seen = now.seen.filter((x) => !l.includes(x)); now.queue = [...l, ...now.queue.filter((x) => !l.includes(x))]; return true; },
  /** He named something: that comes now, before the rest. false = nothing of that is in here. */
  wants(l: Place[]): boolean { if (!l.length || !now.on) return false; const t = performance.now(); if (t - wantedAt < 2600 * pace) l = [...new Set([...wanted.filter((x) => x === now.at || !now.seen.includes(x)), ...l])]; /* "scheduling..." and then "invoicing, billing": he's still counting them up */ wantedAt = t; wanted = l; now.no = now.no.filter((x) => !l.includes(x)); now.seen = now.seen.filter((x) => !l.includes(x)); now.named = [...l]; now.queue = [...l, ...now.queue.filter((x) => !l.includes(x))]; now.row = l.length > 1 ? l.length : 0; return true; },
  /** He names one more while he's still speaking: it comes behind the ones he named before, and nobody asks in between. */
  adds(l: Place[]): boolean {
    if (!now.on) return false; const row = now.busy ? Math.max(1, now.row) : now.row, ahead = now.queue.slice(0, now.busy ? row - 1 : row), more = l.filter((x) => x !== now.at && !ahead.includes(x)); if (!more.length) return true;
    now.no = now.no.filter((x) => !more.includes(x)); now.seen = now.seen.filter((x) => !more.includes(x)); now.named.push(...more); now.queue = [...ahead, ...more, ...now.queue.slice(ahead.length).filter((x) => !more.includes(x))]; now.row = row + more.length; return true;
  },
  /** He doesn't want that: it never comes by itself. */
  not(k: Place | undefined = now.at) { if (k && !now.no.includes(k)) now.no.push(k); },
  /** Everything stands still, at once. */
  halt() { turn++; Object.assign(now, { busy: false, rests: true, row: 0 }); },
  /** The one before it stands there again. */
  async back(): Promise<boolean> { turn++; const l = now.seen, k = l[l.length - 2]; if (!k) return false; l.pop(); if (now.at) now.queue.unshift(now.at); Object.assign(now, { at: k, busy: false, rests: true }); await stand(STOPS[k].at() || '/'); return true; },
  quick(on: boolean) { now.quick = on; }, /** So many come one after the other. */ row(n: number) { now.row = Math.max(now.row, n); },
  /** What he can pick when he says what he wants himself. */
  names(n = 2): string[] { return now.queue.filter((x) => nameOf(x) && !now.seen.includes(x) && !now.no.includes(x)).slice(0, n).map((x) => nameOf(x)); },
  /** Is that place there at all, in his business? */
  can: (p: Place): boolean => STOPS[p].has?.() ?? true,
  /** He saw it all and wants more: what he didn't see yet, and then the best ones once more with something new on them. */
  again() { const rest: Place[] = ['price', 'bill', 'people', 'tasks', 'stars', 'forgot', 'day', 'week', 'site', 'sick']; now.queue = [...new Set<Place>([...rest.filter((x) => !now.seen.includes(x)), ...bestOf().map((b) => b.key)])].filter((x) => !now.no.includes(x)); now.seen = []; now.over = false; },
  end() { turn++; now = none(); useBest.setState({ key: undefined, line: '', busy: false }); },
  get at() { return now; },
};
if (typeof window !== 'undefined') Object.assign(window, { klWalk: walk });
