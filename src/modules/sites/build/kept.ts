/** What this browser remembers of whoever filled in a form: his name and how to reach him, and a form he left halfway. */
import { create } from 'zustand';
import type { FormDef, ID } from '@/types';
import { perVisitor } from '@/utils/perVisitor';

const useKept = perVisitor(create<{ who: Record<string, string>; half: Record<ID, Record<ID, string>> }>(() => ({ who: {}, half: {} })), 'formsKept');
const WHO: [string, RegExp][] = [['email', /e-?mail/i], ['phone', /phone|cell/i], ['town', /city|town/i], ['name', /name/i]], kindOf = (name: string) => WHO.find(([, re]) => re.test(name))?.[0];
/** What stands in it already when he opens it. */
export const startOf = (f: FormDef): Record<ID, string> => { const s = useKept.getState(); return { ...(f.sticky ? Object.fromEntries(f.fields.filter((q) => q.type === 'text').map((q) => [q.id, s.who[kindOf(q.name) ?? '']]).filter(([, v]) => v)) : {}), ...(f.resume ? s.half[f.id] ?? {} : {}) }; };
export const keepHalf = (f: FormDef, v: Record<ID, string>) => useKept.setState((s) => ({ half: { ...s.half, [f.id]: v } }));
/** Sent: nothing is halfway any more, and next time his name stands there. */
export const keepWho = (f: FormDef, v: Record<ID, string>) => useKept.setState((s) => { const half = { ...s.half }; delete half[f.id]; return { half, who: { ...s.who, ...Object.fromEntries(f.fields.filter((q) => q.type === 'text' && v[q.id]).map((q) => [kindOf(q.name) ?? '', v[q.id]]).filter(([k]) => k)) } }; });
