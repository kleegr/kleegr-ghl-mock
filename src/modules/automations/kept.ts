/** Folders, smart lists and what was deleted, for Automations > Workflows. They stand in the settings of the account, so taking something back brings these back too. */
import { useMemo } from 'react';
import type { Pref } from '@/data/settings';
import { useStore } from '@/store/useStore';
import type { ID, Workflow } from '@/types';
import type { FlowRule } from './listRules';

export interface Kept { folders: string[]; /** Which one stands in which folder. */ of: Record<ID, string>; /** Deleted, can be brought back. */ gone: Workflow[]; lists: { id: string; name: string; group: string; rules?: FlowRule[] }[] }
const KEY = 'automation.kept', NONE: Kept = { folders: [], of: {}, gone: [], lists: [] };
const read = (v: unknown): Kept => { if (typeof v !== 'string' || !v) return NONE; try { return { ...NONE, ...(JSON.parse(v) as Kept) }; } catch { return NONE; } };
export const keptOf = (s: { prefs: Pref[] }): Kept => read(s.prefs.find((p) => p.id === KEY)?.value);
export const keep = (p: Partial<Kept>) => { const s = useStore.getState(); s.setPref(KEY, JSON.stringify({ ...keptOf(s), ...p })); };
export function useKept(): Kept { const v = useStore((s) => s.prefs.find((p) => p.id === KEY)?.value); return useMemo(() => read(v), [v]); }

/** To "Deleted", not away: nothing more goes out to whoever is in it. */
export function putAway(id: ID) { const s = useStore.getState(), w = s.workflows.find((x) => x.id === id); if (!w) return; keep({ gone: [w, ...keptOf(s).gone.filter((x) => x.id !== id)] }); s.removeWorkflow(id); }
/** Back from "Deleted", as a draft: he switches it on. */
export function bringBack(id: ID): Workflow | undefined { const k = keptOf(useStore.getState()), w = k.gone.find((x) => x.id === id); if (!w) return undefined; useStore.setState((s) => ({ workflows: [{ ...w, status: 'draft' }, ...s.workflows] })); keep({ gone: k.gone.filter((x) => x.id !== id) }); return w; }
export function toFolder(ids: ID[], folder: string) { const k = keptOf(useStore.getState()), of = { ...k.of }; for (const id of ids) if (folder) of[id] = folder; else delete of[id]; keep({ of, folders: folder && !k.folders.includes(folder) ? [...k.folders, folder] : k.folders }); }
