/** "Versions" of an automation: how it stood each time it was published, switched off or left after a change. They stand in the settings of the account, like the folders. */
import { useMemo } from 'react';
import { allSteps } from '@/data/rules';
import type { Pref } from '@/data/settings';
import { newId } from '@/store/base';
import { useStore } from '@/store/useStore';
import type { ID, Workflow } from '@/types';

export type Shot = Pick<Workflow, 'name' | 'triggers' | 'steps' | 'stopOnReply' | 'hours' | 'once' | 'oneDeal' | 'sender' | 'read'>;
export interface Version { id: ID; at: string; by: string; what: string; on: boolean; shot: Shot; /** The name he gave it. */ name?: string }
const KEY = 'automation.versions', MOST = 20;
type All = Record<ID, Version[]>;
const read = (v: unknown): All => { if (typeof v !== 'string' || !v) return {}; try { return JSON.parse(v) as All; } catch { return {}; } };
const all = (s: { prefs: Pref[] } = useStore.getState()) => read(s.prefs.find((p) => p.id === KEY)?.value), put = (x: All) => useStore.getState().setPref(KEY, JSON.stringify(x));
export const shotOf = (w: Workflow): Shot => ({ name: w.name, triggers: w.triggers, steps: w.steps, stopOnReply: w.stopOnReply, hours: w.hours, once: w.once, oneDeal: w.oneDeal, sender: w.sender, read: w.read });
const same = (a: Shot, b: Shot) => JSON.stringify(a) === JSON.stringify(b);
export const versionsOf = (id: ID): Version[] => all()[id] ?? [];
/** Keeps it the way it stands. Nothing new when nothing changed since the last one. */
export function saveVersion(id: ID, what: string, o: { shot?: Shot; at?: string } = {}): Version | undefined {
  const s = useStore.getState(), w = s.workflows.find((x) => x.id === id); if (!w) return undefined; const l = all(s), mine = l[id] ?? [], shot = o.shot ?? shotOf(w), last = mine[0], on = w.status === 'published'; if (!allSteps(shot.steps).length && !shot.triggers?.length) return undefined;
  if (last && same(last.shot, shot)) { if (last.on === on || !on || o.shot) return last; put({ ...l, [id]: [{ ...last, on, what }, ...mine.slice(1)] }); return last; }
  const v: Version = { id: newId('ver'), at: o.at ?? new Date().toISOString(), by: s.users.find((u) => u.isCurrentUser)?.name ?? '', what, on: o.shot ? false : on, shot }; put({ ...l, [id]: [v, ...mine].slice(0, MOST) }); return v;
}
/** Back to how it stood then. What stands there now is kept first, so nothing is lost. */
export function restoreVersion(id: ID, version: ID): Version | undefined { const v = versionsOf(id).find((x) => x.id === version); if (!v) return undefined; saveVersion(id, 'Before going back'); useStore.getState().updateWorkflow(id, v.shot); saveVersion(id, 'Restored'); return v; }
export function nameVersion(id: ID, version: ID, name: string) { const l = all(); put({ ...l, [id]: (l[id] ?? []).map((x) => (x.id === version ? { ...x, name: name.trim() || undefined } : x)) }); }
export function useVersions(id: ID): Version[] { const v = useStore((s) => s.prefs.find((p) => p.id === KEY)?.value); return useMemo(() => read(v)[id] ?? [], [v, id]); }
