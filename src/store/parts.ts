import type { DashboardConfig } from '@/modules/dashboard/dashboardData';
import { initialDashboards } from '@/modules/dashboard/dashboardData';
import { allParts, keyOf, partById, partId, placeOf, type PartInfo, type PartKind } from '@/parts/registry';
import { sameWords } from '@/parts/near';
import { menuRest, USUAL } from '@/parts/uses';
import { REAL } from '@/data/real';
import type { ID, Look } from '@/types';
import { newId, replace, type Get, type Set } from './base';

/** How a piece is found again on the screen, when no page has put it in the registry. */
export interface SeenAt { screen: string; words: string; kind: PartKind; /** the window or drawer it stands in */ within?: string }

/** What is different from the usual. Whatever isn't in this list stands as it always does. */
export interface PartChange {
  /** The piece's address, or "<place>/*" for the order of a whole place. */
  id: string;
  out?: boolean;
  name?: string;
  /** Another sign than the usual one (parts/icons.ts). */
  icon?: string;
  order?: string[];
  usual: string;
  where: string;
  kind: PartKind;
  /** Came with the business, not from the visitor. */
  trade?: boolean;
  seen?: SeenAt;
}

export type BlockKind = 'list' | 'board' | 'count' | 'chart' | 'days' | 'check' | 'form' | 'table' | 'field' | 'button' | 'note';
/** "Runs out: this month" */
export interface Only { field: string; is: string }
/** What a made button does. */
export type Does =
  | { do: 'open'; path: string }
  | { do: 'text'; words: string }
  | { do: 'rule'; ruleId: ID }
  | { do: 'row'; listId: ID }
  | { do: 'set'; listId: ID; field: string; value: string }
  | { do: 'task'; title: string };

/** A new piece, made from what somebody said. It holds no data of its own: `from` says where its records are. */
export interface MadePart {
  id: ID;
  kind: BlockKind;
  name: string;
  /** "dashboard", "menu", "contact", "job", "list:<id>", "top:/calendars" */
  place: string;
  icon?: string;
  from?: string;
  show?: string[];
  only?: Only[];
  by?: string;
  sum?: string;
  day?: string;
  text?: string;
  does?: Does;
  field?: { type: import('@/types').FieldType; options?: string[] };
  span?: 6 | 8 | 10 | 12 | 16 | 24;
  trade?: boolean;
}
/** What stands in a made field, on one record. */
export interface OwnValue { id: string; partId: ID; recordId: ID; value: string | number | boolean }

export interface PartsData { parts: PartChange[]; made: MadePart[]; ownValues: OwnValue[]; dashboards: DashboardConfig[]; /** The pages under PINNED, by address. */ pins: { id: string }[]; /** All of Kleegr stands in the menu, not only what he uses. */ menuWhole: boolean; /** How his trade brought them, so there's a way back to its usual layout. */ brought: PartChange[] }
/** What a ready business brings along: what its owner doesn't need, his words, his own pieces. */
export interface Shape { /** A ready trade is open: the first screen counts his first board only, so its sums fit with his own numbers. */ board?: boolean; /** The lines of the menu he works with every day: a page's address, or the id of a line without pages. The rest waits under All products. */ uses?: string[]; out?: string[]; names?: Record<string, string>; make?: Omit<MadePart, 'id' | 'trade'>[]; /** What stands under PINNED: a page's address, or the name of one of its lists. Lists aren't said: the first two. */ pin?: string[]; /** One page under another name. */ call?: [string, string][] }

/** His words for ours stand in the same list, as "word/Opportunities", so they can be taken back like everything else. */
export const wordPart = (word: string): PartInfo => ({ id: `word/${word}`, name: word, kind: 'section', where: 'everywhere' });
let heard: PartChange[] | null = null, words: Record<string, string> = {};
export const hisWords = (s: { parts: PartChange[] }): Record<string, string> => { if (s.parts !== heard) { heard = s.parts; const l = s.parts.filter((c) => c.name && c.id.startsWith('word/')); if (l.length || Object.keys(words).length) words = Object.fromEntries(l.map((c) => [c.usual, c.name!])); } return words; };

/** What stands on the page under another name: only what he renamed himself. A trade's own words ("Bills", "Patients") are for talking and for understanding him, the pages keep the real names (data/real.ts). */
let seen: PartChange[] | null = null, shown: Record<string, string> = {};
export const pageWords = (s: { parts: PartChange[] }): Record<string, string> => { if (!REAL) return hisWords(s); if (s.parts !== seen) { seen = s.parts; const l = s.parts.filter((c) => c.name && !c.trade && c.id.startsWith('word/')); if (l.length || Object.keys(shown).length) shown = Object.fromEntries(l.map((c) => [c.usual, c.name!])); } return shown; };

export const plainParts = (): PartsData => ({ parts: [], made: [], ownValues: [], dashboards: initialDashboards(), pins: ['/contacts', '/calendars', '/opportunities'].map((id) => ({ id })), menuWhole: false, brought: [] });

