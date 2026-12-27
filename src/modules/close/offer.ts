/**
 * What he gets at the show, in Chaim's words. It stands here once: the top of the tall screen, the sign-up
 * pages and the assistant all take it from here. Change it here and it's changed everywhere.
 */
export const CREDIT = '$250', UNTIL = 'December 31', LINK = 'https://kleegr.com/show';
/** What he does here (Chaim, Dec 27, 2:20 PM: "it should be scheduling a demo with our team. He does not need to know who is going to be on the team"). Nobody's name on the glass. */
export const DEMO = 'Schedule a free demo with our team';
/** Nobody books on the spot with us (Chaim, Dec 27, 2:23 PM: "either on his phone by scanning a QR code, or by entering a phone number, or by taking one of the tablets in the area"). */
export const SCAN = 'Scan with your phone', TABLET = 'Or take one of the tablets right here.';
/** Signing up on this screen: name, phone, a time. Off until the booking behind it is switched on (Chaim, Dec 27, 1:12 PM: "we're going to work on it later"). Off: only the code, the address, the offer and our team (Here.tsx). */
export const FORM = false as boolean;
/** Big, and one line under it (Chaim, Dec 27, 2:07 and 2:14 PM: "I wouldn't write anything about 50% of the setup, just $250 credit. That's it", "winning the publicity could also go in", "Let's keep the old pitch ... try to shorten"). */
export const BIG = `Book by ${UNTIL} and get a ${CREDIT} credit.`, SMALL = 'Plus a chance to win publicity.';
/** Until when stands in BIG now. */
export const valid = (): string => '';
/** For the assistant: all of it, to say in his own words. */
export const offer = () => `${BIG} ${SMALL}`;
