/** One of his people goes, as a piece (BUILD-SYSTEM.md, "Blank start and pieces"). */
import type { Piece } from '@/canvas/types';
import { LeavesCard } from './Leaves';

// `worker`, not `who`: on the canvas `who` is always a customer
export const pieces: Piece[] = [
  { name: 'own.leaves', shows: 'one of his people who isn\'t there any more, everything that one had, and who takes it', needs: { 'worker?': 'who goes' }, at: '/settings/staff', wide: 360, high: 384,
    draw: (a) => <LeavesCard who={a.worker ?? a.who} />, try: 'press the one who takes over, and everything walks there line by line', for: ['staff.leaves'], next: ['own.who', 'deal.board'] },
];
