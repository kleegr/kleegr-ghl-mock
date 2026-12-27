/** What's still to do before a workflow can run by itself: the list under "Check it" and beside the AI. */
import { allSteps } from '@/data/rules';
import type { Cond, ID, Step, Workflow } from '@/types';

export interface Left { /** The box, when it's about one. */ id?: ID; at?: 'trigger' | 'step'; text: string }
const hole = (c: Cond) => (c.of === 'field' ? !c.field || (!/^(empty|filled)$/.test(c.op ?? 'is') && !c.value) : ['tag', 'says', 'source', 'stage', 'owner', 'town', 'about', 'custom', 'ai', 'start', 'calendar'].includes(c.of) && !c.value?.trim());
const BARE: Partial<Record<Step['kind'], (x: Step) => string | false>> = {
  sms: (x) => !x.text?.trim() && 'The text has no words yet', email: (x) => (!x.text?.trim() ? 'The email has no words yet' : false), whatsapp: (x) => !x.text?.trim() && 'The WhatsApp has no words yet', tag: (x) => !x.text?.trim() && 'Which tag?', untag: (x) => !x.text?.trim() && 'Which tag comes off?',
  assign: (x) => !x.userId && !x.userIds?.length && !x.text && 'Who takes the customer?', 'deal.move': (x) => !x.text && !x.set && 'Which stage does the opportunity go to?', list: (x) => !x.list && 'Which list?', field: (x) => !x.what && 'Which field?', webhook: (x) => !x.what && 'Which program hears about it?', 'flow.add': (x) => !x.what && 'Which workflow does it go on in?', value: (x) => !x.what && 'Which value?', 'deal.add': () => false,
};
export function leftOf(w: Workflow): Left[] {
  const l: Left[] = [], steps = allSteps(w.steps); if (!w.triggers?.length) l.push({ text: 'Nothing starts it yet' }); if (!steps.length) l.push({ text: 'It has no step yet' });
  for (const t of w.triggers ?? []) if (t.filters?.some(hole)) l.push({ id: t.id, at: 'trigger', text: 'A filter of the trigger is empty' });
  for (const x of steps) { const why = x.off ? false : BARE[x.kind]?.(x); if (why) l.push({ id: x.id, at: 'step', text: why }); if ([x.test, ...(x.tests ?? [])].some((c) => c && hole(c))) l.push({ id: x.id, at: 'step', text: `${x.way ? `"${x.way}"` : 'A condition'} isn't filled in` }); }
  return l;
}
