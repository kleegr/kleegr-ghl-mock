/**
 * He changes the rule in front of him with three words: "Also Wednesday", "Not for my wife", "Not Klein", "Till eight in the morning". The rule's own command understands most of it (modules/automations/change.ts); here his words are made plain
 * for it first, and what it reports becomes one short sentence that says exactly what is different now. HIS-ASKS 38: "The rule on the page says after each change exactly what I said." scripts/check-quiet.mjs, part 16.
 */
import { useStore } from '@/store/useStore';
import { usePlay } from '@/modules/automations/play';
import type { Work } from './work';

const NUMBER: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 }, H = `(\\d{1,2}|${Object.keys(NUMBER).join('|')})`;
/** "Eight in the morning" is 8 AM, and not before noon. */
const clock = (w: string) => w.replace(new RegExp(`\\b${H}(?: o'?clock)? (in the morning|in the afternoon|in the evening|at night)\\b`, 'gi'), (_, h: string, p: string) => `${NUMBER[h.toLowerCase()] ?? h} ${/morning/i.test(p) ? 'AM' : 'PM'}`);
const OUT = /^\W*(?:(?:ok(?:ay)?|and|but|just|also|please|actually)[, ]+)*(?:not|except|without|leave out|but not|skip)(?: (?:for|to|when it'?s|from|if it'?s))? (?:mr\.? |mrs\.? )?([a-z][a-z'-]+(?: [a-z][a-z'-]+)?)\W*$/i;
/** "Not Klein", and Klein is one of his customers. */
function customer(w: string) { const n = w.match(OUT)?.[1]?.toLowerCase(); if (!n) return undefined; const l = useStore.getState().contacts; return l.find((c) => `${c.firstName} ${c.lastName}`.toLowerCase() === n) ?? l.find((c) => c.lastName.length > 2 && c.lastName.toLowerCase() === n); }
const near = () => useStore.getState().workflows.find((x) => x.id === usePlay.getState().near), cap = (t: string) => t.replace(/^[a-z]/, (c) => c.toUpperCase()), low = (t: string) => t.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase());

/** "Till two", and the rule stands between noon and one: between noon and two. */
function hours(w: string): string {
  const m = w.match(new RegExp(`^\\W*(?:(?:ok(?:ay)?|no|make it|and|better|rather)[, ]+)*(till|until|to|from) ${H}(?: ?([ap])\\.?m\\.?| ([AP])M)?\\W*$`, 'i')), b = JSON.stringify(near()?.steps?.[0] ?? '').match(/between (\d{1,2}(?::\d\d)? [AP]M) and (\d{1,2}(?::\d\d)? [AP]M)/); if (!m || !b) return w;
  const h = NUMBER[m[2].toLowerCase()] ?? Number(m[2]), p = m[3] ?? m[4], at = `${h} ${p ? `${p.toUpperCase()}M` : h >= 8 && h < 12 ? 'AM' : 'PM'}`; return /from/i.test(m[1]) ? `Make it between ${at} and ${b[2]}` : `Make it between ${b[1]} and ${at}`;
}
let tagged: { id: string; tag: string } | null = null;
/** "Forget that": the tag that left him out goes too. */
export const forgetTag = (): void => { const t = tagged; tagged = null; const x = t && useStore.getState().contacts.find((y) => y.id === t.id); if (x) useStore.getState().updateContact(x.id, { tags: x.tags.filter((y) => y !== t!.tag) }); };

