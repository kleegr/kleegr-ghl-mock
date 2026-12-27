/**
 * What stands under the desktop leads itself, in all four of them (src/low, demo-system/FOUR.md): she's quiet until he presses the ball or says something, asks nothing, starts no
 * tour and opens no page of her own. His business by voice makes all of Kleegr his and nothing else, and the idea sees it. Words that mean something in this very idea go to it first;
 * everything else he says is an order or a page, like always. `K=2k node scripts/check-leads.mjs` and `node scripts/check-ideas.mjs` play it.
 */
import type { Idea } from '@/low/idea';
import { nowIndustry, openIndustry } from '@/store/industry';
import type { Follow } from './leads';
import { left } from './gate';
import type { Place } from './walk.hears';
import { carries } from './whole';

interface Hour { at: number; path: string; talk?: unknown; did: string }
interface Day { hours?(): Hour[]; drops?(t: number): void; trade(key: string): void; at(words: string): boolean; more?(): void; leaves?(): void }
interface Big { bring?(keys: string[]): boolean; press(): void; other(): void; back(): boolean; did(): number }
interface Desk { up(words: string): boolean; more?(): void }
type There = { klDay?: Day; klSwitch?: (words: string, sure?: (name: string) => boolean) => string; klBoard?: { turns(): void; takes?(keys: string[]): boolean }; klDesk?: Desk; klBig?: Big };
const there = (): There => globalThis as There, has = (r: RegExp, w: string) => r.test(w);
/** All of Kleegr is his business. The one that stands there already isn't begun once more. */
const his = (key: string) => { if (nowIndustry()?.key !== key) openIndustry(key); };
/** So many words at most: a longer sentence is about something, and not a press said out loud. */
const short = (w: string, n: number) => w.trim().split(/\s+/).length <= n;

/** What bothers him has its own thing in each idea: an hour of the day, a switch, a paper, a pile. Not there, or done already: it's shown on its page above, like everything else. */
const HOUR: Partial<Record<Place, (h: Hour) => boolean>> = { night: (h) => h.at > 1300, talk: (h) => !!h.talk, bill: (h) => /payments/.test(h.path) && /\bbill\b/i.test(h.did), day: (h) => h.at === 420 && /schedule/.test(h.path) };
const SWITCH: Partial<Record<Place, string[]>> = { night: ['missed'], talk: ['whatsapp'], owe: ['chase', 'rent', 'paid'], bill: ['paid'], price: ['prices', 'follow'], day: ['jobs', 'book', 'hands'], stand: ['holds'], paper: ['papers'], stars: ['reviews', 'happy'], own: ['follow', 'leads'] };
const PAPER: Partial<Record<Place, string>> = { night: 'take the call', talk: 'take the whatsapp', owe: 'take the bill', stand: 'take the note' };
const PILE: Partial<Record<Place, string[]>> = { talk: ['waiting'], owe: ['owe'], bill: ['bills'], price: ['quotes'], sick: ['sick'], stand: ['stuck'], paper: ['papers'], stars: ['stars'], own: ['quotes', 'waiting'], helper: ['head'] };

