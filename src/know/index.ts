/**
 * What he knows about Kleegr (lane KNOW): one card for every feature, in an owner's words. Written in /demo-system/knowledge, packed into cards.json from there (pack.mjs), so nothing is changed here by hand.
 * It loads by itself behind the first screen. Before it's there, everything answers with nothing and nobody waits.
 */
import { knows_ } from '@/assistant/cards';
import { finder, type Card, type Finder } from './find';
import { trade } from './trade';
export { forget } from './trade';
export type { Card } from './find';

let it: Finder | null = null;
export const ready: Promise<void> = import('./cards.json').then(async (m) => { if (typeof requestIdleCallback === 'function') await new Promise((r) => { requestIdleCallback(r, { timeout: 5000 }); }); /* after the first screen, not in the middle of it */ it = finder((m as unknown as { default: Card[] }).default); }).catch(() => { /* then he knows what his text says */ });

/** Orders that build a thing out of its parts: there the example is the pattern (steps, fields, when and then). In all others the name, the words and the sum are somebody's: they're left open, so that nobody takes an example for his. */
const BUILDS = /^(?:board\.(?:make|add|step)|part\.make|list\.remind|automation\.make|form\.make|dashboard\.make|report\.make|team\.sees|calendar\.add) /, KEEP = /^(?:how|channel|kind|do|sure|often|every|days|fields|steps|to|by|on|off|which|status|is|says|part|as)$/;
export const blank = (order: string): string => { if (BUILDS.test(order)) return order; const i = order.indexOf(' '); if (i < 0) return order; try { const a = JSON.parse(order.slice(i)) as Record<string, string>; return `${order.slice(0, i)} ${JSON.stringify(Object.fromEntries(Object.entries(a).map(([k, v]) => [k, KEEP.test(k) ? v : `‹his ${k}›`])))}`; } catch { return order.slice(0, i); } };
/** What each of the seven words lets him promise. */
const HAS: Record<Card['has'], string> = { yes: 'THERE TODAY', first: 'THERE, but something has to be done first (limits say what)', switch: 'THERE, our team switches it on for him', plan: 'THERE as an extra on some plans', soon: 'NOT FOR EVERYBODY YET, no date, the team here tells him', build: 'OUR TEAM BUILDS IT, he hears price and time before the start', no: "ISN'T THERE. Say no, then what's there instead" };
export const line = (c: Card, how = true): string => [`${c.name}. ${HAS[c.has]}`, `say: ${c.say}`, `is: ${c.what}`, c.limits ? `limits: ${c.limits}` : '', how ? `how: ${c.how}` : '', how && c.at ? `page: ${c.at}${/^(?:no|build|soon)$/.test(c.has) ? '' : `, he points it out there with show.how {"what":"${c.id}"}`}` : '', how && c.show.length ? `can be shown, only with HIS OWN words in the ‹ ›, and only when he gave them: ${c.show.map(blank).join(' ; then ')}` : ''].filter(Boolean).join('\n  ');

/** For the thinking part: the n cards nearest to his words, as plain lines. '' = nothing fits. */
export const cards = (words: string, n = 5): string => { const one = it?.card(words.trim()); return one ? `- ${line(one)}` : (it?.find(words, n) ?? []).map((x) => `- ${line(x.c)}`).join('\n'); };
/** One card by its name, and the ids alone, for the checks. */
export const card = (id: string): Card | undefined => it?.card(id);
export const ids = (words: string, n = 5): string[] => (it?.find(words, n) ?? []).map((x) => x.c.id);
/** The nearest card with how sure it is, for what he shows (src/shows/pick.ts). */
export const best = (words: string): { c: Card; s: number } | undefined => it?.find(words, 1)[0];
/** The nearest few, with how near. */
export const several = (words: string, n = 5): { c: Card; s: number }[] => it?.find(words, n) ?? [];
export const count = (): number => it?.all.length ?? 0;

/** What he said, and in front of it what the character said last when his words are too few to stand alone ("and from a house phone?"). */
const whole = (words: string, before = '') => (before && words.trim().split(/\s+/).length < 8 ? `${before.slice(-160)} ${words}` : words);
/** From here on the first card is nearly always about what he means (scripts/check-know.mjs counts it). Under it the voice gets nothing and asks the thinking part. */
const SURE = 1.3;
/** For the voice, while he still speaks: one or two cards without their steps, or none. */
export const hears = (words: string, before = ''): { id: string; text: string }[] => (it?.find(whole(words, before), 2, trade(words)) ?? []).filter((x) => x.s >= SURE).map((x) => ({ id: x.c.id, text: line(x.c, false).slice(0, 1600) }));
/** For the thinking part: whole cards, the best first, as many as go into the place it has. */
export const fits = (words: string, before = '', most = 8800): string => { let t = ''; for (const x of it?.find(whole(words, before), 7, trade(words)) ?? []) { const l = `- ${line(x.c)}\n`; if (t.length + l.length > most) break; t += l; } return t.trim(); };
export { hears as heard };
knows_({ hears, for: fits });
