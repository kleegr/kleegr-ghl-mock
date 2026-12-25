/** What the deeper calendar holds: services, rooms and machines one can book, what goes with them, plans of hours, connected calendars. */
import type { BusinessPlan } from '../business';
import type { Around } from './around';

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface BookMore {}

export function bookMore(p: BusinessPlan, x: Around): BookMore { void p; void x; return {}; }
