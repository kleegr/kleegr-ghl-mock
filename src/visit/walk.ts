/**
 * The walk (Chaim, Dec 25 after his first talk: "I don't see the screen, and he doesn't show me anything. We're expecting to showcase our system, not to have a
 * conversation"). His whole Kleegr stands there in his trade, and it's shown by itself, one place after the other: something really moves on it, one short line about it,
 * one question about his day, and what he answers goes into the system in front of him. Then the next place. He says what he wants to see: that comes first, all of it, one
 * after the other. Nobody waits for a yes, and a question he doesn't answer doesn't stop it.
 * The voice (leads.ts) says the words, by finger it goes the same way without them (touch.ts). What one sees of it is the canvas.
 */
import { canvas } from '@/canvas/state';
import type { Args } from '@/assistant/types';
import { handsOff } from '@/store/ai';
import { nowIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';
import type { Contact } from '@/types';
import type { Place } from './walk.hears';
import { theirs, type Theirs } from './walk.words';

export type { Place };
/** What he hears when that place comes, and what he's asked there. */
export interface Asks { says: string; picks: string[]; /** His answer goes into the system. What to say about it, or nothing: then it was no answer. */ takes: (words: string) => Promise<string | undefined>; /** Can that be an answer to it? Without it: anything short can. */ fits?: (words: string) => boolean }
interface Stop { at: () => string; line: (w: Theirs) => string; moves?: () => Promise<unknown>; asks?: (w: Theirs) => Asks }
type Run = (name: string, args: Args) => Promise<{ ok: boolean; did: string }>;
type Say = (line: string) => Promise<unknown>;

const S = useStore.getState, sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const name = (c?: Contact) => (c ? `${c.firstName} ${c.lastName}`.trim() : ''), first = (c?: Contact) => c?.firstName ?? '', who = (id?: string) => S().contacts.find((c) => c.id === id);
const field = () => S().visits.length > 0, today = (t: string | Date) => new Date(t).toDateString() === new Date().toDateString();
/** Somebody who isn't in the middle of something with us, so that what comes in now is the only new thing there. */
const calm = (n = 0) => { const s = S(), busy = new Set(s.conversations.filter((v) => s.messages.some((m) => m.conversationId === v.id && Date.now() - +new Date(m.createdAt) < 3 * 864e5)).map((v) => v.contactId)), l = s.contacts.filter((c) => c.firstName && c.lastName && !busy.has(c.id) && !used.has(c.id)); const c = l[n] ?? s.contacts.find((x) => !used.has(x.id)) ?? s.contacts[0]; used.add(c.id); return c; };
const used = new Set<string>(); /** Whose bill went out just now. */ let billed = ''; const moved = new Set<string>();
const WORDS: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, fifteen: 15, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100, thousand: 1000, dozen: 12, couple: 2, few: 4 };
/** "Twenty", "like 15 or 20", "a couple", "a lot": how many. The higher one of two. */
export function many(w: string): number | undefined { const t = w.toLowerCase().replace(/,(?=\d{3})/g, ''), d = (t.match(/\d+/g) ?? []).map(Number), n = t.split(/[^a-z]+/).map((x) => WORDS[x] ?? 0); if (d.length) return Math.max(...d); let sum = 0, best = 0; for (const x of n) { if (x >= 100) sum = (sum || 1) * x; else if (x) sum = sum >= 20 && sum < 100 && x < 10 ? sum + x : x; best = Math.max(best, sum); } return best || (/\b(a lot|lots|tons|many|too much|hundreds|crazy|plenty|like water)\b/.test(t) ? 40 : /\b(none|nobody|zero|no one|not many|hardly|not much|not enough)\b/.test(t) ? 3 : undefined); }

let run: Run = async () => ({ ok: false, did: '' }), say: Say = async () => undefined, ask: (picks: string[], says?: string) => void = (p) => canvas.ask('', p), pace = 1, turn = 0;
const cap = (t: string) => t && t[0].toUpperCase() + t.slice(1);
const board = () => S().pipelines[0], cards = (stage: string) => S().opportunities.filter((o) => o.stageId === stage);

