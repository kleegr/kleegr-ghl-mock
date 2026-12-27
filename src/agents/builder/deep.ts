/** The deep model's part comes here: it gets the notes and what stands in his Kleegr, and gives back a better decision, or nothing. */
import type { Notes } from '../index';
import type { Decision } from './decide';
export async function deeper(_n: Notes, _d: Decision, _signal: AbortSignal): Promise<Decision | undefined> { return undefined; }
