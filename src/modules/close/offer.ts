/**
 * What he gets at the show, in Chaim's words. It stands here once: the top of the tall screen, the sign-up
 * pages and the assistant all take it from here. Change it here and it's changed everywhere.
 */
export const CREDIT = '$250', LINK = 'https://kleegr.com/show';
/** Who does the free demos (Chaim, Dec 27, 2:02 PM: "He's the one that's going to be demonstrating for everyone"). `PHOTO`: his picture as an address, once Chaim gives one; until then the first letter stands in its place. */
export const WHO = 'Naftula', PHOTO = '';
/** Signing up on this screen: name, phone, a time. Off until the booking behind it is switched on (Chaim, Dec 27, 1:12 PM: "we're going to work on it later"). Off: only the code, the address, the offer and our team (Here.tsx). */
export const FORM = false as boolean;
/** Big, and one line under it (Chaim, Dec 27, 2:07 and 2:09 PM: "I wouldn't write anything about 50% of the setup, just $250 credit. That's it", "winning the publicity could also go in", "do it in the next 24 hours and you will get $250"). */
export const BIG = `Book in the next 24 hours and get a ${CREDIT} credit.`, SMALL = 'And a chance to win publicity: a free interview with the influencer of your choice.';
/** It said until when. It's 24 hours now, and that stands in BIG. */
export const valid = (): string => '';
/** For the assistant: all of it, to say in his own words. */
export const offer = () => `${BIG} ${SMALL}`;
