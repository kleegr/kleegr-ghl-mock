/**
 * A word out of his own day, and it stands in his Kleegr already: "the appraisal", "COI", "buses", "a leak". Every trade has its own lists, steps, rules, prices and answers
 * (src/data/industries), a business nobody prepared too. Here his word finds its place there, and the sentence about it is counted from what really stands there. Nothing is guessed:
 * no word of his in it, then nothing comes. `PART=trades node scripts/check-senses.mjs`.
 */
import { nowIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';
import { OWN } from './walk.own';
import type { Place } from './walk.hears';
import { carries } from './whole';

export interface Found { /** The words it was found by, for the gate. */ of?: string; path: string; /** The order that opens it there. */ opens?: [string, Record<string, string>]; /** Said before it. */ first?: string; /** What happens there first: a customer asks exactly that, the rule of his runs, or it's a place of the walk. */ does?: { asks?: { q: string; a: string }; rule?: string; place?: Place; /** Orders with somebody's name (news.ts): what they came to is asked afterwards, and when one can't be done his page opens. */ runs?: [string, Record<string, string>][]; says?: () => string; half?: () => string; or?: { open: [string, Record<string, string>]; says: () => string } }; /** One true sentence, at most ten words. */ line: string; /** What lights up on that page. */ ring?: { id: string; text: string }; /** How well it fits: 1 and more is his own word. */ n: number; /** One of the lists or answers of his own trade, and no name of ours that only has the same word in it. */ list?: boolean; /** Words of his that this doesn't explain: "who APPROVED the change", "the volunteers FIGHT". */ open?: string[] }
/** Different words for one thing: what he says, and what it's called in there. */
const SAME: string[][] = [
  ['coi', 'certificate'], ['renewal', 'policy'], ['claim', 'accident'], ['audit', 'letter'], ['rate', 'lock'], ['appraisal', 'appraiser'], ['preapproval', 'approval', 'letter'], ['processor', 'processing', 'bank'], ['realtor', 'agent'],
  ['leak', 'heat', 'flood', 'broke', 'broken', 'repair', 'maintenance'], ['vacancy', 'vacant', 'empty', 'apartment'], ['tenant', 'rent', 'apartment'], ['stock', 'inventory', 'shelf'], ['return', 'exchange', 'refund', 'back'], ['bu', 'transportation'], ['absent', 'home'], ['parent', 'family'], ['child', 'student', 'kid'], ['teacher', 'class', 'group'],
  ['dinner', 'seat'], ['pledge', 'promise'], ['donor', 'donation', 'gift'], ['catering', 'party', 'event', 'simcha'], ['allergy', 'allergic'], ['menu', 'kitchen', 'food'], ['table', 'room'], ['wig', 'box'], ['bride', 'kallah'], ['wash', 'set', 'cut'], ['part', 'supply'], ['loaner', 'rental'], ['tow', 'drop'], ['recall', 'checkup', 'cleaning'], ['lab', 'crown'], ['patient', 'visit'],
  ['court', 'hearing', 'deadline', 'date'], ['retainer', 'letter'], ['case', 'matter'], ['conflict', 'name'], ['w2', 'paper', '1099', 'k1'], ['extension', 'due'], ['season', 'return'], ['irs', 'letter'], ['bookkeeping', 'monthly', 'book'], ['ticket', 'flight'], ['hotel', 'house'], ['hour', 'timesheet', 'payroll'], ['applicant', 'worker', 'card'],
  ['wedding', 'evening', 'chasuna', 'event'], ['hall', 'date'], ['tracking', 'parcel', 'package', 'shipping', 'shipment', 'order'], ['cart', 'abandoned'], ['member', 'membership'], ['declined', 'membership'], ['trainer', 'class'], ['session', 'talk', 'meeting'], ['homework', 'worksheet'], ['approval', 'approve', 'yes', 'piece'], ['post', 'ad', 'piece'], ['designer', 'piece'], ['printer', 'print'], ['sub', 'subcontractor'],
  ['inspector', 'inspection'], ['material', 'lumber', 'delivery', 'coming'], ['punch', 'step'], ['showing', 'saw'], ['key', 'lockbox'], ['listing', 'house'], ['emergency', 'power', 'heat'], ['boiler', 'unit', 'furnace', 'equipment'], ['warranty', 'guarantee'], ['waiting', 'wait'],
];
/** They stand on every page, so they find nothing. */
const COMMON = new Set('a an the my our your his her their some any all and or of from to for with in on at it its this that these those them me i we you they he she who what where when how is are was were be been do does did can could will would want need get got have has had more les most one two new old good bad big small thing stuff people person somebody someone nobody everybody customer client job work business company office order please okay yes no not never alway ask asked come came go went much many money pay call phone text whatsapp every day time still also just only out up down ready about another show see open let look find take bring went gone said say set paid called wait waiting somewhere else half year ten tomorrow hand use make take took back forever make wrote write writes website email answer price invoice bill paper sleep there here doe did busy day long far seven eight nine six five four three after before all now then soon later said need want not here there for tell joke name month thi way back again thing time goe going off on'.split(' '));
const stem = (w: string) => w.replace(/'s$/, '').replace(/ies$/, 'y').replace(/(ss|x|ch|sh)es$/, '$1').replace(/([^s])s$/, '$1');
const bag = (t: string): string[] => (t.toLowerCase().replace(/[’`]/g, '\'').replace(/n't\b|'(?:re|ve|ll|m|d|s)\b/g, ' ').replace(/\bw-?2s?\b/g, 'w2').replace(/\bpre-?approv\w*/g, 'preapproval').replace(/\bc\.? ?o\.? ?i\b/g, 'coi').match(/[a-z0-9']{2,}/g) ?? []).map(stem);
const kin = (w: string): string[] => [w, ...SAME.filter((l) => l.includes(w)).flat()];
const S = useStore.getState, NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'], num = (n: number) => NUM[n] ?? String(n), cap = (t: string) => t[0].toUpperCase() + t.slice(1), low = (t: string) => (/^[A-Z]{2}/.test(t) ? t : t[0].toLowerCase() + t.slice(1));

/** How well his words fit a name in there. His own word counts whole, another one for the same thing less, and a name with a lot of other words in it a little less. */
function fits(mine: string[], name: string): number {
  const l = bag(name); if (!l.length) return 0; let n = 0; for (const w of mine) n += l.includes(w) ? 1 : kin(w).some((k) => l.includes(k)) ? 0.7 : 0; return n ? n - Math.min(0.3, l.filter((x) => !COMMON.has(x)).length * 0.04) : 0;
}
/** "Here are your claims, all five of them." A list that isn't called by one plain word for many ("Power off", "Came back") goes by its name. */
const ODD = /^(?:needs|came|asked|waits|brought|left|lent|tried|who|what|where|how|before|until|not|from|at|coming|on|wants|insurance|money|all|this|names)\b/i, MANY = /^(?:[a-z]+ing |[a-z]+al |monthly |time|big |open |special |all )?[a-z]+(?:s|ren)\b/i;
export const listLine = (many: string, n: number): string => (ODD.test(many) || !MANY.test(many) || many.split(' ').length > 4 ? `This is your list "${many}", with ${num(n)} in it.` : n === 1 ? `Here is your list of ${low(many)}, with one on it.` : `Here are your ${low(many)}, all ${num(n)} of them.`);
/** What somebody is, and not what he takes care of. */
const IS = /(?:er|or|ist|ant|ian|ic|man|lady|super|secretary|nurse|coach|agent|boss|driver|helper)$/i;
/** Where it stands in his Kleegr, the best one. */
export function finds(words: string): Found | undefined {
  if (/\b(?:don'?t|do not|didn'?t|not) (?:really )?(?:need|want|like|care)\b|^(?:i'?m|we'?re|it'?s|that'?s|i am|this is) not (?:an?|the)\b/i.test(words.replace(/[’`]/g, '\'')) || /^\W*(?:good|have a) (?:good |nice |great )?(?:night|morning|day|evening|afternoon|week)\b/i.test(words)) return undefined;
  const s = S(), k = nowIndustry()?.key ?? s.plan.kit ?? '', mine = [...new Set(bag(words))].filter((w) => !COMMON.has(w)); if (!k || !mine.length || mine.length > 6) return undefined;
  const l: { n: number; of: string[]; f: () => Omit<Found, 'n'> }[] = [], add = (n: number, f: () => Omit<Found, 'n'>, name: string) => { const x = fits(mine, name); if (x > 0) l.push({ n: x + n, of: bag(name), f }); };
  const o = OWN[k]; if (o) add(0.25, () => ({ path: '', does: { place: 'own' }, line: '', list: true }), `${o.name} ${o.rule}`);
  for (const x of s.lists) if (x.rows.length) add(mine.some((w) => kin(w).includes(bag(x.many)[0])) ? 0.3 : 0.2 /* "my subs" are the subs, not the bills from them */, () => ({ path: `/lists/${x.id}`, line: listLine(x.many, x.rows.length), list: true }), x.many);
  for (const p of s.pipelines) for (const st of p.stages) { const c = s.opportunities.filter((y) => y.stageId === st.id && y.pipelineId === p.id); if (c.length) add(0.12, () => ({ path: '/opportunities', line: `${cap(num(c.length))} of them ${c.length === 1 ? 'stands' : 'stand'} at "${st.name}" right now.`, ring: { id: c[0].id, text: c[0].name } }), st.name); }
  for (const x of s.workflows) add(0.1, () => ({ path: '/automations?tab=workflows', does: { rule: x.name }, line: 'This goes out by itself, so nobody has to remember.' }), x.name);
  for (const x of s.knowledge) add(0, () => ({ path: '/conversations', does: { asks: { q: x.q, a: x.a } }, line: 'asked, and Kleegr knew the answer right away.' }), x.q);
  for (const u of s.users) if (u.title && !u.isCurrentUser) add(0.05, () => ({ path: '/settings/staff', line: IS.test(u.title!) && u.title!.split(' ').length < 4 ? `${u.name.split(' ')[0]} is your ${low(u.title!)}, and works in here too.` : `${u.name.split(' ')[0]} takes care of that, and works in here too.`, ring: { id: u.id, text: u.name } }), u.title);
  for (const x of s.products) if (x.price > 0 && bag(x.name).length < 6) add(-0.05, () => ({ path: '/payments?tab=products', line: `This is on your price list for $${x.price.toLocaleString('en-US')}.`, ring: { id: x.id, text: x.name } }), x.name);
  for (const x of s.calendars) add(0, () => ({ path: '/calendars', line: `"${x.name}" has its own calendar in here.` }), x.name);
  const best = l.sort((a, b) => b.n - a.n)[0]; return best && best.n >= 0.55 && best.n >= mine.length * 0.3 ? { ...best.f(), n: best.n, of: mine.filter((y) => kin(y).some((z) => best.of.includes(z))).join(' '), open: carries(words, (w) => /^(?:papers?|jobs?|orders?|money|bills?|prices?|lists?|cards?|new|open|ready|shift|free)$/.test(w) || stem(w).split(' ').some((x) => kin(x).some((y) => best.of.includes(y)))) } : undefined;
}