/** A few words that change the rule in front of him, and no order of their own ("Order ten more", "Ten percent off for Weiss"). On another page only what plainly speaks of it. */
export const changesIt = (w: string, there: boolean): boolean => (there ? /^\W*(?:(?:ok(?:ay)?|no|wait|actually|please)[, ]+)*(?:also|too|and|but|not|only|except|unless|without|skip|till|until|to|from|make it|make that|better|instead|by|after|before|at|on|every|wait|call|tell|text|email|forget|take out|leave out|drop|add|change|for|if|when|in)\b|\b(?:too|also|as well|instead|only|except|not|unless|hears?|gets?)\b|\b(?:minutes?|hours?|days?|weeks?|o'?clock|[ap]m)\b/i : /^\W*(?:(?:ok(?:ay)?|no|wait|actually)[, ]+)*(?:also|and (?:also|on|for|by)|but|not|only (?:for|on|if|when|after|before|new)|except|unless|make it|instead|till|until)\b|\b(?:too|as well)\W*$|\bthe rule\b/i).test(w);

/** His words the way the rule's command understands them, and what has to be done beside it. */
export function plainly(said: string): { words: string; after?: () => string } {
  const w = hours(clock(said.replace(/[\u2018\u2019]/g, "'").replace(/\b(?:shabb?[oae]s|shabb?at|shabbath|sabbath)\b/gi, 'Saturday'))), c = customer(w); if (!c) return { words: w };
  const tag = c.lastName.toLowerCase(), calls = near()?.triggers?.[0]?.kind === 'ivr', name = `${c.firstName} ${c.lastName}`.trim();
  return { words: calls ? `But not for my ${tag}` : `Not my ${tag}`, /* the rule leaves out whoever has that tag: so that's him from now on */ after: () => { const x = useStore.getState().contacts.find((y) => y.id === c.id); if (x && !x.tags.includes(tag)) { useStore.getState().updateContact(c.id, { tags: [...x.tags, tag] }); tagged = { id: c.id, tag }; } return calls ? `${name} gets through as always.` : `Not for ${name} any more. Everybody else as before.`; } };
}
const RULE = /(?:^|[.:]\s+|\s)"[^"]+", (?:a draft, not switched on yet|it's on|it's off)\b[\s\S]*$/, ONLY: [RegExp, (m: RegExpMatchArray) => string][] = [
  [/^isn't tagged "([^"]+)"$/i, (m) => `Not for whoever has the tag \u201c${m[1]}\u201d any more.`], [/^it's a new customer$/i, () => 'Only for new customers now.'], [/^it isn't a new customer$/i, () => 'Not for new customers any more.'], [/^it isn't (.+)$/i, (m) => `Not on ${m[1].replace(/ or /g, ' and ')} any more.`],
  [/^it's ((?:sun|mon|tues|wednes|thurs|fri|satur)day\b.*)$/i, (m) => `Only on ${m[1].replace(/ or /g, ' and ')} now.`], [/^it's ((?:after|before|between) .+)$/i, (m) => `Only ${m[1]} now.`], [/^(.+ stars? or (?:less|more)|.+ stars?)$/i, (m) => `Only for ${low(m[1])} now.`],
];
/** What changed, in one sentence for whoever reads it. '' = the report says nothing about a rule. */
export function changed(did: string): string {
  if (!RULE.test(did)) return ''; const head = did.replace(RULE, '').replace(/^rule\s*$/, '').trim(), l = head.split(/(?<=[.?])\s+(?=[A-Z])/), one = l[0]?.replace(/[.\s]+$/, '') ?? ''; let m: RegExpMatchArray | null; if (!one) return '';
  if ((m = one.match(/^only when: (.+)$/i))) { const x = m[1].replace(/\?$/, ''), f = ONLY.find(([r]) => r.test(x)); return f ? f[1](x.match(f[0])!) : `Only when ${low(x)} now.`; }
  if ((m = one.match(/^(your .+?) gets? through as always$/i))) { const tags = m[1].split(/,| and /).map((x) => x.replace(/^\s*your /i, '').trim()).filter(Boolean); return `${cap(one)}. It goes by the tag ${tags.map((x) => `\u201c${x}\u201d`).join(' and ')} on the card.`; }
  if ((m = one.match(/^put in: tell (.+)$/i))) return `${cap(m[1])} hears about it too now.`; if (/^put in: make a task$/i.test(one)) return 'There\u2019s a task for your people in it now too.'; if ((m = one.match(/^put in: (?:send )?(.+)$/i))) return `New in it: ${m[1]}.`; if ((m = one.match(/^took out (.+)$/i))) return `${cap(m[1])} is out.`;
  return `${cap(one).replace(/, in the words that go out too$/, ', also in the words that go out')}.`;
}
/** He says it, and it's done. What it asks back ("There's no wait in it. Should I put one in?") he has just said. */
export async function changes(work: Work, said: string, mine: () => boolean = () => true): Promise<{ ok: boolean; line: string; did: string }> {
  tagged = null; const p = plainly(said), run = (n: string, a: Record<string, unknown>) => work.run(n, a, new AbortController().signal, mine); let r = await run('automation.step', { do: 'say', words: p.words }); if (!r.ok && r.yes) r = await run(r.yes.name, r.yes.args as Record<string, unknown>);
  const m = !r.ok && r.say.match(/no wait in it\. Should I put one in, (.+?)\?/i); if (m) { r = await run('automation.step', { do: 'add', words: `wait ${m[1]}`, where: 'first' }); if (r.ok) return { ok: true, line: `It waits ${m[1]} first now.`, did: r.did }; }
  if (!r.ok) return { ok: false, line: r.say, did: '' }; const own = p.after?.() ?? ''; return { ok: true, line: own || changed(r.did), did: own ? `${own} ${r.did}` : r.did };
}
