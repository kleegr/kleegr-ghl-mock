/**
 * YOUR DESK: what happens with a paper once it's off the desk, apart from everything that's drawn, so that a check can play it without a browser (scripts/check-three.mjs).
 * Only one thing moves above, so the next one waits its turn; the one before it hurries: a talk that's still being written stands there at once, and what grows out of it comes right
 * after. Nothing he threw up is ever lost, and what came of it stands there long enough to be read, also when the next paper is on its way already.
 */
import { finishTalk, outcome, play, type Paper } from './desk';

/** What a check puts something else in place of: the page above, the big words, and whoever stands there. */
export interface Stage {
  run(name: string, args: Record<string, string>, signal: AbortSignal, still: () => boolean): Promise<{ ok: boolean; did?: string; say?: string }>;
  busy(): boolean; messages(): { direction: string; body: string }[]; heard(f: () => void): () => void;
  /** The big words, and the small ones beside the ball. */ says(x: string): void; title(x: string): void;
  /** Nobody is there: it shows itself. */ alone(): boolean; /** When his finger was last in the Kleegr above. */ above(): number; /** Still the same visitor. */ who(): number | string | null | undefined;
  /** Nothing of the one before lies over the page. */ clean(): void; /** For her: what he did. */ noted(text: string): void; /** It's through, and nothing else waits. */ done(p: Paper, still: () => boolean, rush: boolean): void;
}
/** So long what came of a paper stands at least before anything but his own next press takes it away; and a moment of it when the next one waits already: a question he asked needs longer. */
export const READ = 6000, ALONE = 2200, NEXT = 900, ASKED = 2600;
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms)), now = () => performance.now();

export class Goes {
  /** Another business, or another visitor: what was on its way belongs to nobody. */ life = 0; /** So many wait for their turn. */ waits = 0; /** What's on its way right now, or was the last, the show threw by itself. */ itself = false;
  private line: Promise<void> = Promise.resolve(); private hurry: () => void = () => undefined; private ctl?: AbortController; private until = 0; private n = 0; private last = '';
  constructor(private s: Stage) {}

  private says(x: string, stands = 0) { this.n++; this.until = now() + stands; this.last = x; this.s.says(x); }
  /** An answer of its own, long enough to read. */
  tell(x: string) { this.says(x, READ); }
  /** Something newer about the same thing: "Sam paid." where "Sam got a reminder." stands. */
  instead(was: string, x: string) { if (this.last === was) this.says(x, READ); }
  /** The big words go back to how they were, but never before he could read them, and never something newer. */
  async quiet(): Promise<void> { const n = this.n, my = this.life; await wait(Math.max(0, this.until - now())); if (n === this.n && my === this.life && !this.waits) this.says(''); }
  /** Everything stops, at once. */
  stop() { this.life++; this.n++; this.until = 0; this.ctl?.abort(); }

  /** The rest of it, one after the other, and then nothing waits any more. `on`: the show stops with it the moment somebody walks up, what he pressed is his. */
  async rest(list: Paper[], up: (p: Paper) => Promise<void>, on: () => boolean = () => true): Promise<void> {
    const my = this.life, goes = () => on() && my === this.life; let last: Promise<void> = Promise.resolve(); for (const p of list) { if (!goes()) return; last = up(p); await wait(3400); } await last; if (goes()) await this.quiet();
  }
  /** One paper. `itself`: the show threw it, not he. `there`: something of it stands above. */
  go(p: Paper, { quick = false, itself = false, there = () => undefined as void } = {}): Promise<void> {
    const s = this.s, my = this.life, who = s.who(), still = () => my === this.life && s.who() === who, at = now(), name = p.who.split(' ')[0], mute = () => itself && !s.alone(), tells = (x: string, stands = 0) => { if (!mute()) this.says(x, stands); };
    this.waits++; this.hurry();
    const work = this.line.then(async () => {
      this.waits--; if (!still() || mute()) return; this.itself = itself; s.clean(); let c = (this.ctl = new AbortController()), talks = false, rush = quick || this.waits > 0, no = ''; this.hurry = () => { rush = true; if (talks) c.abort(); };
      this.says(''); s.title(p.look === 'chat' ? `Kleegr answers ${name}.` : /^(call|bill)$/.test(p.look) ? `Kleegr writes to ${name}.` : p.title ?? p.words);
      // the moment our answer stands there above, it stands here big: that's where he sees that it understood
      const off = p.knows ? s.heard(() => { if (still() && s.messages().slice(-3).some((m) => m.direction === 'outbound' && m.body.includes(p.knows!))) { off(); tells(`\u201c${p.knows}\u201d`); } }) : () => undefined;
      const ok = await play(p, async ([order, args], i) => {
        if (!still()) return false; const looks = i > 0 && order === 'contact.open', his = () => looks && (rush || s.above() > at || mute()); if (his()) return true; if (i) await wait(rush ? 250 : looks ? 3400 : 1300); if (!still() || his()) return still();
        const from = s.messages().length; talks = order === 'message.talk'; const slow = setTimeout(() => { if (talks && rush) c.abort(); }, 1500); if (talks && rush && !quick) c.abort(); const r = s.run(order, args, c.signal, still); if (!i) setTimeout(there, 700); const did = await r, cut = talks && c.signal.aborted; clearTimeout(slow); talks = false; if (!still()) return false;
        if (cut) { for (let n = 0; s.busy() && n < 60; n++) await wait(50); finishTalk(args, from); c = this.ctl = new AbortController(); }
        const well = did.ok || cut; if (!well && did.say && did.say.length < 60) no = did.say; if (well) { s.noted(did.did || `${args.who} wrote, and has an answer`); if (i && !looks && !rush) tells(outcome([order, args])); } return well;
      });
      off(); this.hurry = () => undefined; if (!still()) return; const end = ok ? p.then() : no; if (!end) return;
      tells(end, itself ? ALONE : READ); if (this.waits) await wait(p.look === 'note' ? ASKED : NEXT); else if (ok) s.done(p, still, rush);
    }).finally(there);
    this.line = work.catch(() => undefined); return this.line;
  }
}
