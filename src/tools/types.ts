/**
 * The things in Kleegr that can be told apart by words: a card on the board, a task, a bill (lane 9, TOOLS.md). A command that works on one of them says so
 * (`of: 'card', by: 'who'`), and from then on it works on some and on all of them: "the three late ones", "everybody from Monsey", "all but Weiss".
 * Which ones he means is found in which.ts, for every thing the same way. Whoever has a new thing writes it like the ones in things/ and puts it in there.
 */
import type { Ctx } from '@/assistant/types';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Row = any;
export interface Choice { id: string; name: string }
export interface Field {
  /** How it's called: "amount". */ name: string;
  /** How he says it. */ says: RegExp;
  kind: 'words' | 'money' | 'number' | 'day' | 'worker' | 'pick' | 'yes' | 'tags';
  get: (r: Row, c: Ctx) => unknown;
  /** Writes it into one row. Missing = it can only be read. */ set?: (r: Row, v: unknown, c: Ctx) => void;
  /** What it can be, for a pick or tags. */ picks?: (c: Ctx) => Choice[];
}
export interface Thing {
  /** card, task, bill */ key: string;
  /** His words for it, one and many. */ says: RegExp;
  /** How it's called when it's said back. */ one: string | ((c: Ctx) => string); many: string | ((c: Ctx) => string);
  /** Where it stands. */ page: string;
  /** All of them that count right now: the ones on the board that's open. */ rows: (c: Ctx) => Row[];
  /** And the ones beside them, when none of those fits: the other boards, the ones that are done. */ more?: (c: Ctx) => Row[];
  title: (r: Row, c: Ctx) => string;
  /** More words he could mean it by. */ text?: (r: Row, c: Ctx) => string;
  /** Whose it is: the customer, and who of his people has it. */ who?: (r: Row, c: Ctx) => string | undefined; worker?: (r: Row, c: Ctx) => string | undefined;
  when?: (r: Row, c: Ctx) => string | undefined; amount?: (r: Row, c: Ctx) => number;
  /** "late", "paid", "open": what can be true about one. The longer words first. */ states?: [RegExp, (r: Row, c: Ctx) => boolean][];
  /** Understands more about them than the rest here does: gives back the ones that fit and the words it didn't use. */ hears?: (words: string, c: Ctx) => { rows: Row[]; left: string } | undefined;
  /** What stands on one and can be changed: record.change. */ fields?: Field[];
  /** The same once more: record.copy. */ copy?: (r: Row, name: string, c: Ctx) => Row;
  /** What's still open there: "who owes me the most". */ owes?: (r: Row, c: Ctx) => number;
  /** Gone: record.delete. */ remove?: (rows: Row[], c: Ctx) => void;
}
