/** "Inbound calls and SMS" under Do Not Disturb: what he calls or texts doesn't come in here any more. Apart from what we send him. */
import type { Contact } from '@/types';
export const INBOUND = 'dnd Inbound calls and SMS';
export const shutIn = (c?: Pick<Contact, 'customFields'>) => c?.customFields[INBOUND] === true;
