/**
 * EVERY WORD OF THE OPENING, IN ONE PLACE. Chaim, Dec 27, 1:13 PM: "Ask me anything but it should be very clear what this is all about. It should be very visible. Very noticeable, very easy to understand what's happening here.",
 * and at 1:15: "Ask me anything about Kleegr ... I will show you a full-fledged personalized demonstration for your business." The big rows are as wide as the glass, whatever stands in them (versions/quiet/Opening.tsx).
 */
export const BIG = ['Ask me', 'anything', 'about Kleegr'], UNDER = 'I\u2019ll give you a live demonstration, made just for your business.', HOW = 'Talk, type or touch';
/** What stands over each moment that plays: what a visitor could ask (the moment is the answer), so that he sees what one can ask. `false`: only what it does. */
export const ASKED = true;
/** One row, 34 letters at most: [what somebody asks, what it does]. */
export const SAYS: Record<string, [string, string]> = {
  phone: ['Who picks up when I can\u2019t?', 'It picks up when you can\u2019t'],
  inbox: ['Where do all my messages go?', 'Every message in one inbox'],
  whats: ['Can I use my WhatsApp in it?', 'WhatsApp is right inside'],
  week: ['Can it book my appointments?', 'The week fills itself up'],
  board: ['Where does every job stand?', 'Every job on one board'],
  team: ['Do my workers know where to go?', 'Everybody knows where to go'],
  alone: ['What runs by itself?', 'The rest runs by itself'],
  paid: ['How fast do I get paid?', 'Sent today. Paid today.'],
  stars: ['Can it get me good reviews?', 'Good reviews come in'],
  post: ['Can it post everywhere at once?', 'One post goes everywhere'],
  numbers: ['Can I see all of it in one place?', 'Your whole business in one place'],
};
export const saysOf = (id: string): string => { const x = SAYS[id]; return !x ? '' : ASKED ? `\u201c${x[0]}\u201d` : x[1]; };
