/**
 * THE PAGES THAT BUILD THEMSELVES, one of each kind (Chaim, Dec 27: "The real Kleegr screens filling up by themselves", "Can't be too overwhelmed", "I obviously want him to talk while he's building").
 * A part of the plan (assistant/plan.ts) stands in his Kleegr already, with everything in it. Its page opens as a fine sketch, and piece after piece becomes real in the moment its name is said (assistant/along.ts).
 *   opens(c)      before the page is there: which one it is, and what's kept back
 *   begins(c)     the page stands there, the first sentence is being said
 *   brings(c, i)  the piece `i` of part.words
 *   ends(c)       behind the last piece: what fills it, and that it works
 * Every one of them throws when somebody talks, like everything of a stop; then all of it stands there at once (raise.ts, `bare`).
 */
import { SYS } from '@/frame/parts';
import { near } from '@/canvas/near';
import type { Part } from '@/assistant/plan';
import { LITTLE } from '@/assistant/plan';
import type { Ctx } from '@/director/types';
import { layOut } from '@/modules/automations/layout';
import { flowDown, FLOW, hush, lookAt, seeAll, usePlay } from '@/modules/automations/play';
import { linesOf } from '@/modules/automations/words';
import { useStore } from '@/store/useStore';
import { all, bare, counts, draws, empty, glow, grow, one, rise, slide, there, unfold, veil, writes } from './raise';
import './build.css';

export interface Up { opens(c: Ctx): string; begins(c: Ctx): Promise<void>; brings(c: Ctx, i: number): Promise<void>; ends(c: Ctx): Promise<void> }
const S = useStore.getState, WAIT = 60_000;
/** The page's own light stays away while this goes on: it would jump to whatever changed. */
const calm = () => near.hold(WAIT);

// ── the board ──
const COL = '[data-tour="opportunities.stageColumn"]', CARD = '[data-tour="opportunities.card"]', BOARD = '[data-tour="opportunities.board"]';
function board(p: Part): Up {
  const cols = () => all(COL), list = () => one(BOARD), named = (w: string) => S().pipelines.find((x) => x.id === p.from)?.stages.find((x) => x.name === w)?.id;
  /** So far to the side that this column stands whole at the right. */
  const upTo = (e: HTMLElement): number => { const b = list(); if (!b) return 0; const r = e.getBoundingClientRect(), q = b.getBoundingClientRect(), k = q.width / (b.offsetWidth || q.width || 1) || 1; return Math.max(b.scrollLeft, b.scrollLeft + (r.right - q.right) / k + 74); };
  const comes = (e: HTMLElement | undefined, c: Ctx) => { if (!e || e.hasAttribute('data-bwin')) return; const to = upTo(e), b = list(); if (b && to > b.scrollLeft) slide(b, to, 620, c.signal); const h = e.querySelector<HTMLElement>('header'); there(e); if (h) { unfold(h); glow(h, 180); writes(h.querySelector<HTMLElement>('p span') ?? undefined, 200); empty(h.querySelectorAll<HTMLElement>('p')[1]); } };
  return {
    opens() { const w = S().pipelines.find((x) => x.id === p.from); if (w && !w.paint) S().updatePipeline(w.id, { paint: 'tint' }); S().setBoard({ pipeline: p.from, words: '', table: false }); if (!SYS.wide && !S().sidebarCollapsed) S().toggleSidebar(); veil('board'); return '/opportunities'; },
    async begins(c) { calm(); const b = list(); if (b) b.scrollLeft = 0; writes(one('[data-tour="opportunities.pipelineSelector"] button span'), 900, 700); await c.wait(300); },
    async brings(c, i) { calm(); const id = named(p.words[i]), l = cols(); comes(l.find((e) => e.dataset.id === id) ?? l[i], c); },
    async ends(c) {
      calm(); for (const e of cols()) if (!e.hasAttribute('data-bwin')) { await c.wait(260); comes(e, c); } await c.wait(700);
      // the way back: every column gets what's in it
      const l = cols(), b = list(), back = b && b.scrollLeft > 8; if (back) slide(b, 0, 1500 + l.length * 90, c.signal); let at = 0;
      for (const e of back ? [...l].reverse() : l) { const cards = all(CARD, e); cards.forEach((x, i) => { there(x); rise(x, at + Math.min(i, 6) * 85); }); counts(e.querySelectorAll<HTMLElement>('header p')[1], Math.min(1100, 380 + cards.length * 90), at); at += cards.length ? 240 : 90; }
      await c.wait(at + 1300); bare();
    },
  };
}

