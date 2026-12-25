import { nowIndustry } from '@/store/industry';
import type { Store } from './types';

/* What it speaks about stands on the screen. "A month ago somebody wanted four bedrooms in Monroe" is one of this trade's own cases, and "Fourteen Cedar Court" a line in one of his lists: both have a page. */
const SMALL = new Set('the a an and or but for from with without that this these those there here what when who whom whose which where how why want wants wanted see show look let lets have has had does did done will would could should can about into onto over under just still then than them they their his her hers him she he its your yours you our ours was were been being are is it in on at to of by as so if not now one somebody someone anybody nobody people first last next right already ever never again maybe customer customers business today tomorrow week month day days ask tell say said says write wrote call called answer answered'.split(' '));
const NUM: Record<string, string> = { one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9', ten: '10', eleven: '11', twelve: '12', thirteen: '13', fourteen: '14', fifteen: '15', sixteen: '16', seventeen: '17', eighteen: '18', nineteen: '19', twenty: '20' };
const stem = (w: string) => w.replace(/'s$/, '').replace(/(ing|ed|es|s)$/, '');
const bag = (t: string) => new Set(t.toLowerCase().replace(/\$/g, ' ').replace(/(\d),(?=\d{3})/g, '$1').split(/[^a-z0-9']+/).map((w) => NUM[w] ?? w).filter((w) => w && !SMALL.has(w) && (w.length > 2 || /\d/.test(w))).map(stem));
/** Fourteen Cedar Court is 14 Cedar Court, Twenty-two Ridge Road is 22. */
const digits = (t: string) => t.toLowerCase().replace(/\b(twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)[- ](one|two|three|four|five|six|seven|eight|nine)\b/g, (_m, a: string, b: string) => String(({ twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 } as Record<string, number>)[a] + Number(NUM[b]))).replace(/\b[a-z]+\b/g, (w) => NUM[w] ?? w).replace(/[^a-z0-9]+/g, ' ');
export interface About { path: string; /** what to circle there */ at?: string; /** it was called by its name: a house, a car */ named?: boolean }
const PLAINDAY = /^(sun|mon|tues|wednes|thurs|fri|satur)day$|^\d+$/;

/** The page that shows what was just said, or null when it's only talk. */
export function pageOf(said: string, s: Store): About | null {
  const x = nowIndustry(), special = x?.special.view ? '/special' : '', list = (many: string) => s.lists.find((l) => l.many.toLowerCase() === many.toLowerCase() || l.id === many), own = new Set(x ? Object.values(x.special.uses) : []);
  // a line of one of his lists, by its name: a house, a car, an order
  const t = ` ${digits(said)} `; let row: About | null = null, long = 0;
  for (const l of s.lists) { const f = l.fields[0]; if (!f || f.type === 'customer' || f.type === 'date') continue; for (const r of l.rows) { const v = String(r.values[f.id] ?? '').split(',')[0].trim(), k = digits(v).trim(); if (k.length < 4 || k.length <= long || /^\d+$/.test(k) && k.length < 4 || !t.includes(` ${k} `) || (!/\d/.test(k) && !/ /.test(k))) continue; long = k.length; row = { path: special && own.has(l.many) ? special : `/lists/${l.id}`, at: v, named: true }; } }
  // somebody by the full name, who stands in one of the lists only this trade has: Carlos Rivera and his Camry
  if (!row && special) for (const c of s.contacts) { const n = `${c.firstName} ${c.lastName}`.trim(), k = digits(n).trim(); if (/ /.test(k) && t.includes(` ${k} `) && s.lists.some((l) => own.has(l.many) && l.fields.some((f) => f.type === 'customer' && l.rows.some((r) => r.values[f.id] === c.id)))) { row = { path: special, at: n }; break; } }
  if (row && (!x || /\d| (?:road|street|court|lane|avenue|drive|place)$/i.test(row.at ?? ''))) return row;
  // one of the cases the voice was given for this trade
  if (!x) return row; const w = bag(said); let best: string | null = null, score = 0;
  for (const o of x.offers) { const b = bag(o.say), who = o.kind === 'argument' ? x.argument : o.kind === 'quiet' ? x.quiet : null, more = who && new RegExp(`\\b${who.who}\\b`, 'i').test(said) ? bag(who.facts) : b, both = (l: Set<string>) => [...l].filter((y) => w.has(y)), hits = (l: Set<string>) => (both(l).filter((y) => !PLAINDAY.test(y)).length > 1 ? both(l).length : 0), n = Math.max(hits(b), hits(more) - 1), q = n / Math.min(b.size, 7); if (n >= 3 && q >= 0.42 && q + n / 50 > score) { score = q + n / 50; best = o.opens; } }
  if (!best) return row; const m = best.match(/^\/lists\/(.+)$/), l = m && list(m[1]); return { path: best === 'special' || best.startsWith('special#') ? special || '/' : m ? (l ? `/lists/${l.id}` : special || '/') : best };
}
