/** "Custom metrics": a card of his own, out of any list of the system. It's kept as the question, never as the answer. */
import type { StoreState } from '@/store/useStore';
import { OUR_LISTS, source, show } from '@/parts/source';
import { useStore } from '@/store/useStore';
import { WIDGET_META, type WidgetKind } from './dashboardData';
import { by, metricOf, over, type Draw, type Metric, type X } from './gallery';

export interface Own { id: string; name: string; from: string; op: 'count' | 'sum' | 'avg'; field?: string; by?: string; draw: Draw }
const PREF = 'dashboard.custom';
export const ownMetrics = (s: Pick<StoreState, 'prefs'>): Own[] => { try { return JSON.parse(String(s.prefs.find((p) => p.id === PREF)?.value ?? '[]')) as Own[]; } catch { return []; } };
export const keepOwn = (l: Own[]) => useStore.getState().setPref(PREF, JSON.stringify(l));
/** What a metric can be made of: our lists and his own. */
export const listsFor = (s: StoreState): [string, string][] => [...OUR_LISTS, ...s.lists.map((l) => l.id)].flatMap((id): [string, string][] => { const x = source(s, id); return x?.rows.length ? [[id, x.many]] : []; });
export const fieldsOf = (s: StoreState, from: string, what: 'number' | 'choice') => (source(s, from)?.fields ?? []).filter((f) => (what === 'number' ? ['money', 'number', 'sum'].includes(f.type) : !['money', 'number', 'sum', 'date', 'picture', 'signature', 'file'].includes(f.type)));
export const ownMetric = (o: Own): Metric => ({ id: `own:${o.id}`, name: o.name, line: 'Made here', draw: o.draw, of: (x: X) => {
  const src = source(x.s, o.from), rows = src?.rows ?? [], f = src?.fields.find((q) => q.id === o.field), money = o.op !== 'count' && (f?.type === 'money' || (f?.type === 'sum' && !!src?.fields.some((q) => q.type === 'money' && (f as { sum?: string }).sum?.includes(`[${q.name}]`)))) ? 'money' as const : undefined, much = (r: (typeof rows)[number]) => (o.op === 'count' ? 1 : Number(r.get(o.field ?? '')) || 0);
  if (o.draw === 'number') { const t = rows.reduce((a, r) => a + much(r), 0); return { n: o.op === 'avg' ? t / (rows.length || 1) : t, as: money }; }
  if (o.draw === 'curve') { const d = src?.fields.find((q) => q.type === 'date'); return { line: over(x, rows, (r) => { const v = d && r.get(d.id); return v ? String(v) : undefined; }, much), as: money }; }
  const b = src?.fields.find((q) => q.id === o.by) ?? src?.fields[0], word = (r: (typeof rows)[number]) => (b ? show(x.s, b, r.get(b.id)) : '');
  if (o.draw === 'table') { const l = src?.fields.slice(0, 4) ?? []; return { heads: l.map((q) => q.name), rows: rows.slice(0, 30).map((r) => l.map((q) => show(x.s, q, r.get(q.id)))) }; }
  return { parts: by(rows, word, much), as: money, lying: o.draw === 'bars' };
} });
export const anyMetric = (id: string | undefined, s: Pick<StoreState, 'prefs' | 'lists'>): Metric | undefined => (id?.startsWith('own:') ? ownMetrics(s).filter((o) => `own:${o.id}` === id).map(ownMetric)[0] : metricOf(id, s.lists));

/** What stands over a card. */
export const titleOf = (w: { name?: string; metric?: string; kind: WidgetKind }, s: Pick<StoreState, 'prefs' | 'lists'> = useStore.getState()): string => w.name ?? anyMetric(w.metric, s)?.name ?? WIDGET_META[w.kind].title;
