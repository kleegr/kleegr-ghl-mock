/**
 * Lane 7. Every trade, ready in full. `openIndustry` turns the whole system into one of them,
 * `findIndustry` hears which one he means.
 */
import { everybody, rowsOf, whenFrom, type Industry, type KitPlan, type Rows, type Size } from './kit';
import { accounting } from './accounting';
import { autoRepair } from './auto-repair';
import { OFFICE_WORDS } from './office-words';
import { construction } from './construction';
import { onlineStore } from './e-commerce';
import { electricians } from './electricians';
import { homeServices } from './home-services';
import { insurance } from './insurance';
import { lawFirm } from './law-firm';
import { mortgage } from './mortgage';
import { medicalDental } from './medical-dental';
import { propertyManagement } from './property-management';
import { realEstate } from './real-estate';
import { restaurant } from './restaurant';
import { retail } from './retail';
import { soloContractor } from './solo-contractor';
import { wigSalon } from './salon-spa';
import { staffing } from './staffing';

import { coaching } from './coaching';
import { eventVenue } from './event-venue';
import { gym } from './gym';
import { marketingAgency } from './marketing-agency';
import { nonprofit } from './nonprofit';
import { school } from './school';
import { travelAgency } from './travel-agency';

import { withOff } from './fill';
import { hears, learn } from './hears';
import { madeOf } from './made/now';
import { deepOf, sizes } from './deep';

export const INDUSTRIES: Industry[] = [staffing, construction, homeServices, electricians, soloContractor, propertyManagement, insurance, accounting, medicalDental, realEstate, retail, wigSalon, autoRepair, lawFirm, mortgage, restaurant, onlineStore, coaching, eventVenue, gym, marketingAgency, nonprofit, school, travelAgency].filter(Boolean);
INDUSTRIES.forEach((x) => x.hears && learn(x.key, x.hears));
const byKey = new Map(INDUSTRIES.map((x) => [x.key, x]));
/** `size`: the big one of that trade, when there is one. Nothing said: as big as the one that's open right now. */
export const industryOf = (key?: string, size: Size | '' = sizes.now(key), places: number | undefined = sizes.places(key), how: Industry['how'] = sizes.how(key)): Industry | undefined => { const x = key ? byKey.get(key) ?? madeOf(key)?.industry : undefined; return x && size ? deepOf(x, size, places, how) : x; };

const labelOf = (key: string) => byKey.get(key)?.label ?? key;
/** "I have a place that sends out workers": the one he is, for sure (hears.ts). Garage doors are no car shop: then nothing comes back. */
export function findIndustry(said: string): Industry | undefined {
  const t = said.trim().toLowerCase(), x = INDUSTRIES.find((y) => y.key === t || y.label.toLowerCase() === t); return x ?? industryOf(hears(said, labelOf).key);
}
/** It isn't sure what he is: the one it could be, and the question that settles it. */
export const askIndustry = (said: string) => (findIndustry(said) ? undefined : hears(said, labelOf).ask);
/** The plan that makes the whole account. `kit` tells seed.ts whose own things go over it. */
export const planOf = (x: Industry, now = Date.now()): KitPlan & { kit: string } => { const t = whenFrom(now), plan = x.plan(t), office = x.office ?? OFFICE_WORDS[x.key]; return { ...plan, rules: withOff(x, plan.rules), products: [...plan.products, ...(office?.shop.add ?? []).map(([name, price]) => ({ name, price }))], office, kit: x.key, size: x.size, ...(x.places || x.how ? { told: { places: x.places, how: x.how } } : {}), people: everybody(x.kit(t), x.size === 'big') }; };
export const lookOf = (x: Industry) => ({ names: { ...x.names, 'Your business': x.special.name }, uses: x.uses, menu: x.away.map((path) => ({ path, hidden: true })), pinned: x.top.map((p) => (p === 'special' ? '/special' : p)) });
/** How the assistant (src/assistant/ready.ts) takes a trade off the shelf. The plan is made fresh each time, so its Mondays are the coming ones. */
export const trades = INDUSTRIES.map((x) => ({ id: x.key, name: x.label, first: true, offers: x.offers.map((o) => o.say), get plan() { return planOf(x); } }));
export const findTrade = (words: string) => { const x = findIndustry(words); return x && trades.find((t) => t.id === x.key); };
/** What doesn't go together right now, his numbers right now. Both out of the records, never written down. */
export const clashes = (x: Industry | undefined, d: Rows['data']) => (x ? x.clash(rowsOf(d)) : []);
export const figures = (x: Industry | undefined, d: Rows['data']) => (x ? x.numbers(rowsOf(d)) : []);
export type { Industry, Special, Offer, Clash, Figure, View } from './kit';
