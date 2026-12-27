/**
 * The character's talk, from the first second to the last (Chaim, Dec 26: "I cannot really talk to them, explain things to them, or have a real interaction. That is the main problem.").
 * The voice leads the talk by itself; in here is everything around it, so that nobody ever stands in front of somebody mute: he says hello by himself, opens the line behind it, goes on when it
 * gets quiet, takes a new line in the middle of a long talk, comes back when it breaks, says plainly when he has no voice and tries again, and says goodbye. demo-system/TALK.md.
 *   him.at, him.on(f)      what he does right now, what he says, what he heard, the small prompts beside him
 *   him.mouth()            0 to 1, how open his mouth is, good for every picture. him.sound() = the live sound itself, for lips that follow it
 *   him.press()            somebody pressed him, or "Talk to me". him.write('...') is as if somebody had said it. him.hold(true) while a finger holds him, in a hall that's too loud
 */
import { one } from '@/one';
import { useVisitor, visitor } from '@/agents';
import { nowIndustry } from '@/store/industry';
import { bestOf } from '@/visit/best';
import { more } from '@/shows/list';
import { pick } from '@/shows/pick';
import { awaits } from '@/channels/life';
import { director, useDirector } from '@/director/director';
import { ears } from '@/director/ears';
import { cueOf } from './along';
import { facts, ORDERS } from './plan';
import { learnsSize } from './size';
import { wishOf } from './wish';
import { builtFirst, makesSize } from './fitsize';
/** He has no time: the short way. */ const HURRY = /\b(?:quick(?:ly)?|fast|short|one minute|a minute|two minutes|a second|in a hurry|in a rush|double[- ]?parked|no time|to the point|the point)\b/i;
import { steers } from './steers';
import { wish as saidYesNo } from '@/agents/builder/wish';
import { player } from '@/shows/play';
import { stage, useStage } from '@/shows/stage';
import { card, forget, hears } from '@/know'; // what he knows about all of Kleegr, it gives itself to ./cards
import { answers, asksTrade } from './quick';
import { Paper } from './paper';
import { Ear } from './ear';
import { Server } from './server';
import { Sounds } from './sounds';
import type { Line } from './line';
import { nowOn, onlyYes, TOPS, TROUBLE, type Talk } from './talk';
import { ranked } from '@/modules/ai/rank';
import { kindOf } from './kind';
import { inIt } from '@/modules/automations/keeps';
import { usePlay } from '@/modules/automations/play';
import { useStore } from '@/store/useStore';
import { Hands } from './ask/head';
import { answered, type Open, forgets, noted, open as openOnes, saysNothing } from './notes';
import { pageFor } from './soon';
import { written } from './written';
import { aboutKleegr, hintOf, WANTS_IT } from './itself';
import { explains, opens } from './stands';
import { changes, changesIt, forgetTag } from './changes';
import { place } from './hands/screen';
import { warm } from './warm';
import { tradeOf } from './ready';
import { asksTeam, teamLine } from '@/agents/demo/team';
import { named } from '@/agents/demo/said';
import { answersIt } from './asked';
import { counts } from '@/visit/counts';
import { nav } from '@/canvas/state';

