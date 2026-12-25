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
  /** What stands on its small sign when its page isn't in the menu: 'Booking page'. */
  label?: string;
  /** One plain sentence for the AI: what one sees on it. */
  shows: string;
  /** What it can be told. A ? at the end = may be missing. */
  needs?: Record<string, string>;
  /** The real page it's cut out of, */
  at?: Told<string>;
  /** and which part of that page: a CSS selector. Missing = the whole page, without the menu and the top bar. */
  part?: Told<string>;
  /** Where the camera goes on the real page, when `part` isn't it: a CSS selector for what's really there. Missing = the thing it's about, by its data-id, else the whole page. */
  zoom?: Told<string | undefined>;
  /** Puts the page where that part can be seen: opens the right board, the right day. What comes back is kept with its args (from which step it came). */
  ready?: (a: Args, k: Kit, /** the command whose work is about to be seen on it, when it comes for one */ by?: string) => Args | void;
  /** What looks out above when it lies behind another one: the line that says whose it is. A CSS selector. Missing = its upper edge. */
  head?: string;
  /** The real component itself instead of the cut. `at` (and `part`) then say where it lives in Kleegr. */
  draw?: (a: Args, k: Kit) => ReactNode;
  /** How wide (and high) the page thinks it is, in its own points. Narrow = big letters: 430 makes them two and a half times as big. That's what it is when nothing stands here. */
  wide?: Told<number>; high?: number;
  /** What in it isn't needed here (tool bars, filters): a CSS selector. */
  hide?: Told<string>;
  /** In his whole Kleegr at the end this page keeps quiet too: what sleeps there, and other sizes. */
  end?: { hide?: Told<string>; look?: Record<string, string> };
  /** What `hide` keeps away comes at his first touch: the card opens under his finger. After that every touch goes to the page itself. A selector: that still stays away. */
  opens?: boolean | string;
  /** Small changes of size, only for this piece: { 'section': 'width:215px' } */
  look?: Record<string, string>;
  /** What a finger can do on it, a plain sentence. It works at once. */
  try: string;
  /** Commands whose work one sees here: 'message.send', or 'deal.*' for all of them that nobody else names. 'invoice.make every' = only when that was said too. */
  for?: string[];
  /** Pieces that fit after it. */
  next?: string[];
}

/** One trouble of one trade and the pieces that end it, in their order (lane 7). `before` is said, then it comes, then `after`. */
export interface Step { piece: string; args?: Args; beside?: boolean; before: string; after?: string; then?: { name: string; args: Args }; picks?: string[] }
export interface Trouble { /** What he wants, one of the three that fit everybody. */ want: string; say: string; steps: Step[] }
export interface Visit { trade: string; troubles: Trouble[] }

/** big: in front. behind: one or two before it, their heads look out above it. small: not on the screen any more, only in his menu at the end. */
export type Where = 'big' | 'behind' | 'small';
export interface Stands { id: number; /** the highest one lies in front */ turn: number; name: string; args: Args; /** the page's address now, it may move on inside */ path?: string; where: Where; /** it rests and can be seen */ there: boolean }
export interface Box { x: number; y: number; w: number; h: number; /** It stands at the foot of it, not in the middle: what it belongs to stays in sight above. */ foot?: boolean }
