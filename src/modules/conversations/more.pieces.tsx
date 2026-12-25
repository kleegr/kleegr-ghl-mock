/** Talks on the empty screen: the calls of today one after the other, and who waits the longest. */
import type { Piece } from '@/canvas/types';
import { BigLongest } from './more/Big';
import { Round } from './more/Round';
import { nowIn, start, useRound, waiting } from './more/turns';

export const pieces: Piece[] = [
  { name: 'manual.round', label: 'Manual Actions', shows: 'the calls and texts of today, one customer after the other: who, why, call or send, what came of it, the next one', at: '/conversations?tab=manual', wide: 380, ready: (_a, k, by) => { if (by !== 'turn.start' && !nowIn(k.s, useRound.getState())) start(waiting(k.s)); }, draw: () => <Round big />, try: 'press what came of the call, and the next one stands there', for: ['turn.start', 'turn.call', 'turn.done', 'turn.send', 'turn.skip', 'turn.add', 'turn.stop'], next: ['score.card', 'talk.longest'] },
  { name: 'talk.longest', label: 'SLA', shows: 'who waits for an answer the longest, how late it is, and the rule how fast an answer goes out', at: '/conversations?tab=settings', wide: 388, draw: () => <BigLongest />, try: 'press another time, and you see who is late by it; press a name and answer', for: ['answers.longest', 'answers.set', 'answers.order'], next: ['talk', 'manual.round'] },
];
