/**
 * Lane DATA. How complicated his Kleegr has to be, out of the few answers he gives: how many people, how many places or jobs at once, what he runs it on, who has to see what.
 * A man alone gets little, on purpose. A company with many jobs, places and roles gets the records it really has, all of them hanging together, and one sentence why.
 * `openSized({ does: 'construction', people: 60, jobs: 14, runs: 'spreadsheets', said: '...' })`, or the order "business.size". What it says about each part goes on in `parts`, in the order that fits what bothers him.
 */
import type { DeepPart, Size } from '@/data/industries/kit';
import type { DashboardConfig } from '@/modules/dashboard/dashboardData';
import type { ID } from '@/types';
import { nowIndustry, openIndustry } from './industry';
import { useStore } from './useStore';

export interface Told { /** His trade, by key or in his words. Nothing: the one that's open. */ does?: string; name?: string; people?: number; /** Stores, offices, buildings. */ places?: number; /** Projects, orders or loans at once. */ jobs?: number; /** What he runs it on today. */ runs?: string; /** Who has to see what, or who says yes. */ sees?: string; /** Whatever else he said, what gets lost first of all. */ said?: string }
export interface SizedPart extends DeepPart { /** The page it stands on. */ page: string; /** The list, the board, the automation or the dashboard it is. */ from?: ID; /** Its columns, fields or steps, six at most. */ words: string[]; /** His own words it answers. */ because?: string }
export interface Sized { size: Size; /** One sentence: why it looks like this. */ why: string; /** One sentence: what isn't there, and why. */ left: string; parts: SizedPart[]; label: string }

/** Small: up to five people and one place. Big: many people, places or jobs. A number he didn't say counts for nothing. */
export function sizeOf(t: Told): Size {
  const p = t.people ?? 0, places = t.places ?? 0, jobs = t.jobs ?? 0;
  if (p >= 20 || places >= 3 || (jobs >= 8 && (!p || p > 5))) return 'big';
  return p && p <= 5 && places <= 1 ? 'small' : !p && places <= 1 && jobs && jobs <= 3 ? 'small' : 'middle';
}

const S = () => useStore.getState(), BOSS = 'dash_boss';
/** The page with the numbers for the boss: a dashboard of its own beside the usual one, every card out of his lists. */
function bossPage() {
  const x = nowIndustry(), s = S(); if (!x?.deep) return; const own = x.deep.boss.flatMap((m, i) => { const l = s.lists.find((y) => y.many === m.list), f = l?.fields.find((y) => y.name === m.field), by = m.by ? l?.fields.find((y) => y.name === m.by) : undefined; return l ? [{ id: `boss_${i}`, name: m.name, from: l.id, op: f ? 'sum' as const : 'count' as const, field: f?.id, by: by?.id, draw: by ? 'bars' as const : 'number' as const }] : []; });
  const page: DashboardConfig = { id: BOSS, name: 'For the boss', description: 'What they owe you, what you owe, and what you keep.', widgets: own.map((o) => ({ id: `w_${o.id}`, kind: 'metric', span: o.draw === 'number' ? 6 : 12, metric: `own:${o.id}`, name: o.name })) };
  const old = JSON.parse(String(s.prefs.find((p) => p.id === 'dashboard.custom')?.value ?? '[]')) as { id: string }[];
  s.setPref('dashboard.custom', JSON.stringify([...old.filter((o) => !o.id.startsWith('boss_')), ...own])); useStore.setState((y) => ({ dashboards: [...y.dashboards.filter((d) => d.id !== BOSS), page] }));
}
/** What stands there now, part by part, the ones that answer what he said first. */
export function partsNow(said = ''): SizedPart[] {
  const x = nowIndustry(), s = S(); if (!x?.deep) return [];
  const l = x.deep.parts.flatMap((p): SizedPart[] => {
    if (p.kind === 'object') { const l0 = s.lists.find((y) => y.many === p.name); return l0 ? [{ ...p, page: `/lists/${l0.id}`, from: l0.id, words: l0.fields.map((f) => f.name).slice(0, 6) }] : []; }
    if (p.kind === 'pipeline') { const b = s.pipelines.find((y) => y.name === p.name); return b ? [{ ...p, page: '/opportunities', from: b.id, words: [...b.stages].sort((a, c) => a.order - c.order).map((y) => y.name).slice(0, 6) }] : []; }
    if (p.kind === 'automation') { const w = s.workflows.find((y) => y.name === p.name); return w ? [{ ...p, page: `/automations?open=${w.id}`, from: w.id, words: (w.steps ?? []).map((y) => y.label ?? y.kind).slice(0, 6) }] : []; }
    if (p.kind === 'people') return [{ ...p, page: '/settings/staff', words: [...new Set(s.users.filter((u) => !u.isCurrentUser).map((u) => (u.title ?? '').split(',')[0]))].slice(0, 6) }];
    return [{ ...p, page: '/', from: BOSS, words: x.deep!.boss.map((m) => m.name).slice(0, 6) }];
  });
  const lines = said.split(/(?<=[.!?])\s+| \/ /).map((w) => w.trim()).filter(Boolean), hit = (p: SizedPart) => lines.findIndex((w) => p.hears?.test(w));
  return l.map((p, i) => ({ p, i, at: hit(p) })).sort((a, b) => Number(b.at >= 0) - Number(a.at >= 0) || a.i - b.i).map(({ p, at }) => (at >= 0 ? { ...p, because: lines[at] } : p));
}

/** His Kleegr as big as he is. Nothing of the business before stays, only the name he gave. */
export function openSized(t: Told): Sized | undefined {
  const s = S(), size = sizeOf(t), now = nowIndustry(), given = { ...(t.name ? { name: t.name } : now && s.account.name && !t.does ? { name: s.account.name } : {}) }, x = openIndustry(t.does || now?.key || '', given, size, size === 'big' ? t.places : undefined);
  if (!x) { if (!now) return undefined; useStore.setState((y) => ({ plan: { ...y.plan, told: { ...y.plan.told, people: t.people, jobs: t.jobs } } })); /* made out of his own words a minute ago: it stands there, and only what he said about it is new */ return { size, why: 'Every job gets a name on it and stands on one board, so nobody has to ask where it is.', left: 'Everything else is there the day you need it, and until then it\'s not in your way.', parts: partsNow([t.said, t.runs, t.sees].filter(Boolean).join('. ')), label: now.label }; }
  if (x.deep) { bossPage(); useStore.setState((y) => ({ plan: { ...y.plan, told: { ...y.plan.told, people: t.people, jobs: t.jobs } } })); }
  const why = x.deep ? x.deep.why(t) : size === 'small' ? 'It\'s you and a few people, so it stays small: your customers, your day, your bills. Nothing you\'d never open.' : 'Every job gets a name on it and stands on one board, so nobody has to ask where it is.';
  return { size, why, left: x.deep?.left ?? 'Everything else is there the day you need it, and until then it\'s not in your way.', parts: partsNow([t.said, t.runs, t.sees].filter(Boolean).join('. ')), label: x.label };
}
