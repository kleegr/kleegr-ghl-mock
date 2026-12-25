/** The filters of the list of contacts out of his words: "from Monsey who owe us", "tagged school", "quiet for 60 days". What fits no filter becomes a list of just these people. */
import { num } from '@/assistant/num';
import { Problem } from '@/assistant/types';
import { useStore, type StoreState } from '@/store/useStore';
import { listFields, newId, rule, useList, type Group, type ListField, type Rule } from './list';

export { useList };
const low = (x: string) => x.toLowerCase(), esc = (x: string) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export function rulesOf(words: string, s: StoreState): { rules: Rule[]; left: string } {
  let w = ` ${low(words)} `; const out: Rule[] = [], eat = (r: RegExp, x: Rule | ((m: RegExpMatchArray) => Rule | undefined)) => { const m = w.match(r); if (!m) return; const y = typeof x === 'function' ? x(m) : x; if (!y) return; out.push(y); w = w.replace(m[0], ' '); };
  eat(/\b(who |that |they )?(still )?owes?( us| me)?( money| anything)?( more than \$?([\d,]+))?\b/, (m) => rule('owes', 'more', String(num(m[6]) ?? 0))); eat(/\b(who )?(never|didn'?t|haven'?t) (paid|pay|bought|buy)( anything| us)?\b/, rule('paid', 'is', '0')); eat(/\b(who )?paid( us)?( more than \$?([\d,]+))\b/, (m) => rule('paid', 'more', String(num(m[4]) ?? 0)));
  eat(/\b(with(out| no) (an? )?|who (don'?t|doesn'?t) have (an? )?)(phone|email|company|owner)( number)?\b/, (m) => rule(m[6], 'empty')); eat(/\b(quiet|not heard from|no word|silent|weren'?t here|wasn'?t here|not active)( for)?( more than| over)? (\d+|an?|two|three|six) (day|week|month|year)s?\b/, (m) => rule('lastActivity', 'is', 'more', String((num(m[4]) ?? 1) * ({ day: 1, week: 7, month: 30, year: 365 } as Record<string, number>)[m[5]])));
  eat(/\b(new|came in|added|who came)( in)? (this|last) (week|month|year)\b/, (m) => rule('created', 'is', ...(m[3] === 'this' ? [m[4]] : ['last', String(({ week: 14, month: 60, year: 730 } as Record<string, number>)[m[4]])]))); eat(/\b(who )?(have|has|with) an? (appointment|visit)( coming)?\b/, rule('next', 'filled')); eat(/\b(without|with no|who (don'?t|doesn'?t) have) an? (appointment|visit)\b/, rule('next', 'empty')); eat(/\b(with|who have|who has) (more than|over) (one|\d+) (open )?(deals?|jobs?|cards?|matters?|orders?|opportunit\w+)\b/, (m) => rule('deals', 'more', String(num(m[3]) ?? 1)));
  for (const t of [...new Set(s.contacts.flatMap((c) => c.tags))].sort((a, b) => b.length - a.length)) eat(new RegExp(`(?<!\\p{L})(tagged |with the tag |the tag |tag )?"?${esc(low(t))}"?(?!\\p{L})`, 'u'), rule('tags', 'is', t));
  const towns = [...new Set(s.contacts.map((c) => c.town).filter((x): x is string => !!x))].filter((t) => new RegExp(`(?<!\\p{L})${esc(low(t))}(?!\\p{L})`, 'u').test(w)); if (towns.length) { out.push(rule('town', 'is', ...towns)); towns.forEach((t) => { w = w.replace(low(t), ' '); }); }
  const from = [...new Set(s.contacts.map((c) => c.source))].filter((t) => t && new RegExp(`(?<!\\p{L})${esc(low(t))}(?!\\p{L})`, 'u').test(w)); if (from.length) { out.push(rule('source', 'is', ...from)); from.forEach((t) => { w = w.replace(low(t), ' '); }); }
  for (const u of s.users) eat(new RegExp(`\\b${esc(low(u.name.split(' ')[0]))}('?s)?\\b`), rule('owner', 'is', u.name));
  return { rules: out, left: w.replace(/\b(all|every(body|one)?|the|who|that|which|are|is|from|in|of|and|or|with|have|has|customers?|clients?|people|ones?|only|just|show|me|my|our|them|on|came|through|for|a|an|list)\b/g, ' ').replace(/[^\p{L}\p{N}]+/gu, ' ').trim() };
}
/** The filters for these words; the people they mean stand there when no filter says it. */
export function filtersOf(words: string, ids: string[], s: StoreState): Group[] {
  const { rules, left } = rulesOf(words, s), or = /\bor\b/i.test(words) && rules.length > 1; if (rules.length && !left) return or ? rules.map((r) => ({ id: newId('g'), rules: [r] })) : [{ id: newId('g'), rules }];
  if (!ids.length) throw new Problem('Nobody fits that.'); return [{ id: newId('g'), rules: [rule('phone', 'is', ...s.contacts.filter((c) => ids.includes(c.id)).map((c) => c.phone))] }];
}
/** The column he means by its name. */
export function fieldOf(words: string): ListField {
  const w = low(words).replace(/\b(the|by|their|his|name of|column|field)\b/g, ' ').replace(/\s+/g, ' ').trim(), l = listFields(useStore.getState()).list, ALSO: [RegExp, string][] = [[/city|town|where/, 'town'], [/tag|label/, 'tags'], [/who has|worker|owner|person/, 'owner'], [/source|came from|heard/, 'source'], [/owe/, 'owes'], [/paid|spent|worth most|best/, 'paid'], [/created|new|came/, 'created'], [/activ|heard|quiet|last/, 'lastActivity'], [/appoint|visit|coming/, 'next'], [/score|points/, 'score'], [/^a(-| to )z|alphab|name/, 'name'], [/compan/, 'company']];
  const hit = l.find((f) => low(f.name) === w) ?? l.find((f) => w && low(f.name).includes(w)) ?? l.find((f) => f.id === ALSO.find(([r]) => r.test(w))?.[1]); if (!hit) throw new Problem(`There's no column ${words}. There's ${l.slice(0, 8).map((f) => f.name).join(', ')}.`); return hit;
}
