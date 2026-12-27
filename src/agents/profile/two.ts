/**
 * TWO FRIENDS AT ONE SCREEN (PLAYED 95): "no do his, he has car leasing" turned everything around at once, and "ok back to me, the parties" didn't bring the caterer back. Each business of this visit stays as it was told: what he does, his name over the
 * door, how many they are, and which sentences were about it. "Back to me", "now mine again" or a word out of the other business ("the parties") opens it again, as he left it.
 */
import { industryOf } from '@/data/industries';
import { madeOf } from '@/data/industries/made/now';
import { tradeFrom, tradeOf } from '@/assistant/ready';
import { nowIndustry } from '@/store/industry';
import type { Notes } from '../index';

export interface Was { trade: string; does: string; name: string; size: Notes['size']; hurts: string[]; /** His sentences while this one stood there. */ said: Set<string> }
let all: Was[] = [], now = '', heard: Notes['said'][number] | null = null, last: { words: string; is: Was } | null = null, back = false;
/** Somebody new. */ export const alone = (): void => { all = []; now = ''; heard = null; last = null; back = false; theirs = null; };
/** With every change of the notes: what's known about the one that stands there now. */
export function keeps(n: Notes): void {
  const l = n.said.filter((x) => x.who === 'he'), said = l.map((x) => x.text), fresh = heard ? said.slice(l.lastIndexOf(heard) + 1) : said; heard = l[l.length - 1] ?? null; if (!n.trade) return; let is = all.find((x) => x.trade === n.trade); const turned = now && now !== n.trade;
  if (!is) { is = { trade: n.trade, does: '', name: '', size: {}, hurts: [], said: new Set() }; /* the first one has everything from before, too */ if (!all.length) said.forEach((t) => is!.said.add(t)); all.push(is); } else fresh.forEach((t) => is!.said.add(t)); now = n.trade; if (turned && last?.is !== is) { /* his sentence that turned it is about this one */ const t = said[said.length - 1]; if (t) { all.forEach((x) => x !== is && x.said.delete(t)); is.said.add(t); } }
  if (turned) return; /* what stands in the notes this moment is still the other one's */ const others = all.filter((x) => x !== is); if (!others.some((x) => x.does && x.does === n.does)) is.does = n.does; /* his Kleegr turned already and the notes didn't yet: that name over the door is the other one's */ if (nowIndustry()?.key === n.trade && !others.some((x) => x.name && x.name === n.name)) is.name = n.name; is.size = { ...n.size }; const theirs = new Set(others.flatMap((x) => x.hurts)); is.hurts = n.hurts.filter((h) => !theirs.has(h));
}
const LEAD = /^\W*(?:(?:ok(?:ay)?|so|and|now|no|yes|yeah|well|good|nice|great|cool|wow|alright|please|but|let'?s|can (?:you|we)|could you)\b[\s,.!]*)*/i, GO = "(?:(?:go|come|get|switch|turn|bring (?:it|us|me)|take (?:it|us|me)|show|do)\\b(?: me| us)? ?)?", ME = "(?:me|mine|us|ours|my (?:own |one|business|company|store|place|office|thing|stuff|kleegr|system)+|our (?:own |business|company)+)";
const TO_ME = new RegExp(`^${GO}back to ${ME}\\b|^(?:do|show|make|build|open)(?: me)? (?:mine|ours|my (?:business|company|one|store)) (?:again|now|back)\\b|^(?:mine|my turn|me|us|ours) again\\b|^${ME}(?: now| again)+\\b|^(?:do|show) (?:me )?mine\\W*$|^mine\\W*$`, 'i'), TO_HIM = new RegExp(`^${GO}back to (?:him|his|her|hers|them|theirs|my (?:friend|brother|partner|cousin|father|son|wife|husband)(?:'s)?)\\b|^(?:do|show|make|build|open) (?:his|hers|theirs) again\\b|^(?:his|hers|theirs|him|her) again\\b`, 'i'), TO = new RegExp(`^${GO}back to (?:the |my |our |that )?(.+)$`, 'i');
/** Pages of Kleegr: "back to the calendar" is a page, and no business. */ const PAGE = /^(?:start|beginning|first|last|home|menu|page|screen|calendar|inbox|board|boards|bills?|invoices?|orders?|messages?|chats?|customers?|clients?|contacts?|tasks?|reports?|numbers?|settings?|automations?|calls?|phone|list|lists|other|one|demo|show|overview)\b/i;
const stem = (w: string) => w.replace(/(?:ings?|ies|ers?|es|s|y|e)$/, ''), words = (t: string) => (t.toLowerCase().match(/[a-z]{3,}/g) ?? []).filter((w) => !/^(?:the|and|for|our|have|has|got|with|own|company|business|thing|stuff|also|his|her|does|sell|make|work)$/.test(w)).map(stem);
const about = (x: Was): Set<string> => { const p = madeOf(x.trade)?.pack; return new Set(words([x.does, x.name, industryOf(x.trade)?.label ?? '', p?.trade ?? '', p?.does ?? ''].join(' '))); };
/** Which of the businesses of this visit he wants back. undefined = he says something else, or it stands there. */
export function backTo(said: string): Was | undefined {
  const t = said.trim(); if (last?.words === t) return last.is; if (all.length < 2 || /\?\s*$/.test(t)) return undefined; const w = t.replace(/[\u2018\u2019`]/g, "'").replace(LEAD, '').replace(/[.!\s]+$/, ''); if (w.split(/\s+/).length > 14) return undefined;
  const rest = all.filter((x) => x.trade !== now), me = TO_ME.test(w), him = !me && TO_HIM.test(w), to = me || him ? undefined : w.match(TO)?.[1], own = words(me ? w.replace(TO_ME, '') : to ?? ''), fits = own.length ? rest.map((x) => ({ x, p: own.filter((y) => about(x).has(y)).length })).sort((a, b) => b.p - a.p)[0] : undefined;
  if (to !== undefined && PAGE.test(to)) return undefined; const is = fits?.p ? fits.x : me ? (all[0].trade !== now ? all[0] : undefined) : him ? [...rest].reverse()[0] : undefined; if (!is) return undefined; last = { words: t, is }; back = true; return is;
}
/** He came back to it with this very sentence. */ export const cameBack = (said: string): Was | undefined => (last && last.words === said.trim() ? last.is : undefined);
/** Once he went back: a sentence about the other one says nothing about this one. */ export const notHis = (text: string, trade: string): boolean => { if (!back) return false; const is = all.find((x) => x.trade === trade); return !!is && !is.said.has(text) && all.some((x) => x !== is && x.said.has(text)); };

/** "No, do his, he has car leasing", "show my brother, he sells tiles": his friend's business stands there now. */
const FRIEND = /^(?:(?:do|show|make|build|open|try|take)(?: me)?|now|what about|and) (?:his|hers|him|her|theirs|them|my (?:friend|brother|cousin|partner|father|son|wife|husband|uncle|neighbou?r|boss)(?:[- ]in[- ]law)?(?:'s)?)(?: one| business| company| store)?(?: (?:now|first|instead))?[\s,.:]+(.{3,})$/i;
/** "My friend here has a car leasing company", "this is my brother, he sells tiles": somebody else stands there too, and now it's about him. Without "here" or "this is" it's only a story. */
const WHO = "my (?:friend|brother|sister|cousin|partner|father|mother|son|daughter|wife|husband|uncle|neighbou?r|boss)(?:[- ]in[- ]law)?", HERE = new RegExp(`^(?:and |also )?(?:(?:this(?: here)? is|here(?:'s| is)|meet|i(?:'m| am) here with|i came with) ${WHO}(?: [A-Z][a-z]+)?|${WHO}(?: [A-Z][a-z]+)?,? (?:right )?(?:here|next to me|standing here|over here)|th(?:is|e) (?:guy|man|gentleman|one) (?:here|next to me)),?(?: and| who)? +(?:(?:he|she|they)(?='| ))?(.{3,})$`, 'i');
const OWNS = /^(?:'s|'re|'ve|is|are|has|have|got|owns?|runs?|does|do|works? in|is in|'s in)\s+(?:in )?(?:got )?(?:also )?(?:an? |the |his |her |their )?/i, DOES = /^(sell|make|build|fix|rent|clean|deliver|bake|print|install|teach|import|repair|manage|lease)(?:e?s)?\b/i;
const heDoes = (w: string): string | undefined => { const r = w.match(HERE)?.[1]?.trim().replace(/^also /i, ''); if (!r) return undefined; const v = r.match(DOES); return v ? `we ${v[1].toLowerCase()}${r.slice(v[0].length)}` : OWNS.test(r) ? r.replace(OWNS, '') : undefined; };
let theirs: { words: string; does: string; key: string } | null = null;
export function friends(said: string): { does: string; key: string } | undefined {
  const t = said.trim(); if (theirs?.words === t) return theirs; if (/\?\s*$/.test(t)) return undefined; const w = t.replace(/[\u2018\u2019`]/g, "'").replace(LEAD, '').replace(/[.!\s]+$/, ''), rest = heDoes(w) ?? w.match(FRIEND)?.[1]?.replace(/^(?:he|she|they|it|him|her)(?:'s| is| are| has| have| does| do| owns?| runs?| got)?\s+(?=\S)/i, (x) => (/\b(?:does|do)\s+$/i.test(x) ? 'we do ' : '')); if (!rest || rest.split(/\s+/).length > 12) return undefined;
  const key = tradeOf(rest)?.key ?? (heDoes(w) && /^we \w+ \w{3}|\b(?:company|business|store|shop|office|agency|factory|firm)\b/i.test(rest) ? tradeFrom(rest).key : undefined); if (!key || key === now) return undefined; theirs = { words: t, does: rest, key }; back = true; /* what was said before is the other one's */ return theirs;
}
export const friendDoes = (said: string): string | undefined => (theirs && theirs.words === said.trim() ? theirs.does : undefined);
/** Two businesses are told apart by their sentences: nothing has to be counted off any more. */ export const apart = (): boolean => back;
