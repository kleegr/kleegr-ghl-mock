/**
 * The walk (Chaim, Dec 25 after his first talk: "I don't see the screen, and he doesn't show me anything. We're expecting to showcase our system, not to have a
 * conversation"). His whole Kleegr stands there in his trade, and it's shown by itself, one place after the other: something really moves on it, one short line about it,
 * one question about his day, and what he answers goes into the system in front of him. Then the next place. He says what he wants to see: that comes first, all of it, one
 * after the other. Nobody waits for a yes, and a question he doesn't answer doesn't stop it.
 * The voice (leads.ts) says the words, by finger it goes the same way without them (touch.ts). What one sees of it is the canvas.
 */
import { canvas } from '@/canvas/state';
import { Meant } from '@/assistant/one';
import type { Args } from '@/assistant/types';
import { handsOff } from '@/store/ai';
import { nowIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';
import type { Contact } from '@/types';
import type { Place } from './walk.hears';
import { inWords, people, team, uses, wayOf_, type Way } from './walk.asks';
import { connects, places } from './walk.hears';
import { OWN } from './walk.own';
import { notes } from './walk.helper';
import { last, plan, type PartKey } from './walk.plan';
import { theirs, type Theirs } from './walk.words';

export type { Place };
/** What he hears when that place comes, and what he's asked there. */
export interface Asks { says: string; picks: string[]; /** His answer goes into the system. What to say about it, or nothing: then it was no answer. */ takes: (words: string) => Promise<string | undefined>; /** Can that be an answer to it? Without it: anything short can. */ fits?: (words: string) => boolean; /** An order that is just this one: "text them", while the ones who owe stand there. */ does?: RegExp; /** Nobody answers: then it happens by itself, because that's what he has to see. */ self?: boolean; /** What goes in when he says nothing. Without it: the first thing he could press. '' = nothing, only he knows that. */ by?: string }
interface Stop { /** Is that there at all, in his business? */ has?: () => boolean; at: () => string; /** "Show me my invoices": the page itself, not the one its story begins on, and what he hears there. */ page?: () => [string, string]; line: (w: Theirs) => string; moves?: () => Promise<unknown>; asks?: (w: Theirs) => Asks | undefined }
type Run = (name: string, args: Args) => Promise<{ ok: boolean; did: string }>;
type Say = (line: string) => Promise<unknown>;

/** He asked for this one himself. */ let named = false;
const S = useStore.getState, sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const name = (c?: Contact) => (c ? `${c.firstName} ${c.lastName}`.trim() : ''), first = (c?: Contact) => c?.firstName ?? '', who = (id?: string) => S().contacts.find((c) => c.id === id);
const field = () => !now.guest && S().visits.length > 0, today = (t: string | Date) => new Date(t).toDateString() === new Date().toDateString();
/** Somebody who isn't in the middle of something with us, so that what comes in now is the only new thing there. */
const calm = (n = 0) => { const s = S(), busy = new Set(s.conversations.filter((v) => s.messages.some((m) => m.conversationId === v.id && Date.now() - +new Date(m.createdAt) < 3 * 864e5)).map((v) => v.contactId)), l = s.contacts.filter((c) => c.firstName && c.lastName && !busy.has(c.id) && !used.has(c.id)); const c = l[n] ?? s.contacts.find((x) => !used.has(x.id)) ?? s.contacts[0]; used.add(c.id); return c; };
const used = new Set<string>(); /** Whose bill went out just now. */ let billed = ''; const moved = new Set<string>();
const WORDS: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, fifteen: 15, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100, thousand: 1000, dozen: 12, couple: 2, few: 4 };
/** "Twenty", "like 15 or 20", "a couple", "a lot": how many. The higher one of two. */
export function many(w: string): number | undefined { const t = w.toLowerCase().replace(/,(?=\d{3})/g, ''), d = (t.match(/\d+/g) ?? []).map(Number), n = t.split(/[^a-z]+/).map((x) => WORDS[x] ?? 0); if (d.length) return Math.max(...d); let sum = 0, best = 0; for (const x of n) { if (x >= 100) sum = (sum || 1) * x; else if (x) sum = sum >= 20 && sum < 100 && x < 10 ? sum + x : x; best = Math.max(best, sum); } return best || (/\b(a lot|lots|tons|many|too much|hundreds|crazy|plenty|like water)\b/.test(t) ? 40 : /\b(none|nobody|zero|no one|not many|hardly|not much|not enough)\b/.test(t) ? 3 : undefined); }

let run: Run = async () => ({ ok: false, did: '' }), say: Say = async () => undefined, ask: (picks: string[], says?: string) => void = (p) => canvas.ask('', p), pace = 1, turn = 0;
/** It happens on the page that stands there, and nothing opens over it: he asked for his calendar and not for one appointment. */
const still = async (f: () => Promise<unknown>) => { const was = Meant.quick; Meant.quick = true; try { return await f(); } finally { Meant.quick = was; } };
const cap = (t: string) => t && t[0].toUpperCase() + t.slice(1);
const board = () => S().pipelines[0], cards = (stage: string) => S().opportunities.filter((o) => o.stageId === stage);

