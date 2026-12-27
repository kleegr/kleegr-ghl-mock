/**
 * THE DIRECTOR (Chaim, Dec 27, 12:59 AM: "a combination of a great salesperson, a live product demonstration, and an intelligent AI assistant, all working together on one screen"). It knows which act
 * plays and which stop, stands still in the same moment when somebody talks or touches, and goes on where it was. What a stop is: types.ts. Who tells it that somebody talks, and what it plays on:
 * wire.ts. It never decides what's said and never draws.
 *   director.play('tour', { from: 'call' })   over with 'over', or 'left' when something else began
 *   director.hold('talk'), director.goes()    somebody talks; he has his answer
 *   director.skip(), director.leave()         the next stop; nothing plays any more
 *   useDirector                               act, stop, done, state, view, ask, line: for whoever draws
 */
import { create } from 'zustand';
import type { Target } from '@/assistant/types';
import type { useStore } from '@/store/useStore';
import type { Act, ActId, Ctx, Stop, View } from './types';

/** Somebody talks: whatever was under way ends here. */
export class Held extends Error { constructor() { super('held'); } }
export type State = 'off' | 'plays' | 'asks' | 'held';
export interface Now { act: ActId | ''; title: string; stop: string; name: string; /** 3 of 7 */ i: number; of: number; done: string[]; state: State; view: View; ask: { key: string; q: string; answers?: string[] } | null; /** Nobody answered it yet and it went on: the buttons stay, his finger may be on the way. */ late: { key: string; q: string; answers?: string[] } | null; /** What's said right now, for whoever shows it when nobody hears it. */ line: string }
export const useDirector = create<Now>()(() => ({ act: '', title: '', stop: '', name: '', i: 0, of: 0, done: [], state: 'off', view: 'light', ask: null, late: null, line: '' }));
/** What it plays on. The page gives it (wire.ts), a test gives its own. */
export interface Tools {
  go(page: string): Promise<void>; point(t: Target): Promise<boolean>; press(t: Target): Promise<boolean>; type(t: Target, words: string): Promise<boolean>; run(name: string, args: Record<string, unknown>, signal: AbortSignal): Promise<{ ok: boolean; did: string }>;
  /** `back`: it was held before, and this is where it goes on: "The first call". */ say(line: string, o: { back?: string; act: ActId }): Promise<void>; /** Whatever moves or talks stands still. */ still(): void;
  voice(): boolean; trade(): string; store(): ReturnType<typeof useStore.getState>; become(shape: string): Promise<void>; view(v: View): Promise<void>; speed(pace: number): void; /** Somebody stands there and moves. */ near?(): boolean; /** He pressed or wrote an answer: what else it says about him. */ told?(words: string): void; log?(what: string, data?: unknown): void;
}
/** What comes by itself behind an act. */
const THEN: Partial<Record<ActId, ActId>> = { hello: 'tour', tour: 'build', build: 'works', works: 'end' };
/** So long an answer is waited for; no stop may take longer than that, it would hang. */
const ANSWER = 8000, /** Somebody stands there: his hand may be on the way. */ STANDS = 14_000, /** Its buttons stay so much longer while it goes on. */ LATE = 24_000, LONGEST = 45_000, LEAST = 900;
const set = useDirector.setState, get = useDirector.getState;

export class Director {
  /** What he told so far. */ knows: Record<string, string> = {}; private keep: Record<string, Record<string, unknown>> = {}; private acts = new Map<ActId, Act>(); private tools: Tools | null = null; private turn = 0; private lineAt = 0; private missed = false; private ctl = new AbortController(); private pace = 1; private wakes: (() => void) | null = null; private answers: ((w: string) => void) | null = null; private skips = false; private over = new Set<ActId>(); private subs = new Set<(n: Now) => void>();
  /** Goes on by itself to the next act. */ follows = true;
  use(t: Tools): void { this.tools = t; }
  add(...l: Act[]): void { for (const a of l) this.acts.set(a.id, a); }
  act(id: ActId): Act | undefined { return this.acts.get(id); }
  /** Which acts he has seen to the end. */ seen(id: ActId): boolean { return this.over.has(id); }
  on(f: (n: Now) => void): () => void { this.subs.add(f); const un = useDirector.subscribe(f); return () => { this.subs.delete(f); un(); }; }
  get plays(): boolean { return get().state !== 'off'; }

