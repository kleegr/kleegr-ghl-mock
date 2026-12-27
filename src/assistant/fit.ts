/**
 * Lane 12. A business nobody prepared gets written while the talk goes on. It stands there from the first second, out of his own words (data/industries/made/now.ts,
 * madeFrom); here the AI makes it true: first what his stories need, then everybody around it. Nothing he sees or did jumps away: a story that runs keeps its
 * people and what they wrote, and nothing changes in the middle of a piece.
 */
import { isMade } from '@/store/base';
import { planOf } from '@/data/industries';
import { castOf, full } from '@/data/industries/made/build';
import { madeOf, putMade, type Made } from '@/data/industries/made/now';
import { read, whole, type Half } from '@/data/industries/made/pack';
import type { Want } from '@/data/industries/troubles';
import { hisWay } from '@/store/industry';
import { useStore } from '@/store/useStore';
import { ask, Brain } from './brain';
import { clean, story, world } from './mind';

const S = useStore.getState, tidy = (t: string) => clean(t, 200).replace(/Shabbat/g, 'Shabbos').replace(/shabbat/g, 'shabbos').replace(/\s*%/g, ' percent');
/** `open`: nothing else is changing his things right now (talk.ts). `busy`: a piece of a story is on its way (visit/index.ts). */
export const gate = { open: () => true as boolean, busy: () => false as boolean };
let running: { key: string; ctl: AbortController } | null = null;
export const stopFit = () => { running?.ctl.abort(); running = null; };

const ready: Record<Want, (h: Half) => boolean> = { more: (h) => !!(h.quiet && h.steps && h.waits && h.one), paid: (h) => !!(h.owes && h.claim), less: (h) => !!(h.mess && h.stands && (h.rows?.length ?? 0) > 5 && h.acts?.length) };
/** The better version takes the place of the one before. Before he did anything all of it is new; after that only what he didn't touch, and the people of a story keep what was said and paid. */
export function grow(x: Made, half: Half, name = '') {
  putMade({ ...whole({ ...half, ...(name ? { name } : {}) }, x.said), lines: half.lines }, x.key, x.said); const was = S(); if (was.plan.kit !== x.key) return; if (hisWay.opens(x.key)) { hisWay.again(); return; } const plan = { ...planOf(x.industry), ...(name ? { name } : {}) };
  const did = was.messages.some((m) => isMade(m.id)) || was.invoices.some((v) => isMade(v.id)) || was.contacts.some((c) => isMade(c.id)) || was.opportunities.some((o) => isMade(o.id));
  if (!did) { was.fitBusiness(plan, { anew: true }); useStore.setState({ visitor: was.visitor }); return; }
  const who = new Set(Object.values(castOf(x.pack)).map(full)), ids = new Set(was.contacts.filter((c) => who.has(`${c.firstName} ${c.lastName}`)).map((c) => c.id)); was.fitBusiness(plan, {});
  const now = S() as unknown as Record<string, unknown[]>, old = was as unknown as Record<string, unknown[]>, keep = (k: string) => { const l = (old[k] as { id: string; contactId?: string }[]).filter((y) => y.contactId && ids.has(y.contactId)), mine = new Set(l.map((y) => y.id)); return [...l, ...(now[k] as { id: string; contactId?: string }[]).filter((y) => !mine.has(y.id) && !(y.contactId && ids.has(y.contactId)))]; };
  const steps = new Set(S().pipelines.flatMap((p) => p.stages.map((s) => s.id))); useStore.setState({ invoices: keep('invoices'), estimates: keep('estimates'), papers: keep('papers'), opportunities: (keep('opportunities') as unknown as { stageId: string }[]).filter((o) => steps.has(o.stageId)) } as unknown as Partial<ReturnType<typeof S>>);
}

export interface FitOptions { name?: string; notes?: string[]; onDone?: (ok: boolean) => void }
/** Runs beside the talk, never waited for. Asked again for the same business while it's at it, nothing happens. */
export function fit(x: Made, o: FitOptions = {}): void {
  if (x.done || !Brain.ready()) { o.onDone?.(x.done); return; } if (running?.key === x.key) return; stopFit();
  const ctl = new AbortController(), me = (running = { key: x.key, ctl }), f = { biz: o.name ?? '', does: x.said, notes: o.notes ?? [] }, has: Record<Want, boolean> = { more: false, paid: false, less: false }, waits: { want: Want; go: () => void }[] = [];
  let first = '', rest = '', second: Promise<void> | undefined, shown = 0, over = false;
  const all = (done: boolean): Half => { const a = read(first, done, tidy), b = read(rest, done, tidy); return { ...b, ...a, lines: `${first}\n${rest}` }; }, call = () => { for (const w of waits.splice(0)) if (over || has[w.want]) w.go(); else waits.push(w); };
  x.soon = (want = 'less') => (over || has[want] ? Promise.resolve() : new Promise<void>((go) => { waits.push({ want, go }); }));
  const free = async () => { while (!ctl.signal.aborted && (!gate.open() || gate.busy())) await new Promise((r) => setTimeout(r, 60)); return !ctl.signal.aborted; };
  const put = async (h: Half) => { const n = ++shown; if (!(await free()) || n !== shown) return; grow(x, h, o.name); call(); };
  const opts = { kind: 'office' as const, signal: ctl.signal, first: 15000, all: 45000 };
  const look = (done = false) => { const h = all(done); let more = false; for (const w of ['more', 'paid', 'less'] as Want[]) if (!has[w] && ready[w](h)) has[w] = more = true; if (more && has.more && has.paid) void put(h); if (!second && h.prices && h.prices.length > 3 && h.quiet) second = ask(world(f, first.split('\n').filter((l) => /^\W*(KIND|TRADE|NAME|WORK|STEP|PRICE)/i.test(l)).join('\n')), { ...opts, onText: (t) => { rest = t; } }).then((r) => { rest = r.text; }).catch(() => undefined); };
  const go = (again: boolean): Promise<void> => ask(story({ ...f, again }), { ...opts, onText: (t) => { first = t; look(); } }).then(async (r) => { first = r.text; look(true); if (!(has.more && has.paid && has.less) && !again && !ctl.signal.aborted) return go(true); });
  go(false).then(() => second).then(async () => { if (ctl.signal.aborted) return; over = true; await put(all(true)); x.done = has.more && has.paid && has.less; o.onDone?.(true); }).catch(() => { over = true; call(); if (!ctl.signal.aborted) o.onDone?.(false); }).finally(() => { if (running === me) running = null; x.soon = undefined; });
}
/** The one that's open, when it isn't written to the end: it goes on. */
export const goOnFitting = (key: string, name = '') => { const x = madeOf(key); if (x && !x.done) fit(x, { name }); };
