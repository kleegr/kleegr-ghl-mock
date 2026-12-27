/**
 * Lane DATA. What every big one is built with: the trade's own file stays as it is, and this puts the rest around it. New chats, rules and tasks come first, the rest comes after his own.
 */
import { ALL_PEOPLE } from '../../people';
import { money, P, whoIs, type First, type Industry, type Kit, type KitList, type KitPlan, type KitRule, type Rows, type When } from '../kit';
import { BUYERS, NEW_BUYERS, type Buyer } from './accounts.model';
import { add, cent, luck, pick, working } from './make';

/** On a tall screen six columns are there at once. So what decides stands first: what it is, where it stands, the sum that counts. The rest comes after it, in its order. */
const FIRST = ['What', 'Firm', 'Shop', 'Building', 'Patient', 'Stands at', 'Good ones', 'Still to make', 'Still open', 'Still missing', 'Still free', 'Left to spend', 'Stays with us', 'Goes to the owner', 'Left to sell', 'Left over', 'Against the goal', 'Together', 'All together', 'Worth', 'Bill', 'Amount', 'Price', 'Room left'];
export function front(l: KitList): KitList {
  if (l.fields.length < 8) return l; const at = l.fields.map((_, i) => i), rank = (i: number) => { const n = FIRST.indexOf(l.fields[i].name); return n < 0 ? 99 : n; }, lead = at.slice(1).filter((i) => rank(i) < 99).sort((a, b) => rank(a) - rank(b)).slice(0, 4), order = [0, ...lead, ...at.slice(1).filter((i) => !lead.includes(i))];
  return { ...l, fields: order.map((i) => l.fields[i]), rows: l.rows.map((r) => order.map((i) => r[i] ?? '')) };
}
export const planOn = (base: KitPlan, m: Partial<KitPlan>): KitPlan => ({
  ...base, ...m, chats: [...(m.chats ?? []), ...base.chats], rules: [...(m.rules ?? []), ...base.rules], faq: [...base.faq, ...(m.faq ?? [])], calendars: [...base.calendars, ...(m.calendars ?? [])], gaps: [...base.gaps.slice(0, 1), ...(m.gaps ?? base.gaps.slice(1))],
  lists: m.lists ? [...(m.lists.some((q) => q.many === base.lists[0].many) ? [] : [base.lists[0]]), ...m.lists.map(front), ...base.lists.slice(1).filter((l) => !m.lists!.some((q) => q.many === l.many))] : base.lists, projects: [...base.projects.slice(0, 2), ...(m.projects ?? [])],
});
export const kitOn = (base: Kit, m: Partial<Kit>, projects = 0): Kit => ({
  ...base, ...m, roles: [...base.roles, ...(m.roles ?? []).filter((r) => !base.roles.includes(r))], companies: [...base.companies, ...(m.companies ?? []).filter(([n], i, l) => !base.companies.some(([c]) => c === n) && l.findIndex(([c]) => c === n) === i)], people: { ...base.people, ...(m.people ?? {}) },
  boards: [...base.boards, ...(m.boards ?? [])], dates: [...base.dates, ...(m.dates ?? [])], bills: [...base.bills, ...(m.bills ?? [])], prices: [...base.prices, ...(m.prices ?? [])], papers: [...base.papers, ...(m.papers ?? [])], calls: [...base.calls, ...(m.calls ?? [])], tickets: [...base.tickets, ...(m.tickets ?? [])],
  tasks: [...(m.tasks ?? []).filter((q) => q[2] < 0), ...base.tasks.filter((q) => q[2] < projects), ...(m.tasks ?? []).filter((q) => q[2] >= 0)], projects: [...(base.projects ?? []).slice(0, 2), ...(m.projects ?? [])], forms: [...base.forms, ...(m.forms ?? [])], ...(m.jobs || base.jobs ? { jobs: [...(base.jobs ?? []), ...(m.jobs ?? [])] } : {}), snippets: [...base.snippets, ...(m.snippets ?? [])], wants: { ...base.wants, ...(m.wants ?? {}) }, says: { ...base.says, ...(m.says ?? {}) },
});