  // ── somebody talks, somebody has his answer ──
  hold(why = ''): void { const s = get().state, l = get().line; if (s !== 'plays' && s !== 'asks') return; /* less than half of the sentence was said */ this.missed = s === 'plays' && !!l && performance.now() - this.lineAt < l.split(/\s+/).length * 165 * this.pace; this.tools?.log?.('held', why); set({ state: 'held', line: '' }); this.ctl.abort(); this.tools?.still(); }
  goes(): void { if (get().state !== 'held') return; set({ state: 'plays' }); const f = this.wakes; this.wakes = null; f?.(); }
  skip(): void { const s = get().state; if (s === 'off') return; this.skips = true; if (s === 'held') this.goes(); else { this.ctl.abort(); this.tools?.still(); } }
  leave(): void { if (get().state === 'off') return; this.turn++; this.end(); }
  /** His answer to the small question of a stop. */
  answer(words: string): void { const a = get().ask ?? get().late; if (a) { this.knows[a.key] = words; if (a === get().late) set({ late: null }); this.tools?.told?.(words); } this.answers?.(words); }
  private lateTill: ReturnType<typeof setTimeout> | undefined; private stays(a: Now['ask']): void { clearTimeout(this.lateTill); set({ late: a }); if (a) this.lateTill = setTimeout(() => { if (get().late === a) set({ late: null }); }, LATE * Math.max(0.2, this.pace)); }
  /** Somebody new. */
  fresh(): void { this.leave(); this.knows = {}; this.keep = {}; this.over.clear(); }
  private end(): void { const a = this.acts.get(get().act as ActId); this.ctl.abort(); this.tools?.still(); this.wakes?.(); this.wakes = null; this.answers = null; this.skips = false; set({ act: '', title: '', stop: '', name: '', i: 0, of: 0, done: [], state: 'off', ask: null, line: '' }); this.stays(null); try { a?.ends?.(); } catch (e) { console.warn('act ends', e); } }

