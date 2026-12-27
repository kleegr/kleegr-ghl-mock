/**
 * Lane DATA. What every big one is built with: the trade's own file stays as it is, and this puts the rest around it. New chats, rules and tasks come first, the rest comes after his own.
 */
import { ALL_PEOPLE } from '../../people';
import { money, whoIs, type First, type Industry, type Kit, type KitPlan, type Rows, type When } from '../kit';
import { BUYERS, NEW_BUYERS } from './accounts.model';
import { add, cent, luck, pick, working } from './make';

export const planOn = (base: KitPlan, m: Partial<KitPlan>): KitPlan => ({
  ...base, ...m, chats: [...(m.chats ?? []), ...base.chats], rules: [...(m.rules ?? []), ...base.rules], faq: [...base.faq, ...(m.faq ?? [])], calendars: [...base.calendars, ...(m.calendars ?? [])], gaps: [...base.gaps.slice(0, 1), ...(m.gaps ?? base.gaps.slice(1))],
  lists: m.lists ? [base.lists[0], ...m.lists, ...base.lists.slice(1).filter((l) => !m.lists!.some((q) => q.many === l.many))] : base.lists, projects: [...base.projects.slice(0, 2), ...(m.projects ?? [])],
});
export const kitOn = (base: Kit, m: Partial<Kit>, projects = 0): Kit => ({
  ...base, ...m, roles: [...base.roles, ...(m.roles ?? []).filter((r) => !base.roles.includes(r))], companies: [...base.companies, ...(m.companies ?? []).filter(([n], i, l) => !base.companies.some(([c]) => c === n) && l.findIndex(([c]) => c === n) === i)], people: { ...base.people, ...(m.people ?? {}) },
  boards: [...base.boards, ...(m.boards ?? [])], dates: [...base.dates, ...(m.dates ?? [])], bills: [...base.bills, ...(m.bills ?? [])], prices: [...base.prices, ...(m.prices ?? [])], papers: [...base.papers, ...(m.papers ?? [])], calls: [...base.calls, ...(m.calls ?? [])], tickets: [...base.tickets, ...(m.tickets ?? [])],
  tasks: [...(m.tasks ?? []).filter((q) => q[2] < 0), ...base.tasks.filter((q) => q[2] < projects), ...(m.tasks ?? []).filter((q) => q[2] >= 0)], projects: [...(base.projects ?? []).slice(0, 2), ...(m.projects ?? [])], forms: [...base.forms, ...(m.forms ?? [])], snippets: [...base.snippets, ...(m.snippets ?? [])], wants: { ...base.wants, ...(m.wants ?? {}) }, says: { ...base.says, ...(m.says ?? {}) },
});