/** An hour of the day, and that he wants to see it. */
const CLOCK = /\b(?:(?:at|in the|this|every|by|to) (?:night|evening|morning|afternoon|noon|lunch(?: ?time)?|supper(?: ?time)?)|tonight|(?:at|to) (?:\d{1,2}|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)(?::\d\d)?(?: ?(?:[ap]\.?m|o'?clock))?(?=[.?! ]*$)|\d{1,2} ?(?:[ap]\.?m|o'?clock)|when i (?:sleep|'?m asleep|'?m home)|while i sleep|after (?:hours|work))\b/i, LOOKS = /\b(?:what(?:'s| is)?|happen(?:s|ing)?|show(?: me)?|see|let me see|go(?: to)?|jump(?: to)?|move the (?:sun|clock)|bring|the (?:sun|clock)|how about|what about|over|everything|all|there|it)\b/i;
/** His desk: he takes one of the papers, or all of them. */
const DESK = /\b(?:take|answer|do|throw|pick|handle|get|clear|all|everything|rest|desk|paper|whats ?app|missed|call|bill|invoice|not paid|unpaid|yellow|note|away|up|off|out|on|care)\b/i;

const IDEAS: Record<Idea, Follow> = {
  // his day: "what happens at night?", "show me the evening", "at two o'clock"
  1: { business: (k) => { const d = there().klDay; if (d && nowIndustry()?.key !== k) d.trade(k); else his(k); }, more: () => { const d = there().klDay; if (!d?.more) return false; d.more(); return true; }, other: () => there().klDay?.leaves?.(), needs: (k) => { const d = there().klDay, f = HOUR[k], h = f && d?.hours?.().find(f); if (!h || !d?.drops) return false; d.drops(h.at); return true; },
    hears: (w) => short(w, 9) && !/^\W*(?:not?|never|don'?t|who|which|how|why|is|are|do|does|did|can|i|we|he|she|they|my)\b/i.test(w) && !carries(w, (x) => /^(?:happens?|happening|sleep(?:ing)?|asleep|noon|lunch|supper|afternoon|tonight|o'?clock|am|pm|a|p|m|eleven|twelve|work|clock|jump|sun|bring|open|closed?|\d+(?:am|pm)?)$/.test(x)).length && has(CLOCK, w) && !left(w, { knows: [CLOCK, LOOKS], him: false, when: 'day' }).length && !has(/\b(?:book|put|move|make|add|call|text|send|set|change|appointment|remind)\b/i, w) && !!there().klDay?.at(w) },
  // the switches: "switch on the bills", "turn everything off"
  2: { business: his, more: () => { const b = there().klBoard; if (!b) return false; b.turns(); return true; }, needs: (k) => !!SWITCH[k] && !!there().klBoard?.takes?.(SWITCH[k]!), hears: (w) => short(w, 8) && !/^\W*(?:so |and |but |ok(?:ay)?,? )*(?:how|who|why|when|where|which|what)\b/i.test(w) && has(/\b(?:switch|turn|flip|shut|put)\b.*\b(?:on|off)\b|^(?:(?:ok(?:ay)?|now|and|please|so)[, ]+)*(?:switch|turn|flip)\b|\b(?:on|off)[.! ]*$/i, w) && !!there().klSwitch?.(w, (name) => !left(w, { knows: [/\b(?:switch|turn|flip|shut|put)(?:es|s)?\b|\b(?:on|off|all|every\w*|both|switch(?:es)?|it|them|start|stop)\b/i], says: name }).length) },
  // his desk: he takes the paper himself
  3: { business: his, more: () => { const d = there().klDesk; if (!d?.more) return false; d.more(); return true; }, needs: (k) => !!PAPER[k] && !!there().klDesk?.up(PAPER[k]!), hears: (w) => !left(w, { knows: [DESK], him: true }).length && !!there().klDesk?.up(w) },
  // one big button: yes and go press it, "skip" brings another one
  4: { business: his, did: () => there().klBig?.did() ?? -1, more: () => { const b = there().klBig; if (!b) return false; b.press(); return true; }, needs: (k) => !!PILE[k] && !!there().klBig?.bring?.(PILE[k]!), hears: (w) => {
    const b = there().klBig; if (!b || !short(w, 6)) return false;
    if (has(/^(?:(?:ok(?:ay)?|so|please)[, ]+)*(?:take (?:it|that) back|undo(?: (?:it|that))?|put (?:it|that|them) back)[.! ]*$/i, w)) return b.back();
    if (has(/^(?:(?:no+|nope|nah)[,. ]*)*(?:skip(?: (?:it|this|that)(?: one)?)?|not (?:that|this)(?: one)?|another one|something else|a different one|no+|nope|nah)[.! ]*$/i, w)) { b.other(); return true; }
    if (has(/^(?:(?:ok(?:ay)?|yes|yeah|yep|sure|avade|so|and|now|please)[,. ]*)*(?:do (?:it|that|them|all of (?:it|them)|this|all)|go(?: ahead| on| for it)?|press(?: (?:it|the button|me))?|next(?: one)?|what else|yes|yeah|yep|sure|ok(?:ay)?|all of them|show me)[.!? ]*$/i, w)) { b.press(); return true; } return false; } },
  // only the character: nothing of its own to press, everything he says is an order, a page or a talk
  5: { business: his, more: () => false },
};
export const ideaFor = (i: Idea): Follow => IDEAS[i];
