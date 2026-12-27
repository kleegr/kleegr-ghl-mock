/**
 * Lane 7. What a trade has beyond its BusinessPlan: its own people, boards, lists, papers, calls,
 * numbers, and the one thing only that trade has. One file per trade makes one `Industry`.
 *
 * People are called by their first name: every first name of people.ts is there once.
 * Days are days from today (0 today, -3 three days back). `When` gives the working ones.
 * Everything is made up. Nothing on a Friday afternoon or a Saturday.
 */
import { valueOf } from '../sums';
import type { Appointment, Channel, DemoData, Invoice, Paper, Task, Ticket, FocusKind, ID, FieldType } from '@/types';
import type { BusinessPlan, PlanChat, PlanList, PlanRule } from '../business';
import { addDays, DAY, startOfDay, workday } from '../hours';
import { ALL_PEOPLE, PEOPLE } from '../people';

export type First = string;
type Value = string | number | boolean;
export interface KitChat extends PlanChat { who: First; /** Hours since the last message. */ ago?: number; /** Hours before that last one, for the first words of a talk that goes over days. */ earlier?: number[]; /** Which of the words are ours, when it isn't every second one: a customer writes twice, or we wrote first. */ us?: number[] }
export type Line = [what: string, qty: number, price: number];
export type KitList = PlanList & { fields: { name: string; type?: FieldType; options?: string[]; sum?: string }[]; tell?: { field: string; days: number; to: 'customer' | 'office'; text: string } };

/** A trade's plan. Same shape as lane 2's, with who wrote each chat and sums in lists. */
export type KitPlan = Omit<BusinessPlan, 'chats' | 'lists' | 'rules'> & { chats: KitChat[]; lists: KitList[]; rules: KitRule[] };
/** `minutes`: how long before the date, for a date in a list. */
export type KitRule = PlanRule & { minutes?: number };

export type Who = [role: string, company?: string, fields?: Record<string, Value>, tags?: string[], note?: string];
export interface Kit {
  /** Kinds of people in his contacts. The first one pays him. */
  roles: string[];
  companies: [name: string, trade: string][];
  people: Record<First, Who>;
  /** Everybody who isn't named in `people`, one after the other, over and over. */
  others?: Who[];
  /** The first board takes its name and steps from the plan. `days`: nothing happened on it for so long. `tie`: the row it belongs to, "Orders/1048". */
  boards: { name?: string; steps?: string[]; cards: [who: First, what: string, amount: number, step: number, days?: number, tie?: string][] }[];
  dates: [calendar: number, who: First, what: string, day: number, minute: number, minutes: number, staff: number, status?: Appointment['status']][];
  bills: [who: First, lines: Line[], status: Invoice['status'], ago: number, more?: { name?: string; monthly?: boolean }][];
  prices: [who: First, lines: Line[], status: 'draft' | 'sent' | 'accepted' | 'declined' | 'invoiced', ago: number, name?: string][];
  papers: { title: string; who: First; status: Paper['status']; ago: number; value?: number; body: string }[];
  /** `ago` in hours. */
  calls: { who: First; kind: 'inbound' | 'missed' | 'outbound' | 'ai'; ago: number; sec?: number; about?: string; lines?: string[]; did?: string[]; voicemail?: string }[];
  tickets: { title: string; who: First; via: Ticket['channel']; stage: Ticket['stage']; how: Ticket['priority']; topic: string; staff?: number; ago: number; words: string[]; note?: string }[];
  tasks: [what: string, who: First | '', project: number, staff: number, column: Task['column'], day: number, how?: Task['priority'], steps?: string[]][];
  /** Projects of the plan, in the same order: whose they are and what they're about. */
  projects?: [who: First | '', staff: number, day: number, about: string][];
  forms: { name: string; thanks: string; fields: { name: string; type: FieldType; options?: string[]; must?: boolean }[]; rows: [who: First, ago: number, ...values: string[]][] }[];
  campaigns: { how: 'sms' | 'email'; name: string; status: 'sent' | 'scheduled' | 'draft'; to: string /* a tag, a kind of people, or Everybody */; day: number; subject?: string; words: string }[];
  /** Jobs with their visits, when he has people out in the field. */
  jobs?: { who: First; lines: Line[]; ago: number; note?: string; action?: string; closed?: boolean; check?: string[]; visits: [staff: number, day: number, minute: number, minutes: number][] }[];
  desk: { hello: string; job: string; rules: string[]; chat: string; goals: string[]; chatRules: string[]; examples: string[] };
  page: { title: string; text: string; button: string; what: string; form: string };
  /** Who signed up on the website: name, days ago, what he picked. */
  signed: [who: First, ago: number, picked: string][];
  /** Ready answers for the inbox, the team's own WhatsApp group (who of the staff says what), and what the voicemail says. */
  snippets: [name: string, words: string][];
  group: { name: string; words: [staff: number, words: string][] };
  voicemail: string;
  /** What each kind of person wants from him, as a thing and in his own words; and the ones who have something of their own to say (src/people answers with it). `about` = words that bring it up, with commas between. */
  wants: Record<string, [thing: string, asks: string]>;
  says: Record<First, { manner?: 'short' | 'warm' | 'careful' | 'busy' | 'formal'; wants?: string; asks?: string; knows?: { about: string; says: string }[] }>;
  /** Ready automations this trade doesn't have. */
  without?: string[];
}

