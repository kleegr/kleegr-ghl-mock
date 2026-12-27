/** What this browser remembers of whoever filled in a form: his name and how to reach him, and a form he left halfway. */
import { create } from 'zustand';
import type { FormDef, ID } from '@/types';
import { perVisitor } from '@/utils/perVisitor';

/** Not open yet, or closed already: what people read in place of the form. '' = it takes answers. */
export function shutWords(f: Pick<FormDef, 'hours'>, now = Date.now()): string {
  const h = f.hours, day = (t: string) => new Date(t).toLocaleString('en-US', { weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }); if (!h) return '';
  if (h.from && +new Date(h.from) > now) return h.before?.trim() || `This opens on ${day(h.from)}.`; if (h.to && +new Date(h.to) <= now) return h.after?.trim() || `This closed on ${day(h.to)}. Call us, and we see what we can do.`; return '';
}
const useKept = perVisitor(create<{ who: Record<string, string>; half: Record<ID, Record<ID, string>> }>(() => ({ who: {}, half: {} })), 'formsKept');
const WHO: [string, RegExp][] = [['email', /e-?mail/i], ['phone', /phone|cell/i], ['town', /city|town/i], ['name', /name/i]], kindOf = (name: string) => WHO.find(([, re]) => re.test(name))?.[0];
/** What stands in it already when he opens it. */
export const startOf = (f: FormDef): Record<ID, string> => { const s = useKept.getState(); return { ...(f.sticky ? Object.fromEntries(f.fields.filter((q) => q.type === 'text').map((q) => [q.id, s.who[kindOf(q.name) ?? '']]).filter(([, v]) => v)) : {}), ...(f.resume ? s.half[f.id] ?? {} : {}) }; };
export const keepHalf = (f: FormDef, v: Record<ID, string>) => useKept.setState((s) => ({ half: { ...s.half, [f.id]: v } }));
/** Sent: nothing is halfway any more, and next time his name stands there. */
export const keepWho = (f: FormDef, v: Record<ID, string>) => useKept.setState((s) => { const half = { ...s.half }; delete half[f.id]; return { half, who: { ...s.who, ...Object.fromEntries(f.fields.filter((q) => q.type === 'text' && v[q.id]).map((q) => [kindOf(q.name) ?? '', v[q.id]]).filter(([k]) => k)) } }; });
