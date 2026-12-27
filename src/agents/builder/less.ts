/**
 * THE BIG KLEEGR GETS SMALL ("The system needs to showcase a minimalistic system. By default it shouldn't show more things than it needs."). What stands in his menu at the beginning: who his customers are and everything they write.
 * The rest leaves, with one sentence that names what he plainly doesn't need, and waits under "More". Every piece that's built brings its own line back.
 */
import type { Part } from '@/assistant/plan';
import { nowIndustry } from '@/store/industry';
import type { Notes } from '../index';
import { up } from './words';

/** Always there: the first page, and who his customers are. */
export const BASE = ['/', '/contacts'];
/** Where a piece stands in the menu. Who sees what stands in Settings and the page for the boss on the dashboard: no line of their own. */
export function menuOf(p: { kind: Part['kind'] | 'inbox'; page: string; from?: string }): string[] {
  switch (p.kind) { case 'inbox': return ['/conversations']; case 'pipeline': return ['/opportunities']; case 'automation': return ['/automations?tab=workflows']; case 'calendar': return ['/calendars']; case 'bill': return ['/payments?tab=invoices']; case 'form': return ['/sites?tab=forms']; case 'agent': return ['/ai/voice']; case 'object': return p.from ? [`/lists/${p.from}`] : []; case 'report': return p.page === '/' ? [] : ['/reporting?tab=custom']; default: return []; }
}
/** What most don't need, the most surprising first. `not`: whoever says something like this, or has such a trade, does need it. */
const AWAY: { id: string; name: string; not: RegExp; trades?: RegExp }[] = [
  { id: 'courses', name: 'courses', not: /\bcourse|\bteach|\blesson|\bcoach|\btrain(?:er|ing)|\bmembers?\b|\bstudents?\b|\bclass(?:es)?\b/i, trades: /coach|school|gym|day care|camp|tutor|music/i }, { id: 'store', name: 'an online store', not: /\bonline|\bweb ?(?:site|shop|store)|\bshopify|\bamazon|\be-?commerce|\bstores?\b|\bshops?\b|\bsell\b/i, trades: /store|shop|retail|e-?commerce|wholesale|bakery|goods|distribut/i },
  { id: 'ads', name: 'ads', not: /\bads?\b|\badvertis|\bmarketing|\bfacebook|\binstagram|\bgoogle\b|\bsocial/i, trades: /marketing|e-?commerce|agency/i }, { id: 'field', name: 'routes for technicians', not: /\btechnicians?\b|\bservice calls?\b|\broutes?\b|\bvans?\b|\bdispatch|\binstall|\brepair/i, trades: /home|electric|contract|construct|plumb|hvac|clean|repair|alarm|elevator|pest|lawn|mov(?:er|ing)|truck|deliver/i },
  { id: 'partners', name: 'an affiliate program', not: /\baffiliate|\breferr/i }, { id: 'webinars', name: 'webinars', not: /\bwebinar|\bspeak/i }, { id: 'coupons', name: 'coupons', not: /\bcoupon|\bdiscount|\bstores?\b|\bshops?\b/i, trades: /store|shop|retail|e-?commerce|restaurant|salon/i },
];
/** Why he plainly doesn't need it, in the trades where one smiles about it. */
const SMILE: [RegExp, string, string][] = [[/construct|contract|build/i, 'store', 'Nobody puts @ in a shopping cart, so the online store is out.'], [/property|real estate/i, 'store', 'Nobody puts an apartment in a shopping cart, so the online store is out.'], [/staffing|home care/i, 'store', 'You send people, not packages, so the online store is out.'], [/law|account|insurance|mortgage|tax/i, 'store', 'You sell advice, not boxes, so the online store is out.'], [/dent|medical|doctor|clinic|health|therap|nursing|ambulette/i, 'store', 'Patients don\'t come with a shopping cart, so the online store is out.']];
const THING: [RegExp, string][] = [[/kitchen/i, 'a kitchen'], [/bath/i, 'a bathroom'], [/roof/i, 'a roof'], [/window|glass/i, 'a window that has to fit'], [/pool/i, 'a pool'], [/deck|porch/i, 'a deck'], [/basement/i, 'a basement'], [/house|home|villa/i, 'a house'], [/remodel|renovat|repair|paint/i, 'a renovation']];
export function lessOf(n: Notes): { out: string[]; names: string[]; say: string } {
  const x = nowIndustry(), all = [n.does, ...n.hurts, ...n.today, ...n.said.filter((y) => y.who === 'he').map((y) => y.text)].join('. '), key = `${x?.key ?? ''} ${x?.label ?? ''}`, l = AWAY.filter((a) => !a.not.test(all) && !a.trades?.test(key)), smile = SMILE.find(([r, id]) => r.test(key) && l.some((a) => a.id === id)), rest = l.filter((a) => a.id !== smile?.[1]).map((a) => a.name).slice(0, smile ? 2 : 3);
  return { out: l.map((a) => a.id), names: l.map((a) => a.name), say: `Kleegr can do a lot more than you need. ${smile ? smile[2].replace('@', THING.find(([r]) => r.test(n.does))?.[1] ?? 'a building') : `${rest.length > 1 ? `${up(rest.slice(0, -1).join(', '))} and ${rest[rest.length - 1]}` : up(rest[0] ?? 'What you never use')}: all of that is out.`}` };
}
