/**
 * Lane DATA. One trade in three sizes: a man alone or a few, a real company, and one with many jobs, places and roles. The middle one is the trade's own file. The big ones stand in this folder.
 * `sizes.now` says how big the business is that's open right now (store/industry.ts knows it), so whoever asks for a trade by its key gets it in that size.
 */
import type { Industry, Size } from '../kit';
import { madeOf } from '../made/now';
import { bigCompany } from './company';
import { bigConstruction } from './construction';
import { bigDesk, DESK } from './desk';
import { bigFactory } from './factory';
import { bigLogistics } from './logistics';
import { bigMedical } from './medical';
import { bigProperty } from './property';
import { bigStaffing } from './staffing';
import { bigStores } from './stores';
import { bigWholesale } from './wholesale';

export const sizes: { now: (key?: string) => Size | ''; places: (key?: string) => number | undefined; how: (key?: string) => Industry['how'] } = { now: () => '', places: () => undefined, how: () => undefined };
/** What a big one of that trade is made of: written for the trade itself, or for what he does with it (he makes it, he sells it by the case, he drives it), or branches and firms for all the others. */
const OWN: Record<string, (x: Industry) => Industry> = { construction: bigConstruction, retail: bigStores, 'property-management': bigProperty, staffing: bigStaffing, 'medical-dental': bigMedical, 'own-medical-office': bigMedical };
const KINDS: [RegExp, (x: Industry) => Industry][] = [
  [/^own-(?:hardware-store|grocery|furniture|childrens-clothing|ladies-clothing|mens-clothing|shoe-store|judaica-books|jewelry|toys|optical|pharmacy|lighting|sewing-machines|bikes|bakery)$/, bigStores], [/^own-(?:store|used-cars|flowers|framing)$/, bigStores], [/^own-(?:web-design|phone-computer-repair|translator-notary|car-wash|sofer|platters|tailor|car-leasing)$/, bigCompany], [/^(?:e-commerce|own-online|own-wholesale|own-food-distributor|own-paper-goods|own-building-supplies|own-medical-supplies|own-office-coffee)$/, bigWholesale], [/^own-(?:food-distributor|paper-goods|building-supplies|medical-supplies|office-coffee)$/, bigWholesale], [/^own-(?:factory|embroidery|print-shop|countertops|signs|ironwork|closets-cabinets|glass-mirrors|engraving|upholstery)$/, bigFactory], [/^own-(?:trucking|courier|moving|car-service|school-buses|ambulette|shipping-abroad)$/, bigLogistics],
];
export function bigOf(x: Industry): (x: Industry) => Industry {
  if (x.how && x.how !== 'homes') return { makes: bigFactory, cases: bigWholesale, drives: bigLogistics }[x.how];
  if (OWN[x.key]) return OWN[x.key]; if (DESK(x.key)) return bigDesk; for (const [w, f] of KINDS) if (w.test(x.key)) return f;
  const m = madeOf(x.key); if (!m) return bigCompany; const said = m.said, kind = m.pack.kind;
  return /\b(?:factor(?:y|ies)|manufactur\w*|fabricat\w*|we make|we produce)\b/i.test(said) ? bigFactory : /\b(?:wholesal\w*|distribut\w*|import\w*)\b/i.test(said) ? bigWholesale : kind === 'rides' ? bigLogistics : kind === 'shop' ? bigStores : kind === 'order' && !((x.places ?? 0) > 1) ? bigFactory : bigCompany; /* four laundromats are four places, and no factory */
}
const kept = new WeakMap<Industry, Map<string, Industry>>();
export function deepOf(x: Industry, size: Size, places?: number, how?: Industry['how']): Industry {
  if (x.size === size) return x; const id = `${size}|${places ?? ''}|${how ?? ''}`, mine = kept.get(x) ?? kept.set(x, new Map()).get(x)!, was = mine.get(id); if (was) return was;
  const from = places || how ? { ...x, places, how } : x, y = size === 'big' ? bigOf(from)(from) : { ...from, size }; mine.set(id, y); return y;
}
