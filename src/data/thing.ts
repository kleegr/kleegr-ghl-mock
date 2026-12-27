/** One thing of his to show something with: it has a price, and its name reads well in the middle of a sentence. Never a gift card, a look for free or a counter hour. */
import type { Product } from '@/types';

const NOT = /[,;]|deposit|gift card|\bfee\b|somebody|hurts|\blook|first |\bhour|\bcall|copy of|child|no heat|accident|\bleak|order it|hemming/i;
export function thingOf(s: { products: Product[] }, said = ''): Product | undefined {
  const w = said.trim().toLowerCase(), l = s.products, hit = w ? l.find((p) => p.name.toLowerCase() === w) ?? l.find((p) => p.name.toLowerCase().includes(w)) ?? l.find((p) => w.includes(p.name.toLowerCase())) : undefined; if (w) return hit;
  const good = l.filter((p) => p.price >= 15 && p.name.length < 34 && !NOT.test(p.name)); return good[0] ?? l.find((p) => p.price > 0) ?? l[0];
}
/** "Boiler service" in the middle of a sentence. */
export const inside = (p: Product) => (/^[A-Z][a-z]/.test(p.name) ? p.name[0].toLowerCase() + p.name.slice(1) : p.name);
