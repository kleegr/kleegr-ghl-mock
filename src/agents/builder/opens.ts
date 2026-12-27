/**
 * His business in the store: his trade, as big as he said, with his name over the door, his own people in it and as many projects as he told. Everything the pieces show stands there from now on; what he sees of it is only what was built (menu.ts).
 * It begins anew only when he turns out to be another business, or a much bigger one, never because of one more sentence.
 */
import { plays } from '../profile/joke';
import { tradeOf } from '@/assistant/ready';
import { generalName, NOWHERE } from '@/data/general';
import { madeOf } from '@/data/industries/made/now';
import { haveTeam, hisWay, nowIndustry } from '@/store/industry';
import { openSized, sizedAs, type Told } from '@/store/sized';
import { useStore } from '@/store/useStore';
import type { ID, OwnList } from '@/types';
import { nameSaid } from '@/data/named';
import { PLACE, visitor, type Notes } from '../index';
import { allOf } from './decide';
import { plain, plainAgain } from './plain';

const S = useStore.getState;
/** Nobody's business: a hello, or where he stands. */
const NONE = /^\W*(?:hi|hello|hey|yes|no|ok(?:ay)?|nothing|i don'?t know|just looking|(?:i'?m )?(?:here )?(?:by|at|in|for) the (?:show|expo|booth))\b/i;
const toldOf = (n: Notes): Told => ({ does: n.trade || n.does, trade: n.does, people: n.size.people, places: n.size.places, jobs: n.size.jobs, runs: n.today.join(', '), said: allOf(n) });
/** What he is, in one word: when it changes, his Kleegr begins anew. '' = nobody knows yet. */
export function whoIs(n: Notes): string { const w = n.trade || n.does; if (!w.trim() || (!n.trade && NONE.test(w))) return ''; const { key, size, how } = sizedAs({ ...toldOf(n), does: n.trade || (tradeOf(n.does)?.key ?? n.does) }); /* made out of his own words: the same thing said another way is the same business ('four shoe stores', 'stores, sells shoes') */ const made = /^own-\d+$/.test(key) ? madeOf(key)?.industry.label.toLowerCase() : undefined; return [made ?? key, size, how ?? '', /* six stores and not the four that stood there before he said it */ size === 'big' ? n.size.places ?? '' : '', size === 'big' ? n.size.jobs ?? '' : ''].join('|'); }
let open = '', at: unknown, team = 0, early = false;
/** true: it's another Kleegr now, whatever was built stands no more. */
export function opens(n: Notes): boolean {
  const who = whoIs(n); if (!who) return false; const v = S().visitor, stands = visitor.get().pieces.some((p) => p.way === 'in' && p.id !== 'inbox' && (p.state === 'stands' || p.state === 'builds')), same = v === at && !!nowIndustry() && (who === open || (stands && who.split('|')[0] === open.split('|')[0])); /* it's being built already, and he only says how many they are: his pages stay */ if (!same) { const told = { ...toldOf(n), does: n.trade || (tradeOf(n.does)?.key ?? n.does) }; openSized({ ...told, name: n.name || generalName(sizedAs(told).key, { ...n.size, said: n.does }), town: NOWHERE }); if (n.size.jobs) onlySo(n.size.jobs); plays(n.does); open = who; team = 0; plainAgain(); } at = S().visitor; plain(`${allOf(n)} ${n.does}`);
  // "not six people, sixteen": as many as he said work there, and nothing starts over
  const p = n.size.people; if (p && p !== team && !nowIndustry()?.deep) haveTeam(p < 2 ? 1 : p - 1, { names: n.people.flatMap((x) => (x.name ? [x.name] : [])) }); if (p) team = p;
  if (n.name && S().account.name !== n.name) S().setAccount({ name: n.name }); hisPeople(n); const new_ = !same || early; early = false; return new_;
}
hisWay.opens = (key) => !!open && at === S().visitor && nowIndustry()?.key === key;
hisWay.again = () => { const v = visitor.get(); if (/^(?:asks|talks)$/.test(v.step) && !v.pieces.some((p) => p.state === 'stands' || p.state === 'builds')) { open = ''; opens(v.notes); } };
/** The one who talks heard his trade: it opens right here, out of the same words the notes get a moment later, so they open nothing any more. What's built on it begins with the notes, like always. */
hisWay.comes = (key, said, size) => { if (!goes_ || hisWay.opens(key)) return; const v = visitor.get(), n = v.notes, w = said.trim(), t = n.said[n.said.length - 1]; opens({ ...n, trade: key, does: n.does || w.slice(0, 160), name: nameSaid(w, v.asks, n.name) || n.name, size: { ...n.size, ...(size.places && !PLACE.test(`${allOf(n)} ${w}`) ? { ...size, places: undefined, ...(n.size.jobs || size.jobs ? {} : { jobs: size.places }) } : size) }, said: t?.who === 'he' && t.text === w ? n.said : [...n.said, { who: 'he', text: w }] }); early = true; };
/** The builder is there (index.ts). */ let goes_ = false; export const goesOn = (on: boolean): void => { goes_ = on; };
/** Nobody stands there any more. */ export const shuts = (): void => { early = false; open = ''; at = undefined; team = 0; plainAgain(); };

