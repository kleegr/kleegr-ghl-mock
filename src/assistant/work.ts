import { Meant } from './one';
import { reported } from './glass';
import { justMade } from '@/tools/loose';
import { plan } from '@/visit/walk.plan';
import { built, type Made } from '@/canvas/built';
import { done, signs } from '@/frame/signs';
import { changes, own, picture, told, undo, wasBack } from './back';
import { Hand } from './hand';
import { stage } from '@/shows/stage';
import { AT, tapOf } from '@/shows/taps';
import { core, isName, loose, nobody, remark, question } from './mean';
import { bare, findPerson, isHouse, look, mateOf, titled } from './people';
import { num } from './num';
import { renamed, swap } from './named';
import { findTime, offer } from './time';
import { Problem, type Args, type Command, type Ctx, type Host, type Target } from './types';
import { mailOf } from '@/data/addresses';
import { realPath } from '@/data/real';
import { about, counts, each, meantBy } from '@/tools/many';
import { kindOf } from '@/tools/of';
import { orderOf, type Order } from '@/tools/order';
import { forgetThem } from '@/tools/which';
import { Sane } from '@/store/sane';
import { whereIs } from './where';
import { fewer, justNow, unseen as missed } from './which';
import { at, places, read } from '@/tools/nth';

/* Carries out one command: opens its place, runs it, and keeps what it changed so it can be taken back. "Done" is only ever what stands in the data afterwards. */
export interface Result { ok: boolean; name: string; did: string; say: string; yes?: { name: string; args: Args }; /** What is there now because of it, shown at the foot of his Kleegr. */ made?: Made[]; looks: boolean; /** it's done, but it doesn't stand on the glass, or too small: why. For the AI, never said out loud */ unseen?: string; /** The thing it is about. */ at?: string }
/** He took over before anything of this step stood there: it never happened. */
class Stopped extends Error {}
interface Step { before: ReturnType<typeof picture>; stop: boolean; /** something of it stood there already when he took over: then the rest of it still goes in, without moving anything */ had: boolean }
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** The brain sometimes says "day" where a command says "when": the calendar showed today when he asked for tomorrow, and nobody noticed. */
const TWINS = [['when', 'day', 'date'], ['who', 'which', 'customer', 'contact', 'name'], ['what', 'which', 'service', 'thing', 'title'], ['amount', 'price', 'total', 'sum'], ['words', 'text', 'message', 'body'], ['step', 'to', 'stage', 'status'], ['where', 'what', 'page', 'place', 'screen', 'which']];
export function named(args: Args, needs: Record<string, string> = {}): Args {
  const has = (k: string) => k in needs || `${k}?` in needs, empty = (k: string) => args[k] === undefined || args[k] === ''; let out = args;
  for (const k of Object.keys(args)) { if (has(k) || empty(k)) continue; const to = TWINS.filter((t) => t.includes(k)).flat().find((x) => has(x) && empty(x)); if (to) { out = { ...out, [to]: args[k] }; delete out[k]; } }
  return out;
}
/** Here his words are the thing itself, not which one: a new task may be called "They want a second key". */
/** What stands there for the customer to read. His order in place of it: the message out of it when it's in there ("tell him I'm late"), null when it isn't. */
export function tellsHim(said: string): string | null {
  const t = said.trim(), m = t.match(/^(?:(?:please|and|also|just) )*(?:tell|text|write|let|inform|message) (?:to )?(?:him|her|them|the (?:customer|client|tenant|patient|lady|man)s?|everybody|everyone)(?: know)?,?(?: that)? (.+)$/i), rest = m?.[1] ?? '';
  if (m && /^(?:i|i'm|i'll|we|we're|we'll|it|it's|the|his|her|their|your|you|today|tomorrow|there|our|my)\b/i.test(rest) && !/\b(?:if|when|unless) (?:he|she|they)\b/i.test(rest)) return `${rest[0].toUpperCase()}${rest.slice(1).replace(/\b(?:his|her|their) (?=\w)/gi, 'your ')}`.replace(/([^.!?])$/, '$1.');
  if (/^(?:(?:please|and|also|just) )*(?:tell|remind|ask|text|write|send|call|notify|warn|inform|invite|thank|let) (?:to )?(?:him|her|them|the (?:customer|client|tenant|patient|lady|man|late ones?|others)s?|all (?:the|of|my)|everybody|everyone|whoever|each|every)\b/i.test(t)) return null;
  return !/\b(?:you|your|you're)\b/i.test(t) && /\b(?:if|when|unless|until) (?:he|she|they|nobody|somebody) (?:\w+ )?(?:answers?|comes?|pays?|writes?|calls?|says?|does|do|did|didn'?t|doesn'?t|don'?t)\b/i.test(t) ? null : said;
}
const MAKES = /\.(make|add|new|write|start|try|import|ask|note|talk|build)$|^(ask|business|screen|page|lead|knowledge|fact|canvas|demo|brand|word|program|theme|calc|message\.comes-in|customer|call)\b/;
/** "Everybody wants to be first" isn't "Everybody to First": what somebody wants, needs or has to do is told, and nothing moves for it. "I want", "we need to" and "you have to" stay orders. */
const WANTS = /^\W*(?:(?:and|so|but|nu|oy|listen|yes|no)[, ]+)*(?!(?:i|we|you|please|can|could|tell|remind|text|call|send|write|ask|move|put|mark|give|make|cancel|show|book|delete|take|find|email|message|what|who|which|if|when)\b)(?:[\w'.-]+ ){1,4}?(?:wants?|needs?|has|have|likes?|loves?|hates?|tries|try|refuses?|promised|forgets?|forgot|used|is supposed|are supposed|got) to (?:be|go|get|have|do|know|come|pay|see|wait|sign|work|talk|take|buy|sell|call|eat|sit|stay|leave)\b/i;
/** "The third one", said on one of his lists, is a line of THAT list. "A line" alone counted through all the lists there are, and the first one lost its third line (Dec 25, `node scripts/check-lines.mjs`). */
/** "Write Klein on WhatsApp his chairs are ready": the way it goes stands in the middle, and it's no part of the message. */
const byWay = (w: string) => w.replace(/^(\W*(?:(?:please|just|ok(?:ay)?|and|can you|could you),? )*)(?:write|tell|text|message|let) ([\w' .]{2,30}?) (?:know )?(?:on|by|over|with an?|per) (?:an? )?(whats ?app|e-?mail|text)(?: message)?,?(?: that)? (?!to\b)(.{6,})$/i, (_, a: string, who: string, way: string, what: string) => `${a}send ${who} ${/^e/i.test(way) ? 'an email' : `a ${way}`} saying ${what}`);
/** He says "his chairs", and Klein himself reads it: your chairs. */
const toYou = (t: string) => t.replace(/\b(?:his|her)(?= [a-z])/gi, 'your').replace(/\b(?:he|she)(?:'s| is)\b/gi, "you're").replace(/\b(?:he|she) (has|was|does|goes|(?!is\b)[a-z]+s)\b/gi, (_, v: string) => `you ${({ has: 'have', was: 'were', does: 'do', goes: 'go' } as Record<string, string>)[v.toLowerCase()] ?? v.slice(0, -1)}`).replace(/\b(?:he|she)(?= (?:can|could|will|would|should|had|may|must|owe)\b)/gi, 'you').replace(/\b(?:him|her)\b(?! [a-z])/gi, 'you');
const lineOf = (name: string, given: Args, path: string, lists: { id: string; many: string }[]) => (/^record\.(delete|change)$/.test(name) && (given.who || given.which) && kindOf(given.what) === 'line' ? lists.find((l) => path.startsWith(`/lists/${l.id}`)) : undefined);
/** "Close on Tuesday": the business is closed then, no task is finished by it. */ const SHUT = /^\W*(?:(?:ok(?:ay)?|so|now|please|we'?re|we|be|i'?m)[, ]+)*clos(?:e|ed|ing)\b.{0,24}\b(?:(?:sun|mon|tues|wednes|thurs|fri|satur)days?|today|tomorrow|early|at \d|for (?:the )?\w+)\b/i;
export class Work {
  busy = false; /** When something was made last, and when something was only opened: what he ordered stands until he says or presses something (director/ears.ts). */ made = -1e9; looked = -1e9; /** What it did last and where that stands, to show it once more. */ last?: { did: string; path: string; point?: Target }; /** Told before each step, for "One step back". */ step?: () => void; /** The page he opened last, and for whom. */ private opened?: { name: string; args: Args; at: number }; private past: { args?: Args; name: string; did: string; list: ReturnType<typeof changes>; path: string; at: number }[] = []; /** What "take that back" would take back now: when that was, on which page, and whether his own finger did it. */ get stands() { const l = this.past[this.past.length - 1]; return l && { at: l.at, path: l.path, finger: l.name === 'finger' }; } /** The last order that changed nothing: "take that back" doesn't reach for the one before it without a word. */ private missed = false; private host: Host; commands: Map<string, Command>;
  constructor(host: Host, commands: Command[]) { this.host = host; this.commands = new Map(commands.map((c) => [c.name, c])); Hand.use(host.root); }

  async open(path: string) { path = realPath(path); if (this.host.path() === path) return; this.host.go(path); for (let i = 0; i < 25 && this.host.path() !== path; i++) await wait(16); await wait(120); }

  private now: Step | null = null;
  /** His finger is on the system: nothing moves any more. true = the step that ran stands there, false = it didn't happen. */
  halt(): boolean { Hand.halt(); const n = this.now; if (!n) return false; if (!n.stop) { n.stop = true; n.had = changes(n.before, this.host.store()).length > 0; } return n.had; }
  private ctx(signal: AbortSignal, step: Step): Ctx {
    const h = this.host, ok = () => { if (step.stop && !step.had) throw new Stopped(); return !step.stop; }, seen = new WeakMap<object, unknown>();
    const s = (() => { const now = h.store(); if (step.stop && !step.had) ok(); let p = seen.get(now); if (!p) { p = new Proxy(now, { get(t, k) { const v = Reflect.get(t, k) as unknown; return typeof v === 'function' ? (...a: unknown[]) => { ok(); return (v as (...x: unknown[]) => unknown)(...a); } : v; } }); seen.set(now, p); } return p; }) as typeof h.store;
    const swift = this.swift, hand = Object.fromEntries((['point', 'click', 'fill', 'drag', 'ring', ...(swift ? ['tap' as const] : [])] as const).map((k) => [k, async (...a: unknown[]) => { if (!ok()) return true; if (swift) return false; /* it's done in what stands there, not on the glass */ const r = await (Hand[k as 'point'] as (...x: unknown[]) => Promise<boolean>)(...a); return ok() ? r : true; }]));
    return {
      store: s, patch: (p) => { ok(); h.patch(p); }, signal, hand: { ...Hand, ...hand } as Ctx['hand'], go: async (p) => { if (ok()) { if (!swift) await this.open(p); ok(); } }, find: (n) => { const i = places(n, ['customer', 'patient', 'client', 'person', 'one'], false, false), x = i && at(s().contacts, i, justNow())[0]; const m = !x && mateOf(n, s()); if (m) throw new Problem(`${m.name} is one of your people, not a customer.`); return x || findPerson(n, s().contacts); },
      make: (n, anew) => {
        const his = core(n); if (/^\p{Lu}/u.test(his) && !isHouse(n)) n = `${/\b(lady|woman|girl)\b/i.test(n) && !his.includes(' ') && !look(his, s().contacts).hit ? 'Mrs. ' : ''}${his}`;      // "the Pomerantz lady" is put in as Mrs. Pomerantz
        const name = bare(n); if (!name) throw new Problem('Who is it for?'); const m = mateOf(n, s()); if (m && !anew) throw new Problem(`${m.name} is one of your people, not a customer.`); const r = look(n, s().contacts), other = !!titled(n) && !!r.hit && bare(r.hit.lastName).toLowerCase() === name.toLowerCase() && !/^(mrs|mr|ms|dr)\b/i.test(r.hit.firstName);      // "Mrs. Green" isn't Avrumy Green
        if (r.hit && r.sure && !other && anew !== 'new') return r.hit; if (r.hit && !anew && !other) return findPerson(n, s().contacts); if (!isName(n)) throw new Problem('Who do you mean? Say the name.');
        const p = name.split(' ').map((x) => x[0].toUpperCase() + x.slice(1)), title = titled(n) || (n.trim().match(/^(mrs|mr|ms|dr)\b/i) || [])[1], first = p.length > 1 ? p.slice(0, -1).join(' ') : title === 'mr and mrs' ? 'Mr. and Mrs.' : title ? title[0].toUpperCase() + title.slice(1).toLowerCase() + '.' : isHouse(n) ? 'The' : '', last = p[p.length - 1] + (isHouse(n) ? ' family' : '');
        const c = s().addContact({ firstName: first, lastName: last, email: mailOf(`${first} ${last}`), phone: `(845) 555-01${String(10 + (s().contacts.length % 89)).padStart(2, '0')}`, source: 'Phone call', tags: ['new'] });
        return s().contacts.find((x) => x.id === c.id) || c;
      },
      when: (words, o = {}) => {
        const long = (o.minutes || 60) * 6e4, many = o.cal?.together && o.cal.together > 1 ? o.cal : undefined, team = !many && !o.of && o.cal?.userIds && o.cal.userIds.length > 1 ? o.cal.userIds : undefined, on = many || team ? s().appointments.filter((x) => x.status !== 'cancelled' && (many ? x.calendarId === many.id : team!.includes(x.userId ?? ''))) : [], with_ = (x: { startTime: string }) => on.filter((y) => +new Date(y.startTime) < +new Date(x.startTime) + long && +new Date(y.endTime) > +new Date(x.startTime)); // twelve tables, or three people: an hour is only taken when all of them are
        const r = findTime(words, o.anyway ? [] : many ? on.filter((x) => with_(x).length >= many.together!) : team ? on.filter((x) => new Set(with_(x).map((y) => y.userId)).size >= team.length) : o.of ? s().appointments.filter((x) => x.userId === o.of) : s().appointments, o.minutes || 60, o.except, new Date(), o.was, many?.hours?.[new Date().getDay()]?.[1]);
        if (!r.start) throw new Problem(`${r.why || ''} ${offer(r.offers)}`.trim()); return { start: r.start, end: r.end!, picked: r.picked };
      },
    };
  }

  /** This one is done at once, with no page turned for it and no hand going there: whoever ordered it (the mind, src/mind/tools/do.ts) shows himself where it stands. */ private swift = false;
  private line: Promise<unknown> = Promise.resolve();
  /** One after the other, also when he cuts in while one is still at it. */
  /** Somebody wants to know what was done, and for whom. */ ran?: (name: string, args: Args) => void;
  run(name: string, args: Args, signal: AbortSignal, still: () => boolean = () => true, swift = false): Promise<Result> {
    const dropped: Result = { ok: false, name: 'dropped', did: '', say: '', looks: false };
    // one after the other. But one that was called off, or whose business isn't here any more, may wait for an answer that never comes: it doesn't hold up the next ones
    const r = this.line.then(() => { if (!still()) return dropped; const who = this.host.store().visitor; let i: ReturnType<typeof setInterval> | undefined; const over = new Promise<Result>((ok) => { let n = 0; i = setInterval(() => { if ((signal.aborted || this.host.store().visitor !== who) && ++n > 2) ok(dropped); }, 200); }); const quick = Meant.quick; if (swift) { this.swift = Meant.quick = true; } return Promise.race([this.one(name, args, signal), over]).finally(() => { clearInterval(i); if (swift) { this.swift = false; Meant.quick = quick; } }); });
    void r.then((x) => { if (x.name !== 'dropped') reported(x.did, x.say); }, () => undefined); this.line = r.catch(() => undefined); void r.then((x) => { if (x.ok) { if (x.looks || /comes-in|^(?:show|shows|call|demo)\./.test(name) /* only played to him */) this.looked = performance.now(); else if (!/^(?:business|act)\./.test(name) /* he told who he is */) this.made = performance.now(); justMade(name, args); this.ran?.(name, args); } }, () => undefined); return r;
  }
  private async one(name: string, given: Args, signal: AbortSignal): Promise<Result> {
    if (name === 'record.delete' && /^(the |a |my |our |his |her |their |last |latest )*(message|text|text message|whatsapp|voice note|answer)$/i.test(String(given.what ?? '').trim()) && !/^(all|every\w*|both|\d+)\b/i.test(String(given.who ?? '')) && this.commands.has('message.delete')) return this.one('message.delete', { who: given.who ?? given.which, side: /\b(his|her|their)\b/i.test(String(given.what)) ? 'theirs' : undefined }, signal);      // one message, not the whole chat
    if (name === 'message.send' && given.who && this.commands.has('staff.tell') && mateOf(String(given.who), this.host.store())) return this.one('staff.tell', { who: given.who, words: given.words ?? given.text }, signal);      // "text Luis": he's no customer
    // "my best customers", "our top five": the ones who paid most
    for (const k of ['who', 'which', 'to']) { const v = given[k]; if (typeof v === 'string' && (kindOf(given.what) ?? 'person') === 'person') { const m = v.trim().match(/^(?:all )?(?:my |our |the )*(?:(\w+) )?(?:best|top|good)(?: (\w+))?(?: (?:customers?|clients?|people|ones?|buyers?|members?|patients?|families))?$/i), n = [m?.[1], m?.[2]].find((x) => x && num(x)); if (m && !(m[1] && !num(m[1])) && !(m[2] && !num(m[2]) && !/^(customers?|clients?|people|ones?|buyers?|members?|patients?|families)$/i.test(m[2]))) given = { ...given, [k]: `the ${num(n) ?? 5} biggest` }; } }
    // a name and no number: that's one real one, not something made up
    if (name === 'record.make' && given.name && !(Number(given.how_many) > 1) && !/^(two|three|four|five|six|seven|eight|nine|ten|a few|some|\d{2,})/i.test(String(given.how_many ?? ''))) { const k = kindOf(given.what), g = given, to = k === 'task' ? ['task.add', { what: g.name, about: g.for ?? g.who, when: g.when }] as const : k === 'price' ? ['price.change', { what: g.name, price: g.amount ?? g.price, new: 'yes' }] as const : k === 'person' ? ['contact.add', { name: g.name, town: g.town }] as const : k === 'card' ? ['deal.add', { who: g.for ?? g.who ?? g.name, what: g.for ?? g.who ? g.name : undefined, amount: g.amount }] as const : undefined; if (to && this.commands.has(to[0])) return this.one(to[0], Object.fromEntries(Object.entries(to[1]).filter(([, v]) => v !== undefined && v !== '')), signal); }
    if (name === 'record.change' && kindOf(given.what) === 'person' && /^(tags?|labels?)$/i.test(String(given.field ?? '').trim()) && given.to && this.commands.has('contact.tag')) return this.one('contact.tag', { who: given.who ?? given.which, tag: String(given.to).replace(/^(no|not|without|off) /i, ''), ...(/^(no|not|without|off) /i.test(String(given.to)) ? { off: 'yes' } : {}) }, signal);
    if (/^job\.(add|make)$/.test(name) && given.when && this.commands.has('calendar.book') && !this.host.store().users.some((u) => u.field)) return this.one('calendar.book', { who: given.who, when: given.when, what: given.what, ...(given.with ? { with: given.with } : {}) }, signal);      // nobody drives out here: they come in
    if (name === 'job.add' && given.when && this.commands.has('job.make')) return this.one('job.make', given, signal);      // a new one with a day, nothing more on an old one
    const his = lineOf(name, given, this.host.path(), this.host.store().lists) ?? (/^record\.(delete|change)$/.test(name) && (given.who || given.which) ? this.host.store().lists.find((l) => [l.many, l.one].some((n) => n.toLowerCase() === String(given.what ?? '').replace(/^(the|my|our) /i, '').toLowerCase().trim()) || (!kindOf(given.what) && l.many.toLowerCase().includes(String(given.what ?? '').replace(/^(the|my|our) /i, '').toLowerCase().trim() || '-'))) : undefined);      // a line of a list he made himself
    if (his) return this.one(name === 'record.delete' ? 'list.take' : 'list.put', { list: his.many, which: given.who ?? given.which, ...(name === 'record.change' ? { values: `${String(given.field ?? '')}: ${String(given.to ?? '')}` } : {}) }, signal);
    const bad = (say: string, yes?: Result['yes'], looks = false): Result => ({ ok: false, name, did: '', say, yes, looks }); if (name === 'take.back') { if (this.missed && !given.sure && !(Number(given.steps) > 1) && !/^(all|every)/i.test(String(given.steps ?? ''))) { this.missed = false; const l = this.past[this.past.length - 1]; return bad(l ? `That one didn't happen, so nothing has to go back. Before it: ${l.did}. Should that go back?` : 'That one didn\'t happen, so nothing has to go back.', l && { name: 'take.back', args: { sure: 'yes' } }); } this.missed = false; let r = this.back(); const all = [r.did]; for (let i = 1; i < (/^(all|every\w*)$/i.test(String(given.steps ?? '')) ? 40 : Math.min(12, Number(given.steps) || 1)) && r.ok; i++) { r = this.back(); if (r.ok) all.push(r.did); } return all[0] ? { ...r, ok: true, say: '', did: all.length > 3 ? `taken back, ${all.length} things. ${all[all.length - 1].replace(/^taken back\. /, '')}` : all.join(', ') } : r; }
    if (/‹/.test(JSON.stringify(given))) return bad(''); /* the open place of an example (know/index.ts) isn't anything he said */ const c = this.commands.get(name); if (!c) return bad(''); if (c.off) return bad(c.off); const args = named(given, c.needs); if (name.startsWith('record.') && !args.who && !args.which && /\S\s+\S/.test(String(args.what ?? '').replace(/^\s*(the|a|an|my|our) /i, ''))) args.who = args.what;      // { what: "the customer Klein" }
    // his order to us is no letter to the customer: "Tell him I'm late" goes out as "I'm late", and "Remind them the evening before" never goes out like that
    if (/^(?:message|text|whatsapp|email|sms|mail|chat|broadcast|campaign)\./.test(name)) for (const k of ['words', 'text', 'message', 'body', 'says'] as const) { if (typeof args[k] !== 'string') continue; const t = tellsHim(String(args[k])); if (t === null) return bad('Those are his words to you, not what the customer should read. The message itself has to stand there, whole, to the customer.'); args[k] = t; }
    // a sentence about them says neither who nor which: "half of them want to cancel anyway" cancels nobody (mean.ts)
    if (!MAKES.test(name)) for (const k of ['who', 'which', 'what', 'name'] as const) if (typeof args[k] === 'string' && k in { ...c.needs, ...Object.fromEntries(Object.keys(c.needs ?? {}).map((x) => [x.replace('?', ''), 1])) } && (remark(args[k]) || (!c.looks && !/^(?:who|what|which)/i.test(String(args[k])) /* "who didn't come" says which ones */ && question(args[k]))) && name !== 'setting.change' /* a switch can be called "somebody has to say yes first" */ && !(/^(?:status|post|campaign|mailing|task|note)\./.test(name) && [...this.host.store().statuses.map((y) => `${y.name ?? ''} ${y.words}`), ...this.host.store().posts.map((y) => y.text)].some((y) => y.toLowerCase().includes(String(args[k]).toLowerCase().trim()))) /* a Status is called by its own words: "We're closed on New Year's" */ && !(k === 'what' && /\.book$/.test(name)) /* what a meeting is about is said in any words: "a policy, what's covered" */ && !String(args[k]).split(/;|\b(?:all|everything|everybody|everyone) (?:but|except)\b/i).some((x) => this.called(x)) /* a task or a ticket of his can be called "Which bank letters?" */) return bad(k === 'who' || (k === 'name' && /^(customer|contact|message|call)\./.test(name)) ? 'Who do you mean? Say a name, or "all of them".' : 'Which ones do you mean? Say a name, or "all of them".');
    // "it", "them", "somebody": the ones from just now, never all nineteen
    const by = (['who', 'which'] as const).find((k) => typeof args[k] === 'string' && loose(args[k]) && !(/\bname\b/.test(String(c.needs?.[k] ?? c.needs?.[`${k}?`] ?? '')) && this.called(String(args[k]), true))), vague = !c.looks && !MAKES.test(name) && by ? loose(args[by]) : undefined, near = vague ? this.here([...justNow(), ...read.ids, ...[this.host.store().focus?.id].filter((x): x is string => !!x)]) : 0, all = by && { name, args: { ...args, [by]: 'all' } }, seen = /^deal\.(?!delete|lost)/.test(name) && this.host.path().startsWith('/opportunities');
    if (vague === 'nobody') return bad(by === 'who' ? 'Who? Say a name.' : 'Which one? Say its name.'); if (vague && !near && !seen) return bad(vague === 'one' ? (by === 'who' && /\b(?:him|her|he|she|customer|client|patient|tenant|guest|member|student|parent|person|guy|lady|man|woman|kid|contact)\b/i.test(String(args[by])) ? 'Who do you mean? Say the name.' : 'Which one do you mean? Say a name.') : 'Which ones? Say who, or "all of them".', vague === 'some' ? all : undefined);
    for (const k of ['which', 'who'] as const) { const l = String(args[k] ?? '').split(/\s*;\s*/).filter(Boolean), one = l.filter((x) => !/^(all|everybody|everyone|everything|every one|all of (them|it))$/i.test(x)); if (!c.looks && one.length && one.length < l.length) return bad(`All of them, or only ${one.join(' and ')}?`); }      // "the truck; all": nobody means both
    const miss = Object.keys(c.needs || {}).filter((k) => !k.endsWith('?') && (args[k] === undefined || args[k] === '')); if (miss.length > 1) return bad('');
    this.busy = true; if (!c.looks) { this.step?.(); signs.hand = true; } const no = (Sane.into = [] as NonNullable<typeof Sane.into>), before = picture(this.host.store()), path = this.host.path(), step: Step = (this.now = { before, stop: false, had: false }), visitor = this.host.store().visitor, gone = () => this.host.store().visitor !== visitor; // somebody else stands here now, or another business is open: nothing of this one belongs there
    missed.length = 0; fewer.length = 0; let ended: ((point?: Target) => void) | undefined, point: Target | undefined;      // on the empty canvas its piece comes first (canvas/state.ts)
    try {
      const ctx = this.ctx(signal, step), many = c.looks && !counts(c, args, ctx) ? undefined : meantBy(c, args, ctx);      // one, these, all: tools/many.ts
      ended = this.swift ? undefined : await this.host.before?.(name, many && many.rows.length > 1 ? { ...args, many: many.rows.map((r) => r.id), ...(many.own ? {} : { kind: many.t.key }) } : many ? { ...args, [many.by]: many.rows[0].id } : args); if (step.stop) throw new Stopped();
      const to = (stage.can && AT[name]) || (typeof c.screen === 'function' ? c.screen(args) : c.screen); if (to && !this.swift) await this.open(to); if (step.stop) throw new Stopped();
      // one sees his hand at the button it's done with (shows/taps.ts), and then it happens
      if (!c.looks && !this.swift && stage.can && !stage.on && !(many && many.rows.length > 1)) { const e = tapOf(name, args); if (e) await Promise.race([Hand.tap(e).catch(() => false), wait(900)]); if (step.stop) throw new Stopped(); }
      const d = many ? await each(c, many, args, ctx, () => step.stop) : await c.run(args, ctx); point = d.point; await wait(0); if (no.length) throw new Problem(no[0].say); if (missed.length) d.did = `${d.did.replace(/\.$/, '')}. I don't see ${missed.map((x) => `"${x}"`).join(' or ')}, so nothing happened there`; if (fewer.length) d.did = `${d.did.replace(/\.$/, '')}. ${fewer.join('. ')}`; const list = changes(before, this.host.store());
      if (vague && !seen) { const n = Math.max(0, ...list.map((x) => ('whole' in x || /^(messages|conversations|notifications|runs|calls|activities|toasts)$/.test(x.key) ? 0 : x.was.length + x.gone.length + (x.was.length || x.gone.length ? 0 : x.added.length)))); if (n > Math.max(1, near)) throw new Problem(vague === 'one' ? `Which one? That would be ${n} of them.` : `That's ${n}. All of them?`, vague === 'some' ? all : undefined); }
      for (const x of list) if (!('whole' in x) && x.added.length && (x.key === 'contacts' || x.key === 'users') && !MAKES.test(name) && !name.startsWith('record.')) for (const p of (this.host.store()[x.key] as { id: string; firstName?: string; lastName?: string; name?: string }[]).filter((y) => x.added.includes(y.id))) if (nobody(p)) throw new Problem(x.key === 'users' ? `Who of your people? There's ${this.host.store().users.filter((u) => !x.added.includes(u.id)).slice(0, 5).map((u) => u.name.split(' ')[0]).join(', ')}.` : 'Who do you mean? Say the name.');      // nobody is called "Half"
      if (!c.looks && list.length && !gone() && !step.stop) { const at = whereIs(list); if (!d.point && at.id) d.point = point = { id: at.id }; if (!this.swift && !to && at.page && this.host.path() === path && path.split(/[/?]/)[1] !== at.page.split(/[/?]/)[1]) await this.open(at.page); }      // it ends where one sees it
      if (!c.looks && list.length && !gone()) { this.keep({ name, did: d.did, list, path, args: given }); built.add(d.made, list); plan.ran(name, d.did, d.made, list, args); done(); /* the ball shows it */ }
      if (!c.looks && !many) about(c, args, d);
      read.ids = c.looks && !/open$/.test(name) ? (d.ids ?? justNow()) : [];      // "the second one" is the second he heard
      const unseen = this.host.shown && !this.swift && !name.startsWith('show.') /* he saw every step of it himself */ && !gone() && !step.stop ? await this.host.shown() : ''; if (unseen && c.looks) { this.busy = false; return { ok: false, name, did: '', say: '', looks: true, unseen }; }      // to show something and it can't be seen is not done
      this.opened = c.looks && !gone() ? { name, args: given, at: performance.now() } : undefined;
      if (!gone()) this.last = { did: d.did, path: this.host.path(), point: d.point }; this.busy = false; if (d.point && !step.stop && !this.swift) { await wait(60); void Hand.ring(d.point); }
      return { ok: true, name, did: d.did, say: '', yes: d.yes, ...(d.made ? { made: d.made } : {}), looks: !!c.looks, ...(unseen ? { unseen } : {}), ...(typeof d.point === 'object' && 'id' in d.point && d.point.id ? { at: String(d.point.id) } : {}) };
    } catch (e) {
      if (gone() || e instanceof Stopped || (step.stop && !step.had)) return { ok: false, name: 'dropped', did: '', say: '', looks: false };        // what he pressed meanwhile stays his
      const p = changes(before, this.host.store()); if (p.length) this.host.patch(undo(p, this.host.store()));      // half a job doesn't stay
      if (!c.looks) this.missed = true;
      return no.length ? bad(no[0].say) : e instanceof Problem ? bad(e.say, e.yes, !!c.looks) : bad("That one didn't work.");
    } finally { ended?.(point); this.busy = signs.hand = false; if (Sane.into === no) Sane.into = null; if (this.now === step) this.now = null; }
  }
  /** How many of these still stand in his Kleegr: what was shown in the business before this one is nobody's "them". */
  private here(ids: string[]): number { const l = new Set(ids); if (!l.size) return 0; const all = new Set(Object.values(this.host.store() as unknown as Record<string, unknown>).flatMap((x) => (Array.isArray(x) ? x.map((y: { id?: string }) => y?.id) : []))); this.host.store().lists.forEach((x) => x.rows.forEach((r) => all.add(r.id))); return [...l].filter((x) => all.has(x)).length; }
  /** Something in his Kleegr is really called that: an email named "We come tomorrow". Or it's a tag of his, or stands like that in one of his lists: "nobody asked yet". */
  private called(words: string, whole = false): boolean { const w = words.toLowerCase().trim(), s = this.host.store() as unknown as Record<string, unknown>; return w.length > 3 && !whole && this.host.store().contacts.some((x) => x.tags.some((t) => t.toLowerCase() === w)) || w.length > 3 && !whole && this.host.store().lists.some((l) => l.rows.some((r) => Object.values(r.values ?? {}).some((v) => typeof v === 'string' && v.toLowerCase() === w))) || w.length > 3 && Object.values(s).some((l) => Array.isArray(l) && l.some((x: Record<string, unknown>) => x && typeof x === 'object' && ['name', 'title', 'subject', 'question', 'label', 'q'].some((k) => typeof x[k] === 'string' && (whole ? (x[k] as string).toLowerCase() === w : (x[k] as string).toLowerCase().includes(w))))); }
  private keep(x: { name: string; did: string; list: ReturnType<typeof changes>; path: string; args?: Args }) { this.missed = false; this.past.push({ ...x, path: this.host.path(), at: performance.now() }); if (this.past.length > 20) this.past.shift(); }
  /** What he did with his own finger can be taken back like an order: from the moment it goes down until the page has done it. What came in meanwhile by itself (somebody wrote) isn't his. */
  finger(root: Document | HTMLElement = document) {
    let before: ReturnType<typeof picture> | null = null, path = '', visitor: unknown, t: ReturnType<typeof setTimeout> | undefined; const h = this.host;
    const down = (e: Event) => { if (!e.isTrusted || this.busy || before) return; before = picture(h.store()); path = h.path(); visitor = h.store().visitor; }, up = (e: Event) => { if (!e.isTrusted || !before) return; clearTimeout(t); t = setTimeout(() => { const was = before!; before = null; if (this.busy || h.store().visitor !== visitor) return; const list = own(changes(was, h.store())); if (list.length) this.keep({ name: 'finger', did: told(list, h.store()), list, path }); }, 260); };
    root.addEventListener('pointerdown', down, true); root.addEventListener('pointerup', up, true); root.addEventListener('pointercancel', up, true); return () => { clearTimeout(t); root.removeEventListener('pointerdown', down, true); root.removeEventListener('pointerup', up, true); root.removeEventListener('pointercancel', up, true); };
  }
  /** "No, Malky": the order was for the right thing and the wrong one. It goes back, and the same is done for the one he means. undefined = that's not what he said. */
  async renames(words: string, signal: AbortSignal, still?: () => boolean): Promise<Result | undefined> {
    const s = this.host.store(), at = performance.now(), l = this.past[this.past.length - 1], o = this.opened, looks = !!o && (!l || o.at > l.at) && at - o.at < 60_000, of = looks ? o : l && at - l.at < 90_000 ? l : undefined; if (!of?.args) return undefined;
    const n = renamed(words, of.name, of.args, s.contacts, s.users); if (!n) return undefined; const again: { name: string; args: Args }[] = [];
    // he was put in first, and then he got his appointment: both go back
    if (looks) again.push({ name: of.name, args: of.args }); else for (let x = this.past[this.past.length - 1]; x?.args && again.length < 4 && at - x.at < 120_000 && Object.values(x.args).some((v) => typeof v === 'string' && v.toLowerCase().includes(n.was.toLowerCase())); x = this.past[this.past.length - 1]) { again.unshift({ name: x.name, args: x.args }); this.back(); }
    if (!again.length) return undefined; const did: string[] = []; for (const x of again) { const r = await this.run(x.name, swap(x.args, n), signal, still); if (!r.ok) return { ...r, say: r.say && `It isn't for ${n.was} any more. ${r.say}` }; did.push(r.did); }
    return { ok: true, name: of.name, looks, say: '', did: `${looks ? '' : `Not ${n.was}, ${n.now}. `}${did.join('. ')}` };
  }
  /** Something of its own done at once (src/mind/tools/do.ts): it stands in the row like an order, so "take that back" takes it back too. Whatever goes wrong halfway leaves nothing behind. */
  atOnce<T>(name: string, f: (s: ReturnType<Host['store']>) => T, did: (x: T) => string): T {
    const before = picture(this.host.store()), path = this.host.path(); try { const x = f(this.host.store()), list = changes(before, this.host.store()); if (list.length) this.keep({ name, did: did(x), list, path }); this.made = performance.now(); return x; } catch (e) { const p = changes(before, this.host.store()); if (p.length) this.host.patch(undo(p, this.host.store())); throw e; }
  }
  back(): Result {
    const l = this.past.pop(); if (!l) return { ok: false, name: 'take.back', did: '', say: "There's nothing to take back.", looks: false };
    const by = l.name === 'finger' ? wasBack(l.list, this.host.store()) : ''; this.host.patch(undo(l.list, this.host.store())); if (by) return { ok: true, name: 'take.back', did: `taken back. ${by}`, say: '', looks: false }; built.back(l.list); plan.back(l.list); return { ok: true, name: 'take.back', did: `taken back. It all stands the way it was before "${l.did.split(/(?<=\D)\.\s/)[0].replace(/\.$/, '')}"`, say: '', looks: false };
  }
  /** What he ordered, when it's plain enough to be done at once, without the brain (tools/order.ts). */
  order(words_: string): Order[] | undefined { if (WANTS.test(words_) || SHUT.test(words_)) return undefined; const words = byWay(words_), o = orderOf(words, this.ctx(new AbortController().signal, { before: {}, stop: false, had: false }), { path: this.host.path() }); for (const x of o ?? []) if (x.name === 'message.send' && x.args.words && x.args.who && !/^(?:everybody|everyone|all)\b/i.test(String(x.args.who))) x.args.words = toYou(String(x.args.words)); for (const x of o ?? []) if (/^(?:estimate|invoice)\.make$/.test(x.name) && !x.args.amount && /^\$?[\d,.]+k?$/.test(String(x.args.what ?? ''))) { x.args.amount = String(x.args.what).replace(/^\$/, ''); x.args.what = 'The work'; } /* "Send him a price, 14000" */ return o?.every((x) => this.has(x.name)) ? o : undefined; }
  /** Goes there once more and circles it. Nothing is done twice, nobody gets the same text again. */
  async again(): Promise<boolean> { const l = this.last; if (!l || this.busy) return false; await this.open(l.path); return l.point ? Hand.ring(l.point) : true; }
  forget() { forgetThem(); this.opened = undefined; this.past = []; this.last = undefined; this.missed = false; }
  has(name: string) { return name === 'take.back' || this.commands.has(name); }
  /** The AI sometimes says a command's name a little wrong ("undo", "deal_move", "move.deal"). What's surely meant, or undefined: that one doesn't exist, and nothing about it may be said as done. */
  real(name: string): string | undefined {
    if (this.has(name)) return name; const p = name.toLowerCase().split(/[^a-z]+/).filter(Boolean), flat = p.join('.');
    if (/^(undo|revert|(go|put|bring|take|step)(\.(it|that|them|this|all|one))*\.back)(\.(it|that|all|last|move|order|everything))*$/.test(flat)) return 'take.back';
    const key = (n: string[]) => [...n].sort().join('.'), same = [...this.commands.keys()].filter((k) => key(k.toLowerCase().split(/[^a-z]+/).filter(Boolean)) === key(p)); return same.length === 1 ? same[0] : undefined;
  }
  /** For the AI alone: that command isn't there, and these come nearest. */
  near(name: string): string {
    const p = name.toLowerCase().split(/[^a-z]+/).filter((x) => x.length > 2), n = (k: string) => k.split(/[^a-z]+/).filter((x) => p.some((y) => x.startsWith(y.slice(0, 5)) || y.startsWith(x))).length;
    const l = [...this.commands.keys()].map((k) => [k, n(k)] as const).filter((x) => x[1]).sort((x, y) => y[1] - x[1]).slice(0, 8).map((x) => x[0]); return `there is no command "${name}"${l.length ? `. The nearest ones: ${l.join(', ')}` : ', take one out of COMMANDS'}`;
  }
}
