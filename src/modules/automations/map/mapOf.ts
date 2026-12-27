/** What stands on "Workflow Maps": every workflow, what starts it, what it changes, and where each one stands on the ground. */
import { CalendarDays, FileText, Globe, Inbox, KanbanSquare, ListChecks, Phone, Receipt, Star, Tag, UserPlus, Workflow as FlowIcon, Wrench, type LucideIcon } from 'lucide-react';
import { allSteps } from '@/data/rules';
import type { ID, Step, Trigger, Workflow } from '@/types';
import type { Kept } from '../kept';
import { triggerKind } from '../words';

export type Kind = 'flow' | 'tag' | 'form' | 'calendar' | 'pipeline' | 'phone' | 'inbox' | 'money' | 'review' | 'job' | 'date' | 'contact' | 'task';
/** How it looks: its name one and many, the sign, the colour on top and of the body. */
export const KINDS: Record<Kind, { one: string; many: string; icon: LucideIcon; top: string; body: string }> = {
  flow: { one: 'Workflow', many: 'Workflows', icon: FlowIcon, top: '#2563eb', body: '#1e40af' }, tag: { one: 'Tag', many: 'Tags', icon: Tag, top: '#a855f7', body: '#7e22ce' }, form: { one: 'Form', many: 'Forms', icon: FileText, top: '#14b8a6', body: '#0f766e' }, calendar: { one: 'Calendar', many: 'Calendars', icon: CalendarDays, top: '#0ea5e9', body: '#0369a1' },
  pipeline: { one: 'Pipeline', many: 'Pipelines', icon: KanbanSquare, top: '#f59e0b', body: '#b45309' }, phone: { one: 'Phone', many: 'Phone', icon: Phone, top: '#f97316', body: '#c2410c' }, inbox: { one: 'Conversations', many: 'Conversations', icon: Inbox, top: '#06b6d4', body: '#0e7490' }, money: { one: 'Payments', many: 'Payments', icon: Receipt, top: '#84cc16', body: '#4d7c0f' },
  review: { one: 'Reputation', many: 'Reputation', icon: Star, top: '#eab308', body: '#a16207' }, job: { one: 'Jobs', many: 'Jobs', icon: Wrench, top: '#22c55e', body: '#15803d' }, date: { one: 'Date', many: 'Dates', icon: Globe, top: '#64748b', body: '#334155' }, contact: { one: 'Contacts', many: 'Contacts', icon: UserPlus, top: '#34d399', body: '#047857' }, task: { one: 'Tasks', many: 'Tasks', icon: ListChecks, top: '#6366f1', body: '#3730a3' },
};
export interface Node { id: string; name: string; kind: Kind; x: number; y: number }
/** What hangs on what, and by which triggers and actions. */
export interface Tie { from: string; to: string; how: 'trigger' | 'action'; words: string[] }
export interface Field { name: string; x: number; y: number; w: number; h: number }
export interface WorkMap { nodes: Node[]; ties: Tie[]; fields: Field[] }

type Thing = Omit<Node, 'x' | 'y'>;
const thing = (kind: Kind, name: string): Thing => ({ id: `${kind}:${name.toLowerCase()}`, name, kind });
const startOf = (t: Trigger): Thing => {
  const k = t.kind;
  return /^appointment|^calendar/.test(k) ? thing('calendar', 'Appointments') : /^(form|survey)/.test(k) ? thing('form', t.only || 'Any form') : /^tag/.test(k) ? thing('tag', t.only || 'Any tag') : /^deal/.test(k) ? thing('pipeline', t.only || 'Opportunities') : /^(call|voicemail)/.test(k) ? thing('phone', 'Calls') : /^(message|chat)/.test(k) ? thing('inbox', 'Messages')
    : /^(invoice|estimate|document|payment|order|subscription)/.test(k) ? thing('money', 'Invoices and documents') : /^review/.test(k) ? thing('review', 'Reviews') : /^(visit|job|request|ticket)/.test(k) ? thing('job', 'Jobs and tickets') : /^(clock|list|birthday)/.test(k) ? thing('date', triggerKind(t)?.label ?? 'A date') : thing('contact', 'Contacts');
};
const changesOf = (x: Step): Thing | undefined => ((x.kind === 'tag' || x.kind === 'untag') && x.text ? thing('tag', x.text) : x.kind === 'deal.move' || x.kind === 'deal.add' ? thing('pipeline', x.kind === 'deal.move' && x.text ? x.text : 'Opportunities') : x.kind === 'book' || x.kind === 'appointment' ? thing('calendar', 'Appointments')
  : x.kind === 'task' ? thing('task', 'Tasks') : x.kind === 'invoice' || x.kind === 'estimate' || x.kind === 'document' ? thing('money', 'Invoices and documents') : x.kind === 'review' ? thing('review', 'Reviews') : undefined);

