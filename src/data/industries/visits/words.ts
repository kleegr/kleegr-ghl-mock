/** What every visit has in common (lane 7): the picks that lead on, and the shapes that come back in every trade. */
import type { Piece, Pick, Troubles, Want } from '../troubles';

export const DEMO: Pick = { say: 'Free demo', goes: 'demo' }, PHONE: Pick = { say: 'My phone rings', goes: 'phone' }, ELSE: Pick = { say: 'Something else', goes: 'else' }, BY_ITSELF: Pick = { say: 'By itself, please', goes: 'itself' };
/** How a visitor says it himself, the same in every trade. A trade puts its own words in front. */
export const HEARS: Record<Want, string> = {
  more: "disappear|ghost|never (call|hear)|don'?t (hear|answer|call back|get back)|no answer|take my (price|quote)|send (a )?(price|quote|estimate|proposal)s?|went with|other guy|losing (customers|clients|jobs|work)|more (customers|clients|jobs|work|leads)",
  paid: "pay|paid|owe|money|bill|invoice|collect|chas|check'?s? in the mail", less: "\\blate\\b|schedule|waiting (for|on)|delay|headache|nobody tells|at night|middle of the night|emergenc|too many (calls|texts)|all day on the phone",
};
export const hears = (want: Want, own = '') => new RegExp(own ? `${own}|${HEARS[want]}` : HEARS[want], 'i');
/** Everybody who's late, one press, and two of them pay in front of him. Who paid already lies on top. */
export const LATE: Piece = {
  sight: { owing: true, most: 5 }, touch: 'remind', press: 'Remind them all', offer: 'Want to see everybody who\'s late?', yes: 'Yes, all of them', first: 'Now everybody who\'s late. One press.', turn: 'Go ahead. One press.', then: 'You didn\'t call anybody.', picks: [DEMO, ELSE], or: ['That\'s all yours. It just isn\'t here yet.'],
  moves: [{ do: 'invoice.remind', with: { sure: 'yes' } }, { until: 'Paid $', fresh: true, times: 2 }],
};
export type { Troubles };