/** Who's still free in that trade: nobody knows him there yet, he's only a name in the contacts. */
export function free(k: Kit, plan: KitPlan, taken: First[] = []): First[] {
  const text = JSON.stringify([plan.chats, plan.lists.map((l) => l.rows.filter((r) => r.some((c) => typeof c === 'string' && /^@|#/.test(c)))), k.boards, k.dates, k.bills, k.prices, k.papers, k.calls, k.tickets, k.tasks, k.says, k.signed]);
  return ALL_PEOPLE.map(([n]) => n).filter((n) => !k.people[n] && !k.says[n] && !taken.includes(n) && !new RegExp(`\\b${n}\\b`).test(text));
}
/** Those who buy here for themselves, not for a firm: for what a private customer does. */
export const buys = (k: Kit, not: First[] = []): First[] => ALL_PEOPLE.map(([n]) => n).filter((n) => !BUYERS.some((b) => b.who === n) && !NEW_BUYERS.some((b) => b[0] === n) && !not.includes(n) && whoIs(k, n)[0] === k.roles[0] && !k.says[n]);

/** Where they are he says himself. */ export const TOWNS = ['Office 1', 'Office 2', 'Office 3', 'Office 4', 'Office 5', 'Office 6'], RUNS = ['Mindy Frankel', 'Ruchy Wieder', 'Shea Grossman', 'Dovi Lerner', 'Chaya Adler', 'Sruly Roth'];
export const FIRMS: [First, string][] = [['Nathan', 'Northfield Supply'], ['Stuart', 'Harbor Goods Co.'], ['Alan', 'Eastway Makers'], ['Elena', 'Silver Creek Trading'], ['Brian', 'Hudson Bay Imports'], ['Derek', 'Westfield Factory']];
export const COUNT = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
export const big = (w: string) => w.charAt(0).toUpperCase() + w.slice(1);
export const short = (n: string) => n.split(',')[0];

/** What he sells, for the big sums: his own things with a price, without fees and small service. */
export const enough = <T extends { name: string; price: number }>(l: T[], n: number, what: string): T[] => { const more = [['for stores', 0.9], ['small', 0.45], ['big', 1.7], ['mixed', 1.1], ['special', 1.35]] as const, a = l[0] ?? ({ name: what, price: 60 } as T), out = l.length ? [...l] : [a]; for (let i = 0; out.length < n; i++) out.push({ ...a, name: `${short(a.name)}, ${more[i % 5][0]}`, price: cent(a.price * more[i % 5][1]) }); return out; };
export const goodsOf = (p: KitPlan, n = 8) => [...p.services, ...p.products].filter((g) => g.price > 0 && !/fee\b|deposit|gift card|deliver|a month|\bvisit\b|tip\b|late\b|rush|gift wrap|wrapped|bring it|upstairs|at your place|second coat|lift gate|name on it|sample|same as last|by tomorrow|taped|broken open|help carry|taking|take away|\baway\b|dormitory|repair|pick ?up/i.test(g.name)).slice(0, n);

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
export const about = (t: { people?: number; places?: number; jobs?: number }, places: string, jobs = 'jobs at once') => [t.places && t.places > 1 ? `${COUNT[t.places] ?? t.places} ${places}` : '', t.people ? `${t.people} people` : '', t.jobs && t.jobs !== t.people ? `${t.jobs} ${jobs}` : ''].filter(Boolean).join(' and ').replace(/^./, (c) => c.toUpperCase());
export type Big = (x: Industry) => Industry;

// ── fields, shorter to write ──
type Field = KitList['fields'][0];
export const F = { t: (name: string): Field => ({ name }), who: (name: string): Field => ({ name, type: 'customer' }), $: (name: string): Field => ({ name, type: 'money' }), n: (name: string): Field => ({ name, type: 'number' }), d: (name: string): Field => ({ name, type: 'date' }), yn: (name: string): Field => ({ name, type: 'yesno' }), one: (name: string, options: string[]): Field => ({ name, type: 'choice', options }), sum: (name: string, sum: string): Field => ({ name, type: 'sum', sum }) };
export const list = (one: string, many: string, icon: KitList['icon'], fields: Field[], rows: KitList['rows']): KitList => ({ one, many, icon, fields, rows });

// ── what waits for his yes ──
export interface Ask { no: string; what: string; by: string; who?: First; firm: string; amount: number; why: string; day: number; stands: 'Needs your yes' | 'You said yes' | 'You said no' }
export const YES = 'Needs your yes';
export function asks(t: When, key: string, by: string[], items: [what: string, amount: number, why: string][], who: { who: First; firm: string }[]): Ask[] {
  const near = working(t); return items.map(([what, amount, why], i) => { const q = who[(i * 3 + 1) % who.length]; return { no: `Y-${210 + i}`, what, by: by[i % by.length], who: q?.who, firm: q?.firm ?? '', amount, why, day: near(-Math.floor(i / 2) - (i > 3 ? 3 : 0)), stands: i < 4 ? YES : i % 5 === 1 ? 'You said no' : 'You said yes' }; });
}
export const askList = (l: Ask[]): KitList => list('Question', YES, 'check', [F.t('Number'), F.t('What'), F.t('Who asks'), F.who('Customer'), F.$('Amount'), F.t('Why'), F.d('Came'), F.one('Stands at', [YES, 'You said yes', 'You said no'])], l.map((a) => [a.no, a.what, a.by, a.who ? P(a.who) : '', a.amount, a.why, a.day, a.stands]));
export const askBoard = (l: Ask[]): Kit['boards'][0] => ({ name: YES, steps: [YES, 'You said yes', 'You said no'], cards: l.filter((a) => a.who).map((a) => [a.who!, a.what, a.amount, a.stands === YES ? 1 : a.stands === 'You said yes' ? 2 : 3, Math.max(0, -a.day), `${YES}/${a.no}`]) });
export const yesRule = (boss: string): KitRule => ({ name: 'Big sums need your yes', when: 'Something moves to Needs your yes', kind: 'deal.stage', only: YES, always: true, steps: [`Tell ${boss}: {deal} waits for your yes`, 'Wait 1 day', 'Make a task: {deal} still waits for a yes'] });
export const lateRule = (money: string, waits: string): KitRule => ({ name: 'A bill is late', when: 'An invoice is late', kind: 'invoice.overdue', steps: ['Email: Hi {first}, a small thing: one bill is open longer than we said, {amount}. Can you send it this week?', `Tell ${money}: {name} is late${waits}`, 'Wait 3 days', "If he didn't answer, make a task: Call {name} about the open bill"] });

// ── firms that pay every month ──
export interface Monthly { no: string; label: string; ago: number; amount: number; stands: 'Paid' | 'Sent' | 'Late' }
export interface Contract extends Buyer { what: string; amount: number; unit: string; renews: number; since: number; bills: Monthly[]; billed: number; open: number; late: number }
/** `first`: how many bills stand before these in his Payments. */
export function contracts(t: When, o: { key: string; first: number; firms: Buyer[]; what: (i: number) => string; amount: (i: number) => number; units: string[]; months?: number }): Contract[] {
  const now = new Date(+new Date() + 0), months = o.months ?? 3, all = o.firms.map((b, i): Contract => ({ ...b, what: o.what(i), amount: o.amount(i), unit: o.units[i % o.units.length], renews: working(t)(20 + Math.round(luck(`${o.key}${b.firm}r`) * 320)), since: -200 - Math.round(luck(`${o.key}${b.firm}s`) * 1500), bills: [], billed: 0, open: 0, late: 0 })); let no = 1000 + o.first;
  for (let back = months - 1; back >= 0; back--) { const first = new Date(now.getFullYear(), now.getMonth() - back, 1), ago = Math.max(0, Math.round((+new Date(now.getFullYear(), now.getMonth(), now.getDate()) - +first) / 864e5)); all.forEach((c, i) => { const stands = i === 3 && back < 2 ? 'Late' : i === 9 && back === 1 ? 'Late' : back === 0 && i % 3 === 1 ? 'Sent' : 'Paid'; c.bills.push({ no: `INV-${++no}`, label: first.toLocaleDateString('en-US', { month: 'long' }), ago, amount: c.amount, stands: stands === 'Late' && ago < 8 ? 'Sent' : stands }); }); }
  for (const c of all) { c.billed = add(c.bills, (b) => b.amount); c.open = add(c.bills.filter((b) => b.stands !== 'Paid'), (b) => b.amount); c.late = add(c.bills.filter((b) => b.stands === 'Late'), (b) => b.amount); } return all;
}
/** In the order in which they got their numbers. */
export const monthlyBills = (l: Contract[]): Kit['bills'] => l.flatMap((c) => c.bills.map((b) => ({ c, b }))).sort((p, q) => Number(p.b.no.slice(4)) - Number(q.b.no.slice(4))).map(({ c, b }) => [c.who, [[c.what, 1, b.amount]], b.stands === 'Paid' ? 'paid' : b.stands === 'Late' ? 'overdue' : 'sent', b.ago, { name: `${b.label}, ${c.firm}` }]);
export const contractList = (l: Contract[], many: string, unit: string, units: string[], firm = 'Firm'): KitList => list(many.replace(/s$/, ''), many, 'building', [F.t(firm), F.who('Who'), F.t('Town'), F.t('What'), F.one(unit, units), F.$('Every month'), F.$('Billed in 3 months'), F.$('Open'), F.$('Late'), F.d('Runs until'), F.d('With us since')], l.map((c) => [c.firm, P(c.who), c.town, c.what, c.unit, c.amount, c.billed, c.open, c.late, c.renews, c.since]));

// ── one part of the company beside the other: branches, offices, teams ──
export interface Unit { name: string; runs: string; people: number; weeks: { from: number; done: number; billed: number; came: number }[]; now: number; came: number; before: number; goal: number; done: number }
/** Eight whole weeks for each, four of them are "now". `each`: what one of his jobs costs on average. */
export function units(t: When, key: string, names: string[], people: number[], o: { each: number; week: number[]; runs?: string[] }): Unit[] {
  return names.map((name, i) => {
    const weeks = Array.from({ length: 8 }, (_, k) => { const r = (w: string) => luck(`${key}${name}${k}${w}`), done = Math.max(1, Math.round((o.week[i % o.week.length] / o.each) * (0.8 + r('d') * 0.4))), billed = cent(done * o.each * (0.92 + r('b') * 0.18)); return { from: t.last - k * 7, done, billed, came: cent(billed * (0.8 + r('c') * 0.22)) }; }), four = weeks.slice(0, 4), now = add(four, (w) => w.billed);
    return { name, runs: (o.runs ?? RUNS)[i], people: people[i], weeks, now, came: add(four, (w) => w.came), before: add(weeks.slice(4), (w) => w.billed), goal: Math.round((now * (0.92 + luck(`${key}${name}g`) * 0.17)) / 500) * 500, done: add(four, (w) => w.done) };
  });
}
export const unitList = (l: Unit[], one: string, many: string, done: string, icon: KitList['icon'] = 'building'): KitList => list(one, many, icon, [F.t(one), F.t('Who runs it'), F.n('People'), F.n(done), F.$('Billed in 4 weeks'), F.$('Goal'), F.sum('Against the goal', '[Billed in 4 weeks] - [Goal]'), F.$('Came in'), F.$('4 weeks before'), F.sum('More than before', '[Billed in 4 weeks] - [4 weeks before]')], l.map((u) => [u.name, u.runs, u.people, u.done, u.now, u.goal, '', u.came, u.before, '']));
export const weekList = (l: Unit[], one: string, done: string): KitList => list('Week', 'Week by week', 'calendar', [F.one(one, l.map((u) => u.name)), F.d('Week from'), F.n(done), F.$('Billed'), F.$('Came in')], l.flatMap((u) => u.weeks.map((w) => [u.name, w.from, w.done, w.billed, w.came])));
export const PEOPLE_AT = (key: string, l: Unit[], does: string[], o: { men?: boolean; many: string; office?: number }): KitList => { const all = crewOf(key, [...l.map((u) => ({ place: u.name, n: u.people, runs: u.runs, does, men: o.men })), ...(o.office ? [{ place: 'Main office', n: o.office, does: ['Bills', 'Phone and WhatsApp', 'Books', 'Buying'] }] : [])]); return list('Person', 'Everybody who works here', 'users', [F.t('Name'), F.one('Where', [...l.map((u) => u.name), 'Main office']), F.t('Does'), F.n('Hours a week'), F.d('Since')], all.map((c) => [c.name, c.place, c.does, c.hours, c.since])); };
/** What belongs to every one of them: buying and the bills of those he buys from. */
export const buyLists = (b: ReturnType<typeof buying>, to: string[]): KitList[] => [
  list('Order to a maker', 'Buying', 'cart', [F.t('Number'), F.t('Maker'), F.who('Who'), F.t('What'), F.n('How many'), F.$('Each'), F.$('Amount'), F.$('Paid down'), F.one('Goes to', to), F.d('Comes'), F.one('Stands at', ['We plan it', YES, 'Sent', 'On the way', 'Late', 'Here'])], b.pos.map((p) => [p.no, p.firm, P(p.who), p.what, p.qty, p.cost, p.amount, p.down, p.to, p.comes, p.stands])),
  list('Bill from a maker', 'Bills from makers', 'receipt', [F.t('Number'), F.t('Maker'), F.who('Who'), F.t('Our order'), F.$('Amount'), F.d('Pay by'), F.one('Stands at', ['Came in', "Doesn't match", YES, 'Ready to pay', 'Paid']), F.t('Good to know')], b.bills.map((q) => [q.no, q.firm, P(q.who), q.po, q.amount, q.due, q.stands, q.note])),
];
export const buyBoard = (b: ReturnType<typeof buying>): Kit['boards'][0] => ({ name: 'Buying', steps: ['We plan it', YES, 'Sent to the maker', 'On the way', 'Here', 'Called off'], cards: b.pos.map((p) => [p.who, `${p.firm}, ${p.no}`, p.amount, PO_STEP[p.stands], p.stands === 'Here' ? Math.max(0, -p.comes) : 2, `Buying/${p.no}`]) });
export const makers = (role: string): Kit['people'] => Object.fromEntries(FIRMS.map(([who, firm]) => [who, [role, firm, {}, []]]));
export const newFirms = (what: string, who: typeof NEW_BUYERS = NEW_BUYERS): Kit['boards'][0] => ({ name: what, steps: ['Asked', 'We talked', 'Price is out', 'Tries it', 'With us', 'Not now'], cards: who.map(([who, firm, step, worth], i) => [who, firm, worth, step, i * 3]) });
