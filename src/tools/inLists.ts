/** Who is meant by what stands in his own lists: "everybody on flight 418", "the drivers of route 4", "everybody who pledged", "the ones Dr. Landau has tomorrow". Empty when no list knows. */
import type { Ctx } from '@/assistant/types';
import type { Contact } from '@/types';
import { ahead, days } from './which';

const flat = (x: unknown) => String(x ?? '').toLowerCase().replace(/[\u2019`]/g, "'").replace(/'s\b/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim(), stem = (x: string) => x.replace(/ies$/, 'y').replace(/(?:ed|es|s|ing)$/, '').replace(/([a-z])\1$/, '$1');
const FILL = /^(?:the|a|an|all|every|everybody|everyone|everything|each|people|person|persons|customers?|clients?|patients?|parents?|travelers?|guests?|members?|families|family|ones?|who|whom|whose|that|which|has|have|had|having|is|are|was|were|be|been|of|for|from|with|on|in|at|to|by|and|or|my|our|his|her|their|me|us|i|we|he|she|they|it|there|here|please|just|only|still|now|get|gets|got|go|goes|going|come|comes|coming|take|takes|did|does|do|made|make|text|tell|write|names?)$/;
/** "Whose lease ends", "the passport runs out", "what's due": the day something is over, whatever his list calls it. */
const OVER = /\b(?:ends?|ending|expires?|expiring|(?:runs?|running) (?:out|up)|(?:is|are|comes?|coming) (?:due|up)|due|renews?|renewing|closes?|closing|over)\b/, OVERS = /\b(?:ends?|until|expires?|renews?|due|runs? out|closing|closes|back by|needed by|good for)\b/i;
/** What they are to him, when the list is about something else: "the drivers of route 4". */
const ROLE = /^(?:drivers?|workers?|helpers?|owners?|buyers?|sellers?|volunteers?|tenants?|students?|kids?|children|passengers?|borrowers?|donors?|mothers?|fathers?|couples?|players?)$/;
export function peopleIn(words: string, c: Ctx, dated = true): Contact[] {
  const s = c.store(), said = words.toLowerCase().replace(/[\u2019`]/g, "'").replace(/\bfl(?:y|ying|ies)\b/g, 'flight').replace(/\binspections?(?= (?:is|are|ends?|expires?|runs?|comes?))/, 'sticker').replace(/\brate lock/, 'lock'), span0 = dated ? days(said) : undefined, over = span0 ? OVER.test(said) : false, span = span0 && over ? ahead(span0, said) ?? { ...span0, from: Math.max(span0.from, span0.from === 0 ? new Date().setHours(0, 0, 0, 0) : 0) } : span0, bare = span ? said.replace(span.words, ' ') : said, w = flat(over ? bare.replace(OVER, ' ') : bare).split(' ').filter((x) => x && !FILL.test(x)); if (!w.length || w.length > 6) return [];
  const best: { n: number; l: Contact[] }[] = [];
  for (const l of s.lists) {
    const who = l.fields.filter((f) => f.type === 'customer').map((f) => f.id); if (!who.length) continue; const own = flat(`${l.many} ${l.one}`).split(' ').map(stem).filter((x) => x.length > 2), named = w.filter((x) => own.includes(stem(x))), rest0 = w.filter((x) => !own.includes(stem(x))), rest1 = rest0.filter((x) => !ROLE.test(x)), rest = rest1.length || named.length ? rest1 : rest0, ask0 = named.length ? w : rest;
    const text = (r: (typeof l.rows)[number]) => ` ${flat(l.fields.map((f) => { const v = r.values[f.id], p = s.contacts.find((x) => x.id === v); return p ? `${p.firstName} ${p.lastName}` : f.type === 'date' ? '' : v; }).join(' , '))} `, fits = (t: string, ask: string[]) => (/\d/.test(ask.join('')) ? t.includes(` ${ask.join(' ')} `) : ask.every((x) => t.includes(` ${x} `) || (x.length > 3 && t.includes(` ${stem(x)}`))));
    const day_ = l.fields.filter((f) => f.type === 'date'), ends = over ? day_.filter((f) => OVERS.test(f.name)) : day_, his = over && ends.length > 1 ? ends.filter((f) => w.some((x) => ` ${flat(f.name)}`.includes(` ${stem(x)}`))) : []; if (over && !ends.length) continue; const heads = over ? w.filter((x) => (his.length ? his : ends).some((f) => ` ${flat(f.name)}`.includes(` ${stem(x)}`))) : [];      // "whose lock ends in January": the day called "Locked until"
    const on = (r: (typeof l.rows)[number]) => !span || (his.length ? his : ends).some((f) => f.type === 'date' && r.values[f.id] && +new Date(String(r.values[f.id])) >= span.from && +new Date(String(r.values[f.id])) < span.to);
    if (heads.length) { named.push(...heads); for (const x of heads) { const i = rest.indexOf(x); if (i >= 0) rest.splice(i, 1); } }
    if (!named.length && !rest.length) continue; const rows = l.rows.filter((r) => on(r) && (fits(text(r), ask0) || (named.length > 0 && fits(text(r), rest)))); if (!rows.length || (!named.length && rows.length === l.rows.length)) continue;
    const people = [...new Set(rows.map((r) => who.map((f) => s.contacts.find((p) => p.id === r.values[f])).find(Boolean)))].filter((p): p is Contact => !!p); if (people.length) best.push({ n: named.length, l: people });
  }
  return best.sort((x, y) => y.n - x.n)[0]?.l ?? (span ? [peopleIn(words, c, false), /today|now|tonight/.test(said) ? peopleIn(said.replace(span.words, ' '), c, false) : []].find((l) => l.length) ?? [] : []);
}
