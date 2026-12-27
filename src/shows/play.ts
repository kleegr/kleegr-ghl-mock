/**
 * He shows how it's done, on the real page: goes there, points at the button, says what it does, presses it so that one sees it, writes into the fields, and shows what came of it.
 * Slow enough to follow: the next step waits until his sentence is said. It stands still the moment somebody talks or touches, and "go on" goes on from there.
 * After a question it was an example: when it's over it's gone again. After an order it stays, and "take it back" takes it back.
 */
import { Hand, Speed, find, findField, findPress } from '@/assistant/hand';
import { changes, picture, undo } from '@/assistant/back';
import type { Target } from '@/assistant/types';
import { around, near } from '@/canvas/near';
import { stay } from '@/canvas/state';
import { useStore } from '@/store/useStore';
import { stage, useStage } from './stage';

/** One step. `say` stands with every kind: nine words at most, in the words of somebody who shows it to a friend. */
export type Step = { say?: string; /** Isn't it there, it's left out: a page has it only in some businesses. Every other missing one ends the show. */ maybe?: boolean } & (
  | { go: string }
  | { look: Target | (() => Target | undefined) }
  | { press: Target | (() => Target | undefined) }
  | { type: string; into: Target }
  | { carry: Target; to: Target; /** What's true when it's dropped there. */ drops: () => void }
  /** What came of it: found only now, because it's new. */
  | { result: Target | (() => Target | undefined) }
  /** He only says something. */
  | { talk: true });
export interface Show {
  key: string; /** He only points: nothing new comes of it. */ only?: boolean; /** "Send a broadcast": what he shows, as one reads it. */ title: string;
  /** His words for it, after "how do I" or "show me how to". */ asks: RegExp;
  /** The steps for this business, with the names of his own people in them. */ steps: (w: Wishes) => Step[];
  /** What's true at the end, for the one who talks: "a text to 14 customers from Monsey stands there". */ did: (w: Wishes) => string;
  /** Stands it there without a show already? Then nothing is made twice. */ order?: string;
}
export interface Wishes { who?: string; what?: string; when?: string; words?: string; amount?: string }
export interface Shown { ok: boolean; /** So far he came: "3 of 6". */ at: number; of: number; stopped: boolean; did: string; /** A button that isn't there, by its name. */ missing?: string }

const S = useStore.getState, wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const pace = () => (globalThis as { kleegrPace?: number }).kleegrPace ?? 1;
/** "To" is the word over the field: the field itself is meant. */
function spot(t: Target): HTMLElement | null { const e = find(t) ?? findField(t); if (!e || typeof t === 'object' && !('text' in t && t.text) || e.closest('button,a,input,textarea,select,[role=tab],[data-id]')) return e; const f = findField(t); if (!f || f === e) return e; let p: HTMLElement | null = e; for (let i = 0; i < 3 && p; i++, p = p.parentElement) if (p.contains(f)) return p.querySelectorAll('input,textarea,select').length === 1 ? f : e; return e; }
/** A window that's still open from before lies over everything he wants to show. */
function shut() { for (let i = 0; i < 3; i++) { const w = [...document.querySelectorAll<HTMLElement>('[role=dialog]')].filter((x) => x.isConnected && !x.closest('#kl-ai,#kl-hand,[data-own-card]')).pop(), x = w && [...w.querySelectorAll<HTMLElement>('button')].find((b) => /^(?:close|cancel)$/i.test((b.getAttribute('aria-label') ?? b.textContent ?? '').trim())); if (!x) return; x.click(); } }
/** The line goes around the field with its name, around the button: never around the whole form it stands in. A card, a line of a list and anything else as always (Light.tsx). */
function light(e: HTMLElement) { const r = e.closest('[role=dialog],main')?.getBoundingClientRect(), small = (x: Element) => { const y = x.getBoundingClientRect(); return !r || !r.width || y.width * y.height < r.width * r.height * 0.3; }; if (e.matches('input:not([type=checkbox]),textarea,select')) { const l = e.closest('label') ?? e.parentElement; near.look(l && small(l) && l.querySelectorAll('input,textarea,select').length === 1 ? l : e, false, true); } else if (e.matches('h1,h2,h3,h4')) { let x: Element = e; for (let p = e.parentElement; p && !p.matches('main,[role=dialog]') && small(p); p = p.parentElement) x = p; near.look(x, false, true); } /* a title: with what stands under it */ else near.look(e, false, e.matches('button,a,[role=tab],[role=switch]') || (!small(around(e)) && small(e))); }
let nav: { go: (path: string) => void; path: () => string } = { go: () => undefined, path: () => '' };
/** Where he stopped: "go on" begins there. */
let left: { steps: Step[]; at: number; title: string; keep: boolean; before: ReturnType<typeof picture>; visitor: unknown; did: string } | null = null;
/** The example of the last show, as long as he still looks at it. */
let example: { list: ReturnType<typeof changes>; visitor: unknown; t: ReturnType<typeof setTimeout> } | null = null;
/** When his own finger was last there: a window he looks around in himself stays open. */
let touched = -1e9; if (typeof document !== 'undefined') document.addEventListener('pointerdown', (e) => { if (e.isTrusted) touched = performance.now(); }, true);
const name = (t: Target | (() => Target | undefined)): string => (typeof t === 'function' ? 'what came of it' : typeof t === 'string' ? t : t instanceof HTMLElement ? '' : 'text' in t && t.text ? t.text : 'it');

