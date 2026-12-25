/**
 * What stands under the desktop leads itself, in all four of them (src/low, demo-system/FOUR.md): she's quiet until he presses the ball or says something, asks nothing, starts no
 * tour and opens no page of her own. His business by voice makes all of Kleegr his and nothing else, and the idea sees it. Words that mean something in this very idea go to it first;
 * everything else he says is an order or a page, like always. `K=2k node scripts/check-leads.mjs` and `node scripts/check-ideas.mjs` play it.
 */
import type { Idea } from '@/low/idea';
import { nowIndustry, openIndustry } from '@/store/industry';
import type { Follow } from './leads';

interface Day { trade(key: string): void; at(words: string): boolean; more?(): void; leaves?(): void }
interface Big { press(): void; other(): void; back(): void }
interface Desk { up(words: string): boolean; more?(): void }
type There = { klDay?: Day; klSwitch?: (words: string) => string; klBoard?: { turns(): void }; klDesk?: Desk; klBig?: Big };
const there = (): There => globalThis as There, has = (r: RegExp, w: string) => r.test(w);
/** All of Kleegr is his business. The one that stands there already isn't begun once more. */
const his = (key: string) => { if (nowIndustry()?.key !== key) openIndustry(key); };
/** So many words at most: a longer sentence is about something, and not a press said out loud. */
const short = (w: string, n: number) => w.trim().split(/\s+/).length <= n;

const IDEAS: Record<Idea, Follow> = {
  // his day: "what happens at night?", "show me the evening", "at two o'clock"
  1: { business: (k) => { const d = there().klDay; if (d && nowIndustry()?.key !== k) d.trade(k); else his(k); }, more: () => { const d = there().klDay; if (!d?.more) return false; d.more(); return true; }, other: () => there().klDay?.leaves?.(),
    hears: (w) => short(w, 9) && has(/\b(?:(?:at|in the|this|every|by|to) (?:night|evening|morning|afternoon|noon|lunch(?: ?time)?|supper(?: ?time)?)|tonight|(?:at|to) (?:\d{1,2}|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)(?::\d\d)?(?: ?(?:[ap]\.?m|o'?clock))?(?=[.?! ]*$)|\d{1,2} ?(?:[ap]\.?m|o'?clock)|when i (?:sleep|'?m asleep|'?m home)|while i sleep|after (?:hours|work))\b/i, w) && !has(/\b(?:book|put|move|make|add|call|text|send|set|change|appointment|remind)\b/i, w) && !!there().klDay?.at(w) },
  // the switches: "switch on the bills", "turn everything off"
  2: { business: his, more: () => { const b = there().klBoard; if (!b) return false; b.turns(); return true; }, hears: (w) => short(w, 8) && has(/\b(?:switch|turn|flip|shut|put)\b.*\b(?:on|off)\b|^(?:(?:ok(?:ay)?|now|and|please|so)[, ]+)*(?:switch|turn|flip)\b|\b(?:on|off)[.! ]*$/i, w) && !!there().klSwitch?.(w) },
  // his desk: he takes the paper himself
  3: { business: his, more: () => { const d = there().klDesk; if (!d?.more) return false; d.more(); return true; }, hears: (w) => !!there().klDesk?.up(w) },
  // one big button: yes and go press it, "skip" brings another one
  4: { business: his, more: () => { const b = there().klBig; if (!b) return false; b.press(); return true; }, hears: (w) => {
    const b = there().klBig; if (!b || !short(w, 6)) return false;
    if (has(/^(?:(?:ok(?:ay)?|so|please)[, ]+)*(?:take (?:it|that) back|undo(?: (?:it|that))?|put (?:it|that|them) back)[.! ]*$/i, w)) { b.back(); return true; }
    if (has(/^(?:(?:no+|nope|nah)[,. ]*)*(?:skip(?: (?:it|this|that)(?: one)?)?|not (?:that|this)(?: one)?|another one|something else|a different one|no+|nope|nah)[.! ]*$/i, w)) { b.other(); return true; }
    if (has(/^(?:(?:ok(?:ay)?|yes|yeah|yep|sure|avade|so|and|now|please)[,. ]*)*(?:do (?:it|that|them|all of (?:it|them)|this|all)|go(?: ahead| on| for it)?|press(?: (?:it|the button|me))?|next(?: one)?|what else|yes|yeah|yep|sure|ok(?:ay)?|all of them|show me)[.!? ]*$/i, w)) { b.press(); return true; } return false; } },
};
export const ideaFor = (i: Idea): Follow => IDEAS[i];
