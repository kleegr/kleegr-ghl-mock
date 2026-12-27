/**
 * HOW A STORY IS WRITTEN DOWN: one headache, all the way, in four or five presses. Each press lies on somebody's screen because of the one before it, so nothing comes from nowhere: `hands` says whose, what lies there, the one short line
 * for it (52 letters at most), and what's different afterwards. The rest (who gets what, the talk with the customer, his real inbox) comes by itself out of the order they stand in (cases/flow.ts).
 * A man alone has no office: whatever lies in the office or on the road lies on his own phone then.
 */
import type { Contact } from '@/types';
import type { Notes, PlanScene } from '../../index';
import { cell, firmOf, fullOf, listOf, low, one, S, usd, contact, type One } from '../his';
import { boss, desk, him, OFFICE, out, sizeOf } from '../cases/who';
import { flow, type Step } from '../cases/flow';
import type { Case, Who } from '../show';
import { who } from '../overview';
import { kindly, WIDE } from '../comers';

export type Side = 'customer' | 'office' | 'site' | 'boss';
export interface Hand {
  who: Side; /** The line, 52 letters. */ say: string;
  /** What lies there, with its button. */ card?: { tag: string; title: string; line?: string; big?: string; rows?: [string, string][]; good?: number; press: string; did: string; no?: string };
  /** The customer writes this himself. */ types?: string; /** Or it came to him, with something to press. */ gets?: { text: string; title: string; line: string; press: string; did: string; sign?: boolean; /** What stands there as his answer. */ says?: string };
  /** What the customer gets because of this press. */ tells?: string; /** In his real Kleegr. */ real?: () => void; /** What's true now. */ did: string; /** The other button: what becomes of it. */ no?: string;
}
/** A job that goes on already: whose, what, how much. */
export interface Job { c?: Contact; first: string; full: string; name: string; short: string; price: number; p: string; where: string; opp?: string; /** Only when it's known: never guessed from a name. */ he: string; him: string; his: string }
export interface X { n: Notes; /** Somebody new, the one from the overview. */ now: Job; /** One who is with him already. */ his: Job; /** Another one of them. */ two: Job; /** "project", "order", "job" */ one: string; many: string; O: One; M: One; /** "Rivky sees", "You see" */ o(does: string): string; m(does: string): string; alone: boolean; few: boolean; people: number; /** Everybody sits at a desk: files, no jobs outside. */ inside: boolean; /** What stands on the button when something is done. */ done: string; /** Kleegr knows his trade by this word. */ kit: string; w: string }

