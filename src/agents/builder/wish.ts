/**
 * YES OR NO BY VOICE (ONE.md: "Then a short list 'We can also do this', yes or no by voice or tap"). "I don't need the phone thing", "Yes, the bills they pay by phone", "all of them": it happens in the same second as with a
 * finger, without a server. Only when that's all he said: "I don't want calls every Tuesday" is a rule he wants, and "I need a bill for Klein" is an order, neither of them is a yes or a no to a piece.
 */
import { visitor } from '../index';
import type { Choice } from './decide';
import { fitsWord, stems, troubles } from './decide';

const ASKS = /\?\s*$|^\W*(?:(?:ok(?:ay)?|so|and|but|well)[\s,]+)*(?:can|could|does|do|did|how|what|when|where|why|who|is|are|should|show|open|send|call|write|text|move|book)\b/i;
const NO = /^\W*(?:(?:no|nah|nope|ok(?:ay)?|so|and|but|well|also|please|then)[\s,.]+)*(?:(?:i|we) (?:really |also )?(?:don['\u2019]?t|do not|won['\u2019]?t|never) (?:really )?(?:need|want|use|have|like)\b|without\b|take (?:out|away|off)\b|remove\b|leave out\b|skip\b|forget (?:about )?\b|not (?:the|this|that)\b|no\b)/i;
const YES = /^\W*(?:(?:yes|yeah|yep|sure|ok(?:ay)?|please|also|and|good|nice)[\s,.]+)+|^\W*(?:(?:i|we) (?:also |really )?(?:want|need|like|take)|(?:i|we)['\u2019]d (?:also )?(?:want|like)|add|put in|give me|build(?: me)?|with)\b/i, SAID_YES = /^\W*(?:yes|yeah|yep|sure|ok(?:ay)?)\b/i;
const ALL = /^\W*(?:(?:yes|yeah|sure|ok(?:ay)?|please|i|we|want|need|take|give me|add|do|build)[\s,.]+)*(?:all(?: of (?:them|it|that|these|this))?|everything|all (?:four|three|five)|both)\W*$/i, NONE = /^\W*(?:no[\s,.]+)?(?:none(?: of (?:them|it|that|these|this))?|nothing(?: else| of (?:that|this))?|i don['\u2019]?t need any(?: of (?:them|it|that|these|this))?)\W*$/i;
const BARE_YES = /^\W*(?:(?:yes|yeah|yep|sure|ok(?:ay)?|please|do it|i want (?:it|that)|that too|add (?:it|that))[\s,.!]*)+$/i, BARE_NO = /^\W*(?:(?:no|nope|nah|not that|thanks?|thank you|not now|i don['\u2019]?t need (?:it|that|this))[\s,.!]*)+$/i, FILLS = new Set('yes yeah sure okay please also add put give build make thing thinks part one stuff really nice good without take out away remove leave skip forget use like would let whole'.split(' '));

let choices: () => { ideas: Choice[]; here: Choice[]; /** Everything a business like his can get. */ all: Choice[]; /** What gets built, thought through this second. */ now?: () => Choice[] } = () => ({ ideas: [], here: [], all: [] }), was = '', at = -1e9, said = '';
export const wishesFrom = (f: typeof choices): void => { choices = f; };
/** The one he means, and nothing in his sentence is about something else. */
function which(w: string, l: Choice[], extra: number): Choice | undefined {
  const s = stems(w).filter((x) => !FILLS.has(x)); let best: { c: Choice; p: number } | undefined; for (const c of l) { const own = new Set(stems(`${c.idea.name} ${c.name}`)), hit = s.filter((x) => own.has(x)), word = fitsWord(c, w), more = s.filter((x) => !own.has(x) && !(word && fitsWord(c, x))).length, p = hit.length * 3 + (word ? 2 : 0) - more; if ((hit.length || word) && more <= extra && (!best || p > best.p)) best = { c, p }; } return best?.c;
}
/** He said yes or no to one of the pieces: it's done, and this is what to say about it. '' = he said something else. `asked`: the light asked him something, so a bare "yes" is the answer to that. */
export function wish(words: string, asked = false): string {
  const w = words.trim(), t = Date.now(); if (w && w === was && t - at < 6000) return said; const v = visitor.get(); if (!w || !/^(?:talks|builds|demo|his)$/.test(v.step) || !v.notes.does) return ''; const { ideas, here, all } = choices(), shown = ideas.filter((c) => v.ideas.some((x) => x.id === c.id)), out = (s: string) => { was = w; at = t; said = s; return s; };
  const now = /^(?:his|builds|demo)$/.test(v.step), good = (l: Choice[]) => { l.forEach((c) => visitor.answers(c.id, true)); return out(now ? (l.length > 1 ? 'Good, I\'m building all of them.' : `Good, here it comes: ${l[0].idea.name.toLowerCase().replace(/^\w/, (x) => x.toUpperCase())}.`) : 'Good, that goes in too.'); };
  if (ASKS.test(w)) return ''; if (shown.length && ALL.test(w)) return good(shown); if (shown.length && NONE.test(w)) { shown.forEach((c) => visitor.answers(c.id, false)); return out('OK, then you have everything you need.'); }
  if (v.step === 'his' && shown.length && !asked) { if (BARE_YES.test(w)) return good([shown[0]]); if (BARE_NO.test(w)) { visitor.answers(shown[0].id, false); return out('OK, without that.'); } }
  if (NO.test(w)) { const stands = here.filter((c) => c.kind !== 'inbox'), c = which(w, [...ideas, ...stands], 0); if (!c) return ''; const built = v.pieces.some((p) => p.id === c.id && p.state !== 'waits'); visitor.answers(c.id, false); /* "no payments" means every kind of them */ if (stems(w).filter((x) => !FILLS.has(x)).length < 2) all.filter((x) => x.id !== c.id && x.kind !== 'inbox' && fitsWord(x, w) && !v.pieces.some((p) => p.id === x.id && p.state !== 'waits')).forEach((x) => visitor.answers(x.id, false)); return out(built ? 'OK, I\'m taking it out.' : 'OK, without that.'); }
  if (YES.test(w)) { const c = which(w, ideas, SAID_YES.test(w) ? 1 : 0) ?? which(w, all.filter((x) => !here.some((y) => y.id === x.id)), 0); if (c) return good([c]); } return '';
}
/** "Build mine", and it's being built already: nobody has to do anything about it any more. */
const BUILD = /^\W*(?:(?:ok(?:ay)?|yes|yeah|sure|so|now|please|good|nice|great|and|go ahead|let'?s|do it)\b[, .!]*)*(?:(?:i want you to|can you|could you|you can|start)\s+)?(?:(?:build|make|create|set up|building)\b.{0,24})?\W*$/i;
export const begun = (words: string): boolean => visitor.get().step === 'builds' && !!words.trim() && BUILD.test(words.trim().replace(/[\u2018\u2019]/g, "'"));
/** He told what bothers him, and that's no order: nothing "came through or not", it's heard, and it goes into his Kleegr. Says which piece is for it, so that he hears that he was understood. '' = it's something else. */
export function bothers(words: string): string {
  const v = visitor.get(), w = words.trim().replace(/[.!]+$/, ''); if (!w || !/^(?:asks|talks)$/.test(v.step) || !v.notes.does) return ''; const low = w.toLowerCase(), about = (t?: string) => { const x = t?.toLowerCase().replace(/[.!]+$/, ''); return !!x && x.length > 8 && (low.includes(x) || x.includes(low)); };
  if (!troubles(v.notes).some(about)) return ''; const l = choices(), c = (l.now?.() ?? l.here).find((x) => about(x.because)); return c ? `I got that. ${c.kind === 'inbox' ? 'It all comes into one inbox, so nothing gets lost.' : `"${c.idea.name}" is for that, and it goes in.`}` : 'I got that. I keep it in mind when I build yours.';
}
if (typeof window !== 'undefined') Object.assign(window, { klWish: wish });
