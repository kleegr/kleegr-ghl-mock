/**
 * The one place every command goes through (lane 9): one, these, all, everybody who. Which ones he means is found here (which.ts), then the command does its work on
 * each of them, one after the other, and one sees them go (travel.ts). What comes back is only what really changed, counted.
 */
import { changes, picture } from '@/assistant/back';
import { Meant } from '@/assistant/one';
import { Problem, type Args, type Command, type Ctx, type Done } from '@/assistant/types';
import { fullName } from '@/assistant/people';
import { doesAll, FOR, ofWhat } from './of';
import { thing } from './things';
import type { Row, Thing } from './types';
import { meant as cards } from '@/modules/opportunities/those';
import { parts, places } from './nth';
import { unseen } from '@/assistant/which';
import { called, choose, last, nouns, remember, several, type Chosen } from './which';
import { travel } from './travel';

const PRONOUN = /^\s*(?:them|those|these|it|that|this|him|her|both|the same(?: ones?)?|(?:that|this) one|(?:those|these) ones|them all|all of (?:them|those|these))\s*$/i;
export interface Many { /** the command does all of them itself, in its own piece */ own?: boolean; /** and it's told which ones */ known?: boolean; t: Thing; by: string; /** the need where his words stood */ was: string; rows: Row[]; /** he counted or named these too, and there's nothing to do on them: a bill that's paid already */ idle?: Row[]; chosen: Chosen; now: string | ((a: Args, c: Ctx, rows: Row[]) => string) }
/** To each customer one time, also when three bills of his are open. */
const ONCE = new Set(['invoice.remind']);
/** These go out to people. More than one: he hears how many it is and says yes, once. */
const OUT = new Set(['message.send', 'whatsapp.write', 'review.ask', 'invoice.send', 'estimate.send', 'portal.invite']);
const GONE = /\.(?:delete|remove|clear)$/;
/** "Open the third one": he counts what he sees, also when it's only to look at. */
export const counts = (cmd: Command, a: Args, c: Ctx): boolean => { const o = ofWhat(cmd, a), t = o && thing(o.thing); return !!t && typeof a[o!.by] === 'string' && !!places(a[o!.by] as string, nouns(t, c), !!t.when); };
/** Not him alone and not by one plain name: these. Nothing when it's one name, then the command finds it itself, as always. */
export function meantBy(cmd: Command, a: Args, c: Ctx): Many | undefined {
  const o = ofWhat(cmd, a), t = o && thing(o.thing); if (!o || !t) return undefined; let by = o.by; const said = (k: string) => { const v = a[k]; return Array.isArray(v) ? v.join('; ') : String(v ?? '').trim(); }; let words = said(by);
  // "all" stands beside it now and then: { who: '', which: 'all' }
  if (!words) for (const k of ['which', 'who', 'what', 'name', ...('words?' in (cmd.needs ?? {}) && cmd.name === 'contact.tag' ? ['words'] : [])]) if (k !== by && said(k) && several(t, said(k), c)) { by = k; words = said(k); break; }
  const all = !words && (a.all === true || /^(yes|true|all)$/i.test(String(a.all ?? ''))); if (!words && !all) return undefined;
  const own = cmd.name.startsWith('list.') ? linesOf(a, c) : undefined; if (!all && !several(t, words, c)) return undefined;
  // the board finds its cards itself (modules/opportunities/those.ts); only "them" is known here: the ones from just now
  if (doesAll(cmd)) { if (t.key !== 'card' && places(words, nouns(t, c), !!t.when)) { const l = choose(t, words, c).rows; return { own: true, known: true, t, by: o.by, was: by, rows: l, chosen: { rows: l, all: false }, now: o.now }; } const them = PRONOUN.test(words) && (last.ids[t.key]?.length ?? 0) > (/\ball\b/i.test(words) ? 1 : 0); const l = them ? choose(t, words, c).rows : t.key === 'card' ? cards(c.store(), words) : []; return them || l.length > 1 ? { own: true, known: them, t, by: o.by, was: by, rows: l, chosen: { rows: l, all: false }, now: o.now } : undefined; }
  let chosen: Chosen; try { chosen = choose(t, all ? 'all' : words, c, own); } catch (e) { if (cmd.name === 'office.switch') return undefined; throw e; } let rows = chosen.rows; const fit = FOR[cmd.name], left = rows.length > 1 && fit ? rows.filter((r) => fit(r, a)) : rows; const idle = left.length && left.length < rows.length && !chosen.all && !!parts(words, nouns(t, c), () => false) ? rows.filter((r) => !left.includes(r)) : undefined; if (left.length) rows = left; if (chosen.all && (cmd.name === 'record.delete' ? t.key === 'task' || t.key === 'ticket' : cmd.name === 'message.give')) rows = [...rows, ...(t.more?.(c) ?? []).filter((r) => !rows.some((x) => x.id === r.id))];      // all of them, the done ones too
  if (ONCE.has(cmd.name)) { const had = new Set<string>(); rows = rows.filter((r) => { const k = t.who?.(r, c) ?? r.id, first = !had.has(k); had.add(k); return first; }); }
  if (OUT.has(cmd.name) && rows.length > 1 && !/^(y|true|sure|ok)/i.test(said('sure'))) throw new Problem(`That goes to ${rows.length} ${called(t, rows.length, c)}: ${rows.slice(0, 3).map((r) => nameFor(t, r, c)).join(', ')}${rows.length > 3 ? ` and ${rows.length - 3} more` : ''}.${unseen.length ? ` I don't see ${unseen.map((x) => `"${x}"`).join(' or ')}.` : ''} Send it?`, { name: cmd.name, args: { ...a, sure: 'yes' } });
  // every one of them, in one breath ("delete everything"): he's asked once, and his yes does it
  if (GONE.test(cmd.name) && rows.length > 2 && rows.length >= t.rows(c).length && !/^(y|true|sure|ok)/i.test(said('sure'))) throw new Problem(`All ${rows.length} ${called(t, rows.length, c)}? That's everything there is. Should I really?`, { name: cmd.name, args: { ...a, sure: 'yes' } });
  return { t, by: o.by, was: by, rows, ...(idle ? { idle } : {}), chosen, now: o.now };
}
const linesOf = (a: Args, c: Ctx): Row[] | undefined => { const w = String(a.list ?? '').toLowerCase(), l = c.store().lists.find((x) => x.many.toLowerCase() === w || x.one.toLowerCase() === w) ?? c.store().lists.find((x) => w && (x.many.toLowerCase().includes(w) || w.includes(x.one.toLowerCase()))); return l?.rows; };

const still = { point: async () => true, click: async () => true, fill: async () => true, drag: async () => true, ring: async () => true, rest: () => undefined };
/** What the command hears for this one: its name, the way he'd say it, and which one it is stands in Meant. */
const nameFor = (t: Thing, r: Row, c: Ctx) => { const id = t.who?.(r, c), p = id && c.store().contacts.find((x) => x.id === id); return p && t.key !== 'task' ? fullName(p) : t.title(r, c); };

export async function each(cmd: Command, m: Many, a: Args, c: Ctx, over: () => boolean): Promise<Done> {
  // it does all of them by itself (`all: true`): it only hears which ones
  if (m.own) { if (m.known) { Meant.ids = m.rows.map((r) => r.id); Meant.all = true; } try { const d = await cmd.run(a, c); remember(m.t, m.rows); return d; } finally { Meant.ids = []; Meant.all = false; } }
  const { t, by, rows } = m, n = rows.length, did: Row[] = [], same: Row[] = [], not: [Row, string][] = [], quiet: Ctx = { ...c, hand: { ...c.hand, ...still } }; const quick = Meant.quick; let only: Done | undefined;
  try {
    for (const [i, r] of rows.entries()) {
      if (c.signal.aborted && i) break; const was = picture(c.store()), who = t.who?.(r, c); Meant.ids = who && who !== r.id ? [r.id, who] : [r.id]; Meant.quick = quick || n > 1; const x = { ...a, ...(m.was !== by ? { [m.was]: undefined } : {}), [by]: nameFor(t, r, c) };
      try { if (n === 1) only = await cmd.run(x, c); else await travel(r.id, () => cmd.run(x, quiet), i, n, () => !over()); } catch (e) { if (!(e instanceof Problem)) throw e; if (n === 1) throw e; if (e.same) same.push(r); else not.push([r, e.say]); continue; }
      (changes(was, c.store()).length ? did : same).push(r);
    }
  } finally { Meant.ids = []; Meant.quick = quick; }
  const rest = m.idle?.length ? `. Nothing to do on ${m.idle.slice(0, 3).map((r) => (t.key === 'bill' ? `${nameFor(t, r, c)}'s ${r.status === 'paid' ? 'paid ' : ''}bill${r.number ? ` ${r.number}` : ''}` : nameFor(t, r, c))).join('; ')}${m.idle.length > 3 ? ` and ${m.idle.length - 3} more` : ''}` : '';
  remember(t, rows); if (only && rest) return { ...only, did: `${only.did.replace(/\.$/, '')}${rest}` }; if (only) return m.chosen.asked ? { ...only, did: `${only.did}. There's only that one` } : only;
  if (!did.length && !same.length) throw new Problem(not.length === 1 || new Set(not.map((x) => x[1])).size === 1 ? not[0][1] : `None of the ${n}: ${not.slice(0, 2).map((x) => x[1]).join(' ')}`);
  const done = [...did, ...same], says = typeof m.now === 'function' ? m.now(a, c, done) : m.now, verb = (k: number) => (/^(stands?|got|have|has|moved)\b|^:/.test(says) ? '' : k === 1 ? 'is ' : 'are '), k = done.length, all = m.chosen.all && !not.length && done.length === n;
  const line = did.length ? `${all && k > 1 ? `all ${k}` : k} ${called(t, k, c)} ${verb(k)}${says}${same.length ? `, ${same.length} of them ${same.length === 1 ? 'was' : 'were'} already` : ''}` : `nothing had to change: ${all ? `all ${k}` : k} ${called(t, k, c)} ${verb(k)}${says} already`;
  const who_ = k > 1 && k <= 5 && !/:/.test(line) ? `: ${done.map((r) => nameFor(t, r, c)).join('; ')}` : '';
  return { did: `${line.replace(/ :/g, ':')}${who_}${rest}${n - done.length - not.length ? `. Stopped there, ${n - done.length - not.length} are left as they were` : ''}${not.length ? `. ${not.length} not: ${[...new Set(not.map((x) => x[1]))].slice(0, 2).join(' ')}` : ''}${m.chosen.asked ? `. There ${n === 1 ? 'is' : 'are'} only ${n}` : ''}`, point: undefined };
}
/** One alone was worked on: "him", "that one", "it" means it from now on. */
export function about(cmd: Command, a: Args, d: Done) { const o = ofWhat(cmd, a), t = o && thing(o.thing), id = d.point && typeof d.point === 'object' && 'id' in d.point ? d.point.id : ''; if (t && id) remember(t, [{ id }]); }