  // ── an act ──
  /** When the act that plays now began. */ began = -1e9;
  async play(id: ActId, o: { from?: string; pace?: number } = {}): Promise<'over' | 'left' | 'none'> {
    const act = this.acts.get(id), t = this.tools; if (!act || !t) return 'none'; if (get().state !== 'off') this.end(); const my = ++this.turn, mine = () => my === this.turn; this.began = performance.now(); this.pace = o.pace ?? (globalThis as { kleegrPace?: number }).kleegrPace ?? 1; t.speed(this.pace); this.skips = false; this.ctl = new AbortController();
    const first = this.ctx(act, this.ctl.signal, false); let stops: Stop[] = []; try { act.begins?.(first); stops = act.stops(first); } catch (e) { console.warn('act', id, e); } const done: string[] = []; let at = o.from ? Math.max(0, stops.findIndex((s) => s.id === o.from)) : 0, cut = '', heard = true, back = false, jumps = 0, tries = 0; set({ act: id, title: act.title, of: stops.length, done, state: 'plays', ask: null, line: '', stop: '', name: '', i: 0 }); t.log?.('act', id);
    while (mine() && stops.length) {
      if (at >= stops.length || at < 0) { if (!act.loop) break; at = 0; done.length = 0; await new Promise((r) => setTimeout(r, 0)); }
      const s = stops[at]; this.ctl = new AbortController(); const c = this.ctx(act, this.ctl.signal, cut === s.id); let through = false; if (safe(() => s.skip?.(c)) && ++jumps < 200) { at++; continue; } jumps = 0; tries = cut === s.id ? tries + 1 : 0; cut = ''; const does = heard; heard = true;
      set({ stop: s.id, name: s.name, i: at + 1, done: [...done], state: 'plays', ask: null });
      const cap = setTimeout(() => { t.log?.('took too long', s.id); this.skips = true; this.ctl.abort(); t.still(); }, LONGEST * Math.max(1, this.pace)); try { await this.stop(act, s, c, back, does, () => { through = true; }); } catch (e) { if (!(e instanceof Held)) console.warn('stop', id, s.id, e); } finally { clearTimeout(cap); }
      if (!mine()) return 'left'; const held = get().state === 'held'; back = false;
      if (held) { await new Promise<void>((r) => { this.wakes = r; }); if (!mine()) return 'left'; back = !this.skips; if (!this.skips && tries < 2 && (!through || (this.missed && !tries))) { /* he talks into the same sentence again and again: it isn't said to him a third time */ cut = s.id; heard = !through; /* it happened already, only the thought wasn't heard: that one once more */ continue; } }
      this.skips = false; done.push(s.id); const to = safe(() => s.next?.(this.ctx(act, new AbortController().signal, false))); if (to === '') break; const j = to ? stops.findIndex((x) => x.id === to) : -1; at = j >= 0 ? j : at + 1;
    }
    if (!mine()) return 'left'; this.over.add(id); this.end(); const then = THEN[id]; if (then && this.follows && this.acts.has(then) && (then !== 'tour' || t.trade())) void this.play(then, { pace: o.pace }); return 'over';
  }
  private async stop(act: Act, s: Stop, c: Ctx, back: boolean, does: boolean, ok: () => void): Promise<void> {
    const t = this.tools!, t0 = performance.now(), page = val(s.page, c), view = s.view ?? (page ? 'kleegr' : get().view); if (view !== get().view) set({ view }); await this.or(t.view(view), c.signal); /* an answer in between may have brought another one */
    const shape = val(s.light, c); if (shape) void t.become(shape).catch(() => undefined); if (page) await c.go(page); const line = val(s.say, c) ?? '', said = line ? this.says(line, c.signal, { act: act.id, back: back ? s.name : undefined }) : Promise.resolve(); said.catch(() => undefined);
    const spot = val(s.spot, c); if (spot) await c.point(spot); if (s.do && does) await s.do(c); ok(); await said; const left = (s.least ?? LEAST) * this.pace - (performance.now() - t0); if (left > 0) await c.wait(left / Math.max(0.001, this.pace));
    const a = val(s.ask, c); if (!a || this.knows[a.key]) return; this.stays(null); set({ state: 'asks', ask: a }); let his = false; const answered = new Promise<void>((r) => { this.answers = () => { his = true; r(); }; }), t1 = performance.now(), waits = async () => { for (;;) { const ms = (performance.now() - t1) / Math.max(0.001, this.pace); if (his || signal_.aborted || ms > STANDS || (ms > ANSWER && !t.near?.())) return; await new Promise((r) => setTimeout(r, 120)); } }, signal_ = c.signal; try { await this.says(a.q, c.signal, { act: act.id }); await this.or(Promise.race([answered, waits()]), c.signal); if (!his && a.answers?.length && !act.picks) this.stays(a); } finally { this.answers = null; set({ ask: null }); }
  }
  private async says(line: string, signal: AbortSignal, o: { act: ActId; back?: string }): Promise<void> { if (signal.aborted) throw new Held(); set({ line }); this.lineAt = performance.now(); await this.or(this.tools!.say(line, o), signal); if (get().line === line) set({ line: '' }); }
  /** Over when it's over, or in the same moment when somebody talks. */
  private or<T>(p: Promise<T>, signal: AbortSignal): Promise<T> { if (signal.aborted) { p.catch(() => undefined); return Promise.reject(new Held()); } return new Promise<T>((ok, no) => { const f = () => no(new Held()); signal.addEventListener('abort', f, { once: true }); p.then((x) => { signal.removeEventListener('abort', f); if (signal.aborted) no(new Held()); else ok(x); }, (e) => { signal.removeEventListener('abort', f); no(e); }); }); }
  private ctx(act: Act, signal: AbortSignal, again: boolean): Ctx {
    const t = this.tools!, or = <T,>(f: () => Promise<T>) => (signal.aborted ? Promise.reject<T>(new Held()) : this.or(f(), signal));
    return { get trade() { return t.trade(); }, knows: this.knows, voice: t.voice(), again, store: () => t.store(), keep: (this.keep[act.id === 'works' ? 'build' /* it runs through what was just built */ : act.id] ??= {}), signal, go: (p) => or(() => t.go(p)), point: (x) => or(() => t.point(x)), press: (x) => or(() => t.press(x)), type: (x, w) => or(() => t.type(x, w)), run: (n, a) => or(() => t.run(n, a, signal)), say: (l) => this.says(l, signal, { act: act.id }), wait: (ms) => or(() => new Promise<void>((r) => setTimeout(r, ms * this.pace))) };
  }
}
const val = <T,>(x: T | ((c: Ctx) => T) | undefined, c: Ctx): T | undefined => (typeof x === 'function' ? (x as (c: Ctx) => T)(c) : x);
const safe = <T,>(f: () => T): T | undefined => { try { return f(); } catch (e) { console.warn('stop', e); return undefined; } };
export const director = new Director();
if (typeof window !== 'undefined') Object.assign(window, { klDirector: director, useDirector });