/** Who's still free in that trade: nobody knows him there yet, he's only a name in the contacts. */
export function free(k: Kit, plan: KitPlan, taken: First[] = []): First[] {
  const text = JSON.stringify([plan.chats, plan.lists.map((l) => l.rows.filter((r) => r.some((c) => typeof c === 'string' && /^@|#/.test(c)))), k.boards, k.dates, k.bills, k.prices, k.papers, k.calls, k.tickets, k.tasks, k.says, k.signed]);
  return ALL_PEOPLE.map(([n]) => n).filter((n) => !k.people[n] && !k.says[n] && !taken.includes(n) && !new RegExp(`\\b${n}\\b`).test(text));
}
/** Those who buy here for themselves, not for a firm: for what a private customer does. */
export const buys = (k: Kit, not: First[] = []): First[] => ALL_PEOPLE.map(([n]) => n).filter((n) => !BUYERS.some((b) => b.who === n) && !NEW_BUYERS.some((b) => b[0] === n) && !not.includes(n) && whoIs(k, n)[0] === k.roles[0] && !k.says[n]);

export const TOWNS = ['Monsey', 'Spring Valley', 'Monroe', 'Lakewood', 'Brooklyn', 'Passaic'], RUNS = ['Mindy Frankel', 'Ruchy Wieder', 'Shea Grossman', 'Dovi Lerner', 'Chaya Adler', 'Sruly Roth'];
export const FIRMS: [First, string][] = [['Nathan', 'Northfield Supply'], ['Stuart', 'Harbor Goods Co.'], ['Alan', 'Eastway Makers'], ['Elena', 'Silver Creek Trading'], ['Brian', 'Hudson Bay Imports'], ['Derek', 'Westfield Factory']];
export const COUNT = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
export const big = (w: string) => w.charAt(0).toUpperCase() + w.slice(1);
export const short = (n: string) => n.split(',')[0];

/** What he sells, for the big sums: his own things with a price, without fees and small service. */
export const goodsOf = (p: KitPlan, n = 8) => [...p.services, ...p.products].filter((g) => g.price > 0 && !/fee|deposit|gift card|deliver|a month|\ba visit|tip\b|late\b|rush/i.test(g.name)).slice(0, n);

const HIS = 'Yanky Mendel Ari Chesky Motty Nachman Lazer Hershel Binyomin Gershon Akiva Yechiel Feivel Daniel Luis Marco Kevin Jorge Andre Tyler'.split(' '), HERS = 'Chaya Suri Shaindy Goldie Frimet Zissy Dobby Baila Gella Henny Breindy Libby Laura Gail Denise Paula Donna Ana Lucia Tina'.split(' '), LAST = 'Adler Bloom Deutsch Ehrlich Fogel Glick Hoffman Kohn Landau Nussbaum Pollak Rand Teller Vogel Beck Eisen Hecht Lopez Rivera Santos Brown Diaz Ortiz Allen'.split(' ');
/** `men`: out in the field, on the truck, on the machines. */
export interface Worker { name: string; place: string; does: string; hours: number; since: number }
export function crewOf(key: string, groups: { place: string; n: number; runs?: string; does: string[]; men?: boolean }[], not: string[] = []): Worker[] {
  const used = new Set<string>(not), out: Worker[] = [];
  for (const g of groups) for (let k = 0; k < g.n; k++) {
    let name = k === 0 && g.runs ? g.runs : '', q = 0; while (!name || (used.has(name) && !(k === 0 && g.runs))) { const w = `${key}${g.place}${k}${q++}`; name = `${pick(g.men || luck(w) > 0.55 ? HIS : HERS, `${w}f`)} ${pick(LAST, `${w}l`)}`; }
    used.add(name); out.push({ name, place: g.place, does: k === 0 && g.runs ? 'Runs it' : g.does[(k - (g.runs ? 1 : 0)) % g.does.length], hours: g.men ? 40 : [40, 32, 24, 40, 40, 28][Math.floor(luck(`${name}h`) * 6)], since: -60 - Math.round(luck(`${name}s`) * 2600) });
  }
  return out;
}

export interface Po { no: string; who: First; firm: string; what: string; qty: number; cost: number; amount: number; down: number; comes: number; stands: 'We plan it' | 'Needs your yes' | 'Sent' | 'On the way' | 'Here' | 'Late'; to: string }
export interface MakerBill { no: string; who: First; firm: string; po: string; amount: number; due: number; stands: 'Came in' | 'Needs your yes' | 'Ready to pay' | 'Paid' | "Doesn't match"; note: string }
/** What gets bought: each supplier brought something, brings something, and one order waits. The bill has to say the same as the order. */
export function buying(t: When, o: { key: string; goods: { name: string; cost: number }[]; from?: [First, string][]; qty: [number, number]; to: string[]; limit?: number; first?: number }) {
  const near = working(t), limit = o.limit ?? 10000, from = o.from ?? FIRMS, pos: Po[] = [], bills: MakerBill[] = []; let no = o.first ?? 700, vb = 5200;
  from.forEach(([who, firm], i) => {
    ([[-26 - i * 2, 'Here'], [-9 + i, 'Here'], [i === 1 ? -3 : 6 + i * 3, i === 1 ? 'Late' : 'On the way'], [34 + i * 6, '']] as [number, Po['stands'] | ''][]).forEach(([comes, st], k) => {
      const g = o.goods[(i + k * 3) % o.goods.length], qty = Math.max(1, Math.round((o.qty[0] + luck(`${o.key}${firm}${k}`) * (o.qty[1] - o.qty[0])) / 5) * 5), amount = cent(qty * g.cost), stands = st || (amount >= limit ? 'Needs your yes' : i % 2 ? 'We plan it' : 'Sent'), down = stands === 'We plan it' || stands === 'Needs your yes' ? 0 : cent(amount * 0.25), p: Po = { no: `PO-${++no}`, who, firm, what: g.name, qty, cost: g.cost, amount, down, comes: near(comes), stands, to: pick(o.to, `${firm}${k}`) };
      pos.push(p); if (stands !== 'Here') return; const rest = cent(amount - down), odd = i === 2 && k === 1; bills.push({ no: `B-${++vb}`, who, firm, po: p.no, amount: odd ? cent(rest + 480) : rest, due: near(comes + 30), stands: k === 0 ? 'Paid' : odd ? "Doesn't match" : rest >= limit ? 'Needs your yes' : i % 2 ? 'Ready to pay' : 'Came in', note: odd ? 'Less came than the bill says: $480 too much' : '' });
    });
  });
  return { pos, bills };
}
export const PO_STEP = { 'We plan it': 1, 'Needs your yes': 2, Sent: 3, 'On the way': 4, Late: 4, Here: 5 } as const;

/** Big sums without the cents: that's how a boss reads them. */
export const whole = (n: number) => money(Math.abs(n) >= 1000 ? Math.round(n) : n);
export const sumOf = (r: Record<string, unknown>[], f: string) => add(r, (q) => Number(q[f]) || 0);
/** Everything in these lists that waits for his yes. */
export const waiting = (d: Rows, lists: string[]) => lists.flatMap((l) => d.rows(l)).filter((r) => r['Stands at'] === 'Needs your yes');
export const wrongBills = (d: Rows) => d.rows('Bills from makers').filter((b) => b['Stands at'] === "Doesn't match").map((b) => ({ facts: `The bill ${b.Number} from ${b.Maker} doesn't match the order ${b['Our order']}: ${String(b['Good to know']).charAt(0).toLowerCase()}${String(b['Good to know']).slice(1)}.`, records: [{ kind: 'row' as const, id: String(b.id) }] }));
export const about = (t: { people?: number; places?: number; jobs?: number }, places: string, jobs = 'jobs at once') => [t.places && t.places > 1 ? `${COUNT[t.places] ?? t.places} ${places}` : '', t.people ? `${t.people} people` : '', t.jobs ? `${t.jobs} ${jobs}` : ''].filter(Boolean).join(' and ').replace(/^./, (c) => c.toUpperCase());
export type Big = (x: Industry) => Industry;