const third = (v: string) => (/^(?:have|do|go)$/.test(v) ? { have: 'has', do: 'does', go: 'goes' }[v]! : /(?:s|x|sh|ch)$/.test(v) ? `${v}es` : /[^aeiou]y$/.test(v) ? v.replace(/y$/, 'ies') : `${v}s`);
const says = (o: One) => (does: string) => { const [v, ...r] = does.split(' '); return `${o.name === 'You' ? 'You ' + v : `${o.name} ${third(v)}`}${r.length ? ` ${r.join(' ')}` : ''}`; };
const INSIDE = /mortgage|insur|law|account|title|tax|payroll|billing|broker|agency|consult|software|computer|it-support|real-estate|architect|travel|bookkeep|medical-office|clinic|dental|therap|school/i;
/** The second one at a desk: whoever he named, or whoever works on the files. */
function second(n: Notes, o: One): One { const his = n.people.find((p) => p.name && p.name.split(' ')[0] !== o.name && !OFFICE.test(p.role)); if (his) return { name: his.name!.split(' ')[0], role: `the ${his.role.replace(/^(?:my|the|our) /i, '').replace(/s$/, '')}` }; const u = S().users.find((x) => !x.isCurrentUser && x.name.split(' ')[0] !== o.name && !OFFICE.test(x.title ?? '') && !/owner|boss|partner/i.test(x.title ?? '')); return u ? { name: u.name.split(' ')[0], role: (u.title ?? 'the office').toLowerCase().split(',')[0], user: u.id } : { name: 'Yanky', role: 'on the files' }; }
const plural = (w: string) => (/[^aeiou]y$/.test(w) ? w.replace(/y$/, 'ies') : /(?:s|x|sh|ch)$/.test(w) ? `${w}es` : `${w}s`);
const k_ = (w: { sum: [string, number, number?][] }) => w.sum.reduce((t, [, p, q = 1]) => t + p * q, 0);
/** "New house, five bedrooms" > "new house" */
const kernel = (w: string) => low(w.split(/,| \(/)[0]).trim();
export function xOf(n: Notes): X {
  const s = S(), kit = s.plan.kit ?? '', k = who(n), w = k.way, nc = contact(k.id), own = kindly(n, kit), z = sizeOf(n), l = listOf('Projects'), board = s.pipelines[0], steps = [...(board?.stages ?? [])].sort((a, b) => a.order - b.order).map((x) => x.id);
  const job = (c: Contact | undefined, name: string, price: number, opp?: string, she?: boolean): Job => { const last = c?.lastName ?? '', full = fullOf(c), whole = name.split(',')[0].trim(), bare = last && name.startsWith(last) ? name.slice(last.length).replace(/^[,:\s]+/, '') : name, proper = /^[A-Z]\S* [A-Z]/.test(whole) || (!!last && whole.includes(last) && whole !== last), short = proper ? whole : [last, kernel(bare)].filter(Boolean).join(', '); return { he: she === undefined ? c?.firstName ?? 'the customer' : she ? 'she' : 'he', him: she === undefined ? c?.firstName ?? 'the customer' : she ? 'her' : 'him', his: she === undefined ? `${c?.firstName ?? 'the customer'}\u2019s` : she ? 'her' : 'his', c, first: c?.firstName ?? 'Your customer', full, name: proper ? name : bare || name, short, price, p: usd(price), where: c?.street ? `${c.street}${c.town ? `, ${c.town}` : ''}` : firmOf(c) || c?.town || '', opp }; };
  const mine = (id: string) => { const c = contact(id); return !!c && !c.dnd && !!c.phone && !!c.firstName && id !== k.id; }, from = l ? l.rows.filter((r) => mine(cell(l, r, 'Customer'))).map((r) => job(contact(cell(l, r, 'Customer')), cell(l, r, 'Job'), Number(cell(l, r, 'Price')) || 0)) : [];
  const open = s.opportunities.filter((o) => o.pipelineId === board?.id && o.status === 'open' && mine(o.contactId)).sort((a, b) => steps.indexOf(b.stageId) - steps.indexOf(a.stageId)), mid = open.filter((o) => { const i = steps.indexOf(o.stageId); return i > 1 && i < steps.length - 1; }), cards = [...mid, ...open.filter((o) => !mid.includes(o))].map((o, i) => (own ? job(contact(o.contactId), `${contact(o.contactId)?.lastName}, ${kernel(w.card)}`, Math.round(((w.worth ?? k_(w)) * [1.12, 0.9, 1.3, 0.8][i % 4]) / 100) * 100, o.id) : job(contact(o.contactId), o.name, o.monetaryValue || (w.worth ?? 0), o.id)));
  const like = own ? from.filter((j) => new RegExp(`\\b${kernel(w.card).split(' ').pop()!}s?\\b`, 'i').test(j.name)) : from, have = [...like, ...cards], uniq = have.filter((x, i) => have.findIndex((y) => y.c?.id === x.c?.id) === i), now = job(nc, w.card, k.way.worth ?? k_(w), undefined, w.she), his = uniq[0] ?? now, two = uniq[1] ?? his, word = low(s.plan.work?.one ?? 'job'), noun = /^(?:job|project|order|loan|file|case|deal|matter|rental|move|ride|load|visit|repair|policy|sale|party|event|shift|claim|closing)$/.test(word) ? word : 'job';
  const YOU: One = { name: 'You', role: 'the boss' }, O = z.few ? YOU : one(n, OFFICE, /office|secretar|phone|assistant|front|dispatch|store/i, 'the office'), inside = INSIDE.test(`${kit} ${n.does}`), M = z.alone ? YOU : inside ? second(n, O) : one(n, /foreman|super|site|worker|crew|driver|technic|guy|man\b|men\b|installer/i, /runs the site|site|crew|field|brings|driver|technic|install|yard|goes out/i, listOf('Stores') || /store|shop|retail/.test(`${kit} ${n.does}`.toLowerCase()) ? 'in the store' : 'on the job', (u) => u.name.split(' ')[0] !== O.name);
  return { n, now, his, two, one: noun, many: plural(noun), O, M, o: says(O), m: says(M), alone: z.alone, few: z.few, people: n.size.people ?? 12, inside, done: inside ? 'Done' : 'Done, take a picture', kit, w: `${kit} ${n.does}`.toLowerCase() };
}
/** Four or five presses become a case. */
export function told(x: X, title: string, whose: Job | null, l: Hand[], o: { /** Who the customer is, when it isn't his customer: "the other office". */ role?: string; site?: string; office?: string } = {}): Case {
  const at = (w: Side): Side => (w === 'office' && x.few ? 'boss' : w === 'site' && x.alone ? 'boss' : w), id = (i: number) => `s${i + 1}`, sides = new Set(l.map((h) => at(h.who)));
  const people: (Who | false)[] = [sides.has('customer') && him(whose?.c, o.role ?? 'your customer'), sides.has('office') && desk({ ...x.O, role: x.O.role === 'the boss' ? 'the office' : x.O.role }, o.office), boss(), sides.has('site') && out(x.M, o.site ?? (x.inside ? 'Only what\u2019s on this desk. No prices.' : undefined))];
  const gives = (i: number): Step['gives'] => { const h = l[i]; if (!h?.card) return []; const { press, did, no, ...c } = h.card; return [{ who: at(h.who), ...c, next: id(i), press, did, no }]; };
  const steps = l.map((h, i): Step => { const next = l[i + 1], g = next?.gets; return { id: id(i), who: at(h.who), to: next ? [at(next.who)] : ['boss'], say: h.say, did: h.did, real: h.real,
    chat: [...(h.types ? [{ from: 'he' as const, text: h.types }] : []), ...(h.gets?.says ? [{ from: 'he' as const, text: h.gets.says }] : []), ...(h.tells ? [{ from: 'us' as const, text: h.tells }] : []), ...(g ? [{ from: 'us' as const, text: g.text, paper: { title: g.title, line: g.line, press: g.press, did: g.did, sign: g.sign, next: id(i + 1) } }] : [])],
    gives: gives(i + 1), ...(h.no && h.card ? { no: { did: h.no, card: 'You said no' } } : {}) }; });
  const first = l[0]; return flow({ id: title, title, people, first: first.types ?? '', begin: gives(0), steps: first.gets ? [] : steps });
}
/** One headache. */
export interface Story { /** The same as Hurt.id of the profile, when there is one. */ id: string; /** Its name, for whoever reads the plan. */ name: string; /** What he says, when he has it. */ hears?: RegExp; /** Not when it's this: another one means it better. */ not?: RegExp; /** Only in these trades. */ only?: RegExp; /** Need.id it shows. */ need: string; /** On his real pages, before: what's built for it. */ before?(x: X): PlanScene[]; acts?(x: X): Case | undefined; after?(x: X): PlanScene[] }