/** One place after the other. Everything that moves is a real order, on the real page. */
const STOPS: Record<Place, Stop> = {
  work: {
    at: () => '/opportunities', line: (w) => w.here,
    moves: async () => { const b = board(), i = b.stages.findIndex((x) => cards(x.id).length), o = cards(b.stages[i]?.id)[0]; if (o && b.stages[i + 1]) await run('deal.move', { who: o.name, step: b.stages[i + 1].name }); },
    asks: (w) => ({ says: w.many[0], picks: w.many.slice(1), fits: (x) => many(x) !== undefined, takes: async (x) => { const n = many(x); if (!n) return undefined; const k = Math.min(30, Math.max(2, n)); await run('deal.fill', { how_many: k, step: board().stages[0].name }); return n > 30 ? 'There\'s thirty of them. The rest fits too.' : `There, all ${k}. Not one gets lost.`; } }),
  },
  day: {
    at: () => (field() ? '/field-services/schedule' : '/calendars'), line: (w) => w.day ?? (field() ? 'Your guys, hour by hour.' : 'That\'s today, everybody\'s time.'),
    moves: async () => {
      if (!field()) { await run('calendar.book', { who: name(calm(2)) }); return; }
      // a visit goes from one man to the other, in front of him, and the customer hears it
      const v = S().visits.find((x) => today(x.start) && x.status === 'pending' && !moved.has(x.id)), men = S().users.filter((u) => u.field && !v?.userIds.includes(u.id)), c = who(S().jobs.find((j) => j.id === v?.jobId)?.contactId); if (v) moved.add(v.id);
      if (!c || !men.length || !(await run('job.move', { who: name(c), with: men[0].name })).ok) await run('field.day', { when: 'today' });
    },
    asks: (w) => (field()
      ? { says: 'Your man\'s on the way. Who tells the customer?', picks: ['Nobody', 'Me', 'The office'], takes: async () => { const v = S().visits.find((x) => today(x.start) && x.status === 'pending'), c = who(S().jobs.find((j) => j.id === v?.jobId)?.contactId); if (!c) return 'It does, by itself.'; await run('job.status', { who: name(c), is: 'on the way' }); return `Now it does. ${first(c)} got a text, by itself.`; } }
      : { says: w.books ?? 'Who makes the appointments now?', picks: ['Me', 'My office', 'They call'], takes: async () => { const c = calm(2); await run('calendar.book', { who: name(c) }); return `They pick a time themselves. ${first(c)} just did.`; } }),
  },
  talk: {
    at: () => '/conversations', line: () => 'Every text, WhatsApp and email, in one place.',
    asks: (w) => ({ says: 'What do they ask you all day?', picks: w.ask, takes: async (x) => { const q = asked(x), c = calm(1), t = cap(x.replace(/^(?:they (?:always )?(?:ask|want to know)(?: me)?|always|mostly|probably|well|um+|if|like)\b[ ,]*/gi, '').trim()); handsOff.add(c.id); await run('message.comes-in', { who: name(c), words: q?.q ?? (/[.?!]$/.test(t) ? t : `${t}?`) }); await sleep(900 * pace); await run('message.send', { who: name(c), words: q?.a ?? 'Good question. I\'m asking the office, you hear from us in a few minutes.' }); return q ? 'Answered. You didn\'t touch your phone.' : 'That one it asks you once. Then it knows.'; } }),
  },
  bill: {
    at: () => (field() ? '/field-services/schedule' : '/payments?tab=invoices'), line: (w) => (field() ? 'He\'s done, he presses once, the bill is out.' : `${w.pay ?? 'The bill'} goes out with a button to pay.`),
    moves: async () => bills(),
    asks: (w) => ({ says: w.writes ?? 'Who writes the bills now?', picks: ['Me, at night', 'My wife', 'The office'], takes: async (x) => { const p = S().invoices.find((i) => i.contactId === billed && (i.status === 'sent' || i.status === 'overdue')); /* or he paid by himself already */ if (p) await run('invoice.paid', { who: name(who(billed)) }); return /wife/i.test(x) ? 'She\'s off tonight. It\'s out, and paid.' : 'Not anymore. It\'s out, and paid.'; } }),
  },
  owe: {
    at: () => '/payments?tab=invoices', line: (w) => w.owe ?? 'That\'s everybody who owes you.', moves: () => run('invoice.owing', {}),
    asks: () => ({ says: 'How do you ask for it now?', picks: ['I call them', 'I wait', 'I don\'t'], takes: async () => { const r = await run('invoice.remind', { sure: 'yes' }), n = Number(r.did.match(/\bto (\d+)/)?.[1] ?? 0); return n > 2 ? `I just asked all ${n}. Nicely.` : n === 2 ? 'I just asked both of them. Nicely.' : 'It just asked. Nicely.'; } }),
  },
  price: {
    at: () => '/payments?tab=estimates', line: () => 'A price goes out in a minute, to the phone.', moves: async () => { const c = who(S().estimates.find((e) => e.status === 'sent')?.contactId); if (c) await run('estimate.send', { who: name(c) }); },
    asks: () => ({ says: 'How long until your price is out?', picks: ['Same day', 'A week', 'I forget'], takes: async () => { const c = who(S().estimates.find((e) => e.status === 'sent')?.contactId); if (!c) return 'This one takes a minute.'; await run('estimate.yes', { who: name(c) }); return `${first(c)} said yes already, with a finger.`; } }),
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
    asks: () => ({ says: 'Who picks up at night?', picks: ['Nobody', 'Me', 'A service'], takes: async () => { const c = calm(4); const r = await run('phone.answer', { who: name(c) }); return /booked/i.test(r.did) ? `The AI does. ${first(c)} has a time already.` : 'The AI does. And you read every word of it.'; } }),
  },
  stars: { at: () => '/reputation?tab=requests', line: () => 'Happy customer? It asks for the review.', moves: () => run('review.ask', { who: name(calm(5)) }) },
  site: { at: () => '/sites?tab=forms', line: () => 'Somebody fills this in, and he\'s in your system.', moves: () => run('form.fill', {}) },
  team: { at: () => '/settings/staff', line: () => 'Your people. Everybody sees only what you allow.' },
  week: { at: () => '/reporting', line: () => 'And here\'s what came in this month.', moves: () => run('report.read', { about: 'money', time: 'this month' }),
    asks: () => ({ says: 'What do you want to know first in the morning?', picks: ['The money', 'Who\'s new', 'Who waits'], takes: async (x) => { const q = /new|call|lead/i.test(x) ? 'How many new customers this week?' : /wait|answer/i.test(x) ? 'Who is still waiting for an answer?' : 'How much came in this week?'; const r = await run('ask.numbers', { question: q }); return r.ok ? 'Ask it like that, any time.' : undefined; } }) },
};
const kit = () => nowIndustry()?.key ?? S().plan.kit ?? '';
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
async function bills() {
  if (field()) { const priced = (x: { jobId: string }) => S().jobs.find((j) => j.id === x.jobId)?.lines.some((l) => l.rate > 0), v = S().visits.find((x) => today(x.start) && x.status === 'checkedin' && priced(x)) ?? S().visits.find((x) => today(x.start) && x.status === 'pending' && priced(x)), c = who(S().jobs.find((j) => j.id === v?.jobId)?.contactId); if (c && (await run('job.done', { who: name(c) })).ok) { billed = c.id; await run('job.invoice', { who: name(c), which: S().jobs.find((j) => j.id === v?.jobId)?.number ?? '', send: 'yes' }); return; } }
  const c = calm(6); billed = c.id; const p = S().products?.find((x) => x.price > 0); if ((await run('invoice.make', { who: name(c), ...(p ? { what: p.name, amount: p.price } : { amount: 350 }) })).ok) await run('invoice.send', { who: name(c) });
}

