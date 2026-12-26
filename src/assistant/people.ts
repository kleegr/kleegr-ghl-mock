import type { Contact, User } from '@/types';
import { byHis, core, inside, isName, plainThing } from './mean';
import { Meant } from './one';
import { Problem } from './types';

/* "Cline" isn't a new customer, it's Klein said out loud. */
/** "The Rubin family", "Mr. and Mrs. Adler", "the Perlmutters": it's their last name that counts. */
const COUPLE = /^(?:mr\.?|dr\.?|rabbi) ?(?:and|&|\/|\+) ?mrs\.?\s+/i, HOUSE = /^(?:the )?(\p{L}[\p{L}'-]+(?: \p{L}[\p{L}'-]+)?) family$/iu, THEM = /^the (\p{L}{3,}[^s\W])s$/iu;
export const isHouse = (n: string) => !plainThing(String(n || '')) && (HOUSE.test(String(n || '').trim()) || THEM.test(String(n || '').trim()));
export const bare = (n: string) => String(n || '').trim().replace(HOUSE, '$1').replace(THEM, '$1').replace(COUPLE, '').replace(/^(mr|mrs|ms|miss|dr|rabbi|reb)\.?\s+/i, '').replace(/[^\p{L}\p{N}' ]/gu, ' ').replace(/\s+/g, ' ').trim();
const low = (n: string) => bare(n).toLowerCase();
/** "Mrs. Green": the title, when only the last name comes with it. */
export const titled = (n: string) => { const w = String(n || '').trim(), m = w.match(/^(mrs|mr|ms|dr)\b\.?\s+(\S+)$/i); return COUPLE.test(w) ? 'mr and mrs' : m ? m[1].toLowerCase() : ''; };

/** How a name sounds, roughly, in the names around here: Klein, Kline, Cline are one. */
export function sound(n: string): string {
  return low(n).replace(/[^a-z]/g, '').replace(/tsch|tch|sch|ch(?=[aeiou])/g, 'S').replace(/ck|c(?=[^eiy]|$)|q|kh|ch/g, 'k').replace(/c/g, 's').replace(/ph/g, 'f').replace(/th/g, 't').replace(/[wv]/g, 'v').replace(/z/g, 's').replace(/sh/g, 'S').replace(/dt/g, 't')
    .replace(/i([a-z])e$/, 'i$1').replace(/ei|ie|ay|ai|y|ee|ea/g, 'i').replace(/[aeou]+/g, 'a').replace(/a$|i$/g, '').replace(/(.)\1+/g, '$1');
}
function off(a: string, b: string): number {
  const d = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = t; } }
  return d[b.length];
}
/** "Shmiel" is Shmuel, "S." too. Shloime isn't. */
const kin = (a: string, b: string) => a[0] === b[0] && (a.length === 1 || b.startsWith(a) || a.startsWith(b) || sound(a) === sound(b) || off(a, b) <= (Math.min(a.length, b.length) > 4 ? 2 : 1));
export const fullName = (c: Contact) => `${c.firstName} ${c.lastName}`.trim();

/** The same name first, then one that sounds alike. `sure` is false for "sounds alike". */
export function look(name: string, all: Contact[]): { hit?: Contact; sure: boolean; more: Contact[] } {
  const q = low(name), parts = q.split(' '), last = parts[parts.length - 1]; if (!q) return { sure: false, more: [] };
  const that = all.find((c) => c.id === name) ?? (Meant.ids.length ? all.find((c) => Meant.ids.includes(c.id) && low(fullName(c)) === q) : undefined); if (that) return { hit: that, sure: true, more: [] };
  const t = titled(name), mine = t ? all.find((c) => c.firstName.toLowerCase().replace(/\./g, '') === t && low(c.lastName) === q) : undefined; if (mine) return { hit: mine, sure: true, more: [] };
  const full = all.filter((c) => low(fullName(c)) === q); if (full.length) return { hit: full[0], sure: full.length === 1, more: full.slice(1) };
  const some = all.filter((c) => parts.length === 1 ? low(c.lastName) === q || low(c.firstName) === q : low(c.lastName) === last && kin(parts[0], low(c.firstName)));
  if (some.length) return { hit: some[0], sure: some.length === 1, more: some.slice(1) };
  const said = inside(name, all); if (said.length) return { hit: said[0], sure: said.length === 1, more: said.slice(1) };      // "the Weiss lady", "Weiss from the bakery"
  const door = byHis(name, all); if (door.length) return { hit: door[0], sure: door.length === 1, more: door.slice(1) };      // "text 3B", "tell the Honda it's ready"
  const his = core(name); if (his) return look(his, all); if (parts.length > 3 || /^(?:the|that|this|my|our|a|an|some) /i.test(name.trim()) || !isName(name)) return { sure: false, more: [] };      // "that Kline guy" is Kline. A whole sentence sounds like nobody
  const near = all.map((c) => { const n = low(c.lastName); return { c, d: sound(n) === sound(last) ? 0.5 : off(n, last) }; }).filter((x) => x.d <= (last.length > 5 ? 2 : 1) && low(x.c.lastName).length > 2).sort((a, b) => a.d - b.d).map((x) => x.c);
  return { hit: near[0], sure: false, more: near.slice(1, 3) };
}
/** One of his own people by that name, when no customer is called that: "text Luis" isn't a new customer. */
export function mateOf(n: string, s: { users: User[]; contacts: Contact[] }): User | undefined {
  const q = low(n); if (q.length < 3 || titled(n)) return undefined; const u = s.users.find((x) => !x.isCurrentUser && (low(x.name) === q || low(x.name.split(' ')[0]) === q)); return u && !look(n, s.contacts).sure ? u : undefined;
}
export function findPerson(name: string, all: Contact[]): Contact {
  const r = look(name, all), his = core(name), n = bare(/^\p{Lu}/u.test(his) ? his : name);
  if (r.hit && r.sure) return r.hit;
  if (r.hit && r.more.length) throw new Problem(`I see ${[r.hit, ...r.more].slice(0, 3).map(fullName).join(', and ')}. Which one?`);
  if (r.hit) throw new Problem(`I don't see ${/^[aeiou]/i.test(n) ? 'an' : 'a'} ${n}. Do you mean ${fullName(r.hit)}?`);
  throw new Problem(!n || !isName(name) ? 'Who do you mean? Say the name.' : `I don't see ${/^(the|that|this|my|our|his|her|a|an) /i.test(n) ? n : `${/^[aeiou]/i.test(n) ? 'an' : 'a'} ${n}`} in here. Should I put them in?`);
}
