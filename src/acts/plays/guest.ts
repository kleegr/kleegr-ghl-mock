/** The one customer of the business that stands there right now, and how his Kleegr gets back to what it was. Nobody real; the businesses are the demo's own. */
import type { Ctx } from '@/director/types';
import { openIndustry } from '@/store/industry';
import { useStore, type StoreState } from '@/store/useStore';
import { her, letGo, wayOf, type Kept } from '../tour/her';
import { WAYS } from '../tour/ways';

const S = () => useStore.getState();
/** Whoever comes to the business of this moment: its own customer, with what he wants there (tour/ways.ts). */
export const guest = (c: Ctx): Kept => her(c, WAYS[S().plan.kit ?? ''] ?? wayOf());

let was: { visitor: number; data: Partial<StoreState> } | null = null;
/** Everything in Kleegr as it stands now, without what it can do. */
const data = (): Partial<StoreState> => Object.fromEntries(Object.entries(S()).filter(([, v]) => typeof v !== 'function')) as Partial<StoreState>;
export const keeps = (): void => { const { visitor } = S(); if (was?.visitor !== visitor) was = { visitor, data: data() }; };

/** What each trade looks like, made once and kept for a while: the next time it stands there at once, and "today, 10 AM" is still today. */
const worn = new Map<string, { at: number; data: Partial<StoreState> }>(), FRESH = 15 * 6e4;
/** The next moment happens in another business (Chaim, Dec 27, 3:03 PM: "you keep on always bringing back people to the same example"). Behind the white, only while nobody is there. */
export function wears(c: Ctx, trade: string): void {
  delete c.keep.her; letGo(); if (!was) keeps(); const it = worn.get(trade), menu = S().sidebarCollapsed; if (it && performance.now() - it.at < FRESH) { useStore.setState({ ...it.data, sidebarCollapsed: menu }); return; }
  useStore.setState(was!.data); openIndustry(trade); useStore.setState({ visitor: was!.visitor, sidebarCollapsed: menu }); worn.set(trade, { at: performance.now(), data: data() });
}
/** Somebody is there: the Kleegr of the beginning, nothing of the show left in it. */
export function home(): void { letGo(); if (was) useStore.setState({ ...was.data, sidebarCollapsed: S().sidebarCollapsed }); was = null; }
