import type { Ctx, Store } from '@/assistant/types';
type Lists = { [K in keyof Store]: Store[K] extends { id: string }[] ? K : never }[keyof Store];
/** Writes into one line of one of the store's lists, where there's no action for it. */
export function put<K extends Lists>(c: Ctx, list: K, id: string, patch: Record<string, unknown>) { c.patch({ [list]: (c.store()[list] as { id: string }[]).map((x) => (x.id === id ? { ...x, ...patch } : x)) } as Partial<Store>); }
/** Takes them out. */
export function out<K extends Lists>(c: Ctx, list: K, ids: string[]) { c.patch({ [list]: (c.store()[list] as { id: string }[]).filter((x) => !ids.includes(x.id)) } as Partial<Store>); }
/** The same once more, with an id of its own, right behind the first. */
export function twin<K extends Lists>(c: Ctx, list: K, row: { id: string }, patch: Record<string, unknown>) { const l = c.store()[list] as { id: string }[], id = `${row.id.replace(/_c\d+$/, '')}_c${Date.now() % 1e7}${Math.floor(Math.random() * 90 + 10)}`, x = { ...row, ...patch, id }, at = l.findIndex((y) => y.id === row.id); c.patch({ [list]: [...l.slice(0, at + 1), x, ...l.slice(at + 1)] } as Partial<Store>); return x; }