/** The example goes away again, and his Kleegr stands like before. */
export function clears(): void {
  const x = example; example = null; if (!x) return; clearTimeout(x.t); if (S().visitor !== x.visitor) return; const at = nav.path(), had = x.list.flatMap((c) => ('added' in c ? c.added : []));
  if (had.some((id) => at.includes(id))) nav.go(at.split('?')[0].split('/').slice(0, 2).join('/') || '/'); /* its own page would stand empty */ if (x.list.length) useStore.setState(undo(x.list, S()));
}
const until = async <T,>(f: () => T | null | undefined, ms: number, going: () => boolean): Promise<T | null> => { const end = performance.now() + ms; for (;;) { const x = f(); if (x) return x; if (performance.now() > end || !going()) return null; await wait(40); } };

export const player = {
  use(n: typeof nav) { nav = n; },
  /** He doesn't want the rest of it. */ forget() { left = null; clears(); },
  get left() { return left && left.visitor === S().visitor ? left : null; },
  async play(steps: Step[], o: { title: string; did: string; keep: boolean; /** An order, not a show: no waiting, no words. */ quick?: boolean; from?: number; before?: ReturnType<typeof picture>; signal?: AbortSignal }): Promise<Shown> {
    if (!o.from) { clears(); left = null; } const before = o.before ?? picture(S()), visitor = S().visitor, k = Speed.k; let stopped = false, at = o.from ?? 0, missing: string | undefined;
    let now = () => undefined as void; const over = new Promise<void>((r) => { now = r; }), or = (p: Promise<unknown>) => Promise.race([p, over]); /* he talks: nothing is waited for any more */
    const stop = () => { if (stopped) return; stopped = true; now(); Hand.halt(); }, going = () => !stopped && S().visitor === visitor && !o.signal?.aborted, off = stage.onStop(stop);
    const finger = (e: Event) => { if (e.isTrusted) stage.stop(); }; if (typeof document !== 'undefined') document.addEventListener('pointerdown', finger, true); o.signal?.addEventListener('abort', stop, { once: true });
    const of = steps.length; const slow = () => (o.quick ? 0.15 : pace()); Speed.k = o.quick ? k * 1.6 : k * 0.55 / Math.max(0.02, slow()); stage.begins(o.title, of, at);
    try {
      for (; at < of && going(); at++) {
        const s = steps[at], say = s.say ?? ''; useStage.setState({ step: at + 1 }); let target: Target | undefined;
        // first it has to be there: a window still opens, a page still comes
        if (!('go' in s) && !('talk' in s)) {
          const t = 'look' in s ? s.look : 'press' in s ? s.press : 'type' in s ? s.into : 'carry' in s ? s.carry : s.result, of_ = () => (typeof t === 'function' ? t() : t);
          const e = await until(() => { const y = of_(); return y && ('type' in s ? findField(y) ?? find(y) : ('press' in s ? findPress(y) : find(y)) ?? findField(y)); }, s.maybe ? 700 : 2600, going); if (!going()) break;
          if (!e) { if (s.maybe) continue; missing = name(t); break; } target = of_();
          if ('press' in s && !(await until(() => { const y = findPress(of_()!); return y && !(y as HTMLButtonElement).disabled && !y.hasAttribute('disabled') && y.getAttribute('aria-disabled') !== 'true' ? y : null; }, 900, going))) { if (!going()) break; if (s.maybe) continue; missing = name(t); break; } /* it stands there, and it's off: something before it is missing */
        }
        const said = stage.says(say); await or(wait(120 * slow())); let ok = true;
        if ('go' in s) { if (!o.quick) shut(); await stay.walks?.(s.go); if (!going()) break; nav.go(s.go); await until(() => (nav.path().split('?')[0] === s.go.split('?')[0] ? true : null), 1500, going); stay.turns?.(); await or(wait(260 * slow())); }
        else if ('press' in s) { ok = await Hand.click(findPress(target!) ?? target!); }
        else if ('type' in s) { ok = await Hand.fill(target!, s.type); }
        else if ('carry' in s) { ok = await Hand.drag(target!, s.to); if (ok && going()) s.drops(); }
        else if ('look' in s || 'result' in s) { const e = spot(target!); if (e) { if (document.documentElement.classList.contains('kl-sys')) light(e); await stage.to(e, 'result' in s ? 'result' : 'look'); ok = (stage.has && !stage.marks) || await Hand.point(e); } }
        if (!going()) break; if (!ok && !s.maybe) { missing = name('press' in s ? s.press : 'type' in s ? s.into : 'it'); break; }
        await or(said); if (!going()) break; await or(wait((say ? 260 : 480) * slow()));
      }
      const done = at >= of && going(), list = changes(before, S()); if (!done && going() === false && S().visitor === visitor && at < of) left = { steps, at, title: o.title, keep: o.keep, before, visitor, did: o.did }; else left = null;
      if (!o.keep && S().visitor === visitor) { const end = performance.now(); example = { list, visitor, t: setTimeout(() => { if (touched < end && !stage.on) shut(); clears(); }, done ? 9000 : 45_000) }; }
      return { ok: done, at, of, stopped: !done && !missing, did: done ? o.did : '', missing };
    } finally { off(); if (typeof document !== 'undefined') document.removeEventListener('pointerdown', finger, true); o.signal?.removeEventListener('abort', stop); Speed.k = k; useStage.setState({ on: false, say: '', step: 0, of: 0 }); if (stopped) stage.rest(); else setTimeout(() => { if (!stage.on) Hand.rest(); }, 1600); }
  },
};
