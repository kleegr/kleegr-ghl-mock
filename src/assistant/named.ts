/**
 * "No, Malky." The hall is loud and the names around here sound alike, so a name comes in wrong now and then (Dec 27: the real voice heard Moishy for Malky).
 * What was just done for the wrong one goes back, and the same is done for the right one, in the same second. Here is only what he means; work.ts does it. `node scripts/check-named.mjs`
 */
import type { Contact, User } from '@/types';
import { isName, plainThing, WORDY } from './mean';
import { bare, fullName, look, sound, titled } from './people';

export interface Named { /** which word of the order named him */ key: string; was: string; now: string }
const low = (x: string) => bare(x).toLowerCase();
/** It has to say that something was wrong, or say the name as a name. "Malky" alone can be the answer to a question. */
const MARK = /\b(?:no|nope|nah|not|wrong|sorry|wait|actually|i said|i meant|i mean|the name(?:'s| is| was)|(?:his|her) name(?:'s| is)|it's|its|it is|that's|(?:he|she)(?:'s| is)(?: called)?|called)\b/i;
const LEAD = /^(?:(?:no|nope|nah|wrong(?: name| one)?|sorry|wait|hold on|one second|hey|oh|oy|um|uh|but|and|listen|look|actually|i said|i meant|i mean|the name(?:'s| is| was)|(?:his|her) name(?:'s| is)|it's|its|it is|it was|that's|(?:he|she)(?:'s| is)(?: called)?|called|for|to|with|text|call|write|tell|make it|change it to|put in)(?=[\s,.!?]|$)[\s,.!?]*)+/i;
const TAIL = /[\s,.!?]*(?:\b(?:i said|please|right|okay|ok|you hear|with (?:a|an) \p{L}+|like that|instead)\b[\s,.!?]*)+$/iu;
const OTHER = /^(?:mon|tues|wednes|thurs|fri|satur|sun)day$|^(?:january|february|march|april|june|july|august|september|october|november|december|today|tonight|tomorrow|noon|morning|evening|afternoon|thanks|thank|good|great|nice|fine|cool|wow|perfect|exactly|never|later|enough|stop|kleegr|whatsapp|email|text|cash|check|credit|visa|zelle|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|blue|red|green|white|black|yellow|purple|orange|gray|grey)$/i;
/** How far two names are apart in the ear: 0 is the same. */
function far(a: string, b: string): number { const x = sound(a), y = sound(b); if (x === y) return 0; const d = Array.from({ length: y.length + 1 }, (_, i) => i); for (let i = 1; i <= x.length; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= y.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (x[i - 1] === y[j - 1] ? 0 : 1)); p = t; } } return d[y.length] / Math.max(1, x.length, y.length); }

/** The name he puts right, and the one he says it isn't. */
export function rights(words: string, all: Contact[], users: User[] = []): { now: string; not: string } | undefined {
  const w = words.replace(/[\u2019`]/g, "'").replace(/\b(mrs?|ms|dr)\./gi, '$1').replace(/\s+/g, ' ').trim(); if (!w || w.split(' ').length > 14 || !MARK.test(w)) return undefined;
  const known = new Set([...all.flatMap((c) => [c.firstName, c.lastName]), ...users.flatMap((u) => u.name.split(' '))].map((x) => x.toLowerCase()).filter((x) => x.length > 2));
  const name = (x: string) => { const l = x.trim().split(' ').filter(Boolean); return l.length > 0 && l.length < 4 && l.every((y) => /^\p{L}[\p{L}'.-]+$/u.test(y) && (/^\p{Lu}/u.test(y) ? known.has(y.toLowerCase()) || !OTHER.test(y) : known.has(y.toLowerCase()) && !OTHER.test(y) && !WORDY.test(y.toLowerCase()))) && isName(x) && !plainThing(x); };
  let not = ''; const rest = w.replace(/[\s,.;-]*\b(?:and |it's |its |that's )?not (?:for |to |with )?((?:\p{L}[\p{L}'-]+ ?){1,3})(?=[,.!?;]|$| but| it's| i said)/iu, (m, n: string) => { if (!name(n)) return m; not = n.trim(); return ', '; }).replace(/\bbut\b/gi, ',');
  const l = rest.split(/[,.!?;]+| - /).map((x) => { let y = x.trim(), z = ''; while (y !== z) { z = y; y = y.replace(LEAD, '').replace(TAIL, '').trim(); } return y; }).filter(Boolean); if (!l.length || l.some((x) => !name(x))) return undefined;
  // "Malky. Malky Stern!": the longest one, when they're all the same
  const long = [...l].sort((a, b) => b.split(' ').length - a.split(' ').length)[0]; if (l.some((x) => !low(x).split(' ').every((y) => low(long).split(' ').includes(y)))) return undefined; return { now: long.replace(/(^|\s)\p{Ll}/gu, (x) => x.toUpperCase()), not };
}

/** Whom the order was for, and for whom it is. `args`: what was just ordered. */
export function renamed(words: string, name: string, args: Record<string, unknown>, all: Contact[], users: User[] = []): Named | undefined {
  const r = rights(words, all, users); if (!r) return undefined; const mate = (x: string) => users.some((u) => !u.isCurrentUser && (low(u.name) === low(x) || low(u.name.split(' ')[0]) === low(x)));
  const person = (k: string, v: unknown): v is string => typeof v === 'string' && !!v.trim() && v.split(' ').length < 5 && !/;/.test(v) && (/^(?:who|for|with)$/.test(k) || (k === 'name' && /^(?:contact|deal|person|staff)\./.test(name)) || (/^(?:to|which)$/.test(k) && (look(v, all).sure || mate(v)))) && isName(v) && !plainThing(v);
  const own = Object.entries(args).filter((x): x is [string, string] => person(x[0], x[1])); if (!own.length) return undefined; const parts = (x: string) => bare(x).split(' ').filter(Boolean), alike = (x: string, y: string) => parts(x).some((a) => parts(y).some((b) => far(a, b) < 0.34));
  const [key, was] = (r.not ? own.find(([, v]) => alike(r.not, v)) : mate(r.now) ? own.find(([, v]) => mate(v)) ?? own.find(([, v]) => !mate(v) && alike(r.now, v)) : own.find(([, v]) => !mate(v)) ?? own[0]) ?? []; if (!key || !was || low(was) === low(r.now)) return undefined;
  const a = parts(was), b = parts(r.now); let now = r.now; if (b.length === 1 && a.length > 1) {
    const x = b[0], first = a.slice(0, -1).join(' '), last = a[a.length - 1], whole = look(`${x} ${last}`, all), isLast = all.some((c) => low(c.lastName) === low(x)), isFirst = all.some((c) => low(c.firstName) === low(x)), d1 = far(x, first), d2 = far(x, last);
    if (low(x) === low(first) || low(x) === low(last)) return undefined; /* he only says it once more */ now = r.not ? (alike(r.not, last) && !alike(r.not, first) ? (d2 < 0.5 ? `${first} ${x}` : x) : `${x} ${last}`) : whole.hit && whole.sure ? `${x} ${last}` : isLast && !isFirst ? (d2 < 0.5 ? `${first} ${x}` : x) : d1 <= d2 || isFirst ? `${x} ${last}` : `${first} ${x}`;
  } const hit = look(now, all); return { key, was, now: hit.hit && hit.sure && !mate(now) && !titled(now) /* "Mrs. Green" isn't Avrumy Green */ ? fullName(hit.hit) : now };
}
/** The same order with the right name in it, also where the name stands in the words of a message. */
export function swap(args: Record<string, unknown>, n: Named): Record<string, unknown> {
  const a = bare(n.was).split(' '), b = bare(n.now).split(' '), pairs: [string, string][] = [[a.join(' '), b.join(' ')]]; if (a.length > 1 && b.length > 1 && a[0] !== b[0]) pairs.push([a[0], b[0]]); if (a.length > 1 && b.length > 1 && a[a.length - 1] !== b[b.length - 1]) pairs.push([a[a.length - 1], b[b.length - 1]]);
  return Object.fromEntries(Object.entries(args).map(([k, v]) => [k, k === n.key ? n.now : typeof v === 'string' ? pairs.reduce((t, [x, y]) => t.replace(new RegExp(`(?<![\\p{L}])${x.replace(/[^\p{L}\p{N} ]/gu, '.')}(?![\\p{L}])`, 'gu'), y), v) : v]));
}
