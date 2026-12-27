/** A payment link with several things on it. The customer says how many of each, the total counts along. Kept in the settings under one name, the prices are always the ones from the price list. */
import { newId, nowIso } from '@/store/base';
import { useStore } from '@/store/useStore';
import type { Account, ID, Product } from '@/types';
import type { Pref } from '@/data/settings';
import { host, slug } from './words';

export interface Bundle { id: ID; name: string; items: { productId: ID; qty: number }[]; /** The customer takes it as it stands. */ fixed?: boolean; off?: boolean; at: string }
const KEY = 'links.many';
export const readBundles = (v: unknown): Bundle[] => { try { return JSON.parse(String(v ?? '[]')) as Bundle[]; } catch { return []; } };
export const bundlesOf = (s: { prefs: Pref[] }): Bundle[] => readBundles(s.prefs.find((p) => p.id === KEY)?.value);
export const useBundles = (): Bundle[] => readBundles(useStore((s) => s.prefs.find((p) => p.id === KEY)?.value));
const keep = (l: Bundle[]) => useStore.getState().setPref(KEY, JSON.stringify(l));
export const makeBundle = (x: Pick<Bundle, 'name' | 'items' | 'fixed'>): Bundle => { const b: Bundle = { ...x, id: newId('many'), at: nowIso() }; keep([b, ...bundlesOf(useStore.getState())]); return b; };
export const setBundle = (id: ID, x: Partial<Bundle>) => keep(bundlesOf(useStore.getState()).map((b) => (b.id === id ? { ...b, ...x } : b)));
export const dropBundle = (id: ID) => keep(bundlesOf(useStore.getState()).filter((b) => b.id !== id));
/** What stands on it now. What he took off the price list isn't on it any more. */
export const onBundle = (b: Bundle, products: Product[]): { p: Product; qty: number }[] => b.items.flatMap((x) => { const p = products.find((y) => y.id === x.productId); return p ? [{ p, qty: x.qty }] : []; });
export const sumBundle = (b: Bundle, products: Product[]) => Math.round(onBundle(b, products).reduce((t, x) => t + x.p.price * x.qty, 0) * 100) / 100;
export const linkOfMany = (a: Account, b: Pick<Bundle, 'name'>) => `${host(a.website)}/pay/${slug(b.name)}`;
/** Several things fit together when each is paid one time: what comes every month has a link of its own. */
export const canGo = (p: Product) => p.price > 0 && p.type !== 'recurring';
