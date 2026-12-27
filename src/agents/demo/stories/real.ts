/**
 * WHAT GETS BUILT FOR HIS HEADACHE, on his real pages: a rule that didn't stand there before, a page with exactly the columns he misses, or one of the things Kleegr can do (tools/features.ts). Every one of them builds itself in front
 * of him in a few seconds, stays in his Kleegr afterwards, and counts only when it really stands.
 */
import { all, bare, nth, rise } from '@/acts/build/raise';
import { upOf } from '@/acts/build/up';
import type { Part } from '@/assistant/plan';
import type { Ctx } from '@/director/types';
import { linesOf } from '@/modules/automations/words';
import { useStore } from '@/store/useStore';
import type { ID, OwnList } from '@/types';
import type { Hands, PlanScene } from '../../index';
import { small } from '../../small';
import { quietly } from '@/acts/tour/her';
import { at, calm, lights, S, saying, stands } from '../stage';

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
const ctxOf = (h: Hands, quick: number): Ctx => ({ trade: h.notes.trade, knows: {}, voice: false, again: h.again, store: S, keep: {}, signal: h.signal, go: (p) => h.go(p), point: async () => true, press: async () => true, type: async () => true, run: async () => ({ ok: true, did: '' }), say: async () => undefined, wait: (ms) => h.wait(Math.round(ms * quick)) });
/** A page builds itself (acts/build/up.ts), and all of it stands there when somebody cuts in. */
async function builds(h: Hands, p: Pick<Part, 'kind' | 'name' | 'words' | 'page' | 'from'>, pace: number, quick: number): Promise<void> {
  const how = upOf({ id: p.from ?? p.kind, say: '', ...p }); if (!how) { await h.go(p.page); return; } const x = ctxOf(h, quick), to = how.opens(x), its = nth(), stop = () => bare(its); h.signal.addEventListener('abort', stop, { once: true });
  try { await h.go(to); const first = how.begins(x); first.catch(() => undefined); await h.wait(300); if (!h.again) for (let i = 0; i < Math.min(5, p.words.length); i++) { await how.brings(x, i); await h.wait(pace); } await how.ends(x); await first; } finally { h.signal.removeEventListener('abort', stop); bare(its); how.settles?.(); }
}
const scene = (id: string, page: string, what: string, say: string, secs: number, f: (h: Hands) => Promise<string>): PlanScene => ({ id, page, what, say, why: '', need: '', secs, do: f });