/** Is there such an order at all? The other lanes bring some of them later, and what needs one that isn't there is left out. */ let knows: (command: string) => boolean = () => false;
/** What somebody says who calls while he's busy: it ends with a time on his calendar. */ const CALLER = 'Hi, can I get an appointment for tomorrow?';
const at_ = async (path: string, my: number) => { await stand(path); return my === turn; };
/** "Just me", "six guys": it's built in front of him, on the real pages, one after the other. His people, their calendars, and every card has somebody. */
async function split(x: string, y: Way): Promise<string | undefined> {
  const my = turn, p = people(x, many); if (!p) return undefined; const cal = field() ? '/field-services/schedule' : '/calendars', on = () => my === turn;
  if (!(await at_('/settings/staff', my))) return ''; if (!(await run('team.set', p.n ? { people: String(p.n), ...(p.what ? { what: p.what } : {}) } : { people: 'just me' })).ok) return undefined; if (!on()) return '';
  if (!p.n) {      // he's alone: one calendar, and while he works the AI picks up
    if (!(await at_(cal, my))) return ''; await say(y.alone.split(/(?<=[.])\s/)[0]); if (!on()) return '';
    const c = calm(4); await run('phone.answer', { who: name(c), words: CALLER }); return y.alone.split(/(?<=[.])\s/).slice(1).join(' ');
  }
  await say(p.n === 1 ? 'The two of you. Each one with their own day.' : inWords(p.what && /s$/.test(p.what) ? y.team.replace(/\{n\} [a-z]+(?: [a-z]+)*?(?=[,.]| on the)/, `{n} ${p.what}`) : y.team, p.n)); /* "three crews": his own word for them */ if (!on() || !(await at_(cal, my))) return ''; await sleep(1800 * pace); if (!on()) return '';
  const [e, a] = y.evenDoes; if (e === 'lead.to' && !(await at_('/opportunities', my))) return ''; return knows(e) && (await run(e, a)).ok ? y.even : 'Everybody has their own calendar.';
}

