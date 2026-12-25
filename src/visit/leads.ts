/**
 * The voice on a visit (lane 6). The pieces, their order and their words are lane 7's (index.ts, troubles.ts); in here is the talking around it: it says what comes
 * before it comes, waits until it's said, hears what he means with his answer, lets him call his own office, and closes. While nobody talks (the sound is off, or no
 * microphone) it does nothing at all, and the fingers go their way (touch.ts).
 * The talk itself stays free: a real question goes to the voice, something else he wants to see to the brain, as always. Then it goes on from there.
 */
import { num } from '@/assistant/num';
import { tradeAsk, tradeOf } from '@/assistant/ready';
import { asks, type Feature } from '@/ask';
import { nowIndustry } from '@/store/industry';
import { spoken } from '@/assistant/time';
import type { Lead, Talk } from '@/assistant/talk';
import { canvas, LINE, useCanvas } from '@/canvas/state';
import { picked } from '@/canvas/Canvas';
import { WANTS, type Piece, type Want } from '@/data/industries/troubles';
import { useFrame } from '@/frame/parts';
import { closing } from '@/modules/close';
import { useClose } from '@/modules/close/state';
import { useCall } from '@/people/call';
import { useStore } from '@/store/useStore';
import { Lines } from './lines';
import { BUSINESS, GROUPS, ON, touch } from './touch';
import { useVisit, visit, type At, type Says } from './index';