interface Now { on: boolean; queue: Place[]; seen: Place[]; no: Place[]; at?: Place; asks?: Asks; busy: boolean; rests: boolean; quick: boolean; /** So many come one after the other, before he's asked again: he named them. */ row: number }
const none = (): Now => ({ on: false, queue: [], seen: [], no: [], busy: false, rests: false, quick: false, row: 0 }); let now: Now = none();
/** His Kleegr stands there, at that page. It never goes away for the next one. */
export const stand = (path: string): Promise<boolean> => canvas.system(path);
/** What comes when nobody says what. */
const next = (): Place | undefined => { while (now.queue.length) { const p = now.queue.shift()!; if (!now.no.includes(p) && !now.seen.includes(p)) return p; } return undefined; };
/** What he wants most comes first (troubles.ts, WANTS). */
const WANTED: Record<string, Place[]> = { more: ['work', 'night', 'talk', 'forgot'], paid: ['work', 'bill', 'owe', 'price'], less: ['work', 'day', 'talk', 'forgot'] };

const NAMES: Record<Place, string> = { work: 'My jobs', day: 'The schedule', talk: 'Texts and WhatsApp', bill: 'Invoices', owe: 'Who owes me', price: 'Estimates', people: 'My customers', forgot: 'What runs by itself', night: 'My phone', stars: 'Reviews', week: 'Reports', site: 'My website', team: 'My team' };