export type View = 'shifts' | 'phases' | 'units' | 'dates' | 'cases' | 'board' | 'items' | 'classes';
/** The one thing only this trade has. The records stand in his own lists; this says how they're shown together. */
export interface Special {
  /** What it's called in the menu. */
  name: string;
  icon: string;
  view: View;
  /** Where it stands: always in the menu, and on the first screen too. */
  about: string;
  /** Which of his lists plays which part. */
  uses: Record<string, string>;
  /** What can be done on it, with the words on the button. */
  acts: { name: string; does: string }[];
  /** Everything but shifts and phases is drawn from this. */
  page?: (d: Rows) => Page;
  /** Somebody paid a bill, from wherever: what changes in his lists. */
  paid?: (d: Rows, bill: Invoice) => Do[];
  /** Shifts and houses are drawn by hand: what stands under them. */
  below?: (d: Rows) => Part[];
}
// ── what stands on that page, made out of his lists each time ────────────
export type Tone = 'good' | 'warn' | 'bad' | 'blue' | 'quiet';
export type Tag = [words: string, tone: Tone];
/** What one press does, one after the other. In words, {first} is the one it goes to. `to`: a customer's id, or "taken" for the one he takes out of a crowd. */
export type Do =
  | { text: string; to: Value; how?: Channel; subject?: string; draft?: boolean; /** What he answers, when a number has to fit. */ back?: string; /** Goes on when he wrote back, and not with a no. */ then?: Do[] }
  | { ask: string; all: ID[]; /** Everybody who says yes comes, nobody has to be picked. */ every?: boolean; then?: Do[]; row?: ID; in?: string }
  /** row "new": the line that was added just before. A customer's id: the line he stands on. */
  | { set: Record<string, Value>; in: string; row: ID; /** Only that line of his, when he has several. */ where?: Record<string, Value> }
  | { add: Record<string, Value>; in: string }
  | { off: ID; in: string }
  /** That hour is open again: an appointment, or the next one a customer has after that time. */
  | { free: Value; after?: number }
  | { sign: string; body: string; to: Value; value?: number; text: string; then?: Do[] }
  | { bill: string; lines: Line[]; to: Value; text: string; /** Takes the place of the open bills he has: one bill with everything. */ instead?: boolean; then?: Do[] }
  | { price: string; lines: Line[]; to: Value; text: string }
  | { book: string; to: Value; calendar: number; at: number; minutes: number; /** First name of the one who goes. */ who?: string }
  | { task: string; about?: Value; day?: number; /** First name of somebody of the staff: it's on his list, and he hears it in the group. */ who?: string }
  /** His card goes to the step with that name, on whichever board has it. */
  | { stage: string; of: Value }
  /** Somebody of the office sees it at the bell. */
  | { tell: string; from?: string }
  | { tag: string; on: Value }
  | { call: Value; about: string };
