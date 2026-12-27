import { stepsOut } from '@/people/role';

/** In the middle of a call: are these words for the helper at the screen, and not for whoever is on the line? "Show me the calendar" is, "send somebody today" and "how much is it?" aren't. */
const ORDER = /^\W*(?:(?:ok(?:ay)?|now|and|please|wait|kleegr|hey)[, ]+)*(?:show|open|go to|build|create|delete|remove|turn|switch|undo|take back|find|search|write to|text|email|whatsapp|invoice|add|raise|lower|rename|assign|tag|make (?:me|a|an|the)|move (?!(?:it|me|my)\b)|send (?!(?:me|us|somebody|someone|a (?:guy|man|person)|over|out)\b)|call (?!(?:me|us|back)\b))\b/i;
/** Questions only the helper can answer. */ const ABOUT = /\b(?:kleegr|this (?:screen|system|program|demo)|does (?:it|the ai) (?:also|write|book|speak|work)|can the ai)\b/i;
export const forHelper = (w: string): boolean => !!stepsOut(w) || ORDER.test(w) || ABOUT.test(w);
/**
 * He called a customer of his and writes meanwhile: that's for Kleegr, whatever it is ("whats the price": PLAYED.md 35). Only what he plainly wants said goes into the call: "Tell him we come at two", "Ask her if tomorrow is good".
 * What comes back is what gets said there, or '' when it's for Kleegr.
 */
export function forCall(w: string): string {
  const m = w.trim().match(/^\W*(?:(?:ok(?:ay)?|now|and|please|can you)[, ]+)*(?:(tell|say to|answer|let) (?:him|her|them|the customer)(?: know)?|(ask) (?:him|her|them|the customer)|(say))\b[ ,:]*(?:that )?(.+)$/i); if (!m) return '';
  let x = m[4].trim().replace(/^["\u201c]|["\u201d]$/g, ''); if (m[2]) x = x.replace(/^(?:if|whether) (he|she|they)(?:'s|'re| is| are) /i, 'are you ').replace(/^(?:if|whether) (?:he|she|they) (can|could|will|would|wants?|has|have) ?/i, (_, v: string) => (/^(?:can|could|will|would)$/i.test(v) ? `${v} you ` : `do you ${v.replace(/s$/, '').replace(/^ha$/, 'have')} `)).replace(/^(?:if|whether) (.+?) (is|are|works|was) /i, (_, a: string, v: string) => (/^works$/i.test(v) ? `does ${a} work ` : `${v} ${a} `)).replace(/[.?!]*$/, '?');
  return x.replace(/^./, (c) => c.toUpperCase()).replace(/([a-z0-9])$/i, '$1.');
}