/** A rule. `has`: his Kleegr has one like it already, then it's that one. */
export function rule(say: string, r: { name: string; when: string; steps: string[] | string; has?: RegExp }): Real {
  const its = () => S().workflows.find((w) => same(w.name, r.name)) ?? (r.has ? S().workflows.find((w) => w.status === 'published' && r.has!.test(w.name)) : undefined);
  return { as: 'rule', ...scene('rule', '/automations', `the rule "${r.name}" builds itself`, say, 7, async (h) => {
    calm(); const w = its() ?? S().addWorkflow({ name: r.name, when: r.when, steps: r.steps, on: true }); small.add('/automations?tab=workflows'); small.shows(w.id); await builds(h, { kind: 'automation', name: w.name, words: linesOf(w, S()).slice(0, 5), page: `/automations/workflow/${w.id}`, from: w.id }, 300, 0.36); await h.wait(1500); return its()?.status === 'published' ? `"${w.name}" is switched on.` : ''; }) };
}
export type Col = [name: string, type: 'text' | 'money' | 'number' | 'date' | 'customer' | 'choice' | 'yesno'];
/** A scene on his real pages, and how the page stands: for the count of what looks alike (scripts/check-look.mjs). */ export interface Real extends PlanScene { as?: string; /** What one reads in it, in words, for whoever writes its sentence (writes.ts). */ shows?: string }
/** How a page of his stands there: lines, cards in rows, a calendar, a chart, things to tick (Chaim, Dec 27, 4:56 PM: "I want our system to look different for everyone else. The screen is always the same"). */
export type As = 'table' | 'board' | 'days' | 'chart' | 'check';
export interface Its { name: string; one: string; icon?: string; cols: Col[]; rows: (string | number | boolean)[][]; lit?: number; /** Lines, when nothing's said. */ as?: As; /** What the bars count, by its name. */ bars?: string }
/** How each page of his was made, by its name: what comes back to it later stands the same way. */ const stood_ = new Map<string, As>();
const VIEW: Record<Exclude<As, 'table'>, string> = { board: 'Board', days: 'Calendar', chart: 'Chart', check: 'Checklist' };
export const listed = (name: string): OwnList | undefined => S().lists.find((l) => same(l.many, name));
/** The page of a list, standing the way it was made. */ export const pathOf = (l: OwnList): string => { const v = [...S().made].reverse().find((m) => m.place === `view:${l.id}`); return `/lists/${l.id}${v ? `?view=${v.id}` : ''}`; };
/** A yes or no that only the page to tick off shows. */ export const TICK = 'Settled';
/** It's in his Kleegr, without anybody seeing how it came. */ export const put = (p: Its): OwnList | undefined => { if (!listed(p.name)) makes(p); return listed(p.name); };
/** Which column the cards stand by, what the bars count, which day the calendar goes by. */
export const partOf = (l: OwnList, as: Exclude<As, 'table'>, bars?: string) => { const f = l.fields, by = [...f].reverse().find((x) => x.type === 'choice') ?? f[f.length - 1], sum = f.find((x) => x.name === bars) ?? f.find((x) => x.type === 'money') ?? f.find((x) => x.type === 'number'); return { kind: as, from: l.id, ...(as === 'board' ? { by: by.id } : as === 'chart' ? { by: sum ? f[0].id : by.id, sum: sum?.id } : as === 'days' ? { day: f.find((x) => x.type === 'date')?.id } : {}) } as const; };
/** Cards, days, bars and ticks come up one after the other. */
const PIECES = '[data-tour="lists.page"] :is([data-id].shadow-card, button[data-id], li)';
/** A page of its own with these columns, five at most, and what stands in it. `lit`: the line that's meant. */
export function page(say: string, p: Its): Real {
  const its = (): OwnList | undefined => listed(p.name); stood_.set(p.name.toLowerCase(), p.as ?? 'table');
  const lines = p.rows.slice(0, 5).map((r, i) => `${i === p.lit ? 'the one that\u2019s meant: ' : ''}${r.map((v) => (/^\d{4}-\d\d-\d\dT/.test(String(v)) ? new Date(String(v)).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : v === true ? 'yes' : v === false ? 'not yet' : v)).join(', ')}`).join('; ');
  return { as: p.as ?? 'table', shows: `${p.cols.map(([c]) => c).join(', ')}: ${lines}`, ...scene('page', '/lists', `the page "${p.name}" builds itself`, say, 6, async (h) => {
    calm(); if (!its()) makes(p); const l = its(); if (!l) return ''; small.add(`/lists/${l.id}`);
    if (p.as && p.as !== 'table') { await h.go(pathOf(l)); await stands(h, () => all(PIECES).length > 0); if (!h.again) all(PIECES).slice(0, 24).forEach((e, i) => rise(e, 60 + i * 70)); await h.wait(1500); if (p.lit !== undefined) { await lights(h, l.rows[p.lit]?.id, { ms: 1900 }); await h.wait(1500); } return `"${l.many}" stands there with ${l.rows.length} lines.`; } await builds(h, { kind: 'object', name: l.many, words: l.fields.map((f) => f.name), page: `/lists/${l.id}`, from: l.id }, 200, 0.7); if (p.lit !== undefined) { await lights(h, l.rows[p.lit]?.id, { ms: 1900 }); await h.wait(1500); } return `"${l.many}" stands there with ${l.rows.length} lines.`; }) };
}
/** A big company comes with a dozen pages of its own, and this one still goes in. */
let made_ = 0; function makes(p: Its): void {
  const id = (w: string) => `${w}_plan_${S().visitor}_${Date.now().toString(36)}${++made_}`, fields = p.cols.map(([name, type]) => ({ id: id('lf'), name, type, ...(name === TICK ? { tick: true as const } : {}), ...(type === 'choice' ? { options: [...new Set(p.rows.map((r) => String(r[p.cols.findIndex((c) => c[0] === name)])))] } : {}) })), now = new Date().toISOString();
  const l = { id: id('list'), one: p.one, many: p.name, icon: p.icon ?? 'table', fields, rows: p.rows.map((r) => ({ id: id('lr'), createdAt: now, values: Object.fromEntries(fields.map((f, i) => [f.id, r[i] ?? ''])) })), createdAt: now } as OwnList; quietly(() => useStore.setState((s) => ({ lists: [...s.lists, l] }))); if (p.as && p.as !== 'table') S().addMade({ ...partOf(l, p.as, p.bars), name: VIEW[p.as], place: `view:${l.id}` });
}
/** One of the things Kleegr can do, on its own page, with one of his customers (tools/features.ts, `feature.show`). `ms`: so long he looks at it. */
export const thing = (what: string, say: string, ms = 5200): PlanScene => scene(what, '', `Kleegr shows it: ${what}`, say, Math.round(ms / 1000) + 2, async (h) => { calm(); const r = await h.run('feature.show', { what }); if (!r.ok) return ''; await h.wait(ms); return r.did || 'It stands there.'; });
/** His main board, with every one of them on it. */
export const board = (say: string): PlanScene => scene('board', '/opportunities', 'his main board builds itself', say, 6, async (h) => { const b = S().pipelines[0]; if (!b) return ''; calm(); small.add('/opportunities'); small.shows(b.id); await builds(h, { kind: 'pipeline', name: b.name, words: b.stages.map((x) => x.name), page: '/opportunities', from: b.id }, 260, 0.7); await stands(h, () => all('[data-tour="opportunities.card"]').length > 0); return `Every one stands on "${b.name}".`; });
/** A line of a page he has. */
export const line = (list: string, which: () => ID | undefined, say: string): PlanScene => scene('after', '/lists', `one line of "${list}"`, say, 5, async (h) => { const row = which(), l = S().lists.find((x) => x.many === list); if (!l) return ''; calm(); small.add(`/lists/${l.id}`); await h.go(`/lists/${l.id}`); await h.wait(500); if (row && !(await lights(h, row, { ms: 1900 }))) return ''; await h.wait(2300); return !row || (await stands(h, () => at(row), 300)) ? `It stands in "${list}".` : ''; });
/** The same page again, afterwards: what his people pressed stands there already. `set`: line, and what's new in it. */
export const after = (say: string, name: string, set: { row: number; now: Record<string, string | number | boolean> }[]): Real => ({ as: stood_.get(name.toLowerCase()) ?? 'table', shows: `now: ${set.map((x) => Object.entries(x.now).map(([k, v]) => `${k} ${v}`).join(', ')).join('; ')}`, ...scene('after', '/lists', `on "${name}" it stands already`, say, 5, async (h) => {
  const its = () => S().lists.find((x) => same(x.many, name)), l = its(); if (!l) return ''; calm(); await h.go(pathOf(l)); await stands(h, () => at(l.rows[set[0].row]?.id)); await h.wait(420);
  for (const x of set) { const r = l.rows[x.row]; if (!r) continue; S().updateRow(l.id, r.id, Object.fromEntries(Object.entries(x.now).map(([k, v]) => [l.fields.find((f) => f.name === k)?.id ?? k, v]))); await h.wait(60); if (!(await lights(h, r.id, { ms: 2100 }))) return ''; await h.wait(set.length > 1 ? 420 : 200); } await h.wait(2000); return `It stands on "${l.many}".`; }) });
