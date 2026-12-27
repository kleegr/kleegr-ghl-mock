/**
 * WHAT GETS BUILT FOR HIS HEADACHE, on his real pages: a rule that didn't stand there before, a page with exactly the columns he misses, or one of the things Kleegr can do (tools/features.ts). Every one of them builds itself in front
 * of him in a few seconds, stays in his Kleegr afterwards, and counts only when it really stands.
 */
import { all, bare, nth } from '@/acts/build/raise';
import { upOf } from '@/acts/build/up';
import type { Part } from '@/assistant/plan';
import type { Ctx } from '@/director/types';
import { linesOf } from '@/modules/automations/words';
import { useStore } from '@/store/useStore';
import type { ID, OwnList } from '@/types';
import type { Hands, PlanScene } from '../../index';
import { small } from '../../small';
import { at, calm, lights, S, stands } from '../stage';

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
const ctxOf = (h: Hands, quick: number): Ctx => ({ trade: h.notes.trade, knows: {}, voice: false, again: h.again, store: S, keep: {}, signal: h.signal, go: (p) => h.go(p), point: async () => true, press: async () => true, type: async () => true, run: async () => ({ ok: true, did: '' }), say: async () => undefined, wait: (ms) => h.wait(Math.round(ms * quick)) });
/** A page builds itself (acts/build/up.ts), and all of it stands there when somebody cuts in. */
async function builds(h: Hands, p: Pick<Part, 'kind' | 'name' | 'words' | 'page' | 'from'>, pace: number, quick: number): Promise<void> {
  const how = upOf({ id: p.from ?? p.kind, say: '', ...p }); if (!how) { await h.go(p.page); return; } const x = ctxOf(h, quick), to = how.opens(x), its = nth(), stop = () => bare(its); h.signal.addEventListener('abort', stop, { once: true });
  try { await h.go(to); const first = how.begins(x); first.catch(() => undefined); await h.wait(300); if (!h.again) for (let i = 0; i < Math.min(5, p.words.length); i++) { await how.brings(x, i); await h.wait(pace); } await how.ends(x); await first; } finally { h.signal.removeEventListener('abort', stop); bare(its); how.settles?.(); }
}
const scene = (id: string, page: string, what: string, say: string, secs: number, f: (h: Hands) => Promise<string>): PlanScene => ({ id, page, what, say, why: '', need: '', secs, do: f });

/** A rule. `has`: his Kleegr has one like it already, then it's that one. */
export function rule(say: string, r: { name: string; when: string; steps: string[]; has?: RegExp }): PlanScene {
  const its = () => S().workflows.find((w) => same(w.name, r.name)) ?? (r.has ? S().workflows.find((w) => w.status === 'published' && r.has!.test(w.name)) : undefined);
  return scene('rule', '/automations', `the rule "${r.name}" builds itself`, say, 7, async (h) => {
    calm(); const w = its() ?? S().addWorkflow({ name: r.name, when: r.when, steps: r.steps, on: true }); small.add('/automations?tab=workflows'); small.shows(w.id); await builds(h, { kind: 'automation', name: w.name, words: linesOf(w, S()).slice(0, 5), page: `/automations/workflow/${w.id}`, from: w.id }, 300, 0.36); await h.wait(500); return its()?.status === 'published' ? `"${w.name}" is switched on.` : ''; });
}
export type Col = [name: string, type: 'text' | 'money' | 'number' | 'date' | 'customer' | 'choice'];
/** A page of its own with these columns, five at most, and what stands in it. `lit`: the line that's meant. */
export function page(say: string, p: { name: string; one: string; icon?: string; cols: Col[]; rows: (string | number)[][]; lit?: number }): PlanScene {
  const its = (): OwnList | undefined => S().lists.find((l) => same(l.many, p.name));
  return scene('page', '/lists', `the page "${p.name}" builds itself`, say, 6, async (h) => {
    calm(); if (!its()) makes(p); const l = its(); if (!l) return ''; small.add(`/lists/${l.id}`); await builds(h, { kind: 'object', name: l.many, words: l.fields.map((f) => f.name), page: `/lists/${l.id}`, from: l.id }, 200, 0.7); if (p.lit !== undefined) { await lights(h, l.rows[p.lit]?.id, { ms: 1900 }); await h.wait(1500); } return `"${l.many}" stands there with ${l.rows.length} lines.`; });
}
/** A big company comes with a dozen pages of its own, and this one still goes in. */
function makes(p: { name: string; one: string; icon?: string; cols: Col[]; rows: (string | number)[][] }): void {
  const id = (() => { let n = 0; return (w: string) => `${w}_plan_${S().visitor}_${Date.now().toString(36)}${++n}`; })(), fields = p.cols.map(([name, type]) => ({ id: id('lf'), name, type, ...(type === 'choice' ? { options: [...new Set(p.rows.map((r) => String(r[p.cols.findIndex((c) => c[0] === name)])))] } : {}) })), now = new Date().toISOString();
  const l = { id: id('list'), one: p.one, many: p.name, icon: p.icon ?? 'table', fields, rows: p.rows.map((r) => ({ id: id('lr'), createdAt: now, values: Object.fromEntries(fields.map((f, i) => [f.id, r[i] ?? ''])) })), createdAt: now } as OwnList; useStore.setState((s) => ({ lists: [...s.lists, l] }));
}
/** One of the things Kleegr can do, on its own page, with one of his customers (tools/features.ts, `feature.show`). `ms`: so long he looks at it. */
export const thing = (what: string, say: string, ms = 5200): PlanScene => scene(what, '', `Kleegr shows it: ${what}`, say, Math.round(ms / 1000) + 2, async (h) => { calm(); const r = await h.run('feature.show', { what }); if (!r.ok) return ''; await h.wait(ms); return r.did || 'It stands there.'; });
/** His main board, with every one of them on it. */
export const board = (say: string): PlanScene => scene('board', '/opportunities', 'his main board builds itself', say, 6, async (h) => { const b = S().pipelines[0]; if (!b) return ''; calm(); small.add('/opportunities'); small.shows(b.id); await builds(h, { kind: 'pipeline', name: b.name, words: b.stages.map((x) => x.name), page: '/opportunities', from: b.id }, 260, 0.7); await stands(h, () => all('[data-tour="opportunities.card"]').length > 0); return `Every one stands on "${b.name}".`; });
/** A line of a page he has. */
export const line = (list: string, row: ID | undefined, say: string): PlanScene => scene('line', '/lists', `one line of "${list}"`, say, 5, async (h) => { const l = S().lists.find((x) => x.many === list); if (!l) return ''; calm(); small.add(`/lists/${l.id}`); await h.go(`/lists/${l.id}`); await h.wait(500); if (row && !(await lights(h, row, { ms: 1900 }))) return ''; await h.wait(2300); return at(row) || !row ? `It stands in "${list}".` : ''; });
