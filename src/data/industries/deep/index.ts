/**
 * Lane DATA. One trade in three sizes: a man alone or a few, a real company, and one with many jobs, places and roles. The middle one is the trade's own file. The big ones stand in this folder.
 * `sizes.now` says how big the business is that's open right now (store/industry.ts knows it), so whoever asks for a trade by its key gets it in that size.
 */
import type { Industry, Size } from '../kit';
import { bigCompany } from './company';
import { bigConstruction } from './construction';
import { bigMedical } from './medical';
import { bigProperty } from './property';
import { bigStaffing } from './staffing';
import { bigStores } from './stores';
import { bigWholesale } from './wholesale';

export const sizes: { now: (key?: string) => Size | ''; places: (key?: string) => number | undefined } = { now: () => '', places: () => undefined };
/** What a big one of that trade is made of. */
export const bigOf = (x: Industry): ((x: Industry) => Industry) => (x.key === 'construction' ? bigConstruction : x.key === 'property-management' ? bigProperty : x.key === 'staffing' ? bigStaffing : x.key === 'medical-dental' ? bigMedical : x.key === 'retail' || /^own-(?:hardware-store|grocery|furniture|childrens-clothing|judaica-books|jewelry|toys|optical|pharmacy|lighting|sewing-machines|bikes|bakery)$/.test(x.key) ? bigStores : /^own-(?:food-distributor|paper-goods|building-supplies|medical-supplies|office-coffee)$/.test(x.key) || /\bwholesale|distribut/i.test(x.label) ? bigWholesale : bigCompany);
const kept = new WeakMap<Industry, Map<string, Industry>>();
export function deepOf(x: Industry, size: Size, places?: number): Industry {
  if (x.size === size) return x; const id = `${size}|${places ?? ''}`, mine = kept.get(x) ?? kept.set(x, new Map()).get(x)!, was = mine.get(id); if (was) return was;
  const from = places ? { ...x, places } : x, y = size === 'big' ? bigOf(x)(from) : { ...from, size }; mine.set(id, y); return y;
}
