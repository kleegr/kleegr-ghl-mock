/** The one who carries out the orders, for whoever has several to give one after the other (features.ts, ideas.ts). For the checks it's put in, there nobody talks. */
import type { Args, Command } from '@/assistant/types';
import type { Result } from '@/assistant/work';

export interface Runs { run(name: string, args: Args, signal: AbortSignal): Promise<Result>; commands?: Map<string, Command>; busy?: boolean }
let own: Runs | undefined;
export const useWorks = (w: Runs): void => { own = w; };
export const works = (): Runs | undefined => own ?? (globalThis as { klTalk?: { work?: Runs } }).klTalk?.work;
/** An order that came out of his own trade (data/ideas): it's written down only when it was really there. */
const DONE = new WeakMap<object, () => void>();
export const whenDone = (args: object, f: () => void): void => { DONE.set(args, f); };
export const wasDone = (args: object): void => DONE.get(args)?.();
