/** The pieces the empty middle is built out of (BUILD-SYSTEM.md, "Blank start and pieces"). A piece is one real part of Kleegr, cut out and big. */
import type { ReactNode } from 'react';
import type { Contact, Opportunity } from '@/types';
import type { StoreState as Store } from '@/store/useStore';

export type Args = Record<string, unknown>;
/** Help for a piece: the store, and who or what he means. Without a name: the one that was talked about last, else the one that waits longest. */
export interface Kit { s: Store; person: (who?: unknown) => Contact; deal: (who?: unknown) => Opportunity }
type Told<T> = T | ((a: Args, k: Kit) => T);

export interface Piece {
  /** Small letters: deal.card, talk, calendar.day */
  name: string;
  /** One plain sentence for the AI: what one sees on it. */
  shows: string;
  /** What it can be told. A ? at the end = may be missing. */
  needs?: Record<string, string>;
  /** The real page it's cut out of, */
  at?: Told<string>;
  /** and which part of that page: a CSS selector. Missing = the whole page, without the menu and the top bar. */
  part?: Told<string>;
  /** Puts the page where that part can be seen: opens the right board, the right day. */
  ready?: (a: Args, k: Kit) => void;
  /** The real component itself instead of the cut. `at` (and `part`) then say where it lives in Kleegr. */
  draw?: (a: Args, k: Kit) => ReactNode;
  /** How wide (and high) the page thinks it is, in its own points. Narrow = big letters: 430 makes them two and a half times as big. That's what it is when nothing stands here. */
  wide?: number; high?: number;
  /** What in it isn't needed here (tool bars, filters): a CSS selector. */
  hide?: string;
  /** Small changes of size, only for this piece: { 'section': 'width:215px' } */
  look?: Record<string, string>;
  /** What a finger can do on it, a plain sentence. It works at once. */
  try: string;
  /** Commands whose work one sees here: 'message.send', or 'deal.*' for all of them that nobody else names. */
  for?: string[];
  /** Pieces that fit after it. */
  next?: string[];
}

/** One trouble of one trade and the pieces that end it, in their order (lane 7). `before` is said, then it comes, then `after`. */
export interface Step { piece: string; args?: Args; beside?: boolean; before: string; after?: string; then?: { name: string; args: Args }; picks?: string[] }
export interface Trouble { /** What he wants, one of the three that fit everybody. */ want: string; say: string; steps: Step[] }
export interface Visit { trade: string; troubles: Trouble[] }

export type Where = 'big' | 'beside' | 'small';
export interface Stands { id: number; name: string; args: Args; /** the page's address now, it may move on inside */ path?: string; where: Where; /** it rests and can be seen */ there: boolean }
export interface Box { x: number; y: number; w: number; h: number }
