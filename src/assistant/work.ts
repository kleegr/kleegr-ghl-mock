import { changes, picture, undo } from './back';
import { Hand } from './hand';
import { bare, findPerson, look, titled } from './people';
import { findTime, offer } from './time';
import { Problem, type Args, type Command, type Ctx, type Host, type Target } from './types';
import { mailOf } from '@/data/addresses';

/* Carries out one command: opens its place, runs it, and keeps what it changed so it can be taken back. "Done" is only ever what stands in the data afterwards. */
export interface Result { ok: boolean; name: string; did: string; say: string; yes?: { name: string; args: Args }; looks: boolean }
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export class Work {
  busy = false; /** What it did last and where that stands, to show it once more. */ last?: { did: string; path: string; point?: Target }; /** Told before each step, for "One step back". */ step?: () => void; private past: { name: string; did: string; list: ReturnType<typeof changes>; path: string }[] = []; private host: Host; commands: Map<string, Command>;
  constructor(host: Host, commands: Command[]) { this.host = host; this.commands = new Map(commands.map((c) => [c.name, c])); Hand.use(host.root); }

  async open(path: string) { if (this.host.path() === path) return; this.host.go(path); for (let i = 0; i < 25 && this.host.path() !== path; i++) await wait(16); await wait(120); }

  private ctx(signal: AbortSignal): Ctx {
    const h = this.host, s = h.store;
    return {
      store: s, patch: h.patch, signal, hand: Hand, go: (p) => this.open(p), find: (n) => findPerson(n, s().contacts),
      make: (n, anew) => {
        const name = bare(n); if (!name) throw new Problem('Who is it for?'); const r = look(n, s().contacts), other = !!titled(n) && !!r.hit && bare(r.hit.lastName).toLowerCase() === name.toLowerCase() && !/^(mrs|mr|ms|dr)\b/i.test(r.hit.firstName);      // "Mrs. Green" isn't Avrumy Green
        if (r.hit && r.sure && !other) return r.hit; if (r.hit && !anew && !other) return findPerson(n, s().contacts);
        const p = name.split(' ').map((x) => x[0].toUpperCase() + x.slice(1)), title = (n.trim().match(/^(mrs|mr|ms|dr)\b/i) || [])[1], first = p.length > 1 ? p.slice(0, -1).join(' ') : title ? title[0].toUpperCase() + title.slice(1).toLowerCase() + '.' : '', last = p[p.length - 1];
        const c = s().addContact({ firstName: first, lastName: last, email: mailOf(`${first} ${last}`), phone: `(845) 555-01${String(10 + (s().contacts.length % 89)).padStart(2, '0')}`, source: 'Phone call', tags: ['new'] });
        return s().contacts.find((x) => x.id === c.id) || c;
      },
      when: (words, o = {}) => {
        const r = findTime(words, s().appointments, o.minutes || 60, o.except, new Date(), o.was);
        if (!r.start) throw new Problem(`${r.why || ''} ${offer(r.offers)}`.trim()); return { start: r.start, end: r.end!, picked: r.picked };
      },
    };
  }

  private line: Promise<unknown> = Promise.resolve();
  /** One after the other, also when he cuts in while one is still at it. */
  run(name: string, args: Args, signal: AbortSignal, still: () => boolean = () => true): Promise<Result> { const r = this.line.then(() => (still() ? this.one(name, args, signal) : { ok: false, name: 'dropped', did: '', say: '', looks: false })); this.line = r.catch(() => undefined); return r; }
  private async one(name: string, args: Args, signal: AbortSignal): Promise<Result> {
    const bad = (say: string, yes?: Result['yes'], looks = false): Result => ({ ok: false, name, did: '', say, yes, looks }); if (name === 'take.back') { let r = this.back(); const all = [r.did]; for (let i = 1; i < Math.min(8, Number(args.steps) || 1) && r.ok; i++) { r = this.back(); if (r.ok) all.push(r.did); } return all[0] ? { ...r, ok: true, say: '', did: all.join(', ') } : r; }
    const c = this.commands.get(name); if (!c) return bad(''); if (c.off) return bad(c.off);
    const miss = Object.keys(c.needs || {}).filter((k) => !k.endsWith('?') && (args[k] === undefined || args[k] === '')); if (miss.length > 1) return bad('');
    this.busy = true; if (!c.looks) this.step?.(); const before = picture(this.host.store()), path = this.host.path();
    try {
      const to = typeof c.screen === 'function' ? c.screen(args) : c.screen; if (to) await this.open(to);
      const d = await c.run(args, this.ctx(signal)); await wait(0); const list = changes(before, this.host.store());
      if (!c.looks && list.length) { this.past.push({ name, did: d.did, list, path }); if (this.past.length > 20) this.past.shift(); }
      this.last = { did: d.did, path: this.host.path(), point: d.point }; this.busy = false; if (d.point) { await wait(60); void Hand.ring(d.point); }
      return { ok: true, name, did: d.did, say: '', looks: !!c.looks };
    } catch (e) {
      const p = changes(before, this.host.store()); if (p.length) this.host.patch(undo(p, this.host.store()));      // half a job doesn't stay
      return e instanceof Problem ? bad(e.say, e.yes, !!c.looks) : bad("That one didn't work.");
    } finally { this.busy = false; }
  }
  back(): Result {
    const l = this.past.pop(); if (!l) return { ok: false, name: 'take.back', did: '', say: "There's nothing to take back.", looks: false };
    this.host.patch(undo(l.list, this.host.store())); return { ok: true, name: 'take.back', did: `taken back: ${l.did}`, say: '', looks: false };
  }
  /** Goes there once more and circles it. Nothing is done twice, nobody gets the same text again. */
  async again(): Promise<boolean> { const l = this.last; if (!l || this.busy) return false; await this.open(l.path); return l.point ? Hand.ring(l.point) : true; }
  forget() { this.past = []; this.last = undefined; }
  has(name: string) { return name === 'take.back' || this.commands.has(name); }
}
