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

export interface StarRow { productId: string; author: string; rating: number; title: string; body: string; at: string }
/** Reviews out of another shop: "product, who, stars, words, day", in any order that makes sense. */
export function readStars(text: string, products: Product[]): { rows: StarRow[]; bad: string[] } {
  const rows: StarRow[] = [], bad: string[] = [];
  text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).forEach((line, i) => {
    const cells = split(line).filter(Boolean), at = cells.findIndex((c) => products.some((p) => p.name.toLowerCase() === c.toLowerCase())), n = cells.findIndex((c, k) => k !== at && /^[1-5]( stars?)?$/i.test(c)); if (at < 0 || n < 0) { if (i || !/product|author|rating|stars/i.test(line)) bad.push(line); return; }
    const day = cells.findIndex((c, k) => k !== n && k !== at && /\d/.test(c) && !Number.isNaN(+new Date(c))), rest = cells.filter((_, k) => k !== at && k !== n && k !== day), when = day >= 0 ? new Date(cells[day]) : new Date();
    rows.push({ productId: products.find((p) => p.name.toLowerCase() === cells[at].toLowerCase())!.id, author: rest[0] ?? 'Customer', rating: parseInt(cells[n], 10), title: rest.length > 2 ? rest[1] : '', body: rest.slice(rest.length > 2 ? 2 : 1).join(', '), at: new Date(Math.min(Date.now(), +when)).toISOString() });
  });
  return { rows, bad };
}

export interface BillRow { who: string; name: string; price: number; due?: Date; paid: boolean }
/** Bills out of another program: "customer, what for, amount, due day, paid". */
export function readBills(text: string): { rows: BillRow[]; bad: string[] } {
  const rows: BillRow[] = [], bad: string[] = []; /* $1,200 is one number */ text.replace(/(\d),(\d{3})(?=\D|$)/g, '$1$2').split(/\r?\n/).map((l) => l.trim()).filter(Boolean).forEach((line, i) => {
    const cells = split(line).filter(Boolean), n = cells.findIndex((c, k) => k > 0 && /^\$?\s*\d[\d,]*(\.\d+)?$/.test(c)); if (n < 1) { if (i || !/customer|name|amount|invoice/i.test(line)) bad.push(line); return; }
    const rest = cells.slice(n + 1), day = rest.find((c) => /[a-z]{3}|[-/]/i.test(c) && !/paid|open/i.test(c) && !Number.isNaN(+new Date(c))), due = day ? new Date(`${day}${/^\d{4}-\d\d-\d\d$/.test(day) ? 'T17:00:00' : ''}`) : undefined; if (due && !/\d:\d/.test(day!)) due.setHours(17, 0, 0, 0);
    rows.push({ who: cells[0], name: cells.slice(1, n).join(', ') || 'Invoice', price: Number(cells[n].replace(/[^\d.]/g, '')), due, paid: rest.some((c) => /^(paid|yes)$/i.test(c)) });
  });
  return { rows, bad };
}

export interface PayRow { who: string; name: string; amount: number; at: Date; how: 'card' | 'check' | 'cash' | 'bank' }
/** Payments: "customer, amount, day, how, what for", in any order after the name. */
export function readPays(text: string): { rows: PayRow[]; bad: string[] } {
  const rows: PayRow[] = [], bad: string[] = []; text.replace(/(\d),(\d{3})(?=\D|$)/g, '$1$2').split(/\r?\n/).map((l) => l.trim()).filter(Boolean).forEach((line, i) => {
    const cells = split(line).filter(Boolean), n = cells.findIndex((c, k) => k > 0 && /^\$?\s*\d[\d,]*(\.\d+)?$/.test(c)); if (n < 1 || !(Number(cells[n].replace(/[^\d.]/g, '')) > 0)) { if (i || !/customer|name|amount|date/i.test(line)) bad.push(line); return; }
    const rest = cells.filter((_, k) => k && k !== n), day = rest.find((c) => /[-/]|\b[a-z]{3,9} \d/i.test(c) && /\d/.test(c) && !Number.isNaN(+new Date(c))), word = rest.find((c) => /^(credit |debit )?(card|check|cheque|cash|bank|bank transfer|zelle|wire|ach)$/i.test(c)), at = day ? new Date(/^\d{4}-\d\d-\d\d$/.test(day) ? `${day}T12:00:00` : day) : new Date(); if (day && !/\d:\d/.test(day)) at.setHours(12, 0, 0, 0);
    rows.push({ who: cells[0], amount: Number(cells[n].replace(/[^\d.]/g, '')), at: +at > Date.now() ? new Date() : at, how: /che/i.test(word ?? '') ? 'check' : /cash/i.test(word ?? '') ? 'cash' : /bank|zelle|wire|ach/i.test(word ?? '') ? 'bank' : 'card', name: rest.filter((c) => c !== day && c !== word).join(', ') || 'Payment' });
  });
  return { rows, bad };
}
