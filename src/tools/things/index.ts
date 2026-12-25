/** Everything that can be meant. One file for each part of Kleegr; a new thing is written there and comes in by itself. */
import type { Thing } from '../types';
import { know } from '../which';
import { things as board } from './board';
import { things as people } from './people';
import { things as money } from './money';
import { things as work } from './work';
import { things as made } from './made';

export const things: Thing[] = [...board, ...people, ...money, ...work, ...made];
const by = new Map(things.map((t) => [t.key, t]));
export const thing = (key: string): Thing | undefined => by.get(key);
know(thing);
