/**
 * What came in at a big one, month by month. The bills in here are a handful with names and stories; a company with sixty people takes in much more, and his own lists say so ("Week by week", "Day by day").
 * So everything else that was paid stands here too, one bill for a day or a week at each place, the way a store closes its drawer. Payments, the numbers and every answer then say the same as his lists.
 * Seen on Dec 27: a dentist with four offices had $4,758 this month and nothing the month before. `node scripts/check-past.mjs`
 */
import type { Contact, Invoice, OwnList } from '@/types';
import { addDays, at, DAY, HOUR, startOfDay, weekday } from '../../hours';

/** A contact that is one of his own places, never a customer. */
export const OWN = 'our own';
export const isOwn = (c: Pick<Contact, 'tags'>) => c.tags.includes(OWN);
const round = (n: number) => Math.round(n * 100) / 100, wob = (k: number) => 0.97 + ((k * 7919) % 61) / 1000;
const short = (t: number) => new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), month = (t: number) => new Date(t).toLocaleDateString('en-US', { month: 'long' });
interface Sum { place: string; from: number; to: number; sum: number; name: string }

export function pastMoney<T extends { contacts: Contact[]; invoices: Invoice[]; lists: OwnList[] }>(d: T, now: number): T {
  const get = (l: OwnList | undefined, name: string) => l?.fields.find((f) => f.name === name)?.id ?? '', today = startOfDay(now), sums: Sum[] = [];
  const weeks = d.lists.find((l) => l.many === 'Week by week' && get(l, 'Came in') && get(l, 'Week from')), days = d.lists.find((l) => l.many === 'Day by day' && get(l, 'Day') && get(l, 'Cards')), flat = d.lists.find((l) => l.many === 'Apartments' && get(l, 'Rent') && get(l, 'Building')), big = d.lists.find((l) => l.many === 'Big clients' && get(l, 'Billed in 4 weeks')) ?? d.lists.find((l) => l.many === 'Firms' && get(l, 'Brought') && get(l, 'Loads')), first = new Date(now);
  /** The first of a month, so many back. */ const back = (k: number) => +new Date(first.getFullYear(), first.getMonth() - k, 1);
  let unit = 'Office';
  /** What one place takes in in a week on average, for the time before the list begins. */
  const before = (place: string, i: number, week: number, start: number) => { for (let k = 0; k < 7; k++) { const from = back(k), to = Math.min(back(k - 1), start); if (from >= start) continue; const all = (week / 7) * ((to - from) / DAY) * 0.957 ** k * wob(i * 3 + k); sums.push({ place, from, to: to - DAY, sum: all, name: to === back(k - 1) ? `Everything paid at ${place} in ${month(from)}` : `Everything paid at ${place}, ${short(from)} to ${short(to - DAY)}` }); } };

  if (weeks) {
    const p = weeks.fields[0], w = get(weeks, 'Week from'), c = get(weeks, 'Came in'); unit = p.name;
    (p.options ?? []).forEach((place, i) => {
      const rows = weeks.rows.filter((r) => r.values[p.id] === place).map((r) => ({ from: startOfDay(+new Date(String(r.values[w]))), came: Number(r.values[c]) || 0 })).sort((a, b) => b.from - a.from); if (!rows.length) return;
      for (const r of rows) sums.push({ place, from: r.from, to: r.from + 4 * DAY, sum: r.came, name: `Everything paid at ${place}, ${short(r.from)} to ${short(addDays(r.from, 6))}` });
      const avg = rows.slice(0, 4).reduce((n, r) => n + r.came, 0) / Math.min(4, rows.length); before(place, i, rows.reduce((n, r) => n + r.came, 0) / rows.length, rows[rows.length - 1].from);
      // this week, day by day until yesterday
      let n = 0; for (let day = addDays(rows[0].from, 7); day < today; day = addDays(day, 1)) if (startOfDay(weekday(at(day, 700))) === day) sums.push({ place, from: day, to: day, sum: (avg / 5) * wob(i * 5 + n++), name: `Everything paid at ${place}, ${short(day)}` });
    });
  } else if (days) {
    const p = days.fields[0], dd = get(days, 'Day'), money = ['Cash', 'Cards', 'Gift cards'].map((x) => get(days, x)).filter(Boolean), off = get(days, 'Given back'); unit = p.name;
    (p.options ?? []).forEach((place, i) => {
      const rows = days.rows.filter((r) => r.values[p.id] === place).map((r) => ({ day: startOfDay(+new Date(String(r.values[dd]))), sum: money.reduce((n, x) => n + (Number(r.values[x]) || 0), 0) - (Number(r.values[off]) || 0) })).sort((a, b) => b.day - a.day); if (!rows.length) return;
      for (const r of rows) if (r.day <= today) sums.push({ place, from: r.day, to: r.day, sum: r.sum, name: `The register at ${place}, ${short(r.day)}` });
      const from = rows[rows.length - 1].day; before(place, i, (rows.reduce((n, r) => n + r.sum, 0) / ((rows[0].day - from) / DAY + 1)) * 7, from);
    });
  } else if (flat) {
    const b = get(flat, 'Building'), rent = get(flat, 'Rent'), t = flat.fields.find((f) => f.type === 'customer' && f.name === 'Tenant')?.id ?? '', all = new Map<string, number>(); for (const r of flat.rows) if (r.values[t]) all.set(String(r.values[b]), (all.get(String(r.values[b])) ?? 0) + (Number(r.values[rent]) || 0));
    // this month: the ones who paid and have no bill of their own in here
    const paid = new Set(d.invoices.filter((v) => v.status === 'paid' && v.paidAt && +new Date(v.paidAt) >= back(0)).map((v) => v.contactId)), here = get(flat, 'Came in this month'), rest = new Map<string, number>(); for (const r of flat.rows) if (r.values[t] && !paid.has(String(r.values[t]))) rest.set(String(r.values[b]), (rest.get(String(r.values[b])) ?? 0) + (Number(r.values[here]) || 0));
    [...rest].forEach(([house, sum], i) => { const to = Math.min(addDays(back(0), 5 + (i % 4)), addDays(today, -1)); if (sum && to >= back(0)) sums.push({ place: 'All', from: back(0), to, sum, name: `Rent, ${house}, ${month(back(0))}` }); });
    unit = 'tenants'; [...all].forEach(([house, sum], i) => { for (let k = 1; k < 7; k++) sums.push({ place: 'All', from: back(k), to: addDays(back(k), 6 + (i % 5)), sum: sum * (1 - 0.006 * k) * (0.985 + ((i * 7 + k * 5) % 13) / 1000), name: `Rent, ${house}, ${month(back(k))}` }); });
  }
  /** Who gets a bill every month anyway: the same firm, the months before. */
  const months: Invoice[] = []; if (!weeks && !days && big) { const who = big.fields.find((f) => f.type === 'customer')?.id ?? '', m = get(big, 'Billed in 4 weeks') || get(big, 'Brought'), out = big.many === 'Big clients';
    const all = big.rows.reduce((n, r) => n + (Number(r.values[m]) || 0), 0), came = d.invoices.reduce((n, v) => n + (v.status === 'paid' && v.paidAt && +new Date(v.paidAt) >= back(0) ? v.total : 0), 0), part = all ? Math.min(1, Math.max(0.4, (came * 1.02) / all)) : 1; // most of this month's bills are still open: the months before are what was paid, not what was billed
    big.rows.forEach((r, i) => { const id = String(r.values[who] ?? ''), sum = (Number(r.values[m]) || 0) * part; if (!id || !sum) return; for (let k = 1; k < 7; k++) { const has = d.invoices.filter((v) => v.contactId === id && v.status === 'paid' && v.paidAt && +new Date(v.paidAt) >= back(k) && +new Date(v.paidAt) < back(k - 1)).reduce((n, v) => n + v.total, 0), left = sum * 0.96 ** k * wob(i * 3 + k) - has; if (left > sum * 0.1) months.push(bill(`p${i}_${k}`, id, `${out ? 'Your people' : 'All loads'} in ${month(back(k))}`, left, back(k), addDays(back(k), 17 + (i % 9)))); } }); }
  if (!sums.length && !months.length) return d;

  const places = [...new Set(sums.map((x) => x.place))], used = new Set(d.contacts.map((c) => c.phone)), some = d.contacts[0]; let line = 100;
  const contacts: Contact[] = places.map((place, i) => { let phone = ''; do phone = `(845) 555-0${++line}`; while (used.has(phone)); const made = new Date(addDays(today, -900)).toISOString(); return { id: `c_own_${i + 1}`, firstName: place, lastName: place.toLowerCase().includes(unit.toLowerCase()) ? '' : unit.toLowerCase(), email: '', phone, tags: [OWN], source: some?.source ?? 'Phone', ownerId: some?.ownerId ?? 'u_me', dnd: true, createdAt: made, lastActivityAt: new Date(now - 3 * HOUR).toISOString(), customFields: {} }; });
  /** How it got paid: big sums from the bank or by check, the counter mostly by card. */
  function way(name: string, n: number, total: number): Invoice['paidBy'] { return (/^Everything/.test(name) ? (['check', 'card', 'card', 'bank'] as const)[n % 4] : total >= 10000 ? (n % 3 ? 'bank' : 'check') : n % 4 ? 'card' : 'check'); }
  function bill(id: string, contactId: string, name: string, sum: number, from: number, paid: number): Invoice { const total = round(sum), end = Math.min(weekday(at(startOfDay(paid), 1050)), now - HOUR), t = Math.min(end - HOUR, weekday(at(startOfDay(from), 600))); return { id: `inv_past_${id}`, number: `INV-0${id.replace(/\D/g, '').padStart(3, '0')}`, name, contactId, status: 'paid', issuedAt: new Date(t).toISOString(), sentAt: new Date(t).toISOString(), dueAt: new Date(end).toISOString(), lineItems: [{ productId: '', name, qty: 1, unitPrice: total }], subtotal: total, tax: 0, total, paidAt: new Date(end).toISOString(), paidBy: way(name, Number(id.replace(/\D/g, '') || 0), total) } as Invoice; }
  const own = sums.filter((x) => x.sum > 1).map((x, i) => bill(String(i + 1), `c_own_${places.indexOf(x.place) + 1}`, x.name, x.sum, x.from, Math.max(x.from, x.to)));
  return { ...d, contacts: [...d.contacts, ...contacts], invoices: [...d.invoices, ...own, ...months].sort((a, b) => +new Date(b.issuedAt) - +new Date(a.issuedAt)) };
}
