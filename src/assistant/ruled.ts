/**
 * A rule he says in pieces: the first sentence, then "but not on Fridays", then "commercial tenants a hundred and eighty days". What the thinking part writes is looked at before it's built, so that the second piece never eats the first one
 * (121 harder questions, Dec 27, 5:25 AM: the 90 days were gone, a rule went on that nobody switched on, "skips two weeks" waited two weeks more, and "who paid gets the list, the others a reminder" began only for those who paid). `node scripts/check-ruled.mjs`.
 */
export interface Step { do?: string; if?: string; yes?: Step[]; no?: Step[]; wait?: string; who?: string; words?: string }
const N: Record<string, number> = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12, fourteen: 14, thirty: 30, sixty: 60, ninety: 90 }, LONG: Record<string, number> = { minute: 1, hour: 60, day: 1440, week: 10080, month: 43200 };
const TIME = /\b(\d+|an?|one|two|three|four|five|six|seven|eight|nine|ten|twelve|fourteen|thirty|sixty|ninety)[- ](minute|hour|day|week|month)s?\b/gi;
const times = (w: string): number[] => [...w.matchAll(TIME)].map((m) => (Number(m[1]) || N[m[1].toLowerCase()] || 0) * LONG[m[2].toLowerCase()]).filter(Boolean);
/** The steps come as a list or as its text. */
export const stepsIn = (v: unknown): Step[] => { try { const x = typeof v === 'string' ? JSON.parse(v) : v; return Array.isArray(x) ? (x as Step[]) : []; } catch { return []; } };
const all = (l: Step[]): Step[] => l.flatMap((s) => [s, ...all(s.yes ?? []), ...all(s.no ?? [])]);
const SWITCHED = /\b(?:turn|switch|put|get) (?:it |that |them |this |the \w+ )?on\b|\b(?:it|that) on\W*$|\bgo(?:es)? live\b|\bactivate\b|\bstart it\b|^\W*(?:yes|yeah|yep|sure|ok(?:ay)?|do it|go ahead)\b/i;
const LESS = /\b(?:forget|remove|without|out|drop|no longer|instead|any ?more|cancel|delete|only|leave|rather|never ?mind|skip|stop|just|don'?t|not)\b/i;

/** Small things put right without asking: it's on only when he says so, and what the start waited for already isn't waited for again. Says what it did. */
export function tidyRule(args: Record<string, unknown>, words: string): string {
  const did: string[] = []; if (args.on !== undefined && !/^(?:no|false|off)$/i.test(String(args.on)) && !SWITCHED.test(words)) { delete args.on; did.push('stays a draft'); }
  const l = stepsIn(args.steps); if (l[0]?.if && args.when) { const w = String(args.when), n = w.replace(/[,;]?\s+(?:but |and )?(?:not (?:for|in|on|if|when|the|from|with|to|at|between)|except|unless|excluding|only (?:for|if|on|in))\b.*$/i, '').trim(); if (n !== w && n.split(/\s+/).length > 2) { args.when = n; did.push('the exception stands once, in its question'); } } /* "An appointment is marked no show, but not for kids" asked the same thing twice */
  const at = times(String(args.when ?? '')), same = (s?: Step) => !!s?.wait && !(s as { answer?: unknown }).answer && times(s.wait).some((x) => at.includes(x)); let cut = false;
  const less = (x: Step[]): Step[] => { if (same(x[0]) && x.length > 1) { cut = true; return x.slice(1); } if (x[0]?.if) return [{ ...x[0], ...(x[0].yes ? { yes: less(x[0].yes) } : {}), ...(x[0].no ? { no: less(x[0].no) } : {}) }, ...x.slice(1)]; return x; };
  if (l.length && at.length && !/\bbefore\b/i.test(String(args.when))) { const n = less(l); if (cut) { args.steps = typeof args.steps === 'string' ? JSON.stringify(n) : n; did.push('waits only once'); } }
  /* "But my wife can call": when SHE calls, HIS phone rings, never hers ("it rings for your his wife", heard Dec 27, 6:03 AM) */
  const now = stepsIn(args.steps), him = (x: Step[], q = ''): boolean => x.map((s) => { let hit = false; const who = (s.who ?? '').toLowerCase().replace(/^(?:the|his|her|my|your) /, ''); if (s.do === 'ring' && who.length > 2 && who !== 'me' && q.toLowerCase().includes(who)) { s.who = 'me'; hit = true; } if (s.yes) hit = him(s.yes, s.if ?? '') || hit; if (s.no) hit = him(s.no) || hit; return hit; }).some(Boolean);
  if (now.length && him(now)) { args.steps = typeof args.steps === 'string' ? JSON.stringify(now) : now; did.push('his own phone rings'); }
  return did.join(', ');
}
const SMALL = /^(?:the|and|its|it's|it|is|are|was|a|an|of|to|in|on|for|or|he|she|they|them|his|her|their|has|have|had|that|this|with|by|any|already|did|does|do|when|somebody|someone)$/, root = (w: string) => ({ paid: 'pay', pays: 'pay', signed: 'sign', signs: 'sign', came: 'come', comes: 'come' })[w] ?? w.replace(/(?:ing|ed|es|s)$/, '');
const roots = (t: string) => [...new Set((t.toLowerCase().match(/[a-z']+/g) ?? []).filter((x) => !SMALL.test(x)).map(root))];
/** What's wrong with it, told to the thinking part, which writes it once more. '' = fine. `was`: the rule that stands there, as it was written. */
export function wrongRule(args: Record<string, unknown>, words: string, was = ''): string {
  const when = String(args.when ?? ''), l = stepsIn(args.steps), change = /^(?:yes|true)$/i.test(String(args.change ?? '')); if (!l.length) return '';
  const two = [...new Set(times(when))]; if (two.length > 1 && /\bor\b/i.test(when)) return `One rule has ONE start, and "${when}" has two. The rule that stands there stays exactly as it is, and the other case becomes a second rule of its own: automation.write WITHOUT change, with its own name, its own start and its own steps.`;
  const q = l[0].if, mine = q ? roots(q) : []; if (q && mine.length > 1 && l[0].yes?.length && l[0].no?.length && !/\bnot\b|n't\b/i.test(q) && !/\b(?:except|but not|or)\b/i.test(when)) { const have = roots(when); if (mine.every((x) => have.includes(x))) return `The start "${when}" already answers "${q}", so the others never come into this rule. Start it where ALL of them come in, a day or an hour that comes for everybody ("every morning", "a week before camp starts", "a job is booked"), and ask "${q}" there.`; }
  if (change && was && !LESS.test(words)) { let old: Step[] = []; try { old = stepsIn((JSON.parse(was) as { steps?: unknown }).steps); } catch { old = []; } const count = (x: Step[]) => { const n = new Map<string, number>(); for (const s of all(x)) if (s.do) n.set(s.do, (n.get(s.do) ?? 0) + 1); return n; }, now = count(l), gone = [...count(old)].filter(([k, n]) => (now.get(k) ?? 0) < n).map(([k]) => all(old).filter((s) => s.do === k).map((s) => `${k} ${s.who ?? ''} "${(s.words ?? '').slice(0, 60)}"`).join(', ')); if (gone.length) return `The rule LOST what was there: ${gone.join('; ')}. He only added something. Write the whole rule again: everything that stood in it stays, word for word, and his new case comes in beside it.`; }
  return '';
}