const STEP = 190, HALF = STEP / 2;
export function mapOf(workflows: Workflow[], kept: Kept): WorkMap {
  const things = new Map<string, Thing>(), ties: Tie[] = [];
  const tie = (from: string, to: string, how: Tie['how'], words: string) => { const t = ties.find((x) => x.from === from && x.to === to && x.how === how); if (t) t.words.push(words); else ties.push({ from, to, how, words: [words] }); };
  for (const w of workflows) {
    for (const t of w.triggers ?? []) { const a = startOf(t); things.set(a.id, a); tie(a.id, w.id, 'trigger', t.label); }
    for (const x of allSteps(w.steps)) { const a = changesOf(x), next = x.kind === 'flow.add' ? workflows.find((y) => y.id !== w.id && y.name.toLowerCase() === (x.what ?? '').toLowerCase())?.id : undefined; if (a) things.set(a.id, a); if (a?.id ?? next) tie(w.id, (a?.id ?? next)!, 'action', x.name || x.label); }
  }
  const folderOf = (id: ID) => (kept.folders.includes(kept.of[id]) ? kept.of[id] : ''), nodes: Node[] = [], fields: Field[] = [];
  /** A thing stands in the folder where most of its workflows are. */
  const home = (t: Thing) => { const n = new Map<string, number>(); for (const x of ties) { const w = x.from === t.id ? x.to : x.to === t.id ? x.from : ''; if (w) n.set(folderOf(w), (n.get(folderOf(w)) ?? 0) + 1); } return [...n].sort((a, b) => b[1] - a[1])[0]?.[0] ?? ''; };
  let left = 0;
  for (const name of [...kept.folders, '']) {
    const l = workflows.filter((w) => folderOf(w.id) === name); if (!l.length) continue;
    const cols = Math.max(2, Math.ceil(Math.sqrt(l.length * 1.2))), here: Node[] = l.map((w, i) => ({ id: w.id, name: w.name, kind: 'flow', x: (i % cols) * STEP + (Math.floor(i / cols) % 2) * HALF, y: Math.floor(i / cols) * STEP })), rows = Math.ceil(l.length / cols);
    const spots = Array.from({ length: (cols * 2 + 3) * (rows * 2 + 2) }, (_, i) => ({ x: ((i % (cols * 2 + 3)) - 1) * HALF, y: (Math.floor(i / (cols * 2 + 3)) - 1) * HALF }));
    for (const t of [...things.values()].filter((x) => home(x) === name)) {
      const near = here.filter((n) => ties.some((x) => (x.from === t.id && x.to === n.id) || (x.to === t.id && x.from === n.id))), cx = near.reduce((a, n) => a + n.x, 0) / Math.max(1, near.length), cy = near.reduce((a, n) => a + n.y, 0) / Math.max(1, near.length), far = (a: { x: number; y: number }) => (a.x - cx) ** 2 + (a.y - cy) ** 2;
      const at = spots.filter((p) => here.every((n) => Math.abs(n.x - p.x) + Math.abs(n.y - p.y) >= HALF - 1)).sort((a, b) => far(a) - far(b))[0] ?? { x: -STEP, y: here.length * HALF }; here.push({ ...t, ...at });
    }
    const x0 = Math.min(...here.map((n) => n.x)) - HALF, y0 = Math.min(...here.map((n) => n.y)) - HALF, w = Math.max(...here.map((n) => n.x)) + HALF - x0, h = Math.max(...here.map((n) => n.y)) + HALF - y0, dx = left - x0, dy = -left * 0.55 - y0;
    here.forEach((n) => nodes.push({ ...n, x: n.x + dx, y: n.y + dy })); if (name) fields.push({ name, x: left, y: -left * 0.55, w, h }); left += w + HALF;
  }
  return { nodes, ties, fields };
}
/** From the ground to the glass: slanted, or straight from above. */
export const onGlass = (x: number, y: number, flat: boolean) => (flat ? { x, y } : { x: (x - y) * 0.866, y: (x + y) * 0.5 });
export const onGround = (x: number, y: number, flat: boolean) => (flat ? { x, y } : { x: x / 1.732 + y, y: y - x / 1.732 });