/** "Nine projects": then nine stand there, and not fourteen, with everything that hangs on them. */
export function onlySo(jobs: number): void {
  const s = S(), main = s.lists.find((l) => /^(?:Projects|Trucks|Loans|Files|Cases|Machines)$/.test(l.many)); if (!main || main.rows.length <= jobs || jobs < 3) return; const out = new Set<ID>(main.rows.slice(jobs).map((r) => r.id)), names = main.rows.slice(jobs).map((r) => String(r.values[main.fields[0].id] ?? '')).filter((x) => x.length > 3), stay = new Set(main.rows.slice(0, jobs).map((r) => String(r.values[main.fields[0].id] ?? '')));
  const gone = (t: string) => names.some((x) => t.includes(x)) && ![...stay].some((x) => t.includes(x)), hangs = (l: OwnList, v: Record<string, unknown>) => l.fields.some((f) => (typeof v[f.id] === 'string' && out.has(v[f.id] as ID)) || (Array.isArray(v[f.id]) && (v[f.id] as ID[]).some((x) => out.has(x))));
  useStore.setState((y) => ({ lists: y.lists.map((l) => ({ ...l, rows: l.rows.filter((r) => (l.id === main.id ? !out.has(r.id) : !hangs(l, r.values as Record<string, unknown>))) })), opportunities: y.opportunities.filter((o) => !gone(o.name)), tasks: y.tasks.filter((t) => !gone(t.title)) }));
}
/** "My secretary Malky": Malky sits there from now on, in the place of whoever does that. */
function hisPeople(n: Notes): void {
  for (const p of n.people) { if (!p.name) continue; const s = S(), name = p.name.trim(); if (!name || s.users.some((u) => u.name.toLowerCase().split(' ')[0] === name.toLowerCase().split(' ')[0])) continue; const w = (p.role.toLowerCase().match(/[a-z]{4,}/g) ?? []).map((x) => x.replace(/s$/, '')), alike: [RegExp, RegExp][] = [[/secretar|office|front desk|reception/, /office|desk|front/i], [/bookkeep|account|bills?/, /bill|bank|money|book/i], [/manager|foreman|super/, /manager|runs the site|foreman/i], [/driver|deliver/, /driv|van|truck/i], [/sales|seller/, /sales|sell|prices/i]];
    const free = s.users.filter((u) => !u.isCurrentUser && !n.people.some((q) => q.name && u.name.startsWith(q.name))), u = free.find((x) => w.some((y) => (x.title ?? '').toLowerCase().includes(y))) ?? free.find((x) => alike.some(([r, t]) => r.test(p.role.toLowerCase()) && t.test(x.title ?? ''))); if (u) calls(u.id, u.name, name); else { const x = free.find((y) => !y.field && y.sees !== 'no-money') ?? free[0]; if (x) { calls(x.id, x.name, name); S().updateStaff(x.id, { title: p.role.replace(/^./, (c) => c.toUpperCase()) }); } }
  }
}
/** Everywhere: also where he runs a project or a store. */
function calls(id: ID, was: string, name: string): void {
  const v = <T,>(x: T): T => (x === (was as unknown) ? (name as unknown as T) : x);
  useStore.setState((s) => ({ users: s.users.map((u) => (u.id === id ? { ...u, name } : u)), lists: s.lists.map((l) => ({ ...l, fields: l.fields.map((f) => (f.options ? { ...f, options: f.options.map(v) } : f)), rows: l.rows.map((r) => (Object.values(r.values).includes(was) ? { ...r, values: Object.fromEntries(Object.entries(r.values).map(([k, x]) => [k, v(x)])) } : r)) })) }));
}
