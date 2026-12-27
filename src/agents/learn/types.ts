/**
 * THE LEARNER, the fourth agent (Chaim, Dec 27, 1:22 PM: "in the middle of the show someone comes in. He's a plumber and there was a plumber before. Based on the questions that plumber asked, we know we now already have more data to answer him").
 * What goes from one visitor to the next is never a sentence of his. It's only the NAME of a question that stands in our own cards (src/know) and a number: `do.missed`. The words for it come out of our cards again, on
 * this side. So nobody can teach Kleegr a price, a promise, an order or a bad word: there is no place where one could stand.
 */
/** One of our own questions: one of the sixty things Kleegr shows ("do.missed", tools/deeds.ts), or a card and which of its ways to ask it was closest ("ai.rules#2"). */
export type Ref = string;
export const REF = /^(?:do\.[a-z][a-z-]{0,30}|[a-z][a-z-]{0,30}\.[a-z0-9-]{1,40}#\d{1,2})$/;
/** How often, and how good it was (they stayed on it, they liked it). */ export type Row<T extends string = string> = [name: T, times: number, good: number];
/** What the server hands out: names and numbers, no text at all. */
export interface Heap { /** How many visitors. */ n: number; /** Asked. */ a: Row<Ref>[]; /** Asked, and Kleegr had no answer or hasn't got it. */ o: Row<Ref>[]; /** Headaches they told (Hurt.id, agents/profile). */ h: Row[]; /** Pages and needs that kept them. */ p: Row[]; /** Pages they left on. */ x: Row[] }
export interface Table { v: 1; /** false: switched off, only what stood there in the morning. */ on: boolean; n: number; trades: Record<string, Heap>; kinds: Record<string, Heap>; all: Heap }

/** What one visit sends when it's over. The server reads it, keeps what Chaim wants to know, and throws the talk itself away. Never any sound. */
export interface Seen { t: number; who: 'he' | 'you'; text: string; /** Which of our own questions it could be, the nearest first. */ refs?: Ref[]; /** He liked what he saw. */ wow?: 1; /** He wants it: how he gets it, booking, somebody should call him. */ want?: 1; /** Kleegr had no answer to it: 'no' = it isn't there, 'team' = the team builds it or knows it. */ miss?: 'no' | 'team' }
export interface Visit {
  v: 1; id: string; at: number; secs: number; /** How it ended. */ end: 'away' | 'fresh' | 'closed'; step: string; screen: string;
  does: string; trade: string; kind: string; /** What a business like his is called, for Chaim's list. */ called: string; /** Our own names for the questions and needs in here, for Chaim's list. */ names: Record<string, string>; name: string; size: { people?: number; jobs?: number; places?: number }; people: { role: string; name?: string; many?: number }[]; today: string[]; hurts: string[]; /** How a customer goes through at his place, on whom he waits, what he wants to keep, what he had before, who would run it, what he asked: his own words, short (Notes). */ steps: string[]; waits: string[]; keeps: string[]; tried: string[]; runs: string; asked: string[]; /** The same headaches by our names for them, only the ones he told himself (Profile, 'said'). */ aches: string[]; /** Needs that were shown to him (Need.id). */ saw: string[]; yes: string[]; no: string[];
  talk: Seen[]; pages: { page: string; secs: number; presses: number; /** He went there himself, or it was shown to him. */ by: 'he' | 'it' }[]; presses: number; /** He got to the last page, the code and kleegr.com/show. */ code: boolean; /** What he did on the last page. His name and number stand here only when he pressed Send, Book or Call me himself; `typed`: he began to write and went away, then nothing of what he wrote. */ gave: { how: '' | 'typed' | 'sent' | 'booked' | 'called'; name?: string; phone?: string; email?: string }; built: string[]; /** His business was opened again: somebody of it was here before. */ again?: 1; demo: { title: string; of: number; seen: number; stopped: number } | null; last: string;
}
