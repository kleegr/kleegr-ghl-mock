/**
 * What he gets at the show, word for word as Chaim said it (Dec 24, 2:55 PM). It stands here once: the top of the tall screen, the sign-up
 * pages and the assistant all take it from here. Change it here and it's changed everywhere.
 */
import { realNow } from '@/data/clock';
export const CREDIT = '$250', UNTIL = 'December 31', LINK = 'https://kleegr.com/show';
/** Signing up on this screen: name, phone, a time. Off until the booking behind it is switched on (Chaim, Dec 27, 1:12 PM: "we're going to work on it later"). Off: only the code, the address, the offer and our team (Here.tsx). */
export const FORM = false as boolean;
/** Big, very small under it, and a little under that. */
export const BIG = `Book your free demo today to receive a ${CREDIT} Kleegr credit.`, SMALL = `Goes toward your setup: 50% of the setup, up to ${CREDIT}.`;
/** On the show day itself "tomorrow". The real clock, not the one the made-up days go by. */
export const valid = (now = realNow()) => `Valid until ${new Date(now).toLocaleDateString('en-US', { timeZone: 'America/New_York', month: 'numeric', day: 'numeric', year: 'numeric' }) === '12/30/2026' ? 'tomorrow, ' : ''}${UNTIL}.`;
/** For the assistant: all of it, to say in his own words. */
export const offer = () => `${BIG} ${SMALL} ${valid()}`;