const S = useStore.getState, now = () => performance.now(), DEMO = 'Free demo', ELSE = 'Something else';
const YES = /^(ok(ay)?|yes|yeah|yep|yup|sure|alright|go( ahead| on| for it)?|please|show me|let'?s (see|go)|do (it|that)|why not|mhm|uh huh|wow|nice|cool|ha+)\b/i, NO = /^(no|nope|nah|not (really|now|yet))\b/i;
const ASKS = /\?\s*$|^(what|how|does|do you|can (it|you|i)|is (it|this|that)|are you|why|who|where|when|will it)\b/i, MANY = /\b(\d{1,3}|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|a hundred|a dozen)\b|\b(nobody|none|zero|many|lots?|plenty|always|all the time|every (day|week|month)|some|a few|a couple)\b/i;
/** What a man calls himself, and that's how she says it back. Kitchens and basements: a contractor. */
const CALLS = /\b(contractor|builder|plumber|electrician|handyman|landlord|property manager|realtor|lawyer|attorney|accountant|bookkeeper|dentist|doctor|mechanic|garage|restaurant|pizza|catering|insurance|mortgages?|staffing|plumbing|heating|clothing store|shoe store|wigs?)\b/i;
const HIS: Record<string, string> = { construction: 'Contractor', 'solo-contractor': 'Contractor' }, cap = (x: string) => x && x[0].toUpperCase() + x.slice(1);
/** He wants something done or shown: then the working brain gets it, with all its hands. Everything else he says in the middle of a visit is a remark, and the story goes on. */
const WISH = /^(ok(ay)?,? |so |and |now |please )*(show|open|go|take|make|change|add|send|write|delete|move|build|put|give|find|text|email|call|book|connect|switch|turn)\b|\b(show me|let me see|i(?:'d| would)? (?:want|like) to see|can (?:you|it|we|i) |could (?:you|it) |what about|how about|what if|i want (?:it|this|you|a|an) )/i, WORK = /\b(i do|we do|i have a|i run|i own|we have a|i'?m an? )\b/i;
const asksIt = (w: string) => w.split(/(?<=[.!?])\s+/).some((x) => ASKS.test(x)), plain = (w: string) => w.replace(/^[\s.,!?;:]+/, '').trim();
const HOME = /\b(free )?demo\b|sign (me )?up|how (do|can) (i|we) (get|start|buy)|i('ll| want to)? take it|where do i sign up|i want this\b/i, TROUBLE = /\b(never|nobody|no one|don'?t|doesn'?t|won'?t|can'?t|disappear|ghost|los(e|ing)|late|hate|forget|chas(e|ing)|headache|crazy|mess)\b/i;
const WANT: Record<Want, RegExp> = { more: /custom|clients?\b|leads|more (work|jobs|business|calls)|\bgrow\b|sell more|losing|disappear|ghost|never (call|get|hear)|call(ed)? (me )?back/i, paid: /\bpa(id|y|ys|ying|yments?)\b|\bowes?\b|\bmoney\b|invoice|\bbills?\b|collect|chas(e|ing)|\bextras?\b/i, less: /headache|mess|control|organi[sz]ed|crazy|show up|no.?shows?|\bsubs?\b|\bcrew\b|my (guys|men|workers)|schedul|all day|tells me/i };
/** What the three stories are about: a trouble with one of these starts the story, everything else he names comes by itself. */
const STORY: Record<Want, string[]> = { more: ['stale', 'lost', 'estimate', 'missed', 'phoneai', 'review', 'many', 'ad', 'newone', 'waiting'], paid: ['owes', 'invoice', 'cash', 'estimate', 'change', 'sign', 'jobbill', 'parts'], less: ['sick', 'fill', 'field_day', 'steps', 'remind', 'board', 'late', 'calendar'] };
/** Words that say nothing about which pick he means. */
const SMALL = new Set('a an the it its that this them they her his him he she my me i to of on in for out up all one like have just please with and or is are be do go'.split(' '));
const bag = (t: string) => t.toLowerCase().replace(/[^a-z0-9$ ]/g, ' ').split(/\s+/).filter((w) => w && !SMALL.has(w));
/** want, business: the empty screen asks · story: the pieces · phone: he may call himself · close · form: he signs up · free: a business nobody wrote a visit for */
type Now = 'off' | 'want' | /** something he asked for himself stands there (src/ask) */ 'wish' | 'business' | 'story' | 'phone' | 'call' | 'close' | 'form' | 'free';

export class Leads implements Lead {
  now_: Now = 'off'; log: (what: string, data?: unknown) => void = () => undefined; /** 1 = as at the booth. A test makes it faster. */ pace = 1; /** The link by text is switched on in the real Kleegr. */ sends = false;
  private talk: Talk; private picks: string[] = []; private want: Want | '' = ''; private his = ''; private trade = ''; private here: Record<string, unknown> | undefined; private kept = ''; private no = 0; private first = true; private get ways() { return this.sends ? ['Text me', 'Right here', 'Scan'] : ['Right here', 'Scan', ELSE]; } /** words that were handed over already, and words that were no answer */ private over = ''; private heardIt = ''; /** since when the voice may talk by itself, because he asked something */ private own = 0; private takenAt = -1e9; private hi = ''; private saying = false; private hushed = false; private calm = 0; private when = ''; private later = '';
  private turn = 0; private held = false; private stir = 0; private asked = 0; private nudged = 0; private left = 0; private clock: ReturnType<typeof setInterval> | undefined; private hush: ReturnType<typeof setTimeout> | undefined; private goon = 0;
  private got = ''; private saidAt = 0; private all = ''; private used = ''; private words = ''; private wordsAt = -1e9; private taken = ''; private id: string | null = null; private finger = false; private began = 0;

  constructor(talk: Talk) {
    this.talk = talk;
    useCall.subscribe((s, was) => { if (this.now_ === 'call' && was.call && was.call.state !== 'over' && (!s.call || s.call.state === 'over')) void this.hungUp(); });
    // his own finger on the offer: he fills it in now, so she's quiet. And when he closes it again, the three ways stand there as before
    useClose.subscribe((s, was) => { if (this.now_ === 'close' && s.step !== was.step && (s.step === 'who' || s.step === 'about' || s.step === 'when')) { this.begins('form'); this.offered = true; } });
    useFrame.subscribe((s, was) => { if (was.signs && !s.signs && this.now_ === 'form') { this.begins('close'); this.ask('', this.ways); } });
    // the brain brought a piece he asked for: below it stands what leads on, the same as when it comes from here
    useCanvas.subscribe((c, was) => { if (!this.on || c.stands === was.stands || (this.now_ !== 'want' && this.now_ !== 'wish')) return; const big = c.stands.find((x) => x.where === 'big'); if (!big?.there || c.picks.length || this.brought === big.turn || this.showing) return; this.brought = big.turn; if (this.now_ === 'want') this.begins('wish'); this.ask('', asks.after(asks.of(big.name))); this.asked = now(); });
    // the picks as they stand, whoever put them there
    useVisit.subscribe((v, was) => { if (this.on && was.busy && !v.busy && this.later) { const l = this.later; this.later = ''; setTimeout(() => this.go(l), 60); } });
  }
  get on() { return this.now_ !== 'off'; }
  /** Somebody pressed or talked since it was empty. */
  get begun() { return !this.first || this.now_ !== 'want' || visit.at().trouble !== ''; }
  private voice() { return this.talk.line.on; }
  /** The empty screen, for whoever comes next. */
  begin() { setTimeout(asks.ready, 1500); this.reset(); this.now_ = 'want'; touch.on(() => { if (this.voice()) void this.close(); else closing.open(); }); touch.empty(); this.ask(LINE, WANTS.map((x) => x.pick)); picked.on = (say) => this.press(say); visit.voice(this.says); clearInterval(this.clock); this.clock = setInterval(() => this.tick(), 200); }
  end() { this.reset(); this.now_ = 'off'; visit.voice(); touch.off(); clearInterval(this.clock); useCanvas.setState({ voice: false }); }
  private reset() { this.turn++; clearTimeout(this.hush); Object.assign(this, { picks: [], want: '', his: '', trade: '', here: undefined, kept: '', no: 0, first: true, when: '', word: '', offered: false, later: '', held: false, finger: false, got: '', all: '', used: '', words: '', taken: '', over: '', heardIt: '', own: 0, saying: false, id: null, nudged: 0, asked: 0, goon: 0, stir: now(), began: 0, voiced: false }); }
  private ask(line: string, picks: string[]) { this.picks = picks; canvas.ask(line, picks); }
  /** What can be picked right now. */
  private get open(): string[] { return this.now_ === 'story' ? visit.at().picks : this.picks; }

  // ── what he does ──
  /** One of the big words under his finger. It counts at once, always. The first one opens the line too, and the voice joins where he is by then; no voice comes, then it simply goes on by finger. */
  press(say: string) {
    this.stir = now(); this.held = false; this.log('presses', say); if (this.now_ === 'wish' && !this.voice()) { this.go(say); return; } if (this.voice()) { this.talk.line.know(`He pressed "${say}" on the screen.`); this.go(say); return; }
    if (this.first && this.now_ === 'want') { this.first = false; const my = this.turn, comes = this.talk.start().then(() => { if (my === this.turn && this.voice()) this.joins(say); }); this.opens = Promise.race([comes, new Promise<void>((r) => setTimeout(r, 3500))]); void this.opens.then(() => { this.opens = null; }); } void touch.press(say);
  }
  private opens: Promise<void> | null = null;
  /** The voice is there. His finger was faster: it goes on where he stands now. */
  private joins(say: string) {
    const f = touch.at(), v = visit.at(); this.want = f.want; if (v.trouble) { this.trade = v.trade; this.now_ = 'story'; this.stir = now(); if (!visit.busy) visit.asks(); return; }
    if (f.here && f.here !== GROUPS) { this.begins('business'); this.stood = nowIndustry()?.key ?? ''; this.here = f.here; this.picks = Object.keys(f.here); this.asked = now(); return; } this.go(say);
  }
  heard(all: string) {
    if (!(all.length > this.all.length && all.startsWith(this.all))) Object.assign(this, { used: '', taken: '', over: '', heardIt: '' });      // he starts a new sentence: the same "yes" counts again
    this.stir = now(); this.all = all; this.words = this.fresher(all); this.wordsAt = now(); clearTimeout(this.hush); if (this.now_ === 'form' || !this.words) return; this.held = true; this.goon = 0;
    if (this.own || (this.words !== this.taken && asksIt(this.words))) this.mine();
    this.hush = setTimeout(() => { if (this.words && this.words !== this.taken && this.words !== this.heardIt) this.take(this.words, null); }, 480 * this.pace);
  }
  spoken(t: string) { this.got += t; this.saidAt = now(); }
  /** The voice handed it over. true = it's an answer, and it's happening. */
  hand(id: string, all: string): boolean | 'ask' {
    const w = this.fresher(all), line = this.talk.line; if (this.now_ === 'free' || this.now_ === 'off') return false;
    // The voice hands the same words over again and again, as long as nothing new was said. Once is enough.
    if (!w || w === this.taken || w === this.over) { line.quiet(id); return true; }
    this.all = all; this.words = w; if (this.take(w, id)) return true;
    this.over = w; if (HOME.test(w) && this.now_ !== 'form' && this.now_ !== 'call') { line.quiet(id); this.used = this.all; this.taken = w; void this.close(); return true; }
    if (WISH.test(w) || (asksIt(w) && (this.now_ === 'want' || this.now_ === 'wish'))) { this.mine(); return false; } if (asksIt(w) || this.says_(w)) { this.mine(); return 'ask'; } if ((this.now_ === 'want' || this.now_ === 'wish' || this.now_ === 'business') && (WORK.test(w) || w.split(/\s+/).length > 2)) return false;      // a business nobody has a word for: the brain finds it
    line.quiet(id); return true;
  }
  /** A remark that is one, and not the end of the answer he just gave: "Nobody. Nobody knows my number." */
  private says_(w: string) { return w.split(/\s+/).length > 3 && now() - this.takenAt > 5000 * this.pace && !this.saying && (this.now_ === 'story' || this.now_ === 'phone' || this.now_ === 'close') && !visit.busy; }
  /** What he said since his last answer. */
  private fresher(all: string) { return plain(this.used && all.startsWith(this.used) ? all.slice(this.used.length) : all); }
  private take(words: string, id: string | null): boolean {
    const w = words.trim().slice(-220), c = this.wish(w) ?? this.match(w); if (!c) { this.log(id ? 'free' : 'not sure', w); this.heardIt = words; if (this.says_(w)) this.mine(); if (!visit.busy) this.goon = asksIt(w) || WISH.test(w) ? 5000 : 1800; return false; }
    this.taken = words; this.takenAt = now(); this.used = this.all; this.id = id; this.held = false; this.own = 0; this.goon = 0; this.log('answers', `${w} = ${c}`);
    if (this.now_ === 'story' && NO.test(w) && c === this.open[0] && /^should/i.test(visit.at().asks ?? '')) { const my = this.turn; void this.say('story.no', my).then((ok) => { if (ok && !visit.busy) this.go(c); }); return true; }      // "no", and it does it all the same? Not without a word
    this.go(c); return true;
  }
  /** Something of Kleegr he asks for, by its name or in his own words: '?sign'. In the middle of a story only when he really asks for it. "I never get paid" is a trouble, and that has its story. */
  private wish(w: string): string | undefined {
    const n = this.now_; if (n === 'off' || n === 'form' || n === 'call' || n === 'free' || n === 'phone' || !w) return undefined; const wants = asksIt(w) || WISH.test(w); if (asks.else(w) && n !== 'business') return '?'; if (n === 'story' || n === 'close') { if (!wants || HOME.test(w) || this.match(w)) return undefined; }
    const f = asks.hears(w); if (!f || (n === 'business' && !wants)) return undefined; const t = tradeOf(w)?.key; if (t && !wants) return undefined; const x = WANTS.find((y) => WANT[y.key].test(w)); if (x && !wants && TROUBLE.test(w) && STORY[x.key].includes(f.key)) return undefined; if (t && !this.trade) this.trade = t; return `?${f.key}`;
  }
  /** Which one of the picks does he mean? */
  private match(w: string): string | undefined {
    const n = w.split(/\s+/).length, asks = ASKS.test(w), l = this.now_ === 'story' ? [...this.open, ...(visit.at().also ?? [])] : this.open; if (this.now_ === 'form' || this.now_ === 'call' || !w) return undefined;
    if (this.now_ === 'wish') { const mine = bag(w), hit = l.map((p) => ({ p, n: bag(p).filter((x) => mine.includes(x)).length })).sort((a, b) => b.n - a.n)[0]; return hit?.n && !asks ? hit.p : NO.test(w) && n < 6 ? '?' : YES.test(w) && n < 7 ? l[0] : undefined; }
    if (this.now_ === 'want' || this.now_ === 'business' || (this.now_ === 'free' && !this.trade)) {
      const t = tradeOf(w)?.key ?? '', x = WANTS.find((y) => WANT[y.key].test(w)); if (asks && !x) return undefined; const kind = this.here && Object.keys(this.here).find((k) => k !== 'More' && bag(k).some((y) => bag(w).includes(y)) && typeof this.here![k] !== 'string');
      if (t) this.word = cap(w.match(CALLS)?.[0].toLowerCase() ?? HIS[t] ?? '');
      if (x) { this.his = w; if (t) this.trade = t; return x.pick; } if (t) { this.trade = t; return this.want ? '@business' : '@want'; } if (kind) return kind; if (this.now_ !== 'want' && tradeAsk(w)) return '@which'; return undefined;
    }
    if (HOME.test(w) && l.includes(DEMO)) return DEMO; const many = w.match(MANY); if (many?.[1]) this.kept = many[1].toLowerCase();
    if (this.now_ === 'close') return NO.test(w) || /later|think about it|not now|something else/i.test(w) ? ELSE : /scan|code|camera/i.test(w) ? 'Scan' : /text|number|email/i.test(w) && l.includes('Text me') ? 'Text me' : /here|\bnow\b|screen/i.test(w) || (YES.test(w) && n < 7) ? 'Right here' : undefined;
    if ((this.now_ === 'story' || this.now_ === 'phone') && !l.some((x) => /together/.test(x)) && /\bput (it|this|that|them|everything) (all )?together\b|(show|see) (me )?(all of it|the whole thing)\b/i.test(w)) return '@end';
    if (this.now_ === 'phone') return /listen|loud|\bno\b|nah|you do/i.test(w) ? 'Let me listen' : /call|\btry\b/i.test(w) || (YES.test(w) && n < 7) ? 'Call' : undefined;
    if (asks && n > 5) return undefined; const mine = bag(w), hits = l.map((p) => ({ p, n: bag(p).filter((x) => mine.includes(x)).length })).sort((a, b) => b.n - a.n)[0]; if (hits?.n) return hits.p; if (/by (it|them)sel(f|ves)|automatic|without me/i.test(w) && l.includes('By itself, please')) return 'By itself, please';
    const sum = l[0]?.startsWith('$') ? num(w) : undefined; if (sum) return `$${sum}`; if (asks) return undefined; if (((YES.test(w) || NO.test(w)) && n < 7) || (many && n < 9)) return l[0]; return undefined;
  }
  touched(on: boolean) { this.stir = now(); this.finger = on; this.goon = 0; }

  // ── the way ──
  private go(say: string) {
    this.nudged = 0; this.goon = 0; const w = WANTS.find((x) => x.pick === say); if (w && this.now_ !== 'close') { this.want = w.key; void this.into(); return; } if (say === '@business') { void this.into(); return; } if (say === '@want') { void this.wants('open.business'); return; } if (say === '@which') { void this.speak(tradeAsk(this.words)?.question ?? '', this.turn); return; }
    const to = this.now_ === 'business' ? this.here?.[say] : undefined; if (typeof to === 'string') { this.trade = to; void this.into(); return; } if (to) { this.here = to as Record<string, unknown>; this.ask(BUSINESS, Object.keys(this.here)); return; }
    if (say[0] === '?') { const f = asks.key(say.slice(1)); if (f) void this.wished(f); else void this.more(); return; } if (this.now_ === 'wish') { const f = asks.named(say); if (f) void this.wished(f); else if (say === DEMO) void this.close(); else void this.more(); return; }
    if (say === ELSE) { if (this.now_ === 'close') this.no++; if (this.no > 1) { void this.close('close.bye'); return; } void this.other(this.now_ === 'close' ? 'close.no' : 'else.ask'); return; }
    if (this.now_ === 'close') { void this.form(say === 'Scan' ? 'code' : say === 'Text me' ? 'link' : 'type'); return; } if (this.now_ === 'phone' && say === '@end') { this.begins('story'); void visit.to('end').then((r) => this.after(r)); return; } if (this.now_ === 'phone') { if (say === DEMO) void this.close(); else void this.ring(say !== 'Call'); return; }
    if (this.now_ !== 'story') return; if (visit.busy && !visit.at().his) { this.later = say; return; } if (say === DEMO) { void this.close(); return; } if (say === '@end') { void visit.to('end').then((r) => this.after(r)); return; } if (visit.goes(say) === 'phone') { void this.phone(say !== 'My phone rings'); return; } void visit.pick(say).then((r) => this.after(r));
  }
  private after(r: At & { demo?: boolean; else?: boolean }) { if (r.demo) void this.close(); else if (r.else) void this.other('else.ask'); }
  private begins(n: Now) { this.now_ = n; this.saying = false; this.asked = 0; this.goon = 0; this.stir = now(); return ++this.turn; }

  private async into() {
    const w = WANTS.find((x) => x.key === this.want); if (!w) return this.wants('open.hi');
    if (!this.trade) { const my = this.begins('business'); this.stood = nowIndustry()?.key ?? ''; this.here = GROUPS; this.ask(BUSINESS, Object.keys(GROUPS)); if (!(await this.say(TROUBLE.test(this.his) ? 'biz.trouble' : `want.${w.key}`, my))) return; await this.say('biz.ask', my); if (my === this.turn) this.asked = now(); return; }
    const my = this.begins('story'); this.ask('', []); if (!visit.has(this.trade)) { this.log('no visit for', this.trade); this.trade = ON; this.word = ''; if (!(await this.say('biz.other', my))) return; }      // nobody wrote one for him yet: he sees it on a contractor, and hears that it is one (CHECK 205)
    if (tradeOf(this.talk.memory.does)?.key !== this.trade) this.talk.be(this.trade); const at = (this.his && visit.start(this.his, this.trade)) || visit.start(this.want as Want, this.trade); this.his = '';
    if (!at) { this.now_ = 'free'; this.talk.free(this.trade); return; } if (my === this.turn) this.after(await visit.next());
  }
  /** He asked for it: half a sentence, and it stands there, big and alone. Below it two that lead on, and a door. */
  private async wished(f: Feature) {
    this.card(false); const my = this.begins('wish'), does = asks.does(f); if (visit.at().trouble) visit.end(); canvas.on(); this.ask('', []); if (this.trade && tradeOf(this.talk.memory.does)?.key !== this.trade) this.talk.be(this.trade); this.log('asked for', f.key);
    if (does) { await this.talk.work.run(does, {}, new AbortController().signal); if (my === this.turn) this.asked = now(); return; }
    const t = asks.says(f); if (t && !(await this.speak(t, my))) return; this.showing = true; await asks.show(f); this.showing = false; if (my !== this.turn) return; this.ask('', asks.after(f)); this.asked = now(); this.talk.line.know?.(`On the screen now: ${f.name}. He can pick: ${this.picks.join(', ')}.`);
  }
  /** "What else can it do?" Three good things he hasn't seen yet, big, on the empty screen. */
  private async more() { this.card(false); const my = this.begins('wish'); if (visit.at().trouble) visit.end(); canvas.on(); canvas.clear(); const l = asks.three(); this.ask(LINE, l); await this.say('else.ask', my); if (my === this.turn) this.asked = now(); }
  private brought = 0; private showing = false;
  private async wants(line: string) { const my = this.begins('want'); canvas.clear(); this.ask(LINE, WANTS.map((x) => x.pick)); await this.say(line, my); if (my === this.turn) this.asked = now(); }
  /** Something else: what he hasn't seen yet. */
  private async other(line: string) { this.card(false); const my = this.begins('want'), seen = this.seen, trade = this.trade; visit.end(); canvas.on(); canvas.clear(); this.trade = trade; this.his = ''; const l = WANTS.filter((x) => !seen.has(x.key)).map((x) => x.pick); this.ask(LINE, l.length ? l : WANTS.map((x) => x.pick)); await this.say(line, my); if (my === this.turn) this.asked = now(); }
  private seen = new Set<Want>(); private stood = ''; /** The word he himself has for his business, only when he said it. */ private word = ''; private heardOnly = false; private offered = false;

  /** The words of the visit, one after the other, and never over him. */
  private says: Says = async (what, p, place) => {
    if (!this.on) return; if (!this.voice() && this.opens) await this.opens; const my = this.turn; if (place === 'phone' && what === 'then' && this.voiced) await this.back(my); if (!this.voice()) return; this.voiced = true; if (this.want) this.seen.add(this.want);
    if (what === 'touch' || what === 'good') { await this.say(`touch.${what === 'touch' ? 'ask' : 'good'}`, my); return; }
    if (place === 'phone' && what === 'first') return;      // that's said already, before he picked how
    if (place === 'phone' && what === 'then') { await this.pause(500); await this.say(!this.when ? 'phone.over' : this.heardOnly && Lines.has('phone.heard') ? 'phone.heard' : 'phone.booked', my); return; }
    if (what === 'first') { const nice = !this.began++ && this.word ? Lines.take('biz.nice', { trade: this.word }) : ''; await this.speak(nice ? `${nice} ${p.first}` : p.first, my); this.tells(p); return; }
    if (what === 'turn') { if (p.turn) await this.speak(p.turn, my); return; }
    if (what === 'then') { if (p.then) await this.speak(this.second(p), my); await this.pause(900); if (place === 'end') void this.ends(my); return; }
    if (place === 'end') return; this.asked = 0; this.goon = 0; if (!(await this.free(my)) || visit.busy) return; if (p.asks) await this.speak(p.asks, my); if (my !== this.turn || visit.busy) return; this.asked = now();      // the question first, and only then it counts how long he's quiet
    if (!p.asks && p.turn && my === this.turn) { await this.pause(900); if (my === this.turn && !this.held && !visit.busy && this.open[0]) { if (this.open[0] === 'My phone rings') void this.phone(true); else this.go(this.open[0]); } }      // he signed, and the story leads on by itself
  };
  /** The first wording is the best one, the others are for the second time. */
  private second(p: Piece) { const n = this.times.get(p) ?? 0, l = [p.then!, ...(p.or ?? [])]; this.times.set(p, n + 1); return l[n % l.length]; }
  private times = new Map<Piece, number>(); private voiced = false;

  /** A customer calls, and the office's own AI picks up. She never calls anybody herself: he is the customer, or he listens. */
  private async phone(itself = false) { const my = this.begins('phone'); this.when = ''; this.ask('', []); if (!(await this.say(itself ? 'phone.lead.itself' : 'phone.lead', my))) return; await this.pause(350); if (my !== this.turn) return; this.ask('', ['Call', 'Let me listen', DEMO]); await this.say('phone.ask', my); if (my === this.turn) this.asked = now(); }
  private async ring(listens: boolean) {
    const my = this.begins('call'); this.ask('', []); this.heardOnly = listens; if (listens) { if (!(await this.say('phone.listen', my))) return; this.now_ = 'story'; this.after(await visit.to('phone')); return; }
    const r = await this.talk.work.run('call.comes-in', { answered: 'himself', why: '' }, new AbortController().signal); this.log('does', r.did || r.say); if (!r.ok && my === this.turn) { this.now_ = 'story'; await visit.rang(); }
  }
  /** He hung up. Our voice comes back, and what stands there now is what counts. */
  private async hungUp() {
    this.begins('story'); if (!visit.busy) await visit.rang();
  }
  /** Our voice closed for the call, it's back in a second or two. And what stands in the calendar since then. */
  private async back(my: number) {
    for (let i = 0; i < 50 && !this.voice(); i++) await new Promise((r) => setTimeout(r, 200)); if (my !== this.turn) return;
    const a = S().appointments.filter((x) => Date.now() - +new Date(x.createdAt ?? 0) < 6 * 60_000).sort((x, y) => +new Date(y.createdAt ?? 0) - +new Date(x.createdAt ?? 0))[0]; this.when = a ? spoken(new Date(a.startTime)).replace(/:00 (AM|PM)/, ' $1') : '';
  }
  /** It came together. What that is, and then the free demo. */
  private async ends(my: number) { if (!(await this.say('end.then', my))) return; await this.pause(1100); if (!(await this.say('end.team', my))) return; await this.pause(1300); if (my === this.turn && !this.held && !this.finger) void this.close('', true); else this.asked = now(); }
  /** The question, a second and a half quiet, the offer, and right here. `asks`: it came here by itself; he said "Free demo", then he wants it already. */
  private async close(line = '', asks = false) {
    const my = this.begins('close'), k = visit.at().trouble; this.offered = false; this.ask('', this.ways); if (line) { this.card(false); await this.say(line, my); if (my === this.turn) this.asked = now(); return; }
    if (asks) { if (!(await this.say('close.ask', my))) return; await this.pause(1500); if (!(await this.free(my))) return; } this.card(true); if (!(await this.say('close.offer', my))) return; this.offered = true; /* only when he heard all of it */ this.asked = now(); await this.say(this.sends ? 'close.how' : Lines.has(`close.${k}`) ? `close.${k}` : 'close.any', my);
  }
  /** What he gets, big and in Chaim's own words, in the second she says it (P7). The form comes under it, on the same card. */
  private card(on: boolean) { if (on) closing.open(); else if (useFrame.getState().signs) closing.close(); }
  private form(way: 'type' | 'code' | 'link') { const my = this.begins('form'); /* he said yes before he heard what he gets */ if (!this.offered) { this.offered = true; void this.say('close.offer', my); } this.log('form', closing.open({ way })); }
  /** The sign up went out, or it didn't. */
  booked(ok: boolean) { if (!this.on) return; const my = this.begins('close'); this.ask('', [ELSE]); this.asked = now(); void this.say(ok ? 'close.booked' : 'close.failed', my); }

  // ── saying it ──
  private pause(ms: number) { return new Promise<void>((r) => setTimeout(r, ms * this.pace)); }
  /** Until he's done, with his finger or with what he says. */
  private async free(my: number) { while (my === this.turn && (this.held || this.finger)) await new Promise((r) => setTimeout(r, 80)); return my === this.turn; }
  private async say(key: string, my: number): Promise<boolean> { const t = Lines.take(key, { n: this.kept || undefined, when: this.when || undefined }); if (!t || !this.voice()) return my === this.turn; return this.speak(t, my); }
  /** One sentence or two, and it comes back when they're said. He cuts in: then he's first. */
  private async speak(t: string, my: number): Promise<boolean> {
    if (!(await this.free(my)) || !this.voice()) return my === this.turn; const n = t.split(/\s+/).length, from = now(), end = from + 4500 + n * 480; this.got = ''; this.saidAt = 0; for (let i = 0; i < 15 && this.hushed && this.talk.line.level() > 0.04; i++) await this.pause(80); this.saying = true; this.own = 0; this.loud(true); this.log('says', t); this.talk.line.tell(Lines.take('form.say', { t }) || `Say exactly this and nothing else: "${t}"`, this.id); this.id = null;
    await this.until(my, n, from, end); await this.pause(260); if (my === this.turn) this.saying = false; return this.free(my);
  }
  private async until(my: number, n: number, from: number, end: number) { while (my === this.turn && this.voice() && now() < end) { await new Promise((r) => setTimeout(r, 60)); if (this.wordsAt > from && this.held) break; if (this.saidAt && this.got.trim().split(/\s+/).length >= n * 0.75 && now() - this.saidAt > 420 * this.pace && this.talk.line.level() < 0.04) break; } }
  /** He asked something, now the voice may talk by itself. Else one hears it only while it says a line of the visit: whatever comes into its head in between stays there. */
  private mine() { this.own = now(); this.loud(true); }
  private loud(on: boolean) { if (this.hushed !== on) return; this.hushed = !on; this.talk.line.hush(!on); }
  private gate() {
    const t = now(), line = this.talk.line, k = this.pace; if (line.level() > 0.04) this.calm = t; const still = t - Math.max(this.calm, this.saidAt); if (this.own && !this.talk.thinks && (this.saidAt > this.own ? still > 1500 * k && t - this.wordsAt > 1500 * k : t - this.own > 9000 * k)) this.own = 0;
    if (this.now_ === 'free' || this.saying || this.own) this.loud(true); else if (!this.hushed && still > 600 * k) this.loud(false); else if (this.hushed) line.hush(true);
  }
  /** So that a free question gets an answer that fits what stands there. */
  private tells(p: Piece) { this.talk.line.know(`On the screen now: ${Object.values(p.sight).filter((v) => typeof v === 'string').join(', ') || 'a piece of Kleegr'}. He can pick: ${(p.picks ?? []).map((x) => x.say).join(', ') || 'nothing yet'}.`); }

  /** Five times a second: did he finish, does it have to go on, is he still there? */
  private tick() {
    const t = now(), k = this.pace, line = this.talk.line; if (useCanvas.getState().voice !== this.voice()) useCanvas.setState({ voice: this.voice() }); if (!this.voice()) { this.stir = t; return; } this.gate(); const quiet = t - Math.max(this.wordsAt, this.saidAt);
    if (this.held && quiet > 1300 * k && line.level() < 0.04 && !this.talk.thinks) { this.held = false; this.stir = t; }
    if (this.finger || this.now_ === 'form' || this.now_ === 'free' || this.now_ === 'call' || this.talk.thinks || visit.busy || !this.asked) { this.stir = t; return; } if (this.saidAt > this.stir) this.stir = this.saidAt; const still = t - Math.max(this.stir, this.asked);
    // the brain understood what he does, and opened it
    const k0 = this.now_ === 'business' ? nowIndustry()?.key ?? '' : ''; if (k0 && k0 !== this.stood && !this.held) { this.trade = k0; void this.into(); return; }
    // his question is answered, or he said something that isn't one of the picks: then it leads on from where it was
    if (this.goon && !this.held && !this.own && quiet > this.goon * k && (this.now_ === 'story' || this.now_ === 'phone')) { this.goon = 0; this.log('leads on'); this.go(this.now_ === 'phone' ? 'Let me listen' : this.open[0]); return; }
    if ((this.now_ === 'want' || this.now_ === 'business') && this.nudged < (this.now_ === 'want' ? 2 : 1) && still > 6000 * k) { this.nudged++; this.stir = t; void this.say(this.now_ === 'want' ? `open.wait${this.nudged}` : 'biz.wait', this.turn); return; }
    if (still > 30_000 * k && this.nudged < 9) { this.nudged = 9; this.left = t; void this.say('still', this.turn); } else if (this.nudged === 9 && t - this.left > 11_000 * k && still > 9000 * k) { this.log('left'); this.talk.next(); }
  }
  // ── what the talk asks ──
  hello(): string { this.hi = this.now_ === 'want' && !this.want && this.first ? Lines.take('open.hi') : ''; return this.hi ? `The line is open and he stands in front of you. Your first words, right now, word for word: "${this.hi}" Then be quiet and wait for him.` : ''; }
  opened(): string { this.stir = now(); this.hushed = false; this.saying = false; if (this.hi) { this.first = false; void this.greets(this.hi, this.turn); this.hi = ''; } return Lines.take('form.lead'); }
  /** It has its first words already, when it knows that the page leads. Does nothing come in three seconds, then it's told. */
  private async greets(t: string, my: number) {
    const n = t.split(/\s+/).length, from = now(); this.got = ''; this.saidAt = 0; if (this.talk.line.led) { this.saying = true; while (my === this.turn && !this.got && !this.words && now() - from < 3200 * this.pace) await new Promise((r) => setTimeout(r, 60)); }
    if (this.got) { this.log('says', t); await this.until(my, n, from, now() + 3000 + n * 480); if (my === this.turn) this.saying = false; } else if (my === this.turn && !this.words) await this.speak(t, my); if (my === this.turn) this.asked = now();
  }
  fresh() { if (this.on) { this.seen.clear(); this.times.clear(); Lines.fresh(); this.begin(); } }
}