/** His card on the board, one step further. `to`: the step it goes to, else the next one. Nothing to move: where it stands now. */
export const moves = (say: string, which: () => ID | undefined, to?: RegExp): PlanScene => scene('after', '/opportunities', 'the card goes one step further', say, 5, async (h) => {
  const opp = which(), o = S().opportunities.find((x) => x.id === opp) ?? S().opportunities.find((x) => x.status === 'open' && x.pipelineId === S().pipelines[0]?.id), b = S().pipelines.find((x) => x.id === o?.pipelineId); if (!o || !b) return ''; calm(); small.add('/opportunities'); small.shows(b.id); S().setBoard({ pipeline: b.id, words: '', table: false }); await h.go('/opportunities'); await h.wait(450); if (!(await lights(h, o.id))) return ''; await h.wait(700);
  const l = [...b.stages].sort((x, y) => x.order - y.order), i = l.findIndex((x) => x.id === o.stageId), n = to && (l.find((x, j) => j > i && to.test(x.name)) ?? l[Math.min(l.length - 1, i + 1)]); if (n && n.id !== o.stageId && !h.again) { S().moveOpportunity(o.id, n.id); await h.wait(60); await lights(h, o.id, { fresh: true }); } await h.wait(1900); return n ? `The card stands at "${n.name}".` : 'The card stands on the board.'; });
/** A line of one of Kleegr's own pages, by the words in it. */
export const stood = (say: string, page: string, words: () => string | undefined): PlanScene => scene('after', page.split('?')[0], 'it stands on his own page', say, 5, async (h) => { const w = words(); if (!w) return ''; calm(); small.add(page); await h.go(page); const f = () => { const e = saying(w); return (e?.closest('tr,[data-id]') as HTMLElement | null) ?? e; }; if (!(await stands(h, f))) return ''; await h.wait(400); if (!(await lights(h, f, { ms: 2100 }))) return ''; await h.wait(2100); return 'It stands there.'; });