/** A button. `say` stands at the edge afterwards. */
export interface Press { /** First he taps which one: {pick} in the words is what he tapped. */ pick?: string[]; label: string; does: Do[]; say: string; main?: boolean; off?: boolean }
/** One thing on the page. Everything but the title can be left out. */
export interface Card { id: ID; title: string; under?: string; at?: string; atUnder?: string; tag?: Tag; bad?: boolean; sum?: string; people?: { name?: string; id?: ID; state?: 'yes' | 'asked' | 'no' | 'open'; bad?: boolean }[]; dots?: [words: string, tone: Tone][]; done?: [now: number, of: number]; facts?: [string, string][] }
export interface Group { title: string; under?: string; cards: Card[] }
export interface Cell { id?: ID; words?: string; under?: string; tone?: Tone | 'open'; bad?: boolean; span?: number; /** The one beside it is empty: long words may go over into it. */ spill?: boolean }
export interface Grid { /** Hours stand at the left, not names. */ narrow?: boolean; title?: string; cols: [words: string, under?: string][]; rows: { id: ID; /** A small headline above the first row of each. */ group?: string; title: string; under?: string; cells: Cell[] }[] }
export interface Part { head: string; none?: string; rows: { id?: ID; title: string; under?: string; who?: Value; tag?: Tag; bad?: boolean; done?: boolean; press?: Press[] }[] }
export interface Beside { title: string; under?: string; who?: Value; facts?: [string, string][]; press?: Press[]; parts: Part[] }
export interface Page { /** The table stands under the cards. */ under?: boolean; /** What the small marks on the lines are, from left to right. */ marks?: string; groups?: Group[]; grid?: Grid; /** Which one is open when nobody pressed yet. */ first?: ID; beside: (id: ID) => Beside | undefined; below?: Part[] }

export type OfferKind = 'hole' | 'argument' | 'runs out' | 'quiet' | 'only by you' | 'money';
/** Something that happens to him, not a feature. `say` is an idea, never read out word by word. */
export interface Offer { kind: OfferKind; say: string; does: string; opens: string; then: string }
/** Two records that don't go together. Found by looking, so it's gone when he fixes it. */
export interface Clash { facts: string; records: { kind: FocusKind; id: ID }[] }
export interface Figure { label: string; value: string; under?: string; opens: string; good?: boolean; /** The ones it counts: they light up when it's pressed. */ shows?: string[] }
export const ids = (l: { id: string }[]) => l.map((x) => x.id);

