/**
 * Lane DATA. One trade in three sizes: a man alone or a few, a real company, and one with many jobs, places and roles. The middle one is the trade's own file. The big ones stand in this folder.
 * `sizes.now` says how big the business is that's open right now (store/industry.ts knows it), so whoever asks for a trade by its key gets it in that size.
 */
import type { Industry, Size } from '../kit';
import { bigConstruction } from './construction';

export const sizes: { now: (key?: string) => Size | '' } = { now: () => '' };
/** The trades with a big one written by hand. */
export const BIG: Record<string, (x: Industry) => Industry> = { construction: bigConstruction };
const kept = new Map<string, Industry>();
export function deepOf(x: Industry, size: Size): Industry {
  if (x.size === size) return x; const id = `${x.key}|${size}`, was = kept.get(id); if (was) return was;
  const big = size === 'big' ? BIG[x.key]?.(x) : undefined, y = big ?? { ...x, size }; kept.set(id, y); return y;
}