// ── an automation ──
const GROUND = '[data-tour="automations.canvas"]', STEP = '[data-tour="automations.actionNode"]', START = '[data-tour="automations.triggerNode"]', LITTLE_ONES = '[data-tour="automations.addNodeButton"],[data-sign],[data-tour="automations.addTrigger"]';
const topOf = (e: HTMLElement): number => parseFloat(e.style.top || e.parentElement?.style.top || '0') || 0;
/** One box of it becomes real: the line comes down to it, it grows out of the line's end, its sign and its words. */
export function boxComes(e: HTMLElement, at = 0): void {
  there(e); grow(e, at, { x: 0.5, y: 0, from: 0.55 }); glow(e, at + 120); const icon = e.querySelector<HTMLElement>('svg')?.closest<HTMLElement>('span') ?? undefined; if (icon && icon !== e) grow(icon, at + 160, { from: 0.2, ms: 560 }); writes(e.querySelector<HTMLElement>('.truncate,.line-clamp-2') ?? undefined, at + 220);
}
/** Everything between these two heights: lines first, then what hangs on them, then the boxes. Gives back when the last one stands (ms). */
function between(from: number, to: number, gap: number): number {
  const g = one(GROUND); if (!g) return 0; const boxes = all(`${START},${STEP}`, g).filter((e) => !e.hasAttribute('data-bwin')).map((e) => ({ e, y: topOf(e) })).filter((x) => x.y >= from && x.y < to), rows = [...new Set(boxes.map((x) => x.y))].sort((a, b) => a - b); let at = 0;
  const hang = (y: number, when: number) => { g.querySelectorAll<SVGPathElement>('path[data-to]:not([data-bwin])').forEach((l) => { if (Number(l.dataset.to) <= y + 1) { there(l); draws(l, when, 240); } }); all(LITTLE_ONES, g).forEach((e) => { if (!e.hasAttribute('data-bwin') && topOf(e) <= y) { there(e); grow(e, when + 160, { from: 0.4, ms: 420 }); } }); };
  rows.forEach((y, i) => { at = i * gap; hang(y, at); boxes.filter((x) => x.y === y).forEach((x) => boxComes(x.e, at + (y ? 230 : 0))); }); if (to === Infinity) { hang(Infinity, at + gap); at += gap; } return at + 500;
}
function automation(p: Part): Up {
  const w = () => S().workflows.find((x) => x.id === p.from), way = () => { const x = w(); return x ? layOut(x) : undefined; };
  /** The steps he hears by name, by where they stand. */
  const named = (): number[] => { const x = w(), plan = way(); if (!x || !plan) return []; return linesOf(x, S()).flatMap((t, i) => (LITTLE.test(t) ? [] : [plan.boxes.find((b) => b.id === x.steps![i].id)?.y ?? 0])).slice(0, p.words.length); };
  const eye = (y: number, big: number) => { const b = way()?.boxes.filter((x) => x.kind !== 'add-trigger').sort((m, n) => Math.abs(m.y - y) - Math.abs(n.y - y))[0]; if (b) lookAt(b.id, big); };
  const start = () => { const g = one(GROUND), t = one(START, g); if (!t || t.hasAttribute('data-bwin')) return; eye(0, 1.35); between(0, 1, 0); };
  return {
    opens() { const x = w(); usePlay.setState({ eye: null, whole: null, flow: null }); if (x?.status === 'published') S().switchWorkflow(x.id, false); hush(); veil('auto'); return `/automations/workflow/${p.from}`; },
    async begins(c) { calm(); seeAll(p.from!, 0.4); writes(one(`[data-tour="automations.builder"] header button[data-id="${p.from}"] span`), 900, 700); await c.wait(3000); start(); await c.wait(900); },
    async brings(c, i) { calm(); start(); const ys = named(), y = ys[i]; if (y === undefined) return; const last = i >= ys.length - 1, g = one(GROUND), from = Math.max(1, ...all(`${STEP}[data-bwin]`, g).map((e) => topOf(e) + 1)); eye(y, 1.35); between(from, y + 1, 240); if (!last) return; /* what hangs behind the last name comes with it: ends() */ },
    async ends(c) {
      calm(); await c.wait(700); seeAll(p.from!, 0.4); await c.wait(500); const ms = between(1, Infinity, 210); await c.wait(ms + 500); bare(); hush();
      if (w()?.status !== 'published') { await c.press('automations.publishToggle'); if (w()?.status !== 'published') S().switchWorkflow(p.from!, true); hush(); } await c.wait(500); calm(); runs(p.from!); await c.wait(Math.min(5200, (way()?.bottom ?? 800) * FLOW + 700));
    },
  };
}
/** A light runs through it from the top to the end, and every box lights up when it gets there. */
export function runs(id: string): void { flowDown(id); const g = one(GROUND); all(`${START},${STEP}`, g).forEach((e) => glow(e, topOf(e) * FLOW + (e.matches(START) ? 0 : -60), '124 58 237', 900)); }

const HOW: Partial<Record<Part['kind'], (p: Part) => Up>> = { pipeline: board, automation };
/** How this part builds itself. Nothing: not on its page yet. */
export const upOf = (p: Part): Up | undefined => (p.from ? HOW[p.kind]?.(p) : undefined);