/** A man or a few, a real company, or one with many jobs, places and roles. Nothing said: the way the trade's own file has it. */
export type Size = 'small' | 'middle' | 'big';
/** One thing a big one has. `name`: the list, the board or the automation as it's called in his Kleegr. */
export interface DeepPart { id: string; kind: 'object' | 'pipeline' | 'automation' | 'people' | 'numbers'; name: string; /** Why he needs it, one sentence, spoken. */ say: string; /** What in his words brings it up first. */ hears?: RegExp }
/** `why`: one sentence why it stands there like this, with his numbers in it. `left`: what he doesn't need, one sentence. `boss`: the cards on the page with his numbers: name, list, field ('' = count), split by. */
export interface Deep { why: (t: { people?: number; places?: number; jobs?: number; /** What he has many of: "children". Nothing: jobs at once. */ what?: string }) => string; parts: DeepPart[]; left: string; boss: { name: string; list: string; field: string; by?: string }[] }
export interface Industry {
  key: string;
  /** One trade can stand there in more than one size (deep/). */
  size?: Size;
  /** How many stores or offices he has, when he said it. */
  places?: number;
  /** He makes his things himself, or sells them by the case: then the big one looks like that. */
  how?: 'makes' | 'cases' | 'drives' | /** Builds houses, and nothing else. */ 'homes';
  /** All of its money hangs together to the cent: nothing gets made up beside it. */
  exact?: boolean;
  /** What makes it big: what gets shown and built, in this order, and what's left out for him. */
  deep?: Deep;
  /** On the button he can press. */
  label: string;
  group: string;
  /** On our website it's called like this. */
  site?: string;
  plan: (t: When) => KitPlan;
  kit: (t: When) => Kit;
  /** His words for ours, what isn't in his menu, what stands on top. */
  names: Record<string, string>;
  away: string[];
  /** "Only what he uses": what stands in his menu from the start, by the address or the id in components/shell/nav.ts. His own page, his lists, the dashboard and the settings always stand there. Everything else comes in the moment he asks for it. */
  uses?: string[];
  top: string[];
  /** Several people work side by side all day: his calendar opens as the day, one column for each. */
  byDay?: boolean;
  special: Special;
  numbers: (d: Rows) => Figure[];
  clash: (d: Rows) => Clash[];
  offers: Offer[];
  /** The one who went quiet, and the argument with its proof. */
  quiet: { who: First; facts: string };
  argument: { who: First; facts: string; proof: string };
  /** Where the assistant would say something that isn't true. */
  careful: string;
  /** How people call it (hears.ts), for a trade whose words don't stand there. `ask`: this one could be something else too, and the question that settles it. */
  hears?: { strong: string; mid?: string; wide?: string; after?: string; ask?: [words: RegExp, question: string][] };
  /** What the marketing and office pages say (office-words.ts), for a trade that doesn't stand there. */
  office?: import('./office-words').OfficeWords;
  /** What fill.ts can't know about it: something every month, a coupon, the one who wasn't happy. */
  more?: import('./fill').More;
  /** The word the sign-up form has for it (modules/close/choices.ts). */
  word?: string;
}

