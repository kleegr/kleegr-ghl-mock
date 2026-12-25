/** What the list of workflows can be asked for: "Advanced filters", and a smart list keeps the same rules. All rules of a list have to fit. */
import { TRIGGERS } from '@/data/rules';
import type { Workflow } from '@/types';

export interface FlowRule { field: string; op: string; value: string[] }
const groups = (w: Workflow) => (w.triggers ?? []).map((t) => TRIGGERS.find((x) => x.kind === t.kind)?.group ?? ''), day = (x?: string) => (x ? x.slice(0, 10) : '');
const PICK: [string, string][] = [['is', 'Is any of'], ['not', 'Is none of']], DAY: [string, string][] = [['after', 'After date'], ['before', 'Before date']];
export const FLOW_FIELDS: { id: string; name: string; asks: 'pick' | 'day' | 'words'; ops: [string, string][]; options?: (l: Workflow[]) => [string, string][] }[] = [
  { id: 'status', name: 'Status', asks: 'pick', ops: PICK, options: () => [['published', 'Published'], ['draft', 'Draft']] },
  { id: 'name', name: 'Name', asks: 'words', ops: [['has', 'Contains'], ['hasnt', 'Does not contain']] },
  { id: 'trigger', name: 'What starts it', asks: 'pick', ops: PICK, options: (l) => [...new Set(l.flatMap(groups))].filter(Boolean).map((g) => [g, g]) },
  { id: 'updated', name: 'Last updated', asks: 'day', ops: DAY },
  { id: 'created', name: 'Created on', asks: 'day', ops: DAY },
];
export const whole = (l: FlowRule[]) => l.filter((r) => r.field && r.op && r.value.some((v) => v.trim()));
export const flowFits = (w: Workflow, l: FlowRule[]) => whole(l).every((r) => {
  const v = r.value[0] ?? '';
  if (r.field === 'name') return w.name.toLowerCase().includes(v.trim().toLowerCase()) === (r.op === 'has');
  if (r.field === 'updated' || r.field === 'created') { const at = day(r.field === 'updated' ? w.lastUpdatedAt : w.createdAt ?? w.lastUpdatedAt); return !!at && (r.op === 'after' ? at >= v : at < v); }
  const has = r.field === 'status' ? r.value.includes(w.status) : groups(w).some((g) => r.value.includes(g)); return r.op === 'not' ? !has : has;
});
/** The one word an older list carries, as a rule: "published", "draft" or what starts it. */
export const ruleOf = (group: string): FlowRule[] => (group ? [{ field: ['published', 'draft'].includes(group) ? 'status' : 'trigger', op: 'is', value: [group] }] : []);
