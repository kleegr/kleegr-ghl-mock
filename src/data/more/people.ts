/** What the deeper parts of customers, talks and deals hold: rules for colors, points, what was deleted, who belongs together, the list of calls and texts for today. */
import type { BusinessPlan } from '../business';
import type { Around } from './around';

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface PeopleMore {}

export function peopleMore(p: BusinessPlan, x: Around): PeopleMore { void p; void x; return {}; }
