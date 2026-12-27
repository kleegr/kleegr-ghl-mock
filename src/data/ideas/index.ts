/**
 * "Build me an automation", "make me a list", "send something", "show me a report": he says no word about which one. It comes out of his own trade and out of what he said, never out of a drawer that's the same for everybody
 * (Chaim, Dec 27, 3:03 PM: "you keep on always bringing back people to the same example... This has to be more dynamic"). `pickIdea` only looks, `usedIdea` writes down that it was there: what came last doesn't come again, also not
 * with the next visitor. Only the short names of the ideas stay on this device, nothing about anybody.
 */
import { madeOf } from '@/data/industries/made/now';
import type { Pack } from '@/data/industries/made/pack';
import { nowIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';
import { BIG1 } from './big1';
import { BIG2, MORE } from './big2';
import { BY_KIND, EVERY, OWN } from './kinds';
import { SECOND, SECOND_KIND } from './second';

export type IdeaKind = 'automation' | 'list' | 'text' | 'email' | 'report' | 'form' | 'post' | 'board' | 'field' | 'coupon' | 'dashboard' | 'page';
const LETTER: Record<string, IdeaKind> = { A: 'automation', L: 'list', T: 'text', E: 'email', R: 'report', F: 'form', P: 'post', B: 'board', Y: 'field', C: 'coupon', D: 'dashboard', W: 'page' };
export interface Idea { key: string; kind: IdeaKind; /** What it's called, or what it's about. */ name: string; /** The parts behind the name. */ parts: string[]; /** His words that call for it. */ hears: string[]; /** What it starts with, so that two in a row don't begin the same way. */ topic: string }

const lines = (at: string, block = ''): Idea[] => block.split('\n').map((x) => x.trim()).filter(Boolean).map((x) => {
  const kind = LETTER[x[0]], l = x.slice(2).split('||').map((y) => y.trim()), last = kind === 'automation' && l.length > 3 ? l[3] : (kind === 'list' && l.length > 3) || ((kind === 'text') && l.length > 2) ? l[l.length - 1] : '';
  return { key: `${at}/${x[0]}/${(kind === 'text' || kind === 'email' ? l[1] : l[0]).toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40)}`, kind, name: l[0], parts: l.slice(1).map((y) => y.replace(/\\n/g, '\n')), hears: last.toLowerCase().split(/,\s*/).filter(Boolean), topic: kind === 'automation' ? topicOf(l[1]) : l[0].toLowerCase() };
});
/** What a rule starts with, in one word. */
const topicOf = (when: string) => (/invoice|payment|paid|owes?/i.test(when) ? 'money' : /writes|sends a picture|asks/i.test(when) ? 'writes' : /appointment|visit|show up|class/i.test(when) ? 'visit' : /^every|^the (?:first|\d)/i.test(when) ? 'clock' : /deal|estimate|list\.changed/i.test(when) ? 'board' : /before|after|day of|list\.date/i.test(when) ? 'date' : 'other');

const low = (t: string) => (/^[A-Z][a-z]/.test(t) ? t[0].toLowerCase() + t.slice(1) : t), up = (t: string) => t.replace(/^./, (x) => x.toUpperCase());
/** His own words into the lines of his kind. A line that needs something his page hasn't got stays out. */
function own(p: Pack, block: string): string {
  const paid = p.prices.filter((x) => x.price > 0), short = [...paid].sort((a, b) => a.name.length - b.name.length), date = p.columns.find((x) => x.type === 'date')?.name, [a1, a2] = [p.acts[0], p.acts.find((x) => x.to === p.stands[p.stands.length - 2]) ?? p.acts[1]];
  /* "Your {what}: hangs here, {price}." out of his page: about the one thing, and without a price nobody knows here */ const thing = low(p.list.one), it = (t?: string) => t?.replace(/\b(your) \{what\}:?/gi, `$1 ${thing}`).replace(/\{what\}/g, `your ${thing}`).replace(new RegExp(`\\b(your ${thing.replace(/[^\w ]/g, '')}) are\\b`, 'gi'), '$1 is').replace(/,? (?:for )?\{price\}/g, '').split(/(?<=[.!?])\s+/).filter((x) => !/\{(?!first)/.test(x) && !/\b(?:It's|is|costs?)[.,]/.test(x)).join(' '), v: Record<string, string | undefined> = { thing: short[0] && low(short[0].name), two: short[1] && low(short[1].name), one: thing, an: `${/^[aeiou]/i.test(thing) ? 'an' : 'a'} ${thing}`, many: low(p.list.many), date, waits: p.waits, to1: a1?.to, text1: it(a1?.text), to2: a2 !== a1 ? a2?.to : undefined, text2: it(a2?.text) };
  return block.split('\n').map((l) => l.replace(/\{([A-Za-z]+\d?)\}/g, (all, k: string) => { const key = k.toLowerCase(); if (!(key in v)) return all; const x = v[key]; return x ? (k[0] !== key[0] ? up(x) : x) : '\u0000'; })).filter((l) => !l.includes('\u0000')).join('\n');
}
const kept = new Map<string, Idea[]>();
/** Everything there is for the business that stands there now. */
export function ideasNow(): Idea[] {
  const x = nowIndustry(), s = useStore.getState(), key = x?.key ?? 'home-services', made = madeOf(key)?.pack, more = [s.lists.some((l) => l.many === 'Stores') && 'stores', s.lists.some((l) => l.many === 'Wholesale orders') && 'wholesale', x?.how === 'makes' && 'makes'].filter((y): y is string => !!y), at = `${key}+${more.join()}+${made?.trade ?? ''}`;
  let l = kept.get(at); if (!l) { l = [...more.flatMap((y) => lines(y, MORE[y])), ...lines(key, BIG1[key] ?? BIG2[key]), ...lines(key, SECOND[key]), ...(made ? lines(key, own(made, OWN + BY_KIND[made.kind] + SECOND_KIND[made.kind])) : [])]; if (!l.length) l = lines('home-services', BIG1['home-services']); /* a page for each thing he sells */ const sells = s.products.filter((p) => p.price > 0 && p.name.length < 40 && !/\b(?:fee|late|lost|deposit|extension|folder|copy of)\b/i.test(p.name)).slice(0, 8).map((p) => `W ${p.name} || a page for ${p.name}, $${p.price.toLocaleString('en-US')}, with a button to ${p.minutes ? 'book' : 'order'}`).join('\n'); l = [...l, ...lines('every', EVERY), ...lines(key, sells)]; const names = new Set<string>(); l = l.filter((i) => i.kind !== 'report' || (!names.has(i.name.toLowerCase()) && names.add(i.name.toLowerCase()))); kept.set(at, l); } return l;
}

/* what was there already: on this device, also for the next one who stands here */
const KEEP = 'kl.ideas'; let mine: string[] | undefined;
const been = (): string[] => { if (!mine) { try { mine = JSON.parse(localStorage.getItem(KEEP) ?? '[]') as string[]; } catch { mine = []; } if (!Array.isArray(mine)) mine = []; } return mine; };
/** For the last one of this kind: its name without the trade in front, so "the rent is late" and "the bill is late" count as near. */
export function usedIdea(i: Pick<Idea, 'key' | 'kind' | 'topic'>): void { mine = [...been().filter((x) => x.split('|')[1] !== i.key), `${i.kind}|${i.key}|${i.topic}`].slice(-120); try { localStorage.setItem(KEEP, JSON.stringify(mine)); } catch { /* a device that keeps nothing: then only as long as this page stands */ } }

const small = new Set('the a an and or of for in on with we i it is are do does just my me you your our us to that this have has can could make build give show something thing things all want need them they he she him her his automation workflow rule list report text email form post'.split(' '));
const stem = (w: string) => w.replace(/(?:ings?|ed|es|s)$/, ''), wordsOf = (t: string) => new Set((t.toLowerCase().match(/[a-z']{3,}/g) ?? []).filter((x) => !small.has(x)).map(stem));
/** How much of what he said is in it. */
const fits = (i: Idea, said: Set<string>) => (said.size ? i.hears.filter((h) => h.split(' ').every((w) => said.has(stem(w)))).length * 2 + [...wordsOf(i.name)].filter((w) => said.has(w)).length : 0);
/** What stands in his Kleegr already isn't made a second time. */
const there = (i: Idea) => { const s = useStore.getState(), n = i.name.toLowerCase(); return i.kind === 'automation' ? s.workflows.some((w) => w.name.toLowerCase() === n) : i.kind === 'list' ? s.lists.some((l) => l.many.toLowerCase() === n) : i.kind === 'board' ? s.pipelines.some((p) => p.name.toLowerCase() === n) : i.kind === 'text' || i.kind === 'email' ? s.campaigns.some((c) => c.content.body.includes(i.parts[i.kind === 'text' ? 0 : 1].slice(0, 40))) : false; };
/** The one for him, now. `said`: what he said just now, `hurts`: what he told before. The same question gives the same answer until it was used. */
export function pickIdea(kind: IdeaKind, said = '', hurts = '', only?: (i: Idea) => boolean): Idea | undefined {
  const all = ideasNow().filter((i) => i.kind === kind && (!only || only(i))), log = been().filter((x) => x.startsWith(`${kind}|`)).map((x) => x.split('|')), last = log[log.length - 1], age = (i: Idea) => log.findIndex((x) => x[1] === i.key), now = wordsOf(said), told = wordsOf(hurts);
  const fresh = all.filter((i) => !there(i) && i.key !== last?.[1]), l = fresh.length ? fresh : all.filter((i) => i.key !== last?.[1]); if (!l.length) return all[0];
  const seed = log.length, score = (i: Idea, n: number) => fits(i, now) * 40 + fits(i, told) * 20 - (age(i) + 1) * 3 - (i.topic === last?.[2] ? 6 : 0) - (i.kind === 'report' && i.key.startsWith('every/') ? 2.5 : 0) /* a question of his own trade before one of everybody's */ + ((n * 7 + seed * 5) % l.length) / l.length; return l.map((i, n) => ({ i, v: score(i, n) })).sort((a, b) => b.v - a.v)[0].i;
}
/** A day in one of his lists ("14 days before "Boiler inspection""), a step on his board, a line that moves: said so that nothing has to be guessed. Days before are minutes before it, days after are less than nothing. */
function startOf(when: string): Record<string, string> {
  const s = useStore.getState(), m = when.match(/^\[([\w.]+)(?: (-?\d+)(?=[ \]]))?(?: ([^\]]+))?\]/), q = when.match(/"([^"]+)"/)?.[1]?.toLowerCase(); if (m && (!/^list\./.test(m[1]) || (m[1] === 'list.changed' && s.lists.some((l) => l.many === m[3])))) return { start: m[1], ...(m[2] || m[3] ? { field: [m[2], m[3]].filter(Boolean).join(' ') } : {}) };
  const day = q && s.lists.flatMap((l) => l.fields).find((f) => f.type === 'date' && f.name.toLowerCase() === q); if (day) { const n = Number(when.replace(/^\[[^\]]*\]\s*/, '').match(/^(\d+) days?/)?.[1] ?? (/^the day after/.test(when) ? 1 : 0)); return { start: 'list.date', field: day.name, minutes: String((/ after /.test(when) ? -n : n) * 1440) }; }
  const l = q && s.lists.find((x) => x.fields.some((f) => f.options?.some((o) => o.toLowerCase() === q))); if (m && l) return { start: 'list.changed', field: `${l.many}: ${l.fields.flatMap((f) => f.options ?? []).find((o) => o.toLowerCase() === q)}` };
  const wrote = when.match(/^somebody writes "([^"]+)"$/)?.[1]; if (wrote) return { start: 'message.in', says: wrote }; const step = q && s.pipelines.flatMap((p) => p.stages).find((x) => x.name.toLowerCase() === q); return step ? { start: 'deal.stage', field: step.name } : {};
}
/** -9 is nine days ago, 3 in three days, and nothing stands on a Saturday. */
const inDays = (n0: number): string => { const n = new Date(Date.now() + n0 * 864e5).getDay() === 6 ? n0 + (n0 < 0 ? -1 : 1) : n0; return n === 0 ? 'today' : n === 1 ? 'tomorrow' : n === -1 ? 'yesterday' : n < 0 ? `${-n} days ago` : `in ${n} days`; };
/** The orders that make it. */
export function ordersOf(i: Idea): { name: string; args: Record<string, string> }[] {
  const [a = '', b = '', c = ''] = i.parts;
  switch (i.kind) {
    case 'automation': return [{ name: 'automation.make', args: { name: i.name, when: a.replace(/^\[[^\]]+\]\s*/, ''), steps: b.replace(/[\s;]*$/, ''), ...startOf(a) } }];
    case 'list': { /* somebody of his own stands on every line */ const who = a.split(/\s*;\s*/).map((f) => /: customer$/i.test(f)), day = a.split(/\s*;\s*/).map((f) => /: date$/i.test(f)), l = useStore.getState().contacts.filter((x) => x.firstName && x.lastName && /^\p{L}+$/u.test(x.firstName)), at = i.name.length; return [{ name: 'part.make', args: { name: i.name, kind: 'list', fields: a, rows: b.split(/\s*;\s*/).map((r, n) => r.split(/\s*\|/).map((v, k) => { const c = !v.trim() && who[k] ? l[(at + n * 3) % Math.max(1, l.length)] : undefined; return c ? `${c.firstName} ${c.lastName}` : day[k] && /^-?\d+$/.test(v.trim()) ? inDays(Number(v)) : v.trim(); }).join(' | ')).join('; ') } }]; }
    case 'text': return [{ name: 'text.many', args: { to: /^all$/.test(i.name) ? 'everybody' : i.name, words: a } }];
    case 'email': return [{ name: 'email.many', args: { about: a, to: /^all$/.test(i.name) ? 'everybody' : i.name, subject: a, words: b } }];
    case 'report': return [{ name: 'ask.numbers', args: { question: i.name } }];
    case 'form': return [{ name: 'form.make', args: { about: i.name, questions: a } }];
    case 'post': return [{ name: 'post.write', args: { about: i.name, words: a, where: 'instagram; facebook' } }];
    case 'board': return [{ name: 'board.make', args: { name: i.name, steps: a } }];
    case 'coupon': return [{ name: 'coupon.make', args: { code: i.name, off: a, what: b } }];
    case 'dashboard': return [{ name: 'dashboard.make', args: { name: i.name, about: a } }];
    case 'page': return [{ name: 'page.make', args: { words: a } }];
    case 'field': return [{ name: 'customfield.make', args: { name: i.name, ...(a && a !== 'words' ? { type: a } : {}) } }];
  } void c; return [];
}
/** The same for a word or a name that has to be another one each time: `l` out of his own things, the one that was there last stays out. `usedOne` when it was seen. */
export const oneOf = (what: string, l: string[]): string => { const log = been().filter((x) => x.startsWith(`${what}|`)), last = log[log.length - 1]?.split('|')[1], f = l.filter((x) => x && x !== last); return f[log.length % Math.max(1, f.length)] ?? l[0] ?? ''; };
export const usedOne = (what: string, word: string): void => usedIdea({ kind: what as IdeaKind, key: word, topic: '' });
