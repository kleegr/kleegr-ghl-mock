/** What the one who thinks can ask of his body: one command, with the list of his movements in it (cast.ts). He talks on while he does it. */
import { Problem, type Command } from '@/assistant/types';
import { cast } from './cast';
export const commands: Command[] = [
  { name: 'body.move', get does() { return cast.can.length ? `he himself makes a movement, at once, while the voice goes on: ${cast.can.join(', ')}. With what fits what's said right now, never the same one twice in a row, and never talk about it` : 'he himself makes a movement: he has none yet, so leave it'; }, needs: { what: 'one of his movements' }, looks: true,
    run: async (a) => { if (!cast.does(String(a.what ?? ''))) throw new Problem(cast.can.length ? `He only has these movements: ${cast.can.join(', ')}.` : 'He has no movements yet.'); return { did: 'he does it. Say nothing about it' }; } },
];