export const walk = {
  /** How an order is carried out, how a line is said, and what he can press. */
  use(x: { run?: Run; say?: Say; ask?: typeof ask; pace?: number }) { run = x.run ?? run; say = x.say ?? say; ask = x.ask ?? ask; pace = x.pace ?? pace; },
  /** His business is known: from the beginning. `wants`: more, paid or less. `words`: what he said besides, and what he named there comes first. */
  begins(x: { wants?: string; /** What he named or what goes wrong by him: that's first, right after the board. */ places?: Place[]; no?: Place[] } = {}) { turn++; used.clear(); moved.clear(); const w = theirs(kit()), l = x.places ?? []; now = { ...none(), on: true, no: x.no ?? [], queue: [...new Set<Place>(['work', ...l, ...(x.wants ? WANTED[x.wants] ?? [] : []), ...w.order])], row: l.length > 1 ? l.length + 1 : 0 }; },
  /** The next place. `silent`: no word before it, it just comes ("you're not showing me anything"). false = he saw it all. */
  async next(silent = false): Promise<boolean> {
    const k = next(); if (!now.on || !k) return false; const my = ++turn, s = STOPS[k], w = theirs(kit()); Object.assign(now, { at: k, asks: undefined, busy: true, rests: false }); ask([]);
    await stand(s.at()); if (my !== turn) return true; now.seen.push(k); const said = silent ? undefined : say(s.line(w)); await Promise.all([s.moves?.().catch(() => undefined), said]); if (my !== turn) return true;
    if (now.row > 0) now.row--; const q = now.quick || now.row > 0 ? undefined : s.asks?.(w); now.asks = q; now.busy = false; if (q) { ask(q.picks, q.says); await say(q.says); } return true;
  },
  /** He answered. It goes in, and she says what came of it. false = that was no answer to it. */
  async answers(words: string): Promise<boolean> {
    const q = now.asks; if (!q) return false; const my = ++turn; now.busy = true; ask([]); const said = await q.takes(words).catch(() => undefined); if (my !== turn) return true; now.busy = false; if (!said) { ask(q.picks); return false; } now.asks = undefined; await say(said); return true;
  },
  /** Could that be the answer to what was asked? */
  fits(words: string): boolean { const q = now.asks; return !!q && !now.busy && words.trim().split(/\s+/).length < 15 && (q.picks.some((p) => p.toLowerCase() === words.trim().toLowerCase()) || !q.fits || q.fits(words)); },
  /** He named something: that comes now, before the rest. false = nothing of that is in here. */
  wants(l: Place[]): boolean { if (!l.length || !now.on) return false; now.no = now.no.filter((x) => !l.includes(x)); now.seen = now.seen.filter((x) => !l.includes(x)); now.queue = [...l, ...now.queue.filter((x) => !l.includes(x))]; now.row = l.length > 1 ? l.length : 0; return true; },
  /** He names one more while he's still speaking: it comes behind the ones he named before, and nobody asks in between. */
  adds(l: Place[]): boolean {
    if (!now.on) return false; const row = now.busy ? Math.max(1, now.row) : now.row, ahead = now.queue.slice(0, now.busy ? row - 1 : row), more = l.filter((x) => x !== now.at && !ahead.includes(x)); if (!more.length) return true;
    now.no = now.no.filter((x) => !more.includes(x)); now.seen = now.seen.filter((x) => !more.includes(x)); now.queue = [...ahead, ...more, ...now.queue.slice(ahead.length).filter((x) => !more.includes(x))]; now.row = row + more.length; if (!now.busy) now.asks = undefined; return true;
  },
  /** He doesn't want that: it never comes by itself. */
  not(k: Place | undefined = now.at) { if (k && !now.no.includes(k)) now.no.push(k); },
  /** Everything stands still, at once. */
  halt() { turn++; Object.assign(now, { busy: false, rests: true, row: 0, asks: undefined }); },
  /** The one before it stands there again. */
  async back(): Promise<boolean> { turn++; const l = now.seen, k = l[l.length - 2]; if (!k) return false; l.pop(); if (now.at) now.queue.unshift(now.at); Object.assign(now, { at: k, asks: undefined, busy: false, rests: true }); await stand(STOPS[k].at()); return true; },
  quick(on: boolean) { now.quick = on; }, /** So many come without a question between them. */ row(n: number) { now.row = Math.max(now.row, n); },
  /** What he can pick when he says what he wants himself. */
  names(n = 2): string[] { return now.queue.filter((x) => !now.seen.includes(x) && !now.no.includes(x)).slice(0, n).map((x) => NAMES[x]); },
  end() { turn++; now = none(); },
  get at() { return now; },
};
if (typeof window !== 'undefined') Object.assign(window, { klWalk: walk });
