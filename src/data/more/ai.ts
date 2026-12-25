/** What the deeper parts of the AI hold: skills it was taught once, what it wrote, calls written up. */
import type { BusinessPlan } from '../business';
import type { Around } from './around';

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface AiMore {}

export function aiMore(p: BusinessPlan, x: Around): AiMore { void p; void x; return {}; }