/** The rule that ran in front of him jumped over its waits, so the clock stands days ahead. It goes back before anything else happens. */
const ended = async () => { const p = await import('@/modules/automations/play'); if (p.usePlay.getState().trial) p.endTrial(); };
/** One place after the other. Everything that moves is a real order, on the real page. */
/** What the robot at the booth just told him, one example out of his own day (data/industries/example.ts, ROBOT.md 5): a customer writes, and it all happens in front of him. */
export interface Example { steps: { run: [string, Args]; say?: string; path?: string }[] }
let exampleOf: (trade: string) => Example | undefined = () => undefined;
async function example(): Promise<void> {
  const my = turn, e = now.guest || now.told.includes('first') ? undefined : exampleOf(kit()); if (!e) return; now.told.push('first'); now.seen.push('first');
  for (const s of e.steps) { if (s.path && !(await at_(s.path, my))) return; if (my !== turn) return; const r = await run(...s.run).catch(() => ({ ok: false, did: '' })); if (my !== turn) return; if (r.ok && s.say) await say(s.say); if (my !== turn) return; await sleep(500 * pace); }
}
const STOPS: Record<Place, Stop> = {
  home: {      // the real start page, and what splits his trade: alone, or with a team
    at: () => '/', line: () => 'Look, this is your Kleegr.',
    moves: async () => { const b = board(), won = b.stages.find((x) => /won|paid|signed|closed|done|sold/i.test(x.name)), o = S().opportunities.find((x) => x.status === 'open' && x.pipelineId === b.id && x.monetaryValue > 0 && x.stageId !== won?.id); await sleep(700 * pace); if (o) S().updateOpportunity(o.id, { status: 'won' }); /* one is won in this second, and the numbers on the Dashboard go up */ const my = turn; await sleep(900 * pace); if (my === turn && !now.given.home && !now.named.length) await example(); },
    asks: () => { const y = wayOf_(kit()); return knows('team.set') ? { says: y.asks, picks: y.picks, by: '', fits: (x) => people(x, many) !== undefined, takes: (x) => split(x, y) } : undefined; },
  },
  own: {      // what goes wrong in his trade, and the rule in his own Automations that ends it, run in front of him
    has: () => !!OWN[kit()], at: () => '/automations?tab=workflows', line: () => 'Automations. That\'s what runs by itself.', moves: () => run('automation.open', { name: OWN[kit()].rule }),
    asks: () => { const o = OWN[kit()]; return { says: o.asks, picks: o.picks, self: true, does: /\b(fix|solve|show|try|run|do it|how|help)\b/i, takes: async () => ((await run('automation.try', { name: o.rule, ...(o.who ? { who: o.who } : {}) })).ok ? o.then : undefined) }; },
  },
  from: {
    has: () => knows('lead.from'), at: () => '/opportunities', line: () => 'And here\'s where the new ones land.',
    asks: () => { const y = wayOf_(kit()); return { says: y.from, picks: y.froms, takes: async (x) => { const n = cap(x.replace(/^(?:um+|uh+|well|mostly|mainly|from|the|by|through|on|over|a lot of|most of them)\b[ ,]*/gi, '').replace(/[.!?]+$/, '').trim()); if (!n || n.split(' ').length > 6) return undefined; return (await run('lead.from', { source: n })).ok ? `One just came in from ${n}. It has an answer already.` : undefined; } }; },
  },
  more: { has: () => false, at: () => '/', line: () => '' },
  first: { has: () => !now.guest && !!exampleOf(kit()), at: () => exampleOf(kit())?.steps.find((s) => s.path)?.path ?? '/conversations', line: () => '', moves: async () => { now.told = now.told.filter((x) => x !== 'first'); await example(); } },
  helper: {      // his own assistant, on his own WhatsApp: a voice note, and it's done in his Kleegr (walk.helper.ts)
    has: () => notes().length > 0, at: () => (field() ? '/field-services/schedule' : '/calendars'), line: () => 'You have your own assistant too, on your WhatsApp.',
    asks: () => { const l = notes(); return { says: 'Send it a voice note. What should it do?', picks: l.map((x) => x.says), fits: (x) => l.some((y) => same(y.says, x)), takes: async (x) => { const n = l.find((y) => same(y.says, x)); if (!n) return undefined; const wrote = () => { const v = S().conversations.filter((y) => y.contactId === n.told?.[0]).map((y) => y.id); return S().messages.filter((y) => y.direction === 'outbound' && v.includes(y.conversationId)).length; }, was = wrote(); return (await still(() => run(...n.run)) as { ok: boolean }).ok ? (n.told && wrote() > was ? n.told[1] : n.then) : 'You say it, and it does it.'; } }; },
  },
  time: {      // the question that leads to the next places: what eats their time is what he sees next
    has: () => !now.guest, at: () => '/', line: () => '',
    asks: () => ({ says: plan.has('team') && S().users.length > 1 ? 'What takes most of your team\'s time?' : 'What takes most of your time?', picks: ['Phone calls', 'Paperwork', 'Chasing money'], by: '', fits: (x) => !!eats(x).length, takes: async (x) => { const l = eats(x); if (!l.length) return undefined; now.no = now.no.filter((y) => !l.includes(y)); now.seen = now.seen.filter((y) => !l.includes(y)); now.queue = [...l, ...now.queue.filter((y) => !l.includes(y))]; return 'Then look what happens to that.'; } }),
  },
  program: {
    has: () => knows('program.connect'), at: () => '/settings/integrations', line: () => 'What you have stays. This works with it.',
    asks: () => { const l = uses(kit()); return { says: 'Which program do you work with now?', picks: l.slice(0, 3), by: '', takes: async (x) => { const n = connects(x)?.name ?? cap(x.replace(/^(?:um+|uh+|well|we (?:have|use|work with)|i (?:have|use|work with)|the|a|only|just|mostly)\b[ ,]*/gi, '').replace(/[.!?]+$/, '').trim()); if (/^(?:nothing|none|no|nobody|paper|my head|i don'?t)\b/i.test(n)) return 'Then this is your first one. Good.'; if (!n || n.split(' ').length > 5) return undefined; const r = await run('program.connect', { name: n }); return r.ok ? r.did.match(/\bour team\b/i) ? 'Sure. Our team sets that up with you.' : 'Sure. That one connects.' : undefined; } }; },
  },
  paper: {
    at: () => '/documents', line: () => 'He signs with a finger, on his phone.', moves: async () => { const c = who(S().papers.find((x) => x.status === 'waiting')?.contactId); if (c) await run('paper.sign', { who: name(c) }); },
    asks: () => ({ says: 'How do they sign for you now?', picks: ['They come in', 'Print and scan', 'They don\'t'], takes: async () => { const c = who(S().papers.find((x) => x.status === 'waiting')?.contactId); if (!c) return 'On the phone, with a finger.'; await run('paper.sign', { who: name(c), signed: 'yes' }); return `${first(c)} just signed, from the phone.`; } }),
  },
  work: {
    at: () => '/opportunities', line: (w) => w.here.replace(/^(?:Your [a-z ]+|It's you, the van, and this|This is your business)\. /, ''),
    moves: async () => { const b = board(), i = b.stages.findIndex((x) => cards(x.id).length), o = cards(b.stages[i]?.id)[0]; if (o && b.stages[i + 1]) await run('deal.move', { who: o.name, step: b.stages[i + 1].name }); },
    asks: (w) => ({ says: w.many[0], picks: w.many.slice(1), by: '', fits: (x) => many(x) !== undefined, takes: async (x) => { const n = many(x); if (!n) return undefined; const k = Math.min(30, Math.max(2, n)); await run('deal.fill', { how_many: k, step: board().stages[0].name }); return n > 30 ? 'There\'s thirty of them. The rest fits too.' : `There, all ${k}. Not one gets lost.`; } }),
  },
  day: {
    at: () => (field() ? '/field-services/schedule' : '/calendars'), line: (w) => w.day ?? (field() ? 'Your guys, hour by hour.' : 'That\'s today, everybody\'s time.'),
    moves: async () => {
      if (!field()) { await still(() => run('calendar.book', { who: name(calm(2)) })); return; }
      // a visit goes from one man to the other, in front of him, and the customer hears it
      const v = S().visits.find((x) => today(x.start) && x.status === 'pending' && !moved.has(x.id)), men = S().users.filter((u) => u.field && !v?.userIds.includes(u.id)), c = who(S().jobs.find((j) => j.id === v?.jobId)?.contactId); if (v) moved.add(v.id);
      if (!c || !men.length || !(await run('job.move', { who: name(c), with: men[0].name })).ok) await run('field.day', { when: 'today' });
    },
    asks: (w) => (field()
      ? { says: 'Your man\'s on the way. Who tells the customer?', picks: ['Nobody', 'Me', 'The office'], takes: async () => { const v = S().visits.find((x) => today(x.start) && x.status === 'pending'), c = who(S().jobs.find((j) => j.id === v?.jobId)?.contactId); if (!c) return 'It does, by itself.'; await run('job.status', { who: name(c), is: 'on the way' }); return `Now it does. ${first(c)} got a text, by itself.`; } }
      : { says: w.books ?? 'Who makes the appointments now?', picks: ['Me', 'My office', 'They call'], takes: async () => { const c = calm(2); await still(() => run('calendar.book', { who: name(c) })); return `They pick a time themselves. ${first(c)} just did.`; } }),
  },
  talk: {
    at: () => '/conversations', line: () => 'Conversations. Every text, WhatsApp and email, in one place.', moves: () => run('message.comes-in', { who: name(calm(7)), words: theirs(kit()).ask[1] ?? '' }),
    asks: (w) => ({ says: 'What do they ask you all day?', picks: w.ask, takes: async (x) => { const q = asked(x), c = calm(1), t0 = cap(x.replace(/^(?:they (?:always )?(?:ask|want to know)(?: me)?|always|mostly|probably|well|um+|if|like)\b[ ,]*/gi, '').trim()), t = /[?]/.test(t0) || t0.split(' ').length > 2 ? t0 : `I have a question about ${t0.toLowerCase().replace(/[.!]+$/, '')}.`; handsOff.add(c.id); await run('message.comes-in', { who: name(c), words: q?.q ?? (/[.?!]$/.test(t) ? t : `${t}?`) }); await sleep(900 * pace); await run('message.send', { who: name(c), words: q?.a ?? 'Good question. I\'m asking the office, you hear from us in a few minutes.' }); return q ? 'Answered. You didn\'t touch your phone.' : 'That one it asks you once. Then it knows.'; } }),
  },
  bill: {
    page: () => ['/payments?tab=invoices', 'All your bills. Who paid, and who didn\'t.'], at: () => (field() ? '/field-services/schedule' : '/payments?tab=invoices'), line: (w) => (field() ? 'He\'s done, he presses once, the bill is out.' : `${w.pay ?? 'The bill'} goes out with a button to pay.`),
    moves: async () => bills(named),
    asks: (w) => ({ says: w.writes ?? 'Who writes the bills now?', picks: ['Me, at night', 'My wife', 'The office'], does: /\b(send|bill|charge)\b.{0,14}\b(him|her|them|it|that)\b/i, takes: async (x) => { const p = S().invoices.find((i) => i.contactId === billed && (i.status === 'sent' || i.status === 'overdue')); /* or he paid by himself already */ if (p) await run('invoice.paid', { who: name(who(billed)) }); return /wife/i.test(x) ? 'She\'s off tonight. It\'s out, and paid.' : 'Not anymore. It\'s out, and paid.'; } }),
  },
  owe: {
    at: () => '/payments?tab=invoices', line: (w) => w.owe ?? 'That\'s everybody who owes you.', moves: () => run('invoice.owing', {}),
    asks: () => ({ says: 'How do you ask for it now?', picks: ['I call them', 'I wait', 'I don\'t'], does: /\b(text|remind|ask|call|write|send|chase|email|bill)\b/i, takes: async () => { const r = await run('invoice.remind', { sure: 'yes' }), n = Number(r.did.match(/\bto (\d+)/)?.[1] ?? 0); return n > 2 ? `I just asked all ${n}. Nicely.` : n === 2 ? 'I just asked both of them. Nicely.' : 'It just asked. Nicely.'; } }),
  },
  price: {
    at: () => '/payments?tab=estimates', line: () => 'A price goes out in a minute, to the phone.', moves: async () => { const c = who(S().estimates.find((e) => e.status === 'sent')?.contactId); if (c) await run('estimate.send', { who: name(c) }); },
    asks: () => ({ says: 'How long until your price is out?', picks: ['Same day', 'A week', 'I forget'], does: /\b(send|sign|approve)\b.{0,14}\b(him|her|them|it|that)\b/i, takes: async () => { const c = who(S().estimates.find((e) => e.status === 'sent')?.contactId); if (!c) return 'This one takes a minute.'; await run('estimate.yes', { who: name(c) }); return `${first(c)} said yes already, with a finger.`; } }),
  },
  people: {
    at: () => '/contacts', line: () => 'Every customer, with every word you said.', moves: async () => { await run('contact.open', { who: name(calm(3)) }); },
    asks: () => ({ says: 'Where\'s your list now?', picks: ['In my phone', 'Excel', 'In my head'], takes: async (x) => { if (/head|nowhere|paper|book|don'?t/i.test(x)) { await run('contact.add', { name: 'Shaindy Roth', from: 'Phone call' }); return 'Say a name once, and it\'s in.'; } await run('contact.bring', { how_many: 400 }); return 'All of them come over. Nothing to type.'; } }),
  },
  forgot: {
    at: () => '/automations', line: () => 'And this part runs by itself.', moves: () => run('automation.open', { name: rule([/thank you and a review/i, /tomorrow|day before/i, /missed call/i]) }),
    asks: (w) => ({ says: 'What gets forgotten in a busy week?', picks: w.forgets, fits: (x) => !!forgets(x), takes: async (x) => { const n = forgets(x); if (!n) return undefined; await run('automation.open', { name: n }); return 'Not anymore. It goes out by itself.'; } }),
  },
  night: {
    at: () => '/conversations', line: () => 'You\'re busy, somebody calls. A text goes out by itself.', moves: () => run('call.comes-in', { answered: 'nobody', why: nowIndustry()?.label ? theirs(kit()).calls : '' }),
    asks: () => ({ says: 'Who picks up at night?', picks: ['Nobody', 'Me', 'A service'], takes: async () => { const c = calm(4); const r = await run('phone.answer', { who: name(c), words: CALLER }); return /booked/i.test(r.did) ? `The AI does. ${first(c)} has a time already.` : 'The AI does. And you read every word of it.'; } }),
  },
  stars: { at: () => '/reputation?tab=requests', line: () => 'Happy customer? It asks for the review.', moves: () => run('review.ask', { who: name(calm(5)) }) },
  site: { at: () => '/sites?tab=forms', line: () => 'Somebody fills this in, and he\'s in your system.', moves: () => run('form.fill', {}) },
  team: { has: () => now.named.includes('team') || !plan.has('team'), at: () => '/settings/staff', line: () => (plan.has('team') || now.guest ? 'Your people. Everybody sees only what you allow.' : 'One thing is still open.'), asks: () => (plan.has('team') || !knows('team.set') || now.guest ? undefined : STOPS.home.asks!(theirs(kit()))) },
  week: { at: () => '/reporting', line: () => 'And here\'s what came in this month.', moves: () => run('report.read', { about: 'money', time: 'this month' }),
    asks: () => ({ says: 'What do you want to know first in the morning?', picks: ['The money', 'Who\'s new', 'Who waits'], takes: async (x) => { const q = /new|call|lead/i.test(x) ? 'How many new customers this week?' : /wait|answer/i.test(x) ? 'Who is still waiting for an answer?' : 'How much came in this week?'; const r = await run('ask.numbers', { question: q }); return r.ok ? 'Ask it like that, any time.' : undefined; } }) },
};
/** What he calls the people he works for. */ const people_ = () => ({ mortgage: 'borrowers', 'medical-dental': 'patients', gym: 'members', school: 'families', nonprofit: 'donors', accounting: 'clients', 'law-firm': 'clients', coaching: 'clients', 'marketing-agency': 'clients', 'property-management': 'tenants' }[kit()] ?? 'customers');
const kit = () => nowIndustry()?.key ?? S().plan.kit ?? '';
/** What eats his time, and the places that take it over. */
const eats = (x: string): Place[] => { const l = places(x).filter((p) => p !== 'home' && p !== 'time'); return l.length ? l : /\bphone|call|answer|question|whatsapp|text/i.test(x) ? ['night', 'talk'] : /\bmoney|chas|collect|bill|pay|invoice/i.test(x) ? ['owe', 'bill'] : /\bpaper|office|typ|form|copy/i.test(x) ? ['paper', 'people'] : /\bschedul|driv|who goes|running/i.test(x) ? ['day', 'helper'] : /\bfollow|remember|forget|everything|all of it/i.test(x) ? ['forgot', 'talk'] : []; };
/** What gets forgotten, in his words, and the rule his own system has for it. */
const FORGETS: [RegExp, RegExp[]][] = [
  [/bill|invoice|money|pay|collect|owe|tuition|rent|deposit|pledge|month nobody/i, [/isn't paid/i, /pledge is late|rent is late/i, /rest is due|payment is coming|payment didn't/i, /bill goes/i, /deposit|paid/i]], [/told|telling|ready|came in/i, [/it came in|is ready|it's ready/i]], [/call(ing)?|phone|miss/i, [/missed call/i]],
  [/price|estimate|quote|follow|proposal|plan nobody|answer|saw a house|came to look|promised/i, [/no answer|no word|isn't signed/i, /plan waits|after they saw|after they came|after the first visit/i]], [/stopped|quiet/i, [/without a visit|quiet|who stopped/i]], [/thank|review/i, [/thank you/i]],
  [/paper|letter|sign|contract|certificate|permit|passport|lock|card/i, [/paper is missing|permit|passport|lock ends|card runs out|contract, no answer|letter isn't signed/i, /letter ends|letter from the bank/i, /sign/i]], [/last number/i, [/last number/i]],
  [/year|service|renew|lease|check|birthday|again|season|wash|oil/i, [/renews in|lease ends|service is due|checkup|time for|a year after|half a year|comes back/i]], [/appointment|remind|tomorrow|show|come|visit/i, [/tomorrow|before|coming|day before/i]], [/order|part/i, [/order|came in/i]],
];
const forgets = (x: string) => rule(FORGETS.find(([r]) => r.test(x))?.[1]);
const rule = (l?: RegExp[]) => { for (const r of l ?? []) { const w = S().workflows.find((x) => r.test(x.name)); if (w) return w.name; } return ''; };
/** Something a customer asks, and what the AI of this office knows about it. */
function asked(words: string) { const l = S().knowledge, bag = (t: string) => new Set(t.toLowerCase().match(/[a-z]{3,}/g) ?? []), w = bag(words), k = /much|price|cost|money/i.test(words) ? /much|price|cost|\$/i : /open|hours|friday|sunday|late/i.test(words) ? /open|hours|friday|sunday|night|come/i : /when|long|ready|coming|time/i.test(words) ? /when|how long|how fast|ready|day/i : undefined; return l.map((x) => ({ x, n: [...bag(x.q)].filter((y) => w.has(y)).length + (k?.test(x.q) ? 3 : 0) + (x.a.length < 110 ? 0.5 : 0) })).sort((a, b) => b.n - a.n).find((y) => y.n >= 1)?.x; }
/** A job that's done: the bill goes out the same moment. Without people who drive out: a new one goes out. */
async function bills(here = false) {
  if (field() && !here) { const priced = (x: { jobId: string }) => S().jobs.find((j) => j.id === x.jobId)?.lines.some((l) => l.rate > 0), v = S().visits.find((x) => today(x.start) && x.status === 'checkedin' && priced(x)) ?? S().visits.find((x) => today(x.start) && x.status === 'pending' && priced(x)), c = who(S().jobs.find((j) => j.id === v?.jobId)?.contactId); if (c && (await run('job.done', { who: name(c) })).ok) { billed = c.id; await run('job.invoice', { who: name(c), which: S().jobs.find((j) => j.id === v?.jobId)?.number ?? '', send: 'yes' }); return; } }
  const c = calm(6); billed = c.id; const p = S().products?.find((x) => x.price > 0); if ((await run('invoice.make', { who: name(c), ...(p ? { what: p.name, amount: p.price } : { amount: 350 }) })).ok) await run('invoice.send', { who: name(c) });
}

interface Now { on: boolean; /** Nobody knows his business yet. */ guest?: boolean; /** He asked for what stands there now: it gets its time. */ his?: boolean; /** The question before this one, and the one that's happening by itself right now: he answers it a little late. */ last?: Asks; doing?: Asks; /** What he answered already: it isn't asked again. */ told: Place[]; /** The ones he asked for himself. */ named: Place[]; /** A number he may still say, when the next page stands there already. */ late?: Asks; /** The end was said. */ over: boolean; /** What he said before he was asked: how many they are, or which program. */ given: Partial<Record<Place, string>>; queue: Place[]; seen: Place[]; no: Place[]; at?: Place; asks?: Asks; busy: boolean; rests: boolean; quick: boolean; /** So many come one after the other, before he's asked again: he named them. */ row: number }
const none = (): Now => ({ on: false, given: {}, named: [], told: [], over: false, queue: [], seen: [], no: [], busy: false, rests: false, quick: false, row: 0 }); let now: Now = none();
/** His Kleegr stands there, at that page. It never goes away for the next one. */
export const stand = (path: string): Promise<boolean> => canvas.system(path);
/** What comes when nobody says what. */
const next = (): Place | undefined => { while (now.queue.length) { const p = now.queue.shift()!; if (!now.no.includes(p) && !now.seen.includes(p) && (STOPS[p].has?.() ?? true)) return p; } return undefined; };
/** Which piece of his system (walk.plan.ts) a place fills. */ const PART: Partial<Record<Place, PartKey>> = { home: 'team', helper: 'runs', team: 'team', from: 'come', talk: 'come', own: 'runs', bill: 'paid', paper: 'paid' };
/** Shown to somebody who didn't say what he does. */ const AROUND: Place[] = ['talk', 'day', 'work', 'bill', 'night', 'owe', 'people', 'forgot', 'stars', 'week'];
/** What he wants most comes first (troubles.ts, WANTS). */
const WANTED: Record<string, Place[]> = { more: ['work', 'night', 'talk', 'forgot'], paid: ['work', 'bill', 'owe', 'price'], less: ['work', 'day', 'talk', 'forgot'] };

const NAMES: Record<Place, string> = { work: 'Opportunities', day: 'Calendars', talk: 'Conversations', bill: 'Invoices', owe: 'Who owes me', price: 'Estimates', people: 'Contacts', forgot: 'More automations', night: 'My phone', stars: 'Reputation', home: 'Dashboard', own: 'Automations', from: 'New leads', more: '', program: 'My programs', paper: 'Contracts', week: 'Reporting', site: 'My website', team: 'My team', first: '', helper: 'My assistant', time: '' };

/** What he named last, and when. */ let wanted: Place[] = [], wantedAt = -1e9;
/** So long a page he asked for stands there by itself, before anything happens on it. */
const LOOKS = 3200;
/** "Twenty", and the board is gone already: he was still thinking. It goes where it belongs. */
const NUMBER = /^\W*(?:(?:about|maybe|like|around|probably|um+|uh+|i'd say|i would say|let's say|a|an|some|or|to|and|a day|a week|a month|\d[\d,]*|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|dozen|couple)[\s,.!-]*)+$/i;
const late = (words: string): Asks | undefined => (now.late && now.late !== now.asks && team(words) && now.late.fits?.(words) && !now.told.includes('home') ? now.late : now.late && now.asks !== now.late && !now.asks?.fits && NUMBER.test(words) && many(words) !== undefined ? now.late : now.last && now.last !== now.asks && !now.asks?.picks.some((p) => same(p, words)) && now.last.picks.some((p) => same(p, words)) ? now.last : now.doing && could(now.doing, words) ? now.doing : undefined);
/** An order or a rule for his people ("text all of them", "they should only see their own", "one to each"): that's for the hands, whatever she just asked. */
const DOES = /^(?:(?:and|so|now|then|please|ok(?:ay)?|yes|no)\W+)*(?:text|call|write|email|remind|assign|book|schedule|turn|switch|start|mark|copy|undo|cancel|close|set|let|share|tag|import|export|print)\b|\b(?:they|everybody|everyone|each one|nobody|my (?:guys|people|agents|officers|men|team|girls|staff)) (?:should|must|can|may|has to|have to|shouldn'?t|can'?t|mustn'?t) (?:only |just |all |never |not )*(?:see|get|have|go|do|know|call)\b|\bone to each\b|\bin turn\b|\bgo(?:es)? round\b/i;
/** He talks about one of them: "that kitchen guy, he only just called", "this Klein said yes". That's for the hands, and no answer to a question about his day. */
const someone = (w: string) => /\b(?:that|this|the) (?:[\w-]+ ){0,3}(?:guy|man|lady|woman|customer|client|patient|tenant|family)\b/i.test(w) || S().contacts.some((c) => c.lastName.length > 3 && new RegExp(`\\b${c.lastName.replace(/[^\w' -]/g, '')}\\b`, 'i').test(w));
/** Could it be the answer to this one? */ const could = (q: Asks, words: string) => q.picks.some((p) => same(p, words)) || words.trim().split(/\s+/).length < 15 && (q.does?.test(words) || !SHOW.test(words)) && !HAS.test(words) && !DOES.test(words) && !someone(words) && !(now.at === 'talk' && NUMBER.test(words)) && (!q.fits || q.fits(words));
const bare_ = (t: string) => t.toLowerCase().replace(/[.!?]+$/, '').trim(), same = (a: string, b: string) => bare_(a) === bare_(b);
/** He wants to see something, or has something against it: that's no answer. */
const SHOW = /^(?:(?:ok(?:ay)?|so|and|now|no|yes|yeah|well|please)[,. ]+)*(?:show|open|let me see|let'?s see|i(?:'d| would)? (?:want|like) to see|go to|give me|add|send|move|delete|put|take|change|make|find|what about|how about|where)\b/i, HAS = /\b(?:i|we) (?:already |just )?(?:have|use|got) (?:a |an |my |our |the )?(?:own )?(?:system|program|software|crm|app|quickbooks|excel already)\b|\btoo (?:expensive|much money|complicated)\b|\bthink about it\b|\bask my (?:wife|partner|husband|boss)\b|\bwhat'?s the catch\b/i;
export const walk = {
  /** The five pieces were all gone through: his system stands, whatever he skipped. */
  get built(): boolean { const l = last(kit())[1]; return !now.guest && now.seen.includes('own') && now.seen.includes(l) && (plan.has('team') || now.seen.includes('team') || !knows('team.set')); },
  /** How an order is carried out, how a line is said, and what he can press. */
  use(x: { run?: Run; say?: Say; ask?: typeof ask; pace?: number; knows?: typeof knows; example?: typeof exampleOf }) { knows = x.knows ?? knows; exampleOf = x.example ?? exampleOf; run = x.run ?? run; say = x.say ?? say; ask = x.ask ?? ask; pace = x.pace ?? pace; },
  /** His business is known: from the beginning. `wants`: more, paid or less. `words`: what he said besides, and what he named there comes first. */
  begins(x: { wants?: string; /** What he named or what goes wrong by him: that's first, right after the board. */ places?: Place[]; no?: Place[]; /** His first sentence, all of it: he may have said how many they are. */ said?: string; /** Nobody knows his business yet: he's shown around all the same, and nothing is asked but that. */ guest?: boolean } = {}) { turn++; used.clear(); moved.clear(); const w = theirs(kit()), l = x.places ?? []; now = { ...none(), on: true, guest: !!x.guest, given: x.said && team(x.said) ? { home: x.said } : {}, named: [...l], no: x.no ?? [], queue: x.guest ? [...new Set<Place>([...l, ...AROUND])] : [...new Set<Place>(['home', ...l, 'first', 'from', 'helper', 'own', last(kit())[1], 'team', 'time', 'talk', 'work', 'program', ...(x.wants ? WANTED[x.wants] ?? [] : []), ...w.order])], row: l.length > 1 ? l.length + 1 : 0 }; if (x.guest) plan.ends(); else { const n = S().products?.filter((p) => p.price > 0).length ?? 0; plan.begins(kit(), S().account.name, [`${S().contacts.length} ${people_()}`, n > 2 ? `${n} services with prices` : '']); } },
  /** The next place. `silent`: no word before it, it just comes ("you're not showing me anything"). false = he saw it all. */
  async next(silent = false): Promise<boolean> {
    if (now.asks?.fits && (now.at === 'work' || now.at === 'home') && !now.told.includes(now.at)) now.late = now.asks; else if (now.seen.length > 3) now.late = undefined; const k = next(); if (!now.on || !k) return false; const my = ++turn, s = STOPS[k], w = theirs(kit()); plan.at(PART[k]); if (now.seen.includes('own')) await ended(); now.last = now.asks ?? now.doing; now.doing = undefined; Object.assign(now, { at: k, asks: undefined, busy: true, rests: false }); ask([]); named = now.named.includes(k); now.his = named; now.named = now.named.filter((x) => x !== k); const own = named ? s.page?.() : undefined;
    await stand(own?.[0] ?? s.at()); if (my !== turn) return true; now.seen.push(k); const line = own?.[1] ?? s.line(w), said = silent || !line ? undefined : say(line);
    // he asked for that page: it stands there by itself first, so he sees it. What happens on it comes after
    if (named) { await Promise.all([said, sleep(LOOKS * pace)]); if (my !== turn) return true; }
    await Promise.all([s.moves?.().catch(() => undefined), said]); if (my !== turn) return true;
    if (now.row > 0) now.row--; { const g = now.given[k]; if (g !== undefined) { delete now.given[k]; const did = await s.asks?.(w)?.takes(g).catch(() => undefined); if (my !== turn) return true; if (did !== undefined) { now.told.push(k); now.busy = false; if (did) await say(did); return true; } } }
    const all = s.asks?.(w), q = now.guest || now.quick || now.row > 0 || silent && !all?.self || now.told.includes(k) ? undefined : all, by = all?.by ?? all?.picks[0];
    if (!q && all && (all.self || (now.guest && by)) && !now.told.includes(k)) { if (all.self) await say(all.says.replace(/\. [^.?]*\?$/, '.')); if (my !== turn) return true; const did = await all.takes(by ?? '').catch(() => undefined); if (my !== turn) return true; now.told.push(k); if (did) await say(did); if (my !== turn) return true; }
    now.asks = q; now.busy = false; if (q) { ask(q.picks, q.says); await say(q.says); } return true;
  },
  /** He answered. It goes in, and she says what came of it. false = that was no answer to it. */
  async answers(words: string): Promise<boolean> {
    const q = late(words) ?? now.asks; if (!q) return false; const open_ = now.asks ?? now.doing, lost = q !== open_ && now.at && !now.told.includes(now.at) && (now.at === 'from' || now.at === 'helper' || now.at === 'time') ? now.at : undefined; const my = ++turn; now.busy = true; ask([]); const said = await q.takes(words).catch(() => undefined); if (my !== turn) return true; now.busy = false; if (!said && !q.picks.includes(words) && said !== '') { if (q === now.asks) ask(q.picks); return false; } /* he pressed what stands there: then it's answered, also when it couldn't be done */ if (now.at && q === now.asks) now.told.push(now.at); if (q === now.late && q !== now.asks && team(words)) now.told.push('home'); if (q === now.doing) { now.doing = undefined; if (now.at) now.told.push(now.at); } if (q === now.last) now.last = undefined; else now.asks = now.late = undefined; if (lost) { now.seen = now.seen.filter((x) => x !== lost); if (!now.queue.includes(lost)) now.queue.unshift(lost); } /* the question he didn't get to answer comes once more */ if (said) await say(said); return true;
  },
  /** He looks and says nothing: what was asked happens by itself, so that the page never stands still. false = there's nothing to do without him. */
  async itself(): Promise<boolean> { const q = now.asks, by = q?.by ?? q?.picks[0]; if (!q || !by || now.busy) return false; const my = ++turn; now.busy = true; now.asks = undefined; now.doing = q; ask([]); const said = await q.takes(by).catch(() => undefined); if (my !== turn) return true; now.busy = false; if (now.at) now.told.push(now.at); if (said) await say(said.replace(/^(?:Not anymore\.|Now it does\.) /, '')); return true; },
  /** Could that be the answer to what was asked? */
  fits(words: string): boolean { const q = now.asks; if (late(words)) return true; return !!q && !now.busy && could(q, words); },
  /** An order that is just what stands here: "text them all", and the ones who owe stand there. */
  does(words: string): boolean { const q = now.asks; return !!q?.does && !now.busy && words.trim().split(/\s+/).length < 9 && q.does.test(words) && !/\b(show|see|open)\b/i.test(words); },
  /** Any other page of his Kleegr, by its address: it stands there, and one short line says what it is. */
  async page(path: string, line: string): Promise<boolean> { const my = ++turn; Object.assign(now, { on: true, asks: undefined, busy: true, rests: false }); ask([]); const ok = await stand(path); if (my !== turn) return true; now.busy = false; if (ok) await say(line); return ok; },
  /** "... with six loan officers", while his Kleegr is only just coming up: it's known then, and nobody asks. */
  tells(words: string): boolean { if (!now.on || !knows('team.set') || now.told.includes('home') || now.asks || (now.at && now.at !== 'home') || !team(words)) return false; now.given.home = words; return true; },
  /** "Can I connect my system?": what he has now, and whether it works with it. false = nobody here knows that yet. */
  connects(name?: string): boolean { if (!now.on || !knows('program.connect')) return false; now.told = now.told.filter((x) => x !== 'program'); if (name) now.given.program = name; return walk.wants(['program']); },
  /** He named something: that comes now, before the rest. false = nothing of that is in here. */
  wants(l: Place[]): boolean { if (!l.length || !now.on) return false; const t = performance.now(); if (t - wantedAt < 2600 * pace) l = [...new Set([...wanted.filter((x) => x === now.at || !now.seen.includes(x)), ...l])]; /* "scheduling..." and then "invoicing, billing": he's still counting them up */ wantedAt = t; wanted = l; now.no = now.no.filter((x) => !l.includes(x)); now.seen = now.seen.filter((x) => !l.includes(x)); now.named = [...l]; now.queue = [...l, ...now.queue.filter((x) => !l.includes(x))]; now.row = l.length > 1 ? l.length : 0; return true; },
  /** He names one more while he's still speaking: it comes behind the ones he named before, and nobody asks in between. */
  adds(l: Place[]): boolean {
    if (!now.on) return false; const row = now.busy ? Math.max(1, now.row) : now.row, ahead = now.queue.slice(0, now.busy ? row - 1 : row), more = l.filter((x) => x !== now.at && !ahead.includes(x)); if (!more.length) return true;
    now.no = now.no.filter((x) => !more.includes(x)); now.seen = now.seen.filter((x) => !more.includes(x)); now.named.push(...more); now.queue = [...ahead, ...more, ...now.queue.slice(ahead.length).filter((x) => !more.includes(x))]; now.row = row + more.length; if (!now.busy) now.asks = undefined; return true;
  },
  /** He doesn't want that: it never comes by itself. */
  not(k: Place | undefined = now.at) { if (k && !now.no.includes(k)) now.no.push(k); },
  /** Everything stands still, at once. */
  halt() { turn++; Object.assign(now, { busy: false, rests: true, row: 0, asks: undefined }); },
  /** The one before it stands there again. */
  async back(): Promise<boolean> { turn++; const l = now.seen, k = l[l.length - 2]; if (!k) return false; l.pop(); if (now.at) now.queue.unshift(now.at); Object.assign(now, { at: k, asks: undefined, busy: false, rests: true }); await stand(STOPS[k].at()); return true; },
  quick(on: boolean) { now.quick = on; }, /** So many come without a question between them. */ row(n: number) { now.row = Math.max(now.row, n); },
  /** What he can pick when he says what he wants himself. */
  names(n = 2): string[] { return now.queue.filter((x) => NAMES[x] && !now.seen.includes(x) && !now.no.includes(x)).slice(0, n).map((x) => NAMES[x]); },
  /** Is that place there at all, in his business? */
  can: (p: Place): boolean => STOPS[p].has?.() ?? true,
  /** He saw it all and wants more: the places come again, each with something new on it, and nothing is asked twice. */
  again() { now.queue = [...new Set<Place>([...now.seen.filter((x) => x !== 'home' && x !== 'program' && !now.no.includes(x))])]; now.seen = []; now.over = false; },
  end() { turn++; now = none(); plan.ends(); },
  get at() { return now; },
};
if (typeof window !== 'undefined') Object.assign(window, { klWalk: walk });