export interface PartsSlice extends PartsData {
  /** Which dashboard is open. */
  dashboardOn: string;
  openDashboard: (id: string) => void;
  takeOut: (part: PartInfo | PartInfo[], seen?: SeenAt) => void;
  /** Nothing = everything that was taken out. */
  putBack: (ids?: string | string[]) => void;
  /** Nothing = its usual name. */
  renamePart: (part: PartInfo, name?: string, seen?: SeenAt) => void;
  /** Another sign in the menu. Nothing = its usual one. */
  signPart: (part: PartInfo, icon?: string) => void;
  /** The whole order of a place, all keys in a row. */
  orderParts: (place: string, keys: string[]) => void;
  /** Everything as it usually is; what he made himself goes too. */
  usualParts: () => void;
  addMade: (x: Omit<MadePart, 'id'>) => MadePart;
  changeMade: (id: ID, patch: Partial<MadePart>) => void;
  removeMade: (id: ID) => void;
  setOwnValue: (partId: ID, recordId: ID, value: string | number | boolean) => void;
  pin: (path: string, on?: boolean) => void;
  /** The whole menu, or only what he uses again. */
  showWhole: (on: boolean) => void;
  /** The menu the way his trade brought it. */
  usualMenu: () => void;
  changeDashboard: (id: string, patch: Partial<DashboardConfig>) => void;
  addDashboard: (d: DashboardConfig) => void;
  removeDashboard: (id: string) => void;
}

const said = (c: PartChange) => c.out || c.name || c.order || c.icon;
export const partsSlice = (set: Set, get: Get): PartsSlice => {
  const put = (p: Pick<PartInfo, 'id' | 'name' | 'where' | 'kind'>, patch: Partial<PartChange>) => set((s) => {
    const was = s.parts.find((c) => c.id === p.id), now: PartChange = { usual: p.name, where: p.where, kind: p.kind, ...was, ...patch, id: p.id }; delete now.trade;
    return { parts: said(now) ? (was ? s.parts.map((c) => (c.id === p.id ? now : c)) : [...s.parts, now]) : s.parts.filter((c) => c.id !== p.id) };
  });
  return {
    ...plainParts(),
    dashboardOn: 'dash_default',
    openDashboard: (dashboardOn) => set({ dashboardOn }),
    takeOut: (part, seen) => (Array.isArray(part) ? part : [part]).filter((p) => !p.fixed).forEach((p) => put(p, { out: true, ...(seen ? { seen } : {}) })),
    putBack: (ids) => set((s) => { const want = ids === undefined ? null : new Set(Array.isArray(ids) ? ids : [ids]); return { parts: s.parts.map((c) => (c.out && (!want || want.has(c.id)) ? { ...c, out: undefined } : c)).filter(said) }; }),
    renamePart: (p, name, seen) => put(p, { name: name?.trim() && name.trim() !== p.name ? name.trim() : undefined, ...(seen ? { seen } : {}) }),
    signPart: (p, icon) => put(p, { icon }),
    orderParts: (place, order) => put({ id: partId(place, '*'), name: 'the order', where: allParts().find((p) => placeOf(p.id) === place)?.where ?? '', kind: 'section' }, { order }),
    usualParts: () => set(() => plainParts()),
    pin: (path, on = true) => set((s) => ({ pins: on ? (s.pins.some((p) => p.id === path) ? s.pins : [...s.pins, { id: path }]) : s.pins.filter((p) => p.id !== path) })),

    showWhole: (menuWhole) => set({ menuWhole }),
    usualMenu: () => set((s) => ({ menuWhole: false, parts: [...s.parts.filter((c) => !c.id.startsWith('menu')), ...s.brought.filter((c) => c.id.startsWith('menu'))] })),

    addMade: (x) => { const m: MadePart = { ...x, id: newId('made') }; set((s) => ({ made: [...s.made, m] })); return m; },
    changeMade: (id, patch) => set((s) => ({ made: replace(s.made, id, patch) })),
    removeMade: (id) => set((s) => ({ made: s.made.filter((m) => m.id !== id), ownValues: s.ownValues.filter((v) => v.partId !== id) })),
    setOwnValue: (part, record, value) => set((s) => { const id = `${part}|${record}`, now: OwnValue = { id, partId: part, recordId: record, value }; return { ownValues: s.ownValues.some((v) => v.id === id) ? s.ownValues.map((v) => (v.id === id ? now : v)) : [...s.ownValues, now] }; }),

    changeDashboard: (id, patch) => set((s) => ({ dashboards: replace(s.dashboards, id, patch) })),
    addDashboard: (d) => set((s) => ({ dashboards: [...s.dashboards, d] })),
    removeDashboard: (id) => set((s) => ({ dashboards: s.dashboards.filter((d) => d.id !== id) })),
  };
};

