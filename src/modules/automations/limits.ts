/**
 * What stands in the words of the start and has to be a box (CHECK, Dec 27, 3:54 AM: "a condition only written into the rule's name and called done"). "Every Friday, only his own apartment, not the neighbor's":
 * the start is Friday, the rest is a condition one sees and that really holds. What nobody can put into one box by himself (a second hour, a second deed) goes back with how to write it. `node scripts/check-limits.mjs`.
 */
import { testOf } from '@/data/spoken';
import type { Cond, Step } from '@/types';
import { Problem } from '@/assistant/types';
import { condsOf, startFrom } from './outline';

const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const SMALL = /^(?:only|just|when|then|than|that|this|they|them|their|there|these|those|with|from|have|hasn|haven|didn|doesn|isn|aren|must|into|every|each|comes|come|gets|been|were|will|which|what|whoever|somebody|someone|customer|customers|people|ones|already|same|also|first|once|after|before|until|the|and|not|for|his|her|its|has|had|was|are|out|new|who|one|all|any|but|she|you|our)$/;
/** The words that carry it, by their stem. */
const stems = (w: string): string[] => [...new Set((w.toLowerCase().match(/[a-z][a-z'-]*|\d[\d,.:]*/g) ?? []).map((x) => x.replace(/n't$|'s$|[,.:]+$/g, '')).filter((x) => /\d/.test(x) || (x.length > 2 && !SMALL.test(x))).map((x) => x.slice(0, 5)))];
const all = (l: Step[]): Step[] => l.flatMap((x) => [x, ...all(x.yes ?? []), ...all(x.no ?? [])]);

/** The start, and what hangs on it. "is only available until noon" is one thing, ", only on Friday" is another. */
const CUT = /\s*[,;]\s*(?:(?:and|but)\s+)?(?=(?:only|just|not|never|except|unless|without|as long as)\b)|\s+(?:and |but )(?=(?:only|not|never)\b)|\s+(?=(?:except|unless|but not|without|as long as)\b)|\s+(?=only (?:for|when|if|on|in|at|from|the|those|who|with|new|big)\b)|\s*;\s*|\s*,(?!\d)\s*(?:and\s+|but\s+)?|\s+and\s+(?=(?:the|my|his|her|their|it|he|she|they|we|by|until|till|nobody|somebody|there)\b)/;
const DEED = /^(?:please )?(?:remind|text|tell|call|send|write|ask|e-?mail|charge|make|put|give|copy|book|order|let|have)\b(?! (?:comes?|is|from|in)\b)|^by .+ from (?:the|my|a) /i, SPAN = /\b(?:until|till|before|after|by|from|at)\s+(?:\w+ )?(?:noon|midnight|\d{1,2}(?::\d\d)?(?:\s*(?:am|pm|o'clock))?|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b/i, SOMEBODY = /\b(?:available|there|works?|working|answers?|in the office|around|here|must|has to|have to|needs? to|should)\b/i;
const DAYS = '^(?:sunday|monday|tuesday|wednesday|thursday|friday|january|february|march|april|may|june|july|august|september|october|november|december)';
/** What he was asked to write as a box and wrote the same way again: then the AI decides it, and one sees that. */
const asked = new Map<string, number>(), again = (k: string) => { const now = Date.now(), was = asked.get(k); asked.set(k, now); return !!was && now - was < 90_000; };

/** "only for the same therapist" > "It's for the same therapist". "except Mrs. Katz" > "It's Mrs. Katz", and then not. */
export function sentence(q: string): { words: string; not: boolean } {
  const m = q.match(/^(?:but |and )?(only|just|not|never|except|unless|without|as long as|but not)\b\s*(?:(?:when|if|for when)\s+)?(.*)$/i), not = !!m && /^(?:not|never|except|unless|without|but not)$/i.test(m[1]), rest = (m ? m[2] : q).replace(/[.?!]+$/, '').trim(), no = /^without$/i.test(m?.[1] ?? '');
  if (no) return { words: `It has ${rest}`, not: true }; if (!m || /^(?:it|he|she|they|that|there)(?:'s|'re)\b/i.test(rest) || /^(?:he|she|they|we|there|somebody|nobody|i|it) (?!of\b)[a-z]/i.test(rest) || /^(?:it|the [\w' -]+|my [\w' -]+|[A-Z][a-z]+) (?:is|are|was|has|have|had|does|did|do|didn't|doesn't|don't|isn't|hasn't|can|can't|won't|will|owes?|wants?|pays?|paid|lives?|comes?|says?|said|ordered|signed|wrote|answers?|answered|bought|needs?|works?)\b/i.test(rest)) return { words: cap(rest), not };
  return { words: `It's ${rest.replace(/^(?:the ones|those) (?:that|who|which) /i, 'one of those who ')}`, not };
}
export interface Limits { /** What really starts it. */ when: string; /** Said about the start, true or not when it starts. */ conds: Cond[]; /** Boxes around everything, in his order. */ ifs: { label: string; test: Cond; tests?: Cond[]; any?: boolean }[] }
export function limits(when: string, steps: Step[]): Limits {
  { const one_ = when.trim().toLowerCase(); if (/^(?:tonight|today|tomorrow(?: \w+)?|now|right now|this (?:evening|afternoon|morning|week)|on \w+day (?:once|this week))$/.test(one_) && !again(`once ${one_}`)) throw new Problem(`"${when}" is one time, and a rule runs again and again. Do it once instead: a message or a task for the one who has to know.`); }
  const [base0, ...rest] = when.split(CUT).map((x) => x?.trim()).filter(Boolean), out: Limits = { when: base0 ?? when, conds: [], ifs: [] }; if (!base0) return { ...out, when };
  const ifs = all(steps).filter((x) => x.kind === 'if'), seen = new Set(stems(ifs.map((x) => `${x.label} ${x.test?.value ?? ''}`).join(' '))), has = (w: string) => { const s = stems(w); return !!s.length && s.some((x) => seen.has(x)); }, given = startFrom(when, []).conds, kept: string[] = [base0];
  // stars and one certain job stand in the start itself
  const star = base0.match(/\b(?:under|below|less than|fewer than|over|above|at least|more than|only)?\s*(?:one|two|three|four|five|[1-5])(?: or (?:less|more|fewer|two|three|four|five))? stars?(?: or (?:less|more|fewer|under|up|better|worse))?\b/i); if (star && !ifs.some((x) => x.test?.of === 'stars')) { const t = testOf(`It's ${star[0].trim()}`)?.test; if (t?.of === 'stars') { out.ifs.push({ label: cap(`It's ${star[0].trim()}`), test: t }); } }
  const one = base0.match(/\b(?:in|on|for|at|of|from) ((?:job|project|building|store|house|branch|site|lot|unit|truck|apartment|office) (?:number |no\.? |#)?(?:\d+\w*|one|two|three|four|five|six|seven|eight|nine|ten|[A-Z]\w*))\b/i); if (one && !has(one[1])) out.ifs.push({ label: cap(`It's ${one[1]}`), test: { of: 'ai', value: `Is it ${one[1]}?` } });
  /** The steps do it already: their words have what the clause says, or it's only how long they wait. */
  const words1 = new Set(stems(all(steps).map((x) => `${x.text ?? ''} ${x.name ?? ''} ${x.who ?? ''}`).join(' '))), pause = all(steps).some((x) => x.kind.startsWith('wait')), done = (q: string) => { const s = stems(q); return (pause && /^(?:then |and )*(?:an?|one|two|three|\d+) (?:minutes?|hours?|days?|weeks?|months?)(?: later| after(?: that)?)?$/i.test(q)) || (s.length > 0 && s.filter((x) => words1.has(x)).length / s.length >= 0.5); };
  let last: 'only' | '' = '';
  const place = base0.match(/\b(?:from|in) ([A-Z][a-z]+(?: [A-Z][a-z]+)?)$/); if (place && !has(place[1]) && !given.some((c) => c.of === 'town') && !new RegExp(DAYS, 'i').test(place[1])) out.ifs.push({ label: `It's from ${place[1]}`, test: { of: 'town', value: place[1] } });
  for (const q of rest) {
    if ((!/^(?:but |and )?(?:only|just|not|never|except|unless|without)\b/i.test(q) && !SPAN.test(q) && done(q)) || /^(?:or|and)\b/i.test(q) || (!/\s/.test(q) && !/\d/.test(q))) { kept.push(q); continue; } /* "Tuesday, Wednesday" */
    const said = sentence(q), real = condsOf(said.words), sure = real.conds.length > 0 && real.conds.every((c) => c.of !== 'ai' && c.of !== 'custom');
    const lead = q.match(/^(?:but |and )?(only|just|not|never|except|unless|without|as long as|but not)\b/i)?.[1].toLowerCase(); if (last && lead === 'not' && out.ifs.length && out.ifs[out.ifs.length - 1].test.of === 'ai') { const x = out.ifs[out.ifs.length - 1]; x.label += `, ${q}`; x.test = { of: 'ai', value: `${x.label}?` }; continue; } last = lead === 'only' ? 'only' : ''; /* "only his own, not the neighbor's" is one thing said twice */
    if (has(q)) { kept.push(q); continue; } const deed = DEED.test(q), span = SPAN.test(q) && SOMEBODY.test(q); if (/\bcalls?\b|\brings?\b/i.test(base0) && !lead && /\b(?:answers?|picks? (?:it )?up|takes? (?:it|them|over)|gets? (?:it|them))$/i.test(q) && !again(q.toLowerCase())) throw new Problem(`"${q}" stands only in the words of the start. Whose phone rings is a step: {"do":"ring","who":"${q.replace(/ (?:answers?|picks?|takes?|gets?|always|should|has to)\b.*$/i, '').toLowerCase()}"}.`); if (!deed && !span && sure && !said.not && real.conds.every((c) => given.some((g) => g.of === c.of && g.value === c.value && !!g.not === !!c.not))) { kept.push(q); continue; }
    if ((deed || span) && !again(q.toLowerCase())) throw new Problem(deed ? `"${q}" stands only in the words of the start, and nothing does it. "when" is only what starts it: write that as a step of its own, with who gets it and the whole text, and an {"if"} around it for whom it's meant.` : `"${q}" stands only in the words of the start, and nothing in the boxes does it. Write it as a box: {"if":"It's before 12 PM","yes":[what happens then],"no":[what happens after that]}, and say who, with "ring" for a person whose phone rings.`);
    if (deed) { kept.push(q); continue; }
    if (!lead && !sure && !again(q.toLowerCase())) throw new Problem(`"${q}" stands only in the words of the start, and nothing in the boxes does it. Is it a condition? Then it's an {"if"} around the steps. Is it something else he wants? Then it's a rule of its own, with its own name and without "change".`);
    const conds = real.conds.length ? real.conds : [{ of: 'ai' as const, value: `${said.words}?` }], neg = said.not && conds.length === 1 ? [{ ...conds[0], not: !conds[0].not || undefined } as Cond] : conds, words = said.not ? (/^It's /.test(said.words) ? said.words.replace(/^It's /, "It's not ") : /^It has /.test(said.words) ? said.words.replace(/^It has /, 'It has no ') : `Not when ${/^I\b/.test(said.words) ? said.words : said.words[0].toLowerCase() + said.words.slice(1)}`) : said.words;
    out.ifs.push({ label: words, test: neg[0], ...(neg.length > 1 ? { tests: neg.slice(1), any: real.any } : {}) });
  }
  out.when = kept.length > 1 ? kept.reduce((a, b, i) => (i ? `${a}, ${b}` : b), '') : kept[0]; if (kept.length === rest.length + 1) out.when = when; out.conds = startFrom(out.when, []).conds; return out;
}

/** "tell me" with his own sentence in it: he'd get his wish back instead of having it done. */
export function echo(when: string, steps: Step[], me?: string): void {
  const l = all(steps).filter((x) => !x.kind.startsWith('wait') && x.kind !== 'if'); if (!l.length) return; const back = l.find((x) => (x.kind === 'notify' && (!x.userId || x.userId === me)) && /^(?:please )?(?:copy|e-?mail|text|send|write to|remind|notify|forward to|let)\b.{0,12}\b(?:the|his|her|their|him|them|my)\b/i.test(x.text ?? ''));
  if (back && !again(`back ${back.text}`)) throw new Problem(`"${back.text}" only tells him to do it himself. It has to happen by itself: {"do":"text","to":"who gets it","words":"the whole text"}.`);
  if (!l.every((x) => x.kind === 'notify' && (!x.userId || x.userId === me) && !x.name)) return; const w = stems(when), t = stems(l.map((x) => x.text ?? '').join(' ')); if (w.length < 3 || !t.length || /\{(?:name|first|amount|when|service|said)\}/.test(l.map((x) => x.text).join(' '))) return;
  const same = t.filter((x) => w.includes(x)).length / t.length; if (same >= 0.6 && !again(`echo ${when}`)) throw new Problem(`That only tells him his own sentence back. Who has to do or hear something then? A reminder goes to the customer: {"do":"text","words":"Hi {first}, ..."}, with an {"if"} for whom it's meant. A list of things that have to come in: a {"do":"task"} or a text that asks for them, a wait, and an {"if":"Something is still missing"}.`);
}