export type Is = 'rest' | 'greets' | 'opens' | 'listens' | 'hears' | 'thinks' | 'talks' | 'mute';
export interface Ask { /** What stands on it, four words at most. */ text: string; /** What it's as if he had said. */ says?: string; /** Or something the page does by itself. */ does?: () => void }
export interface At { is: Is; /** What he says right now. */ line: string; /** What he heard. */ heard: string; /** One plain sentence for the page: why he can't talk or hear, and what to do. '' = everything is fine. */ note: string; /** The same in one word, for us: mic, device, day, money, off, voice, net. */ why: string; /** Whom or what his finger is for right now: the man in front of him, or Kleegr above him (the very spot: shows/stage.ts, `spot()`). '' = neither. Chaim, Dec 27: "point to the people, try to be curious, talk to him, point to the screen. That's the main thing." */ aims: '' | 'you' | 'screen'; /** At most four small prompts, each one something somebody may really want next. */ asks: Ask[] }
interface Seen { on(f: (e: { is: string; many?: boolean; /** what he says with it */ say?: string }) => void): () => void; /** Somebody pressed that he wants a picture: that's his yes. */ wanted?(): unknown; eyes(): { near: number } | null; camera: string; busy(on: boolean): void }
interface Stage { voice(v: { say: (line: string) => Promise<void>; hush: () => void }): void; stop(): void; heard?(): void; on?: boolean }
type There = { klSee?: Seen; klStage?: Stage; klAsks?: { set(l: Ask[] | null): void } };
const there = (): There => globalThis as There, now = () => performance.now(), pause = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** What he says when no sound of his lies there and no voice can come: it stands in his bubble. */
const HELLO = one ? 'Hi! What do you do?' : 'Hi! Hello! What do you do?';
/** The show asked him something, and he asks back or wants something else: that's no answer to it. */ const ASKS_BACK = /\?\s*$|^\W*(?:(?:wait|hey|okay|ok|so|but|and|um|uh|no|yes|yeah|listen|hold on)\W+)*(?:what|how|can|could|does|do|is|are|who|where|when|why|which|show|build|skip|turn|make|call|send|stop|go)\b/i;
const NOTE: Record<string, string> = {
  mic: 'I can\u2019t hear you yet. Press me, and then Allow.', device: 'My voice isn\u2019t on for this device yet. Press or write, I still do it all.', off: 'My voice is resting. Press or write, I still do it all.', none: 'My voice is resting. Press or write, I still do it all.', money: 'My voice is resting. Press or write, I still do it all.',
  day: 'I talked so much today that my voice is gone. Press or write, I still do it all.', voice: 'One second, I\u2019m getting my voice.', net: 'One second, I lost my voice. I\u2019m getting it back.', loud: 'It\u2019s loud here. Hold me while you talk.',
};
/** These come back by themselves in a moment, the others only when somebody of ours does something: they're looked at once a minute. */
const SOON = /^(?:voice|net|gone|error|closed|expired|content|connection_lost|remote_hangup)$/, WAITS = [3000, 10_000, 30_000, 60_000];
const ASKED = /\?["\u201d\u2019']?\s*$/, /** They answer one question, and no other. */ ANSWER = /^(?:yes|no|nope|sure|not now|go on)\b/i;
const PHOTO = /^(?:asks|phone|shows|putaway)$/, SEES = '[camera] You can see now that somebody stands in front of you. More than that you don\'t see, so never say how anybody looks. Your phone can take a real picture of them, when they want one.';
/** Words get lost in a hall. He knows when it's one, so that he asks for a name instead of guessing it (Dec 27: the real voice heard Moishy for Malky). */
const NOISE = '[page] It is loud around you two right now, so a word gets lost easily. A name, a number or a day you aren\u2019t sure of: ask once, only for that one word, \u201cMalky, right?\u201d, before you hand it over. What you heard well you just say back in your sentence, and go on. Never a word about the noise itself.';
const BYE = /\b(?:bye|good ?bye|see you|(?:gotta|got to|have to|need to|must) (?:go|run)|take care|good night|zei gezunt|a gutn)\b/i;
const NUDGE = '[page] It has been quiet for a while, and he still stands there. One light sentence, at most ten words, about what stands on the screen right now, or the one thing he told you that bothers him. No new question if your last one is still open. Then wait.';
/** What he ordered stands there, and the show waits for him. */ const STANDS = '[page] What he just asked for stands in front of him, and the rest of the show waits for him. Ask him in one short, light sentence whether he wants anything changed in it, or whether you two go on. Then wait.', ON = /^\W*(?:(?:ok(?:ay)?|yes|good|please|nice|so)[, .!]+)*(?:go on|go ahead|continue|keep going|carry on)\W*$/i;
/** An order plan.ts doesn't know as one, or something that's meant to change something. */ const ORDERED = /^\W*(?:(?:ok(?:ay)?|so|and|but|please|now|just|then|can you|could you|i want you to|i need you to)[, ]+)*(?:answer|reply|block|unblock|turn|switch|set|close|remove|forward|tag|label|ring|record|refund|build|clear|connect|let|have|not|only|except|also|stop|start|rename|copy|share|sign|charge|publish|schedule|reschedule|push|pull|bring|undo|keep|hide|filter|play|pause|try|log|write|draft|order|ask|check|confirm|approve|reject|(?:when|if)(?! (?:is|are|was|were|do|does|did|will|can|should)\b)|every|whenever)\b|\b(?:should(?:n'?t|n\u2019t| not)?|must(?:n'?t| not)?|can'?t|can\u2019t|has to|needs to) (?:see|get|have|know|be able|go|come|call)\b/i;
/** The same answer twice in a row sounds like a machine (BUILD, Dec 27). */ const AGAIN: Record<string, string> = { 'Sure, look around, touch anything.': 'Take your time. I\u2019m here when you need me.', 'I didn\u2019t get that one. Try it in other words.': 'Not that one either, sorry. You can touch it up there, too.', 'I don\u2019t see that in here.': 'That isn\u2019t in here either.', 'That one I can only do with my voice on.': 'That one too, only with my voice on.', 'Okay. It\u2019s all yours, touch anything.': 'Okay.', 'Anytime.': 'You\u2019re welcome.' };
/** He wants his own now. */ const GO = /^\W*(?:(?:ok(?:ay)?|yes|yeah|sure|so|now|please|good|nice|great|and)[, .!]+)*(?:(?:can you|could you|let'?s|i want you to|you can|go ahead and) )?(?:please )?(?:build|make|create|set up|show me) (?:it|mine|ours|one|that|this|my own|me one|me mine|us one|my (?:system|kleegr))(?: (?:for (?:me|us)|now|please|up|then))*\W*$/i;
const FIRST: Ask[] = [{ text: 'I\u2019m a contractor' }, { text: 'I\u2019m in real estate' }, { text: 'I have a store' }, { text: 'Just show me', says: 'Just show me what you can do' }];
/** The best places of his trade (visit/best.ts), the way somebody would ask for them. */
const SAYS: Record<string, string> = { talk: 'Show me how you answer my WhatsApp', night: 'What happens when nobody picks up the phone?', day: 'Who goes where today?', sick: 'What happens when one of my workers is sick?', price: 'Show me how I send a price', bill: 'Show me how I get paid', owe: 'Who owes me money?', paper: 'Show me how papers get signed', tasks: 'Show me who does what', helper: 'Show me my own assistant', people: 'Show me all my customers', stars: 'Show me how I get reviews', week: 'How much came in this week?', forgot: 'What if I forget to call somebody back?', site: 'Show me my website', team: 'Show me my people', program: 'Does it work with my other programs?' };
/** What a command reports, as a sentence of his. */ const plain_ = (t: string, name = ''): string => { if (one) return written(t, name); const x = t.trim().replace(/^./, (c) => c.toUpperCase()); return !x || /[.!?\u201d"]$/.test(x) ? x : `${x}.`; };
const needs = (w: string): string => bestOf().find((b) => (SAYS[b.key] ?? `Show me this: ${b.name}`) === w)?.key ?? '';
/** "Who goes where" and "Who goes where today?" are the same to him. */
const bag = (w: string): string[] => w.toLowerCase().match(/[a-z]{3,}/g) ?? [], alike = (a: string, b: string) => { const x = bag(a), y = bag(b), n = x.filter((w) => y.includes(w)).length; return a.toLowerCase() === b.toLowerCase() || (n > 0 && n >= Math.min(x.length, y.length) && n > 1) || (n > 0 && x.length === 1 && y.length === 1); };
const COST: Ask = { text: 'What does it cost?' };

/** What runs his visit (agents/visit.ts), if it's there: it takes him.ts in its hand, so not the other way round. */ const visit = () => (globalThis as { klVisit1?: { builds(): Promise<void>; goes(): void; team(who: string): Promise<boolean> } }).klVisit1;

class Him {
  at: At = { is: 'rest', line: '', heard: '', note: '', why: '', aims: '', asks: FIRST }; /** 1 = as at the booth. A test makes it faster. */ pace = 1; /** What the page does when somebody wants the free demo. */ demo: () => void = () => undefined; log: (what: string, data?: unknown) => void = () => undefined;
  private t: Talk | null = null; private live: Line | null = null; private paper = new Paper(); private subs = new Set<(a: At) => void>(); private clock: ReturnType<typeof setInterval> | undefined;
  /** When he got a rule without a voice: the next minutes a short sentence changes that one. */ private ruleAt = 0;
  private busy = false; private wants: string | null = null; private line = ''; private note = ''; private why = ''; private opened = 0; private overAt = -1e9; private goneAt = 0; private step = 0; private stepOf = 0; private tries = 0; private again: ReturnType<typeof setTimeout> | undefined; private drops: number[] = []; private many = false; private used = new Set<string>(); private helloAt = -1e9; private said = 0; private touched = false; private firsts = 0;

  /** The page is there. Whoever pressed him before that gets his answer now. */
  use(t: Talk): void {
    if (this.t) this.end(); this.t = t; this.asks_ = 0; this.asked_ = null; this.live = t.line; t.chats = true; t.showIsOn = () => { const s = useDirector.getState(); return !!s.act && (s.state === 'plays' || s.state === 'asks'); }; if (t.lead) (t.lead as { chats?: boolean }).chats = true; t.left = () => undefined; t.prompt = needs; if (one) t.nexts = () => { this.log('somebody new'); /* the last one had no voice: the next one gets it again, and is asked anew */ if (t.line.paper && this.live) { void this.paper.close(); t.line = this.live; } this.ruleAt = 0; this.toSize = false; this.trail = []; forget(); forgets(); this.openWas = this.line = this.note = this.why = ''; this.touched = false; this.helloAt = this.overAt = -1e9; this.asks_ = this.step = 0; this.asked_ = null; this.used.clear(); this.goneAt = 0; this.many = false; }; /* the page knows when nobody is there any more (frame/alone.ts); until then nothing of what he told or did is forgotten */ t.first = one ? undefined : (w) => builtFirst(w, director.knows); t.dropped = (why) => void this.lost(why); t.subscribe(() => this.draw()); void Sounds.look();
    this.clock = setInterval(() => this.tick(), 200); addEventListener('online', this.back); addEventListener('pointerdown', this.finger, true); if (one) this.off = useVisitor.subscribe((s, was) => { if (!s.rev && was.rev) { this.asks_ = 0; this.asked_ = null; this.openWas = ''; } if (s.rev !== was.rev) this.leads(); if (s.step !== was.step) this.draw(); }); this.sees(40); this.shows(40); this.draw(); if (one) warm(t, () => this.t === t && !t.line.on && !this.busy); if (this.wants !== null) { const w = this.wants; this.wants = null; void this.hello('press', w); }
  }
  private off: () => void = () => undefined;
  end(): void { this.off(); clearInterval(this.clock); clearTimeout(this.again); removeEventListener('online', this.back); removeEventListener('pointerdown', this.finger, true); this.t = null; }
  on(f: (a: At) => void): () => void { this.subs.add(f); return () => { this.subs.delete(f); }; }
  mouth(): number { return Sounds.playing ? Sounds.level() : this.t?.line.on ? this.t.line.level() : 0; }
  /** The live sound he speaks with, for lips that follow it (CHARACTER): the voice's own, or his recorded sentence. null = nothing sounds. */ sound(): AnalyserNode | null { return Sounds.sound() ?? (this.t?.line.on ? this.t.line.sound?.() ?? null : null); }
  /** Does somebody talk with him right now? */ get talks() { return !!this.t?.line.on; }

  /** He learns his hellos from the real voice, once for a device, about 8 cents: only when one of us asks for it (the morning's page, or #learn behind the address). */
  async learn(): Promise<boolean> { if (this.busy || this.t?.line.on) return false; this.busy = true; try { const { learn } = await import('./learn'); return await learn(this.log); } finally { this.busy = false; } }

  // ── what a finger does ──
  press(): void { Sounds.wake(); this.touched = true; const t = this.t; this.log('pressed'); if (!t) { this.wants ??= ''; return; } if (this.busy) return; if (t.line.on && t.line.paper) { void this.tryVoice(true); return; } if (one && t.line.on && !t.line.sleeps) { /* one button: talk, and enough */ if (t.get().state === 'talking') t.cut(); this.over('pressed'); return; } if (t.line.on) { if (t.get().state === 'talking') t.cut(); else if (t.line.sleeps) void this.wakes(); return; } void this.hello('press'); }
  write(words: string): void {
    const w = words.trim(); Sounds.wake(); this.touched = true; if (!w) return; this.used.add(w.toLowerCase()); const t = this.t; if (!t) { this.wants = w; return; } this.step = 0; Sounds.stop(); setTimeout(() => { if (this.t === t) this.learns(w); }, 80);
    if (ON.test(w) && !player.left && useDirector.getState().state === 'held') { this.settles(true); director.goes(); return; }
    if (this.busy) { this.wants = w; return; } if (!t.line.on) { void this.hello('press', w); return; } if (t.line.paper && !this.thinks) { void this.local(w); return; }
    if (t.line.sleeps) { t.memory.turns.push({ who: 'he', text: w }); this.trade(w); void this.wakes(); return; } void t.type(w);
  }
  tap(a: Ask): void { this.used.add(a.text.toLowerCase()); if (a.does) a.does(); else this.write(a.says ?? a.text); }
  /** In a hall that's too loud he only listens while a finger holds him. */
  hold(down: boolean): void { this.t?.hold(down); }
  /** Somebody talks into the microphone he holds, while nobody talks yet. */
  voice(): void { if (!this.busy && !this.t?.line.on) void this.hello('voice'); }
  private finger = () => { Sounds.wake(); if (this.touched) return; this.touched = true; /* the first touch of the page, wherever it was: from now on he may make sounds, so he says hello */ setTimeout(() => { if (this.t && !this.busy && !this.t.line.on && this.helloAt < 0) void this.hello('touch'); }, 500); };

  // ── somebody comes, somebody goes ──
  /** The camera's part comes a moment later than the page, or never. */
  private sees(left: number): void { const s = there().klSee; if (!s) { if (left && this.t) setTimeout(() => this.sees(left - 1), 500); return; } s.on((e) => { if (e.is === 'came') this.came(!!e.many); else if (e.is === 'stays') this.stays(); else if (e.is === 'left') this.goneAt = now(); else if (e.say && PHOTO.test(e.is)) void this.photo(e.is, e.say); }); }
  /** The picture he takes (SEE.md): what he says with it. When the voice ordered it, it knows the question and the phone already and says that itself. */
  private async photo(is: string, say: string): Promise<void> { const t = this.t; if (!t) return; if (t.line.on && /^(?:asks|phone)$/.test(is) && (t.times.busy || now() - t.times.did < 2500)) return; await this.says(say); }
  came(many = false): void { this.goneAt = 0; this.many = many; if ((one && this.helloAt > 0) || !this.t || this.busy || this.t.line.on || now() - this.helloAt < 12_000 * this.pace) return; void this.hello('came'); }
  private stays(): void { if (one) return; if (!this.t?.line.on) { if (now() - this.helloAt > 20_000 * this.pace) void this.hello('came'); } else if (!this.t.times.he) void this.second(); }
  /** He said hello and nobody answered: one more small try, and that's it. */
  private async second(): Promise<void> { if (this.step > 0) return; this.step = 1; const w = await Sounds.say('again'); if (w && this.t) { this.line = w; this.t.memory.turns.push({ who: 'you', text: w }); this.t.line.know(`[page] You said this out loud as well: "${w}"`); this.draw(); } }

  // ── hello, and the line behind it ──
  /** Standing by (it thinks only when somebody speaks) was refused by the voice in the real try of Dec 27, 2 AM, and the line closed: whoever answered the hello talked to nobody. So the line is wide awake from the hello on. */ standby = false;
  private async hello(how: 'press' | 'came' | 'touch' | 'voice', words = ''): Promise<void> {
    const t = this.t; if (!t || this.busy || t.line.on || t.get().call) return; this.busy = true; this.helloAt = now(); this.log('hello', how);
    try {
      if (!one && this.overAt > 0 && now() - this.overAt > 60_000 * this.pace) this.fresh(); this.note = this.why = ''; this.goneAt = 0; this.step = this.tries = 0; clearTimeout(this.again);
      const knows = t.memory.turns.some((x) => x.who === 'he'); let said = '';
      if (words) { t.memory.turns.push({ who: 'he', text: words }); this.trade(words); } else if (!knows && !(one && t.memory.does)) { this.used.clear(); this.firsts = 0; /* the page may have made everything fresh by itself */ said = await Sounds.say(this.many && Sounds.has('many') ? 'many' : 'hello'); if (said) this.line = said; }
      this.draw(); if (how === 'came' || how === 'touch') { /* nobody pressed: the line opens only when he may listen already, else the browser would ask somebody who only walked by */ if (!(await mayHear())) { this.line = said || HELLO; this.draw(); return; } }
      const why = await t.opens({ said, sleeps: !!said && this.standby }); this.log('line', why || 'open'); if (this.t !== t) return; if (!why) { this.up(); if (!said && !(one && !words && (knows || t.memory.does))) this.minds(words); return; } if (why === 'gone' || why === 'busy') return; await this.noVoice(why, said, words);
    } finally { this.busy = false; this.draw(); const w = this.wants; if (w) { this.wants = null; this.write(w); } }
  }
  private up(): void { this.opened = this.said = now(); const l = this.t?.line; if (l?.on && there().klSee?.camera === 'on') l.know(SEES); if (l?.on && Sounds.playing) { l.mic(false); const t0 = now(), end = () => { if (Sounds.playing && now() - t0 < 6000) { setTimeout(end, 60); return; } setTimeout(() => { if (l.on && !this.t?.get().loud) l.mic(true); }, 120); }; end(); /* his own hello out of the loudspeaker is nobody's answer */ } this.why = this.note = ''; this.tries = 0; clearTimeout(this.again); if (!Sounds.playing) this.line = ''; if (this.t?.get().loud) this.note = NOTE.loud; this.draw(); }
  /** The line is open and he owes a word: it doesn't come by itself in a moment, then he's told. Nobody waits in front of somebody mute. */
  private minds(words: string): void { const l = this.t!.line, at = now(); setTimeout(() => { const t = this.t; if (!t || t.line !== l || !l.on || l.paper || t.times.you > at || t.times.he > at || t.line.level() > 0.04) return; this.log('nothing came by itself'); if (words) t.think(); l.rule(words ? `He pressed or wrote this instead of saying it. Answer it right away as if he had said it: "${words}"` : `[page] Say this right now, word for word, and nothing else: "${HELLO}"`); }, 2600 * this.pace); }
  /** It stands by and doesn't hear a finger: a new line in its place, wide awake, with his words in it. */
  private async wakes(): Promise<void> { const t = this.t; if (!t || this.busy) return; this.busy = true; try { const why = await t.renews(); if (why) await this.noVoice(why); else this.up(); } finally { this.busy = false; this.draw(); } }

  // ── no voice, and he isn't mute because of it ──
  /** He writes and presses, the thinking part answers, his bubble says it, and the voice is tried again by itself. */
  private async noVoice(why: string, said = '', words = ''): Promise<void> {
    const t = this.t; if (!t) return; this.why = why; this.note = NOTE[why] ?? NOTE.net; this.log('no voice', why); if (!t.line.paper) { t.line = this.paper; await t.opens({ said, back: true }); this.opened = this.said = now(); }
    if (words) { if (this.thinks) t.think(); else void this.local(words); } else if (!said && !t.memory.turns.some((x) => x.who !== 'screen')) this.paper.tell(HELLO); if (Sounds.has('mute') && !SOON.test(why)) void Sounds.say('mute'); this.later(); this.draw();
  }
  private later(): void { clearTimeout(this.again); if (this.why === 'mic') return; const ms = (SOON.test(this.why) ? WAITS[Math.min(this.tries, WAITS.length - 1)] : 60_000) * this.pace; this.again = setTimeout(() => void this.tryVoice(false), ms); }
  private back = () => { if (this.why) { this.tries = 0; void this.tryVoice(false); } };
  /** `pressed`: he wants it now. By itself only while somebody is there and nothing is going on. */
  private async tryVoice(pressed: boolean): Promise<void> {
    const t = this.t, live = this.live; if (!t || !live || this.busy || !t.line.paper) return; if (!pressed && (t.times.busy || now() - Math.max(t.times.he, t.times.you) < 2500 * this.pace)) { clearTimeout(this.again); this.again = setTimeout(() => void this.tryVoice(false), 2000 * this.pace); return; }
    this.busy = true; this.tries++;
    try { if (!SOON.test(this.why) && this.why !== 'mic' && !(await Server.look()) && !pressed) return; const why_ = this.why; await this.paper.close(); t.line = live; const why = await t.renews(); this.log('tries again', why || 'open'); if (this.t !== t) return; if (!why) { this.up(); return; } t.line = this.paper; await t.opens({ back: true }); this.why = why === 'gone' || why === 'busy' ? why_ : why; this.note = NOTE[this.why] ?? NOTE.net; } finally { this.busy = false; if (this.why) this.later(); this.draw(); }
  }
  /** The line broke off in the middle: back in a second, and on from the last words. */
  private async lost(why: string): Promise<void> {
    const t = this.t; if (!t || this.busy) return; this.busy = true; const at = now(); this.drops = [...this.drops.filter((x) => at - x < 60_000), at]; this.note = NOTE.net; this.draw(); this.log('lost', why); const slow = setTimeout(() => { if (!one) void Sounds.say('lost'); }, 1600 * this.pace);
    try { if (why === 'content') { /* a guard ended it: the last words don't go in again */ for (let i = t.memory.turns.length - 1; i >= 0 && t.memory.turns.length; i--) { const w = t.memory.turns.pop(); if (w?.who === 'he') break; } } const no = this.drops.length > 3 ? 'net' : await t.opens({ back: true }); if (this.t !== t) return; if (no) await this.noVoice(no); else this.up(); } finally { clearTimeout(slow); this.busy = false; this.draw(); }
  }
  /** May this device use the thinking part? */ private get thinks() { return !!Server.count?.ok; }
  /** Not even the thinking part is there: what's plain still happens, and the rest gets an honest word. */
  private nth = 0; private making: Promise<unknown> | null = null; /** Written, and it's being built right now: that stands there instead of what he said before. */ private builds_ = '';
  private async local(w: string): Promise<void> {
    const t = this.t; if (!t) return; /* "Wednesday too", written while the rule is still being built: it waits for it, and goes into that one */ if (this.making && !wishOf(w) && w.split(/\s+/).length < 10 && kindOf(w, 'automation.write').adds) { const n = this.nth; await Promise.race([this.making, pause(9000 * this.pace)]); if (n !== this.nth || this.t !== t) return; } const my = ++this.nth, mine = () => my === this.nth, run = (name: string, args: Record<string, unknown>) => t.work.run(name, args, new AbortController().signal, mine); if (useStage.getState().on) stage.stop(); /* his newest sentence stops whatever plays, and what's older than that falls away */ if (!t.memory.turns.some((x) => x.who === 'he' && x.text === w)) t.memory.turns.push({ who: 'he', text: w }); let first = true; const tell = (s_: string) => { if (!mine()) return; const s = one && s_ === t.asked_().trim() ? AGAIN[s_] ?? s_ : s_; if (first) (t as unknown as { lastYou: number }).lastYou = 0; /* an answer begins new, never behind what the show was just telling */ first = false; this.paper.tell(s); (t as unknown as { lastYou: number }).lastYou = now(); this.draw(); }; (t as unknown as { lastHe: number }).lastHe = now(); /* he wrote, or pressed one: somebody is here, also without a voice, and his Kleegr isn't emptied under him */
    const plays = async (name: string, args: Record<string, unknown>) => { const r = await run(name, args); if (!mine()) { player.forget(); return; } if (player.left) { t.next_ = { at: now(), asks: ['Go on', ...more(2)] }; tell('I stopped. Should I go on?'); return; } t.next_ = { at: now(), asks: more() }; tell(r.ok ? 'That was it. Pick another one, or ask me.' : 'I couldn\u2019t show that one to the end. Pick another one, or ask me.'); };
    if (one && (this.wantsIt(w) || (visitor.get().held && ON.test(w)))) return; { const who = one ? this.team(w) : undefined; if (who !== undefined) { if (await visit()?.team(who)) tell(teamLine()); return; } } /* the visit goes on by itself (notes) */
    /* yes or no to a piece of his: it happened already (agents/builder/wish.ts) */ if (one) { const s = saidYesNo(w, /\?\s*$/.test(t.asked_())); if (s) { tell(s); return; } }
    // he asked something back ("All 8 campaigns? Should I really?"), and this is his yes or his no
    const open_ = Hands.offer, no_ = /^\W*(?:no|nope|nah|not now|leave (?:it|them)|don'?t|don\u2019t|never ?mind|stop|wait|cancel that)\b.{0,24}$/i.test(w); if (!onlyYes(w) && !no_) this.settles(true); if (open_ && Date.now() - open_.at < 60_000) { if (onlyYes(w)) { Hands.offer = null; t.next_ = { at: now(), asks: more() }; tell(plain_(await open_.yes()) || 'Done.'); return; } if (no_) { Hands.offer = null; t.next_ = { at: now(), asks: more() }; tell('OK, I leave it the way it is.'); return; } }
    // a finger or a word of his stopped it: "go on" goes on from there
    if (player.left && /^\W*(?:yes|yeah|yep|sure|ok(?:ay)?|please|go on|go ahead|continue|keep going|carry on)\b/i.test(w)) { await plays('show.go-on', {}); return; } if (player.left && /^\W*(?:no|nope|not now|stop|enough)\b/i.test(w)) { player.forget(); t.next_ = { at: now(), asks: more() }; tell('OK. Pick another one, or ask me.'); return; }
    if (one) { const x = await this.answers(w, tell); if (x || !mine()) return; }
    if (this.trade(w)) { /* the show goes on with it by itself: nothing to ask him now */ tell(useDirector.getState().act ? 'Okay! I\u2019m making it yours.' : 'Look up, that\u2019s your business now. What do you want to see?'); return; }
    // "Wednesday too", "but not for my wife", "forget that part", "turn it on": the rule he just got changes in front of him
    let half_ = false; if (this.ruleAt && now() - this.ruleAt < 240_000) {
      const k = kindOf(w, 'automation.write'), done_ = (did: string) => { if (one) return plain_(did); const s = did.split(/\.?\s+"/)[0].trim(); return `${s ? s[0].toUpperCase() + s.slice(1) : 'Done'}.`; };
      if (/^\W*(?:(?:ok(?:ay)?|yes|and|now|please|good)[, .!]+)*(?:turn|switch|put) (?:it|that|this|the rule) (on|off)\W*$/i.test(w)) { const off = /\boff\W*$/i.test(w), r = await run('automation.switch', { on: off ? 'no' : 'yes' }); if (!mine()) return; t.next_ = { at: now(), asks: ['Try it', ...more(2)] }; tell(r.ok ? (off ? 'It\u2019s off now.' : 'It\u2019s on. From now on it runs by itself.') : plain_(r.say)); return; }
      /* a whole wish of its own ("No phone calls on Tuesdays", right after the one about the permits) is a new rule, but a day more for the calls goes into the one about the calls */
      const near_ = useStore.getState().workflows.find((x) => x.id === usePlay.getState().near), own_ = wishOf(w), calls_ = k.phone && !k.wish && /\bcalls?\b|phone/i.test(`${near_?.name ?? ''} ${(near_?.triggers ?? []).map((x) => x.label).join(' ')}`);
      /* "Forget that": only what he said last about it goes */ if (one && /^\W*(?:(?:no|okay|ok|wait|actually)[, ]+)*(?:undo|take back|(?:forget|undo|scratch|drop|take) (?:that|it|this)(?: (?:back|off|out|again|one|part))*)\W*$/i.test(w)) { const r = await run('take.back', {}); if (r.ok) forgetTag(); if (!mine()) return; tell(r.ok ? 'Taken back. It\u2019s the way it was before.' : plain_(r.say)); return; }
      const new__ = one && /^\W*(?:(?:ok(?:ay)?|now|please)[, ]+)*(?:remind|send|text|call|tell|write|move|book|make|show|open|put|post|give|mark|cancel|delete|add)\b/i.test(w) && !/\b(?:too|also|as well|instead)\b/i.test(w) && (/\b(?:everybody|everyone|all of them|who)\b/i.test(w) || useStore.getState().contacts.some((c) => c.lastName.length > 2 && w.toLowerCase().includes(c.lastName.toLowerCase()))); /* an order of its own, no word about that rule */
      if (!new__ && (!one || changesIt(w, !!near_ && nav.path().includes(near_.id))) && (k.adds && (!own_ || calls_) || inIt(near_, w)) && w.split(/\s+/).length < 14) {
        const step_ = async (y: string) => { if (!one) return run('automation.step', { do: 'say', words: y }); const z = await changes(t.work, y, mine); return { ok: z.ok, did: z.line || z.did }; }, r = await step_(w); if (!mine()) return; let left = '', say = r.ok ? (one ? plain_(r.did) : done_(r.did)) : ''; const l = w.split(/\s*[,;.]\s+(?=(?:but|and|also|not|only|except)\b)|\s+(?=but\b)/i).filter(Boolean);
        /* "Wednesday too, but my wife can always call": two words about the same rule, one after the other */ if (!r.ok && l.length > 1) { const did: string[] = []; for (const y of l) { const z = await step_(y); if (!mine()) return; if (z.ok) did.push(one ? plain_(z.did) : done_(z.did)); else left = y.replace(/^(?:but|and)\s+|[.!?]+$/gi, ''); } say = did.join(' '); }
        if (!say) half_ = true; if (say || !one) { this.ruleAt = now(); t.next_ = { at: now(), asks: ['Try it', 'Turn it on', ...more(1)] }; tell(!say ? `I couldn\u2019t put that part in, so it stands the way it was.${one ? '' : ' With my voice I can do it.'}` : `${say}${left ? ` "${left}" isn\u2019t in it yet.` : ''}`); return; } }
    }
    // something that should run by itself: it's built, no lesson about it
    const l_ = t.work.order(w), says_ = !!l_ && /^(?:phone|message|post|status|talkback|call)\./.test(l_[0].name) && !!t.lead?.sure?.(w, l_); /* "call Klein and ask if tomorrow at 9 is good" is a call, and no rule */
    const wish = says_ ? undefined : wishOf(w); if (wish) { const makes = async () => { const z = await run('automation.make', { when: wish.when, steps: wish.steps }); return one && wish.asks ? z : nowOn(t.work, z); }; const m_ = makes(), done_ = () => { if (this.making !== m_) return; this.making = null; this.builds_ = ''; this.draw(); }; this.making = m_; if (one) { this.builds_ = 'I\u2019m building it.'; this.draw(); } void m_.then(done_, done_); let r = await m_; if (r.name === 'dropped' && mine()) { /* his Kleegr became his in the same second (act 3): once more, in the new one */ await new Promise((ok) => setTimeout(ok, 500)); if (mine()) r = await makes(); } if (r.ok) this.ruleAt = now(); if (!mine()) return; if (r.ok) { const n = r.did.match(/"([^"]+)"/)?.[1]; t.next_ = { at: now(), asks: ['Try it', ...more(2)] }; tell(`${/it's on\b/.test(r.did) ? `It\u2019s on from now on${n ? `: \u201c${n}\u201d.` : '.'}` : one ? `There it is${n ? `: \u201c${n}\u201d` : ''}. It\u2019s off until you say so.` : `There it is${n ? `: "${n}"` : ''}. It isn\u2019t switched on yet.`}${wish.rest ? ` The other part, "${wish.rest}", needs my voice.` : ''}`); return; } /* never a lesson in its place (main chat, Dec 27, 6:40 AM) */ tell(plain_(r.say) || 'I couldn\u2019t build that one alone. With my voice I can do it.'); return; }
    if (/^\W*try it\b/i.test(w)) { const r = await run('automation.try', {}); if (!mine()) return; if (r.ok) { t.next_ = { at: now(), asks: more() }; tell('That\u2019s what happens, step by step. Nobody pressed anything.'); return; } }
    // "Which store sells the most?" in the middle of the tour: his stores only come when his Kleegr gets built, so that begins, and the answer comes out of it
    const f_ = builtFirst(w, director.knows); if (f_ && (await run('act.play', { which: 'build' })).ok) { for (let i = 0; i < 20 && !nowIndustry()?.deep; i++) await pause(60); const x = await run('ask.numbers', { question: w }); if (!mine()) return; tell(`${x.ok ? `${x.did.split('\n')[0]} ` : ''}Watch, I build you that page right now.`); return; }
    const quick = t.lead?.quick?.(w); if (quick) { const did = await quick().catch(() => ''); if (!mine()) return; tell((one ? plain_(did) : did) || (one ? opens() : 'Look up.')); return; }
    if (one && /\b(?:show|open|see|where|how|what)\b/i.test(w)) { const to = pageFor(w); if (to) { await run('screen.open', { where: to }); if (mine()) tell(opens()); return; } } const need = one ? '' : needs(w); if (need) { tell((await t.lead?.brings?.(need, w, '').catch(() => '')) || 'Look up.'); return; }
    // "how do I send a broadcast": he shows it on the page by himself, without the thinking part (BUILD, for the page on the web)
    const see_ = /^\W*(?:show me|let me see|see|open)\b/i.test(w) ? t.work.order(w) : undefined, only = !!see_ && !!t.lead?.sure?.(w, see_) && see_.every((x) => t.work.commands.get(x.name)?.looks || x.name === 'status.seen'); /* "show me my comments": he sees them, and isn't told how */
    /* about Kleegr itself, "What does it cost?", "Do I have to sign for a year?": what KNOW wrote down for it to say, no lesson */ const says = (id: string) => { const c = card(id); if (!c) return false; t.next_ = { at: now(), asks: more() }; tell(c.say); return true; }, l_near = hears(w), near = (l_near.find((x) => x.id.startsWith('kleegr.')) ?? l_near[0])?.id ?? '', do_ = /[?]\s*$/.test(w) || /^\W*(?:how|what|who|why|when|where|which|do|does|did|is|are|can|could|will|would)\b/i.test(w) ? undefined : t.work.order(w); /* "Move all the cards to one" is an order, no question about moving over (BUILD, Dec 27) */ if (!(do_ && t.lead?.sure?.(w, do_)) && !/^\W*(?:show|let me see|open|see)\b/i.test(w) && (!one || /\?\s*$/.test(w) || /^\W*(?:how|what|who|why|when|where|which|do|does|did|is|are|can|could|will|would)\b/i.test(w)) && (near.startsWith('kleegr.') || /\b(?:does (?:it|this|kleegr) cost|you charge|price of (?:this|kleegr))\b/i.test(w)) && says(near || 'kleegr.prices')) return;
    // "Which project is the most over budget?": counted from what stands in his Kleegr, as with the voice. What can't be counted says so itself, and goes on to the next way
    if (/^\W*(?:(?:and|so|ok(?:ay)?|now|but)[, ]+)*(?:which|who|whose|how (?:much|many)|where(?:'s| is| are)|what(?:'s| is| are| did| came| do) (?:my|our|the|late|open|behind|stuck|free|left|we|i (?:owe|earn|make)|in|came))\b/i.test(w) && !/\b(?:kleegr|you|your|it|this|that|can|could|if)\b/i.test(w)) { const from_ = nav.path(), r = await run('ask.numbers', { question: w }); if (!mine()) return; if (one && !(r.ok && answersIt(w, r.did)) && nav.path() !== from_) await run('screen.open', { where: from_ }); if (r.ok && (!one || answersIt(w, r.did))) { t.next_ = { at: now(), asks: more() }; tell(r.did.split('\n')[0]); return; } }
    const how = !one && !only && /\b(?:how|shows?|demonstrate|explain)\b/i.test(w) ? pick(w) : undefined, show = async (s: NonNullable<typeof how>) => { tell(`${s.title}. Look up.`); await plays('show.how', { what: s.key }); }; if (how) { await show(how); return; }
    const nm = one ? t.lead?.byName?.(w) ?? w : w, l = t.work.order(nm) ?? (/\?\s*$/.test(w) ? t.work.order(w.replace(/[?\s]+$/, '')) : undefined); if (l && t.lead?.sure?.(nm, l)) { for (const x of l) { const r = await run(x.name, x.args); if (!mine()) return; if (!r.ok && r.yes) { const y = r.yes; Hands.offer = { at: Date.now(), yes: async () => { const z = await t.work.run(y.name, y.args, new AbortController().signal); return z.ok ? z.did : z.say; } }; t.next_ = { at: now(), asks: ['Yes', 'No'] }; } tell(plain_(r.did || r.say, x.name)); if (!r.ok) return; } return; }
    const any = one ? undefined : pick(w, true); if (any && !/\b(?:cost|price of (?:this|kleegr)|you charge)\b/i.test(w)) { await show(any); return; } /* "What about reviews?" */
    if (near && (!one || near.startsWith('kleegr.')) && (!one || /\?\s*$/.test(w) || /^\W*(?:how|what|who|why|when|where|which|do|does|did|is|are|can|could|will|would)\b/i.test(w)) && says(near)) return;
    if (!one) { tell('That one needs my voice. Press one of these, and I\u2019ll show you.'); return; }
    /* "Only with my voice" answers an order it understood and can't do alone, nothing else (BUILD, Dec 27) */ const v_ = visitor.get(), q_ = /\?\s*$/.test(w) || /^\W*(?:(?:and|so|but|ok(?:ay)?)[, ]+)*(?:how|what|who|whose|why|when|where|which|do|does|did|is|are|was|were|can|could|will|would|should)\b/i.test(w), told = (r: RegExp) => t.memory.turns.some((x) => x.who === 'you' && r.test(x.text)); if (half_) { tell('I couldn\u2019t put that part in, so it stands the way it was.'); return; } if (ORDERS.test(w) || ORDERED.test(w)) { tell('That one I can only do with my voice on.'); return; }
    if (q_) { tell(/\b(?:kleegr|you|yours?|contract|sign up|sign for|install|set ?up|support|a (?:real )?person|(?:does|is|will|can) (?:it|this))\b/i.test(w) && !/\b(?:my|our)\b/i.test(w) ? 'The people here at the booth can tell you that best.' : 'I don\u2019t see that in here.'); return; }
    /* a hint, no order: "My wife does the bills", "The reviews are terrible": the page it's about */ const hint = v_.notes.does && v_.step !== 'talks' && w.split(/\s+/).length > 2 ? hintOf(w) ?? pageFor(w) : undefined; if (hint) { await run('screen.open', { where: hint }); if (mine()) tell(explains()); return; }
    if (!v_.notes.does) { tell(told(/what kind of business/i) ? 'Sure, look around, touch anything.' : 'What kind of business do you have?'); return; }
    if (v_.step === 'talks' && !told(/\bbuild it (?:small )?for you\b/i)) { if (w.split(/\s+/).length > 2) visitor.note({ hurts: [w.replace(/[.!]+$/, '').slice(0, 120)] }); tell(`Okay. ${this.nextAsk()}`.trim()); return; } tell('I didn\u2019t get that one. Try it in other words.');
  }
  /** The next thing worth asking, without a voice, or whether it should build now. Each question once, whatever came back, three at the most, and what bothers him is always one of them. */
  private nextAsk(): string { const t = this.t!, said_ = (q: string) => t.memory.turns.some((x) => x.who === 'you' && x.text.includes(q)); const l = openOnes().filter((x) => x.key !== 'does' && !said_(x.q)), hurts = l.find((x) => x.key === 'hurts'), o = this.asks_ >= 3 || !l.length ? undefined : this.asks_ === 2 && hurts ? hurts /* that one is never left out */ : l[0], q = o ? (this.asks_++, this.asked_ = o, o.q) : 'Should I build it for you?'; return said_(q) ? '' : q; }
  /** Without a voice and without the thinking part it still leads the talk, with the same few questions: what he does, how many they are, what bothers him, then whether it should build. '' = that was something else. */
  private async answers(w: string, tell: (s: string) => void): Promise<boolean> {
    const t = this.t!, was = t.asked_(), known = () => visitor.get().notes, next = () => this.nextAsk(), mine_ = this.asked_ && was.includes(this.asked_.q) ? this.asked_ : null;
    if (/\b(?:what am i (?:seeing|looking at)|what(?:'s| is) (?:this|that|it)(?: here)?\W*(?:$|and\b|what\b|how\b)|what do i see|what(?:'|\u2019)?s (?:this|that|it) (?:good )?for\b|what is (?:this|that|it) (?:good )?for\b|what (?:do|would|can) (?:i|we) (?:need|use|do with) (?:this|that|it))/i.test(w)) { tell(explains()); return true; }
    /* whatever he wants to know about Kleegr itself; a question that's still open stays open */ if (WANTS_IT.test(w.replace(/[\u2018\u2019]/g, "'"))) { const s_ = visitor.get(); /* before anything is built, "I want it" is his yes to the building */ if (/^(?:asks|talks)$/.test(s_.step) && s_.notes.does && !/\b(?:demo|sign|pay|buy|call me|number)\b/i.test(w)) { this.log('he wants it built'); if (visit()) void visit()!.builds(); else visitor.step('builds'); return true; } this.log('he wants it'); this.demo(); tell('Good. Leave your name and a number, and our team builds yours.'); return true; } const k_ = aboutKleegr(w); if (k_) { t.next_ = { at: now(), asks: [] }; tell(k_); return true; }
    if (/^\W*(?:(?:ok(?:ay)?|can (?:we|you|i)|let'?s|i want to|go)[, ]+)*(?:(?:start|begin|go)(?: all)? (?:over|again|from the (?:beginning|start))|start a?new|back to the (?:beginning|start))(?: (?:please|again))?\W*$/i.test(w)) { tell('Okay, from the beginning.'); setTimeout(() => void import('@/frame/alone').then(({ Alone, useAlone }) => { if (useAlone.getState().mode !== 'off') Alone.next(); }), 900 * this.pace); return true; }
    if (/^\W*(?:ok(?:ay)?[, ]+)?(?:stop|wait|hold on|one second|one minute|quiet|be quiet|sh+|enough|that'?s enough|pause|hang on|let me (?:look|see|think|try)|i(?:'m| am) (?:just )?thinking)(?: (?:it|that|this|talking|please|now|a (?:second|minute)|for a (?:second|minute)))*\W*$/i.test(w)) { tell('Okay.'); return true; }
    if (/^\W*(?:(?:ok(?:ay)?|now|please|can you|can we)[, ]+)*(?:go )?back(?: (?:please|one|again|to (?:where|what) (?:we|i) (?:was|were)|to the last (?:page|one)|a page|one page))*\W*$|^\W*(?:the )?(?:last|previous) (?:page|screen)\W*$/i.test(w)) { const to = this.trail[this.trail.length - 2]; if (to !== undefined) { this.trail.splice(-2); await t.work.run('screen.open', { where: to }, new AbortController().signal); tell(opens()); return true; } tell('This is where you started.'); return true; }
    { const m = w.match(/^\W*(?:(?:ok(?:ay)?|and|so)[, ]+)*what(?:'?s| is| do i have| do we have) (?:new )?(?:in|on) (?:my |the |our )?([a-z ]{4,24}?)\W*$/i), to = m && !/\b(?:here|list|today|tomorrow|this|that|it)\b/i.test(m[1]) ? place(m[1])?.[0] ?? pageFor(`show me the ${m[1]}`) : undefined; if (to) { await t.work.run('screen.open', { where: to }, new AbortController().signal); tell(explains()); return true; } }
    if (/^\W*(?:(?:wow|oh|ok(?:ay)?|yeah)[, ]+)*(?:this|that|it)(?:'s| is| looks?)? (?:really |very |so |pretty |actually )*(?:is )?(?:nice|good|great|beautiful|amazing|smart|cool|fast|perfect|impressive|unbelievable)\W*$|^\W*i (?:really )?(?:like|love) (?:it|this|that)\W*$/i.test(w)) { tell('Thank you!'); return true; }
    if (/^\W*(?:i (?:don'?t|don\u2019t) (?:believe|trust) (?:it|this|you|that)|really|no way|you'?re kidding|is (?:this|that) (?:true|for real))\W*$/i.test(w)) { tell('Try me. Touch anything, or tell me to do something.'); return true; }
    if (/^\W*(?:skip|next|pass)(?: (?:it|this|that|one|this one|the question))*\W*$/i.test(w)) { tell(`Okay. ${next()}`.trim()); return true; }
    if (/^\W*(?:ok(?:ay)?|wow|nice|good|great|thanks?|thank you|beautiful|perfect)\b(?:[,. ]+(?:that|this|it|you|very|so|really|was|is|much|nice|good|great|thanks?|thank|a|lot|job|work))*\W*$/i.test(w)) { tell('Anytime.'); return true; }
    if (/^\W*(?:no|nope|nah|not now|no thanks?|no thank you|never ?mind)\W*$/i.test(w)) { tell('Okay. It\u2019s all yours, touch anything.'); return true; } if (/^\W*(?:yes|yeah|yep|sure)\W*$/i.test(w) && !/\?\W*$/.test(was)) { tell('Okay.'); return true; }
    if (/\btoo (?:much|many|busy|full|complicated|big)\b|\b(?:simpler|less stuff|confus\w+|only what i need|just the basics)\b/i.test(w) && !/\b(?:cost|money|price|pay)\b/i.test(w) && /^(?:plays|asks|talks)$/.test(visitor.get().step) && !(mine_?.key === 'hurts' && !/\b(?:this|that|it|here|screen|page|kleegr|for me)\b|\btoo (?:much|busy|full|complicated|big)\W*$/i.test(w)) /* "Too much comes back", "too many calls": that's what bothers him, not this page */) { tell('Should I build it small for you, only what you need?'); return true; }
    if (/^\W*(?:please )?(?:hang up|end the call)\W*$/i.test(w)) { const r = await t.work.run('phone.hang-up', {}, new AbortController().signal); tell(plain_(r.did || r.say)); return true; }
    if (/\b(?:are you|is this|is it) (?:a )?(?:real|human|a person|a robot|an? ai|fake|made up)\b/i.test(w)) { tell('I\u2019m an AI, and the customers in here are made up. Your own Kleegr works the same way.'); return true; }
    if (/^\W*what (?:can|do) (?:you|it|kleegr) do\W*$|^\W*what else can (?:you|it|kleegr) do\W*$/i.test(w)) { tell('Whatever you would do in here yourself: call, write, book, send bills, build a rule. Tell me, or just touch.'); return true; }
    if (/^\W*what(?:'|\u2019)?s? (?:is |do i have )?(?:on |up )?(?:for )?(today|tomorrow)\W*$|^\W*what do i have (today|tomorrow)\W*$/i.test(w)) { const c = counts(`How many appointments do I have ${/tomorrow/i.test(w) ? 'tomorrow' : 'today'}?`); if (c) { await t.work.run('screen.open', { where: c.path }, new AbortController().signal); tell(c.line); return true; } }
    { const top = TOPS.test(w) ? ranked(w, useStore.getState()) : undefined; if (top) { await t.work.run('screen.open', { where: top.path }, new AbortController().signal); tell(top.aloud); return true; } }
    if (/\b(?:unpaid|open|overdue|late) (?:bills?|invoices?)\b/i.test(w)) { const c = counts('Who owes me money?'); if (c) { await t.work.run('screen.open', { where: c.path }, new AbortController().signal); tell(c.line); return true; } }
    const near_ = nowIndustry()?.key, only_ = t.memory.turns.filter((y) => y.who === 'he').length < 2 /* his Kleegr opened out of this very sentence a moment ago, and "We are lawyers" is no other business than the one that stands there */, b = ORDERS.test(w) || ASKS_BACK.test(w) ? undefined : t.lead?.hisTrade?.(w) ?? (one && near_ && only_ && !saysNothing(w) ? { key: near_, all: true } : undefined), first = !visitor.get().notes.does || only_; if (b) t.becomes(b.key); if (b && (first || b.all)) { await pause(160); tell(first && !this.asks_ ? `It might look complicated, but we\u2019re going to build something just for you. ${next()}` : `Okay. ${next()}`); return true; }
    if (mine_ && /^(?:sells|jobs|places)$/.test(mine_.key) && !ORDERS.test(w) && !ASKS_BACK.test(w)) { await pause(160); tell(`Okay. ${next()}`.trim()); return true; }
    if (mine_ && !ORDERS.test(w) && !ASKS_BACK.test(w) && !wishOf(w)) { const x_ = w.replace(/[.!]+$/, ''); const uses = /keep it in today/i.test(was) || (w.split(/\s+/).length < 6 && /\b(?:excel|spreadsheets?|paper|whatsapp|quickbooks|notebooks?|google sheets?|outlook|monday\.com|a book|my head)\b/i.test(w)); if (uses) visitor.note({ today: [x_.slice(0, 80)] }); else if ((/what bothers you/i.test(was) && !/^\W*(?:(?:about|around|maybe|over|almost|nearly|like)\s+)*[\w-]+(?: people| workers| of us)?\W*$/i.test(w.replace(/\b(?:everything|nothing|money|time|people|workers|phones?|calls?|paper(?:work)?|bills?|customers?|orders?|returns?|scheduling|chaos|taxes|payroll)\b/i, 'a b c d'))) || TROUBLE.test(w) || (/how many people/i.test(was) && w.split(/\s+/).length > 3 && !/\d|\b(?:one|two|three|four|five|six|seven|eight|nine|ten|\w+teen|\w+ty|hundred|dozen)\b/i.test(w))) visitor.note({ hurts: [x_.slice(0, 120)] }); await pause(160); tell(`Okay. ${next()}`.trim()); return true; }
    /* "My manager is Suri": she's in it from now on (agents/demo/said.ts) */ { const who = !ORDERS.test(w) && !ASKS_BACK.test(w) && known().does && w.split(/\s+/).length < 12 ? named(w) : []; if (who.length) { visitor.note({ people: who }); await pause(160); tell(`Okay, ${who.map((p) => p.name).join(' and ')}. ${/^(?:plays|asks|talks)$/.test(visitor.get().step) ? next() || (/build it for you\?/i.test(was) ? 'Should I build it for you?' : '') : ''}`.trim()); return true; } }
    /* "Excel", said a little late, after the questions: still what he keeps it in */ if (!mine_ && known().does && /^(?:plays|asks|talks)$/.test(visitor.get().step) && w.split(/\s+/).length < 5 && !ORDERS.test(w) && !ASKS_BACK.test(w) && /^\W*(?:(?:in|on|with|mostly|only|just|we use|i use|google)\s+)*(?:excel|spread ?sheets?|paper|quickbooks|notebooks?|sheets?|outlook|gmail|a book|(?:my|our) heads?|pen and paper)\W*$/i.test(w)) { visitor.note({ today: [w.replace(/[.!]+$/, '')] }); await pause(160); tell(`Okay. ${next() || (/build it for you\?/i.test(was) ? 'Should I build it for you?' : '')}`.trim()); return true; }
    if (saysNothing(w) && !/\?\s*$/.test(w) && !/^\W*(?:yes|no|yeah|ok(?:ay)?)\W*$/i.test(w) && !/^\W*(?:what|who|how|where|why|which|when|can|could)\b/i.test(w)) { const hi = /^\W*(?:hi|hello|hey|shalom|good (?:morning|evening|afternoon))\b/i.test(w); if (known().does || t.memory.does) { if (!hi) return false; tell('Hi! What can I do for you?'); return true; } tell(hi ? (t.memory.turns.some((x) => x.who === 'you' && /what do you do/i.test(x.text)) ? 'Hi! Yes, I\u2019m here.' : HELLO) : t.memory.turns.some((x) => x.who === 'you' && /what kind of business/i.test(x.text)) ? 'Sure, look around, touch anything.' : 'What kind of business do you have?'); return true; }
    return false;
  }
  /** Something else is said now: a question that still stood open is over, and its Yes and its No go with it. A Yes answers only the question it was made for (STRANGER, Dec 27: [Yes] stood under the next sentence and would have deleted his website). `all`: also one that's only about to be asked (calls.ts). */
  private settles(all = false): void { const t = this.t, o = Hands.offer; if (o && (all || Date.now() >= o.at)) Hands.offer = null; if (t && t.next_.asks.some((y) => ANSWER.test(y))) { t.next_ = { at: -1e9, asks: [] }; this.draw(); } }
  private trade(w: string): boolean { const t = this.t, b = t?.lead?.hisTrade?.(w); if (!t || !b) return false; t.becomes(b.key); return b.all; }

  // ── while they talk ──
  private tick(): void {
    const t = this.t; if (!t) return; const at = now(), k = this.pace, x = t.times, on = t.line.on; there().klSee?.busy(on && (this.at.is === 'talks' || at - Math.max(x.he, x.you) < 15_000)); const v = t.get(); if (v.state !== this.was || Sounds.playing !== this.sounded) { this.was = v.state; this.sounded = Sounds.playing; if (!this.sounded) this.line = ''; this.draw(); }
    if (!on || this.busy || v.call) { if (!one && !on && !this.busy && !awaits() && this.overAt > 0 && at - Math.max(this.overAt, x.finger) > (this.goneAt ? 12_000 : 60_000) * k && t.memory.turns.length) this.fresh(); return; }
    if (one) { this.quietly(t, at, k); return; }
    if (this.noisyAt !== this.opened && !t.line.paper && noisy()) { this.noisyAt = this.opened; t.line.know(NOISE); this.log('it is loud here'); }
    const last = Math.max(x.he, x.finger); if (last !== this.stepOf) { this.stepOf = last; this.step = 0; } this.learns(); const s_ = useDirector.getState(), shows = /^(?:plays|asks)$/.test(s_.state) && !/^(?:idle|hello)?$/.test(s_.act); if (s_.ask) this.asksFor = { key: s_.ask.key, at }; if (shows && this.goneAt && at - this.goneAt > 8000 * k) { this.over('left'); return; } if (shows || x.busy || t.line.level() > 0.04 || Sounds.playing || awaits() /* a call is on, or an answer is just coming */ || there().klStage?.on || document.documentElement.classList.contains('fr-signs')) this.said = at; const quiet = at - Math.max(this.said, x.he, x.you, x.did, x.finger, this.opened);
    if (this.goneAt && quiet > 2500 * k && at - this.goneAt > 4000 * k) { this.over('left'); return; }
    if (x.he && x.you > x.he && BYE.test(this.lastHe()) && quiet > 3000 * k) { this.over('bye'); return; }
    if (!t.line.paper && at - this.opened > (t.line.max - 75) * 1000 && quiet > 1200 * k) { this.log('a new line takes over'); void this.wakes(); return; }
    if (!x.he && !x.finger) { if (quiet > 9000 * k && !this.step) void this.second(); else if (this.step && quiet > 14_000 * k) this.over('nobody'); return; }
    // he said something while they talked, and nothing came back: was it for him, he answers now
    if (!t.line.paper && !t.line.sleeps && x.he > x.you && x.he !== this.askedFor && quiet > 3800 * k && (this.askedFor = x.he)) { this.log('no answer came'); t.line.rule(`[page] He just said: "${this.lastHe().slice(-200)}", and you said nothing. Was it for you, then answer now, in one short sentence. Was it for somebody else, stay quiet.`); return; }
    if (Hands.offer && Date.now() - Hands.offer.at > 60_000) this.settles(true); if (quiet > 9000 * k && this.step === 0) { this.step = 1; if (!t.line.paper && !t.line.sleeps && at - x.finger > 12_000 * k) { this.settles(true); t.line.rule(ears.stays() ? STANDS : NUDGE); } }
    else if (quiet > 22_000 * k && this.step === 1) { this.step = 2; if (this.thinks && !ears.stays() && !t.line.sleeps && this.firsts < 3 && at - x.finger > 30_000 * k) { this.firsts++; this.log('shows something by itself'); t.shows_(); } }
    else if (quiet > 55_000 * k) this.over('quiet');
  }
  /**
   * One quiet page (ONE.md; Chaim, Dec 27: "If I don't talk, don't talk to me"): nothing here ever makes it speak by itself. It only sees to three things: his own sentence that got no answer gets one, a line that's getting old is taken over
   * without a word, and one that nobody uses any more closes without a word. As long as he presses around, it stays open and hears him.
   */
  private quietly(t: Talk, at: number, k: number): void {
    { const p_ = nav.path(), l_ = this.trail; if (l_[l_.length - 1] !== p_) { l_.push(p_); if (l_.length > 20) l_.shift(); } } const x = t.times, l = t.line; if (this.noisyAt !== this.opened && !l.paper && noisy()) { this.noisyAt = this.opened; l.know(NOISE); } this.learns(); if (x.busy || l.level() > 0.04 || Sounds.playing || awaits()) this.said = at;
    const spoke = Math.max(this.said, x.he, x.you, x.did, this.opened), quiet = at - Math.max(spoke, x.finger); if (Hands.offer && Date.now() - Hands.offer.at > 60_000) this.settles(true);
    if (this.goneAt && quiet > 2500 * k && at - this.goneAt > 8000 * k) { this.over('left'); return; } if (x.he && x.you > x.he && BYE.test(this.lastHe()) && quiet > 3000 * k) { this.over('bye'); return; }
    if (l.paper) { if (quiet > 120_000 * k) this.over('quiet'); return; } if (at - this.opened > (l.max - 75) * 1000 && at - spoke > 1200 * k) { this.log('a new line takes over'); void this.wakes(); return; }
    if (!l.sleeps && x.he > x.you && x.he !== this.askedFor && quiet > 3800 * k && (this.askedFor = x.he)) { this.log('no answer came'); l.rule(`[page] He just said: "${this.lastHe().slice(-200)}", and you said nothing. Was it for you, then answer now, in one short sentence. Was it for somebody else, stay quiet.`); return; }
    /* In his own try (Dec 27) he looked for 92 seconds and then talked on: it hears him until the page itself is empty (alone.ts: 100 seconds, "Still there?", 20 more), and that closes it */ if (quiet > 125_000 * k || at - spoke > 240_000 * k) this.over('quiet');
  }
  /** Which line knows already that it's loud. */ private noisyAt = -1;
  private askedFor = 0; private was = ''; private sounded = false; private lastHe() { return [...(this.t?.memory.turns ?? [])].reverse().find((y) => y.who === 'he')?.text ?? ''; }
  /** The talk is over. The line closes, he stays. */
  private over(why: string): void { this.log('over', why); if (!one && (why === 'quiet' || why === 'nobody')) void Sounds.say('bye'); this.overAt = now(); this.why = this.note = this.line = ''; clearTimeout(this.again); const t = this.t!; t.rest(); if (t.line.paper && this.live) t.line = this.live; this.draw(); }
  /** Whoever comes next is somebody new. */
  private fresh(): void { this.log('fresh'); forget();  if (this.t) this.t.spokeAll = ''; /* a whole day of talking would fill it, and then nobody finds the newest words in it */ this.used.clear(); this.firsts = this.step = 0; this.line = this.note = this.why = ''; this.overAt = -1e9; this.many = false; this.t?.next(); if (this.t) { this.t.next_ = { at: -1e9, asks: [] }; this.t.brought.clear(); if (this.t.lead) (this.t.lead as { chats?: boolean }).chats = true; } }

  // ── he says what a show does while he points at it (SHOWS.md) ──
  private shows(left: number): void { const s = there().klStage; if (!s) { if (left && this.t) setTimeout(() => this.shows(left - 1), 500); return; } s.voice({ say: (l) => { this.settles(); return this.says(l); }, hush: () => { this.t?.line.hush(true); setTimeout(() => this.t?.line.hush(false), 400); } }); }
  /** Over when the last word was heard. */
  async says(line: string): Promise<void> {
    const t = this.t, w = line.trim(), n = w.split(/\s+/).length; if (!t || !w) return; if (!t.line.on || t.line.paper || t.line.sleeps) { if (t.line.on && t.line.paper) t.line.tell(w); else { this.line = w; this.draw(); } await pause(Math.min(6000, 700 + n * 300) * this.pace); return; }
    const from = t.spokeAll.length, words = w.toLowerCase().match(/[a-z0-9']+/g) ?? [], end = words.slice(-2), t0 = now(), most = (3200 + n * 430) * this.pace; t.line.rule(`[show] Say this right now, word for word, and nothing else: "${w}"`);
    for (let calm = 0; now() - t0 < most;) { await pause(60); if (!t.line.on || t.times.he > t0) return; const heard = t.spokeAll.slice(from).toLowerCase(), all = end.every((y) => heard.includes(y)) && (heard.match(/[a-z0-9']+/g)?.length ?? 0) >= words.length * 0.7; if (all && t.line.level() < 0.04) { if (++calm > 3) return; } else calm = 0; }
  }
  /** Everything it said since the page opened, heard or read: whoever builds brings a piece in when its name comes (along.ts). */
  selfSaid(): string { return this.t?.spokeAll ?? ''; }
  /** A thought of the show (director/wire.ts), in its own words. Over when the last word was heard, or in the same moment when somebody talks. `back`: it answered him in between, and goes back to there. */
  async tells(thought: string, o: { back?: string; act?: string } = {}): Promise<void> {
    const t = this.t, w = thought.trim(), t00 = now(); if (!t || !w) return; this.settles(); const mute = () => !t.line.on || !!t.line.paper || !!t.line.sleeps; if (mute()) { /* to read, sentence after sentence */ const acts = useDirector.getState().line.trim() === w; for (const x of cueOf(w) || w.length > 120 ? w.split(/(?<=[.!?]"?)\s+/) : [o.back ? `Back to ${o.back.toLowerCase()}. ${w}` : w]) { if (acts && useDirector.getState().line.trim() !== w) return; /* the act stopped, or it's another one: no old word under the new ones */ t.spokeAll += ` ${x}`; await this.says(x); if (t.times.he > t00 || (t.line.on && !t.line.paper)) return; } return; }
    if (now() - t.times.you < 12_000 * this.pace && saidJust(w, t.spokeAll)) { this.log('it said that just now', w); return; } /* "we can book the demo, remind you, or you scan the code" answered him, and then the show asked the same three again */
    const t0 = now(), over = () => mute() || t.times.he > t0, ends = async () => { if (t.times.he > t0) await pause(1200 * this.pace); /* somebody talks: the director stands still in a moment, and until then this isn't through, else the next stop would begin under his words */ }; for (let calm = 0; calm < 4 && now() - t0 < 6000 * this.pace;) { await pause(60); if (over()) return ends(); calm = t.line.level() > 0.04 ? 0 : calm + 1; } /* never into its own sentence: what it's saying is said first */
    if (now() - this.opened > (t.line.max - 60) * 1000 && !this.busy) { this.log('a new line takes over'); await this.wakes(); if (over()) return ends(); }
    const long = cueOf(w), from = t.spokeAll.length, n = long?.words ?? w.split(/\s+/).length, t1 = now(), said = () => t.spokeAll.slice(from).match(/[A-Za-z0-9']+/g)?.length ?? 0, how = /\?\s*$/.test(w) ? 'Ask this now, in your own few words, and then wait' : 'Say this now, in your own words, one or two short sentences, with no question behind it';
    t.line.rule(long ? (o.back ? long.cue.replace('[show] ', `[show] You two are through with that. Lead back with three or four natural words, it goes on with: ${o.back}. Then: `) : long.cue) : o.back ? `[show] You two are through with that. Lead back with three or four natural words, it goes on with: ${o.back}. Then: ${how}: "${w}"` : `[show] ${how}: "${w}"`);
    /* a long one breathes between two sentences: it's over when most of it was said and it's quiet for a moment */ /* a short one too: "And it answers by itself. (a breath) You were asleep." was over at the breath, and every page ran ahead of its words */ const least = long ? n * 0.6 : Math.min(n, Math.max(4, n * 0.75)), rest = long ? 900 : 420; let last = 0, grew = t1; for (let calm = 0; now() - t1 < (5000 + n * 620) * this.pace;) { await pause(60); if (over()) return ends(); const k = said(); if (k !== last) { last = k; grew = now(); } if (!k && now() - t1 > 3400 * this.pace) { this.log('the show said nothing', w); await this.says(w); return; } const still = now() - grew; if (t.line.level() < 0.04 && ((k >= least && still > rest * this.pace) || (k > 3 && still > (long ? 2600 : 1500) * this.pace))) { if (++calm > 4) return; } else calm = 0; }
  }
  /** What he told goes to the show: what gets built and what's asked hangs on it. And "skip that", "build mine", "go on" happen in the same second. */
  private learnt = 0; private asksFor: { key: string; at: number } | null = null;
  /** He said how big he is, and nobody made it so big yet: it waits for his trade to stand there, and for a show to be over. Never at the moment he asks for a page. */
  private toSize = false;
  private sizes(): void {
    if (!this.toSize || !nowIndustry()) return; const a = useDirector.getState().act; if (a && a !== 'idle' && a !== 'hello') return; this.toSize = false; const why = makesSize(director.knows); if (!why) return;
    this.log('as big as he is', why); if (!this.t!.line.paper) this.t!.line.know(`[screen] His Kleegr above you became as big as he is this second. Why it looks like this, for one sentence of yours: ${why}`);
  }
  /** `wrote`: he wrote or pressed it, so nobody heard him say anything. */ private learns(wrote = ''): void {
    this.sizes(); const t = this.t!, x = wrote ? { ...t.times, he: now() } : t.times; if (!wrote) { if (!x.he || x.he === this.learnt || now() - x.he < 350 * this.pace) return; this.learnt = x.he; } const w = wrote || this.lastHe(), f = facts(t.memory.turns, t.memory.biz), k = director.knows; if (one) { this.notes(w, f.team); return; } const put = (a: string, b: string) => { if (b && k[a] !== b) { k[a] = b; this.log('knows', { [a]: b }); if (/^(?:team|people|places|jobs)$/.test(a)) this.toSize = true; } };
    put('team', f.team); put('reach', f.reach.join(', ')); put('hurts', f.hurts.map((h) => h.words).join(' / ')); put('asked', f.asked.join(', ')); if (!ORDERS.test(w)) for (const [a, b] of Object.entries(learnsSize(w))) put(a, b); if (HURRY.test(w)) put('hurry', 'yes'); put('name', f.name); if (!k.does) put('does', t.memory.does || f.label); const q = this.asksFor; if (q && !k[q.key] && !ORDERS.test(w) && !ASKS_BACK.test(w) && !steers(w, true) && x.he > q.at - 1500 * this.pace && x.he - q.at < 15_000 * this.pace) put(q.key, w.slice(-120)); this.asksFor = null;
    this.sizes();
    const s = useDirector.getState(), d = steers(w, s.act !== '' && s.act !== 'idle' && s.act !== 'hello', s.name); if (!d) return; this.log('he steers the show', d); if (d === 'skip') director.skip(); else if (d === 'on') director.goes(); else if (d === 'leave') director.leave(); else if (director.act(d) && (d !== 'build' || nowIndustry())) void director.play(d); else return; if (!t.line.paper) t.line.know(`[show] That happens already, the show does it. No word about it and nothing to hand over: the next [show] line comes in a second.`);
  }
  /** One page for the three agents: what he told goes there, and the voice hears what's still open, once for every new thing. Nothing is guessed: "Hello" is no business. */
  private notes(w: string, team: string): void {
    const t = this.t!, near_ = nowIndustry()?.key, b = ORDERS.test(w) ? undefined : t.lead?.hisTrade?.(w) ?? (near_ && !visitor.get().notes.does && !saysNothing(w) ? { key: near_, all: true } : undefined); /* his Kleegr may have opened out of this very sentence already, and then it's no news any more */ if (!ORDERS.test(w) || b) { noted(w, b?.key ?? '', team, this.log, t.asked_()); const r = b || ORDERS.test(w) ? {} : answered(t.asked_(), w); if (Object.keys(r).length) { const s = r.does ? ((k) => (k ? { key: k.key, all: true } : undefined))(tradeOf(r.does)) ?? t.lead?.hisTrade?.(`We sell ${w.replace(/^\W*(?:we|i) sell\s+/i, '')}`) : undefined; if (s) t.becomes(s.key); visitor.note({ ...r, ...(s ? { trade: s.key } : {}) }); this.log('answered', r); } } else visitor.said('he', w);
    if (!this.wantsIt(w) && saidYesNo(w, /\?\s*$/.test(t.asked_()))) { this.log('yes or no to a piece', w); return; }
    const s = visitor.get(), who = this.team(w); if (who !== undefined) { this.log('he wants to see his team', who); void visit()?.team(who); return; } if (s.held && ON.test(w)) { visit()?.goes(); return; } if (this.wantsIt(w)) { this.log('he wants it built'); if (visit()) void visit()!.builds(); else visitor.step('builds'); return; }
  }
  /** "Build it", "make mine", or yes to "Should I build it for you?" */
  /** Whose screen he wants to see, once it's built (agents/demo/team.ts). */ team(w: string): string | undefined { return /^(?:demo|his)$/.test(visitor.get().step) && visit() ? asksTeam(w) : undefined; }
  private wantsIt(w: string): boolean { const t = this.t!, s = visitor.get(); return (GO.test(w) || (onlyYes(w) && /\bbuild (?:it|that|this|yours)\b[^.?!]*\?/i.test(t.asked_()))) && !!(s.notes.does || t.memory.does) && /^(?:plays|asks|talks|his)$/.test(s.step) && !s.pieces.some((x) => x.state === 'builds'); }
  /** The pages he was on, for "go back". */ private trail: string[] = [];
  /** How many of its questions it asked, without a voice, and the last of them. */ private asks_ = 0; private asked_: Open | null = null;
  /** It leads the talk once his business is known: what's known, and the one thing worth asking. It asks only behind an answer of his, never by itself. */
  private leads(): void { const t = this.t, s = useVisitor.getState(); if (!t?.line.on || t.line.paper || !/^(?:plays|asks|talks)$/.test(s.step) || !s.notes.does) return; const n = s.notes, l = openOnes(n), key = l.map((x) => x.what).join(); if (key === this.openWas) return; this.openWas = key; const z = n.size;
    t.line.know(`[page] What you know about him: ${[n.does, n.name && `called ${n.name}`, z.people && `${z.people} people`, z.jobs && `${z.jobs} jobs or projects`, z.places && `${z.places} places`, ...n.people.map((p) => `${p.role}${p.name ? ` ${p.name}` : ''}`), ...n.hurts, ...n.today.map((x) => `uses ${x} today`)].filter(Boolean).join('; ')}. ${l.length ? `Not known yet: ${l.map((x) => x.what).join('; ')}. The best one now, one at most, behind your answer: "${l[0].q}"` : 'You know enough now. Offer to build it: "Should I build it for you?" One time.'}`); }
  private openWas = '';
  /** He began to talk: a show stands still in the same moment. */ private hears(): void { const s = there().klStage; if (s?.heard) s.heard(); else s?.stop(); Sounds.stop(); }

  // ── what the page sees ──
  private heardAt = 0;
  private draw(): void {
    const t = this.t; if (!t) return; const v = t.get(), up = t.line.on; if (up && t.times.he > this.heardAt) { this.heardAt = t.times.he; if (!t.line.paper) this.hears(); }
    const is: Is = Sounds.playing ? 'greets' : this.busy && !up ? 'opens' : !up ? 'rest' : v.state === 'thinking' ? 'thinks' : t.line.paper ? 'mute' : v.state === 'talking' ? 'talks' : v.state === 'hearing' ? 'hears' : 'listens';
    const a: At = { is, line: this.builds_ || (up && v.line) || this.line, heard: up ? v.heard : '', note: this.note || v.note, why: this.why, aims: aims(is, (up && v.line) || this.line, v.hand || !!useStage.getState().point), asks: this.asks(v.line) }, was = this.at; if (one) this.open_(a); if (a.is === was.is && a.line === was.line && a.heard === was.heard && a.note === was.note && a.why === was.why && a.aims === was.aims && a.asks.length === was.asks.length && a.asks.every((x, i) => x.text === was.asks[i].text)) return;
    const new_ = a.asks.map((x) => x.text).join() !== was.asks.map((x) => x.text).join(); this.at = a; if (new_) there().klAsks?.set(a.asks); this.subs.forEach((f) => f(a));
  }
  /** The question that's open right now, for the page (BUILD, Dec 27): as long as one is, nothing else asks for his finger, only [Skip]. While it still talks, thinks or hears him in the first minutes, what was open stays, so the list doesn't flash up between two questions. */
  private open_(a: At): void {
    const t = this.t!, s = visitor.get(); if (s.step !== 'talks' || !t.line.on) { visitor.asks(''); return; } if (a.asks.length) { visitor.asks(''); return; } const l = (a.line || t.asked_()).trim(), offered = t.memory.turns.some((x) => x.who === 'you' && /\bbuild it (?:small )?for you\b/i.test(x.text));
    if (/^(?:thinks|talks|hears)$/.test(a.is)) { if (!offered && !s.asks) visitor.asks(l || HELLO); return; } visitor.asks(/\?["\u201d]?\s*$/.test(l) && (t.line.paper || t.times.you >= t.times.he) ? l.split(/(?<=[.!?])\s+/).pop()! : '');
  }
  /** Three or four small prompts: answers to what he just asked, else what somebody in this business may want next. Never one that was pressed already. */
  private asks(line: string): Ask[] {
    if (one) { const t = this.t!, up = t.line.on && t.times.you >= t.times.he && ASKED.test(line); /* only the answers to a real yes or no */ if (Hands.offer && Date.now() - Hands.offer.at < 60_000) return [{ text: 'Yes' }, { text: 'No' }]; return up && /\b(?:should i|shall i|do you want|want me to|is that right|right\?)/i.test(line.slice(-140)) ? [{ text: 'Yes' }, { text: 'No' }] : []; }
    const t = this.t!, x = t.times, fresh = (l: Ask[]) => l.filter((a) => ANSWER.test(a.text) /* pressed once, and the next question needs it again */ || !this.used.has(a.text.toLowerCase()) && !this.used.has((a.says ?? '').toLowerCase())), known = !!nowIndustry(), turns = t.memory.turns.filter((y) => y.who === 'he').length, asked = t.line.on && x.you >= x.he && ASKED.test(line) /* its last sentence asks: what was asked before that is over */ ? line : '';
    const next: Ask[] = t.next_.at > x.he - 200 ? t.next_.asks.filter((y) => !ANSWER.test(y) || ASKED.test(line)).map((y) => ({ text: y })) : [], said: Ask[] = asked && !(asksTrade(asked) && !known) ? answers(asked).map((y) => ({ text: y })) : []; if (!known && !said.length && fresh(next).length) return fresh(next).slice(0, 4); if (!known) return (said.length ? [...said, ...fresh(FIRST)] : fresh(FIRST).length ? fresh(FIRST) : FIRST).slice(0, said.length ? 3 : 4);
    const best: Ask[] = bestOf().filter((b) => !t.brought.has(b.key)).map((b) => ({ text: b.name, says: SAYS[b.key] ?? `Show me this: ${b.name}` })), end: Ask[] = turns > 4 ? [{ text: 'Book a demo', does: () => this.demo() }] : turns > 2 ? [COST] : [];
    if (turns > 3 && there().klSee?.camera === 'on' && there().klSee?.wanted && !this.used.has('take my picture')) best.splice(1, 0, { text: 'Take my picture', does: () => { this.used.add('take my picture'); void there().klSee?.wanted?.(); } });
    const on: Ask[] = ears.stays() ? [{ text: 'Go on', does: () => director.goes() }] : [], l = [...said.slice(0, 3), ...fresh(next).slice(0, 1), ...on, ...fresh(next).slice(1), ...fresh(best)], out: Ask[] = []; for (const a of l) if (out.length < 4 - end.length && ![...out, ...end].some((y) => alike(y.text, a.text))) out.push(a); return [...out, ...fresh(end)];
  }
}
/** Does the end of what it just said hold this thought already? Four of five words that count, whatever their ending. */
export const saidJust = (thought: string, spoke: string): boolean => { const w = [...new Set((thought.toLowerCase().match(/[a-z]{4,}/g) ?? []).filter((x) => !/^(?:that|this|your|what|with|have|want|which|from|here|there|they|then|just|into|will|does)$/.test(x)).map((x) => x.slice(0, 5)))], l = spoke.slice(-260).toLowerCase(); return w.length >= 3 && w.filter((x) => l.includes(x)).length / w.length >= 0.8; };
/** What the sentence he's saying is about: Kleegr above him, or the one he talks to. While his hands are at something up there, it's up there. */
export function aims(is: Is, line: string, busy: boolean): At['aims'] {
  if (is === 'greets') return 'you'; if (busy) return 'screen'; if (is !== 'talks') return ''; const l = line.split(/(?<=[.!?\u2014])\s*/).filter((x) => /\w/.test(x)), s = l[l.length - 1] ?? '', short = (x = '') => x.split(/\s+/).length < 3, before = l[l.length - 2] ?? '';
  if (UP.test(s) || ((short(s) || short(before)) && UP.test(before))) return 'screen'; return /\byou(?:r|rs)?\b|\byou\u2019?'?(?:re|ve|ll|d)\b|\?\s*$/i.test(s) ? 'you' : '';
}
const UP = /\b(?:look (?:up|at (?:that|this))|watch|up there|right there|over there|see (?:that|this|it|him|her|them)|there (?:it|he|she|they) (?:is|are|goes|go)|this one|that one|(?:it|he|she|that|this)(?:'s|\u2019s)? (?:is )?(?:in the|on the|your business)|on the (?:screen|board|calendar)|in the calendar|here's|here\u2019s|comes in)\b|^look\W*$|^there\b(?! (?:is|are|was) (?:no|never))/i;
/** Was the microphone allowed on this device before? Then nobody is asked. */
/** Is it so loud that words get lost? The voice in front of him stands less than 15 dB out of what goes on around him. */
function noisy(): boolean { const h = (globalThis as { klNoise?: ReturnType<typeof Ear.now> }).klNoise ?? Ear.now(); return h.blocks > 150 && h.voice !== undefined && h.floor > -52 && h.voice - h.floor < 15; }
async function mayHear(): Promise<boolean> { if ((globalThis as { klEar?: unknown }).klEar) return true; try { return (await navigator.permissions.query({ name: 'microphone' as PermissionName })).state === 'granted'; } catch { return false; } }
export const him = new Him();
if (typeof window !== 'undefined') Object.assign(window, { klHim: him });
