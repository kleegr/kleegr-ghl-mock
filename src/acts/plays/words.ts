/**
 * EVERY WORD OF THE OPENING, IN ONE PLACE. Chaim, Dec 27, 1:13 PM: "Ask me anything but it should be very clear what this is all about. It should be very visible. Very noticeable, very easy to understand what's happening here.",
 * and at 1:15: "Ask me anything about Kleegr ... I will show you a full-fledged personalized demonstration for your business." The big rows are as wide as the glass, whatever stands in them (versions/quiet/Opening.tsx).
 */
export const BIG = ['Ask me', 'anything', 'about Kleegr'], UNDER = 'I\u2019ll give you a live demonstration, made just for your business.', HOW = 'Talk, type or touch';
/** What happens in one moment: which part of Kleegr it is (index.ts). */
export type Part = 'phone' | 'inbox' | 'whats' | 'week' | 'board' | 'team' | 'alone' | 'paid' | 'stars' | 'numbers';
export interface Plays { /** One of his sixteen trades (Chaim, Dec 24: "The same 16"). */ trade: string; part: Part; /** What an owner of that trade asks, the moment is the answer. One row, 36 letters at most. */ asks: string; /** Which of his rules runs, by its name. */ rule?: RegExp; /** What the AI says on the phone. {when} */ says?: string; /** What he answers to the stars. */ back?: string }
/**
 * NOBODY THERE: another business and another part every time, never the same one first (Chaim, Dec 27, 3:03 PM: "you keep on always bringing back people to the same example ... This has to be more dynamic"). Every trade once, the call
 * once in sixteen. It goes on where it stopped when the last visitor came (index.ts), so two people never see the same beginning.
 */
export const ROUND: Plays[] = [
  { trade: 'retail', part: 'alone', asks: 'Who tells her that it came in?', rule: /came in/i },
  { trade: 'construction', part: 'board', asks: 'Where does every job stand?' },
  { trade: 'property-management', part: 'inbox', asks: 'Where do all my tenants write?' },
  { trade: 'medical-dental', part: 'week', asks: 'Can it fill my empty hours?' },
  { trade: 'accounting', part: 'alone', asks: 'Who asks for the missing paper?', rule: /paper is missing/i },
  { trade: 'restaurant', part: 'paid', asks: 'Did they pay for the party?' },
  { trade: 'electricians', part: 'team', asks: 'Do my men know where to go?' },
  { trade: 'salon-spa', part: 'whats', asks: 'Can I answer WhatsApp in it?' },
  { trade: 'mortgage', part: 'board', asks: 'Where is every loan holding?' },
  { trade: 'auto-repair', part: 'phone', asks: 'Who picks up when I\u2019m under a car?', says: 'Front brakes are $486. Is {when} good?' },
  { trade: 'e-commerce', part: 'stars', asks: 'Can it get me good reviews?', back: 'Thank you, Laura! That\u2019s how we like it.' },
  { trade: 'insurance', part: 'alone', asks: 'Who reminds them to renew?', rule: /renews/i },
  { trade: 'law-firm', part: 'week', asks: 'Can they book me by themselves?' },
  { trade: 'staffing', part: 'board', asks: 'Which order still needs people?' },
  { trade: 'home-services', part: 'numbers', asks: 'Can I see it all in one place?' },
  { trade: 'real-estate', part: 'inbox', asks: 'What if a buyer writes at night?' },
];
export const saysOf = (x: Plays): string => `\u201c${x.asks}\u201d`;
