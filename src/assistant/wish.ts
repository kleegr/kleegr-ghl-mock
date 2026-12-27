/**
 * A wish for something that runs by itself, said the usual way, when nobody thinks along (no voice, no internet at the booth): "text a nurse when her license runs out in 30 days",
 * "if somebody doesn't pay in a week, remind him", "no calls on Tuesday". What starts it and what happens, in his own words: `automation.make` reads them. Not sure: undefined.
 */
export interface Wish { when: string; steps: string; /** A second wish hung on it, and that part isn't built. */ rest?: string }
const ASKS = /^(?:(?:hi|hey|ok(?:ay)?|so|and|now|please|well)[,\s]+)*(?:(?:can|could|would|will) (?:you|it|kleegr)|i(?:'d| would)? (?:want|like|need|love)(?: (?:you|it|kleegr|the system))? to|i want|i need|make it|make sure|let it|have it|what if i want(?: it)? to|is it possible to|it should|it has to)\s+/i;
const DOES = /^(?:text|call|e-?mail|tell|remind|send|whats ?app|warn|let|ask|write|give|make a task|create a task|start|move|book|thank|make (?:him |her |them |me )?(?:an? |the )?(?:new )?(?:bill|invoice|task|estimate|appointment|job|note)|add (?:him|her|a)|put (?:him|her)|notify|tag (?:him|her)|post)\b/i, STARTS = /\b(when(?:ever)?|if|as soon as|every time|each time|the moment|once)\b/i;
const DAY = '(?:sun|mon|tues|wednes|thurs|fri|satur)days?';
/** "Make a workflow: when ...", "set up an automation that asks for a review after every job". */
const FRAME = /^(?:(?:make|create|set up|build|add|start|write|give me|i need|i want)(?: me| us)? )?(?:an?|the|another|new) (?:new |little )?(?:workflow|automation|rule)(?:\s*[:,]| that| which| where| so that| so| to| for)?\s+(?=\S)/i, THIRD: Record<string, string> = { asks: 'ask', sends: 'send', texts: 'text', calls: 'call', tells: 'tell', reminds: 'remind', writes: 'write', emails: 'email', makes: 'make', gives: 'give', creates: 'make', lets: 'let', thanks: 'thank', moves: 'move', books: 'book' };
const OVER: Record<string, string> = { job: 'a job is done', visit: 'a visit is done', appointment: 'an appointment is over', meeting: 'an appointment is over', payment: 'a bill is paid', sale: 'a deal is won', order: 'a deal is won', call: 'a call is over' };
const TEAM = /\b(?:nurses?|aides?|crews?|workers?|drivers?|foremen|foreman|subs?|subcontractors?|supervisors?|managers?|team|staff|agents?|technicians?|installers?|guys|people|everybody|office)\b/i, ME = /^(?:text|tell|warn|call|e-?mail|remind|let|send|whats ?app)\s+me\b/i;
/** Nobody said the words of the message: they come out of what starts it. "his order is ready" > "your order is ready". */
const steps_ = (steps: string, when: string): string => {
  if (/[:"]/.test(steps) || !/^(?:text|tell|warn|send|e-?mail|whats ?app|let|remind)\b/i.test(steps) || /\b(?:bill|invoice|link|form|paper|contract|quote|estimate|price|review)\b/i.test(steps)) return steps; const up = (t: string) => t.replace(/^./, (x) => x.toUpperCase());
  if (ME.test(steps)) return `tell me: ${up(when)}.`; if (/^every\b/i.test(when)) { const m = steps.match(new RegExp(`${TEAM.source}\\s+(.{6,})$`, 'i')); return m ? `tell the team: ${up(m[1].replace(/\bthey\b/g, 'you').replace(/\btheir\b/g, 'your'))}.` : steps; } if (TEAM.test(steps)) return `tell the team: ${up(when)}. Please have a look.`; const you = when.match(/^(?:his|her|their|the customer's) (.+)$/i); return you ? `text: Hi {first}, your ${you[1]}. ` : steps;
};
const wish = (when: string, steps: string, rest?: string): Wish => ({ when, steps: steps_(steps, when), ...(rest ? { rest } : {}) });
const tidy = (t: string) => t.trim().replace(/^[,\s]*(?:then\s+)?/i, '').replace(/[,.!?\s]+$/, '');
export function wishOf(said: string): Wish | undefined {
  let w = said.trim().replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, ' ').replace(/[?!.]+$/, ''); let rest: string | undefined; const two = w.match(/^(.{18,}?),?\s+and\s+((?=.*\b(?:if|when|unless)\b).+)$/i); if (two && DOES.test(two[1].replace(ASKS, ''))) { w = two[1]; rest = tidy(two[2]); } if (w.split(' ').length < 4) return undefined; let p = w.replace(ASKS, ''); const f = p.match(FRAME) ?? w.match(FRAME); if (f) p = (p.match(FRAME) ? p : w).slice(f[0].length).replace(/^\w+(?=\b)/, (x) => THIRD[x.toLowerCase()] ?? x); let m: RegExpMatchArray | null;
  // no calls on a day: the phone doesn't ring, the caller hears when he's back, and gets a text
  if (/\b(?:phone|calls?|ring\w*)\b/i.test(w) && /\b(?:not|no|don'?t|never|without)\b/i.test(w) && (m = w.match(new RegExp(`\\b(${DAY})`, 'i')))) { const d = m[1].replace(/s$/i, '').replace(/^./, (x) => x.toUpperCase()); return { when: 'somebody calls us', steps: `if it's ${d} [ voicemail: You've reached {business}. On ${d}s we don't take calls. Leave a message, and we call you back the next morning. ; text: Hi {first}, this is {business}. We got your call and call you back in the morning. If it can't wait, just write here. ] else [ ring the team ]` }; }
  if (/^(?:who|what|where|why|how|does|do|is|are|did)\b/i.test(p)) return undefined;
  // "if he doesn't pay in a week, remind him"
  if ((m = p.match(/^(?:when(?:ever)?|if|as soon as|every time|each time|the moment|once)\s+(.+?)\s*(?:,\s*(?:then\s+)?|\s+then\s+)(.+)$/i)) && DOES.test(tidy(m[2]).replace(ASKS, ''))) return wish(tidy(m[1]), tidy(m[2]).replace(ASKS, ''), rest);
  // "every Sunday night text the crew ..."
  if ((m = p.match(new RegExp(`^(every (?:${DAY}|day|week|month|morning|evening|night)(?: (?:morning|evening|night|at \\d{1,2}(?::\\d\\d)?(?: ?[ap]m)?))*)[,\\s]+(.+)$`, 'i'))) && DOES.test(tidy(m[2]))) return wish(m[1], tidy(m[2]), rest);
  // "text a nurse when her license runs out in 30 days"
  if (DOES.test(p) && (m = p.match(STARTS)) && m.index! > 6) { const steps = tidy(p.slice(0, m.index)), when = tidy(p.slice(m.index! + m[0].length)); if (steps.split(' ').length >= 2 && when.split(' ').length >= 2) return wish(when, steps, rest); }
  if (DOES.test(p) && (m = p.match(/^(.+?)\s+(?:right )?(?:after|once|following) (?:every|each|an?|the|any)(?: single)? (job|visit|appointment|meeting|payment|sale|order|call)(?: is (?:done|finished|over|paid|won))?$/i))) return wish(OVER[m[2].toLowerCase()], tidy(m[1]), rest);
  if (DOES.test(p) && (m = p.match(/^(.+?)\s+((?:the|an?|one|two|three|\d+) (?:day|week|hour)s? (?:before|after) .+)$/i))) return wish(tidy(m[2]), tidy(m[1]), rest);
  if (DOES.test(p) && (m = p.match(new RegExp(`^(.+?)\\s+(every (?:${DAY}|day|week|month|morning|evening|night)\\b.*)$`, 'i')))) return wish(tidy(m[2]), tidy(m[1]), rest);
  return undefined;
}
