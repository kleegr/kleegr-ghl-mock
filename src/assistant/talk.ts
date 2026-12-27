import { question } from './mean';
import { Ear } from './ear';
import { ask, Brain, type AskFail } from './brain';
import { asking, whatIf } from './asks';
import { framed } from '@/frame/parts';
import { offerOf, pageOf, pointed } from './about';
import { howOf, pageFor } from './soon';
import { kindLine, kindOf, thinks, SWITCH } from './kind';
import { madeHere, nobodysYet } from '@/store/mine';
import { count, learnsSize } from './size';
import { num } from './num';
import { canAsk, Hands } from './ask/head';
import { changes, picture } from './back';
import { Hand, see, unring } from './hand';
import { goOn, hisDoing } from './his';
import { cards } from './cards';
import { blank, brief, clean, honest, listing, never, now, read, tell, type Line as Row, type Memory } from './mind';
import { knows } from './knows';
import { place } from './hands/screen';
import { Biz } from './hands/business';
import { forgetPeople } from './hands/people';
import { forgetClose } from './hands/close';
import { door } from '@/data/industries/made/link';
import { offersNow, openTrade, tradeNow, tradeOf, nowView } from './ready';
import { HOME_PLAN } from '@/data/business';
import { nowIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';
import { stopFit } from './fit';
import { Work } from './work';
import { MANY } from '@/tools/say';
import { watch } from '@/booth/away';
import type { Line } from './line';
import type { Command, Host } from './types';

/* The conversation. The voice listens and talks by itself, he may cut in, jump, correct, go quiet. When something has to happen it hands over: the working brain reads the talk, its lines are carried out on the screen one after the other, and what stands there afterwards goes back to the voice. So "it's booked" is only ever told to it after it is. */
export type State = 'rest' | 'listening' | 'hearing' | 'thinking' | 'talking';
export interface View { state: State; heard: string; line: string; doing: string; ears: boolean; note: string; hand: boolean; /** the line is closed, the talk is still there */ paused: boolean; /** he's on the phone with somebody, and our own voice is out of the line */ call: string; /** he plays his own customer: whose phone AI he talks to */ guest: string; /** listens only while a finger holds the button */ loud: boolean; /** the internet is away: it says so calmly and looks again by itself */ away: boolean; /** an answer that came without the internet */ got: string }
/** Somebody who leads the talk: one visit from the empty screen to the free demo (src/visit). It says what comes next and hears first; what isn't meant for it goes on as always. */
export interface Lead {
  readonly on: boolean; /** Which business he plainly says is his, and whether that's all he said. */ hisTrade?(words: string): { key: string; all: boolean; ask?: string } | undefined; /** Plain, and only to be seen or known: it happens, and the one sentence about it comes back. */ quick?(words: string): (() => Promise<string>) | undefined; /** The same, and nothing of his can change by it: so it may happen before anybody handed it over. */ looks?(words: string): (() => Promise<string>) | undefined; /** What bothers him, by its place in his Kleegr (shows.need): it's shown, and the one sentence about it comes back. */ brings?(place: string, words: string, says: string): Promise<string>; /** Did he really say that he does that? */ mayFit?(): boolean; /** Who "him" and "it" are, by id. */ means?(): (string | undefined)[]; /** Where it stands by somebody, in one sentence. */ stands?(who: string): string; /** The gate (visit/gate.ts): is every word of his in that order? */ sure?(words: string, l: { name: string; args: Record<string, unknown> }[]): boolean; /** His words with "her" and "it" by their name: "send her the bill" is Angela Romano's. */ byName?(words: string): string; heard(all: string, /** a new line of his, not more of the last one */ anew?: boolean): void; spoken(t: string): void; /** true = it has it. false = the thinking part gets it, with all its hands */ hand(id: string, words: string): boolean; /** what he said since his last answer */ readonly last: string; /** what the thinking part has to know: what stands open, what he doesn't want */ about(/** the voice leads the talk by itself */ chats?: boolean): string; /** he wants something: whatever was going on by itself stops */ yields(): void; /** she says this, word for word */ tell(t: string, id: string | null): void; /** this really happened on the screen, she says so in her own few words */ did(t: string, id: string | null): void; /** one question, and what happens after his yes */ offer(q: string, yes: string, run: () => Promise<void>): void; /** one that stands ready for his business. false = there's none by that name */ ready(key: string): boolean; /** his words were the answer to what she asked */ pick(say: string): void; /** every piece that can come onto the empty screen, for the list of what can be done */ pieces(): string; /** a word before what he ordered comes, when the thinking part had none */ before(name: string, args: Record<string, unknown>): void; /** all of it is done or said */ settled(open: boolean, /** did she say anything to it */ said?: boolean): void; /** what the voice says first when he pressed the ball and said nothing yet, '' = it waits */ hello(): string;
  /** his finger is on Kleegr, or it's off again */ touched(on: boolean): void; /** the line is open: what the voice is told first */ opened(): string; /** what came of the sign up */ booked(ok: boolean): void; fresh(): void;
}
export interface Options { trade?: (does: string) => string | undefined; fresh: () => void; log?: (what: string, data?: unknown) => void; /** what played on the screen by itself until he came, '' when nothing did */ seen?: () => string; /** does our server answer? Then the internet is only slow, not away */ there?: () => Promise<boolean> }

/** What stands on the card when the voice can't be reached. The only ready sentences in here. */
/** What couldn't be done, for somebody who gets asked nothing: the first true sentence of it, without the question behind it. */
const plainNo = (say: string): string => { const s = say.split(/(?<=[.!?])\s+/).map((y) => y.trim()).find((y) => y && !/\?$/.test(y) && !/[{}"]|\b(?:command|field|record|args?)\b/i.test(y)) ?? ''; return s && s.split(' ').length < 14 ? s : "That one I can't do here. Say it another way."; };
/** Commands that take something away from him. */
const TAKES = /^(?!canvas|turn|take)[a-z]+\.(?:delete|lost|cancel|take|remove|void|refund|stop|take-down|move-day|merge|drop)$|^screen\.do$/;
const TALE = /^\W*(?:(?:and|so|but|nu|oy|listen)[, ]+)*(?:i|we|he|she|they|my \w+) (?:just |once |always |even |really )*(?:lost|had|paid|sold|told|gave|sent|took|broke|quit|made|left|forgot|missed|lose|losing|used to|didn'?t|never)\b(?!.*\b(?:put it|mark it|so (?:move|text|call|send|make|cancel|put))\b)/i;
const WHY: Record<string, string> = { mic: 'The microphone is closed. Allow it, then press again.', off: "The voice isn't on right now. Everything here works by hand.", device: 'No voice on this device yet. Everything here works by hand.', day: "That's all the talking for today. Everything here works by hand.", money: "The voice isn't on right now. Everything here works by hand.", voice: "The voice didn't come. Press once more.", net: 'The line is slow. Press once more.' };
/** Nobody talks and nobody presses: after this the line closes, and after the second one the next person can come. */
const QUIET = 40_000, LEFT = 100_000; // at the booth the show asks "Still there?" after a minute and starts over (src/show), this one is only behind it

/** He tells what goes wrong by him. */
/** He said yes to what she offered, and it's done. What to do then stands with the instructions, on the server. */
const THEN = 'HE SAID YES TO YOUR OFFER, and it is done (the last [screen] line).';
const TROUBLE = /\b(nobody|no one|never|forgets?|forgot|miss(es|ed)?|late|cancels?|cancell?ed|lost|loses?|chas(e|ing)|headache|problem|trouble|mess|doesn't|don't (come|call|pay|answer|know|show)|can't|waits?|waiting|no idea|at night|all day|drives? me)\b/i;
const CASE = 'He just told what goes wrong by him, and nothing moved on the screen. Make that very case happen now, with people who stand there and with a command that only his trade has, if there is one (the last ones in the list). The business itself is there already: never business.fit. Is it only a remark? Then NOTHING.';
/** The same business once more, in his words from before. */
/** It stands there for him already: a visit fills it in the same second he says what he does, and the thinking part only finds out later (his talk of Dec 25, 3:33 PM: all of it was built a second time). */
const his_ = (does: string) => { const k = nowIndustry()?.key; return !!k && useStore.getState().plan !== HOME_PLAN && tradeOf(does)?.key === k; };
const sameBiz = (a: string, b: string) => { const bag = (t: string) => new Set(t.toLowerCase().match(/[a-z]{4,}/g) ?? []), x = [...bag(a)], y = bag(b); return !!x.length && !!y.size && x.filter((w) => y.has(w)).length / x.length >= 0.6; };
/** Commands that only one trade has, by the first part of their name. */
const OWN: Record<string, string> = { shift: 'shifts', house: 'phases' };
/** They show a place or go on beside the talk, so there's nothing to report as done. */
/** He says go. */
/** "Forty-two thousand five hundred instead of thirty-eight": both are thousands. "Forty instead of thirty-eight" too, when 38,000 is what stands there. */
const thousands = (a: number | undefined, b: number | undefined, known: string): [number | undefined, number | undefined] => { if (!a || !b) return [a, b]; const k = (n: number) => n * 1000, near = (x: number, y: number) => x / y > 0.2 && x / y < 5; if (a >= 1000 && b < 1000 && near(k(b), a)) return [a, k(b)]; if (b >= 1000 && a < 1000 && near(k(a), b)) return [k(a), b]; if (a < 1000 && b < 1000 && (known.match(/\d[\d,]*\d/g) ?? []).some((x) => { const n = Number(x.replace(/,/g, '')); return n >= 5000 && Math.abs(n - k(b)) <= k(b) * 0.03; })) return [k(a), k(b)]; return [a, b]; };
/** One order, however the AI wrote it. */
const keyOf = (name: string, args: Record<string, unknown>) => `${name} ${Object.values(args).map((v) => (v && typeof v === 'object' ? JSON.stringify(v) /* two rules with other boxes are two things */ : String(v)).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()).sort().join('|')}`;
/** They only open a page: her sentence comes when it stands there. */
const OPENS = new Set(['screen.open', 'canvas.show', 'canvas.whole']);
const DONE = /\b(back|done|moved|sent|gone|added|changed|fixed|deleted|paid|booked|signed|there (they|it|you)|all set|ready)\b/i, CALLIT = /you call|call your own|what your customers hear/i, TELLS = /\b(tell|told|hear|hears|heard|know|knows|text|texts|send|message|ask|asks|asking)\b/i, WISH = /\b(let me|let's|i want|i'd like|i'll|can i|could i|may i|how does (it|he|she) (sound|talk)|talk (to|with) (it|him|her)|hear (it|him|her|what)|call (it|my|our|the) ?(own )?(business|office|shop|store|number)?|try)\b/i;
/** He changes his mind while he talks: that wants thinking about. */
const NOTYET = /\b(no,? wait|wait|hold on|never ?mind|forget it|actually|instead|i mean|not yet|don'?t)\b|\?\s*$/i;
/** An offer goes out only on a yes that is nothing but a yes. "OK that is nice, now build mine" sent a customer a price (WORDS, Dec 27), "Show me my calendar" would have too. */
const YESSES = new Set("ok okay yes yeah yep yup ya sure alright absolutely definitely exactly please go".split(' ')), BESIDE = new Set("and now then it that thanks thank you nu um uh well so right good great to her him them do send ahead for all of course why not sounds show me i want let's see the price message text bill invoice estimate one".split(' ')), ALONE = /^(?:(?:please )?(?:do|send) (?:it|that)(?: now| please)?|why not|of course|sounds good|all right|let's (?:go|do it|do that|see(?: it)?)|i do|show me|go (?:ahead|for it))$/;
export const onlyYes = (w: string): boolean => { const t = w.toLowerCase().replace(/[\u2019`]/g, "'").replace(/[^a-z' ]+/g, ' ').replace(/\s+/g, ' ').trim(), l = t.split(' '); return ALONE.test(t) || (l.length < 8 && l.some((x) => YESSES.has(x)) && l.every((x) => YESSES.has(x) || BESIDE.has(x)) && !/\bnot\b(?<!why not)/.test(t)); };
const YES = /^(ok(ay)?|yes|yeah|yep|sure|alright|go( ahead| for it)?|please|show me|let'?s (see|go)|do (it|that))\b/i;
/** Are these nearly the visitor's own words? */
const same = (a = '', b = '') => { const w = (t: string) => t.toLowerCase().replace(/[^a-z ]/g, ' ').split(/\s+/).filter((x) => x.length > 2), x = w(a), y = new Set(w(b)); return x.length > 3 && x.filter((t) => y.has(t)).length / x.length > 0.7; };
const PEOPLE = /\b(?:people|guys|men|workers|employees|girls|drivers|nurses|agents|of us|team of|staff|just me|alone|brothers?|partners?)\b/i;
/** What stays there after it was made, so that his next sentence can change it. */ const MAKES_ = /^(?:automation\.(?:write|make|step|set)|part\.(?:make|change)|report\.make|staff\.may|team\.sees|phone\.\w+|transfer\.add|lead\.to|agent\.\w+|ai\.\w+|form\.\w+|page\.\w+|calendar\.(?:make|hours|limits)|paper\.\w+)$/;
const FREE = new Set(['shows.need', 'business.fit', 'screen.open', 'screen.point', 'screen.size']);
/** Sounds as if it had been done, and as if it's about to be. */
const DID = /\b(i|i've|i have|she's|he's|it's|they're|you're|is|are|got)( just| all| already)? (booked|sent|moved|changed|added|deleted|switched|cancell?ed|reminded|scheduled|put (him|her|it|them)|in for|down for|on for)\b|^(done|booked|sent|all set)\b/i;
const PLAN = /\b(let me (put|send|move|book|show|open|change|add|make|take|pull|write|check|see|get|set)|i'm (putting|sending|moving|booking|opening|changing|adding|making|taking|pulling|writing|setting)|i'll (put|send|move|book|show|open|change|add|make|take|pull|write|check|get|set)|here's (your|the) \w+)\b/i;
/** He wants it for himself. */
const WANTS = /\b(how (do|can|would) (i|we) (get|sign ?up|start with|buy|join|get started)|what do (i|we) (need|have) to do( to get| to start| now|\s*[?.]|$)|where (do|can) i sign|sign me up|i('d| would)? (want|like|love) to (sign up|get this|get it|buy (it|this)|have this|start with this|book (a|the|my) (free )?demo)|(book|get) me (a|the) (free )?demo|i want (a|the) (free )?demo|i want this for my)\b/i;
const FORM = '/free-demo';
const pause = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

interface Job { text: string; name: string; key: string; state: 'waits' | 'runs' | 'over'; dropped: boolean }
interface Turn { id: string; ctl: AbortController; born: number; begun: boolean; over: boolean; jobs: Job[]; /** lines that wait for their turn */ queue: Row[]; /** he said no to something in it */ cut: boolean; /** the question that's being looked up */ asks?: string; /** his finger stopped it */ taken?: boolean }
/** His turn on the screen, from the first touch until his finger rests. */
interface His { at: number; last: number; before: ReturnType<typeof picture>; path: string; left: string[]; pressed: string[]; broke: boolean }

export class Talk {
  view: View = { state: 'rest', heard: '', line: '', doing: '', ears: false, note: '', hand: false, paused: false, loud: false, call: '', guest: '', away: false, got: '' };
  memory: Memory = blank(); work: Work; line: Line; private turns: Turn[] = []; private host: Host; private o: Options; private all: Command[]; private lists = new Map<string, string>();
  /** The hands for the brain, without those of another trade: a shorter list is a faster answer. */
  private get list(): string { const v = nowView(), led = this.leads, k = `${v || '-'}${led ? ' led' : ''}`, all = led ? this.all.filter((c) => c.name !== 'canvas.ask') : this.all; if (!this.lists.has(k)) this.lists.set(k, [MANY, led?.pieces() ?? '', listing(this.all.filter((c) => OWN[c.name.split('.')[0]] === v)), listing(all.filter((c) => !OWN[c.name.split('.')[0]]))].filter(Boolean).join('\n')); return this.lists.get(k)!; }

  /** Who leads this visit, if anybody does. */ lead: Lead | null = null; /** The voice leads the talk by itself (him.ts): the page only lends it the gate, and what "her" and "it" mean. */ chats = false; /** Whoever leads in place of the voice, or nobody. */ get leads(): Lead | null { return !this.chats && this.lead?.on ? this.lead : null; } private get led() { return !!this.leads; } private get wise(): Lead | null { return this.leads ?? (this.chats ? this.lead : null); }
  /** Is something being done or thought about that he asked for? */ get thinks() { return this.turns.some((x) => !x.over); }
  /** His business stands, and nobody says a word about it: whoever leads does. */
  /** He pressed his business, and it stands there: the head knows it like one he said. */
  knows(does: string, name = '') { stopFit(); this.memory.does = does; this.memory.notes = []; this.memory.biz = name; this.memory.turns.push({ who: 'screen', text: `done: the whole system is his business now: ${does} (he pressed it)` }); }
  be(trade: string) { stopFit(); const t = openTrade(trade, ''); Object.assign(Biz, { name: t ? door.name(t.key) : '', does: t?.label ?? trade, notes: [], made: true }); this.memory.does = Biz.does; this.memory.turns.push({ who: 'screen', text: `done: the whole system is his business now: ${Biz.does}` }); }
  /** Nobody leads in this business yet: the voice does it alone, as before. */
  free(trade: string) { if (this.line.on) this.line.rule(`The page doesn't lead any more: from now on you lead. "${trade}" is his business, and the whole system is his now. Half a sentence about that, and then ask what bothers him most in his week. Two short sentences, no offer yet.${offersNow() ? `\n${offersNow()}` : ''}`); }
  /** The line of whoever picks up, for tests. */ phone: Line | null = null;
  /** Something on top of the page that's over once the next thing happens. */ before?: (command: string) => void;
  private subs = new Set<() => void>(); private t: Record<string, ReturnType<typeof setTimeout>> = {}; private run = 0; private lastDone = -1e9; private asked = 0; /** he was asked whether he wants to call his own business, and hasn't answered yet */ private offered = -1e9; /** when the last thing couldn't be done and he was asked about it */ private lastBad = -1e9; private lastHe = 0; private lastYou = 0; /** his last piece began a new line in the talk */ private anew = false; private sentence = ''; private just = new Map<string, number>(); private lastAsk = -1e9; private opening = false; private seen = '';

  constructor(host: Host, commands: Command[], line: Line, o: Options) {
    this.host = host; this.o = o; this.line = line; this.all = commands; this.work = new Work(host, commands); Biz.open = () => !this.work.busy;
    Biz.onFit = (ok) => { if (!ok || !this.line.on) return; this.line.know(`The whole system is his business now: his services, steps, jobs and customers' messages. ${offersNow() || brief(this.host.store())}`); };
  }
  subscribe = (f: () => void) => { this.subs.add(f); return () => { this.subs.delete(f); }; };
  get = () => this.view;
  private set(p: Partial<View>) { this.view = { ...this.view, ...p }; this.subs.forEach((f) => f()); }
  private after(name: string, ms: number, f: () => void) { clearTimeout(this.t[name]); this.t[name] = setTimeout(f, ms); }
  private stopTimer(...n: string[]) { n.forEach((x) => clearTimeout(this.t[x])); }

  // ── the voice leads the talk by itself (him.ts, demo-system/TALK.md) ──
  /** The line broke off by itself. */ dropped: (why: string) => void = () => undefined; /** What he may want next, the thinking part's own guess: the small prompts. */ next_: { at: number; asks: string[] } = { at: -1e9, asks: [] }; /** One of the small prompts, word for word: which place of his Kleegr it means. */ prompt: (words: string) => string = () => '';
  /** For him.ts: when somebody spoke last, when something happened last, and whether anything is going on. */
  get times() { return { he: this.lastHe, you: this.lastYou, did: Math.max(0, this.lastDone), finger: Math.max(0, this.fingered), busy: !!this.his || this.work.busy || this.turns.some((x) => !x.over) }; }
  /** The page is quiet and says why: nothing is asked of him. */ notes_(note: string) { this.set({ note }); }
  /** Opens the line for a talk that the voice leads. `said`: the hello he heard already, out of a sound. `back`: it broke off, or a new one takes over in the middle. '' = it's open. */
  async opens(o: { said?: string; back?: boolean; sleeps?: boolean } = {}): Promise<string> {
    this.told.clear();
    if (this.view.call || this.opening) return 'busy'; if (this.line.on) return ''; this.opening = true; const my = ++this.run; this.stopTimer('left'); this.set({ state: 'thinking', note: '', paused: false });
    const l = this.memory.turns, old = l.slice(-50).map((t) => ({ role: t.who === 'he' ? 'user' as const : t.who === 'you' ? 'assistant' as const : 'developer' as const, content: `${t.who === 'screen' ? '[screen] ' : ''}${t.text}`.slice(0, 590) })), now_ = o.said ? 'You said that hello out loud just now, and somebody stands in front of you. Not another word until he answers.' : o.back ? 'The line was gone for a second. Never mention it. Go right on from the last words: did he say something that has no answer yet, then answer it now, else wait for him.' : l.some((t) => t.who === 'he') ? 'He talks to you again now. Answer his last words right away.' : 'Somebody stands in front of you now. Speak first: say your hello and ask what he does, in one breath, at most ten words. Then wait for him.';
    if (o.said) { l.push({ who: 'you', text: o.said }); old.push({ role: 'assistant', content: o.said }); }
    const why = await this.line.open([...old, { role: 'developer', content: `[page] ${now_}` }], { heard: (t) => this.heard(t), spoken: (t) => this.spoken(t), hand: (id) => void this.hand(id), gone: (w) => this.gone(w) }, undefined, false, { him: true, sleeps: !!o.sleeps }).catch(() => 'voice'); this.opening = false;
    if (my !== this.run) { if (!why) void this.line.close(); return 'gone'; } if (why) { this.o.log?.('no line', why); this.set({ state: 'rest', ears: false }); return why; } this.after('warm', 700, () => { this.work.order('Show me my calendar'); pageFor('How do I send a text to everybody?'); }); /* the first look-up of the day takes longer: not while somebody waits */
    this.set({ state: 'listening', ears: !this.line.paper, loud: Ear.loud, note: '', away: false, got: '' }); if (this.view.loud) this.line.mic(false); this.lastHe = 0; this.lastYou = o.said ? performance.now() : 0; this.seen = this.where();
    this.line.know(`[screen] ${this.memory.does && offersNow() ? offersNow() : brief(this.host.store())}\nOpen now: ${this.seen.slice(0, 300)}`); return '';
  }
  /** A line lasts ten minutes, a talk as long as he wants: between two sentences a new one takes over. */
  async renews(): Promise<string> { this.run++; this.halt(); await this.line.close(); return this.opens({ back: true }); }
  /** All of Kleegr is his business, this second. false = it stood there already. */
  becomes(key: string): boolean { if (nowIndustry()?.key === key && tradeOf(this.memory.does)?.key === key) return false; this.be(key); this.becameAt = this.lastDone = performance.now(); this.over.clear(); this.brought.clear(); this.told.clear(); this.next_ = { at: -1e9, asks: [] }; if (this.line.on) this.line.know(`[screen] Kleegr above you turned into his business this second. ${offersNow()}`); this.set({}); return true; } private becameAt = -1e9; private tradeSaid: { words: string; b: { key: string; all: boolean; ask?: string } } | null = null;
  /** What's plain happens at once: his business, and an order that the voice didn't hand over. */
  private catches(all: string) {
    this.after('learns', 240, () => this.learns(all.slice(-400)));
    this.after('biz', 520, () => { const b = this.lead?.hisTrade?.(all); if (b) { this.tradeSaid = { words: all.trim(), b }; this.becomes(b.key); } });
    this.after('soon', 280, () => void this.soon(all));
    this.after('net', 1600, () => { if (!this.line.on || this.line.paper || this.line.sleeps || this.his || this.turns.some((x) => !x.over) || this.lastAsk > this.lastHe - 1500 || Math.max(this.lastDone, this.asked) > this.lastHe) return; const k = kindOf(all, !!this.fresh_()); if (!k.wish && !k.habit && !k.right && !k.adds && !k.news && !(this.fresh_() && SWITCH.test(all.trim()))) return; this.o.log?.('nobody handed it over', all); this.selfed = { words: all.trim(), at: performance.now() }; void this.hand('', '', false, false, true); }); /* "got it" and nothing happens is worse than a no */
    this.after('peek', 1700, () => { if (this.turns.some((x) => !x.over) || Math.max(this.lastDone, this.asked) > this.lastHe) return; const w = this.lead?.byName?.(all) ?? all, l = this.work.order(w); if (l && this.lead?.sure?.(w, l)) { this.o.log?.('nobody handed it over', all); void this.hand('', '', false, false, true); } });
  }
  /** What he only wants to see stands there right after his last word (soon.ts). The voice hears that it's open, and when it hands the same thing over a second later, that's done already. */
  private async soon(all: string) {
    const words = all.trim(), free = () => this.line.on && !this.his && !this.view.call && !this.turns.some((x) => !x.over) && Math.max(this.lastDone, this.asked) <= this.lastHe; if (!free() || this.host.path() === FORM || (NOTYET.test(words.slice(-60)) && !/\?\s*$/.test(words)) || this.soon_?.words === words) return;
    const w = this.lead?.byName?.(words) ?? words, l_ = this.work.order(w), l = l_?.length && (this.lead?.sure?.(w, l_) ?? true) ? l_ : undefined, f = l_ ? undefined : this.lead?.looks?.(words); if (l && !l.every((x) => OPENS.has(x.name))) return; /* that's an order, it changes something */
    const how = l || f ? undefined : pageFor(words), before = this.host.path(), my = this.run, live = () => my === this.run && !this.his; if (!l && !f && (!how || how.split('?')[0] === before)) return;
    const s = (this.soon_ = { words, at: performance.now(), whole: !how, line: '' }); let ok = true;
    if (l) for (const x of l) { this.just.set(keyOf(x.name, x.args), performance.now()); ok &&= (await this.work.run(x.name, x.args, new AbortController().signal, live)).ok; } else if (f) s.line = await f().catch(() => { ok = false; return ''; }); else ok = (await this.work.run('screen.open', { where: how }, new AbortController().signal, live)).ok;
    if (!ok || !live()) { if (this.soon_ === s) this.soon_ = undefined; return; } if (s.whole) this.lastDone = performance.now(); this.shown = performance.now();
    const at = this.where(); this.seen = at; this.o.log?.('he sees it already', { words, at: this.host.path(), ms: Math.round(performance.now() - this.lastHe) }); this.memory.turns.push({ who: 'screen', text: `shown: ${s.line || at.split('\n')[0]}` }); this.line.know(`[screen] ${s.whole ? 'What he just asked to see is open above you already' : 'The page his question is about is open above you now'}: ${s.line || at.slice(0, 220)}`);
  } private soon_?: { words: string; at: number; /** It's all he wanted, nothing is left to do. */ whole: boolean; line: string };
  /** While he still speaks, the voice gets what Kleegr really can about just that, so it answers at once and right. Every card once in a talk. */ private told = new Set<string>();
  private mine() { return [...this.memory.turns].reverse().find((x) => x.who === 'you')?.text.slice(-300) ?? ''; }
  private learns(all: string) { for (const c of cards.hears(all, this.mine())) { if (this.told.has(c.id)) continue; this.told.add(c.id); this.line.know(`[facts] In case he asks about it. True today, limits too, say no more than what stands here:\n${c.text}`); } }
  /** The page handed this over by itself, the voice came a moment later with the same. */ private selfed: { words: string; at: number } | null = null;
  /** What was built for him last, in the system's own words, and how many times he had spoken by then: "Wednesday too" changes that one. */ private built: { name: string; did: string; n: number } | null = null;
  private spokeN() { return this.memory.turns.reduce((n, x) => n + (x.who === 'he' ? 1 : 0), 0); }
  /** Still what they're at? Three sentences long. */ private fresh_() { if (this.built?.name === 'shows.need') { const w = [...this.memory.turns].reverse().find((x) => x.who === 'he')?.text ?? ''; if (this.spokeN() - this.built.n > 1 || w.trim().split(/\s+/).length < 3 || !/\b(?:before|after|again|also|too|instead|not|only|every|at night|days?|hours?|weeks?|on whats ?app|by (?:text|email))\b/i.test(w)) return ''; } /* a scene he saw: only when he plainly wants something different in it */ return this.built && this.spokeN() - this.built.n < 4 ? `${this.built.name}: ${this.built.did.slice(0, 2400)}` : ''; }
  /** What he was shown already, by its place. */ brought = new Set<string>();
  /** Like the work's own run. Only what bothers him goes its own way: that place does orders by itself, and one order can't wait for another inside of it. */
  private async runs(name: string, args: Record<string, unknown>, signal: AbortSignal, may?: () => boolean): ReturnType<Work['run']> {
    if (!this.chats || name !== 'shows.need' || !this.lead?.brings) return this.work.run(name, args, signal, may); if (may && !may()) return { ok: false, name: 'dropped', did: '', say: '', looks: true }; const what = String(args.what ?? '').trim().toLowerCase(); this.brought.add(what);
    const line = await Promise.race([this.lead.brings(what, String(args.words ?? ''), String(args.says ?? '')).catch(() => ''), pause(14_000).then(() => '')]); return { ok: true, name, did: line || this.where().split('\n')[0], say: '', looks: true };
  }
  /** Nobody says anything, and he still stands there: something of his trade happens in front of him. */
  shows_() { void this.hand('', this.memory.does ? 'He stands there and says nothing. Show him ONE thing on the screen now that hurts in his trade and that he hasn\'t seen yet, best with show.how or with somebody who calls or writes in. Never something that stands under done.' : 'He stands there and says nothing, and nobody knows his business. Show him ONE thing on the screen that every owner knows: a call that nobody picked up, answered by itself.', false); }
  private about_() { return [this.lead?.about(true) ?? '', this.line.paper ? 'NOBODY HEARS A VOICE RIGHT NOW. He reads you, and he writes or presses. There is no voice that says something for you: every answer needs a TELL, one or two short friendly sentences, also a hello, a price, a joke or a question about Kleegr. One question may stand at its end.' : 'The voice talks with him by itself. TELL is only for what it has to know from you to answer him.'].filter(Boolean).join('\n'); }

  /** Straight from his press: opens the line. After a pause it goes on where it was. */
  async start(after = '', trade = '', back = false): Promise<void> {
    if (this.view.call) return; if (this.opening || (this.line.on && this.view.state !== 'rest')) return; this.opening = true; const my = ++this.run, again = this.view.paused && this.memory.turns.length > 1; this.stopTimer('left');
    if (!again) { this.memory = blank(); nobodysYet(); } this.over.clear(); this.set({ state: 'thinking', line: again ? this.view.line : '', heard: '', note: '', paused: false, doing: again ? this.view.doing : '' });
    if (trade) { this.memory = blank(); this.over.clear(); this.memory.turns.push({ who: 'he', text: `${trade} (pressed on the screen)` }); const f = await this.work.run('business.fit', { does: trade }, new AbortController().signal); if (f.ok) { this.memory.does = Biz.does; this.memory.turns.push({ who: 'screen', text: `done: ${f.did}` }); } this.set({ heard: trade }); }
    if (this.view.away && !(await this.net.now())) { this.opening = false; if (my === this.run) this.lost(again || !!trade); return; } // nothing there yet: no waiting, and what he pressed is done
    this.after('slow', 4000, () => { if (this.opening) this.set({ note: 'One moment, the internet is slow here.' }); });
    const before = again && !trade ? this.memory.turns.slice(-40).map((t) => ({ role: t.who === 'he' ? 'user' as const : t.who === 'you' ? 'assistant' as const : 'developer' as const, content: t.text })) : [];
    const led = this.leads, first = led ? led.hello() : '', why = await this.line.open(first ? [{ role: 'developer', content: first }] : [], { heard: (t) => this.heard(t), spoken: (t) => this.spoken(t), hand: (id) => void this.hand(id), gone: (why) => this.gone(why) }, undefined, !!led).catch(() => 'voice'); this.opening = false; this.stopTimer('slow');
    if (my !== this.run) { if (!why) void this.line.close(); return; }
    if (why === 'net' && this.o.there && !(await this.o.there())) { this.lost(again || !!trade); return; }
    if (why) { this.o.log?.('no line', why); this.set({ state: 'rest', note: WHY[why] || WHY.voice, paused: again }); if (again) this.wait(); return; }
    this.set({ state: 'listening', ears: true, loud: Ear.loud, note: '', away: false, got: '' }); if (this.view.loud) this.line.mic(false); this.lastHe = this.lastYou = 0; if (led) { const w = led.opened(); if (w && !this.line.led) this.line.rule(w); this.after('last', Math.max(20, this.line.max - 40) * 1000, () => this.line.rule('Time is nearly up for this talk. Finish what you two are at in one or two sentences.')); this.after('max', this.line.max * 1000, () => this.rest()); this.alive(); return; } const old = before.map((b) => `${b.role === 'user' ? 'He' : b.role === 'assistant' ? 'You' : '[screen]'}: ${b.content.slice(0, 200)}`);
    this.line.rule(trade ? `He just pressed "${trade}" on the screen: that's his business, and the whole system turned into it in front of him this second. A hello in two words, half a sentence that this is his now, and then ask what bothers him most in his week. Two short sentences, no offer yet.` : after.startsWith('RULE.') ? after.slice(6) : after.startsWith('GUEST.') ? `${after.slice(7)}\nHe hung up. You're yourself again, the helper at the booth, not that phone AI. First words: "That was your phone AI." Then in half a sentence what it did for him while he talked, out of the lines above, and one short question that grows out of it. Don't greet him, and don't say the call over again.` : after ? `He just hung up the phone. ${after}\nSay one short remark about that call, in your own words, and what grows out of it. One or two short sentences. Don't greet him.` : back ? `The line was gone for a second. Don't mention it. The last words were:\n${old.slice(-4).join('\n')}\nGo right on from there, in one short sentence.` : again ? `He's back at the screen after a short break. The last words were:\n${old.slice(-5).join('\n')}\nGo on from there in one short sentence.` : `He just stepped up to the screen. You don't know him yet and you don't know his business. Your first words are "Hi! What do you do?" and nothing else, no word about what stands on the screen. Then you're quiet and wait for him, however long he takes: never guess his business, never a second question.`);
    // the older things come when it's already talking: told first, it would start with one of them
    const rest = () => { if (my !== this.run || !this.line.on) return; if (old.length) this.line.know(`Before that, all of it said and done already, so don't say it again:\n${old.slice(-24).join('\n').slice(-3500)}`); this.line.know(this.memory.does && offersNow() ? offersNow() : brief(this.host.store())); }; if (old.length) this.after('older', 2600, rest); else rest();
    this.after('last', Math.max(20, this.line.max - 40) * 1000, () => this.line.rule('Time is nearly up for this talk. Finish what you two are at in one or two sentences, and tell him kleegr.com/show if he wants his own.')); this.after('max', this.line.max * 1000, () => this.rest()); this.alive();
  }
  /** He pressed one of the businesses on top of the screen. The page turns right away, whatever goes on; in the middle of a talk the same voice goes on with it. '' = "Another business?", he wants to tell it. */
  async pick(trade: string): Promise<void> {
    if (!this.line.on && !this.opening && !this.view.call) { if (!trade) this.memory = blank(); this.over.clear(); this.set({ paused: false }); return this.start('', trade); }
    if (!trade) { if (this.line.on) this.line.rule('He pressed "Another business?" on the screen: his isn\'t one of those on top. Ask him in one short sentence what he does.'); return; }
    this.turns.forEach((x) => { x.over = true; x.jobs.forEach((j) => { j.dropped = true; }); x.ctl.abort(); }); this.turns = [];
    this.memory = blank(); this.over.clear(); this.memory.turns.push({ who: 'he', text: `${trade} (pressed on the screen)` }); this.set({ heard: trade, line: '', doing: '', note: '' });
    const f = await this.work.run('business.fit', { does: trade }, new AbortController().signal); if (!f.ok) return; this.memory.does = Biz.does; this.memory.turns.push({ who: 'screen', text: `done: ${f.did}` });
    for (let i = 0; i < 40 && this.opening; i++) await pause(150);
    if (this.line.on) this.line.rule(`He just pressed "${trade}" on the screen: forget the business before, the whole system turned into this one in front of him this second. Half a sentence that this is his now, and then ask what bothers him most in his week. Two short sentences, no offer yet.${offersNow() ? `\n${offersNow()}` : ''}`);
  }
  /** He typed it instead of saying it. */
  /** What he writes while nobody talks, for whoever leads by finger. true = it's taken care of. */ typed?: (words: string) => boolean;
  async type(t: string) { const s = clean(t, 700); if (!s) return; this.later = null; if (this.chats) { if (!this.line.on) return; this.stopTimer('peek', 'biz'); this.say2('he', `${/[.!?]$/.test(s) ? s : `${s}.`} `); this.anew = false; this.lastHe = performance.now(); this.set({ heard: s, state: 'hearing' }); if (this.line.paper) { this.think(); return; } this.line.rule(`He pressed or wrote this instead of saying it. Answer it right away as if he had said it: "${s}"`); this.catches(s); return; } if (!this.line.on && this.typed?.(s)) return; if (!this.line.on) { if (this.view.away) this.set({ got: '' }); await this.start(); if (!this.line.on) { if (await this.plainly(s)) return; if (this.view.away) await this.alone(s); return; } } this.alive(); this.say2('he', s); this.set({ heard: s }); this.line.rule(`He typed this to you, answer it as if he had said it: "${s}"`); this.peek(s); }

  /** Written while the internet is away: a question about his business is counted here on the screen. Everything else waits for it, and is asked by itself when it's back. */
  /** No voice there, or no internet: what he writes still gets done, when it's a plain order. */
  private async plainly(s: string): Promise<boolean> { const l = this.work.order(s); if (!l) return false; this.set({ heard: s, got: '' }); const did: string[] = []; for (const x of l) { const r = await this.work.run(x.name, x.args, new AbortController().signal); did.push(r.did || r.say); if (!r.ok) break; } const got = did.join('. '); this.set({ got, note: '' }); setTimeout(() => { if (this.view.got === got) this.set({ got: '', heard: '' }); }, 14_000); return true; }
  private async alone(s: string) { const q = asking(s) || asking(`show me ${s}`); this.later = { words: s, at: performance.now() }; if (!q || !canAsk()) return; const r = await this.work.run('ask.numbers', { question: q }, new AbortController().signal); if (!this.view.away || !r.ok || !r.did) return; this.set({ heard: s, got: r.did }); if (!/can't look up/.test(r.did)) this.later = null; }
  private later: { words: string; at: number } | null = null; /** does something of his still wait for the internet? */ get waits() { return !!this.later; }

  // What comes in: his words and its own, in pieces, often both at once.
  // What he says after something happened is a new line, so nobody takes it for a part of the old one.
  private say2(who: 'he' | 'you', raw: string) {
    const prev = [...this.memory.turns].reverse().find((x) => x.who === who)?.text ?? '', slow = performance.now() - (who === 'he' ? this.lastHe : this.lastYou) > 700, t = (/[.!?,\u2026\u2014]$/.test(prev) && /^[A-Z]/.test(raw)) || (slow && /\w$/.test(prev) && /^\w/.test(raw)) ? ` ${raw}` : raw; // two answers in a row come without a space between them
    const l = this.memory.turns, at = performance.now(), last = who === 'he' ? this.lastHe : this.lastYou; const end = l[l.length - 1]; let i = l.length - 1; while (i >= 0 && l[i].who === 'screen') i--;
    if (last && l[i]?.who === who && (at - last < 1100 || (at - last < 5000 && end === l[i] && !(who === 'he' && at - last > 2200 && /[.!?]\s*$/.test(l[i].text))))) l[i].text += t; else { let j = i; if (last && at - last < 900) { while (j >= 0 && l[j].who !== who) j--; if (j >= 0) l[j].text += t; } else j = -1; if (j < 0) { l.push({ who, text: t.trimStart() }); this.anew = who === 'he'; } }
    if (l.length > 160) l.splice(0, 40); if (who === 'he') this.lastHe = at; else this.lastYou = at; return [...l].reverse().find((x) => x.who === who)!.text;
  }
  private heard(t: string) {
    if (!t) return; if (this.his?.broke) { this.stopTimer('hush'); this.line.hush(false); this.his.broke = false; } this.stopTimer('quiet2'); this.alive(20_000); const all = this.say2('he', t); this.set({ heard: clean(all, 400).slice(-160), state: this.view.state === 'talking' ? 'talking' : 'hearing' });
    const w = this.turns[this.turns.length - 1]; if (w && !w.over && !w.begun) this.after('more', 220, () => { if (!w.over && !w.begun && !(w.asks && asking([...this.memory.turns].reverse().find((x) => x.who === 'he')?.text || '', this.asked > 0) === w.asks)) { w.ctl.abort(); w.over = true; void this.hand(w.id); } });      // he went on talking before anything had begun
    this.after('settle', 900, () => this.settle()); if (this.leads) { const anew = this.anew; this.anew = false; this.leads.heard(all, anew); return; } if (this.chats) this.catches(all); else this.after('peek', 260, () => this.peek(all));
    if (this.memory.does && all.trim().split(/\s+/).length > 4 && TROUBLE.test(all) && !asking(all) && !(this.chats && thinks(all, !!this.fresh_()))) this.after('trouble', 2200, () => { if (this.turns.some((x) => !x.over) || performance.now() - this.lastDone < 4000 || this.lastDone > this.lastHe || this.his) return; this.o.log?.('trouble, nothing shown'); void this.hand('', CASE, true); });
    this.after('alone', 2600, () => { if (!this.memory.does && !this.turns.some((x) => !x.over) && this.lastHe > this.lastDone && all.trim().split(/\s+/).length > 3) void this.hand('', 'The voice handed nothing over. Did he say what his business does? Then business.fit. Else NOTHING.', true); });
  }
  /** Everything he said since the page opened. */ spokeAll = '';
  private spoken(t: string) {
    if (!t || this.his?.broke) return; this.spokeAll = (this.spokeAll + t).slice(-40_000); this.alive(); const fresh = !this.lastYou || performance.now() - this.lastYou > 1500; const all = this.say2('you', t); this.sentence = fresh ? t : (this.sentence + t).replace(/^.*[.!?]\s+(?=\S)/s, '');
    if (never(all.slice(-60))) { this.line.hush(true); this.after('hush', 2500, () => this.line.hush(false)); this.line.rule('You were about to say a name you never say. Go on without it: this is Kleegr.'); return; }
    this.set({ line: tail(clean(all, 900), this.line.paper ? 240 : framed() ? 84 : 130) /* without a voice he reads the whole of it */, state: 'talking' }); this.after('settle', 900, () => this.settle()); if (this.leads) { this.leads.spoken(t); return; } if (this.memory.does && all.length > 24) { this.after('about', 320, () => void this.shows(all)); /* and while he's still saying it, so that it stands there with his first words about it */ if (performance.now() - this.eyed > 240) { this.eyed = performance.now(); void this.shows(all, 9); } } const s = this.sentence, idle = !this.turns.some((x) => !x.over);
    if (DID.test(s) && !/\b(not|n't|before|earlier|when|if|once|after)\b/i.test(s) && idle && performance.now() - this.lastDone > 25_000) { this.o.log?.('said without doing', s); this.after('claim', 900, () => { if (!this.turns.some((x) => !x.over) && performance.now() - this.lastDone > 25_000) void this.hand('', 'The voice just said something is done, and nothing was done. If he asked for it: do it now. Else NOTHING.', true, true); }); }
    else if (PLAN.test(s) && idle) this.after('plan', 1300, () => { if (!this.turns.some((x) => !x.over) && performance.now() - this.lastDone > 3000 && performance.now() - this.lastAsk > 4500 && performance.now() - this.lastBad > 7000) { this.o.log?.('promised without handing over', s); void this.hand('', 'The voice just promised this, do it.', true); } });
  }
  /** Does he work for the builder, and isn't a customer? */
  private sub(who: string) { const w = who.toLowerCase().split(/\s+/).filter((x) => x.length > 2); return this.host.store().contacts.some((c) => c.tags.includes('sub') && w.some((x) => `${c.firstName} ${c.lastName} ${c.tags.join(' ')}`.toLowerCase().includes(x))); }
  /** What was offered and happened already, by its words. */ over = new Set<string>();
  /** "$38,000 becomes $40,400" is $2,400, and a price that nobody said and that stands nowhere isn't one: then it's asked. */
  private amounts(a: Record<string, unknown>, known: string, /** something new gets its price: only he can name it, what stands on the screen is the price of something else */ fresh = false) {
    const his = this.memory.turns.filter((t) => t.who === 'he').slice(-6).map((t) => t.text.replace(/(\d),(?=\d{3})/g, '$1')), k = fresh ? '' : known.replace(/,/g, '');
    for (const n of Object.keys(a)) {
      if (!/^(price|amount|total|cost|budget)$/.test(n) || a[n] === '' || a[n] === undefined || /%|half|third|quarter|percent/i.test(String(a[n]))) continue; const inst = his[his.length - 1]?.match(/(\$?\d[\d.]*k?|[a-z-]+(?: [a-z-]+){0,4}) (?:instead of|rather than|not) (\$?\d[\d.]*k?|[a-z-]+(?: [a-z-]+){0,4})/i) ?? his[his.length - 1]?.match(/(?:from) (\$?\d[\d.]*k?) (?:up )?to (\$?\d[\d.]*k?)/i), [p1, p2] = thousands(inst ? num(inst[1]) : undefined, inst ? num(inst[2]) : undefined, known); if (fresh && p1 && p2 && p1 !== p2 && [p1, p2, Math.abs(p1 - p2), ...(inst ? [num(inst[1]), num(inst[2]), Math.abs((num(inst[1]) ?? 0) - (num(inst[2]) ?? 0))] : [])].includes(num(a[n]) ?? -1)) { a[n] = String(Math.abs(p1 - p2)); continue; }
      const w = String(a[n]), two = w.match(/([\d$,.]+k?)\s*(?:becomes|->|→|=>|instead|to now)\s*([\d$,.]+k?)/i), x = two ? Math.abs((num(two[2]) ?? 0) - (num(two[1]) ?? 0)) : num(w); if (!x) continue;
      const seen = two ? num(two[2]) ?? 0 : x, there = new RegExp(`(^|\\D)${String(seen).replace('.', '\\.')}(\\D|$)`).test(k) || his.some((t) => t.split(/[,.](?!\d)|;|\band\b|\bfor\b|\bat\b|\bis\b/).some((y) => num(y) === seen)); if (there) a[n] = String(x); else { this.o.log?.('a price nobody said', { [n]: w }); delete a[n]; }
    }
  }
  /** "I'm Shloimy, I have a construction company": that's him, not his company. */
  private hisOwn(name: string) { const n = name.trim().toLowerCase(); return !/\s/.test(n) && this.memory.turns.some((t) => t.who === 'he' && new RegExp(`\\b(?:i'?m|i am|my name is|my name's|this is|call me|it'?s)\\s+${n.replace(/[^a-z]/g, '')}\\b`, 'i').test(t.text)); }
  /** Is that what the voice asked last? Calling his own business is another question. */
  private lastSaid() { return ([...this.memory.turns].reverse().find((x) => x.who === 'you')?.text || '').slice(-260); }
  private asks(r: RegExp) { const t = this.lastSaid(); return r.test(t) && !CALLIT.test(t); }
  private lastSaid_() { return [...this.memory.turns].reverse().find((x) => x.who === 'he')?.text.trim() || ''; }
  private says(r: RegExp) { const t = [...this.memory.turns].reverse().find((x) => x.who === 'he')?.text.trim() || ''; return t.split(/\s+/).length < 9 && r.test(t); }
  /** Is he taking something back right now? */
  /** An order of his is in the middle. */
  get atWork() { return this.turns.some((y) => !y.over); }
  private wavers() { if (performance.now() - this.lastHe > 3200) return false; const t = [...this.memory.turns].reverse().find((x) => x.who === 'he')?.text || ''; return /\b(no|nope|nah|not|wait|hold on|stop|actually|sorry|instead|forget)\b/i.test(t.slice(-60)); }
  /** "Take that back" while his order is still being thought about or done: what hasn't begun never happens ('cut'), what has begun is waited for ('ran'). */
  async drops(): Promise<'cut' | 'ran' | ''> { const on = this.turns.filter((y) => !y.over), ran = on.filter((y) => y.begun); for (const y of on) { y.cut = true; for (const j of y.jobs) if (j.state === 'waits') j.dropped = true; y.queue.length = 0; if (!y.begun) { y.over = true; y.ctl.abort(); } } for (let i = 0; i < 100 && ran.some((y) => !y.over); i++) await pause(80); return ran.length ? 'ran' : on.length ? 'cut' : ''; }
  /** He stopped talking, and it isn't plain at once what he means: the ring runs around the ball in the same moment, so he sees that he was heard. */
  wonders() { if (!this.line.on || this.view.state === 'rest' || this.view.state === 'talking') return; this.set({ state: 'thinking' }); this.after('settle', 3500, () => this.settle()); }
  private settle() { if (this.view.state === 'rest') return; if (this.line.level() > 0.04) { this.after('settle', 300, () => this.settle()); return; } this.set({ state: this.turns.some((x) => !x.over) ? 'thinking' : 'listening' }); }

  /** It speaks about a house, a car, one of the cases of his trade: that page opens, when the screen shows something else. Never while something is being done, right after it, or under his finger. */
  private async shows(all: string, tries = 0) {
    const t = performance.now(), path = this.host.path(); if (!this.line.on || this.his || this.view.call || path === FORM || t - this.fingered < 8000) return;
    const later = (ms: number) => { if (tries < 8 && t - this.lastYou < 6000) this.after('about', ms, () => void this.shows(all, tries + 1)); }; if (this.turns.some((x) => !x.over)) { later(500); return; }
    const to_ = pointed(all.slice(-120)), p_ = to_ ? place(to_) : null, by = pageOf(all.slice(-220), this.host.store()) ?? (p_ ? { path: p_[0] } as ReturnType<typeof pageOf> : null); if (!by) return; if (t - this.lastDone < (by.named ? 2200 : 7000) || t - this.shown < (by.named ? 2500 : 6000)) { later(700); return; } // it named a house while something was still being done: right after it the house stands there
    const to = by; if (!to.named && this.lastDone > this.lastHe) return; /* it still tells him about what was just done */ if (to.id && this.stood !== to.id) { this.shown = t; this.stood = to.id; if (path !== to.path) { const run = this.run, r = await this.work.run('screen.open', { where: to.path }, new AbortController().signal, () => run === this.run && !this.his); if (!r.ok) return; } this.o.log?.('shows what it speaks about', to); this.host.store().setFocus('row', to.id); this.seen = this.where(); await pause(120); if (to.at) await Hand.ring({ text: to.at }); return; }
    const on = see().toLowerCase(), there = (p: string) => path === p.split('?')[0]; if (there(to.path) && (!to.at || !on.includes(to.at.toLowerCase()))) { this.shown = t; if (to.at) await Hand.ring({ text: to.at }); return; } if (there(to.path) || (to.at && on.includes(to.at.toLowerCase()))) return;
    this.shown = t; this.o.log?.('shows what it speaks about', to); const my = this.run, r = await this.work.run('screen.open', { where: to.path }, new AbortController().signal, () => my === this.run && !this.his); if (r.ok) { this.seen = this.where(); if (to.at) await Hand.ring({ text: to.at }); }
  } private shown = -1e9; private eyed = -1e9; private stood = ''; private fingered = -1e9;

  /** Something has to be done or known. The answer comes in lines, each one happens the moment it's there, and he can go on talking meanwhile. */
  /** He said something, and the voice didn't hand it over: the page does. `why`: what just happened, when it isn't his words that count. */
  think(why = '') { void this.hand('', why, false, false, !why); }
  private async hand(id: string, why = '', quiet = false, claim = false, self = false): Promise<void> {
    const led = this.leads, wise = this.wise, him = !!id || self; if (id && !why && led && led.hand(id, [...this.memory.turns].reverse().find((y) => y.who === 'he')?.text || '')) return; const out = (t: string) => { if (led?.on) led.tell(t, id || null); else this.line.tell(t, id); }, wants = () => { if (led?.on) led.yields(); };
    if (this.his) this.handBack(!!id); this.stopTimer('plan', 'claim', 'alone'); this.lastAsk = performance.now(); const me: Turn = { id, ctl: new AbortController(), born: performance.now(), begun: false, over: false, jobs: [], queue: [], cut: false }, my = this.run;
    if (this.wavers()) for (const y of this.turns) if (!y.over) { y.cut = true; for (const j of y.jobs) if (j.state === 'waits' && !j.dropped) { j.dropped = true; this.undone(j.text); } for (const x of y.queue.splice(0)) if (x.kind === 'DO') this.undone(x.text); }      // "no, not Moishy": the text with Moishy's name never goes out
    if (id && !why && !led && this.selfed && performance.now() - this.selfed.at < 6000 && this.selfed.words === ([...this.memory.turns].reverse().find((x) => x.who === 'he')?.text ?? '').trim()) { this.line.know('That is being done already, what came of it comes in a moment.', id); return; }
    const live = () => my === this.run && !me.ctl.signal.aborted; const since = performance.now(); this.turns = [...this.turns.filter((x) => !x.over), me]; if (!quiet) this.alive();
    if (this.view.state !== 'talking') this.set({ state: 'thinking' }); const did: string[] = [], bad: string[] = [], shown: string[] = []; let spoke = false;
    if (!Brain.ready()) { me.over = true; if (!quiet) out("That can't be done here right now. Everything on the screen can still be pressed by hand."); return; }
    // His yes to what the last answer offered, and a question about his own business: both need no thinking about, they're done right away.
    const words = [...this.memory.turns].reverse().find((x) => x.who === 'he')?.text || '', promised = why.startsWith('The voice just promised'), offer = Hands.offer;
    if (him && !why && offer && Date.now() - offer.at < 60_000 && onlyYes(this.lastSaid_()) && (!offer.about || this.asks(offer.about))) { Hands.offer = null; me.begun = true; this.set({ hand: true }); const what = await offer.yes(); this.set({ hand: false }); if (my !== this.run) return; if (what) { me.over = true; this.lastDone = performance.now(); this.memory.turns.push({ who: 'screen', text: `done: ${what}` }); this.set({ doing: what }); this.o.log?.('do', { name: 'ask.yes', args: {}, ok: true, did: what }); if (led?.on) led.did(what, id); else this.line.tell(what, id); this.settle(); return; } }
    if (id && !why && !led && WANTS.test(words.slice(-160)) && this.work.has('demo.book') && this.host.path() !== FORM) { me.begun = true; const r = await this.work.run('demo.book', { way: 'type' }, me.ctl.signal, live); if (!live()) { me.over = true; return; } if (r.ok) { me.over = true; this.lastDone = performance.now(); this.memory.turns.push({ who: 'screen', text: 'done: the sign up page is open' }); this.line.tell('The page for his free demo is open in the middle of the screen. Say one short sentence: he fills it in right here, or scans the code with his phone. Then be quiet, he writes now.', id); this.settle(); return; } }
    if (this.chats && him && !why) { const w_ = this.tradeSaid, b = w_ && words.trim().startsWith(w_.words) && words.trim().length - w_.words.length < 4 ? w_.b : this.lead?.hisTrade?.(words); if (b) { const new_ = this.becomes(b.key); if (b.all) { me.over = true; const say = `Kleegr above you is his business now: ${nowIndustry()?.label ?? this.memory.does}.${b.ask ? ` It may be another kind, so ask him: ${b.ask}` : ''}`; if (new_ || performance.now() - this.becameAt < 6000) this.line.tell(say, id); else this.line.know(`${say} It stood there already.`, id); this.settle(); return; } } }
    // "No, Malky": the name came in wrong in the noise. What was done for the other one goes back and is done for the right one, without thinking about it
    if (this.chats && him && !why) { me.begun = true; const r = await this.work.renames(words, me.ctl.signal, live); if (!live()) { me.over = true; return; } if (r) { me.over = true; this.lastDone = performance.now(); this.o.log?.('do', { name: r.name, args: { rights: words }, ok: r.ok, did: r.did || r.say, plain: true }); this.memory.turns.push({ who: 'screen', text: r.ok ? `done: ${r.did}` : `NOT done: ${r.say}` }); if (r.ok) this.set({ doing: r.did }); this.line.tell(r.ok ? `Done: ${r.did}` : r.say || 'That one didn\u2019t work. Ask him once more for whom it is.', id); this.settle(); return; } me.begun = false; }
    // "OK, turn it on": the one that was just built
    { const on_ = this.chats && him && !why && this.built && /^automation\./.test(this.built.name) && this.fresh_() ? words.match(SWITCH) : null, name = on_ && (this.built!.did.match(/"name":"([^"]+)"/) ?? this.built!.did.match(/"([^"]+)"/))?.[1]; if (on_ && name) { me.begun = true; this.set({ hand: true }); const r = await this.work.run('automation.switch', { name, on: /off/i.test(on_[1] ?? on_[2] ?? '') ? 'no' : 'yes' }, me.ctl.signal, live); this.set({ hand: false }); if (!live()) { me.over = true; return; } this.o.log?.('do', { name: 'automation.switch', args: { name }, ok: r.ok, did: r.did || r.say, plain: true }); if (r.ok) { me.over = true; this.lastDone = performance.now(); this.memory.turns.push({ who: 'screen', text: `done: ${r.did}` }); this.set({ doing: r.did }); this.line.tell(`Done: ${r.did}. From now on it runs by itself.`, id); this.settle(); return; } me.begun = false; } }
    const kind = him && this.chats ? kindOf(words, !!this.fresh_()) : undefined, deep = !!kind && (kind.wish || kind.habit || kind.right || kind.adds || kind.not || kind.made) && !promised; /* when, if, unless, too, not: nothing in here decides about that by one word (kind.ts) */
    const q = this.memory.does && canAsk() && !deep && (promised || (him && !why)) ? asking(words, this.asked > 0) : '';
    if (q) {
      const key = `ask.numbers ${q.toLowerCase()}`; if (performance.now() - (this.just.get(key) ?? -1e9) < 25_000 && this.turns.some((x) => x !== me && !x.over)) { me.over = true; if (id) this.line.know('That is being looked up already, the answer comes in a moment.', id); return; } this.just.set(key, performance.now()); this.lastDone = performance.now(); me.asks = q; wants();
      const x = await this.work.run('ask.numbers', { question: q }, me.ctl.signal, live); if (!live()) { me.over = true; if (my === this.run) this.just.delete(key); return; } this.o.log?.('do', { name: 'ask.numbers', args: { question: q }, ok: x.ok, did: x.did || x.say });
      if (x.ok) { me.over = true; this.asked = this.lastDone = performance.now(); this.memory.turns.push({ who: 'screen', text: `asked: ${q} ${x.did}` }); out(x.did); led?.settled(false); this.settle(); return; }
    }
    // It stands there already: he only hears about it
    if (this.chats && id && !why) { const s = this.soon_, w = words.trim(); if (s?.whole && performance.now() - s.at < 9000 && w.startsWith(s.words) && w.length - s.words.length < 4) { me.over = true; this.line.tell(s.line || `It's open now: ${this.where().slice(0, 220)}`, id); this.settle(); return; } }
    // "How do I send a broadcast?": the show for it is ready, and starts without thinking about it
    if (this.chats && him && !why && !deep && this.work.has('show.how')) { const s = howOf(words); if (s) { me.begun = true; this.set({ hand: true }); const r = await this.runs('show.how', { what: s.key }, me.ctl.signal, live); this.set({ hand: false }); if (!live()) { me.over = true; return; } this.o.log?.('do', { name: 'show.how', args: { what: s.key }, ok: r.ok, did: r.did || r.say, plain: true }); if (r.ok) { me.over = true; this.memory.turns.push({ who: 'screen', text: `done: ${r.did}` }); this.line.tell(r.did, id); this.settle(); return; } me.begun = false; } }
    // "Where is Klein holding?", "my jobs", "Klein paid": what the quiet way knew in the same second, he knows too
    if (this.chats && him && !why && !deep) { const need = this.prompt(words), f = this.lead?.quick?.(words) ?? (need ? async () => (await this.runs('shows.need', { what: need, words }, me.ctl.signal, live)).did : undefined); if (f) { me.begun = true; this.set({ hand: true }); const line = await f().catch(() => ''); this.set({ hand: false }); if (!live()) { me.over = true; return; } me.over = true; this.lastDone = performance.now(); this.o.log?.('at once', { words, line }); const place = this.where(); this.memory.turns.push({ who: 'screen', text: `shown: ${line || place.split('\n')[0]}` }); this.line.tell(line || `It's open now: ${place.slice(0, 220)}`, id); this.seen = place; this.settle(); return; } }
    // A plain order ("move all the cards to one", "delete the late tasks", "put them back") needs no thinking about either: it's done in the same second (tools/order.ts, lane 9). Not whole, or it didn't work: then the thinking part has it, as always.
    if (him && !why && !deep && this.memory.does && !NOTYET.test(words) && !(wise && TALE.test(words)) /* "I lost a deal because the rate ran out" is what happened to him, no order */) {
      const own = led?.on && id ? led.last ?? '' : '', who = (w: string) => wise?.byName?.(w) ?? w, l_ = (own && words.length > own.length ? this.work.order(who(own)) : undefined) ?? this.work.order(who(words)), l = l_ && wise?.sure && !wise.sure(own ? who(own) : who(words), l_) ? undefined : l_, done: string[] = []; /* an idea leads: what he said just now by itself first, "Text all of them. Take that back." is two things */ if (l) { me.begun = true; wants(); this.set({ hand: true }); let ok = true; if (led?.on && l[0] && !FREE.has(l[0].name) && !this.did_(keyOf(l[0].name, l[0].args))) { this.first_(led, l[0]); await pause(420); if (!live()) { me.over = true; this.set({ hand: false }); return; } } /* she says what comes, then it comes (HIS-LIST 21) */
        for (const x of l) { const key = keyOf(x.name, x.args); if (this.did_(key)) continue; this.just.set(key, performance.now()); const r = await this.work.run(x.name, x.args, me.ctl.signal, live); if (!live()) { me.over = true; this.set({ hand: false }); return; } this.o.log?.('do', { name: x.name, args: x.args, ok: r.ok, did: r.did || r.say, plain: true }); if (!r.ok) { ok = false; this.just.delete(key); this.memory.turns.push({ who: 'screen', text: `NOT done: ${x.name} ${JSON.stringify(x.args)}. ${r.say}` }); break; } done.push(r.did); this.memory.turns.push({ who: 'screen', text: `done: ${r.did}` }); if (!r.looks) { this.lastDone = performance.now(); this.set({ doing: r.did }); Hands.offer = null; } }
        this.set({ hand: false }); if (ok) { me.over = true; if (done.length) { if (led?.on) { led.did(done.join('. '), id || null); led.settled(false); } else this.line.tell(`Done: ${done.join('. ')}`, id); } this.settle(); return; } if (done.length) did.push(...done);
      }
    }
    const twice = (name: string, args: Record<string, unknown>) => performance.now() - (this.just.get(keyOf(name, args)) ?? -1e9) < 25_000 && !this.says(/\b(again|once more|another|one more)\b/i); let told = ''; const said_ = () => [...this.memory.turns].reverse().find((y) => y.who === 'he')?.text || ''; let play = false, case_ = false, scene_ = false, again = '', open = false; const tried = new Set<string>(); let nope = ''; /* only opened something: what he sees there he doesn't have to hear */ const looked: { did: string; name: string; who: string }[] = [];
    for (let round = 0; round < 3; round++) {
      const part = new AbortController(), stops = () => part.abort(); me.ctl.signal.addEventListener('abort', stops, { once: true }); if (me.ctl.signal.aborted) stops(); let mine_ = true; if (again) me.queue.length = 0;
      const store = this.host.store(), screen = see(), under = this.turns.flatMap((x) => (x === me ? [] : x.jobs.filter((j) => j.state !== 'over' && !j.dropped).map((j) => j.text))), known = `${tell(store)} ${screen} ${wise ? knows(led ? led.last : words, store, wise.means?.()) : ''} ${this.memory.turns.slice(-40).map((x) => x.text).join(' ')}`;
      const line = me.queue; let over = false, at = 0, failed: AskFail | null = null, more = false, wake: (() => void) | null = null; const poke = () => { wake?.(); wake = null; }, take = (t: string, end: boolean) => { if (!mine_) return; const r = read(t, at, end); at = r.next; line.push(...r.lines); poke(); };
      ask(now({ memory: this.memory, store, path: this.host.path(), screen, under, more: round > 0 && !again, why: again || why, steer: led?.on ? led.about() : this.chats ? this.about_() : undefined, last: led?.on && !why ? led.last : undefined, trade: this.memory.does ? undefined : this.o.trade?.(known.slice(-600)), ready: tradeNow(!!led?.on), means: wise?.means?.(), kind: this.chats && !why && !again ? kindLine(words, this.fresh_()) : undefined, cards: this.chats && round === 0 ? cards.for(words.slice(-400), this.mine()) : undefined }), { kind: led?.on ? 'steer' : this.chats ? 'him' : 'do', list: this.list, signal: part.signal, onText: (t) => take(t, false) }).then((r) => { this.o.log?.('brain', { first: Math.round(r.first), ms: Math.round(r.ms), text: r.text }); take(r.text, true); }, (e: AskFail) => { failed = e; if (e.text && e.code !== 'gone') take(e.text, false); }).finally(() => { over = true; poke(); }); again = '';
      for (;;) {
        if (!live()) { me.over = true; if (my === this.run && did.length && !me.taken) this.line.know(`This was done before he changed his mind, and it stands there: ${did.join('. ')}`); return; } const x = line.shift(); if (!x) { if (over) break; await new Promise<void>((r) => { wake = r; me.ctl.signal.addEventListener('abort', () => r(), { once: true }); }); continue; }
        if (x.kind === 'KNOW') { this.note(x.text); continue; } if (x.kind === 'NEXT') { this.next_ = { at: performance.now(), asks: x.text.split(/\s*\|\s*/).map((y) => y.replace(/[."]+$/, '').trim()).filter((y) => y && y.length < 34).slice(0, 4) }; this.set({}); continue; } if (x.kind === 'LOOK') { more = true; continue; } if (x.kind === 'NOTHING') continue;
        if (x.kind === 'PICK') { if (led?.on && x.text) { led.pick(x.text); spoke = open = true; } continue; }
        if (x.kind === 'OFFER') { if (!led?.on) { if (x.text) { this.line.tell(x.text, id); spoke = true; } continue; } if (this.echoes(`offer ${x.key || x.text}`)) { open = spoke = true; this.o.log?.('twice', x.key || x.text); continue; } if (x.key) { if (!open && did.length) { led.did(did.slice(-5).join('. '), id); did.length = 0; } if (!open && led.ready(x.key)) open = spoke = true; else this.o.log?.('untold', x.key); continue; } if (open || !this.work.has(x.name) || !honest(x.text, known + did.join(' '))) { this.o.log?.('untold', x.text); continue; } open = spoke = true; wants(); const { name, args } = x; if (did.length) { led.did(did.slice(-5).join('. '), id); did.length = 0; } led.offer(x.text, x.yes, () => this.yes(name, args)); this.memory.turns.push({ who: 'you', text: x.text }); continue; }
        if (x.kind === 'STOP') { for (const y of this.turns) if (y !== me) { y.jobs.forEach((j) => { if (j.state === 'waits') j.dropped = true; }); if (!y.over) y.ctl.abort(); } continue; }
        // What she says before an order goes out only when that order exists: "Back." with nothing behind it is a lie. The next line comes a moment later; words that say it's done already wait longer for it
        if ((x.kind === 'TELL' || x.kind === 'ASK') && x.text && /\bthe voice\b|\bfit (?:in )?this rule\b/i.test(x.text)) { x.text = x.text.split(/(?<=[.!?])\s+/).filter((y) => !/\bthe voice\b|\bfit (?:in )?this rule\b/i.test(y)).join(' '); if (!x.text) continue; } /* he never hears about our insides */
        if (x.kind === 'TELL' && x.text && !quiet) { const t0 = performance.now(), most = DONE.test(x.text) ? 1600 : 350; while (!line.length && !over && live() && performance.now() - t0 < most) await pause(25); const n = line.find((y) => y.kind === 'DO') as { name: string; args: Record<string, unknown> } | undefined, real = n && this.work.real(n.name); if (n && (!real || (twice(real, n.args) && (DONE.test(x.text) || !OPENS.has(real))))) { this.o.log?.('untold', `${x.text} (${n.name} ${real ? 'was done just now' : 'doesn\'t exist'})`); continue; } told = x.text;
          // "Here are your bags": a page has to stand there first, and when there's none, nobody says it (DATA, Dec 25)
          if (n && real && OPENS.has(real) && !(x as { stood?: boolean }).stood) { line.splice(line.indexOf(n as (typeof line)[number]) + 1, 0, { ...x, stood: true } as typeof x); continue; } }
        if (x.kind === 'ASK' || x.kind === 'TELL') { if (x.kind === 'ASK' && open) { this.o.log?.('untold', x.text); continue; } if (x.text && honest(x.text, known + did.join(' ')) && !quiet && !(led?.on && this.echoes(x.text))) { if (x.kind === 'ASK') { open = true; wants(); if (led?.on && did.length) { led.did(did.slice(-5).join('. '), id); did.length = 0; } } out(x.text); spoke = true; } else this.o.log?.('untold', x.text); continue; }
        if (me.cut) { this.undone(x.text); continue; }
        const real = this.work.real(x.name); if (real) x.name = real;
        if (deep && !scene_ && round < 2 && (x.name === 'shows.need' || (kind!.phone && /^(?:calendar\.block|business\.hours|staff\.(?:hours|away))$/.test(x.name)) || (x.name === 'business.fit' && (kind!.away || (kind!.wish && !!this.memory.does))))) { scene_ = true; line.length = 0; this.o.log?.('a wish is no ready scene', x.text); again = `"${x.text}" is NOT what he wants: he said something that has to happen by itself, or has to hold, from now on. ${kindLine(words, this.fresh_())}\nBUILD THAT NOW.`; break; }
        if (x.name === 'act.knows' && x.args.team && this.chats && !PEOPLE.test(String(x.args.team))) { const s = learnsSize(String(x.args.team)); if (s.jobs || s.places) { delete x.args.team; if (s.jobs) x.args.jobs = s.jobs; if (s.places) x.args.places = s.places; } }
        if (/^(?:team\.set|business\.size)$/.test(x.name) && x.args.people && this.chats) { const s = learnsSize(said_()), other = [s.jobs, s.places].some((v) => v && (count(v) === count(String(x.args.people)) || String(v).toLowerCase().includes(String(x.args.people).toLowerCase()))); if (other && !PEOPLE.test(said_())) { this.o.log?.('that is no team', x.text); if (x.name === 'team.set') continue; delete x.args.people; if (s.jobs) x.args.jobs = s.jobs; if (s.places) x.args.places = s.places; } }
        // a worker who writes that he can't come: his place opens, eight get asked, all of it in one go and not two
        const off = nowView() === 'shifts' ? 'shift.off' : nowView() === 'phases' ? 'house.off' : ''; if (off && x.name === 'message.comes-in' && /\b(can'?t|can ?not|won'?t|unable to) (come|make|be there)|\bnot coming\b|\bi'?m sick\b|\bmy back\b/i.test(String(x.args.words ?? '')) && (off === 'shift.off' || !x.args.who || this.sub(String(x.args.who)))) { x.name = off; x.args = { who: x.args.who, words: x.args.words }; }
        if (x.name === off && me.jobs.some((j) => j.name === off)) continue;
        if (x.name === 'screen.open' && me.jobs.some((j) => j.name === 'business.fit')) continue;        // a new business shows itself, step by step
        if (x.name === 'ask.numbers' && whatIf(said_())) { if (!me.jobs.length && !spoke) play = true; this.o.log?.('what if, never a count', x.text); continue; }
        if (x.name === 'business.fit' && led?.on && led.mayFit && !led.mayFit()) { this.o.log?.('no business of his', x.text); continue; }
        if (x.name === 'business.fit' && String(x.args.does ?? '').replace(/[^a-z]/gi, '').length < 3) continue; /* half a word in the noise is no business */
        if (x.name === 'business.fit' && !x.args.name && ((!!this.memory.does && sameBiz(String(x.args.does ?? ''), this.memory.does)) || ((led?.on || this.chats) && his_(String(x.args.does ?? '')))) && !this.says(/\b(again|start over)\b/i)) { this.o.log?.('twice', x.text); case_ = !me.jobs.length && !why && TROUBLE.test(said_()); continue; }
        const key = keyOf(x.name, x.args), at_ = performance.now(); if (twice(x.name, x.args)) { this.o.log?.('twice', x.text); continue; } this.just.set(key, at_);      // two askings that crossed: once is enough
        const job: Job = { text: x.text, name: x.name, key, state: 'waits', dropped: false }; me.jobs.push(job); if (me.begun && !FREE.has(me.jobs[me.jobs.length - 2]?.name || '')) await pause(900); if (led?.on && !spoke && !me.begun && !FREE.has(x.name)) { led.yields(); this.first_(led, x); } me.begun = true; wants();        // he has to be able to follow
        for (let i = 0; i < 40 && this.lastHe > since && this.wavers() && live() && !job.dropped && this.turns[this.turns.length - 1] === me; i++) await pause(80);        // he's saying no to something: first hear what
        if (job.dropped) continue; if (!live()) continue; const said = [...this.memory.turns].reverse().find((y) => y.who === 'he')?.text || '';
        if (x.name === 'start.again') { job.state = 'over'; this.clear(); this.line.know('Everything is as in the beginning again, the look too. Somebody new may stand there: forget the old business.', id); shown.push('new'); continue; }
        if (x.name === 'call.comes-in' && !/himself/i.test(String(x.args.answered ?? '')) && (same(String(x.args.why ?? ''), said) || this.offered > this.lastHe)) { job.state = 'over'; this.just.delete(key); if (!(this.offered > this.lastHe)) { this.offered = performance.now(); out('Want to hear what your customers hear? You call your own business.'); } spoke = true; continue; }        // that's his own trouble, no customer says that
        // He plays the customer himself only when he wants to: a yes, or his own words. "What if somebody calls at night?" gets the question first.
        if (x.name === 'call.comes-in' && /himself/i.test(String(x.args.answered ?? ''))) { const mine = this.memory.turns.filter((t) => t.who === 'he').map((t) => t.text).join(' '), f = String(x.args.first ?? ''); if (f && !new RegExp(`\\b${f.replace(/[^\w' -]/g, '')}\\b`, 'i').test(mine)) delete x.args.first; if (!(this.says(YES) || (WISH.test(said) && !whatIf(said)))) { job.state = 'over'; this.just.delete(key); if (CALLIT.test(this.lastSaid())) this.offered = performance.now(); else if (!(this.offered > this.lastHe)) { this.offered = performance.now(); out('Want to hear what your customers hear? You call your own business.'); } spoke = true; continue; } }
        if (x.name === 'crowd.ask' && me.jobs.some((j) => j.name === 'special.do')) { job.state = 'over'; continue; }        // that button asked them already
        if (/^message\./.test(x.name) && !x.args.channel && /whats ?app/i.test(said)) x.args.channel = 'whatsapp';
        this.amounts(x.args, `${known} ${did.join(' ')}`, x.name === 'house.change'); if (x.name === 'business.fit' && x.args.name && this.hisOwn(String(x.args.name))) delete x.args.name;
        this.before?.(x.name); this.set({ hand: true }); /* he asked, and the thinking part wants to take something away for it: he's asked first */ const only = TAKES.test(x.name) && !x.args.sure && question(said.replace(/(?<=[a-z])(?=[A-Z][a-z']* )/g, '. ').split(/(?<=[.!?])\s+/).filter((y) => /\w/.test(y)).pop() ?? ''), r = only ? { ok: false, name: x.name, did: '', say: 'Nothing was changed. Should I do it?', yes: { name: x.name, args: x.args }, looks: false } as Awaited<ReturnType<typeof this.work.run>> : await this.runs(x.name, x.args, me.ctl.signal, () => { if (job.dropped) return false; job.state = 'runs'; return true; }); job.state = 'over'; this.set({ hand: this.turns.some((y) => y.jobs.some((j) => j.state === 'runs')) }); if (my !== this.run) return; if (r.name === 'dropped') continue; this.o.log?.('do', { name: x.name, args: x.args, ok: r.ok, did: r.did || r.say });
        if (r.ok) {
          if (x.name === 'business.fit') { if (/before stays/.test(r.did)) this.memory.notes = []; this.memory.biz = Biz.name || this.memory.biz; this.memory.does = Biz.does; }
          this.memory.turns.push({ who: 'screen', text: `done: ${r.did}${r.unseen ? `. But he can't see it, ${r.unseen}: SHOW it now` : ''}` }); if (r.unseen) this.o.log?.('unseen', `${x.name}: ${r.unseen}`); if (!r.looks && x.name !== 'business.fit') { this.lastDone = performance.now(); this.set({ doing: r.did }); }
          if (x.name === 'shows.need' && this.chats) this.built = { name: x.name, did: `${String(x.args.words ?? '').slice(0, 160)} => ${r.did}`, n: this.spokeN() }; if (!r.looks && MAKES_.test(x.name)) { madeHere(r.at); this.built = { name: x.name, did: x.name === 'automation.write' ? JSON.stringify({ ...x.args, change: undefined }) : r.did, n: this.spokeN() }; } if (x.name === 'act.knows') { if (id) this.line.know(`Noted, the show knows it now. Nothing to read out.`); continue; } if (x.name === 'know.card' && id) { this.line.know(`What Kleegr really does there, for you to answer him out of, in your own words, never read out: ${r.did.slice(0, 700)}`, id); continue; }
          if (r.yes) { const y = r.yes; Hands.offer = { at: Date.now(), about: TELLS, yes: async () => { const z = await this.work.run(y.name, y.args, new AbortController().signal); return z.ok ? z.did : `It did NOT happen. ${z.say}`; } }; } else if (!r.looks) Hands.offer = null;
          if (FREE.has(x.name) && !(this.chats && x.name === 'shows.need')) shown.push(r.did); else { did.push(r.did); if (r.looks) looked.push({ did: r.did, name: x.name, who: String(x.args.who ?? '') }); } continue;
        }
        if (r.unseen) this.o.log?.('unseen', `${x.name}: ${r.unseen}`);
        if ((line[0] as { stood?: boolean } | undefined)?.stood) { const s = line.shift()!.text; if (/\b(?:is open|open now|look(?: up)?|watch|you see|above you|up there|on the screen|here it is|there it is)\b/i.test(s) || quiet || led?.on) this.o.log?.('untold', `${s} (it isn't there)`); else { this.line.tell(s, id); told = s; spoke = true; } /* the page isn't there, but what he asked is answered all the same */ }
        if (r.looks && !r.unseen) { nope ||= r.say || ' '; this.memory.turns.push({ who: 'screen', text: `that doesn't stand on the screen: ${JSON.stringify(x.args)}` }); continue; }
        // It didn't work: another way first, with other words or another command. Only then he hears it
        const how = `${x.name} ${r.say}`; if ((led?.on || this.chats) && round < 2 && !r.yes && !tried.has(how)) { tried.add(how); nope = r.say || ' '; this.just.delete(key); const left = line.splice(0).filter((y) => y.kind === 'DO').map((y) => y.text); this.memory.turns.push({ who: 'screen', text: `NOT done: ${x.text}. ${r.say || 'It can\'t be done that way.'}` }); again = `"${x.text}" did NOT work, the system says: "${r.say || (r.unseen ? `NOT SHOWN, ${r.unseen}` : real ? 'not possible that way' : this.work.near(x.name))}"${told ? `. You said "${told}" already and it isn't so yet: never say it again before it is` : ''}${left.length ? `. Not done either: ${left.join(' | ')}` : ''}. ANOTHER WAY NOW.`; this.o.log?.('another way', { was: x.text, say: r.say }); break; }
        // What stands after it hangs on it, so nothing of that happens, and he hears the truth and a way on.
        const rest = line.splice(0).filter((y) => y.kind === 'DO').map((y) => y.text), say = r.say || "That one can't be done here."; this.memory.turns.push({ who: 'screen', text: `NOT done: ${x.text}. ${say}` }); for (const y of rest) this.memory.turns.push({ who: 'screen', text: `NOT done either: ${y}` });
        if (r.yes) { const y = r.yes; Hands.offer = { at: Date.now(), yes: async () => { const z = await this.work.run(y.name, y.args, new AbortController().signal); return z.ok ? z.did : `It did NOT happen. ${z.say}`; } }; }
        bad.push(say); this.lastBad = performance.now(); this.just.delete(key); me.ctl.abort(); break;
      }
      mine_ = false; part.abort(); if (again) continue;
      if (failed && (failed as AskFail).code !== 'gone' && !me.jobs.length && !spoke) { me.over = true; this.o.log?.('brain failed', (failed as AskFail).code); if (!quiet) { if (led?.on) out('Say that once more?'); else this.line.tell("That didn't come through, nothing was changed. Ask him to say it once more.", id); } led?.settled(false); this.settle(); return; }
      if (id && !why && !led && !round && !me.jobs.length && !spoke && !bad.length && !failed && this.says(YES)) { why = `The voice offered or told him something, and he said go. Something has to move on the screen now: do it, or open the place it's about and point at the record. Not NOTHING, not ASK.`; continue; }
      if (deep && !why && !round && !me.jobs.length && !bad.length && !failed && (!spoke || (kind!.wish && (!kind!.can || (/\b(?:yes|can|could|would)\b/i.test(told) && !/\b(?:no|not|can't|won't|don't|isn't|team)\b/i.test(told)))))) { again = `You did nothing with it${told ? ` and only told "${told.slice(0, 160)}". Build what does go: hold it, tell the one who has to know, wait for the one who marks it done` : ', and the voice told him yes'}. ${kindLine(words, this.fresh_())}\nDo it now. It really can't be done in Kleegr: TELL that in one sentence, and what comes nearest to it.`; this.o.log?.('said and not done', words); continue; }
      if (play && !round && !me.jobs.length && !spoke && !bad.length) { play = false; if (/\b(phone|call|calls|pick(?:s|ed)? up|answers?|rings?)\b/i.test(said_())) { const it = [...this.memory.turns].reverse().find((t) => t.who === 'you')?.text || ''; if (!/you call|call your own|what your customers hear/i.test(it.slice(-240))) { out('Want to hear what your customers hear? You call your own business.'); this.offered = performance.now(); } spoke = true; break; } why = 'He asked what happens then. Let that very case happen now on the screen, with a command of his trade and people who stand there. Nothing gets looked up or counted, never ask.numbers.'; continue; }
      if (case_ && !round && !me.jobs.length && !spoke && !bad.length) { case_ = false; why = CASE; continue; }      // it built his business a second time and never came to what bothers him
      if (!more || bad.length) break;
    }
    if (did.length) { const o = offerOf(`${this.memory.turns.slice(-6).map((x) => x.text).join(' ')} ${did.join(' ')}`); if (o) this.over.add(o); }
    me.over = true; if (!this.line.on) return; const place = this.where();
    if (led?.on) { const only = did.length > 0 && did.length === looked.length; /* the answer was said, or the page says it */ if (only && spoke) this.line.know(`He sees now: ${did.slice(-2).join('. ')}`); else if (only && did.length === 1 && looked[0].name === 'contact.open' && !me.cut && led.stands?.(looked[0].who)) out(led.stands(looked[0].who)); else if (did.length && !me.cut) led.did(did.slice(-5).join('. '), id); if (bad.length) out(plainNo(bad[0])); /* it couldn't be done, and the second try had nothing either: he hears it, never silence */ const no = !did.length && !bad.length && !spoke && !shown.length && !me.cut && nope ? plainNo(nope) : ''; if (no) out(no); else if (!did.length && !bad.length && !spoke && id) this.line.quiet(id); led.settled(open, spoke || !!did.length || !!bad.length || !!no); }
    else if (bad.length) this.line.tell(`${did.length ? `Done: ${did.join('. ')}. But the rest did NOT happen: ` : 'It did NOT happen. '}${bad[0]}`, id);
    else if (did.length && me.cut) this.line.know(`This was done before he cut in, and it's being changed now: ${did.join('. ')}`, id);
    else if (did.length) this.line.tell(did.slice(-5).join('. '), id);
    else if (this.chats && shown.length && !spoke) { this.line.know(`Open now: ${place.slice(0, 300)}`); this.line.tell(shown.filter((x) => x !== 'new').join('. ') || 'Everything is as in the beginning.', id); }
    else if (shown.length && !quiet) this.line.know(`${shown.filter((x) => x !== 'new').join('. ')}\nOpen now: ${place.slice(0, 300)}\nSay the one thing on it that matters to him.`, id);
    else if (claim) this.line.rule('You just said that something is done. Nothing was done. Say so right away in one short sentence, and ask what you need for it.');
    else if (id && !spoke) { this.line.know('There was nothing to do in the system for that. Go on talking.', id); }
    if (place !== this.seen) { this.seen = place; } if (this.view.state === 'thinking') this.settle(); this.o.log?.('turn', { did, bad, shown });
  }
  /** His yes to what she offered. It happens now, he hears what came of it, and then perhaps one more thing that grows out of it. */
  private async yes(name: string, args: Record<string, unknown>): Promise<void> {
    const my = this.run, led = this.leads; this.alive(); this.set({ hand: true, state: 'thinking' }); if (name !== 'business.fit') this.before?.(name); const r = await this.work.run(name, args, new AbortController().signal, () => my === this.run); this.set({ hand: false }); if (my !== this.run || r.name === 'dropped') return; this.o.log?.('do', { name, args, ok: r.ok, did: r.did || r.say });
    this.memory.turns.push({ who: 'screen', text: r.ok ? `done: ${r.did}` : `NOT done: ${name}. ${r.say}` }); if (r.ok) { this.lastDone = performance.now(); if (!r.looks) this.set({ doing: r.did }); led?.did(r.did, null); void this.hand('', THEN); return; }
    void this.hand('', `He said yes to your offer, but "${name} ${JSON.stringify(args)}" did NOT work, the system says: "${r.say}". ANOTHER WAY NOW.`);
  }
  /** The real voice hands the same words over two, three times. The same sentence or offer to the same words of his comes once. */
  private echo = { he: -1, said: new Set<string>() };
  private echoes(w: string): boolean { if (this.echo.he !== this.lastHe) this.echo = { he: this.lastHe, said: new Set() }; const k = w.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); if (this.echo.said.has(k)) return true; this.echo.said.add(k); return false; }
  private undone(what: string) { this.memory.turns.push({ who: 'screen', text: `NOT done yet, he cut in before it, still wanted with what he changes now: ${what}` }); }
  private note(t: string) { if (!t || this.memory.notes.includes(t)) return; this.memory.notes.push(t.slice(0, 120)); Biz.notes = this.memory.notes.slice(-12); if (this.memory.notes.length > 24) this.memory.notes.shift(); }
  private where() { return `${this.host.path()}\n${see(700)}`; }

  /** Something moves in the first second: when he clearly names a place, it opens before anything was handed over. */
  private peek(t: string) {
    if (this.work.busy) return; const s = (t.split(/[.!?]\s+/).filter((x) => x.trim()).pop() || t).replace(/[.!?]+\s*$/, ''), n = s.trim().split(/\s+/).length, open = (p: ReturnType<typeof place>) => { if (p && p[0] !== this.host.path()) this.host.go(p[0]); };
    if (n < 15 && /\b(show|open|go to|let'?s see|let me see|look at|where('s| is| are| do)|pull up|check)\b/i.test(s)) { const p = place(s.replace(/\b(show|open) me\b/i, '')); if (p) { open(p); return; } }
  }

  /** A finger on the voice: quiet at once. */
  cut() { if (!this.line.on) return; this.line.hush(true); this.line.rule('Stop talking right now. Say nothing more until he speaks.'); this.after('hush', 1200, () => this.line.hush(false)); unring(); this.set({ state: 'listening' }); }
  /** In a loud hall: it listens only while he holds the button. A short press ends that. */
  hold(down: boolean) { if (!this.line.on) return; if (down) { Ear.force(true); this.set({ loud: true, state: 'hearing' }); this.line.mic(true); this.stopTimer('mic'); } else this.after('mic', 450, () => { Ear.force(false); if (this.view.loud) this.line.mic(false); }); this.alive(); }
  /** Something else on the page needs the room quiet: a voice note he records on the phone. */
  still(on: boolean) { if (!this.line.on) return; this.line.hush(on); this.line.mic(!on && !this.view.loud); if (on) this.alive(30_000); }
  open() { Ear.force(false); this.set({ loud: false }); this.stopTimer('mic'); this.line.mic(true); }

  /** Noise from the hall keeps nobody's talk open for long: its own words, work, or a finger do. */
  private alive(least = QUIET) { if (!this.line.on || this.chats /* him.ts knows when it's over */) return; const to = performance.now() + least; if (to < this.until) return; this.until = to; this.after('quiet', least, () => { if (this.turns.some((x) => !x.over && performance.now() - x.born < 60_000 /* one that never ended doesn't keep the line open, or the show would never come back */)) { this.until = 0; this.alive(); return; } this.rest(); }); } private until = 0;
  /** Somebody else is on the phone with him: our line closes for that long, after its last word. */
  async away(who: string, listens = false, guest = ''): Promise<void> {
    if (this.view.call) return this.going; this.set({ call: who, guest, note: listens ? 'Just listen' : '' }); if (this.view.state === 'rest') return; this.going = (async () => { for (let i = 0, calm = 0; i < (guest ? 40 : 15) && calm < (guest ? 5 : 1); i++) { calm = this.line.level() > 0.04 ? 0 : calm + 1; await pause(80); } this.run++; this.halt(); await this.line.close(); this.set({ state: 'rest', ears: false, hand: false, loud: false, line: '', heard: '' }); })(); return this.going;
  }
  /** What the other voice says while he's on the phone, big on the card: in a loud hall he reads it. */
  other(words: string) { if (this.view.call && this.view.line !== words) this.set({ line: tail(words) }); }
  private going: Promise<void> = Promise.resolve();
  /** He hung up. Our voice comes back and knows what was said. */
  async back(what: string, /** what she's told when the line is open again (people/came.ts) */ rule = '', /** he stopped playing the customer and said this to her */ asked = ''): Promise<void> { if (!this.view.call) return; await this.going; this.set({ call: '', guest: '', note: '', line: '' }); if (what) this.memory.turns.push({ who: 'screen', text: `the call: ${what}` }); if (asked) this.memory.turns.push({ who: 'he', text: asked }); if (this.memory.turns.length < 2) return; this.set({ paused: true }); await this.start(rule ? `RULE. ${rule}` : what || 'The call is over.'); }
  /** Did this talk have to do with him just now? */
  with(name: string) { const n = name.split(' ')[0]; return this.memory.turns.slice(-8).some((x) => x.text.includes(name) || (n.length > 2 && new RegExp(`\\b${n}\\b`).test(x.text))); }
  /** Something came in by itself: a customer answered, somebody said yes. It knows it at once, and says it when nobody is talking. */
  news(what: string, aloud: boolean): void {
    this.memory.turns.push({ who: 'screen', text: what }); if (!this.line.on) return; if (!aloud || this.led) { this.line.know(`On the screen just now: ${what}`); return; }
    const say = (left: number) => this.after('news', 700, () => { if (!this.line.on) return; if (left && (this.line.level() > 0.04 || performance.now() - Math.max(this.lastHe, this.lastYou) < 900 || this.his || this.turns.some((x) => !x.over))) { say(left - 1); return; } this.line.tell(what); }); say(8);
  }
  /** The line broke off by itself. In the middle of a talk it comes back, once a minute at most. */
  /** The short word before it comes. Once for his words, however often they reach the brain. */
  private wordAt = { key: '', at: -1e9 };
  private first_(led: Lead, x: { name: string; args: Record<string, unknown> }) { const key = keyOf(x.name, x.args), t = performance.now(), w = this.wordAt; if (w.key === key && (t - w.at < 6000 || (this.lastHe > 0 && w.at > this.lastHe && t - w.at < 45_000))) return; this.wordAt = { key, at: t }; led.before(x.name, x.args); }
  /** That very order just happened, and he said nothing since: the voice only hands it over once more. */
  private did_(key: string): boolean { const at = this.just.get(key) ?? -1e9, t = performance.now(); return t - at < 6000 || (this.lastHe > 0 && at > this.lastHe && t - at < 45_000); }
  private gone(why: string) { if (this.chats) { this.run++; this.halt(); this.set({ state: 'rest', ears: false, hand: false }); this.o.log?.('line gone', why); this.dropped(why); return; } const t = performance.now(), busy = t - Math.max(this.lastHe, this.lastYou) < 25_000; if (why !== 'net' || !busy || this.view.call || t - this.broke < 60_000) { this.rest(); return; } this.broke = t; this.o.log?.('line back', why); this.run++; this.halt(); this.set({ state: 'rest', paused: true }); void this.start('', '', true); }
  private broke = -1e9;
  private net = watch(() => (this.o.there ? this.o.there() : Promise.resolve(true)), () => this.came());
  /** No internet. The card says so once, everything else goes on, and it looks again by itself. */
  lost(paused = false): void { this.o.log?.('internet away'); this.set({ got: '', state: 'rest', ears: false, hand: false, note: '', paused, away: true }); this.net.lost(); if (paused) this.wait(); }
  /** It's back. Was he in the middle of a talk a moment ago, it goes on by itself, else it says that it's there. */
  private came(): void { this.o.log?.('internet back'); if (this.view.state !== 'rest' || this.view.call) { this.set({ away: false }); return; } const p = this.view.paused, his = Biz.made && Biz.does ? `${Biz.does[0].toUpperCase()}${Biz.does.slice(1, 40)}, right? ` : '', note = `I'm back. ${his}${p ? 'Press here and we go on.' : 'Press here and talk.'}`, l = this.later; this.later = null; this.set({ away: false, note, got: '' }); if (l && performance.now() - l.at < 90_000) { void this.type(l.words); return; } if (p && performance.now() - this.broke < 45_000) { void this.start('', '', true); return; } setTimeout(() => { if (this.view.note === note) this.set({ note: '' }); }, 10_000); }
  /** The line closes, so nothing costs. What he made stays there for a minute. */
  rest() { if (this.view.state === 'rest') return; this.run++; this.halt(); void this.line.close(); this.set({ state: 'rest', ears: false, hand: false, paused: true, loud: false, note: '' }); Hand.rest(); this.wait(); }
  private halt() { this.his = null; this.line.hush(false); this.turns.forEach((x) => { x.over = true; x.jobs.forEach((j) => { j.dropped = true; }); x.ctl.abort(); }); this.turns = []; Object.values(this.t).forEach(clearTimeout); this.until = 0; }
  private clear() { stopFit(); this.just.clear(); forgetPeople(); forgetClose(); this.memory = blank(); this.over.clear(); this.work.forget(); Object.assign(Biz, { name: '', does: '', notes: [], made: false }); this.o.fresh(); this.host.go('/'); this.seen = ''; this.set({ doing: '' }); }
  /** Nobody there for a minute: the screen asks once, and only then it's for the next one. */ left: () => void = () => this.next();
  private wait() { this.after('left', LEFT, () => { if (this.line.on || this.view.call) this.wait(); else this.left(); }); }
  /** The next person: nothing of this one stays. */
  next() { this.run++; this.halt(); this.later = null; this.offered = -1e9; void this.line.close(); Hand.rest(); this.o.log?.('end', { turns: this.memory.turns.length }); this.clear(); this.set({ state: 'rest', heard: '', line: '', note: '', hand: false, ears: false, paused: false, loud: false, call: '', guest: '' }); this.lead?.fresh(); }
  private his: His | null = null; private down = false;
  /** A finger beside the system: on the card, on the row of businesses. */
  here() { if (this.line.on) this.alive(); else this.wait(); }
  /** His finger is on Kleegr, so it's his: what was being done stops in the middle, the voice too, and nothing moves until he's done. Then it goes on from what he did. */
  touched(on = '', down = false): void {
    this.down = down; this.fingered = performance.now(); this.lead?.touched(true); if (!this.line.on) { if (this.led) this.after('his', 1600, () => { if (!this.down) this.lead?.touched(false); }); this.wait(); return; } const t = performance.now(); this.alive();
    if (!this.his) {
      const store = this.host.store(), h: His = (this.his = { at: t, last: t, before: picture(store), path: this.host.path(), left: [], pressed: [], broke: false }), stands = this.work.halt(); this.stopTimer('plan', 'claim', 'alone', 'trouble', 'more', 'peek', 'news'); unring();
      for (const x of this.turns) {
        if (x.over) continue; const asked = !x.jobs.length && !!x.id;
        for (const j of x.jobs) { if (j.state === 'over' || j.dropped || (j.state === 'runs' && stands)) continue; j.dropped = true; this.just.delete(j.key); h.left.push(j.text); }
        for (const q of x.queue.splice(0)) if (q.kind === 'DO') h.left.push(q.text);
        if (asked && !h.left.length) h.left.push(`what he asked for last: "${[...this.memory.turns].reverse().find((y) => y.who === 'he')?.text || ''}"`); x.taken = true; x.over = true; x.ctl.abort();
      }
      if (h.left.length || this.line.level() > 0.04 || this.view.state === 'talking') {
        h.broke = true; this.line.hush(true); this.line.rule('His finger is on the system: it\'s his turn now. Stop in the middle of the word. Say nothing, not even that you stopped, until something new comes from the backend or he talks.');
        const open = (n: number) => this.after('hush', 250, () => { if (n && this.line.level() > 0.04) open(n - 1); else this.line.hush(false); }); open(20); this.set({ state: 'listening', hand: false, line: 'Go ahead, it\'s yours.', doing: '' });
      }
      this.o.log?.('his turn', { left: h.left, stands });
    }
    const h = this.his; h.last = t; if (on && h.pressed[h.pressed.length - 1] !== on) h.pressed.push(on); this.rests();
  }
  /** The rest of the same turn: he lets go, writes, scrolls. Writing begins one too. */
  goesOn(what: string) { if (/^pointer(up|cancel)$/.test(what)) this.down = false; if (this.led && !this.line.on) { this.after('his', 1600, () => { if (!this.down) this.lead?.touched(false); }); return; } if (this.his) { this.his.last = performance.now(); this.alive(); this.rests(); } else if (what === 'keydown') this.touched(); }
  /** He's done when his finger rests: a moment, longer when he's writing. */
  private rests() { this.after('his', /^(input|textarea|select)$/i.test(document.activeElement?.tagName || '') && !document.activeElement?.closest('#kl-ai') ? 4200 : 2600, () => { if (this.down || this.work.busy) { this.rests(); return; } this.handBack(false, true); }); }
  /** The sign up is open and he's at it: a word at most, and then the line closes. */
  private quietly() { if (!this.line.on) return; this.turns.forEach((x) => { x.over = true; x.jobs.forEach((j) => { j.dropped = true; }); x.ctl.abort(); }); this.turns = []; if (performance.now() - Math.max(this.lastYou, this.lastDone) > 9000) this.line.rule('He opened the sign up page himself and writes on it now. Say only "Take your time." and nothing after it.'); const shut = (n: number) => this.after('form', 2600, () => { if (!this.line.on || this.host.path() !== FORM) return; if (n && (this.line.level() > 0.04 || performance.now() - Math.max(this.lastHe, this.lastYou) < 2400)) shut(n - 1); else this.rest(); }); shut(5); }
  /** Back from him. `talks`: he said what he wants, so his words lead. `on`: go on by itself. */
  private handBack(talks: boolean, on = false) {
    const h = this.his; this.his = null; this.stopTimer('his'); if (this.led) this.lead!.touched(false); if (!h || !this.line.on) return; const store = this.host.store(), did = hisDoing(changes(h.before, store), store), path = this.host.path(), moved = path !== h.path, place = this.where(), at = place.split('\n').slice(0, 2).join(' ').slice(0, 160);
    const words = did.length ? `He did himself on the screen: ${did.join('; ')}.` : moved || h.pressed.length ? `He pressed himself: ${h.pressed.slice(-4).join(', ') || 'somewhere'}. Nothing changed by it.` : ''; if (words) this.memory.turns.push({ who: 'screen', text: words });
    this.o.log?.('his turn over', { did, pressed: h.pressed, left: h.left, ms: Math.round(performance.now() - h.at) }); const spoke = talks || this.lastHe > h.at; this.stopTimer('hush'); this.line.hush(false); if (this.view.line.startsWith('Go ahead')) this.set({ line: '' });
    if (path === FORM) { this.seen = place; this.quietly(); return; }      // there he writes about himself: nobody looks over his shoulder
    if (this.led) { this.seen = place; if (words) this.line.know(words); return; }
    if (h.left.length) for (const x of h.left) this.memory.turns.push({ who: 'screen', text: `NOT done, he took over before it: ${x}` });
    if (!on || spoke) { if (words) this.line.know(words); this.seen = place; return; }
    if (h.left.length) { this.seen = place; void this.hand('', goOn(did, at, h.left)); return; }
    if (did.length || h.broke) { this.seen = place; if (did.length) this.lastDone = performance.now(); this.line.rule(`He just used the system with his own finger, and he's done now. ${words || 'He only looked.'} Open now: ${at}. ${did.length ? 'Say half a sentence about exactly that, never that you did it, and what grows out of it.' : 'Pick up in one short sentence, from what he looks at.'}`); return; }
    if (place !== this.seen) { this.seen = place; this.line.know(`He pressed something himself. Open on the screen now: ${place}`); }
  }
}
/** The last sentence or two, so the card never fills up. */
function tail(s: string, max = 130) { if (s.length <= max) return s; const p = s.match(/[^.!?]+[.!?]*\s*/g) || [s]; let out = ''; for (let i = p.length - 1; i >= 0 && (out + p[i]).length <= max; i--) out = p[i] + out; return (out || s.slice(-max).replace(/^\S*\s/, '')).trim(); }
