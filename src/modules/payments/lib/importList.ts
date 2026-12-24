import type { Product } from '@/types';
export interface Row { name: string; price: number; minutes?: number; service: boolean }
const split = (line: string) => (line.match(/("([^"]|"")*"|[^,;\t]*)([,;\t]|$)/g) ?? []).map((c) => c.replace(/[,;\t]$/, '').trim().replace(/^"(.*)"$/, '$1').replace(/""/g, '"')).filter((c, k, l) => c || k < l.length - 1);
/** A price list as people have it: "Name, price, minutes" on each line, commas, semicolons or tabs. A line of headings is left out. */
export function readList(text: string): { rows: Row[]; bad: string[] } {
  const rows: Row[] = [], bad: string[] = [];
  text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).forEach((line, i) => {
    const cells = split(line);
    const at = cells.findIndex((c, k) => k > 0 && /^\$?\s*\d[\d,]*(\.\d+)?$/.test(c));
    if (at < 0) { if (i || !/name|price|item|service|product/i.test(line)) bad.push(line); return; }
    const minutes = Number(cells[at + 1]?.match(/^\d+/)?.[0]) || undefined;
    rows.push({ name: cells.slice(0, at).filter(Boolean).join(', '), price: Number(cells[at].replace(/[^\d.]/g, '')), minutes, service: !!minutes });
  });
  return { rows: rows.filter((r) => r.name), bad };
}

export interface OrderRow { who: string; name: string; productId?: string; qty: number; price: number; at: Date }
/** Orders as another program gives them out: "Customer, product, how many, day", and a price at the end when the product isn't on the list. */
export function readOrders(text: string, products: Product[]): { rows: OrderRow[]; bad: string[] } {
  const rows: OrderRow[] = [], bad: string[] = [];
  text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).forEach((line, i) => {
    const [who = '', what = '', ...rest] = split(line); if (!i && /customer|name/i.test(who) && !products.some((p) => p.name.toLowerCase() === what.toLowerCase())) return;
    const p = products.find((x) => x.name.toLowerCase() === what.toLowerCase()), numbers = rest.filter((x) => /^\$?\s*\d[\d,]*(\.\d+)?$/.test(x)).map((x) => Number(x.replace(/[^\d.]/g, ''))), day = rest.find((x) => /[a-z]{3}|[-/]/i.test(x) && !Number.isNaN(+new Date(x))), at = day ? new Date(`${day}${/\d{4}-\d\d-\d\d$/.test(day) ? 'T12:00:00' : ''}`) : new Date(), price = numbers[1] ?? p?.price;
    if (!who || !what || price === undefined) { bad.push(line); return; } if (!/\d:\d/.test(day ?? '') && day) at.setHours(12, 0, 0, 0); rows.push({ who, name: p?.name ?? what, productId: p?.id, qty: Math.max(1, Math.round(numbers[0] ?? 1)), price, at: +at > Date.now() ? new Date() : at });
  });
  return { rows, bad };
}
