/** "Build using AI" asks back, at most three short questions with answers to tap, and only for what he didn't say. */
import { allSteps, mapSteps, STEP_LABEL } from '@/data/rules';
import { useStore } from '@/store/useStore';
import { newId } from '@/store/base';
import type { Step, StepKind, Trigger } from '@/types';
import { ANY_HOUR } from './hours';
import { startOf } from '@/data/spoken';
import type { Plan } from './understand';
import { triggerLine } from './words';

export interface Ask { id: string; q: string; answers: { label: string; so: (p: Plan) => Plan }[] }
const OUT: StepKind[] = ['sms', 'email', 'whatsapp'], step = (kind: StepKind, more: Partial<Step> = {}): Step => ({ id: newId('st'), kind, label: STEP_LABEL[kind], ...more });
const narrow = (only?: string) => (p: Plan): Plan => { if (!p.trigger || !only) return p; const t: Trigger = { ...p.trigger, only }; return { ...p, trigger: { ...t, label: triggerLine(t) } }; };

export function asksFor(plan: Plan, said: string): Ask[] {
  const s = useStore.getState(), l: Ask[] = [], t = plan.trigger, steps = allSteps(plan.steps), out = steps.filter((x) => OUT.includes(x.kind)), low = said.toLowerCase(), first = (n: string) => n.split(' ')[0];
  if (!t && plan.steps.length) l.push({ id: 'start', q: 'What should start it?', answers: ["When there's a new customer", 'When somebody calls and nobody picks up', 'When somebody books an appointment', "When an invoice isn't paid", 'When somebody fills in a form'].map((w) => ({ label: w.replace(/^When /, '').replace(/^./, (c) => c.toUpperCase()), so: (p) => { const x = startOf(w); return x ? { ...p, trigger: { ...x, label: triggerLine(x) }, remarks: p.remarks.filter((r) => !/what starts it/.test(r.text)) } : p; } })) });
  const which = (id: string, q: string, any: string, names: string[]) => { if (names.length > 1) l.push({ id, q, answers: [{ label: any, so: narrow() }, ...names.slice(0, 5).map((n) => ({ label: n, so: narrow(n) }))] }); };
  if (t && !t.only) {
    if (t.kind === 'tag.added') which('tag', 'Which tag?', 'Any tag', [...new Set(s.contacts.flatMap((c) => c.tags))]); if (t.kind === 'form.submitted') which('form', 'Which form?', 'Any form', s.forms.map((f) => f.name));
    if (t.kind === 'deal.stage') which('stage', 'To which stage?', 'Any stage', (s.pipelines[0]?.stages ?? []).map((x) => x.name)); if (t.kind === 'link.clicked') which('link', 'Which link?', 'Any link', s.links.map((x) => x.name));
    if (/^appointment\./.test(t.kind) && s.calendars.length > 1 && !s.calendars.some((c) => low.includes(c.name.toLowerCase()))) l.push({ id: 'calendar', q: 'For which calendar?', answers: [{ label: 'All of them', so: (p) => p }, ...s.calendars.slice(0, 5).map((c) => ({ label: c.name, so: (p: Plan): Plan => (p.trigger ? { ...p, trigger: { ...p.trigger, filters: [{ of: 'calendar', value: c.name }] } } : p) }))] });
  }
  if (out.length && !/\b(text|sms|e-?mails?|whats ?app|messenger|instagram)\b/.test(low)) l.push({ id: 'way', q: 'How should it go out?', answers: ([['Text', 'sms'], ['Email', 'email'], ['WhatsApp', 'whatsapp']] as const).map(([label, kind]) => ({ label, so: (p) => ({ ...p, steps: mapSteps(p.steps, (x) => (OUT.includes(x.kind) ? { ...x, kind, label: STEP_LABEL[kind] } : x)) }) })) });
  if (steps.some((x) => ['notify', 'task'].includes(x.kind) && !x.userId) && s.users.length > 1 && !plan.remarks.some((r) => r.hire) /* he named somebody who isn't on the team: that's offered beside the workflow */ && !/\b(me|everybody|everyone|the (team|office))\b/.test(low)) l.push({ id: 'who', q: 'Who should get it?', answers: [...s.users.slice(0, 5).map((u) => ({ label: u.isCurrentUser ? `${first(u.name)} (you)` : first(u.name), so: (p: Plan): Plan => ({ ...p, steps: mapSteps(p.steps, (x) => (['notify', 'task'].includes(x.kind) && !x.userId ? { ...x, userId: u.id } : x)) }) })), { label: 'Whoever has the customer', so: (p) => p }] });
  if (out.length === 1 && !steps.some((x) => x.kind.startsWith('wait') || x.kind === 'if') && !/^(birthday|clock|appointment\.before|list\.date)$/.test(t?.kind ?? '') && /\?/.test(out[0].text ?? '')) l.push({ id: 'quiet', q: "What if the customer doesn't answer?", answers: [{ label: 'Nothing more', so: (p) => p }, { label: 'Write once more after 2 days', so: (p) => ({ ...p, steps: [...p.steps, step('wait.reply', { minutes: 2880 }), step(out[0].kind, { text: 'Hi {first}, just checking: did you see my message?' })] }) }, { label: 'A task to call after a day', so: (p) => ({ ...p, steps: [...p.steps, step('wait.reply', { minutes: 1440 }), step('task', { text: 'Call {first}' })] }) }] });
  if (out.length && !plan.hours && /^(message|call|form|contact|ticket)/.test(t?.kind ?? '') && !/\b(hour|night|day|open|closed|friday|sunday)/.test(low)) l.push({ id: 'hours', q: 'When may it go out?', answers: [{ label: 'Only in office hours', so: (p) => p }, { label: 'At any hour', so: (p) => ({ ...p, hours: ANY_HOUR }) }] });
  return l.slice(0, 3);
}
