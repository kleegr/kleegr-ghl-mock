/** The door for the real AI: when it's on, it writes what a customer answers. Without it, or when it's slow, reply.ts does. */
import type { Channel } from '@/types';
import type { Person } from './who';

export interface Ask {
  who: Person; kind: 'message' | 'call'; channel: Channel;
  /** What we wrote or said to him last. */ words: string;
  /** The talk before, oldest first. */ talk: { who: 'us' | 'them'; text: string }[];
  /** What he's about to do or say; his words have to fit it. */ about: string; does?: string; time?: string;
  /** Our own words, good enough to go out as they are. */ plain: string;
  business: { name: string; trade: string };
}
export const people = {
  think: null as null | ((ask: Ask) => Promise<string>),
  /** How fast everything goes: 1 = like people, 0 = at once (for tests). */
  pace: 1,
  /** The screen plays by itself: only the ready words, nobody is asked anything, so a whole day costs nothing. */
  ready: false,
};
/** The AI's words when they come in time, otherwise our own. */
export async function better(ask: Ask, ms = 4000): Promise<string> {
  if (people.ready) return ask.plain;
  if (!people.think) return ask.plain;
  try { const t = await Promise.race([people.think(ask), new Promise<string>((r) => setTimeout(() => r(''), ms))]); return t.trim() || ask.plain; } catch { return ask.plain; }
}
