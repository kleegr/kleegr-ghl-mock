/** What the one who thinks can ask of his body: one command, with the list of his movements in it (cast.ts). He talks on while he does it. */
import { Problem, type Command } from '@/assistant/types';
import { body } from './moves';
export const commands: Command[] = [
  { name: 'body.move', get does() { return body.can().length ? `he himself makes a movement, at once, while the voice goes on: ${body.says().join('; ')}. With what fits what's said right now, never the same one twice in a row, and never talk about it. The funny ones rarely, once in a talk, after they laughed. Pointing, listening and waving hello he does by himself` : 'he himself makes a movement: he has none yet, so leave it'; }, needs: { what: 'one of his movements' }, looks: true,
    run: async (a) => { const w = String(a.what ?? ''); if (body.rare(w) && !body.may()) throw new Problem('He did one of those a moment ago. Not again so soon, he goes on talking.'); if (body.own(w) || !body.does(w)) throw new Problem(body.can().length ? `He only has these movements: ${body.can().join(', ')}.` : 'He has no movements yet.'); return { did: 'he does it. Say nothing about it' }; } },
];
