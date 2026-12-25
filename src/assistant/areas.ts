/** What the AI's hands change, seen on the empty canvas: every kind of thing says once what it is and what stands beside its name. The piece `these` (modules/these) draws the ones he means out of it. */
import type { StoreState } from '@/store/useStore';
import type { Args } from './types';
import { some, type Kind } from './which';

export interface Area<T extends { id: string } = { id: string }> {
  kind: (s: StoreState) => Kind<T>;
  /** The small line under the name: whose it is, when, how much. */ fact: (x: T, s: StoreState) => string;
  /** Over and done: ticked off, settled, answered. */ done?: (x: T, s: StoreState) => boolean;
  screen: string;
  /** Its own piece shows one well: this one comes only when he means several. */ alone?: boolean;
  /** Deeds that make nothing of a list: a deposit, a talk. */ not?: RegExp;
}
const areas = new Map<string, Area>();
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const area = <T extends { id: string }>(name: string, a: Area<T>) => { areas.set(name, a as any); };
export const areaOf = (name: string) => areas.get(name);
/** The ones he means, before anything happens to them. Never a question here: the command asks. */
export function meantBy(name: string, words: unknown, s: StoreState): { id: string }[] {
  const a = areas.get(name), w = String(words ?? '').trim(); if (!a) return []; const k = a.kind(s); if (!w) return k.shown; try { return some(k, w); } catch { return []; }
}
/** Does this command's work belong into the list? */
export function many(command: string, args: Args, s: StoreState): boolean {
  const [name, verb] = command.split('.'), a = areas.get(name); if (!a || a.not?.test(verb)) return false; if (!a.alone) return true; if (/^(make|add|write|open)$/.test(verb)) return false;
  if (verb === 'list') return !args.who || !!args.which; return !!(args.which ?? args.what) && meantBy(name, args.which ?? args.what, s).length > 1;
}
