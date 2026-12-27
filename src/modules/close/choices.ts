/**
 * The three questions of the real form, word for word. The real side sends its own list (`look`), this one stands there until then and without internet.
 * 42 kinds of business don't fit where he can see them all at once, so the ones he knows from the bottom of the screen come first, by the same
 * short name; what gets sent is always the form's own word. "Something else" opens the rest.
 */
import { tradeButtons } from '@/store/industry';
import { industryOf } from '@/data/industries';
import { TEMPLATES } from '@/data/industries/templates';
import type { Choices } from './real';

export const OWN: Choices = {
  workers: ['Just me', '2 to 5', '6 to 10', '11 to 25', '26 to 50', '51 to 100', 'More than 100'],
  systems: ['Yes', 'No', "No, but I'm interested."],
  trades: ['Accounting and taxes', 'Advertising and marketing', 'Architecture and engineering', 'Auto repair', 'Bakery and catering', 'Beauty and wellness', 'Car sales and leasing', 'Cleaning services', 'Clothing and shoes', 'Construction and contracting', 'Consulting', 'Education and schools', 'Electrician', 'Event halls and planning', 'Finance and loans', 'Furniture and home goods', 'Grocery and food', 'Health care and medical', 'Home care', 'Import and export', 'Insurance', 'IT and software', 'Jewelry', 'Landscaping', 'Law firm', 'Manufacturing', 'Moving and storage', 'Nonprofit and community', 'Online store', 'Photography and video', 'Plumbing, heating and cooling', 'Printing and signs', 'Property management', 'Real estate', 'Restaurant', 'Retail store', 'Security services', 'Staffing and HR', 'Travel', 'Trucking and delivery', 'Wholesale and distribution', 'Other'],
};
/** The ready businesses, by the word the real form has for them. */
const WORD: Record<string, string> = { construction: 'Construction and contracting', 'solo-contractor': 'Construction and contracting', 'home-services': 'Plumbing, heating and cooling', electricians: 'Electrician', staffing: 'Staffing and HR', 'property-management': 'Property management', insurance: 'Insurance', accounting: 'Accounting and taxes', 'medical-dental': 'Health care and medical', 'real-estate': 'Real estate', mortgage: 'Finance and loans', 'law-firm': 'Law firm', 'auto-repair': 'Auto repair', 'e-commerce': 'Online store', retail: 'Retail store', restaurant: 'Restaurant', 'salon-spa': 'Beauty and wellness' };
export interface Named { word: string; label: string }
/** First the ones he knows from the bottom row, then what "Something else" opens. */
export function sorted(trades: string[]): { first: Named[]; rest: string[] } {
  const first = TEMPLATES.map((x) => ({ label: x.short, word: WORD[x.key] })).filter((x) => trades.includes(x.word)), known = new Set(first.map((x) => x.word));
  return { first, rest: trades.filter((x) => !known.has(x)) };
}
/** The business that's open right now, as the form calls it. One the AI built on the spot: the first real word they share ("Bakery" is "Bakery and catering"). */
export function wordFor(label: string | undefined, trades: string[]): string | undefined {
  if (!label) return undefined; const b = tradeButtons().find((x) => x.label === label), w = b && (WORD[b.key] ?? industryOf(b.key)?.word); if (w && trades.includes(w)) return w;
  const parts = (x: string) => x.toLowerCase().split(/[^a-z]+/).filter((y) => y.length > 3).map((y) => y.replace(/(ies|y|s)$/, '')), l = parts(label); return trades.find((x) => parts(x).some((y) => l.includes(y)));
}
