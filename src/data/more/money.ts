/** What the deeper parts of money hold: groups of products, what customers say about them, reminders, tries when a card fails. */
import type { BusinessPlan } from '../business';
import type { Around } from './around';

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface MoneyMore {}

export function moneyMore(p: BusinessPlan, x: Around): MoneyMore { void p; void x; return {}; }