type Named = { id: ID; many: string };
/** By its address in the menu ("/payments?tab=coupons", "field") or by its words ("Marketing", "the funnel"). */
const pieceOf = (said: string, lists: Named[]): PartInfo | undefined => {
  const mine = lists.find((l) => said === `/lists/${l.id}` || l.many.toLowerCase() === said.toLowerCase()); if (mine) return { id: `menu.crm//lists/${mine.id}`, name: mine.many, kind: 'list', where: 'in the menu, under CRM' };      // the menu may not have drawn them yet
  const all = allParts(), at = said.startsWith('/') ? all.find((p) => p.id.startsWith('menu.') && keyOf(p.id) === said) : all.find((p) => p.id === `menu/${said}`);
  return at ?? (said.startsWith('/') ? undefined : sameWords(all, said, (p) => p.name));
};
/** The older way to say it: { names, menu: [{ path, hidden }], pinned }. */
export const shapeOf = (l: Partial<Look>): Shape => ({ names: l.names, out: l.menu?.filter((m) => m.hidden).map((m) => m.path), pin: l.pinned, call: l.menu?.filter((m) => m.label).map((m) => [m.path, m.label!]) });
/** What this business brings along: the ready trade's shape, and over it what the plan itself says. Null: the same as before, so what he put back stays back. */
export const shapeNow = (plan: { kit?: string; parts?: Shape; trade?: string; staff?: { field?: boolean }[] }, was: { kit?: string; parts?: Shape }, anew: boolean, trade: (key: string) => Partial<Look> | undefined): Shape | null => {
  if (!anew && plan.kit === was.kit && plan.parts === was.parts) return null;
  const kit = plan.kit ? trade(plan.kit) : undefined, a = shapeOf(kit || {}), b = plan.parts ?? {}; if (REAL) return { names: { ...a.names, ...b.names }, make: b.make?.filter((m) => m.place !== 'dashboard' && m.place !== 'menu') };      // "All pipelines" on the first page, as in Kleegr, and no card or line of a trade
  return { board: !!plan.kit, uses: b.uses ?? kit?.uses ?? USUAL(plan), names: { ...a.names, ...b.names }, out: [...(a.out ?? []), ...(b.out ?? [])], pin: b.pin ?? a.pin, make: b.make };
};

/**
 * What stays when the business changes. The next person (anew) starts with nothing but
 * what his trade brings along; the same person keeps what he did himself.
 */
export function partsFor(was: PartsData, shape: Shape | null, anew: boolean, lists: Named[]): Partial<PartsData> {
  const there = (p: { id: string }) => !p.id.startsWith('/lists/') || lists.some((l) => p.id === `/lists/${l.id}`);
  if (!shape) return { pins: was.pins.filter(there) };
  const mine: PartsData = anew ? plainParts() : { parts: was.parts.filter((c) => !c.trade), made: was.made.filter((m) => !m.trade), ownValues: was.ownValues, dashboards: was.dashboards, pins: was.pins, menuWhole: was.menuWhole, brought: [] };
  const brought = new Map<string, PartChange>(), bring = (p: PartInfo | undefined, patch: Partial<PartChange>) => { if (p && !(patch.out && p.fixed)) brought.set(p.id, { ...(brought.get(p.id) ?? { id: p.id, usual: p.name, where: p.where, kind: p.kind, trade: true }), ...patch }); };
  Object.entries(shape.names ?? {}).forEach(([w, name]) => bring(wordPart(w), { name })); if (shape.uses) menuRest([...shape.uses, ...(shape.pin ?? []).filter((x) => x.startsWith('/'))]).forEach((id) => bring(partById(id), { out: true })); shape.out?.filter((x) => !shape.uses || x.startsWith('/lists/') || !(x.startsWith('/') || partById(`menu/${x}`))).forEach((x) => bring(pieceOf(x, lists), { out: true })); shape.call?.forEach(([x, name]) => bring(pieceOf(x, lists), { name }));
  const pin = (shape.pin ?? []).map((x) => (x === 'special' ? '/special' : x.startsWith('/') ? x : sameWords(lists, x, (l) => l.many)?.id)).filter((x): x is string => !!x).map((x) => (x.startsWith('/') ? x : `/lists/${x}`));
  const pins = [...(pin.some((x) => !x.startsWith('/lists/')) ? pin : [...mine.pins.map((p) => p.id), ...pin]), ...(anew && !REAL && !pin.some((x) => x.startsWith('/lists/')) ? lists.filter((l) => !Object.values(shape.names ?? {}).includes(l.many)).slice(0, 2).map((l) => `/lists/${l.id}`) : [])];
  return {
    parts: [...[...brought.values()].filter((b) => !mine.parts.some((c) => c.id === b.id)), ...mine.parts], ownValues: mine.ownValues, menuWhole: mine.menuWhole, brought: [...brought.values()], dashboards: shape.board ? mine.dashboards.map((d) => ({ ...d, widgets: d.widgets.map((w) => (w.pipelineId === 'all' ? { ...w, pipelineId: 'pipe_sales' } : w)) })) : mine.dashboards,
    pins: [...new Set(pins)].map((id) => ({ id })).filter(there),
    made: [...(shape.make ?? []).map((m, i): MadePart => ({ ...m, id: `made_trade_${i + 1}`, trade: true })), ...mine.made],
  };
}
export { keyOf, placeOf };
