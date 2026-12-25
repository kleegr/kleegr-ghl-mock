/**
 * The one place every command goes through (lane 9): one, these, all, everybody who. Which ones he means is found here (which.ts), then the command does its work on
 * each of them, one after the other, and one sees them go (travel.ts). What comes back is only what really changed, counted.
 */
import { changes, picture } from '@/assistant/back';
import { Meant } from '@/assistant/one';
import { Problem, type Args, type Command, type Ctx, type Done } from '@/assistant/types';
import { fullName } from '@/assistant/people';
import { ofWhat } from './of';
import { thing } from './things';
import type { Row, Thing } from './types';
import { called, choose, remember, several, type Chosen } from './which';
import { travel } from './travel';

export interface Many { t: Thing; by: string; rows: Row[]; chosen: Chosen; now: string | ((a: Args, c: Ctx, rows: Row[]) => string) }
/** To each customer one time, also when three bills of his are open. */
const ONCE = new Set(['invoice.remind']);
/** Not him alone and not by one plain name: these. Nothing when it's one name, then the command finds it itself, as always. */
export function meantBy(cmd: Command, a: Args, c: Ctx): Many | undefined {
  const o = ofWhat(cmd, a), t = o && thing(o.thing); if (!o || !t) return undefined; const v = a[o.by], words = Array.isArray(v) ? v.join('; ') : String(v ?? '').trim(), all = !words && (a.all === true || /^(yes|true|all)$/i.test(String(a.all ?? ''))); if (!words && !all) return undefined;
  const own = cmd.name.startsWith('list.') ? linesOf(a, c) : undefined; if (!all && !several(t, words, c)) return undefined;
  const chosen = choose(t, all ? 'all' : words, c, own); let rows = chosen.rows; if (ONCE.has(cmd.name)) { const had = new Set<string>(); rows = rows.filter((r) => { const k = t.who?.(r, c) ?? r.id, first = !had.has(k); had.add(k); return first; }); }
  return { t, by: o.by, rows, chosen, now: o.now };
}
const linesOf = (a: Args, c: Ctx): Row[] | undefined => { const w = String(a.list ?? '').toLowerCase(), l = c.store().lists.find((x) => x.many.toLowerCase() === w || x.one.toLowerCase() === w) ?? c.store().lists.find((x) => w && (x.many.toLowerCase().includes(w) || w.includes(x.one.toLowerCase()))); return l?.rows; };

const still = { point: async () => true, click: async () => true, fill: async () => true, drag: async () => true, ring: async () => true, rest: () => undefined };
/** What the command hears for this one: its name, the way he'd say it, and which one it is stands in Meant. */
const nameFor = (t: Thing, r: Row, c: Ctx) => { const id = t.who?.(r, c), p = id && c.store().contacts.find((x) => x.id === id); return p && t.key !== 'task' ? fullName(p) : t.title(r, c); };

export async function each(cmd: Command, m: Many, a: Args, c: Ctx, over: () => boolean): Promise<Done> {
  const { t, by, rows } = m, n = rows.length, did: Row[] = [], same: Row[] = [], not: [Row, string][] = [], quiet: Ctx = { ...c, hand: { ...c.hand, ...still } }; let only: Done | undefined;
  try {
    for (const [i, r] of rows.entries()) {
      if (c.signal.aborted && i) break; const was = picture(c.store()), who = t.who?.(r, c); Meant.ids = who && who !== r.id ? [r.id, who] : [r.id]; Meant.quick = n > 1; const x = { ...a, [by]: nameFor(t, r, c) };
      try { if (n === 1) only = await cmd.run(x, c); else await travel(r.id, () => cmd.run(x, quiet), i, n, () => !over()); } catch (e) { if (!(e instanceof Problem)) throw e; if (n === 1) throw e; not.push([r, e.say]); continue; }
      (changes(was, c.store()).length ? did : same).push(r);
    }
  } finally { Meant.ids = []; Meant.quick = false; }
  remember(t, rows); if (only) return m.chosen.asked ? { ...only, did: `${only.did}. There's only that one` } : only;
  if (!did.length && !same.length) throw new Problem(not.length === 1 || new Set(not.map((x) => x[1])).size === 1 ? not[0][1] : `None of the ${n}: ${not.slice(0, 2).map((x) => x[1]).join(' ')}`);
  const done = [...did, ...same], says = typeof m.now === 'function' ? m.now(a, c, done) : m.now, verb = (k: number) => (/^(stands?|got|have|has|moved)\b|^:/.test(says) ? '' : k === 1 ? 'is ' : 'are '), k = done.length, all = m.chosen.all && !not.length && done.length === n;
  const line = did.length ? `${all && k > 1 ? `all ${k}` : k} ${called(t, k, c)} ${verb(k)}${says}${same.length ? `, ${same.length} of them ${same.length === 1 ? 'was' : 'were'} already` : ''}` : `nothing had to change: ${all ? `all ${k}` : k} ${called(t, k, c)} ${verb(k)}${says} already`;
  return { did: `${line.replace(/ :/g, ':')}${n - done.length - not.length ? `. Stopped there, ${n - done.length - not.length} are left as they were` : ''}${not.length ? `. ${not.length} not: ${[...new Set(not.map((x) => x[1]))].slice(0, 2).join(' ')}` : ''}${m.chosen.asked ? `. There ${n === 1 ? 'is' : 'are'} only ${n}` : ''}`, point: undefined };
}
/** One alone was worked on: "him", "that one", "it" means it from now on. */
export function about(cmd: Command, a: Args, d: Done) { const o = ofWhat(cmd, a), t = o && thing(o.thing), id = d.point && typeof d.point === 'object' && 'id' in d.point ? d.point.id : ''; if (t && id) remember(t, [{ id }]); }