// ── helpers for the trade files ──────────────────────────────────────────
export interface When { /** The n-th whole working day from today (Sunday to Thursday), as days from today: for a job that takes the day. */ full: (n: number) => number; /** The same for offices, towns and inspectors: Monday to Thursday. */ office: (n: number) => number; /** Days until the next Monday, at least one. */ mon: number; /** The Monday of the last whole week, before this one. */ last: number; /** Days until the next one of that weekday (0 Sunday), at least one. */ next: (weekday: number) => number; /** The working day so many ahead or back, as days from today. */ work: (n: number) => number; /** "Monday, January 4" */ say: (day: number) => string; short: (day: number) => string }
export function whenFrom(now = Date.now()): When {
  const today = startOfDay(now), wd = new Date(today).getDay(), next = (d: number) => ((d - wd + 6) % 7) + 1, on = (day: number) => new Date(addDays(today, day));
  const nth = (good: (wd: number) => boolean) => (n: number) => { const step = n < 0 ? -1 : 1, ok = () => good(on(day).getDay()); let day = 0, left = Math.abs(n); while (!ok()) day += step; while (left) { day += step; if (ok()) left -= 1; } return day; };
  return { full: nth((x) => x < 5), office: nth((x) => x > 0 && x < 5), mon: next(1), last: wd ? -wd - 6 : -6, next, work: (n) => Math.round((workday(n, now) - today) / DAY), say: (day) => on(day).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', ...(Math.abs(day) > 200 ? { year: 'numeric' as const } : {}) }), short: (day) => on(day).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) };
}
/** Whose turn in the pool he is, for a "customer" field in a list. */
export const P = (first: First): number => { const i = ALL_PEOPLE.findIndex((x) => x[0] === first); if (i < 0) throw new Error(`Nobody is called ${first}`); return i; };
export const lastName = (first: First): string => ALL_PEOPLE[P(first)][1];
/** The 52 in their order, as src/people wants them. */
/** Who somebody is in this trade. */
export const whoIs = (k: Kit, first: First): Who => k.people[first] ?? (k.others?.length ? k.others[ALL_PEOPLE.filter(([x]) => !k.people[x]).findIndex(([x]) => x === first) % k.others.length] : [k.roles[0]]);
export const everybody = (k: Kit, big = false) => (big ? ALL_PEOPLE : PEOPLE).map(([first]) => { const [wants, asks] = k.wants[whoIs(k, first)[0]] ?? k.wants[k.roles[0]]; return { wants, asks, ...(k.says[first] ?? {}) }; });
/** The next day at that hour that isn't Friday after noon or Saturday. `ahead` 1: not before tomorrow. */
export const nextAt = (hour: number, ahead = 1): number => { for (let i = ahead; i < ahead + 7; i++) { const x = new Date(); x.setDate(x.getDate() + i); x.setHours(hour, 0, 0, 0); if (x.getDay() !== 6 && !(x.getDay() === 5 && hour > 12) && +x > Date.now()) return +x; } return Date.now() + DAY; };
/** Somebody goes now: in an hour, on the next half hour, up to six. Later than that, or on Friday after noon, the next morning. */
export const soonest = (): number => { const t = Math.ceil((Date.now() + 60 * 60_000) / 18e5) * 18e5, d = new Date(t), late = d.getHours() + d.getMinutes() / 60; return d.getDay() === 6 || (d.getDay() === 5 && late > 12) || late > 18 || startOfDay(t) !== startOfDay(Date.now()) ? nextAt(9) : t; };
/** "11:30", "9". */
export const clockOf = (t: number): string => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(':00', '');
/** "tomorrow" or "Sunday". */
export const dayName = (t: number): string => { const n = Math.round((startOfDay(t) - startOfDay(Date.now())) / DAY); return n === 0 ? 'today' : n === 1 ? 'tomorrow' : new Date(t).toLocaleDateString('en-US', { weekday: 'long' }); };
export const money = (n: number) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
export const h = (hour: number, min = 0) => hour * 60 + min;

/** His lists as plain rows: rows('Orders')[0].Day. Works on the made account and on the store alike. */
export type Row = Record<string, Value> & { id: ID };
export interface Rows { /** "January 11", and the year when it's far. */ date: (v: Value) => string; rows: (list: string) => Row[]; name: (contactId: Value) => string; first: (contactId: Value) => string; data: Pick<DemoData, 'lists' | 'contacts' | 'opportunities' | 'invoices' | 'estimates' | 'pipelines' | 'conversations' | 'messages' | 'papers' | 'appointments' | 'tasks'>; day: (v: Value) => number; say: (v: Value) => string }
export function rowsOf(data: Rows['data'], now = Date.now()): Rows {
  const who = (id: Value) => data.contacts.find((c) => c.id === id), t = whenFrom(now), day = (v: Value) => Math.round((startOfDay(+new Date(String(v))) - startOfDay(now)) / DAY);
  return {
    data, day, say: (v) => t.say(day(v)), date: (v) => (Math.abs(day(v)) > 200 ? new Date(startOfDay(Date.now()) + day(v) * DAY + DAY / 2).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : t.say(day(v)).split(', ').slice(1).join(', ')),
    rows: (many) => { const l = data.lists.find((x) => x.many.toLowerCase() === many.toLowerCase()); return (l?.rows ?? []).map((r) => ({ ...Object.fromEntries(l!.fields.map((f) => [f.name, f.type === 'sum' ? valueOf(l!, r, f) : r.values[f.id] ?? ''])), id: r.id })) as Row[]; },
    name: (id) => { const c = who(id); return c ? `${c.firstName} ${c.lastName}`.trim() : ''; }, first: (id) => who(id)?.firstName ?? '',
  };
}
export type { Channel };
