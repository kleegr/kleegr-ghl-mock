/**
 * A wish for something that runs by itself, said the usual way, when nobody thinks along (no voice, no internet at the booth): "text a nurse when her license runs out in 30 days",
 * "if somebody doesn't pay in a week, remind him", "no calls on Tuesday". What starts it and what happens, in his own words: `automation.make` reads them. Not sure: undefined.
 */
import { apart } from '@/data/spoken';

export interface Wish { when: string; steps: string; /** He only asked ("What if a customer doesn't pay?"): it's built, and stays off until he says so. */ asks?: true; /** A second wish hung on it, and that part isn't built. */ rest?: string }
const ASKS = /^(?:(?:hi|hey|ok(?:ay)?|so|and|now|please|well)[,\s]+)*(?:(?:can|could|would|will) (?:you|it|kleegr)|i(?:'d| would)? (?:want|like|need|love)(?: (?:you|it|kleegr|the system))? to|i want|i need|make it|make sure|let it|have it|what if i want(?: it)? to|is it possible to|it should|it has to)\s+/i;
const DOES = /^(?:text|call|e-?mail|tell|remind|send|whats ?app|warn|let|ask|write|give|make a task|create a task|start|move|book|thank)\b/i, STARTS = /\b(when(?:ever)?|if|as soon as|every time|each time|the moment|once)\b/i;
const DAY = '(?:sun|mon|tues|wednes|thurs|fri|satur)days?';
const TEAM = /\b(?:nurses?|aides?|crews?|workers?|drivers?|foremen|foreman|subs?|subcontractors?|supervisors?|managers?|team|staff|agents?|technicians?|installers?|guys|people|everybody|office)\b/i, ME = /^(?:text|tell|warn|call|e-?mail|remind|let|send|whats ?app)\s+me\b/i;
/** Nobody said the words of the message: they come out of what starts it. "his order is ready" > "your order is ready". */
const steps_ = (steps: string, when: string): string => {
  if (/[:"]/.test(steps) || !/^(?:text|tell|warn|send|e-?mail|whats ?app|let|remind)\b/i.test(steps) || /\b(?:bill|invoice|link|form|paper|contract|quote|estimate|price|review)\b/i.test(steps)) return steps; const up = (t: string) => t.replace(/^./, (x) => x.toUpperCase());
  if (ME.test(steps)) return `tell me: ${up(when)}.`; if (/^every\b/i.test(when)) { const m = steps.match(new RegExp(`${TEAM.source}\\s+(.{6,})$`, 'i')); return m ? `tell the team: ${up(m[1].replace(/\bthey\b/g, 'you').replace(/\btheir\b/g, 'your'))}.` : steps; } if (TEAM.test(steps)) return `tell the team: ${up(when)}. Please have a look.`; const you = when.match(/^(?:his|her|their|the customer's) (.+)$/i); return you ? `text: Hi {first}, your ${you[1]}. ` : steps;
};
const wish = (when: string, steps: string, rest?: string): Wish => ({ when, steps: steps_(steps, when), ...(rest ? { rest } : {}) });
const tidy = (t: string) => t.trim().replace(/^[,\s]*(?:then\s+)?/i, '').replace(/[,.!?\s]+$/, '');
/** "What if somebody doesn't pay?", "What happens when a bad review comes in?": what a good office does then. */
const THEN: [RegExp, string | ((m: RegExpMatchArray, when: string) => string), string | ((m: RegExpMatchArray, when: string) => string)][] = [
  [/\b(?:calls?|rings?)\b.*\b(at night|after hours|when we'?re closed|when (?:the office|it)(?:'s| is) closed|in the evening|on the weekend)\b/i, 'somebody calls us', "if we're closed [ voicemail: You've reached {business}. We're closed right now. Leave a message, and we call you back in the morning. ; text: Hi {first}, this is {business}. We got your call and call you back in the morning. If it can't wait, just write here. ] else [ ring the team ]"],
  [/\b(?:writes?|texts?|messages?|whats ?apps?|e-?mails?)\b.*\b(at night|after hours|when we'?re closed|when (?:the office|it)(?:'s| is) closed|in the evening|on the weekend)\b/i, 'somebody writes at night', "text: Hi {first}, this is {business}. We're closed right now. We got your message, and you hear from us first thing in the morning. ; make a task: Answer {first}"],
  [/\b(?:doesn'?t|don'?t|didn'?t|not|never|won'?t) pay\b(.*)$|\b(?:isn'?t|not) paid\b(.*)$/i, (m) => `an invoice isn't paid${/\d|\b(?:a|one|two|three|four|five|six|seven|ten|fourteen|thirty|sixty|ninety)\b/i.test(m[1] ?? m[2] ?? '') ? ` ${(m[1] ?? m[2]).trim().replace(/^for /i, 'in ')}` : ' in a week'}`, 'text: Hi {first}, this is {business}. A short reminder: your bill is still open. ; send the link to pay ; wait 3 days ; make a task: Call {first} about the bill'],
  [/\b(?:bad|terrible|angry|one.?star|two.?star|negative) reviews?\b|\breviews? (?:is|are) bad\b/i, 'a bad review comes in', 'tell me: A bad review came in. Please look at it. ; make a task: Call {first} about the review'],
  [/\b(?:miss(?:es|ed)?|nobody (?:answers?|picks? up)|no one (?:answers?|picks? up)|(?:can'?t|don'?t) (?:pick up|answer|get to))\b/i, 'a missed call', 'text: Hi, this is {business}. Sorry we missed you. What can we do for you? ; make a task: Call {first} back'],
  [/\b(?:doesn'?t|don'?t|didn'?t) (?:show(?: up)?|come)\b|\bno.?shows?\b/i, "somebody doesn't show up", 'text: Hi {first}, this is {business}. We missed you today. Want another time? ; make a task: Call {first}'],
  [/\bcancell?s?\b/i, 'somebody cancels an appointment', 'text: Hi {first}, no problem, it is cancelled. Want another time? ; make a task: Call {first} for a new time'],
  [/\b(?:doesn'?t|don'?t|didn'?t|never) (?:answer|write back|respond|get back)\b.*\b(?:price|quote|estimate)\b|\b(?:price|quote|estimate)\b.*\b(?:doesn'?t|don'?t|didn'?t|never) (?:answer|write back|respond|get back)\b/i, 'an estimate goes out', 'wait 2 days ; if no answer [ text: Hi {first}, did you have a chance to look at our price? ; wait 3 days ; if no answer [ make a task: Call {first} about the price ] ]'],
];
const WHATIF = /^\W*(?:(?:ok(?:ay)?|and|so|but)[, ]+)*(?:what (?:if|happens? (?:if|when)|(?:does|will) (?:it|kleegr) do (?:if|when)|about when)|how about when|and if|and when|if|when)\s+/i;
/** No calls for some hours of the day: "during lunch", "between one and two", "after six". */
const HOURS: [RegExp, (m: RegExpMatchArray) => string][] = [[/\b(?:during|at|over) lunch\b/i, () => "it's between 12 PM and 1 PM"], [/\bbetween (\w+(?: ?[ap]m)?) and (\w+(?: ?[ap]m)?)\b/i, (m) => `it's between ${m[1]} and ${m[2]}`], [/\bafter (\w+(?: ?[ap]m)?)\b(?! (?:hours|call))/i, (m) => `it's after ${/^(?:\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten|eleven)$/i.test(m[1]) ? `${m[1]} PM` : m[1]}`], [/\bbefore (\w+(?: ?[ap]m)?)\b/i, (m) => `it's before ${/^(?:\d{1,2}|six|seven|eight|nine|ten|eleven)$/i.test(m[1]) ? `${m[1]} AM` : m[1]}`]];
/** The same as wishOf, with what's behind a question put in. */
export function wishOf(said: string): Wish | undefined {
  const x = wished(said); const q = said.replace(/[\u2018\u2019]/g, "'"), asks = /^\W*(?:(?:ok(?:ay)?|and|so|but)[, ]+)*(?:what (?:if|happens?|about|does|will)|can|could|does|is it possible|how about)\b/i.test(q); if (x) return asks && !/^\W*(?:(?:ok(?:ay)?|and|so|but)[, ]+)*(?:can|could) you\b/i.test(q) ? { ...x, asks: true } : x;
  // "I don't want anybody to call me during lunch"
  if (/\b(?:phone|calls?|call me|ring\w*)\b/i.test(q) && /\b(?:(?:i|we) (?:do not|don'?t|never) want|no (?:phone )?calls|nobody (?:should|may|can|is allowed to) (?:call|ring)|don'?t (?:let|ring|call)|should(?:n'?t| not) ring|(?:stop|without) (?:the )?calls)\b/i.test(q) && !/^\W*(?:who|what (?!if)|why|how|where|which)\b/i.test(q) && q.split(/\s+/).length > 4) { const h = HOURS.find(([r]) => r.test(q)); if (h) return { when: 'somebody calls us', steps: `if ${h[1](q.match(h[0])!)} [ voicemail: You've reached {business}. We can't pick up right now. Leave a message, and we call you back soon. ; text: Hi {first}, this is {business}. We got your call and call you back soon. If it can't wait, just write here. ] else [ ring the team ]`, ...(asks ? { asks: true } : {}) }; }
  if (!WHATIF.test(q) || !asks) return undefined; const w = q.replace(WHATIF, ''), f = THEN.find(([r]) => r.test(w)); if (!f) return undefined; const m = w.match(f[0])!, s = (v: (typeof f)[1]) => (typeof v === 'string' ? v : v(m, w)); return { when: s(f[1]).replace(/[?!. ]+$/, ''), steps: s(f[2]), asks: true };
}
function wished(said: string): Wish | undefined {
  let w = said.trim().replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, ' ').replace(/[?!.]+$/, ''); let rest: string | undefined; const two = w.match(/^(.{18,}?),?\s+and\s+((?=.*\b(?:if|when|unless)\b).+)$/i); if (two && DOES.test(two[1].replace(ASKS, ''))) { w = two[1]; rest = tidy(two[2]); } if (w.split(' ').length < 4) return undefined; const p = w.replace(ASKS, ''); let m: RegExpMatchArray | null;
  // no calls on a day: the phone doesn't ring, the caller hears when he's back, and gets a text
  if (/\b(?:phone|calls?|ring\w*)\b/i.test(w) && /\b(?:not|no|don'?t|never|without)\b/i.test(w) && (m = w.match(new RegExp(`\\b(${DAY})`, 'i')))) { const d = m[1].replace(/s$/i, '').replace(/^./, (x) => x.toUpperCase()); return { when: 'somebody calls us', steps: `if it's ${d} [ voicemail: You've reached {business}. On ${d}s we don't take calls. Leave a message, and we call you back the next morning. ; text: Hi {first}, this is {business}. We got your call and call you back in the morning. If it can't wait, just write here. ] else [ ring the team ]` }; }
  if (/^(?:who|what|where|why|how|does|do|is|are|did)\b/i.test(p)) return undefined;
  // "if he doesn't pay in a week, remind him"
  if ((m = p.match(/^(?:when(?:ever)?|if|as soon as|every time|each time|the moment|once)\s+(.+?)\s*(?:,\s*(?:then\s+)?|\s+then\s+)(.+)$/i)) && DOES.test(tidy(m[2]).replace(ASKS, ''))) return wish(tidy(m[1]), tidy(m[2]).replace(ASKS, ''), rest);
  // the same without a comma: "when somebody misses a call text him right away"
  if (/^(?:when(?:ever)?|if|as soon as|every time|each time|the moment|once)\s/i.test(p)) { const x = apart(p), s = tidy(x.rest); if (x.when && DOES.test(s) && s.split(' ').length > 1 && !STARTS.test(s)) return wish(tidy(x.when.replace(/^(?:when(?:ever)?|if|as soon as|every time|each time|the moment|once)\s+/i, '')), s, rest); }
  // "every Sunday night text the crew ..."
  if ((m = p.match(new RegExp(`^(every (?:${DAY}|day|week|month|morning|evening|night)(?: (?:morning|evening|night|at \\d{1,2}(?::\\d\\d)?(?: ?[ap]m)?))*)[,\\s]+(.+)$`, 'i'))) && DOES.test(tidy(m[2]))) return wish(m[1], tidy(m[2]), rest);
  // "text a nurse when her license runs out in 30 days"
  if (DOES.test(p) && (m = p.match(STARTS)) && m.index! > 6) { const steps = tidy(p.slice(0, m.index)), when = tidy(p.slice(m.index! + m[0].length)); if (steps.split(' ').length >= 2 && when.split(' ').length >= 2) return wish(when, steps, rest); }
  if (DOES.test(p) && (m = p.match(/^(.+?)\s+((?:the|an?|one|two|three|\d+) (?:day|week|hour)s? (?:before|after) .+)$/i))) return wish(tidy(m[2]), tidy(m[1]), rest);
  if (DOES.test(p) && (m = p.match(new RegExp(`^(.+?)\\s+(every (?:${DAY}|day|week|month|morning|evening|night)\\b.*)$`, 'i')))) return wish(tidy(m[2]), tidy(m[1]), rest);
  return undefined;
}
